import React, { useState } from 'react';
import { Star, Quote, Check, EyeOff, ChevronRight, Film } from 'lucide-react';
import { BucketItem, CategoryDefinition } from '../types';
import { renderCategoryIcon, categoryColor, categoryLabel } from '../utils/categoryIcons';
import { StepCount } from './StepList';
import { ItemActions } from './ItemActions';
import { ItemMediaStrip } from './ItemMediaStrip';
import { EmptyState } from './EmptyState';
import { formatDate, t } from '../i18n';
import { tRich } from '../i18n/rich';
import { TypeBadge } from './PlanTypeControls';
import { isInMoments, isHiddenFromMoments } from '../utils/moments';

interface MilestonesArchiveViewProps {
  items: BucketItem[];
  categories: CategoryDefinition[];
  onSelect: (item: BucketItem) => void;
  onEdit: (item: BucketItem) => void;
  onToggleComplete: (item: BucketItem) => void;
  onDelete: (id: string) => void;
  onAddPhoto: (item: BucketItem, photoDataUrl: string, note?: string) => void;
  onAddAttachment: (item: BucketItem, file: File, note?: string) => void;
  onAddExpense: (item: BucketItem, amount: number, note?: string, currency?: string) => void;
  // Set while search or a category pick hides plans
  onClearFilters?: () => void;
}

