import React from 'react';
import { Repeat, SquareCheck } from 'lucide-react';
import { PLAN_TYPES, PlanType } from '../types';
import { t } from '../i18n';
import type { MessageKey } from '../i18n';

const TYPE_LABEL: Record<PlanType, MessageKey> = {
  plan: 'type.plan',
  task: 'type.task',
  routine: 'type.routine',
};

// Small "Task" / "Routine" token for list rows, cards and the drawer header.
// Plans get none, since every item is a plan in the UI.
export const TypeBadge: React.FC<{ type?: PlanType }> = ({ type }) => {
  if (!type || type === 'plan') return null;
  const Icon = type === 'routine' ? Repeat : SquareCheck;
  return (
    <span className={`shrink-0 flex items-center gap-1 font-mono-journal text-[11px] ${type === 'routine' ? 'text-routine' : 'text-task'}`}>
      <Icon aria-hidden className="w-3 h-3" />
      <span>{t(TYPE_LABEL[type])}</span>
    </span>
  );
};

const segmentClass = (selected: boolean) =>
  `flex-1 min-h-[44px] px-3 text-xs rounded-lg transition-colors ${
    selected ? 'bg-ink text-paper font-semibold shadow-2xs' : 'text-ink/70 hover:text-ink'
  }`;

// Plan / Task / Routine picker in the form
export const TypePicker: React.FC<{ value: PlanType; onChange: (type: PlanType) => void }> = ({
  value,
  onChange,
}) => (
  <div role="radiogroup" aria-label={t('form.type')} className="flex items-center gap-1 p-1 bg-paper rounded-xl">
    {PLAN_TYPES.map((type) => (
      <button
        key={type}
        type="button"
        role="radio"
        aria-checked={value === type}
        onClick={() => onChange(type)}
        className={segmentClass(value === type)}
      >
        {t(TYPE_LABEL[type])}
      </button>
    ))}
  </div>
);

// All / Plan / Task / Routine filter under the category filter; undefined is All
export const TypeFilter: React.FC<{
  selectedType?: PlanType;
  onSelectType: (type: PlanType | undefined) => void;
}> = ({ selectedType, onSelectType }) => (
  <div role="radiogroup" aria-label={t('filter.type')} className="mt-2 flex items-center gap-1 p-1 bg-paper rounded-xl">
    <button
      type="button"
      role="radio"
      aria-checked={!selectedType}
      onClick={() => onSelectType(undefined)}
      className={segmentClass(!selectedType)}
    >
      {t('filter.typeAll')}
    </button>
    {PLAN_TYPES.map((type) => (
      <button
        key={type}
        type="button"
        role="radio"
        aria-checked={selectedType === type}
        onClick={() => onSelectType(type)}
        className={segmentClass(selectedType === type)}
      >
        {t(TYPE_LABEL[type])}
      </button>
    ))}
  </div>
);
