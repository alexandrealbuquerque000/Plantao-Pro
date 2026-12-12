import React from 'react';
import { Copy } from 'lucide-react';
import type { EvolutionModel } from '../types/clinical';

interface EvolutionCardProps {
  evolution: EvolutionModel;
  onEdit: (evoId: string) => void;
  onCopy: (evoId: string) => void;
}

export const EvolutionCard: React.FC<EvolutionCardProps> = ({
  evolution,
  onEdit,
  onCopy,
}) => {
  return (
    <article className="rounded-2xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder p-4 shadow-2xs flex flex-col justify-between gap-3">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-brand-700 dark:text-brand-400">
            {evolution.category}
          </span>
          <button
            type="button"
            onClick={() => onEdit(evolution.id)}
            className="text-[11px] font-bold text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 transition"
            title={`Editar modelo ${evolution.title}`}
          >
            Editar modelo
          </button>
        </div>

        <h3 className="font-extrabold text-base text-slate-900 dark:text-white mt-1.5">
          {evolution.title}
        </h3>

        {evolution.reference && (
          <p className="mt-1 text-[10px] leading-snug text-slate-400 dark:text-slate-500">
            Ref.: {evolution.reference}
          </p>
        )}
        <pre className="mt-2.5 p-3 rounded-xl bg-clinical-subtle/70 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder font-mono text-[11px] text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-40 overflow-y-auto leading-relaxed">
          {evolution.content}
        </pre>
      </div>

      <div className="pt-2.5 border-t border-slate-100 dark:border-clinical-darkBorder flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => onCopy(evolution.id)}
          className="w-full sm:w-auto h-9 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-2xs transition whitespace-nowrap"
        >
          <Copy className="w-4 h-4" />
          <span>Copiar Modelo</span>
        </button>
      </div>
    </article>
  );
};