export const MilestonesArchiveView: React.FC<MilestonesArchiveViewProps> = ({
  items,
  categories,
  onSelect,
  onEdit,
  onToggleComplete,
  onDelete,
  onAddPhoto,
  onAddAttachment,
  onAddExpense,
  onClearFilters,
}) => {
  const [showHidden, setShowHidden] = useState(false);
  // Routines never show here; tasks only once switched on (see utils/moments)
  const accomplishedItems = items.filter(isInMoments);
  const hiddenItems = items.filter(isHiddenFromMoments);

  // Sort by completedAt descending
  accomplishedItems.sort((a, b) => {
    const timeA = a.completedAt ? new Date(a.completedAt).getTime() : 0;
    const timeB = b.completedAt ? new Date(b.completedAt).getTime() : 0;
    return timeB - timeA;
  });

  // Group into months for the timeline (order preserved: newest first, undated last)
  const monthGroups: { label: string; items: BucketItem[] }[] = [];
  accomplishedItems.forEach((item) => {
    const label = item.completedAt
      ? formatDate(item.completedAt, { month: 'long', year: 'numeric' })
      : t('moments.undated');
    const last = monthGroups[monthGroups.length - 1];
    if (last && last.label === label) {
      last.items.push(item);
    } else {
      monthGroups.push({ label, items: [item] });
    }
  });

  return (
    <div className="space-y-6">
      {accomplishedItems.length === 0 ? (
        <EmptyState
          icon={<Film className="w-6 h-6 stroke-[1.5]" />}
          title={hiddenItems.length > 0 ? t('empty.momentsHiddenTitle') : t('empty.momentsTitle')}
          hint={
            hiddenItems.length > 0
              ? t('empty.momentsHiddenHint')
              : tRich('empty.momentsHint', {
                  icon: (
                    <>
                      <Check aria-hidden className="inline w-3 h-3 -mt-0.5 mx-0.5 stroke-[2.5]" />
                      <span className="sr-only">{t('actions.done')}</span>
                    </>
                  ),
                })
          }
          onClearFilters={onClearFilters}
        />
      ) : (
        <div className="relative pl-8">
          {/* Timeline rail */}
          <div aria-hidden className="absolute left-3 top-2 bottom-2 w-px bg-memory/30" />

          <div className="space-y-8">
            {monthGroups.map((group) => (
              <section key={group.label} className="space-y-4">
                {/* Month header */}
                <div className="relative flex items-baseline gap-2">
                  <span
                    aria-hidden
                    className="absolute -left-[23.5px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-memory ring-4 ring-page"
                  />
                  <h3 className="font-serif-journal text-lg font-medium text-ink">{group.label}</h3>
                  <span className="font-mono text-[11px] text-ink/50">{group.items.length}</span>
                </div>

                {group.items.map((item) => {
                  const cat = categories.find((c) => c.id === item.categoryId);
                  const dateStr = item.completedAt
                    ? formatDate(item.completedAt, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })
                    : null;

                  return (
                    <div key={item.id} className="relative">
                      {/* Timeline marker */}
                      <span
                        aria-hidden
                        className="absolute -left-[25.5px] top-1 w-3 h-3 rounded-full ring-4 ring-page"
                        style={{ backgroundColor: categoryColor(cat?.accentColor || '#4A6B56') }}
                      />
                      {dateStr && (
                        <div className="font-mono text-[11px] text-ink/55 mb-1.5 leading-5">{dateStr}</div>
                      )}
                      <div
                        onClick={() => onSelect(item)}
                        className="bg-card border border-ink/12 rounded-2xl p-5 shadow-xs hover:border-ink/25 transition-all cursor-pointer"
                      >
                        <div>
                          {/* Top unboxed metadata */}
                          <div className="flex items-center justify-between text-xs text-ink/60 mb-2">
                            <div className="flex items-center gap-1.5 font-medium">
                              <span
                                className="flex items-center gap-1.5 font-semibold"
                                style={{ color: categoryColor(cat?.accentColor || '#4A6B56') }}
                              >
                                {renderCategoryIcon(cat?.icon || item.categoryId, 'w-3.5 h-3.5')}
                                <span>{categoryLabel(cat, item.categoryId)}</span>
                              </span>
                              <TypeBadge type={item.type} />
                              <StepCount steps={item.steps} />
                            </div>

                            {(item.completionRating ?? 0) > 0 && (
                              <div className="flex items-center gap-0.5 text-accent">
                                {Array.from({ length: item.completionRating! }).map((_, i) => (
                                  <Star key={i} className="w-3 h-3 fill-current" />
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Title */}
                          <h4 className="font-serif-journal text-lg font-medium text-ink leading-snug">
                            {item.title}
                          </h4>

                          {/* Reflection quote */}
                          {item.completionReflection ? (
                            <div className="mt-3 p-3 rounded-xl bg-paper border border-ink/8 relative">
                              <Quote className="w-3.5 h-3.5 text-positive/40 absolute top-2.5 left-2.5" />
                              <p className="font-serif-journal text-xs text-ink/80 italic pl-5 leading-relaxed">
                                “{item.completionReflection}”
                              </p>
                            </div>
                          ) : item.description ? (
                            <p className="text-xs text-ink/70 mt-2 leading-relaxed">
                              {item.description}
                            </p>
                          ) : null}

                          {/* Optional photo */}
                          {item.photos && item.photos.length > 0 && (
                            <div className="mt-3 overflow-hidden rounded-xl border border-ink/10 aspect-[16/9] max-h-40 bg-paper-deep">
                              <img
                                src={item.photos[0]}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}

                          <ItemMediaStrip
                            photos={(item.photos || []).slice(1)}
                            photoNotes={item.photoNotes}
                            attachments={item.attachments}
                          />
                        </div>

                        <div className="mt-2">
                          <ItemActions
                            item={item}
                            onToggleComplete={onToggleComplete}
                            onDelete={onDelete}
                            onAddPhoto={onAddPhoto}
                            onAddAttachment={onAddAttachment}
                            onAddExpense={onAddExpense}
                            onEdit={onEdit}
                            className="-mx-3 -mb-3"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </section>
            ))}
          </div>
        </div>
      )}

      {/* Hidden wishes stay reachable here, so they can be opened and brought back */}
      {hiddenItems.length > 0 && (
        <section className="bg-card border border-ink/10 rounded-2xl">
          <div className="flex items-center justify-between gap-3 pl-4 pr-2">
            <span className="flex items-center gap-2 text-xs text-ink/60">
              <EyeOff className="w-3.5 h-3.5" />
              <span>{t('moments.hidden')}</span>
              <span className="font-mono text-[11px] text-ink/50">{hiddenItems.length}</span>
            </span>
            <button
              type="button"
              onClick={() => setShowHidden((v) => !v)}
              aria-expanded={showHidden}
              aria-label={showHidden ? t('moments.collapseHidden') : t('moments.showHidden')}
              className="min-h-[44px] px-3 text-xs font-medium text-ink/70 hover:text-ink"
            >
              {showHidden ? t('actions.close') : t('actions.show')}
            </button>
          </div>
          {showHidden && (
            <ul className="border-t border-ink/8">
              {hiddenItems.map((item) => {
                const cat = categories.find((c) => c.id === item.categoryId);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      className="w-full min-h-[44px] px-4 py-2 flex items-center gap-2.5 text-left"
                    >
                      <span className="shrink-0" style={{ color: categoryColor(cat?.accentColor || '#4A6B56') }}>
                        {renderCategoryIcon(cat?.icon || item.categoryId, 'w-3.5 h-3.5')}
                      </span>
                      <span className="flex-1 min-w-0 truncate text-sm text-ink/80">{item.title}</span>
                      <ChevronRight className="w-4 h-4 shrink-0 text-ink/40" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
};
