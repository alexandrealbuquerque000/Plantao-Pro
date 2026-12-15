import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalculatorsModal } from './components/CalculatorsModal';
import { EditorModal } from './components/EditorModal';
import { EvolutionCard } from './components/EvolutionCard';
import { FloatingRecipeBar } from './components/FloatingRecipeBar';
import { HeaderBar } from './components/HeaderBar';
import { ImportDatabaseModal } from './components/ImportDatabaseModal';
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
import { SusPrintSheet } from './components/SusPrintSheet';
import {
  BUNDLED_EXPANSIONS,
  INITIAL_CLINICAL_DATABASE,
} from './data/clinicalDatabase';
import type {
  AppTab,
  CalculatorTab,
  ClinicalDatabase,
  EditorContextState,
  EvolutionModel,
  ImportMergeStats,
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
  applyBundledBaseline,
  mergeClinicalDatabases,
} from './utils/clinicalLogic';

const SEEN_EXPANSIONS_KEY = 'plantaopro_seen_expansions_v4';

function loadInitialDatabase(): ClinicalDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DB);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ClinicalDatabase>;
      if (
        Array.isArray(parsed.medications) &&
        Array.isArray(parsed.protocols) &&
        Array.isArray(parsed.evolutions)
      ) {
        let baseDb: ClinicalDatabase = {
          medications: parsed.medications,
          protocols: parsed.protocols,
          evolutions: parsed.evolutions,
        };

        // Auto-import any new records dropped into src/data/expansions/*.json once
        const bundledCount =
          BUNDLED_EXPANSIONS.medications.length +
          BUNDLED_EXPANSIONS.protocols.length +
          BUNDLED_EXPANSIONS.evolutions.length;

        if (bundledCount > 0) {
          let seenIds: string[] = [];
          try {
            const rawSeen = localStorage.getItem(SEEN_EXPANSIONS_KEY);
            if (rawSeen) seenIds = JSON.parse(rawSeen) as string[];
          } catch {
            seenIds = [];
          }
          const seenSet = new Set(seenIds);
          const unseenPack: ClinicalDatabase = {
            medications: BUNDLED_EXPANSIONS.medications.filter((m) => !seenSet.has(m.id)),
            protocols: BUNDLED_EXPANSIONS.protocols.filter((p) => !seenSet.has(p.id)),
            evolutions: BUNDLED_EXPANSIONS.evolutions.filter((e) => !seenSet.has(e.id)),
          };
          if (
            unseenPack.medications.length ||
            unseenPack.protocols.length ||
            unseenPack.evolutions.length
          ) {
            baseDb = mergeClinicalDatabases(baseDb, unseenPack, 'merge').nextDb;
            const nextSeen = Array.from(
              new Set([
                ...seenIds,
                ...BUNDLED_EXPANSIONS.medications.map((m) => m.id),
                ...BUNDLED_EXPANSIONS.protocols.map((p) => p.id),
                ...BUNDLED_EXPANSIONS.evolutions.map((e) => e.id),
              ])
            );
            localStorage.setItem(SEEN_EXPANSIONS_KEY, JSON.stringify(nextSeen));
          }
        }
        // Base oficial sempre por cima da salva: correções e medicações novas
        // do site aparecem mesmo para quem já tinha base antiga no navegador.
        return applyBundledBaseline(baseDb, INITIAL_CLINICAL_DATABASE);
      }
    }
  } catch {
    // Fallback to embedded baseline
  }
  return structuredClone(INITIAL_CLINICAL_DATABASE);
}

function loadInitialPad(): PadItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PAD);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function loadInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // ignore
  }
  return false;
}

