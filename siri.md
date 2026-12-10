# Siri voice control

Siri is for **input only**: it adds plans to Wishcrumbs on iOS 16 and later. Starting, finishing and every other change to a plan happen in the app, so Siri never acts on a plan you already have. There are two routes. The App Intents phrases below need Apple's Shortcuts app on the phone: iOS runs them through it, and with it deleted Siri says "Wishcrumbs hasn't added support for that". SiriKit Lists (see "Without the Shortcuts app") works without it. This is the readable copy of how it works; `CLAUDE.md` points here, so keep the two in sync.

## What you can say

Every phrase names the app, as Wishcrumbs or, on iOS 17 and later, the short name **Wishy** (see "Saying the name"), and there are eight of them. Siri asks for whatever the phrase leaves out, saves the plan without opening the app and says "Added "*plan*" to your Trail.".

Say the phrase on its own; Siri asks for the title afterwards. A title can't be part of the phrase ("Add buy milk to Wishcrumbs" won't match), because App Shortcut phrases only take a fixed kind or verb, and at most one of them per phrase.

**Short commands.** Start with Wishy, then name a kind or a verb, and Siri asks for the rest:

- **Wishy + kind** ("Wishy task", "Wishy routine", "Wishy new task"): Siri asks "Which category?", then "What's the plan?".
- **Wishy + verb** ("Wishy buy", "Wishy read"): Siri asks only "What's the plan?" and saves it as a Plan.

A kind and a verb can't go in one phrase ("Wishy buy task"): Apple allows one parameter per phrase. The kind is Plan unless you say one, so Buy saves as a Plan (not its form default, Task) and Pay and Remember open the form only when you say Routine.

| You say (English) | Siri asks | Then the app |
| --- | --- | --- |
| "Add a plan in Wishy", "New plan in Wishy", "Wishy new plan" | "What's the plan?" | Next time you open it, the plan is at the top of the Trail (verb Do, kind Plan) with an "Added from Siri" toast |
| "Wishy task", "Wishy new task", "New task in Wishy" (any kind) | "Which category?", then "What's the plan?" | the same, on that verb and kind. A routine needs a reminder, so Siri says ""*plan*" is waiting in Wishcrumbs for its reminder." and the New plan form opens next time, on Routine with its verb's reminder (Monthly for Pay, Yearly for Remember, else Daily) |
| "Wishy buy", "Plan to read in Wishy" (any verb) | "What's the plan?" | the same, on that verb as a Plan |

Each English phrase has one translation in `ios/App/App/<lang>.lproj/AppShortcuts.strings`:

| | German | Spanish | Turkish |
| --- | --- | --- | --- |
| Add | "Plan in Wishy eintragen", "Neuer Plan in Wishy", "Wishy neuer Plan" | "Añadir un plan en Wishy", "Nuevo plan en Wishy", "Wishy nuevo plan" | "Wishy ile plan ekle", "Wishy ile yeni plan", "Wishy yeni plan" |
| Add a kind | "Aufgabe in Wishy anlegen", "Wishy Aufgabe", "Wishy Aufgabe anlegen" | "Crear tarea en Wishy", "Wishy tarea", "Wishy crear tarea" | "Wishy için yeni görev", "Wishy görev", "Wishy yeni görev" |
| Add to a verb | "Plan zum Lesen in Wishy", "Wishy Lesen" | "Plan para Leer en Wishy", "Wishy Leer" | "Wishy ile Oku planı", "Wishy Oku" |

Verbs and kinds use the app's own names (de Lesen, Aufgabe; es Leer, Tarea; tr Oku, Görev). The Turkish phrases never attach a suffix to the app name.

## Saying the name

Siri has to recognize the app name before it runs any of these. "Wishcrumbs" is an uncommon word, and when Siri mishears it ("wish crumbs", "which crumbs") it falls back to Reminders or asks "Which app?". Two things help:

