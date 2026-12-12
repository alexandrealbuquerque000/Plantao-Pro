import React from 'react';
import { ClipboardList, Copy } from 'lucide-react';
import type { PadItem } from '../types/clinical';

interface FloatingRecipeBarProps {
  activePad: PadItem[];
  onOpenPrancheta: () => void;
  onCopyPrancheta: () => void;
}

export const FloatingRecipeBar: React.FC<FloatingRecipeBarProps> = ({
  activePad,
  onOpenPrancheta,
  onCopyPrancheta,
}) => {
  if (activePad.length === 0) return null;

  const previewNames = activePad
    .map((item) => item.name.split('—')[0].split('(')[0].trim())
    .join(' • ');

  return (
    <div
      id="floating-recipe-bar"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl no-print animate-reveal"
    >
      <div className="p-2 sm:p-2.5 pl-3 sm:pl-4 rounded-2xl bg-slate-900 dark:bg-clinical-darkElevated text-white shadow-2xl border border-slate-700/80 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <span
            id="float-pad-count"
            className="w-7 h-7 rounded-xl bg-brand-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0 tabular-nums"
          >
            {activePad.length}
          </span>
          <div className="min-w-0">
            <div className="text-xs font-extrabold truncate">
              Receita
              <span className="hidden sm:inline"> em Montagem</span>
            </div>
            <div
              id="float-pad-preview"
              className="text-[11px] text-slate-300 truncate"
            >
              {previewNames}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenPrancheta}
            className="h-9 px-2.5 sm:px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 transition whitespace-nowrap"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>
              Revisar<span className="hidden sm:inline"> / Editar</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onCopyPrancheta}
            className="h-9 px-3 sm:px-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-extrabold flex items-center gap-1.5 transition whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>
              Copiar<span className="hidden sm:inline"> Receita</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
