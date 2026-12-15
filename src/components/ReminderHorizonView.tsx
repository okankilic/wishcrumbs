import React, { useEffect, useState } from 'react';
import { Bell, BellOff, AlertTriangle, Sunrise } from 'lucide-react';
import { BucketItem, CategoryDefinition } from '../types';
import { EmptyState } from './EmptyState';
import { renderCategoryIcon, categoryColor, categoryLabel } from '../utils/categoryIcons';
import { getNotificationPermission, requestNotificationPermission } from '../services/notifications';
import { ItemActions } from './ItemActions';
import { horizonSlot } from '../utils/targetDate';
import { TimeRange, rangeLabel } from '../utils/timeRange';
import { MessageKey, formatDate, formatDateTime, formatTime, t } from '../i18n';
import { TypeBadge } from './PlanTypeControls';
import { CARD_BOX, CARD_CATEGORY, CARD_TITLE, SECTION_COUNT, SECTION_HEADING } from './typography';

interface ReminderHorizonViewProps {
  items: BucketItem[];
  categories: CategoryDefinition[];
  onToggleComplete: (item: BucketItem) => void;
  onStart: (item: BucketItem) => void;
  onDelete: (id: string) => void;
  onSelect: (item: BucketItem) => void;
  onNotificationsEnabled: () => void;
  // The time filter (rendered by App.tsx beside the category filter); items are already narrowed to it
  range: TimeRange;
  // Set while search or a category pick hides plans
  onClearFilters?: () => void;
}

