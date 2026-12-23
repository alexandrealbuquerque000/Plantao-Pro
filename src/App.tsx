import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalculatorsModal } from './components/CalculatorsModal';
import { EvolutionCard } from './components/EvolutionCard';
import { FloatingRecipeBar } from './components/FloatingRecipeBar';
import { HeaderBar } from './components/HeaderBar';
// Aba Exames sob demanda: OCR/PDF (tesseract/pdfjs) não pesam no carregamento inicial.
const LabTranscriberView = lazy(() =>
  import('./components/LabTranscriberView').then((m) => ({ default: m.LabTranscriberView }))
);
import { MedicationCard } from './components/MedicationCard';
import { PranchetaDrawer } from './components/PranchetaDrawer';
import { PrescriberModal } from './components/PrescriberModal';
import { ProtocolCard } from './components/ProtocolCard';
import { ProtocolModal } from './components/ProtocolModal';
import { SearchAndFilters } from './components/SearchAndFilters';
import { SmartToast } from './components/SmartToast';
import { CopyPreviewModal } from './components/CopyPreviewModal';
import { QuickCalculatorsFab } from './components/QuickCalculatorsFab';
import { useFavorites, useSelection, type FavoriteKind } from './utils/favorites';
// Áreas novas sob demanda (PCR, escores e calculadoras ampliadas).
const PcrTimerView = lazy(() => import('./components/PcrTimerView').then((m) => ({ default: m.PcrTimerView })));
const ScoresView = lazy(() => import('./components/ScoresView').then((m) => ({ default: m.ScoresView })));
const CalculatorsView = lazy(() => import('./components/CalculatorsView').then((m) => ({ default: m.CalculatorsView })));
import { SusPrintSheet } from './components/SusPrintSheet';
// Base clínica oficial embutida no site: somente consulta para o usuário.
// Qualquer alteração é feita pelo dono no código-fonte, nunca pela tela.
import { INITIAL_CLINICAL_DATABASE } from './data/clinicalDatabase';
import type {
  AppTab,
  CalculatorTab,
  Medication,
  PadItem,
  Protocol,
  ProtocolItem,
  ToastData,
} from './types/clinical';
import { copyTextToClipboard } from './utils/clipboard';
import {
  STORAGE_KEYS,
  buildPranchetaText,
  createQuickMedicationPadItem,
  filterEvolutions,
  filterMedications,
  filterProtocols,
  formatProtocolText,
  clearLegacyDatabaseStorage,
} from './utils/clinicalLogic';

function loadInitialPad(): PadItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PAD);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Prancheta salva ilegível: começa vazia, sem quebrar a abertura.
  }
  return [];
}

function loadInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Sem preferência salva legível: tema claro.
  }
  return false;
}

