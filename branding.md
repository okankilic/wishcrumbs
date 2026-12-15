# Wishcrumbs — Brand & Product Context

**Document type:** Brand strategy and product reference  
**Version:** 2.0 (merges the November 2026 brand brief with the December 2026 brand context)  
**Last updated:** 2026-12-12  
**Status:** Working brand direction; use as the current source of truth unless the product owner explicitly changes it.

> **Tagline and positioning:** Your external memory for life.  
> **Campaign line:** Your life, piece by piece.  
> **Brand idea:** Little things make a life.

---

## 1. Instructions for AI assistants and collaborators

Use this document as the canonical context when discussing, designing, writing or implementing Wishcrumbs.

1. Treat **Wishcrumbs** as the selected and approved brand name. Do not suggest renaming it unless explicitly asked.
2. Preserve the central concept: Wishcrumbs is an **external memory for life**, not merely a task manager, habit tracker, bucket list or journal.
3. Keep the four life dimensions distinct: **Wish, Routine, Task, Memory**.
4. Use clear, familiar language in the user interface. Do not force branded terminology where ordinary wording is clearer.
5. Treat the brand as personal, warm, thoughtful, playful, optimistic and calm — not childish, corporate or aggressively productivity-focused.
6. Do not invent product features, integrations, privacy guarantees or technical capabilities. Mark proposals as proposals.
7. When making product recommendations, explain how they support the relationship between intentions, actions, recurring behaviours and remembered experiences.
8. The product is intended for a global audience. Prefer natural, concise English that can be localised.
9. Do not describe trademark, company-name or domain availability as cleared. Formal legal and domain checks remain separate work.

### How this maps to the app today

The shipped app uses ordinary words for these concepts; the app's own conventions (`CLAUDE.md`) win inside the product.

| Brand concept | In the app |
|---|---|
| Crumb (any record) | "plan" (the UI never says "crumb") |
| Wish | the **Plan** kind (`PlanType` `plan`) |
| Task | the **Task** kind |
| Routine | the **Routine** kind (always has a repeating reminder) |
| Memory | a finished plan or task kept on the **Moments** tab |
| My journey | the **Trail** tab |

---

## 2. Brand foundation

### Vision
Help people remember, organise and experience more of the life they want to live.

### Mission
Give people one personal space to capture what matters, remember what needs attention, build meaningful routines and preserve the experiences that shape their lives.

### Brand promise
**Never lose track of the things that make your life yours.**

### Brand philosophy
Life is not made up only of major achievements or extraordinary experiences. It is also made up of small wishes, everyday responsibilities, repeated habits, passing ideas and moments worth remembering.

Wishcrumbs brings these pieces together.

### Elevator pitch
Wishcrumbs is your external memory for life. Capture the things you want to do, organise the things you need to do, build routines that matter and preserve the experiences you want to remember. From everyday responsibilities to once-in-a-lifetime adventures, Wishcrumbs keeps the pieces of your life together.

### Meaning behind the name
The name combines **Wish** and **Crumbs**.

- **Wish** represents possibility: something you want, hope for, try, experience or achieve.
- **Crumbs** represents the little pieces: small actions, everyday details, discoveries and memories.

A life is not made only of huge milestones. It is made of many little things — some planned, some spontaneous, some ordinary and some unforgettable. A crumb can be a small task you need to finish, a place you want to visit, a skill you want to learn, a concert you want to attend, a meal you want to try or a moment you want to remember. Together, those crumbs form a personal trail through life.

**Every crumb matters.** Do not position crumbs as insignificant leftovers. Small things are not secondary to big dreams; they are part of the same life.

---

## 3. Positioning

### Positioning statement
For people who want to live more intentionally and keep track of what matters, Wishcrumbs is a personal external memory that brings together wishes, routines, tasks and memories.

Unlike traditional productivity tools that focus primarily on getting things done, Wishcrumbs connects intentions, actions and experiences into one continuous personal journey.

### Product category
- **Strategic/emotional positioning:** Personal external memory.
- **Practical category for store listings and discovery:** Personal life organiser.
- Avoid presenting the product as only a to-do list or only a journal.

