import Foundation
import Intents

// SiriKit Lists: "Add buy milk to Wishy". Siri is for adding plans only; starting and finishing happen in the app.
// Unlike the App Intents (SiriIntents.swift), Siri handles these itself, so they work without the
// Shortcuts app. They're handled in the app's own process (AppDelegate.application(_:handlerFor:)),
// often with the app launched in the background, so they only queue commands on SiriInbox; the web
// app saves the plan the next time it runs. siri.md explains the flow.
final class SiriListsHandler: NSObject, INAddTasksIntentHandling {

    // Verb ids, as in DEFAULT_CATEGORIES (src/data/categories.ts), with the English names Localizable.xcstrings translates.
    // The last ones are retired verbs (MERGED_VERBS), so an old "Workout" list still lands on the verb it merged into
    private static let verbs: [(id: String, name: String)] = [
        ("go", "Go"), ("have", "Have"), ("read", "Read"), ("watch", "Watch"), ("listen", "Listen"),
        ("learn", "Learn"), ("search", "Search"), ("make", "Make"), ("cook", "Cook"), ("get", "Get"), ("call", "Call"),
        ("give", "Give"), ("buy", "Buy"), ("pay", "Pay"), ("do", "Do"), ("remember", "Remember"),
        ("have", "Try"), ("get", "Collect"), ("do", "Workout"),
    ]

    private static func normalized(_ text: String) -> String {
        text.trimmingCharacters(in: .whitespacesAndNewlines)
            .folding(options: [.caseInsensitive, .diacriticInsensitive], locale: .current)
    }

    // "my Buy list", "Buy" or "Kaufen" → buy; anything else is no verb (the app then uses Do)
    private static func verbId(forList name: String) -> String? {
        let spoken = normalized(name)
        for verb in verbs {
            let names = [verb.name, NSLocalizedString(verb.name, comment: "Category verb")].map(normalized)
            if names.contains(spoken) { return verb.id }
        }
        let words = Set(spoken.split(whereSeparator: { !$0.isLetter }).map(String.init))
        return verbs.first { verb in
            [verb.name, NSLocalizedString(verb.name, comment: "Category verb")].map(normalized).contains { words.contains($0) }
        }?.id
    }

    private static func task(_ title: String, id: String?, status: INTaskStatus) -> INTask {
        INTask(
            title: INSpeakableString(spokenPhrase: title),
            status: status,
            taskType: .completable,
            spatialEventTrigger: nil,
            temporalEventTrigger: nil,
            createdDateComponents: nil,
            modifiedDateComponents: nil,
            identifier: id
        )
    }

    // MARK: Add

    func resolveTaskTitles(for intent: INAddTasksIntent, with completion: @escaping ([INSpeakableStringResolutionResult]) -> Void) {
        let titles = (intent.taskTitles ?? []).filter { !$0.spokenPhrase.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
        if titles.isEmpty {
            completion([INSpeakableStringResolutionResult.needsValue()])
        } else {
            completion(titles.map { INSpeakableStringResolutionResult.success(with: $0) })
        }
    }

    func resolveTargetTaskList(for intent: INAddTasksIntent, with completion: @escaping (INAddTasksTargetTaskListResolutionResult) -> Void) {
        guard let list = intent.targetTaskList else {
            completion(INAddTasksTargetTaskListResolutionResult.notRequired())
            return
        }
        completion(INAddTasksTargetTaskListResolutionResult.success(with: list))
    }

    func handle(intent: INAddTasksIntent, completion: @escaping (INAddTasksIntentResponse) -> Void) {
        let titles = (intent.taskTitles ?? [])
            .map { $0.spokenPhrase.trimmingCharacters(in: .whitespacesAndNewlines) }
            .filter { !$0.isEmpty }
        guard !titles.isEmpty else {
            completion(INAddTasksIntentResponse(code: .failure, userActivity: nil))
            return
        }
        let categoryId = intent.targetTaskList.flatMap { SiriListsHandler.verbId(forList: $0.title.spokenPhrase) }
        var added: [INTask] = []
        for title in titles {
            var command = ["action": "save", "title": title]
            if let categoryId { command["categoryId"] = categoryId }
            SiriInbox.push(command)
            added.append(SiriListsHandler.task(title, id: nil, status: .notCompleted))
        }
        let response = INAddTasksIntentResponse(code: .success, userActivity: nil)
        response.addedTasks = added
        if let list = intent.targetTaskList {
            response.modifiedTaskList = list
        }
        completion(response)
    }
}
