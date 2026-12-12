import React from 'react';
import { ChevronRight, Copy, Plus, AlertTriangle, ShieldAlert } from 'lucide-react';
import type { Medication } from '../types/clinical';
import { getSafetyBadges } from '../utils/clinicalLogic';

interface MedicationCardProps {
  medication: Medication;
  currentClCr: number | null;
  onOpenPrescriber: (medId: string) => void;
  onQuickAdd: (medId: string) => void;
  onQuickCopy: (medId: string) => void;
}

export const MedicationCard: React.FC<MedicationCardProps> = ({
  medication,
  currentClCr,
  onOpenPrescriber,
  onQuickAdd,
  onQuickCopy,
}) => {
  const badges = getSafetyBadges(
    `${medication.name} ${medication.dilution || ''} ${medication.pregnancyAlert || ''}`,
    currentClCr
  );
  const regCount = (medication.regimens || []).length;
  const firstCondition =
    regCount > 0 ? medication.regimens[0].condition : 'Prescrição padrão';
  const cleanFirstCondition = firstCondition.split('(')[0].trim();

  return (
    <article className="group rounded-2xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder hover:border-brand-600 dark:hover:border-brand-500 p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3">
      <button
        type="button"
        onClick={() => onOpenPrescriber(medication.id)}
        className="text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-xl"
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-400 transition-colors leading-snug">
            {medication.name}
          </h3>
          <span className="shrink-0 text-[11px] font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            {medication.route.replace('USO ', '')}
          </span>
        </div>

        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
          {medication.presentation}
        </p>
        {medication.reference && (
          <p className="mt-1 text-[10px] leading-snug text-slate-400 dark:text-slate-500">
            Ref.: {medication.reference}
          </p>
        )}
        {medication.pregnancyAlert && (
          <p className="mt-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
            Gestação: {medication.pregnancyAlert}
          </p>
        )}

        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mt-2.5 text-xs">
          <span className="font-semibold text-brand-700 dark:text-brand-400 tabular-nums">
            {regCount} {regCount === 1 ? 'esquema' : 'esquemas'} · {cleanFirstCondition}
          </span>
          {badges.map((b) => (
            <span
              key={b.label}
              className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                b.tone === 'rose'
                  ? 'text-rose-700 dark:text-rose-300'
                  : b.tone === 'amber'
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-purple-700 dark:text-purple-300'
              }`}
            >
              <span aria-hidden="true">·</span>
              {b.tone === 'amber' ? (
                <AlertTriangle className="w-3 h-3 shrink-0" />
              ) : (
                <ShieldAlert className="w-3 h-3 shrink-0" />
              )}
              <span>{b.label}</span>
            </span>
          ))}
        </div>
      </button>

      <div className="pt-2.5 border-t border-slate-100 dark:border-clinical-darkBorder flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpenPrescriber(medication.id)}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-400 hover:underline flex items-center gap-1 py-1"
        >
          <span>Escolher dose / editar</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onQuickAdd(medication.id)}
            className="h-9 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold flex items-center gap-1 shadow-2xs transition whitespace-nowrap"
            title={`Adicionar ${medication.name} à Receita`}
            aria-label={`Adicionar ${medication.name} à Receita`}
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Receita</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickCopy(medication.id)}
            className="w-9 h-9 rounded-xl bg-clinical-subtle hover:bg-slate-200 dark:bg-clinical-darkElevated text-slate-700 dark:text-slate-200 flex items-center justify-center transition"
            title={`Copiar esquema padrão de ${medication.name}`}
            aria-label={`Copiar ${medication.name}`}
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
