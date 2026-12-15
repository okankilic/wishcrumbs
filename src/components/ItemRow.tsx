import React from 'react';
import { BucketItem, CategoryDefinition } from '../types';
import { renderCategoryIcon, categoryColor, categoryLabel } from '../utils/categoryIcons';
import { ItemActions } from './ItemActions';
import { StepCount } from './StepList';
import { TypeBadge } from './PlanTypeControls';
import { CARD_BOX, CARD_CATEGORY, CARD_TITLE } from './typography';

interface ItemRowProps {
  item: BucketItem;
  categoryDef?: CategoryDefinition;
  onToggleComplete: (item: BucketItem) => void;
  onStart: (item: BucketItem) => void;
  onDelete: (id: string) => void;
  onSelect: (item: BucketItem) => void;
}

export const ItemRow: React.FC<ItemRowProps> = ({
  item,
  categoryDef,
  onToggleComplete,
  onStart,
  onDelete,
  onSelect,
}) => {
  const isCompleted = item.status === 'completed';
  const categoryName = categoryLabel(categoryDef, item.categoryId);

  return (
    <article
      onClick={() => onSelect(item)}
      className={`group relative bg-card border ${CARD_BOX} transition-all duration-150 cursor-pointer hover:border-ink/25 ${
        isCompleted
          ? 'border-ink/8 bg-paper/60 opacity-75'
          : 'border-ink/12'
      }`}
    >
      {/* Icon | Category */}
      <div className="flex items-center gap-1.5">
        <span
          className="shrink-0 transition-colors"
          style={{ color: categoryColor(categoryDef?.accentColor) }}
        >
          {renderCategoryIcon(categoryDef?.icon || item.categoryId, 'w-3.5 h-3.5')}
        </span>
        <div className="flex-1 flex items-baseline gap-1.5 min-w-0">
          <span className={CARD_CATEGORY}>
            {categoryName}
          </span>
          <TypeBadge type={item.type} />
          {/* Prep left before starting; once started, only the steps count */}
          {item.status === 'active' && !item.startedAt && <StepCount steps={item.prepSteps} kind="prep" />}
          <StepCount steps={item.steps} />
        </div>
      </div>

      {/* Primary Wish Title */}
      <h3
        className={`${CARD_TITLE} transition-colors ${
          isCompleted ? 'line-through text-ink/40' : ''
        }`}
      >
        {item.title}
      </h3>

      <ItemActions
        item={item}
        onStart={onStart}
        onToggleComplete={onToggleComplete}
        onDelete={onDelete}
      />
    </article>
  );
};
