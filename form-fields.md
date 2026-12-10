# Plan form fields by kind and verb

This page describes which fields the new-plan form shows, and in what order. The code that applies it is `FIELD_SHAPES`, `VERB_SHAPE`, `formFieldsFor`, `withExtraFields` and `REMINDER_DEFAULTS` in `src/data/categories.ts`. Keep the two in sync.

Kind, Category and Title always come first, with a short hint about the verb under the category grid. After that, **the verb decides which special fields the form has, and the kind decides how heavy it is.** Notes always comes last. A field that isn't listed is hidden.

## The verb's shape (a Plan's form)

Each verb uses one of five shapes. A Plan shows its shape's fields in this order:

| Shape | After Title, in order | Verbs |
|---|---|---|
| place | Where, Horizon, Before you start, Along the way, Reminder, Budget, Link, Notes | Go, Have |
| media | Author + format, Horizon, Link, Notes | Read, Watch (Director), Listen (Artist) |
| project | Horizon, Before you start, Along the way, Reminder, Budget, Link, Notes | Learn, Search, Make, Cook, Get, Do |
| errand | Horizon, Reminder, Budget, Link, Notes | Buy, Call, Give |
| date | Horizon, Reminder, Budget, Link, Notes | Pay, Remember |
| `custom-*` / unknown | Where, Author + format, Horizon, Before you start, Along the way, Reminder, Budget, Link, Notes | |

The last row is the canonical order (`ALL_FORM_FIELDS`); every shape keeps it.

## Trimmed by kind

| Kind | Fields |
|---|---|
| Plan | the verb's shape, as above |
| Task | the shape without Before you start; Reminder moves up right after Horizon, on every verb (Read too) |
| Routine | Reminder first (required, repeating), then only the shape's Where, Author + format, Budget and Link, then Notes. No Horizon (an Until date doesn't fit something that repeats) and no Before you start or Along the way (ticked steps never untick for the next time) |

For Go that gives: Plan = Where, Horizon, Before you start, Along the way, Reminder, Budget, Link, Notes; Task = Where, Horizon, Reminder, Along the way, Budget, Link, Notes; Routine = Reminder, Where, Budget, Link, Notes.

A new plan starts on its verb's kind (`KIND_DEFAULTS`): Pay and Remember as Routine, Call, Buy and Do as Task, every other verb as Plan. Until you pick a kind, switching verbs switches the kind with it.

Plans from retired verbs move on load (`MERGED_VERBS`): Explore, Grow, Visit and See to Go; Try, Taste and Play to Have; Practice, Build, Write and Research to Learn; Collect to Get; Send to Give; Fix and Workout to Do. Make was retired into Learn once and is a verb again; plans moved then stay in Learn.

## Everyday examples

The fields each one needs, beside Title and Notes:

| Verb | Plan | Task | Routine |
|---|---|---|---|
| Go | Weekend in Lisbon: Where, Horizon, Before you start, Along the way, Reminder, Budget, Link | Drop the car at the garage: Where, Horizon, Reminder | Visit grandma every Sunday: Reminder, Where |
| Have | Picnic by the lake: Where, Horizon, Before you start, Budget | Coffee with Ece on Friday: Where, Horizon, Reminder | Family dinner every Friday: Reminder, Where |
| Read | Invisible Cities: Author, Horizon, Link | Read the lease before signing: Horizon, Reminder, Link | 20 pages before bed: Reminder, Author |
| Watch | The new season of your show: Director, Horizon, Link | The school play on Thursday: Horizon, Reminder | Movie night every Saturday: Reminder |
| Listen | The new album from your favourite band: Artist, Horizon, Link | The podcast a friend sent: Artist, Link | Podcast on the morning commute: Reminder, Artist |
| Learn | Conversational Italian: Horizon, Before you start, Along the way, Budget, Link | Change a bike tyre: Along the way, Link | Italian practice every day: Reminder |
| Search | Find a new flat: Horizon, Along the way, Budget, Link | Compare phone plans: Horizon, Link | Check flat listings every Monday: Reminder, Link |
| Make | Surprise party for Ana: Horizon, Before you start, Along the way, Reminder, Budget | Spare house keys: Horizon | Back up the photos every month: Reminder |
| Cook | Fresh pasta from scratch: Before you start, Along the way, Link | A cake for Saturday: Horizon, Reminder | Lentil soup every Sunday: Reminder, Link |
| Get | Driving licence: Horizon, Before you start, Along the way, Budget | New passport: Horizon, Reminder, Budget | Car service every year: Reminder, Budget |
| Call | An old school friend: Horizon | Call the plumber: Horizon, Reminder | Call Mom every Sunday: Reminder |
| Give | Volunteer at the shelter: Horizon, Before you start | Postcard to grandma: Horizon | Monthly donation to the shelter: Reminder, Budget, Link |
| Buy | New running shoes: Horizon, Budget, Link | Milk and bread: Horizon | Cat food every month: Reminder, Budget, Link |
| Pay | Pay off the credit card by summer: Horizon, Budget | The parking fine: Horizon, Reminder, Budget, Link | Rent: Reminder (Monthly), Budget |
| Do | Run a half marathon: Horizon, Before you start, Along the way, Reminder, Budget | Sort out the garage: Horizon, Along the way | Water the plants every week: Reminder |
| Remember | Our 10th anniversary: Horizon, Before you start, Budget | The umbrella tomorrow morning: Reminder (Once) | Mom's birthday: Reminder (Yearly), Budget |

## Rules

- **Hidden fields that already hold a value still show.** They appear in their usual place (before the first listed field that comes after them in the canonical order, and after a routine's Reminder), so Notes stays last. This happens when you edit an older plan, or switch verb or kind after typing into a field, and it means saved data is never invisible.
- **No Horizon:** a new Routine has no Horizon and saves as Someday. Editing a plan keeps its stored date.
- **Horizon presets** (optional, starting on Someday; saved as an Until date): Today, Tomorrow, This week (its Sunday), This month (its last day), This year (Dec 31) plus In a year, In five years and In ten years (the same day 1, 5 or 10 years ahead, month ends clamped) each fill in a fixed date, shown in the Target date field where it can be changed; Pick a date sets your own, and Someday saves no date. Dated plans sit on the Horizon timeline and the rest in its Someday group.
- **Required reminder:** a routine always has a repeating reminder: its Reminder card has no switch and no Once. Picking Routine turns it on (Daily, or Monthly for Pay and Yearly for Remember through `REMINDER_DEFAULTS`, with the next matching date) or turns a one-off into the default repeat; editing an older routine without one fills it in the same way. On a new plan, switching back to Plan or Task, or to a verb with another default, takes an untouched default back. Pay and Remember as a Plan or Task have an optional reminder like any other verb.

## Example: a birthday

1. Tap `+`, then **Remember**. It starts as a Routine, so the form shows Title, then a Reminder card that's already on with Repeat set to Yearly, then Budget, Link and Notes.
2. Type "Mom's birthday", pick March and 14 (the time defaults to 09:00), and tap **Save**.

The plan saves as Someday and alerts you every March 14 from the Horizon.
