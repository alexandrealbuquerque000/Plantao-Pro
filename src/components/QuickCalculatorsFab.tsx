import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Baby,
  Calculator,
  CalendarDays,
  ChevronRight,
  Droplets,
  FlaskConical,
  Gauge,
  Search,
  Syringe,
  Waves,
  X,
} from 'lucide-react';
import type { CalculatorTab } from '../types/clinical';

/**
 * Calculadoras rápidas acessíveis pelo botão flutuante.
 * O coordenador recebe o ID em `onOpenCalculator` e decide o destino:
 * as que já existem no CalculatorsModal trazem `existingTab` para abrir
 * direto na aba certa; as demais aguardam a calculadora própria.
 */
export type QuickCalculatorId =
  | 'infusion'
  | 'drip'
  | 'pediatric-dose'
  | 'holliday-segar'
  | 'gestational-age'
  | 'clearance'
  | 'sodium'
  | 'anion-gap';

export interface QuickCalculator {
  id: QuickCalculatorId;
  label: string;
  description: string;
  /** Termos extras de busca (sem acento também funciona). */
  keywords: string;
  /** Aba já existente no CalculatorsModal, quando houver. */
  existingTab?: CalculatorTab;
}

export const QUICK_CALCULATORS: QuickCalculator[] = [
  {
    id: 'infusion',
    label: 'Infusão (BIC)',
    description: 'mL/h a partir de dose, peso e concentração',
    keywords: 'bomba infusao continua noradrenalina mcg kg min ml h bic',
  },
  {
    id: 'drip',
    label: 'Gotejamento',
    description: 'gotas/min e microgotas/min pelo volume e tempo',
    keywords: 'gotas microgotas soro volume tempo equipo',
  },
  {
    id: 'pediatric-dose',
    label: 'Dose pediátrica',
    description: 'dose por peso com teto máximo',
    keywords: 'crianca pediatria mg kg dose peso infantil',
  },
  {
    id: 'holliday-segar',
    label: 'Holliday-Segar',
    description: 'manutenção hídrica 4-2-1 por peso',
    keywords: 'hidratacao manutencao soro crianca 421 holliday segar',
    existingTab: 'ped',
  },
  {
    id: 'gestational-age',
    label: 'IG / DPP',
    description: 'idade gestacional e data provável do parto',
    keywords: 'gestacao dum usg dpp ig obstetricia gravidez naegele',
    existingTab: 'ob',
  },
  {
    id: 'clearance',
    label: 'Clearance de creatinina',
    description: 'Cockcroft-Gault para ajuste renal',
    keywords: 'clcr renal creatinina cockcroft gault tfg rim',
    existingTab: 'renal',
  },
  {
    id: 'sodium',
    label: 'Sódio corrigido',
    description: 'correção pela glicemia e água livre',
    keywords: 'sodio hiponatremia glicose correcao agua livre na',
    existingTab: 'sodium',
  },
  {
    id: 'anion-gap',
    label: 'Anion gap',
    description: 'hiato aniônico com correção pela albumina',
    keywords: 'anion gap hiato anionico acidose metabolica albumina ag',
  },
];

const CALCULATOR_ICONS: Record<
  QuickCalculatorId,
  React.ComponentType<{ className?: string }>
> = {
  infusion: Syringe,
  drip: Droplets,
  'pediatric-dose': Baby,
  'holliday-segar': Waves,
  'gestational-age': CalendarDays,
  clearance: Gauge,
  sodium: Activity,
  'anion-gap': FlaskConical,
};