export const ReminderHorizonView: React.FC<ReminderHorizonViewProps> = ({
  items,
  categories,
  onToggleComplete,
  onStart,
  onDelete,
  onSelect,
  onNotificationsEnabled,
  range,
  onClearFilters,
}) => {
  const [notificationState, setNotificationState] = useState<string>('unsupported');
  // The Due group starts folded so the upcoming timeline stays in view
  const [showDue, setShowDue] = useState(false);

  useEffect(() => {
    getNotificationPermission().then(setNotificationState);
  }, []);

  const handleEnableNotifications = async () => {
    const res = await requestNotificationPermission();
    setNotificationState(res);
    if (res === 'granted') onNotificationsEnabled();
  };

  const now = Date.now();

  // Sort and classify: due (with the time it came due) vs upcoming (with its next alert time).
  // A wish with only an Until date (or a reminder that can't be read) is placed on its target day,
  // and one with no date at all goes to Someday, in Journal order
  const dueItems: BucketItem[] = [];
  const upcomingItems: BucketItem[] = [];
  const somedayItems: BucketItem[] = [];
  const alertTimes = new Map<string, number>();
  const targetOnly = new Set<string>();

  items.forEach((item) => {
    if (item.status !== 'active' || item.startedAt) return;
    const slot = horizonSlot(item, now);
    if (slot.kind === 'someday') {
      somedayItems.push(item);
      return;
    }
    (slot.kind === 'due' ? dueItems : upcomingItems).push(item);
    alertTimes.set(item.id, slot.at);
    if (slot.source === 'until') targetOnly.add(item.id);
  });

  // Sort chronologically (Due: the longest overdue first)
  upcomingItems.sort((a, b) => alertTimes.get(a.id)! - alertTimes.get(b.id)!);
  dueItems.sort((a, b) => alertTimes.get(a.id)! - alertTimes.get(b.id)!);

  const reminderDate = (item: BucketItem) => new Date(alertTimes.get(item.id)!);

  const formatReminderDate = (item: BucketItem) =>
    formatDateTime(reminderDate(item), {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

  // Group upcoming (already chronological) by local calendar day
  const todayKey = new Date().toDateString();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowKey = tomorrow.toDateString();
  const currentYear = new Date().getFullYear();

  const upcomingGroups: { key: string; label: string; items: BucketItem[] }[] = [];
  upcomingItems.forEach((item) => {
    const date = reminderDate(item);
    const key = date.toDateString();
    const last = upcomingGroups[upcomingGroups.length - 1];
    if (last && last.key === key) {
      last.items.push(item);
      return;
    }
    const label =
      key === todayKey
        ? t('time.today')
        : key === tomorrowKey
          ? t('time.tomorrow')
          : formatDate(date, {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              ...(date.getFullYear() !== currentYear && { year: 'numeric' }),
            });
    upcomingGroups.push({ key, label, items: [item] });
  });

  // Timeline entry: rail marker + schedule label, then a card mirroring ItemRow:
  // Category row + Icon, Title, extras, action row
  const renderEntry = (
    item: BucketItem,
    tone: 'due' | 'scheduled',
    schedule: React.ReactNode,
    extras?: React.ReactNode
  ) => {
    const cat = categories.find((c) => c.id === item.categoryId);
    return (
      <div key={item.id} className="relative">
        {/* Timeline marker */}
        <span
          aria-hidden
          className="absolute -left-[25.5px] top-1 w-3 h-3 rounded-full ring-4 ring-page"
          style={{
            backgroundColor: tone === 'due' ? '#C05621' : categoryColor(cat?.accentColor),
          }}
        />
        {schedule && <div className="text-[11px] leading-5 mb-1.5 truncate">{schedule}</div>}
        <article
          onClick={() => onSelect(item)}
          className={`border ${CARD_BOX} cursor-pointer transition-all duration-150 ${
            tone === 'due'
              ? 'bg-warm border-alert/30 hover:border-alert/50'
              : 'bg-card border-ink/12 hover:border-ink/25'
          }`}
        >
          {/* Icon | Category (same as ItemRow) */}
          <div className="flex items-center gap-1.5">
            <span
              className="shrink-0"
              style={{ color: categoryColor(cat?.accentColor) }}
            >
              {renderCategoryIcon(cat?.icon || item.categoryId, 'w-3.5 h-3.5')}
            </span>
            <div className="flex-1 flex items-baseline gap-1.5 min-w-0">
              <span className={CARD_CATEGORY}>
                {categoryLabel(cat, item.categoryId)}
              </span>
              <TypeBadge type={item.type} />
            </div>
          </div>
          <h4 className={`${CARD_TITLE} line-clamp-2`}>
            {item.title}
          </h4>
          {extras && <div className="pt-1">{extras}</div>}
          <ItemActions
            item={item}
            onStart={onStart}
            onToggleComplete={onToggleComplete}
            onDelete={onDelete}
          />
        </article>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Enable-alerts prompt (only while the browser hasn't been asked yet) */}
      {notificationState === 'default' && (
        <div className="bg-warm border border-alert/30 rounded-lg px-4 py-2.5 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-xs text-ink/75 min-w-0">
            <Bell className="w-3.5 h-3.5 shrink-0 text-alert" />
            <span>{t('alerts.prompt')}</span>
          </span>
          <button
            onClick={handleEnableNotifications}
            className="shrink-0 min-h-[44px] px-3 text-xs font-semibold rounded-md bg-ink text-paper hover:bg-ink/85 transition-colors"
          >
            {t('actions.enable')}
          </button>
        </div>
      )}
      {notificationState === 'denied' && (
        <p className="flex items-center gap-2 px-1 text-[11px] text-ink/55">
          <BellOff className="w-3.5 h-3.5 shrink-0" />
          <span>{t('alerts.denied')}</span>
        </p>
      )}

      {/* Timeline: Due first, then upcoming grouped by day, then Someday */}
      {(dueItems.length > 0 || upcomingGroups.length > 0 || somedayItems.length > 0) && (
        <div className="relative pl-8">
          {/* Timeline rail */}
          <div aria-hidden className="absolute left-3 top-2 bottom-2 w-px bg-ink/15" />

          <div className="space-y-8">
            {dueItems.length > 0 && (
              <section className="space-y-4">
                <div className="relative flex items-center justify-between gap-3">
                  <span
                    aria-hidden
                    className="absolute -left-[23.5px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#C05621] ring-4 ring-page"
                  />
                  <span className="flex items-center gap-2 text-xs uppercase tracking-wider font-semibold text-alert">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{t('horizon.due')}</span>
                    <span className="font-mono text-[11px] font-normal text-alert/70">{dueItems.length}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowDue((v) => !v)}
                    aria-expanded={showDue}
                    aria-label={showDue ? t('horizon.collapseDue') : t('horizon.showDue')}
                    className="min-h-[44px] px-3 -my-3 text-xs font-medium text-ink/70 hover:text-ink"
                  >
                    {showDue ? t('actions.close') : t('actions.show')}
                  </button>
                </div>

                {showDue && dueItems.map((item) =>
                  renderEntry(
                    item,
                    'due',
                    <>
                      <span className="font-mono font-medium text-accent">
                        {targetOnly.has(item.id)
                          ? formatDate(reminderDate(item), {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                              ...(reminderDate(item).getFullYear() !== currentYear && { year: 'numeric' }),
                            })
                          : formatReminderDate(item)}
                      </span>
                      <span className="font-semibold text-alert"> · {t('horizon.dueNow')}</span>
                    </>
                  )
                )}
              </section>
            )}

            {upcomingGroups.map((group) => (
              <section key={group.key} className="space-y-4">
                <div className="relative flex items-baseline gap-2">
                  <span
                    aria-hidden
                    className="absolute -left-[23.5px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-ink ring-4 ring-page"
                  />
                  <h3 className={SECTION_HEADING}>
                    {group.label}
                  </h3>
                  <span className={SECTION_COUNT}>{group.items.length}</span>
                </div>

                {group.items.map((item) =>
                  renderEntry(
                    item,
                    'scheduled',
                    targetOnly.has(item.id) ? null : (
                      <>
                        <span className="font-mono font-medium text-accent">
                          {formatTime(reminderDate(item))}
                        </span>
                        {item.reminder?.recurrence && item.reminder.recurrence !== 'none' && (
                          <span className="text-ink/40"> · {t(`horizon.recurrence.${item.reminder.recurrence}` as MessageKey)}</span>
                        )}
                      </>
                    )
                  )
                )}
              </section>
            ))}

            {somedayItems.length > 0 && (
              <section className="space-y-4">
                <div className="relative flex items-baseline gap-2">
                  <span
                    aria-hidden
                    className="absolute -left-[23.5px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-ink/40 ring-4 ring-page"
                  />
                  <h3 className={SECTION_HEADING}>
                    {t('when.someday')}
                  </h3>
                  <span className={SECTION_COUNT}>{somedayItems.length}</span>
                </div>

                {somedayItems.map((item) =>
                  renderEntry(
                    item,
                    'scheduled',
                    <span className="font-mono font-medium text-ink/50">{t('when.someday')}</span>
                  )
                )}
              </section>
            )}
          </div>
        </div>
      )}

      {/* Empty state: no upcoming plans at all */}
      {dueItems.length === 0 && upcomingItems.length === 0 && somedayItems.length === 0 && (
        <EmptyState
          icon={<Sunrise className="w-6 h-6 stroke-[1.5]" />}
          title={range === 'all' ? t('empty.horizonTitle') : t('empty.horizonRangeTitle', { range: rangeLabel(range) })}
          hint={range === 'all' ? t('empty.horizonHint') : t('empty.horizonRangeHint')}
          onClearFilters={onClearFilters}
        />
      )}
    </div>
  );
};
