import React from 'react';
import { AlertTriangle, Search } from 'lucide-react';
import type { AppTab } from '../types/clinical';

interface FilterPill {
  id: string;
  label: string;
}

const MEDICATION_FILTERS: FilterPill[] = [
  { id: 'all', label: 'Todas' },
  { id: 'oral', label: 'Via Oral (VO)' },
  { id: 'iv', label: 'Intravenosa (IV / BIC)' },
  { id: 'im_sc', label: 'IM / SC' },
  { id: 'inal_top', label: 'Inalatória / Tópica' },
  { id: 'ped', label: 'Pediatria' },
];

const PROTOCOL_FILTERS: FilterPill[] = [
  { id: 'all', label: 'Todos Protocolos' },
  { id: 'emergencia', label: 'Emergência & UTI' },
  { id: 'go', label: 'Ginecologia & Obstetrícia' },
  { id: 'Cardio & PCR', label: 'Cardio & PCR' },
  { id: 'Respiratório', label: 'Respiratório' },
  { id: 'Endócrino & Renal', label: 'Endócrino & Renal' },
  { id: 'Neuro & Intox', label: 'Neuro & Intox' },
];

const EVOLUTION_FILTERS: FilterPill[] = [
  { id: 'all', label: 'Todos Modelos' },
  { id: 'Emergência / UTI', label: 'Emergência / UTI' },
  { id: 'Enfermaria', label: 'Enfermaria' },
  { id: 'Obstetrícia / GO', label: 'Obstetrícia / GO' },
  { id: 'Atestados', label: 'Atestados' },
];

interface SearchAndFiltersProps {
  activeTab: AppTab;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onClearSearch: () => void;
  activeFilter: string;
  onSelectFilter: (filterId: string) => void;
  currentClCr: number | null;
  onOpenRenalCalc: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export const SearchAndFilters: React.FC<SearchAndFiltersProps> = ({
  activeTab,
  searchQuery,
  onSearchChange,
  onClearSearch,
  activeFilter,
  onSelectFilter,
  currentClCr,
  onOpenRenalCalc,
  searchInputRef,
}) => {
  const pills =
    activeTab === 'medications'
      ? MEDICATION_FILTERS
      : activeTab === 'protocols'
      ? PROTOCOL_FILTERS
      : EVOLUTION_FILTERS;

  return (
    <>
      <div className="max-w-3xl mx-auto mb-6">
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
          <input
            ref={searchInputRef}
            id="global-search"
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Buscar medicação, doença, protocolo ou modelo"
            placeholder="Buscar medicação, doença, protocolo ou modelo (ex: Ceftriaxona, Asma, PAC, Pré-eclâmpsia)..."
            className="w-full h-12 pl-12 pr-24 rounded-2xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder text-sm font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 shadow-xs focus:outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10 transition"
          />
          <div className="absolute right-3 flex items-center gap-1.5">
            {searchQuery && (
              <button
                type="button"
                id="btn-clear-search"
                onClick={onClearSearch}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-clinical-darkElevated text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition"
              >
                Limpar
              </button>
            )}
            <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-semibold text-slate-400 bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder rounded-md">
              /
            </kbd>
          </div>
        </div>

        {/* Interactive Filter Buttons */}
        <div
          id="filter-pills-bar"
          className="mt-3 flex items-center justify-center flex-wrap gap-1.5"
        >
          {pills.map((p) => {
            const active = activeFilter === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectFilter(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-brand-600 dark:text-white shadow-xs'
                    : 'bg-white dark:bg-clinical-darkSurface text-slate-600 dark:text-slate-300 border border-clinical-border dark:border-clinical-darkBorder hover:border-brand-600'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Renal Alert Banner */}
      {currentClCr !== null && currentClCr < 60 && (
        <div
          id="renal-status-banner"
          className="max-w-3xl mx-auto mb-5 px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200 font-semibold">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span id="renal-banner-text" className="tabular-nums">
              Função Renal Ativa: ClCr = {currentClCr} mL/min — Alertas de ajuste
              renal ativados.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenRenalCalc}
            className="text-amber-800 dark:text-amber-300 font-bold underline shrink-0"
          >
            Ajustar
          </button>
        </div>
      )}
    </>
  );
};