### Core product principle
**A wish can be anything you want to do.** It can be "pay the electricity bill", "read a book", "learn Spanish", "visit Peru" or "see my favourite band live". The product should not imply that only ambitious or exciting goals deserve a place.

### What Wishcrumbs is
- A personal external memory.
- A home for intentions and ideas.
- An everyday organiser.
- A place to build and maintain routines.
- A record of experiences and memories.
- A growing picture of someone's life.

### What Wishcrumbs is not
- Just another task manager.
- Only a bucket-list or shopping wishlist application.
- Only a habit tracker.
- A conventional diary or photo album.
- A corporate productivity platform, or a competitive one that makes people feel behind.
- A social network that pressures people to share their lives.

---

## 4. The four dimensions of life

Wishcrumbs organises a person's life into four complementary dimensions. These are the primary types of records in the product.

| Type | Core question | Definition | Examples |
|---|---|---|---|
| **Wish** | What do I want? | Something a person wants to experience, achieve, explore or acquire. | Travel to Peru; learn piano; read Dune; visit Japan; buy a bicycle. |
| **Routine** | What do I keep doing? | A recurring activity a person wants to establish or maintain. | Read every night; exercise three times a week; practise English; meditate each morning. |
| **Task** | What do I need to do? | An actionable responsibility, usually with a clear completion point. | Pay the electricity bill; renew a passport; book an appointment; buy groceries. |
| **Memory** | What has happened? | A record of an experience, event, achievement, thought or moment from someone's life. | A trip; dinner with friends; a concert; a personal achievement; a photograph and note. |

### Important distinctions
- A **Wish** is an intention or desired outcome. It is not necessarily scheduled or actionable yet.
- A **Routine** describes a recurring behaviour or practice. Individual occurrences may be tracked separately if the product supports that.
- A **Task** is an actionable unit of work with a completion state.
- A **Memory** records something that happened or something the user wants to preserve from the past or present.
- A completed task does not automatically need to become a Memory. A user may choose to preserve meaningful completions as memories.
- Not every Wish must become a Task, and not every experience needs to be documented.

### How the dimensions connect
The dimensions should not feel like four unrelated modules. They form a connected lifecycle:

**Wish → Prepare → Experience → Remember**

Example:
- Wish: Travel to Peru.
- Tasks: Research flights, renew passport, book accommodation.
- Routine: Practise Spanish twice a week.
- Memory: Save photos and reflections after the trip.

A Wish can be broken into Tasks. A Routine can generate recurring activity instances. A meaningful experience or achievement can be preserved as a Memory. These relationships are product concepts, not a mandate that every record must follow the entire lifecycle.

---

## 5. The umbrella record: "Crumb"

**Crumb** is the proposed name for an individual record in Wishcrumbs.

> A crumb is anything you want to keep in your life's memory — a wish, a routine, a task or a moment.

- "Add a crumb" can be the general capture action.
- The user then chooses Wish, Routine or Task.
- Memories may be created directly or saved from meaningful experiences, depending on product design.

### UX terminology rule
Use "Crumb" as a brand concept, but do not sacrifice clarity.

Good: Add a crumb · My crumbs · Create a wish · Start a routine · Add a task · Save a memory

Avoid:
- Replacing every common noun with "crumb".
- Making users decode branded language to understand basic actions.
- Calling every screen, feature and notification a "crumb".
- Overusing crumbs, trails and puns in interface copy.

"Crumb" is the current recommendation, not an immutable technical requirement. Validate it through usability testing before hard-coding it across the product (the app currently says "plan").

---

## 6. Vocabulary, voice and tone

### Core terminology

| Concept | Preferred term |
|---|---|
| Overall product | Wishcrumbs |
| Individual umbrella record | Crumb (proposed) |
| Future intention | Wish |
| Recurring behaviour | Routine |
| Actionable responsibility | Task |
| Preserved experience | Memory |
| Personal collection | My crumbs |
| A group of related items | Collection |
| Steps needed to achieve something | Plan / steps |
| Overall history | My journey |
| General capture action | Add a crumb |
| Preserve an experience | Save a memory / Keep this moment |

