import React, { useEffect, useState } from 'react';
import {
  X,
  Edit3,
  Trash2,
  CheckCircle2,
  Calendar,
  Bell,
  MapPin,
  ExternalLink,
  DollarSign,
  BookOpen,
  Film,
  Sparkles,
  ShoppingBag,
  Feather,
  Compass,
  Clock,
  Play,
  Zap,
  Trophy,
  Star,
  Share2,
} from 'lucide-react';
import { BucketItem, CategoryDefinition, PriorityLevel, StepListKey } from '../types';
import { renderCategoryIcon, categoryColor, categoryLabel } from '../utils/categoryIcons';
import { externalLinkProps } from '../services/platform';
import { shareItem } from '../services/shareOut';
import { isReminderDue as isDue, reminderNextAt } from '../services/notifications';
import { Sheet } from './Sheet';
import { MomentsSwitch } from './KeepInVaultSwitch';
import { ItemMediaStrip } from './ItemMediaStrip';
import { StepList } from './StepList';
import { ExpenseList } from './ExpenseList';
import { formatMoney, formatSpent, wishCurrency } from '../utils/expenses';
import { targetDateTime } from '../utils/targetDate';
import { doneAction } from '../utils/routineTick';
import { PlanConfirm, PlanConfirmKind } from './InlineConfirm';
import { MessageKey, formatDate, formatDateTime, formatNumber, t, kindKey } from '../i18n';
import { TypeBadge } from './PlanTypeControls';

const WHEN_LABELS: Record<PriorityLevel, MessageKey> = {
  someday: 'when.someday',
  until: 'when.until',
};

interface ItemDetailDrawerProps {
  item: BucketItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (item: BucketItem) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (item: BucketItem) => void;
  onStart: (item: BucketItem) => void;
  onToggleHiddenInMemories: (item: BucketItem) => void;
  onToggleStep: (item: BucketItem, stepId: string, list?: StepListKey) => void;
  onAddStep: (item: BucketItem, title: string, list?: StepListKey) => void;
  onRemoveStep: (item: BucketItem, stepId: string, list?: StepListKey) => void;
  onAddExpense: (item: BucketItem, amount: number, note?: string, currency?: string) => void;
  onRemoveExpense: (item: BucketItem, expenseId: string) => void;
  categoryDef?: CategoryDefinition;
}

