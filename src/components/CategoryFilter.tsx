import React from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { CategoryDefinition } from '../types';
import { renderCategoryIcon, categoryColor, categoryLabel } from '../utils/categoryIcons';
import { Sheet } from './Sheet';
import { t } from '../i18n';

interface CategoryFilterProps {
  categories: CategoryDefinition[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  countsByCategory: Record<string, number>;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

const countBadgeClass =
  'min-w-[18px] h-[18px] px-1.5 rounded-full inline-flex items-center justify-center text-[10px] leading-none font-mono font-semibold tabular-nums bg-ink/8 text-ink/70';

const TITLE_ID = 'category-filter-title';

// Category button (shows the pick and its count) and its sheet of categories.
// App.tsx owns the per-tab pick and the open flag.
export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  countsByCategory,
  isOpen,
  onOpen,
  onClose,
}) => {
  const selected = categories.find((cat) => cat.id === selectedCategoryId);
  const selectedLabel = selected ? categoryLabel(selected) : t('category.all');
  const selectedCount = countsByCategory[selected ? selected.id : 'all'] || 0;

  // Only categories with plans in view, plus the selected one
  const visible = categories.filter(
    (cat) => (countsByCategory[cat.id] || 0) > 0 || cat.id === selectedCategoryId,
  );

  const pick = (id: string) => {
    onSelectCategory(id);
    onClose();
  };

  const rowClass = (isSelected: boolean) =>
    `w-full min-h-[44px] px-3 rounded-lg flex items-center gap-2.5 text-sm text-left transition-colors ${
      isSelected ? 'bg-paper-deep text-ink font-medium' : 'text-ink/80 hover:bg-paper'
    }`;

  return (
    <>
      <div className="flex items-center">
        <button
          type="button"
          onClick={onOpen}
          aria-haspopup="dialog"
          aria-label={`${t('filter.category')}: ${selectedLabel}`}
          className={`min-h-[44px] px-3 shrink-0 flex items-center gap-1.5 text-xs font-medium bg-card border rounded-lg hover:border-ink/30 ${
            selected ? 'border-ink/40 text-ink' : 'border-ink/15 text-ink/80'
          }`}
        >
          {selected && (
            <span style={{ color: categoryColor(selected.accentColor) }}>
              {renderCategoryIcon(selected.icon, 'w-3.5 h-3.5')}
            </span>
          )}
          <span>{selectedLabel}</span>
          <span className={countBadgeClass}>{selectedCount}</span>
          <ChevronDown aria-hidden className="w-3.5 h-3.5 text-ink/50" />
        </button>
      </div>

      {/* Portaled: the filter row sits in the sticky, blurred TopNav, which would trap a fixed sheet */}
      {createPortal(
      <Sheet isOpen={isOpen} onClose={onClose} width="md" labelledBy={TITLE_ID}>
        <div className="flex-1 overflow-y-auto">
          <div className="px-4 py-3 border-b border-ink/10">
            <span id={TITLE_ID} className="font-serif-journal text-base text-ink">
              {t('filter.categoryTitle')}
            </span>
          </div>
          <div role="radiogroup" aria-labelledby={TITLE_ID} className="p-2">
            <button
              type="button"
              role="radio"
              aria-checked={!selected}
              onClick={() => pick('all')}
              className={rowClass(!selected)}
            >
              <span className="flex-1">{t('category.all')}</span>
              <span className={countBadgeClass}>{countsByCategory['all'] || 0}</span>
              <Check className={`w-4 h-4 ${selected ? 'invisible' : ''}`} />
            </button>
            {visible.map((cat) => {
              const isSelected = cat.id === selectedCategoryId;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => pick(cat.id)}
                  className={rowClass(isSelected)}
                >
                  <span style={{ color: categoryColor(cat.accentColor) }}>
                    {renderCategoryIcon(cat.icon, 'w-4 h-4')}
                  </span>
                  <span className="flex-1">{categoryLabel(cat)}</span>
                  <span className={countBadgeClass}>{countsByCategory[cat.id] || 0}</span>
                  <Check className={`w-4 h-4 ${isSelected ? '' : 'invisible'}`} />
                </button>
              );
            })}
          </div>
        </div>
      </Sheet>,
        document.body,
      )}
    </>
  );
};