Use standard terms when clarity matters. Do not invent unfamiliar terminology for basic functions.

### Voice principles
1. **Personal, not corporate.** Speak to one person, not a workforce.
2. **Encouraging, not demanding.** Help users take action without guilt; never scold.
3. **Clear, not overly poetic.** Clarity wins in functional interface copy. Use familiar words and short sentences.
4. **Optimistic, not artificially motivational.** Be positive without sounding like a coach.
5. **Respectful of small things.** Everyday tasks and major life experiences both belong. Unfinished wishes are not failures.

### Example interface copy

| Situation | Suggested copy |
|---|---|
| Empty home | What would you like to do? |
| Add an item | Add a crumb |
| New wish | What have you been wanting to do? |
| Planning | Make it happen |
| Completed item | You made it happen. Want to save the moment? |
| Save a memory | Keep this moment |
| Looking back | Look back · Look how far you have come |
| No current plans | There is always room for a new idea |
| Reminder | Don't forget this |
| Review | Your life, piece by piece |

Other phrases that fit: "Keep this idea somewhere safe." · "A little step towards something you want." · "What would you like to remember?" · "What's next?" · "Take the next step." · "Mark it as done."

Avoid: "Crush your goals!" · "No excuses. Get productive!" · "Maximise productivity" · "You are falling behind." · "Failed task" · "Overdue dreams" · "Optimise every minute" · excessive exclamation marks or forced cuteness.

### Writing conventions
- Use sentence case, not title case, for most interface labels.
- Prefer concise verbs.
- Use contractions where they sound natural.
- Avoid excessive exclamation marks.
- Use the word "crumb" as a recognisable brand device, not a verbal gimmick.

---

## 7. Brand personality

| Attribute | Meaning in practice |
|---|---|
| Personal | Respects that everyone's life is different; warm, direct language. |
| Warm | Friendly and welcoming. |
| Playful | Light and memorable, without being childish; small moments of delight. |
| Thoughtful | Values meaningful details; calm layouts and reflection. |
| Optimistic | Makes room for possibilities; positive prompts without pressure. |
| Calm | Reduces mental clutter rather than adding pressure. |
| Curious | Encourages exploration, discovery and trying new things. |

The brand should feel like a thoughtful personal companion: part notebook, part lightweight organiser, part private collection of life's little pieces. It should not feel like a demanding productivity coach.

### Personality balance
- Playful, but not childish.
- Warm, but not sentimental.
- Modern, but not cold.
- Motivating, but not pushy.
- Memorable, but not quirky at the expense of clarity.

### Brand archetype
A blend of **The Explorer** (encourages discovery and new experiences) and **The Everyperson** (gives everyday life and ordinary tasks equal importance), with a little of **The Creator** (helps people shape a life that feels like their own).

---

## 8. Messaging system

### Primary tagline
**Your external memory for life.**

### Supporting brand line
**Little things make a life.**

### Supporting messages
- Your life, piece by piece. (campaign line and website headline)
- Remember what matters.
- Make room for what you want.
- From little wishes to lived experiences.
- Keep your intentions close.
- Your wishes. Your routines. Your moments.
- Your mind is for living, not remembering everything.
- Collect what matters.
- Every little thing has a place.

### Website hero
**Headline:** Your life, piece by piece.

**Subheadline:** A personal space for everything you want to remember, do and experience. Keep your wishes, routines, tasks and memories together.

**Primary CTA:** Start collecting  
**Secondary CTA:** Discover Wishcrumbs

### Short product description
Wishcrumbs is your external memory for life. Capture what you want to do, organise what you need to do, build routines that matter and keep the memories you want to revisit.

### App-store description
**Remember more. Experience more.**

Wishcrumbs is your personal external memory for life.

Keep your wishes, everyday tasks, recurring routines and meaningful memories in one place.

Whether it's planning your next adventure, remembering to pay a bill, building a reading habit or preserving a special moment, Wishcrumbs helps you keep track of the things that make your life yours.

