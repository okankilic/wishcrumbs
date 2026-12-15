// One type scale for every tab's cards and section headers (Trail, Horizon, Now, Moments, Vault).
// Reuse these instead of copying class strings, so the tabs can't drift apart.

/** Padding, radius and spacing of a plan card; each tab adds its own background and border. */
export const CARD_BOX = 'rounded-xl px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-1 shadow-[var(--item-shadow)]';

/** The verb label on a card's top row. */
export const CARD_CATEGORY = 'shrink-0 text-[11px] uppercase tracking-wider text-ink/60 font-semibold leading-tight';

/** A plan's title on a card. */
export const CARD_TITLE = 'font-serif-journal text-[15px] sm:text-base font-medium tracking-tight text-ink leading-snug';

/** Small lines around a card: dates, schedule, spent, place. */
export const CARD_META = 'text-[11px] text-ink/55';

/** A group header in a tab's list (a day, a month, Due, Summary, Done…). */
export const SECTION_HEADING = 'text-xs uppercase tracking-wider font-semibold text-ink/70';

/** The count beside a section header. */
export const SECTION_COUNT = 'font-mono text-[11px] text-ink/50';