export const ItemDetailDrawer: React.FC<ItemDetailDrawerProps> = ({
  item,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleComplete,
  onStart,
  onToggleHiddenInMemories,
  onToggleStep,
  onAddStep,
  onRemoveStep,
  onAddExpense,
  onRemoveExpense,
  categoryDef,
}) => {
  const [confirming, setConfirming] = useState<PlanConfirmKind | null>(null);
  const toggleConfirm = (kind: PlanConfirmKind) => setConfirming((prev) => (prev === kind ? null : kind));
  // A confirm left open belongs to the plan it was opened for
  useEffect(() => setConfirming(null), [item?.id, isOpen]);
  if (!isOpen || !item) return null;

  const isCompleted = item.status === 'completed';
  const isStarted = !isCompleted && Boolean(item.startedAt);
  const editLabel = t(kindKey('actions.editPlan', item.type));
  const deleteLabel = t(kindKey('actions.deletePlan', item.type));
  const shareLabel = t(kindKey('actions.sharePlan', item.type));
  const expenses = item.expenses || [];
  const currency = wishCurrency(item);
  // Per currency, so money paid in another currency is shown beside the budget's, never added to it
  const spent = formatSpent(expenses, currency);

  const formattedStartedAt = isStarted
    ? formatDate(item.startedAt!, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const formattedCompletedAt =
    isCompleted && item.completedAt
      ? formatDate(item.completedAt, {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        })
      : null;

  const targetTime = targetDateTime(item);
  const formattedTargetDate = targetTime !== null
    ? formatDate(targetTime, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  // Reminder info
  const isReminderDue = !isCompleted && Boolean(item.reminder?.date) && isDue(item.reminder!);
  const nextReminderAt = item.reminder?.date ? reminderNextAt(item.reminder) : null;

  return (
    <Sheet isOpen onClose={onClose}>
        {/* Top Header Bar */}
        <div className="px-5 py-3.5 border-b border-ink/10 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-ink/60 font-medium">
            <span className="flex items-center gap-1.5 font-semibold text-ink">
              <span
                className="shrink-0 transition-colors"
                style={{ color: categoryColor(categoryDef?.accentColor) }}
              >
                {renderCategoryIcon(categoryDef?.icon || item.categoryId, 'w-3.5 h-3.5')}
              </span>
              <span>{categoryLabel(categoryDef, item.categoryId)}</span>
            </span>
            <TypeBadge type={item.type} />
            <span aria-hidden="true">·</span>
            <span>
              {item.priority === 'until' && targetTime !== null
                ? t('drawer.untilShort', { date: formatDate(targetTime, { month: 'short', day: 'numeric' }) })
                : t(WHEN_LABELS.someday)}
            </span>
          </div>

          <button
            onClick={onClose}
            aria-label={t('actions.close')}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-ink/50 hover:text-ink hover:bg-ink/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Detail Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Photograph if available */}
          {item.photos && item.photos.length > 0 && (
            <div className="rounded-2xl overflow-hidden aspect-[16/10] border border-ink/12 bg-paper-deep shadow-xs">
              <img
                src={item.photos[0]}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Title */}
          <div>
            <h2 className="font-serif-journal text-2xl sm:text-3xl font-medium tracking-tight text-ink leading-snug">
              {item.title}
            </h2>

            {/* Author / Creator info */}
            {item.mediaMeta?.authorOrCreator && (
              <p className="text-sm text-ink/75 italic mt-1 font-medium">
                {t('drawer.by', { author: item.mediaMeta.authorOrCreator })}
                {item.mediaMeta.formatOrEdition && (
                  <span className="font-normal not-italic text-ink/50">
                    {' '}
                    ({item.mediaMeta.formatOrEdition})
                  </span>
                )}
              </p>
            )}
          </div>

          {/* Description & Reflections */}
          {item.description && (
            <div className="prose text-sm text-ink/80 leading-relaxed font-sans border-l-2 border-ink/20 pl-3.5 py-0.5">
              {item.description}
            </div>
          )}

          {/* Photos and files added along the way (the first photo is the cover above) */}
          {((item.photos?.length ?? 0) > 1 || (item.attachments?.length ?? 0) > 0) && (
            <div className="-mt-1.5">
              <ItemMediaStrip
                photos={item.photos.slice(1)}
                photoNotes={item.photoNotes}
                attachments={item.attachments}
              />
            </div>
          )}

          {/* Prep before starting: editable until then, kept for reference afterwards */}
          {((!isStarted && !isCompleted) || (item.prepSteps?.length ?? 0) > 0) && (
            <StepList
              kind="prep"
              steps={item.prepSteps || []}
              onToggle={(stepId) => onToggleStep(item, stepId, 'prepSteps')}
              onAdd={(title) => onAddStep(item, title, 'prepSteps')}
              onRemove={(stepId) => onRemoveStep(item, stepId, 'prepSteps')}
            />
          )}

          {/* Smaller steps toward the wish; finishing it leaves them as they are */}
          <StepList
            steps={item.steps || []}
            onToggle={(stepId) => onToggleStep(item, stepId)}
            onAdd={(title) => onAddStep(item, title)}
            onRemove={(stepId) => onRemoveStep(item, stepId)}
          />

          {/* Money spent on the wish: added while in progress or once it's finished */}
          {(isStarted || isCompleted || expenses.length > 0) && (
            <ExpenseList
              expenses={expenses}
              title={item.title}
              currency={currency}
              onAdd={isStarted || isCompleted ? (amount, note, code) => onAddExpense(item, amount, note, code) : undefined}
              onRemove={(expenseId) => onRemoveExpense(item, expenseId)}
            />
          )}

          {/* In Progress */}
          {formattedStartedAt && (
            <div className="flex items-center gap-2 text-xs text-ink/70">
              <Zap className="w-4 h-4 text-positive" />
              <span>{t('drawer.inProgressSince', { date: formattedStartedAt })}</span>
            </div>
          )}

          {/* Target Date */}
          {formattedTargetDate && (
            <div className="flex items-center gap-2 text-xs text-ink/70">
              <Calendar className="w-4 h-4 text-accent" />
              <span>{t('drawer.until', { date: formattedTargetDate })}</span>
            </div>
          )}

          {/* Location Marker */}
          {item.location && item.location.name && (
            <div className="p-3.5 bg-card rounded-xl border border-ink/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-accent shrink-0" />
                <div className="truncate">
                  <span className="text-xs font-semibold text-ink block truncate">
                    {item.location.name}
                  </span>
                  {item.location.cityOrCountry && (
                    <span className="text-[11px] text-ink/60 block truncate">
                      {item.location.cityOrCountry}
                    </span>
                  )}
                </div>
              </div>
              <a
                {...externalLinkProps(
                  `https://maps.google.com/?q=${encodeURIComponent(
                    `${item.location.name} ${item.location.cityOrCountry || ''}`
                  )}`
                )}
                className="text-xs text-link hover:underline font-medium shrink-0 flex items-center gap-1"
              >
                <span>{t('drawer.maps')}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Budget Tracker Progress */}
          {item.budget && item.budget.estimatedCost > 0 && (
            <div className="p-4 bg-card rounded-xl border border-ink/10 space-y-2">
              <div className="flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-1.5 text-positive">
                  <DollarSign className="w-4 h-4" />
                  <span>{t('form.budget')}</span>
                </div>
                <span className="font-mono text-sm font-semibold text-ink">
                  {formatMoney(item.budget.savedAmount, currency)} / {formatMoney(item.budget.estimatedCost, currency)}
                </span>
              </div>
              <div className="w-full h-2 bg-paper border border-ink/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-positive transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round((item.budget.savedAmount / item.budget.estimatedCost) * 100)
                    )}%`,
                  }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-ink/50 font-mono">
                <span>
                  {t('drawer.saved', {
                    percent: formatNumber(item.budget.savedAmount / item.budget.estimatedCost, {
                      style: 'percent',
                      maximumFractionDigits: 0,
                    }),
                  })}
                </span>
                <span>{t('drawer.toGo', { amount: formatMoney(item.budget.estimatedCost - item.budget.savedAmount, currency) })}</span>
              </div>
              {spent && (
                <div className="pt-2 border-t border-ink/8 text-[11px] text-ink/70 font-mono">
                  {t('drawer.spentOf', { spent, budget: formatMoney(item.budget.estimatedCost, currency) })}
                </div>
              )}
            </div>
          )}

          {/* External Reference Link */}
          {item.linkUrl && (
            <div className="p-3 bg-card rounded-xl border border-ink/10 flex items-center justify-between">
              <span className="text-xs text-ink/60 truncate mr-2">{item.linkUrl}</span>
              <a
                {...externalLinkProps(item.linkUrl)}
                aria-label={t('drawer.openLink')}
                className="text-xs text-link font-semibold hover:underline flex items-center gap-1 shrink-0"
              >
                <span>{t('actions.open')}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}

          {/* Scheduled reminder status */}
          {item.reminder && item.reminder.date && (
            <div
              className={`p-4 rounded-xl border space-y-2.5 ${
                isReminderDue
                  ? 'bg-warm border-alert/30 text-alert'
                  : 'bg-card border-ink/10 text-ink'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Bell className="w-4 h-4 text-accent" />
                  <span>
                    {isReminderDue
                      ? t('horizon.dueNow')
                      : nextReminderAt === null
                        ? t('drawer.reminderPassed')
                        : t('drawer.nextReminder', {
                            date: formatDateTime(nextReminderAt, {
                              month: 'short',
                              day: 'numeric',
                              hour: 'numeric',
                              minute: '2-digit',
                            }),
                          })}
                  </span>
                </div>
                {item.reminder.recurrence !== 'none' && (
                  <span className="text-[11px] opacity-70">{t(`drawer.repeats.${item.reminder.recurrence}` as MessageKey)}</span>
                )}
              </div>

            </div>
          )}

          {/* The memory written when it was finished */}
          {isCompleted && (formattedCompletedAt || (item.completionRating ?? 0) > 0 || item.completionReflection) && (
            <div className="p-4 bg-card rounded-xl border border-ink/10 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-ink/70">
                <span className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-positive" />
                  <span>{formattedCompletedAt ? t('drawer.doneOn', { date: formattedCompletedAt }) : t('actions.done')}</span>
                </span>
                {(item.completionRating ?? 0) > 0 && (
                  <span
                    className="flex items-center gap-0.5"
                    aria-label={t('drawer.rated', { rating: item.completionRating! })}
                  >
                    {Array.from({ length: item.completionRating! }, (_, n) => (
                      <Star key={n} className="w-3 h-3 text-accent fill-accent" />
                    ))}
                  </span>
                )}
              </div>
              {item.completionReflection && (
                <p className="font-serif-journal text-sm text-ink/80 italic leading-relaxed">
                  “{item.completionReflection}”
                </p>
              )}
            </div>
          )}

          {isCompleted && (
            <MomentsSwitch item={item} onToggle={() => onToggleHiddenInMemories(item)} />
          )}
        </div>

        {/* Fixed Sticky Action Footer */}
        <div className="p-4 bg-paper border-t border-ink/10">
          {/* Start, Done and Delete confirm here first */}
          <PlanConfirm
            kind={confirming}
            item={item}
            className="mb-3"
            onCancel={() => setConfirming(null)}
            onConfirm={(kind) => {
              setConfirming(null);
              if (kind === 'done') onToggleComplete(item);
              else if (kind === 'delete') onDelete(item.id);
              else onStart(item);
            }}
          />
          <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                onClose();
                onEdit(item);
              }}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-ink/15 bg-card text-ink/80 hover:text-ink hover:bg-paper hover:border-ink/30 transition-colors"
              title={editLabel}
              aria-label={editLabel}
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => shareItem(item, categoryDef)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-ink/15 bg-card text-ink/80 hover:text-ink hover:bg-paper hover:border-ink/30 transition-colors"
              title={shareLabel}
              aria-label={shareLabel}
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => toggleConfirm('delete')}
              aria-expanded={confirming === 'delete'}
              className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg transition-colors ${
                confirming === 'delete' ? 'text-danger bg-red-500/10' : 'text-ink/40 hover:text-danger hover:bg-red-500/10'
              }`}
              title={deleteLabel}
              aria-label={deleteLabel}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {/* There's no Stop: once started, a plan is finished or deleted */}
            {!isCompleted && !isStarted && (
              <button
                onClick={() => toggleConfirm('start')}
                aria-expanded={confirming === 'start'}
                title={t('actions.startTitle')}
                aria-label={t('actions.start')}
                className="min-h-[40px] px-3 flex items-center justify-center gap-1.5 rounded-lg border border-ink/15 bg-card text-xs font-semibold text-ink/80 hover:text-ink hover:bg-paper hover:border-ink/30 transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{t('actions.start')}</span>
              </button>
            )}
            {!isCompleted && doneAction(item).kind !== 'ahead' && (
              // Opens the inline confirm above; App closes the sheet once it's done
              <button
                onClick={() => toggleConfirm('done')}
                aria-expanded={confirming === 'done'}
                title={t(kindKey('actions.markDone', item.type))}
                aria-label={t(kindKey('actions.markDone', item.type))}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg shadow-2xs transition-all bg-[#4A6B56] hover:bg-[#3d5947] text-white"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
          </div>
        </div>
    </Sheet>
  );
};