Your life is made of little things. Don't lose them.

### Social bio
Little wishes. Everyday routines. Big experiences.  
Remember what matters and make life happen.  
Your life, piece by piece.

### Onboarding message
Life is made of little things — the places you want to go, the things you need to do, the routines you keep and the moments you want to remember.

Give them a place. Start with your first crumb.

---

## 9. Visual identity

### Overall art direction
**Warm modern minimalism with playful, tactile details.**

Combine the simplicity of a modern productivity application, the warmth of a personal journal, the emotional character of a memory collection and the playfulness of the Wishcrumbs name. The identity should feel like a beautifully organised personal collection: clean enough for everyday use, warm enough to feel human and distinctive enough to be recognisable.

Think: soft, warm backgrounds; a confident, friendly wordmark; rounded but not overly bubbly shapes; small crumb dots or clustered shapes as a motif; a restrained palette with one recognisable accent; plenty of breathing room.

Avoid: generic productivity-app blue; corporate gradients and abstract tech symbols; literal bread, toast or bakery imagery; childish cartoon illustrations; excessive decoration; overly saturated category colours.

### Wordmark
Preferred wordmark: `wishcrumbs`

- Lowercase.
- Rounded but sophisticated, friendly sans-serif letterforms.
- Highly legible at small sizes.
- A slightly distinctive `w`, `s` or `b` can make it ownable; keep it simple and let the symbol carry the crumb metaphor.

### Symbol
Three to five small rounded pieces arranged as a trail, constellation or growing collection. It should suggest small pieces coming together, a personal journey, memories accumulating over time and different moments forming a bigger picture. It must not look like a bakery logo, food delivery app or generic checklist. ("Crumbs" means small pieces that together form a life.)

The current mark is four crumbs growing along a rising trail, the last one Terracotta (`assets/brand/render.mjs`).

### Logo system to develop
1. Primary horizontal wordmark.
2. Compact wordmark for narrow spaces.
3. App icon.
4. Single-colour version.
5. Light and dark background versions.
6. Small-size version tested at 16, 24 and 32 px.

### Colour palette

| Name | Hex | Role | Type accent |
|---|---|---|---|
| Oat | `#F4EDE2` | Main background | — |
| Cocoa | `#493B35` | Primary text | — |
| Terracotta | `#D98F6B` | Main accent: actions and highlights | Wish |
| Honey | `#E9BD78` | Warm emphasis | Task |
| Sage | `#9BAE91` | Calm secondary states | Routine |
| Lavender | `#B5A1C8` | Reflective details | Memory |
| Forest | `#243D35` | Strong contrast; dark theme | — |
| Cream | `#F4E8D4` | Soft surfaces; text on dark backgrounds | — |

### Colour principles
- Oat and Cocoa create the recognisable foundation; Forest and Cream are the dark theme.
- Terracotta is the main accent; use it consistently.
- Honey, Sage and Lavender mark Task, Routine and Memory. Use them as subtle accents, not as large saturated blocks.
- Do not use all accents at equal strength on one screen.
- Check text and control contrast for accessibility before implementation.

### In the app
The brand hexes are too light for text on Oat, so the app uses deepened tokens (`src/index.css`), each at least 5:1 on its surfaces in both themes:

| Token | Light | Dark | Used for |
|---|---|---|---|
| `accent` | `#A4552F` | `#E9A988` | Brand highlights, stars, Wish/Plan |
| `task` | `#8A5A12` | `#E9BD78` | Task badge |
| `routine` | `#4F6B45` | `#B4C9A9` | Routine badge |
| `memory` | `#6E5A8A` | `#C9B8DA` | Moments timeline |

The logo keeps raw `#D98F6B`.

### Typography
Use a friendly, contemporary sans-serif with excellent screen legibility. Candidates: **Plus Jakarta Sans** (modern, warm, distinctive), **Nunito Sans** (friendly, rounded), **DM Sans** (clean, versatile), **Inter** (highly legible, practical). Confirm licensing and language coverage before shipping. The app ships Plus Jakarta Sans for display headings and Inter for body text.

