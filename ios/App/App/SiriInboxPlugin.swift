import Foundation
import UIKit
import Intents
import Capacitor

// Commands from Siri, waiting for src/services/siri.ts to take them. Two sources push here:
// the App Intents (SiriIntents.swift, need the Shortcuts app) and SiriKit Lists (SiriListsHandler.swift,
// work without it). SiriKit may run with the app launched in the background and no web view, so the
// queue lives in a file (Documents/siri_inbox.json) and waits there until the web app drains it.
enum SiriInbox {
    static let didQueue = Notification.Name("SiriInboxDidQueue")

    private static let lock = NSLock()

    private static var fileURL: URL {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("siri_inbox.json")
    }

    private static func read() -> [[String: String]] {
        guard let data = try? Data(contentsOf: fileURL),
              let list = try? JSONSerialization.jsonObject(with: data) as? [[String: String]]
        else { return [] }
        return list
    }

    static func push(_ command: [String: String]) {
        lock.lock()
        var commands = read()
        commands.append(command)
        if let data = try? JSONSerialization.data(withJSONObject: commands) {
            try? data.write(to: fileURL, options: .atomic)
        }
        lock.unlock()
        DispatchQueue.main.async {
            NotificationCenter.default.post(name: didQueue, object: nil)
        }
    }

    static func drain() -> [[String: String]] {
        lock.lock()
        defer { lock.unlock() }
        let commands = read()
        try? FileManager.default.removeItem(at: fileURL)
        return commands
    }

    static var isEmpty: Bool {
        lock.lock()
        defer { lock.unlock() }
        return read().isEmpty
    }
}

// Hands Siri commands to src/services/siri.ts. voiceCommand only says that one has arrived; getPending takes them.
@objc(SiriInboxPlugin)
public class SiriInboxPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "SiriInboxPlugin"
    public let jsName = "SiriInbox"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getPending", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "siriStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestSiri", returnType: CAPPluginReturnPromise)
    ]

    override public func load() {
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(commandQueued),
            name: SiriInbox.didQueue,
            object: nil
        )
        // SiriKit may have queued commands while the app ran in the background
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(appDidBecomeActive),
            name: UIApplication.didBecomeActiveNotification,
            object: nil
        )
        refreshShortcutParameters()
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
    }

    @objc private func commandQueued() {
        notifyListeners("voiceCommand", data: [:])
    }

    @objc private func appDidBecomeActive() {
        if !SiriInbox.isEmpty {
            notifyListeners("voiceCommand", data: [:])
        }
    }

    @objc func getPending(_ call: CAPPluginCall) {
        let items: [JSValue] = SiriInbox.drain().map { command in
            var item = JSObject()
            for (key, value) in command { item[key] = value }
            return item
        }
        call.resolve(["items": items])
    }

    // SiriKit (SiriListsHandler) only runs once the user allows it; Settings shows this and offers Enable
    @objc func siriStatus(_ call: CAPPluginCall) {
        call.resolve(["status": SiriInboxPlugin.statusName(INPreferences.siriAuthorizationStatus())])
    }

    @objc func requestSiri(_ call: CAPPluginCall) {
        INPreferences.requestSiriAuthorization { status in
            call.resolve(["status": SiriInboxPlugin.statusName(status)])
        }
    }

    private static func statusName(_ status: INSiriAuthorizationStatus) -> String {
        switch status {
        case .authorized: return "authorized"
        case .denied: return "denied"
        case .restricted: return "restricted"
        default: return "notDetermined"
        }
    }

    private func refreshShortcutParameters() {
        if #available(iOS 16.0, *) {
            WishcrumbsShortcuts.updateAppShortcutParameters()
            // Shows in Xcode / Console that the shortcuts are live (see siri.md, Troubleshooting)
            print("[Siri] App Shortcuts:", WishcrumbsShortcuts.appShortcuts.count)
        }
    }
}
