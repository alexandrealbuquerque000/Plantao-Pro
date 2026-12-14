import React from 'react';
import {
  Calculator,
  ClipboardList,
  Copy,
  FileJson,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import type { AppTab } from '../types/clinical';

interface HeaderBarProps {
  activeTab: AppTab;
  onSwitchTab: (tab: AppTab) => void;
  onResetAll: () => void;
  counts: { meds: number; prots: number; evos: number };
  patientWeight: number;
  onWeightChange: (weight: number) => void;
  onOpenCalculators: () => void;
  padCount: number;
  onOpenPrancheta: () => void;
  onCopyPrancheta: () => void;
  onOpenNewEditor: () => void;
  onOpenImportDb: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  activeTab,
  onSwitchTab,
  onResetAll,
  counts,
  patientWeight,
  onWeightChange,
  onOpenCalculators,
  padCount,
  onOpenPrancheta,
  onCopyPrancheta,
  onOpenNewEditor,
  onOpenImportDb,
  isDark,
  onToggleTheme,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-clinical-darkSurface/95 backdrop-blur-md border-b border-clinical-border dark:border-clinical-darkBorder">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-2">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={onResetAll}
          className="flex items-center gap-1.5 sm:gap-2 text-left group shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-xl"
          title="Voltar para a tela inicial"
        >
          <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-brand-600 to-teal-700 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="font-extrabold text-[13px] sm:text-base tracking-tight text-slate-900 dark:text-white leading-none">
              PlantãoPro
            </div>
            <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 hidden xl:block">
              Guia Clínico &amp; Receituário
            </div>
          </div>
        </button>

        {/* Center Segmented Navigation */}
        <nav
          className="hidden md:flex items-center gap-0.5 p-1 rounded-2xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
          aria-label="Navegação Principal"
        >
          <button
            type="button"
            id="nav-tab-medications"
            onClick={() => onSwitchTab('medications')}
            className={`px-2.5 lg:px-3 py-1.5 rounded-xl text-xs transition-all whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'medications'
                ? 'font-extrabold bg-white dark:bg-clinical-darkSurface text-brand-700 dark:text-brand-400 shadow-xs'
                : 'font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Medicações (<span id="count-meds">{counts.meds}</span>)
          </button>
          <button
            type="button"
            id="nav-tab-protocols"
            onClick={() => onSwitchTab('protocols')}
            className={`px-2.5 lg:px-3 py-1.5 rounded-xl text-xs transition-all whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'protocols'
                ? 'font-extrabold bg-white dark:bg-clinical-darkSurface text-brand-700 dark:text-brand-400 shadow-xs'
                : 'font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Protocolos (<span id="count-prots">{counts.prots}</span>)
          </button>
          <button
            type="button"
            id="nav-tab-evolutions"
            onClick={() => onSwitchTab('evolutions')}
            className={`px-2.5 lg:px-3 py-1.5 rounded-xl text-xs transition-all whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'evolutions'
                ? 'font-extrabold bg-white dark:bg-clinical-darkSurface text-brand-700 dark:text-brand-400 shadow-xs'
                : 'font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Evoluções (<span id="count-evos">{counts.evos}</span>)
          </button>
          <button
            type="button"
            id="nav-tab-labs"
            onClick={() => onSwitchTab('labs')}
            className={`px-2.5 lg:px-3 py-1.5 rounded-xl text-xs transition-all whitespace-nowrap shrink-0 ${
              activeTab === 'labs'
                ? 'font-extrabold bg-white dark:bg-clinical-darkSurface text-brand-700 dark:text-brand-400 shadow-xs'
                : 'font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Exames
          </button>
        </nav>

        {/* Right Toolbar */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Weight Selector */}
          <div
            className="flex items-center gap-0.5 sm:gap-1 h-8 sm:h-9 px-1.5 sm:px-2 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
            title="Peso do paciente para cálculo automático de doses"
          >
            <label
              htmlFor="patient-weight"
              className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline cursor-pointer"
            >
              Peso
            </label>
            <input
              id="patient-weight"
              type="number"
              min={1}
              max={350}
              step={0.5}
              value={patientWeight}
              onChange={(e) => {
                const parsed = parseFloat(e.target.value);
                onWeightChange(Number.isNaN(parsed) ? 0 : parsed);
              }}
              aria-label="Peso do paciente em kg"
              className="w-7 sm:w-9 bg-transparent text-center font-mono text-[11px] sm:text-xs font-extrabold text-brand-700 dark:text-brand-400 tabular-nums focus:outline-none"
            />
            <span className="text-[10px] sm:text-[11px] font-bold text-slate-500 dark:text-slate-400">
              kg
            </span>
          </div>

          {/* Calculators Trigger */}
          <button
            type="button"
            id="btn-calc-tools"
            onClick={onOpenCalculators}
            className="w-7 sm:w-auto h-8 sm:h-9 sm:px-2.5 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkBg dark:hover:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 transition whitespace-nowrap shrink-0"
            title="Calculadoras Clínicas (IG/DPP DUM e 1º USG, ClCr, CURB-65, CHA2DS2-VASc, Wells, PAM, Sódio, Holliday)"
            aria-label="Calculadoras Clínicas"
          >
            <Calculator className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-600 dark:text-brand-400 shrink-0" />
            <span className="hidden lg:inline">Calculadoras</span>
          </button>

          {/* Receita / Prancheta Split Action */}
          <div className="inline-flex items-center h-8 sm:h-9 rounded-xl bg-brand-600 text-white shadow-xs shrink-0">
            <button
              type="button"
              onClick={onOpenPrancheta}
              className="h-full pl-1.5 sm:pl-2.5 pr-1 sm:pr-2 flex items-center gap-1 sm:gap-1.5 rounded-l-xl hover:bg-brand-700 text-[11px] sm:text-xs font-extrabold transition whitespace-nowrap tabular-nums"
              title="Abrir Receita para revisar, editar itens ou imprimir"
            >
              <ClipboardList className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>
                <span className="hidden sm:inline">Receita</span>
                <span className="sm:hidden">Rx</span> (
                <span id="top-pad-count">{padCount}</span>)
              </span>
            </button>
            <div className="w-px h-4 sm:h-5 bg-white/25" />
            <button
              type="button"
              onClick={onCopyPrancheta}
              className="w-6.5 sm:w-8 h-8 sm:h-9 flex items-center justify-center rounded-r-xl hover:bg-brand-700 transition"
              title="Copiar receita montada"
              aria-label="Copiar receita montada"
            >
              <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </button>
          </div>

          {/* New Item Button */}
          <button
            type="button"
            onClick={onOpenNewEditor}
            className="w-7 lg:w-auto h-8 sm:h-9 lg:px-2.5 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkBg dark:hover:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 transition whitespace-nowrap shrink-0"
            title="Cadastrar nova medicação, protocolo ou modelo de evolução"
            aria-label="Novo cadastro clínico"
          >
            <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-600 dark:text-brand-400" />
            <span className="hidden xl:inline">Novo</span>
          </button>

          {/* Import / Expand JSON Database (Desktop) */}
          <button
            type="button"
            id="btn-import-db"
            onClick={onOpenImportDb}
            className="hidden md:flex h-9 px-2.5 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkBg dark:hover:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder items-center justify-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 transition whitespace-nowrap shrink-0"
            title="Importar arquivo .json em lote ou copiar comando para Gemini / NotebookLM"
            aria-label="Importar ou expandir base JSON"
          >
            <FileJson className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />
            <span className="hidden xl:inline">Expandir JSON</span>
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            id="btn-theme-toggle"
            onClick={onToggleTheme}
            className="w-7 sm:w-9 h-8 sm:h-9 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkBg dark:hover:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center text-slate-600 dark:text-amber-300 transition shrink-0"
            title="Alternar Tema Claro / Escuro"
            aria-label="Alternar Tema Claro / Escuro"
          >
            {isDark ? <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden px-2.5 sm:px-4 pb-2.5 flex items-center gap-1 overflow-x-auto">
        <button
          type="button"
          id="mob-tab-medications"
          onClick={() => onSwitchTab('medications')}
          className={`flex-1 py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs text-center transition whitespace-nowrap ${
            activeTab === 'medications'
              ? 'font-extrabold bg-brand-600 text-white'
              : 'font-bold bg-clinical-subtle dark:bg-clinical-darkBg text-slate-600 dark:text-slate-400'
          }`}
        >
          Medicações <span className="hidden sm:inline">({counts.meds})</span>
        </button>
        <button
          type="button"
          id="mob-tab-protocols"
          onClick={() => onSwitchTab('protocols')}
          className={`flex-1 py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs text-center transition whitespace-nowrap ${
            activeTab === 'protocols'
              ? 'font-extrabold bg-brand-600 text-white'
              : 'font-bold bg-clinical-subtle dark:bg-clinical-darkBg text-slate-600 dark:text-slate-400'
          }`}
        >
          Protocolos <span className="hidden sm:inline">({counts.prots})</span>
        </button>
        <button
          type="button"
          id="mob-tab-evolutions"
          onClick={() => onSwitchTab('evolutions')}
          className={`flex-1 py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs text-center transition whitespace-nowrap ${
            activeTab === 'evolutions'
              ? 'font-extrabold bg-brand-600 text-white'
              : 'font-bold bg-clinical-subtle dark:bg-clinical-darkBg text-slate-600 dark:text-slate-400'
          }`}
        >
          Evoluções <span className="hidden sm:inline">({counts.evos})</span>
        </button>
        <button
          type="button"
          id="mob-tab-labs"
          onClick={() => onSwitchTab('labs')}
          className={`flex-1 py-1.5 px-1.5 rounded-xl text-[11px] sm:text-xs text-center transition whitespace-nowrap ${
            activeTab === 'labs'
              ? 'font-extrabold bg-brand-600 text-white'
              : 'font-bold bg-clinical-subtle dark:bg-clinical-darkBg text-slate-600 dark:text-slate-400'
          }`}
        >
          Exames
        </button>
        <button
          type="button"
          id="mob-btn-import-db"
          onClick={onOpenImportDb}
          className="w-8 h-8 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0"
          title="Importar JSON / Prompt Gemini"
          aria-label="Importar ou expandir base JSON"
        >
          <FileJson className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