Hierarchy:
- Display / campaign: expressive weight, generous spacing.
- Screen titles: semibold.
- Body: regular, comfortable line height.
- Metadata: smaller but still accessible.
- Buttons: medium or semibold.

Avoid overly rounded display fonts for long passages.

### Crumb motif
A flexible system of small rounded shapes: a short trail of dots; three or four pieces forming a larger symbol; a cluster that grows as more items are collected; small shapes that connect into a path; scattered pieces used sparingly as decorative punctuation. The motif can stand for an individual item and for the whole collection.

### Illustration
Simple, warm, editorial illustrations with rounded geometry and soft organic forms, human activities and everyday objects, small details that reward attention and limited colours from the palette. Use illustrations to support meaning, not to fill empty space.

### Photography
Authentic details of everyday life: travel and exploration, books and learning, everyday rituals, personal objects, nature, photographs and meaningful moments. Prefer natural light and warm, believable colour over staged perfection, and avoid luxury-only or achievement-only imagery.

An ordinary Tuesday should feel as welcome as a trip around the world.

---

## 10. Product experience principles

1. **Capture quickly.** Users should be able to save an idea before they forget it.
2. **Organise naturally.** Wish, Routine, Task and Memory should be easy to distinguish.
3. **Connect intentions to actions.** Wishes may be broken into tasks; routines may produce recurring actions.
4. **Preserve meaningful experiences.** Encourage memory creation without requiring users to document everything.
5. **Respect privacy.** The experience should feel personal. Sharing should be optional and controlled by the user. Do not claim specific security guarantees unless implemented and verified.
6. **Show the bigger picture.** Over time, help users see what they planned, did, experienced and remembered.
7. **Avoid productivity guilt.** Missed tasks or abandoned wishes should not make the user feel judged.
8. **Keep the system lightweight.** The app should reduce cognitive load, not create another maintenance burden.
9. **Make room for spontaneity** as well as planning.

---

## 11. Differentiation

| Existing product category | Typical focus | Wishcrumbs distinction |
|---|---|---|
| To-do list | Tasks | Connects tasks to broader life intentions. |
| Habit tracker | Repetition | Connects routines to personal goals and memories. |
| Bucket list | Future experiences | Includes everyday responsibilities and recurring activities. |
| Journal | Past and present | Also manages future intentions and actions. |
| Calendar | Time and events | Connects plans, actions and memories. |
| Notes app | Information storage | Gives personal information a meaningful life-oriented structure. |

The differentiation is not simply having four categories. It is the relationship between them.

**Wishcrumbs connects what you want, what you do and what you remember.**

---

## 12. Brand do's and don'ts

### Do
- Treat everyday tasks and big dreams as equally valid.
- Make the brand feel personal and welcoming.
- Use the crumb metaphor with restraint and consistency.
- Celebrate progress without turning life into a competition.
- Keep the visual system simple, recognisable and accessible.

### Don't
- Position the product as only a bucket list or a shopping wishlist.
- Suggest users must be constantly productive.
- Use food or bakery imagery as the central brand idea.
- Overuse crumbs, trails and puns in interface copy.
- Promise that every wish will come true.

---

## 13. Launch communication

### Phase 1 — Establish the identity
- Finalise logo and symbol.
- Establish colour and typography system.
- Create the brand website.
- Define the app's terminology.
- Apply consistent voice across the product.

### Phase 2 — Communicate the philosophy
Introduce Wishcrumbs as an external memory for life. Campaign themes:
- Your mind is for living, not remembering everything.
- Don't let good ideas disappear.
- Your life is more than your to-do list.
- Small things become meaningful over time.

### Phase 3 — Demonstrate the product
Show the full lifecycle with one concrete example:
1. Wish: Travel to Peru.
2. Tasks: Research flights, renew passport, book accommodation.
3. Routine: Practise Spanish twice a week.
4. Memory: Save photographs and reflections after the trip.

