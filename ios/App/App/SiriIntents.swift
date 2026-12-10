import Foundation
import AppIntents

// Siri voice control: Siri is for input only, adding plans; starting and finishing happen in the app.
// siri.md lists the phrases and explains the flow. AddPlanIntent hands a save command to SiriInbox without
// opening the app, and the web app (src/App.tsx) saves it the next time it runs. Strings live in Localizable.xcstrings, phrases in <lang>.lproj/AppShortcuts.strings.

// MARK: - Categories and kinds

// The built-in verbs; ids match DEFAULT_CATEGORIES in src/data/categories.ts
@available(iOS 16.0, *)
enum PlanVerb: String, AppEnum {
    case go, have, read, watch, listen, learn, search, make, cook, get, call, give, buy, pay, doIt = "do", remember

    static let typeDisplayRepresentation = TypeDisplayRepresentation(name: "Category")
    static let caseDisplayRepresentations: [PlanVerb: DisplayRepresentation] = [
        .go: "Go", .have: "Have", .read: "Read", .watch: "Watch", .listen: "Listen",
        .learn: "Learn", .search: "Search", .make: "Make", .cook: "Cook", .get: "Get", .call: "Call",
        .give: "Give", .buy: "Buy", .pay: "Pay", .doIt: "Do", .remember: "Remember",
    ]
}

// A plan's type; matches PLAN_TYPES in src/types/index.ts
@available(iOS 16.0, *)
enum PlanKind: String, AppEnum {
    case plan, task, routine

    static let typeDisplayRepresentation = TypeDisplayRepresentation(name: "Kind")
    static let caseDisplayRepresentations: [PlanKind: DisplayRepresentation] = [
        .plan: "Plan", .task: "Task", .routine: "Routine",
    ]
}

// MARK: - Intents

@available(iOS 16.0, *)
struct AddPlanIntent: AppIntent {
    static let title: LocalizedStringResource = "Add a plan"
    static let description: IntentDescription? = IntentDescription("Adds a plan to your Trail in Wishcrumbs.")
    // Saves without opening the app: the command waits in SiriInbox until the app next runs, like SiriKit's Add
    static let openAppWhenRun = false
    // Plan titles stay private: Siri asks for Face ID / passcode first on a locked phone
    static let authenticationPolicy: IntentAuthenticationPolicy = .requiresAuthentication

    // Optional so Siri asks for it inside perform(), after the category ("Wishy task" asks category, then title)
    @Parameter(title: "Plan", requestValueDialog: IntentDialog("What's the plan?"))
    var planTitle: String?

    @Parameter(title: "Category", requestValueDialog: IntentDialog("Which category?"))
    var category: PlanVerb?

    // Plan unless spoken: Siri never falls back to the verb's default kind
    @Parameter(title: "Kind")
    var kind: PlanKind?

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        let kindValue = kind ?? .plan
        var verb = category
        // "Wishy <kind>" names no verb, so Siri asks for one; "Wishy <category>" and the general phrases don't ask
        if kind != nil && verb == nil {
            verb = try await $category.requestValue(IntentDialog("Which category?"))
        }
        var spoken = planTitle
        if (spoken ?? "").trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            spoken = try await $planTitle.requestValue(IntentDialog("What's the plan?"))
        }
        let title = (spoken ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
        if title.isEmpty {
            throw $planTitle.needsValueError(IntentDialog("What's the plan?"))
        }
        var command = ["action": "save", "title": title, "type": kindValue.rawValue]
        if let verb { command["categoryId"] = verb.rawValue }
        SiriInbox.push(command)
        // Routines need a reminder, so the app opens the form for them instead
        if kindValue == .routine {
            return .result(dialog: "\"\(title)\" is waiting in Wishcrumbs for its reminder.")
        }
        return .result(dialog: "Added \"\(title)\" to your Trail.")
    }
}

// MARK: - Phrases

// Every phrase must name the app; the translations are in <lang>.lproj/AppShortcuts.strings.
// The app is bound with "in" (never "add … to <app>", which Siri reads as a Reminders list) and Reminders'
// own wording ("add a task to", "mark … as done") is left out, so Siri doesn't hand the request to Reminders
// or ask "Which app?". On iOS 17+ the app name also matches INAlternativeAppNames in Info.plist ("Wishy").
@available(iOS 16.0, *)
struct WishcrumbsShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: AddPlanIntent(),
            phrases: [
                "Add a plan in \(.applicationName)",
                "New plan in \(.applicationName)",
                "\(.applicationName) new plan",
                "New \(\.$kind) in \(.applicationName)",
                "Plan to \(\.$category) in \(.applicationName)",
                // One parameter per phrase is all Apple allows; Siri asks for what's left
                "\(.applicationName) \(\.$kind)",
                "\(.applicationName) new \(\.$kind)",
                "\(.applicationName) \(\.$category)",
            ]
        )
    }
}