export default function App() {
  // A base exibida é sempre a oficial embutida; base customizada antiga no
  // navegador é ignorada (nem é lida) e limpa no efeito de migração abaixo.
  const db = INITIAL_CLINICAL_DATABASE;
  const [activePad, setActivePad] = useState<PadItem[]>(loadInitialPad);
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);

  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    if (
      typeof window !== 'undefined' &&
      window.location.hash.startsWith('#lab_import=')
    ) {
      return 'labs';
    }
    return 'medications';
  });
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [patientWeight, setPatientWeight] = useState<number>(70);
  const [currentClCr, setCurrentClCr] = useState<number | null>(null);

  const [includeOrientations, setIncludeOrientations] = useState<boolean>(false);
  const [uppercase, setUppercase] = useState<boolean>(false);
  const [patientName, setPatientName] = useState<string>('');
  const [unitName, setUnitName] = useState<string>('');

  const [prescriberMedId, setPrescriberMedId] = useState<string | null>(null);
  const [protocolModalId, setProtocolModalId] = useState<string | null>(null);
  const [isPranchetaOpen, setIsPranchetaOpen] = useState<boolean>(false);
  const [isCalcOpen, setIsCalcOpen] = useState<boolean>(false);
  const [calcInitialTab, setCalcInitialTab] = useState<CalculatorTab>('ob');

  const [printText, setPrintText] = useState<string>('');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [copyPreview, setCopyPreview] = useState<{ title: string; text: string } | null>(null);
  const favorites = useFavorites();
  const selection = useSelection();
  const [toast, setToast] = useState<ToastData | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Migração segura: remove só as chaves da base editável/importável antiga.
  // Prancheta e tema (preferências do usuário) ficam intactos.
  useEffect(() => {
    try {
      clearLegacyDatabaseStorage(localStorage);
    } catch {
      // Sem acesso ao armazenamento, a base oficial continua sendo exibida.
    }
  }, []);

  // Salva a prancheta no navegador
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PAD, JSON.stringify(activePad));
    } catch {
      // Ignora erro de cota do navegador.
    }
  }, [activePad]);

  // Aplica o tema e salva a preferência no navegador
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    } catch {
      // Ignora falha ao salvar a preferência de tema.
    }
  }, [isDark]);

  // Link com #lab_import abre direto na aba Exames
  useEffect(() => {
    const handleHashRoute = () => {
      if (window.location.hash.startsWith('#lab_import=')) {
        setActiveTab('labs');
      }
    };
    window.addEventListener('hashchange', handleHashRoute);
    return () => window.removeEventListener('hashchange', handleHashRoute);
  }, []);

  // Atalhos globais: '/' foca a busca e 'Escape' fecha modais/prancheta
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');

      if (e.key === '/' && !isTyping) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        if (prescriberMedId) {
          setPrescriberMedId(null);
        } else if (protocolModalId) {
          setProtocolModalId(null);
        } else if (isCalcOpen) {
          setIsCalcOpen(false);
        } else if (isPranchetaOpen) {
          setIsPranchetaOpen(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [prescriberMedId, protocolModalId, isCalcOpen, isPranchetaOpen]);

  const showToast = useCallback(
    (title: string, subtitle: string, copiedText = '', techNote = '') => {
      setToast({
        id: Date.now(),
        title,
        subtitle,
        copiedText: copiedText || undefined,
        techNote: techNote || undefined,
      });
    },
    []
  );

  const handleSwitchTab = useCallback((tab: AppTab) => {
    setActiveTab(tab);
    setActiveFilter('all');
  }, []);

  const handleResetAll = useCallback(() => {
    setSearchQuery('');
    setActiveFilter('all');
    setActiveTab('medications');
  }, []);

  const filteredMeds = useMemo(() => {
    const base = filterMedications(db.medications, searchQuery, activeFilter);
    return onlyFavorites ? base.filter((m) => favorites.medicationIds.includes(m.id)) : base;
  }, [db.medications, searchQuery, activeFilter, onlyFavorites, favorites.medicationIds]);

  const filteredProtocols = useMemo(() => {
    const base = filterProtocols(db.protocols, searchQuery, activeFilter);
    return onlyFavorites ? base.filter((x) => favorites.protocolIds.includes(x.id)) : base;
  }, [db.protocols, searchQuery, activeFilter, onlyFavorites, favorites.protocolIds]);

  const filteredEvolutions = useMemo(() => {
    const base = filterEvolutions(db.evolutions, searchQuery, activeFilter);
    return onlyFavorites ? base.filter((x) => favorites.evolutionIds.includes(x.id)) : base;
  }, [db.evolutions, searchQuery, activeFilter, onlyFavorites, favorites.evolutionIds]);

  const currentPrescriberMed = useMemo(
    () =>
      prescriberMedId
        ? db.medications.find((m) => m.id === prescriberMedId) || null
        : null,
    [prescriberMedId, db.medications]
  );

  const currentProtocol = useMemo(
    () =>
      protocolModalId
        ? db.protocols.find((p) => p.id === protocolModalId) || null
        : null,
    [protocolModalId, db.protocols]
  );

  const handleQuickAddMed = useCallback(
    (medId: string) => {
      const med = db.medications.find((m) => m.id === medId);
      if (!med) return;
      const newItem = createQuickMedicationPadItem(med);
      setActivePad((prev) => [...prev, newItem]);
      showToast(
        'Adicionado à Receita',
        `${med.name} (${newItem.route})`,
        `${newItem.name}\n${newItem.posology}`,
        med.dilution || ''
      );
    },
    [db.medications, showToast]
  );

  const handleQuickCopyMed = useCallback(
    (medId: string) => {
      const med = db.medications.find((m) => m.id === medId);
      if (!med) return;
      const item = createQuickMedicationPadItem(med);
      const formatted = `${item.route}\n${item.name}\n${item.posology}`;
      copyTextToClipboard(formatted);
      showToast(
        'Prescrição Copiada!',
        med.name,
        formatted,
        med.dilution || ''
      );
    },
    [db.medications, showToast]
  );

  const handleAddFromPrescriber = useCallback(
    (route: string, text: string, med: Medication) => {
      const lines = text
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      let itemRoute = route || med.route;
      let itemName = med.name.split('(')[0].trim();
      let itemPosology = text;

      if (lines.length >= 2 && lines[0].toUpperCase().startsWith('USO ')) {
        itemRoute = lines[0];
        itemName = lines[1];
        itemPosology = lines
          .slice(2)
          .join(' ')
          .replace(/^Posologia:\s*/i, '')
          .trim();
      } else if (lines.length >= 2) {
        itemName = lines[0];
        itemPosology = lines.slice(1).join(' ');
      }

      const newItem: PadItem = {
        id: `pad-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        route: itemRoute,
        name: itemName,
        posology: itemPosology,
        orientations: '',
      };
      setActivePad((prev) => [...prev, newItem]);
      setPrescriberMedId(null);
      showToast(
        'Adicionado à Receita',
        med.name,
        text,
        med.dilution || ''
      );
    },
    [showToast]
  );

  const handleCopyFromPrescriber = useCallback(
    (text: string, med: Medication) => {
      copyTextToClipboard(text);
      showToast('Prescrição Copiada!', med.name, text, med.dilution || '');
    },
    [showToast]
  );

  const handleQuickAddProtocol = useCallback(
    (protId: string) => {
      const prot = db.protocols.find((p) => p.id === protId);
      if (!prot) return;
      const coreItems = prot.items.filter((i) => i.core);
      const chosen = coreItems.length ? coreItems : prot.items.slice(0, 2);
      const newItems: PadItem[] = chosen.map((it, idx) => ({
        id: `pad-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        route: it.route,
        name: it.name,
        posology: it.posology,
        orientations: idx === 0 ? prot.orientations : '',
      }));
      setActivePad((prev) => [...prev, ...newItems]);
      showToast(
        `+${chosen.length} itens do Protocolo`,
        prot.title,
        chosen.map((i) => i.name).join('\n')
      );
    },
    [db.protocols, showToast]
  );

  const handleQuickCopyProtocol = useCallback(
    (protId: string) => {
      const prot = db.protocols.find((p) => p.id === protId);
      if (!prot) return;
      const coreItems = prot.items.filter((i) => i.core);
      const chosen = coreItems.length ? coreItems : prot.items;
      const text = formatProtocolText(prot, chosen);
      copyTextToClipboard(text);
      showToast('Protocolo Copiado!', prot.title, text);
    },
    [db.protocols, showToast]
  );

  const handleCopySelectedProtocol = useCallback(
    (prot: Protocol, items: ProtocolItem[]) => {
      if (items.length === 0) {
        showToast('Nenhum item marcado', 'Marque pelo menos um item para copiar.');
        return;
      }
      const text = formatProtocolText(prot, items);
      copyTextToClipboard(text);
      showToast('Itens do Protocolo Copiados!', prot.title, text);
    },
    [showToast]
  );

  const handleAddSelectedProtocol = useCallback(
    (prot: Protocol, items: ProtocolItem[]) => {
      if (items.length === 0) {
        showToast('Nenhum item marcado', 'Marque pelo menos um item para adicionar.');
        return;
      }
      const newItems: PadItem[] = items.map((it, idx) => ({
        id: `pad-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        route: it.route,
        name: it.name,
        posology: it.posology,
        orientations: idx === 0 ? prot.orientations : '',
      }));
      setActivePad((prev) => [...prev, ...newItems]);
      setProtocolModalId(null);
      showToast(
        `+${items.length} itens adicionados à Receita`,
        prot.title,
        items.map((i) => i.name).join('\n')
      );
    },
    [showToast]
  );

  const handleCopyEvolution = useCallback(
    (evoId: string) => {
      const evo = db.evolutions.find((e) => e.id === evoId);
      if (!evo) return;
      copyTextToClipboard(evo.content);
      showToast('Modelo Copiado!', evo.title, evo.content);
    },
    [db.evolutions, showToast]
  );

  const handleUpdatePadField = useCallback(
    (id: string, field: keyof PadItem, value: string) => {
      setActivePad((prev) =>
        prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
      );
    },
    []
  );

  const handleAddCustomPadItem = useCallback(() => {
    const newItem: PadItem = {
      id: `pad-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      route: 'USO ORAL',
      name: 'Medicação Avulsa — 01 CAIXA',
      posology: 'Tomar conforme prescrição médica.',
      orientations: '',
    };
    setActivePad((prev) => [...prev, newItem]);
  }, []);

  const handleRemovePadItem = useCallback((id: string) => {
    setActivePad((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearPad = useCallback(() => {
    // Limpar tudo: itens, paciente e unidade (computador compartilhado).
    setActivePad([]);
    setPatientName('');
    setUnitName('');
    showToast('Prancheta limpa', 'Itens, paciente e unidade removidos.');
  }, [showToast]);

  const handleCopyFullPrancheta = useCallback(() => {
    if (activePad.length === 0) {
      setIsPranchetaOpen(true);
      showToast('Receita vazia', 'Adicione itens antes de copiar.');
      return;
    }
    const text = buildPranchetaText(activePad, includeOrientations, uppercase);
    copyTextToClipboard(text);
    showToast('Receita Completa Copiada!', `${activePad.length} itens copiados`, text);
  }, [activePad, includeOrientations, uppercase, showToast]);

  const handleCopyFromDrawer = useCallback(
    (finalText: string) => {
      if (!finalText) {
        showToast('Receita vazia', 'Adicione itens antes de copiar.');
        return;
      }
      copyTextToClipboard(finalText);
      showToast('Receita Completa Copiada!', 'Texto pronto para colar no prontuário', finalText);
    },
    [showToast]
  );

  const handlePrintSus = useCallback(
    (finalText: string) => {
      if (!finalText) {
        showToast('Receita vazia', 'Adicione ao menos 1 item para imprimir o receituário (folha inteira; para 2 vias, imprima 2 cópias).');
        return;
      }
      setPrintText(finalText);
      window.setTimeout(() => {
        window.print();
      }, 60);
    },
    [showToast]
  );

  // Favorito (estrela) e seleção múltipla sobrepostos ao card, sem editar a base.
  const cardActions = (kind: FavoriteKind, id: string) => (
    <div className="absolute top-14 right-2 z-10 flex gap-1 no-print">
      <button type="button" aria-label={favorites.isFavorite(kind, id) ? 'Desfavoritar' : 'Favoritar'}
        title={favorites.isFavorite(kind, id) ? 'Desfavoritar' : 'Favoritar'}
        onClick={(e) => { e.stopPropagation(); favorites.toggleFavorite(kind, id); }}
        className={`w-8 h-8 rounded-full border text-sm leading-none shadow-sm ${favorites.isFavorite(kind, id) ? 'bg-amber-400 border-amber-500 text-white' : 'bg-white/90 dark:bg-clinical-darkSurface border-clinical-border dark:border-clinical-darkBorder text-slate-400'}`}>
        ★
      </button>
      <button type="button" aria-label={selection.isSelected(kind, id) ? 'Desmarcar' : 'Selecionar para copiar em lote'}
        title="Selecionar para copiar em lote"
        onClick={(e) => { e.stopPropagation(); selection.toggleSelected(kind, id); }}
        className={`w-8 h-8 rounded-full border text-xs font-extrabold shadow-sm ${selection.isSelected(kind, id) ? 'bg-brand-600 border-brand-700 text-white' : 'bg-white/90 dark:bg-clinical-darkSurface border-clinical-border dark:border-clinical-darkBorder text-slate-400'}`}>
        {selection.isSelected(kind, id) ? '✓' : '+'}
      </button>
    </div>
  );

  // Cópia em lote dos selecionados, com prévia editável antes de copiar.
  const handleCopySelection = useCallback(() => {
    const parts: string[] = [];
    for (const ref of selection.selection) {
      if (ref.kind === 'medication') {
        const med = db.medications.find((m) => m.id === ref.id);
        if (med) { const it = createQuickMedicationPadItem(med); parts.push(`${it.route}\n${it.name}\n${it.posology}`); }
      } else if (ref.kind === 'protocol') {
        const prot = db.protocols.find((x) => x.id === ref.id);
        if (prot) parts.push(formatProtocolText(prot, prot.items.filter((i) => i.core).length ? prot.items.filter((i) => i.core) : prot.items));
      } else {
        const evo = db.evolutions.find((x) => x.id === ref.id);
        if (evo) parts.push(evo.content);
      }
    }
    if (!parts.length) { showToast('Nada selecionado', 'Marque itens com o botão + para copiar em lote.'); return; }
    setCopyPreview({ title: `Copiar ${parts.length} itens selecionados`, text: parts.join('\n\n') });
  }, [selection, db, showToast]);

  const activeItemCount =
    activeTab === 'medications'
      ? filteredMeds.length
      : activeTab === 'protocols'
      ? filteredProtocols.length
      : filteredEvolutions.length;

  return (
    <div className="bg-clinical-bg text-slate-900 dark:bg-clinical-darkBg dark:text-slate-100 antialiased min-h-screen flex flex-col selection:bg-brand-500/20">
      <div id="app-shell" className="min-h-screen flex flex-col">
        <HeaderBar
          activeTab={activeTab}
          onSwitchTab={handleSwitchTab}
          onResetAll={handleResetAll}
          counts={{
            meds: db.medications.length,
            prots: db.protocols.length,
            evos: db.evolutions.length,
          }}
          patientWeight={patientWeight}
          onWeightChange={setPatientWeight}
          onOpenCalculators={() => {
            setCalcInitialTab('ob');
            setIsCalcOpen(true);
          }}
          padCount={activePad.length}
          onOpenPrancheta={() => setIsPranchetaOpen(true)}
          onCopyPrancheta={handleCopyFullPrancheta}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-6 pb-28">
          {activeTab === 'pcr' || activeTab === 'scores' || activeTab === 'calculators' ? (
            <Suspense fallback={<p className="text-sm text-slate-500">Carregando…</p>}>
              {activeTab === 'pcr' ? <PcrTimerView /> : activeTab === 'scores' ? <ScoresView /> : <CalculatorsView />}
            </Suspense>
          ) : activeTab === 'labs' ? (
            <Suspense fallback={<p className="text-sm text-slate-500">Carregando Exames…</p>}>
              <LabTranscriberView
                onNotify={(title, subtitle, copiedText) =>
                  showToast(title, subtitle, copiedText || '')
                }
              />
            </Suspense>
          ) : (
            <>
              <SearchAndFilters
                activeTab={activeTab}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onClearSearch={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                activeFilter={activeFilter}
                onSelectFilter={setActiveFilter}
                currentClCr={currentClCr}
                onOpenRenalCalc={() => {
                  setCalcInitialTab('renal');
                  setIsCalcOpen(true);
                }}
                searchInputRef={searchInputRef}
              />

              <div className="flex flex-wrap items-center gap-2 mb-3 no-print">
                <button type="button" onClick={() => setOnlyFavorites((v) => !v)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${onlyFavorites ? 'bg-amber-400 border-amber-500 text-white' : 'bg-white dark:bg-clinical-darkSurface border-clinical-border dark:border-clinical-darkBorder text-slate-600 dark:text-slate-300'}`}>
                  ★ Favoritos
                </button>
                {selection.count > 0 && (
                  <>
                    <button type="button" onClick={handleCopySelection}
                      className="px-3 py-1.5 rounded-xl text-xs font-extrabold bg-brand-600 hover:bg-brand-700 text-white transition">
                      Copiar selecionados ({selection.count})
                    </button>
                    <button type="button" onClick={() => selection.clearSelection()}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder text-slate-600 dark:text-slate-300">
                      Limpar seleção
                    </button>
                  </>
                )}
              </div>

              {activeItemCount === 0 ? (
                <div
                  id="empty-state"
                  className="max-w-md mx-auto text-center py-14 px-6 rounded-3xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder"
                >
                  <p className="text-base font-extrabold text-slate-900 dark:text-white">
                    Nenhum item encontrado
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Tente buscar por nome genérico, indicação clínica ou limpe os filtros.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveFilter('all');
                    }}
                    className="mt-4 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition"
                  >
                    Limpar Filtros
                  </button>
                </div>
              ) : (
                <div
                  id="cards-grid"
                  className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
                >
                  {activeTab === 'medications' &&
                    filteredMeds.map((med) => (
                      <div key={med.id} className="relative">
                      {cardActions('medication', med.id)}
                      <MedicationCard
                        medication={med}
                        currentClCr={currentClCr}
                        onOpenPrescriber={(id) => setPrescriberMedId(id)}
                        onQuickAdd={handleQuickAddMed}
                        onQuickCopy={handleQuickCopyMed}
                      />
                      </div>
                    ))}

                  {activeTab === 'protocols' &&
                    filteredProtocols.map((prot) => (
                      <div key={prot.id} className="relative">
                      {cardActions('protocol', prot.id)}
                      <ProtocolCard
                        protocol={prot}
                        onOpenProtocol={(id) => setProtocolModalId(id)}
                        onQuickAdd={handleQuickAddProtocol}
                        onQuickCopy={handleQuickCopyProtocol}
                      />
                      </div>
                    ))}

                  {activeTab === 'evolutions' &&
                    filteredEvolutions.map((evo) => (
                      <div key={evo.id} className="relative">
                      {cardActions('evolution', evo.id)}
                      <EvolutionCard
                        evolution={evo}
                        onCopy={handleCopyEvolution}
                      />
                      </div>
                    ))}
                </div>
              )}
            </>
          )}
        </main>

        <footer className="max-w-6xl w-full mx-auto px-4 py-6 border-t border-clinical-border dark:border-clinical-darkBorder text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>
            PlantãoPro — Guia clínico rápido, prescrições e protocolos hospitalares.
          </span>
          <span className="tabular-nums">
            Base clínica oficial ({db.medications.length} medicações •{' '}
            {db.protocols.length} protocolos • {db.evolutions.length} modelos)
          </span>
        </footer>

        <FloatingRecipeBar
          activePad={activePad}
          onOpenPrancheta={() => setIsPranchetaOpen(true)}
          onCopyPrancheta={handleCopyFullPrancheta}
        />

        <PrescriberModal
          medication={currentPrescriberMed}
          patientWeight={patientWeight}
          currentClCr={currentClCr}
          protocols={db.protocols}
          onClose={() => setPrescriberMedId(null)}
          onOpenProtocol={(protId) => {
            setPrescriberMedId(null);
            setProtocolModalId(protId);
          }}
          onCopyText={handleCopyFromPrescriber}
          onAddToPad={handleAddFromPrescriber}
          onWeightAppliedToast={(summary) =>
            showToast(
              'Dose calculada aplicada!',
              summary,
              '',
              currentPrescriberMed?.dilution || ''
            )
          }
        />

        <ProtocolModal
          protocol={currentProtocol}
          onClose={() => setProtocolModalId(null)}
          onCopySelected={handleCopySelectedProtocol}
          onAddSelected={handleAddSelectedProtocol}
        />

        <PranchetaDrawer
          isOpen={isPranchetaOpen}
          activePad={activePad}
          currentClCr={currentClCr}
          includeOrientations={includeOrientations}
          uppercase={uppercase}
          patientName={patientName}
          unitName={unitName}
          onPatientNameChange={setPatientName}
          onUnitNameChange={setUnitName}
          onToggleOrientations={() => setIncludeOrientations((v) => !v)}
          onToggleUppercase={() => setUppercase((v) => !v)}
          onUpdateField={handleUpdatePadField}
          onAddCustomItem={handleAddCustomPadItem}
          onRemoveItem={handleRemovePadItem}
          onClearPad={handleClearPad}
          onClose={() => setIsPranchetaOpen(false)}
          onCopyRecipe={handleCopyFromDrawer}
          onPrintSus={handlePrintSus}
        />

        <CalculatorsModal
          isOpen={isCalcOpen}
          initialTab={calcInitialTab}
          patientWeight={patientWeight}
          onClose={() => setIsCalcOpen(false)}
          onUpdateClCr={setCurrentClCr}
          onOpenProtocol={(protId) => {
            setIsCalcOpen(false);
            setProtocolModalId(protId);
          }}
          onCopyObText={(text) => {
            copyTextToClipboard(text);
            showToast('IG & DPP copiados!', 'Dados obstétricos prontos para evolução', text);
          }}
        />

        <QuickCalculatorsFab
          className={activePad.length ? 'fixed bottom-24 right-4 sm:right-6 z-40 no-print' : undefined}
          onOpenCalculator={() => setActiveTab('calculators')}
        />
        <CopyPreviewModal
          open={!!copyPreview}
          title={copyPreview?.title || ''}
          initialText={copyPreview?.text || ''}
          onClose={() => setCopyPreview(null)}
          onCopied={() => showToast('Seleção copiada!', 'Texto pronto para colar no prontuário')}
        />
        <SmartToast toast={toast} onDismiss={() => setToast(null)} />
      </div>

      <SusPrintSheet
        patientName={patientName}
        unitName={unitName}
        prescriptionText={
          printText || buildPranchetaText(activePad, includeOrientations, uppercase)
        }
      />
    </div>
  );
}