export default function App() {
  const [db, setDb] = useState<ClinicalDatabase>(loadInitialDatabase);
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
  const [editorContext, setEditorContext] = useState<EditorContextState | null>(null);
  const [isImportDbOpen, setIsImportDbOpen] = useState<boolean>(false);

  const [printText, setPrintText] = useState<string>('');
  const [toast, setToast] = useState<ToastData | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Sync database to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DB, JSON.stringify(db));
    } catch {
      // ignore quota errors
    }
  }, [db]);

  // Sync activePad to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PAD, JSON.stringify(activePad));
    } catch {
      // ignore quota errors
    }
  }, [activePad]);

  // Sync dark class and theme storage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Route #lab_import bookmarklet hash straight into Exames tab
  useEffect(() => {
    const handleHashRoute = () => {
      if (window.location.hash.startsWith('#lab_import=')) {
        setActiveTab('labs');
      }
    };
    window.addEventListener('hashchange', handleHashRoute);
    return () => window.removeEventListener('hashchange', handleHashRoute);
  }, []);

  // Global keyboard shortcuts ('/' focuses search, 'Escape' closes modals/drawer)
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
        if (editorContext) {
          setEditorContext(null);
        } else if (isImportDbOpen) {
          setIsImportDbOpen(false);
        } else if (prescriberMedId) {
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
  }, [editorContext, isImportDbOpen, prescriberMedId, protocolModalId, isCalcOpen, isPranchetaOpen]);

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

  const filteredMeds = useMemo(
    () => filterMedications(db.medications, searchQuery, activeFilter),
    [db.medications, searchQuery, activeFilter]
  );

  const filteredProtocols = useMemo(
    () => filterProtocols(db.protocols, searchQuery, activeFilter),
    [db.protocols, searchQuery, activeFilter]
  );

  const filteredEvolutions = useMemo(
    () => filterEvolutions(db.evolutions, searchQuery, activeFilter),
    [db.evolutions, searchQuery, activeFilter]
  );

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

  const handleOpenNewEditor = useCallback(() => {
    const defaultType: EditorContextState['type'] =
      activeTab === 'protocols'
        ? 'protocol'
        : activeTab === 'evolutions'
        ? 'evolution'
        : 'medication';
    setEditorContext({ type: defaultType, id: null });
  }, [activeTab]);

  const handleSaveMedication = useCallback(
    (med: Medication, isNew: boolean) => {
      setDb((prev) => ({
        ...prev,
        medications: isNew
          ? [med, ...prev.medications]
          : prev.medications.map((m) => (m.id === med.id ? med : m)),
      }));
      setEditorContext(null);
      showToast(
        isNew ? 'Medicação cadastrada!' : 'Medicação atualizada!',
        med.name
      );
    },
    [showToast]
  );

  const handleSaveProtocol = useCallback(
    (prot: Protocol, isNew: boolean) => {
      setDb((prev) => ({
        ...prev,
        protocols: isNew
          ? [prot, ...prev.protocols]
          : prev.protocols.map((p) => (p.id === prot.id ? prot : p)),
      }));
      setEditorContext(null);
      showToast(
        isNew ? 'Protocolo cadastrado!' : 'Protocolo atualizado!',
        prot.title
      );
    },
    [showToast]
  );

  const handleSaveEvolution = useCallback(
    (evo: EvolutionModel, isNew: boolean) => {
      setDb((prev) => ({
        ...prev,
        evolutions: isNew
          ? [evo, ...prev.evolutions]
          : prev.evolutions.map((e) => (e.id === evo.id ? evo : e)),
      }));
      setEditorContext(null);
      showToast(
        isNew ? 'Modelo cadastrado!' : 'Modelo atualizado!',
        evo.title
      );
    },
    [showToast]
  );

  const handleDeleteEntity = useCallback(
    (type: EditorContextState['type'], id: string) => {
      setDb((prev) => {
        if (type === 'medication') {
          return { ...prev, medications: prev.medications.filter((m) => m.id !== id) };
        }
        if (type === 'protocol') {
          return { ...prev, protocols: prev.protocols.filter((p) => p.id !== id) };
        }
        return { ...prev, evolutions: prev.evolutions.filter((e) => e.id !== id) };
      });
      if (prescriberMedId === id) setPrescriberMedId(null);
      if (protocolModalId === id) setProtocolModalId(null);
      setEditorContext(null);
      showToast('Registro excluído', 'Item removido da base clínica local.');
    },
    [prescriberMedId, protocolModalId, showToast]
  );

  const handleApplyDatabaseImport = useCallback(
    (
      nextDb: ClinicalDatabase,
      stats: ImportMergeStats,
      mode: 'merge' | 'replace'
    ) => {
      setDb(nextDb);
      setIsImportDbOpen(false);
      const summaryParts: string[] = [];
      if (stats.medsAdded > 0) summaryParts.push(`+${stats.medsAdded} medicações`);
      if (stats.medsUpdated > 0) summaryParts.push(`${stats.medsUpdated} med. atualizadas`);
      if (stats.protsAdded > 0) summaryParts.push(`+${stats.protsAdded} protocolos`);
      if (stats.protsUpdated > 0) summaryParts.push(`${stats.protsUpdated} prot. atualizados`);
      if (stats.evosAdded > 0) summaryParts.push(`+${stats.evosAdded} evoluções`);
      showToast(
        mode === 'replace' ? 'Base substituída com sucesso!' : 'Base clínica expandida!',
        summaryParts.join(' • ') || 'Importação aplicada e salva localmente.'
      );
    },
    [showToast]
  );

  const handleResetDatabaseToBaseline = useCallback(() => {
    const baseline = structuredClone(INITIAL_CLINICAL_DATABASE);
    setDb(baseline);
    setIsImportDbOpen(false);
    showToast(
      'Base original restaurada',
      `${baseline.medications.length} medicações • ${baseline.protocols.length} protocolos.`
    );
  }, [showToast]);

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
          onOpenNewEditor={handleOpenNewEditor}
          onOpenImportDb={() => setIsImportDbOpen(true)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
        />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 pt-6 pb-28">
          {activeTab === 'labs' ? (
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
                      <MedicationCard
                        key={med.id}
                        medication={med}
                        currentClCr={currentClCr}
                        onOpenPrescriber={(id) => setPrescriberMedId(id)}
                        onQuickAdd={handleQuickAddMed}
                        onQuickCopy={handleQuickCopyMed}
                      />
                    ))}

                  {activeTab === 'protocols' &&
                    filteredProtocols.map((prot) => (
                      <ProtocolCard
                        key={prot.id}
                        protocol={prot}
                        onOpenProtocol={(id) => setProtocolModalId(id)}
                        onQuickAdd={handleQuickAddProtocol}
                        onQuickCopy={handleQuickCopyProtocol}
                      />
                    ))}

                  {activeTab === 'evolutions' &&
                    filteredEvolutions.map((evo) => (
                      <EvolutionCard
                        key={evo.id}
                        evolution={evo}
                        onEdit={(id) => setEditorContext({ type: 'evolution', id })}
                        onCopy={handleCopyEvolution}
                      />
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
          <div className="flex items-center gap-3 flex-wrap">
            <span className="tabular-nums">
              Base local salva ({db.medications.length} medicações •{' '}
              {db.protocols.length} protocolos)
            </span>
            <button
              type="button"
              onClick={() => setIsImportDbOpen(true)}
              className="font-extrabold text-brand-700 dark:text-brand-400 hover:underline"
            >
              Expandir / Importar JSON
            </button>
          </div>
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
          onOpenEditor={(medId) => {
            setPrescriberMedId(null);
            setEditorContext({ type: 'medication', id: medId });
          }}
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
          onEdit={(protId) => {
            setProtocolModalId(null);
            setEditorContext({ type: 'protocol', id: protId });
          }}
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

        <EditorModal
          editorContext={editorContext}
          db={db}
          onClose={() => setEditorContext(null)}
          onSaveMedication={handleSaveMedication}
          onSaveProtocol={handleSaveProtocol}
          onSaveEvolution={handleSaveEvolution}
          onDeleteItem={handleDeleteEntity}
        />

        <ImportDatabaseModal
          isOpen={isImportDbOpen}
          db={db}
          onClose={() => setIsImportDbOpen(false)}
          onApplyImport={handleApplyDatabaseImport}
          onResetToBaseline={handleResetDatabaseToBaseline}
          onCopyPrompt={(promptText) => {
            copyTextToClipboard(promptText);
            showToast(
              'Prompt para Gemini / NotebookLM copiado!',
              'Cole junto às suas fontes para gerar o JSON de expansão.'
            );
          }}
          onNotify={(title, subtitle) => showToast(title, subtitle)}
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
