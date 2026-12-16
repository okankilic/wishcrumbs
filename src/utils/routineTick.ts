import { BucketItem } from '../types';
import { doneThroughTime, isReminderDue, reminderDueAt, reminderNextAt } from '../services/notifications';
import { formatDate } from '../i18n';

// What ✓ does. Plans and tasks finish for good; a routine only ticks one occurrence and comes back:
// - 'tick': marks the occurrence at `at` done (the one due now, else the next one)
// - 'ahead': the coming occurrence is already ticked, so ✓ stays hidden until its time passes
// - 'finish': finishes the plan (also older routines without a readable repeating reminder)
export type DoneAction = { kind: 'tick'; at: number } | { kind: 'ahead' } | { kind: 'finish' };

export const doneAction = (item: Pick<BucketItem, 'type' | 'reminder'>, now = Date.now()): DoneAction => {
  const { reminder } = item;
  if (item.type !== 'routine' || !reminder?.date || reminder.recurrence === 'none') return { kind: 'finish' };
  const next = reminderNextAt(reminder, now);
  if (next === null) return { kind: 'finish' };
  if (isReminderDue(reminder, now)) return { kind: 'tick', at: reminderDueAt(reminder, now) ?? now };
  return doneThroughTime(reminder) > now ? { kind: 'ahead' } : { kind: 'tick', at: next };
};

// "Fri, Jan 1", with the year when it isn't this one
export const tickDateLabel = (at: number): string =>
  formatDate(at, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    ...(new Date(at).getFullYear() !== new Date().getFullYear() && { year: 'numeric' }),
  });
