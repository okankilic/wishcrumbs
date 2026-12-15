import React, { useEffect, useRef } from 'react';
import { Zap, MapPin, Play } from 'lucide-react';
import { BucketItem, CategoryDefinition } from '../types';
import { renderCategoryIcon, categoryColor, categoryLabel } from '../utils/categoryIcons';
import { formatSpent, wishCurrency } from '../utils/expenses';
import { ItemActions } from './ItemActions';
import { ItemMediaStrip } from './ItemMediaStrip';
import { StepList } from './StepList';
import { EmptyState } from './EmptyState';
import { formatDate, t } from '../i18n';
import { tRich } from '../i18n/rich';
import { TypeBadge } from './PlanTypeControls';
import { CARD_BOX, CARD_CATEGORY, CARD_META, CARD_TITLE } from './typography';

interface InProgressViewProps {
  items: BucketItem[];
  categories: CategoryDefinition[];
  onSelect: (item: BucketItem) => void;
  onToggleComplete: (item: BucketItem) => void;
  onDelete: (id: string) => void;
  onAddPhoto: (item: BucketItem, photoDataUrl: string, note?: string) => void;
  onAddAttachment: (item: BucketItem, file: File, note?: string) => void;
  onToggleStep: (item: BucketItem, stepId: string) => void;
  onAddExpense: (item: BucketItem, amount: number, note?: string, currency?: string) => void;
  // A wish that was just started: scrolled into view, focused and briefly highlighted
  focusId?: string | null;
  onFocusDone?: () => void;
  // Set while search or a category pick hides plans
  onClearFilters?: () => void;
}

const FOCUS_HIGHLIGHT_MS = 1600;

const DAY_MS = 24 * 60 * 60 * 1000;

export const InProgressView: React.FC<InProgressViewProps> = ({
  items,
  categories,
  onSelect,
  onToggleComplete,
  onDelete,
  onAddPhoto,
  onAddAttachment,
  onToggleStep,
  onAddExpense,
  focusId,
  onFocusDone,
  onClearFilters,
}) => {
  const cardRefs = useRef(new Map<string, HTMLElement>());
  const hasFocusTarget = !!focusId && items.some((i) => i.id === focusId);

  useEffect(() => {
    if (!focusId) return;
    const el = cardRefs.current.get(focusId);
    if (el) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el.focus({ preventScroll: true });
    }
    const timer = window.setTimeout(() => onFocusDone?.(), FOCUS_HIGHLIGHT_MS);
    return () => window.clearTimeout(timer);
    // Runs once the card is on screen; onFocusDone changes every render
  }, [focusId, hasFocusTarget]);

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Zap className="w-6 h-6 stroke-[1.5]" />}
        title={t('empty.nowTitle')}
        hint={tRich('empty.nowHint', {
          icon: (
            <>
              <Play aria-hidden className="inline w-3 h-3 -mt-0.5 mx-0.5" />
              <span className="sr-only">{t('actions.start')}</span>
            </>
          ),
        })}
        onClearFilters={onClearFilters}
      />
    );
  }

  return (
    <div className="space-y-2 sm:space-y-2.5">
      {items.map((item) => {
        const cat = categories.find((c) => c.id === item.categoryId);
        const started = item.startedAt ? new Date(item.startedAt) : null;
        const days = started ? Math.max(0, Math.floor((Date.now() - started.getTime()) / DAY_MS)) : 0;
        const sinceStr = started
          ? formatDate(started, { month: 'short', day: 'numeric', year: 'numeric' })
          : null;
        const spent = formatSpent(item.expenses, wishCurrency(item));

        return (
          <article
            key={item.id}
            ref={(el) => {
              if (el) cardRefs.current.set(item.id, el);
              else cardRefs.current.delete(item.id);
            }}
            tabIndex={-1}
            data-item-id={item.id}
            onClick={() => onSelect(item)}
            className={`bg-card border ${CARD_BOX} cursor-pointer hover:border-ink/25 transition-all duration-300 focus:outline-none ${
              item.id === focusId ? 'border-accent/50 ring-2 ring-accent/60' : 'border-ink/12'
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

            <h3 className={CARD_TITLE}>
              {item.title}
            </h3>

            {/* Since + Spent + Location */}
            {(sinceStr || spent || item.location?.name) && (
              <div className={`flex items-center gap-2 ${CARD_META} min-w-0`}>
                {sinceStr && (
                  <span className="font-mono-journal shrink-0">
                    {t('now.since', { date: sinceStr })} · {t('now.days', { count: days })}
                  </span>
                )}
                {spent && (
                  <span className="font-mono-journal shrink-0 text-positive">
                    {t('money.spent', { amount: spent })}
                  </span>
                )}
                {item.location?.name && (
                  <span className="flex items-center gap-1 min-w-0">
                    <MapPin className="w-3 h-3 text-accent shrink-0" />
                    <span className="truncate">
                      {item.location.name}
                      {item.location.cityOrCountry ? `, ${item.location.cityOrCountry}` : ''}
                    </span>
                  </span>
                )}
              </div>
            )}

            {/* Steps are ticked right here, where the work happens */}
            {(item.steps?.length ?? 0) > 0 && (
              <StepList steps={item.steps!} onToggle={(stepId) => onToggleStep(item, stepId)} compact />
            )}

            <ItemMediaStrip
              photos={item.photos || []}
              photoNotes={item.photoNotes}
              attachments={item.attachments}
            />

            <ItemActions
              item={item}
              onToggleComplete={onToggleComplete}
              onDelete={onDelete}
              onAddPhoto={onAddPhoto}
              onAddAttachment={onAddAttachment}
              onAddExpense={onAddExpense}
            />
          </article>
        );
      })}
    </div>
  );
};