### Phase 4 — Build a community
Possible themes: little wishes, favourite routines, small personal achievements, meaningful moments. Do not turn the product into a competition about productivity or the number of completed items.

---

## 14. Brand assets checklist

### Identity
- [ ] Primary wordmark
- [ ] App icon
- [ ] Horizontal and compact logo variants
- [ ] Light and dark logo variants
- [ ] Monochrome logo
- [ ] Colour tokens
- [ ] Typography system
- [ ] Iconography and illustration rules
- [ ] Photography direction

### Digital product
- [ ] App splash screen
- [ ] Onboarding illustrations
- [ ] Empty states
- [ ] Category icons
- [ ] Buttons and interaction states
- [ ] Light and dark themes
- [ ] Accessibility and contrast review

### Marketing
- [ ] Website hero and landing page
- [ ] App Store screenshots
- [ ] Google Play feature graphic
- [ ] Social profile avatar and cover assets
- [ ] Launch announcement templates
- [ ] Brand introduction / elevator pitch

### Legal and availability checks — not yet cleared
- [ ] Search WISHCRUMBS and phonetic variants in TÜRKPATENT.
- [ ] Search EUIPO / TMview.
- [ ] Search USPTO.
- [ ] Search WIPO Global Brand Database.
- [ ] Review at least Classes 9 and 42; assess other classes based on the actual services.
- [ ] Check relevant app stores for identical and confusingly similar names.
- [ ] Check domain availability and social handles with current registrars/platforms.
- [ ] Obtain professional trademark advice before filing or launch.

This document is a creative brand foundation, not a trademark clearance opinion. Wishcrumbs is the selected brand name, but its legal and digital availability must be independently verified.

---

## 15. Success criteria and north star

Evaluate the brand, the experience and every design, product or marketing decision against these questions:

1. Can someone understand Wishcrumbs without assuming it is only a task manager?
2. Do everyday tasks feel as welcome as major life goals?
3. Does "external memory for life" communicate meaningful value?
4. Is the interface understandable without excessive branded terminology?
5. Does the product connect future intentions with past experiences?
6. Does the experience feel personal enough to use for years?
7. Does the product reduce the mental effort of remembering things?
8. Does it encourage action without creating pressure?
9. Does it reinforce the idea that little things make a life?

If the answer is yes, it is probably right for Wishcrumbs.

---

## 16. Source-of-truth summary

| Field | Current decision |
|---|---|
| Brand name | **Wishcrumbs** |
| Product positioning | **Your external memory for life** |
| Practical category | Personal life organiser |
| Primary tagline | **Your external memory for life.** |
| Campaign line | Your life, piece by piece. |
| Supporting brand idea | **Little things make a life.** |
| Brand promise | Never lose track of the things that make your life yours. |
| Umbrella record term | Crumb (recommended; validate with users; the app says "plan") |
| Main dimensions | Wish, Routine, Task, Memory |
| Lifecycle | Wish → Prepare → Experience → Remember |
| Type accents | Wish Terracotta, Task Honey, Routine Sage, Memory Lavender |
| Personality | Personal, warm, thoughtful, playful, optimistic, calm, curious |
| Visual direction | Warm modern minimalism |
| Primary audience | People who want to organise their lives and remember what matters |
| Market orientation | Global |

### Final brand definition
Wishcrumbs is a personal external memory for life. It brings together little wishes, everyday responsibilities, recurring habits and meaningful experiences.

It helps people capture what matters, act on their intentions and preserve the moments that make their lives their own.

**Your external memory for life.**

---

## 17. Open decisions — do not assume these are final

The following need product-owner decisions or validation:

- Whether "Crumb" should be the permanent user-facing umbrella term.
- Whether Memories are a fourth top-level category, or a separate capture/archive area.
- Whether completed Tasks can be converted into Memories.
- Whether Routine occurrences are tracked as separate records.
- How wishes, tasks and routines are scheduled and related.
- Final logo, icon, colour accessibility and typography choices.
- Trademark, company-name and domain clearance in target markets.

Until decided, treat the recommendations in this document as strategic direction rather than implemented product requirements.
