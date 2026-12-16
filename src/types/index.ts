// A plan either has an Until date or is Someday
export type PriorityLevel = 'someday' | 'until';

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface CategoryDefinition {
  id: string; // The lowercase verb for built-in categories; categories saved by older builds may have other ids
  verb: string; // Action verb used as the category label, e.g. "Go", "Read", "Buy" (see DEFAULT_CATEGORIES)
  icon: string; // Lucide icon identifier
  accentColor: string;
  keepInVault?: boolean; // Whether this category's plans show in the Vault (set in Settings)
}

export interface ReminderConfig {
  date: string; // ISO format: YYYY-MM-DD or YYYY-MM-DDTHH:mm
  recurrence: RecurrenceType;
  lastNotifiedAt?: string | null;
  doneThrough?: string; // ISO time of the latest occurrence ticked off with ✓ (routines)
}

export interface LocationInfo {
  name: string;
  cityOrCountry?: string;
}

export interface BudgetInfo {
  estimatedCost: number;
  savedAmount: number; // in the wish's currency (BucketItem.currency)
}

export interface MediaMeta {
  authorOrCreator?: string; // author for books, director for films, artisan for buys
  formatOrEdition?: string; // hardcover, kindle, 35mm, streaming, vinyl, etc.
  progress?: string;        // e.g. "Chapter 4" or "Season 2"
}

// Metadata for a video/PDF whose bytes are stored in IndexedDB (src/services/attachments.ts)
export interface AttachmentMeta {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  addedAt: string;
  note?: string; // optional caption, max 100 chars
}

export const MEDIA_NOTE_MAX_LENGTH = 100;

// A smaller step toward a wish, ticked off on its own (BucketItem.steps)
export interface WishStep {
  id: string;
  title: string;
  doneAt?: string; // ISO timestamp, set while ticked
}

export const STEP_TITLE_MAX_LENGTH = 100;

// Which of a wish's checklists a step belongs to
export type StepListKey = 'steps' | 'prepSteps';

// Money spent on a wish along the way (BucketItem.expenses)
export interface WishExpense {
  id: string;
  amount: number; // > 0, in `currency`
  currency?: string; // ISO 4217 code it was paid in; missing means the wish's currency (BucketItem.currency)
  note?: string; // max EXPENSE_NOTE_MAX_LENGTH chars
  spentAt: string; // ISO timestamp
}

export const EXPENSE_NOTE_MAX_LENGTH = 60;

// What kind of plan an item is; a routine always has a repeating reminder (the form enforces it)
export type PlanType = 'plan' | 'task' | 'routine';
export const PLAN_TYPES: PlanType[] = ['plan', 'task', 'routine'];

export interface BucketItem {
  id: string;
  categoryId: string;
  customCategoryName?: string;
  title: string;
  description: string;
  priority: PriorityLevel;
  type: PlanType;
  targetDate?: string;
  location?: LocationInfo;
  budget?: BudgetInfo;
  currency?: string; // ISO 4217 code for the budget and expenses; App stamps the Settings default on wishes without one
  mediaMeta?: MediaMeta;
  photos: string[];
  photoNotes?: Record<string, string>; // keyed by photoKey(photo), see src/utils/photoKey.ts
  attachments?: AttachmentMeta[];
  linkUrl?: string;
  prepSteps?: WishStep[]; // Checklist to get ready before starting, in order; starting or finishing leaves it as it is
  steps?: WishStep[]; // Checklist of smaller steps toward the wish, in order; finishing the wish leaves them as they are
  expenses?: WishExpense[]; // Money spent on the wish, oldest first; finishing the wish leaves them as they are
  reminder?: ReminderConfig;
  status: 'active' | 'completed' | 'archived';
  startedAt?: string; // ISO timestamp, set while the item is in progress
  completedAt?: string;
  completionReflection?: string;
  completionRating?: number; // 1-5 stars or rating
  hiddenInMemories?: boolean; // A finished wish is left off the Memories timeline while this is set
  createdAt: string;
  updatedAt: string;
}

export type ViewTab = 'feed' | 'reminders' | 'inprogress' | 'vault' | 'milestones';