- **Wishy.** `INAlternativeAppNames` in `Info.plist` adds **Wishy** (pronunciation hint "wishy") and "Wish Crumbs" as spoken names. SiriKit Lists accepts them on every iOS version. App Shortcuts match them in `${applicationName}` from iOS 17 (app name synonyms); on iOS 16, say "Wishcrumbs". Every phrase still works with "Wishcrumbs", and the Home Screen name stays Wishcrumbs.
- **No Reminders wording.** The phrases bind the app with "in" ("New plan in Wishy") or put it first ("Wishy new plan"). They never say "add … to <app>", which Siri reads as "add to my <app> list" and gives to Reminders, and they avoid Reminders' own "add a task". SiriKit Lists is the exception: its grammar is Apple's ("Add buy milk to Wishy").

## Without the Shortcuts app (SiriKit Lists)

SiriKit's Lists domain is handled by Siri itself, so these should work even when the Shortcuts app is deleted. **Untested:** confirm it on a device with Shortcuts removed (Testing, step 6) before relying on it. Apple lists this domain as legacy support. Adding is restricted while the phone is locked (`INIntentsRestrictedWhileLocked`). The title goes inside the phrase. Siri asks for access the first time, or you allow it in Wishcrumbs › Settings › Siri › Enable. Only Add is handled; "Mark … as completed" isn't (`INSetTaskAttributeIntent` isn't listed), because Siri is for input only.

| You say (English) | Then |
| --- | --- |
| "Add buy milk to Wishy" (or Wishcrumbs) | the plan is saved at once (verb Do, which saves as a task), with no form, and Siri confirms. Next time you open the app it's at the top of the Trail with an "Added from Siri" toast |
| "Add milk to my Buy list in Wishy" | the same, on the verb the list names (its English or localized name, e.g. Kaufen) and its default kind (Call, Buy and Do save as tasks); an unknown list name gives Do; a retired verb's list goes to the verb it merged into (Try to Have, Collect to Get, Workout to Do) |
| "Add rent to my Pay list in Wishy" (Pay or Remember) | these verbs default to Routine, which needs a reminder, so nothing is saved; the New plan form opens with the title next time you open the app |

Siri speaks its own system replies for these, so they don't use the app's catalogs.

**How it runs:** `INIntentsSupported` in `Info.plist` lists `INAddTasksIntent`, and `AppDelegate.application(_:handlerFor:)` hands it to `SiriListsHandler.swift` in the app's own process (no Intents extension), often with the app launched in the background and no web view. So the handler only pushes `{action: "save", title, categoryId?}` onto `SiriInbox` (no `type`, so the app uses the verb's default kind). That queue is a file, `Documents/siri_inbox.json`, so it survives the background launch; the plugin fires `voiceCommand` when a command arrives and whenever the app becomes active with commands waiting. The App Intents Add pushes the same `save` command, always with a `type` (Plan unless spoken).

## How it works