interface QuickCalculatorsFabProps {
  /** Chamado com a calculadora escolhida; o coordenador abre o destino. */
  onOpenCalculator: (id: QuickCalculatorId) => void;
  /**
   * Classes de posicionamento do contêiner flutuante. Padrão:
   * canto inferior direito. Quando a barra da Receita estiver visível
   * (bottom-4 centralizada), o coordenador pode subir o botão, ex.:
   * `className="fixed bottom-24 right-4 sm:right-6 z-40 no-print"`.
   */
  className?: string;
  /** Esconde o botão (ex.: com um modal aberto por cima). */
  hidden?: boolean;
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Botão flutuante de calculadoras rápidas com painel de busca.
 * Enter abre o primeiro resultado; setas navegam; Esc fecha o painel.
 */
export const QuickCalculatorsFab: React.FC<QuickCalculatorsFabProps> = ({
  onOpenCalculator,
  className = 'fixed bottom-4 right-4 sm:right-6 z-40 no-print',
  hidden = false,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const fabRef = useRef<HTMLButtonElement | null>(null);

  const results = useMemo(() => {
    const term = normalize(query);
    if (!term) return QUICK_CALCULATORS;
    return QUICK_CALCULATORS.filter((calculator) =>
      normalize(
        `${calculator.label} ${calculator.description} ${calculator.keywords}`
      ).includes(term)
    );
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const focusTimer = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => window.clearTimeout(focusTimer);
  }, [open]);

  if (hidden) return null;

  const closePanel = (refocusFab = false) => {
    setOpen(false);
    if (refocusFab) fabRef.current?.focus();
  };

  const choose = (calculator: QuickCalculator) => {
    closePanel();
    onOpenCalculator(calculator.id);
  };

  const handleSearchKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length === 0) return;
      const delta = event.key === 'ArrowDown' ? 1 : -1;
      setActiveIndex(
        (current) => (current + delta + results.length) % results.length
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const calculator = results[activeIndex] ?? results[0];
      if (calculator) choose(calculator);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closePanel(true);
    }
  };

  return (
    <div className={className}>
      {open && (
        <>
          {/* Clique fora fecha; sem escurecer a tela de trabalho. */}
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => closePanel()}
            className="fixed inset-0 z-[-1] cursor-default"
          />
          <div
            role="dialog"
            aria-label="Calculadoras rápidas"
            className="absolute bottom-full right-0 mb-3 w-[min(92vw,340px)] rounded-3xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder shadow-2xl overflow-hidden animate-reveal"
          >
            <div className="p-3 border-b border-clinical-border dark:border-clinical-darkBorder bg-clinical-subtle/50 dark:bg-clinical-darkBg/50">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Buscar calculadora…"
                  aria-label="Buscar calculadora"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder text-xs font-medium text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10 transition"
                />
              </div>
            </div>

            <div className="max-h-[min(60vh,420px)] overflow-y-auto p-1.5">
              {results.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  Nenhuma calculadora para “{query}”.
                </p>
              ) : (
                results.map((calculator, index) => {
                  const Icon = CALCULATOR_ICONS[calculator.id];
                  const active = index === activeIndex;
                  return (
                    <button
                      key={calculator.id}
                      type="button"
                      onClick={() => choose(calculator)}
                      onMouseEnter={() => setActiveIndex(index)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-left transition ${
                        active
                          ? 'bg-brand-50 dark:bg-clinical-darkElevated'
                          : 'hover:bg-clinical-subtle dark:hover:bg-clinical-darkElevated'
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-brand-600 text-white'
                            : 'bg-brand-50 dark:bg-clinical-darkBg text-brand-700 dark:text-brand-400'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
                          {calculator.label}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400 leading-snug truncate">
                          {calculator.description}
                        </span>
                      </span>
                      <ChevronRight className="w-4 h-4 shrink-0 text-slate-300 dark:text-slate-600" />
                    </button>
                  );
                })
              )}
            </div>

            <p className="px-4 py-2 border-t border-clinical-border dark:border-clinical-darkBorder text-[10px] text-slate-400 dark:text-slate-500">
              Enter abre a destacada · Esc fecha
            </p>
          </div>
        </>
      )}

      <button
        ref={fabRef}
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={
          open ? 'Fechar calculadoras rápidas' : 'Abrir calculadoras rápidas'
        }
        title="Calculadoras rápidas"
        className="h-12 min-w-12 px-3 sm:px-4 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white shadow-2xl border border-brand-700/40 flex items-center justify-center gap-2 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-600/30"
      >
        {open ? <X className="w-5 h-5" /> : <Calculator className="w-5 h-5" />}
        <span className="hidden sm:inline">Calculadoras</span>
      </button>
    </div>
  );
};
