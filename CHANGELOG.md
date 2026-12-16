# Changelog

Every commit bumps the version (see "Version per commit" in CLAUDE.md), and the commit hook adds its entry here.

## 1.22.0 — 2026-12-16
- Make ✓ on a routine tick off just this time, and name the kind in the done button and confirm

## 1.21.0 — 2026-12-16
- Keep the filter row pinned under the header while the list scrolls

## 1.20.1 — 2026-12-15
- Give every tab the same card and header font sizes, so Moments no longer looks bigger

## 1.20.0 — 2026-12-15
- Make "Your external memory for life" the tagline in every language

## 1.19.0 — 2026-12-14
- Merge the two brand briefs into one and bring the app's copy and kind colours in line with it

## 1.18.0 — 2026-12-10
- Keep Siri to adding plans, answer to Wishy, ask for what a short command leaves out, and shape the plan form by kind

## 1.17.0 — 2026-12-06
- Make verb labels, hints and examples fit everyday life in every language, and start Do plans as tasks

## 1.16.0 — 2026-12-06
- Add plans by Siri without opening the app, and start or finish them without a confirm

## 1.15.1 — 2026-12-05
- Add SiriKit example phrases in every language so App Store Connect stops warning ITMS-90626

## 1.15.0 — 2026-12-05
- Add Have, Search, Make and Get verbs, default each verb to its own kind, log expenses in any currency and name the plan's kind in its messages

## 1.14.0 — 2026-12-04
- Add plans and mark them done by Siri without the Shortcuts app through SiriKit Lists

## 1.13.1 — 2026-12-04
- Link AppIntents.framework so iOS registers the Siri shortcuts

## 1.13.0 — 2026-12-04
- Keep finished tasks off Moments unless shown, finish routines quietly, and label the Journal Trail

## 1.12.0 — 2026-12-04
- Add a floating Filter button under Search that shows or hides the filter row

## 1.11.2 — 2026-12-04
- Open the search box in the header row in place of the brand

## 1.11.1 — 2026-12-04
- Skip the star rating when finishing Pay, Remember, Buy, Call and Give plans, tasks and routines

## 1.11.0 — 2026-12-04
- Let a finished plan's done date be changed in the finish sheet

## 1.10.3 — 2026-12-04
- Put the Vault's time filter beside the category filter and end-align the filter row on every tab

## 1.10.2 — 2026-12-04
- Put the Horizon's time filter beside the category filter at the row's end

## 1.10.1 — 2026-12-04
- Move passed Until dates into the Horizon's Due group and match its badge

## 1.10.0 — 2026-12-04
- Fold the Horizon's Due group behind a Show toggle

## 1.9.0 — 2026-12-04
- Turn the category filter into a dropdown that opens a sheet

## 1.8.0 — 2026-12-04
- Start new plans in the device region's currency and drop it from Settings

## 1.7.2 — 2026-12-04
- Match more natural Siri phrases and log App Shortcuts at launch

## 1.7.1 — 2026-12-04
- Use AppShortcuts.strings for Siri phrases and require an unlocked phone

## 1.7.0 — 2026-12-04
- Add Siri voice control to add, start and finish plans on iOS

## 1.6.0 — 2026-12-04
- Add a Plan, Task or Routine type to every plan

## 1.5.0 — 2026-11-17
- Keep a changelog that the commit hook updates on every version bump

## 1.4.1 — 2026-11-17
- Move past form dates up to today or now instead of showing a hint

## 1.4.0 — 2026-11-17
- Drop the sample plans and keep new plan dates ahead of today

## 1.3.0 — 2026-11-17
- Replace When with a Horizon date field and list every upcoming plan on Horizon

## 1.2.1 — 2026-11-16
- Keep date and time pickers inside the form on iOS

## 1.2.0 — 2026-11-16
- Trim the verbs to 15 with five form shapes and a hint per verb

## 1.1.1 — 2026-11-15
- Only skip the version bump when the version itself changed

## 1.1.0 — 2026-11-15
- Add a Send category for letters and parcels

## 1.0.0 — 2026-11-15
- First versioned release (commits 6cb000a … 4ff0e73)
- Rename every My Verge identifier to Wishcrumbs
- Add Today, Tomorrow and This week to When, drop Urgent
- Stop iOS from zooming into small form fields
- Start new journals empty and make sample plans opt-in
- Tailor the plan form to each verb
- Upload iOS builds without submitting to TestFlight review
- Bump the version on every commit