1. **The intent runs in the app, in the background.** `AddPlanIntent` is an App Intent in the App target (not an extension), so `perform()` runs in the app's own process. It doesn't set `openAppWhenRun`, so the app takes the plan the next time it opens.
2. **A locked phone unlocks first.** The intent sets `authenticationPolicy = .requiresAuthentication`.
3. **Siri asks in order.** When only a kind was spoken it asks "Which category?" (`$category.requestValue`), then the title (`planTitle` is optional so it's asked after the category).
4. **The command is handed over.** `perform()` pushes `{action: "save", title, type, categoryId?}` onto `SiriInbox`, a file-backed queue (`Documents/siri_inbox.json`) in `SiriInboxPlugin.swift`, and posts a notification. The plugin then fires `voiceCommand`.
5. **The web app takes it.** `onVoiceCommand` in `src/services/siri.ts` drains the queue with `getPending` at mount and on every `voiceCommand`, so a cold launch still delivers the command. Commands other than `save` and unknown fields are dropped.
6. **`App.tsx` saves it.** Every command waits in `pendingVoice` until hydration ends. `createItem` saves `{ title, categoryId, type }` (verb Do when none was spoken; the verb's default kind when no `type` came, which only SiriKit does) and a `siri.added` toast offers Open. A routine needs a reminder, so it becomes a draft on `queuedDrafts` instead, the queue shared drafts use: `ItemFormDrawer` opens with the draft's category and type and fills in the reminder through `requiredRecurrence`.

## Files

- `ios/App/App/SiriIntents.swift`: `PlanVerb` and `PlanKind` (`AppEnum`s), `AddPlanIntent` and the phrases (`WishcrumbsShortcuts`).
- `ios/App/App/SiriInboxPlugin.swift`: the file-backed `SiriInbox` queue and the `SiriInbox` Capacitor plugin (`getPending`, `siriStatus`, `requestSiri`, `voiceCommand` event), registered in `MainViewController.swift`.
- `ios/App/App/SiriListsHandler.swift`: SiriKit Lists handling (`INAddTasksIntent`), returned by `application(_:handlerFor:)` in `AppDelegate.swift`.
- `ios/App/App/<lang>.lproj/InfoPlist.strings`: `NSSiriUsageDescription` in en, de, es and tr.
- `ios/App/App/<lang>.lproj/AppIntentVocabulary.plist` (en, de, es, tr): example phrases for `INAddTasksIntent`. App Store Connect wants them for every language the app ships, or it warns with ITMS-90626. Keep them in step with the SiriKit table above, with every example naming Wishy or Wishcrumbs.
- `ios/App/App/Localizable.xcstrings`: the intent title, description, parameter prompts, dialogs, verb and kind names (de, es, tr; English is the key).
- `ios/App/App/de.lproj/AppShortcuts.strings` (and `es.lproj`, `tr.lproj`): the Siri phrases, one translation per English phrase. They're `.strings` files, not a string catalog, because `AppShortcuts.xcstrings` needs iOS 17 and the app targets iOS 15.
- `src/services/siri.ts`: `onVoiceCommand`, `getSiriStatus` and `requestSiri` (inert unless running natively on iOS).
- `src/App.tsx`: `queuedDrafts` / `formDraft` (shared with share-sheet drafts) and `pendingVoice`.
- `src/components/ItemFormDrawer.tsx`: a new plan takes `draft.categoryId` and `draft.type` when present.

## Setup

SiriKit Lists needs the **Siri** capability: `com.apple.developer.siri` in `App.entitlements`, Siri switched on for `com.okankilic.wishcrumbs` in the Apple Developer portal, and the App Store profile regenerated and refreshed in Codemagic's Code signing identities (Codemagic fetches profiles but doesn't create them). `NSSiriUsageDescription` is localized in `<lang>.lproj/InfoPlist.strings`.

The App Intents themselves need no extra capability: no Siri entitlement, no extra target and no new provisioning profile of their own. The App target must link `AppIntents.framework` (as Optional, since iOS 15 doesn't have it) in `project.pbxproj`. `import AppIntents` alone builds and runs, but Xcode then skips writing `Metadata.appintents` ("Metadata extraction skipped. No AppIntents.framework dependency found."), so iOS never registers the phrases. Codemagic's "Check the Siri shortcuts shipped" step unzips the `.ipa` and fails the build when that metadata or `AddPlanIntent` is missing. Every Siri type is `@available(iOS 16.0, *)`. The app still targets iOS 15, where the shortcuts simply don't appear. String catalogs need Xcode 15 or later; Codemagic uses `xcode: latest`.

## Testing

There's no local Mac, so test on a TestFlight build from Codemagic `ios-testflight`:

1. Install the build and open Wishcrumbs once (iOS registers the phrases on first launch).
2. In the Shortcuts app, Wishcrumbs lists only Add a plan.
3. "Hey Siri, new plan in Wishy" (iOS 17+; on iOS 16 "New plan in Wishcrumbs"), then "Wishy new plan": Siri asks for the title and says "Added "*title*" to your Trail." without opening the app. Opening it shows the plan on top of the Trail with a toast. Repeat with the app closed from the switcher: the plan still lands once the journal has loaded.
4. "Wishy routine": Siri asks for the category (say Pay), then the title, and says it's waiting for its reminder; opening the app shows the form on Pay as a Routine with a Monthly reminder. "Wishy buy": Siri asks only for the title, and the plan saves as a Buy plan of kind Plan.
5. Set the device language to German, Spanish or Turkish and repeat with that language's phrases.
6. SiriKit: in Wishcrumbs › Settings › Siri tap Enable, delete the Shortcuts app, then say "Add buy milk to Wishy". Siri confirms, and opening the app shows the plan on top of the Trail with a toast. If Siri says the app hasn't added support, SiriKit needs Shortcuts too. "Add rent to my Pay list in Wishy": opening the app shows the form on Pay with a Monthly reminder.

## Extending

- **Phrases:** add the English phrase in `WishcrumbsShortcuts` and its translations under the same key (`${applicationName}`, `${kind}`, `${category}`) in each `<lang>.lproj/AppShortcuts.strings` (one value per key; a new language gets its own `.lproj` file, added to the `AppShortcuts.strings` variant group in `project.pbxproj`). Every phrase must contain the app name. Bind it with "in" or put it first, and leave out Reminders' wording ("add … to <app>", "add a task"; see "Saying the name"). There is 1 App Shortcut with 8 phrases; keep the list short so it stays easy to remember. Each phrase uses at most one parameter besides the app name, and every translation within a language must be different from the others.
- **Input only:** don't add voice commands that change an existing plan (start, done, delete). Siri adds plans; everything else happens in the app.
- **Verbs and kinds:** `PlanVerb` must match `DEFAULT_CATEGORIES` (`src/data/categories.ts`) and `PlanKind` must match `PLAN_TYPES` (`src/types/index.ts`). Add their names to `Localizable.xcstrings` too, using the same words as `category.<id>.verb` and `type.<kind>` in `src/i18n/locales`.
- **Copy:** Siri's dialogs follow the app's tone and wording rules: warm, "you", the title in quotes.
- **Android:** Google Assistant App Actions aren't built. They'd need `shortcuts.xml` and a deep link into `MainActivity` handing the same commands to `siri.ts`.

## Troubleshooting

- **Siri asks "Which app?" or adds to Reminders:** Siri didn't catch the app name, or the wording sounded like Reminders. Say a phrase from the table as it stands, with "in Wishy" (iOS 17+) or "in Wishcrumbs". Avoid "add … to Wishy" with App Shortcuts and "task" or "reminder" wording.
- **"Wishcrumbs hasn't added support for that with Siri":** Siri heard the app name but matched no phrase. Check these in order:
  1. **Registration.** Swipe down on the Home Screen and search "Wishcrumbs" in Spotlight. Add a plan should show under the app (the Shortcuts app lists it too, but Siri doesn't need that app). If it's missing, the App Intents metadata didn't ship. Check the Codemagic log for `appintentsmetadataprocessor` warnings ("Metadata extraction skipped" means the App target lost its `AppIntents.framework` link; see Setup) and the "Check the Siri shortcuts shipped" step, which looks for `Payload/App.app/Metadata.appintents` in the `.ipa`. With Xcode attached, the app logs `[Siri] App Shortcuts: 1` at launch.
  2. **Siri access.** Settings › Apps › Wishcrumbs › Siri › "Use with Ask Siri" is on. Switch it off and on to make Siri reload phrases.
  3. **Wording.** Say a phrase from the table as it stands, with no title inside it. Commands to start or finish a plan aren't supported; do those in the app.
  4. **First launch.** Open the app once after installing or updating. iOS can take a few minutes after an install to list the action in Spotlight and Shortcuts, so wait a little before treating it as missing.
  5. **The Shortcuts app.** App Intents phrases need it installed. Without it, use the SiriKit phrases ("Add buy milk to Wishy").
- **A SiriKit phrase gets no answer or Siri says it can't:** check Wishcrumbs › Settings › Siri shows On (or Settings › Apps › Wishcrumbs › Siri on iOS).
- **Nothing happens after Siri replies:** the command waits until the journal loads. If loading fails (the Retry screen), it runs after a successful Retry.
