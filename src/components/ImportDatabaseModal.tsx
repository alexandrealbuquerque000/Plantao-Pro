import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileJson,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import type { ClinicalDatabase, ImportMergeStats } from '../types/clinical';
import {
  GEMINI_EXPANSION_PROMPT,
  SAMPLE_EXPANSION_TEMPLATE,
  exportDatabaseJson,
  mergeClinicalDatabases,
  parseClinicalImportPayload,
} from '../utils/clinicalLogic';

interface ImportDatabaseModalProps {
  isOpen: boolean;
  db: ClinicalDatabase;
  onClose: () => void;
  onApplyImport: (
    nextDb: ClinicalDatabase,
    stats: ImportMergeStats,
    mode: 'merge' | 'replace'
  ) => void;
  onResetToBaseline: () => void;
  onCopyPrompt: (promptText: string) => void;
  onNotify: (title: string, subtitle: string) => void;
}

type ModalTab = 'import' | 'prompt';

function triggerJsonDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const ImportDatabaseModal: React.FC<ImportDatabaseModalProps> = ({
  isOpen,
  db,
  onClose,
  onApplyImport,
  onResetToBaseline,
  onCopyPrompt,
  onNotify,
}) => {
  const [tab, setTab] = useState<ModalTab>('import');
  const [rawJson, setRawJson] = useState('');
  const [mergeMode, setMergeMode] = useState<'merge' | 'replace'>('merge');
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const parsed = useMemo(() => {
    if (!rawJson.trim()) return null;
    return parseClinicalImportPayload(rawJson);
  }, [rawJson]);

  const simulatedMerge = useMemo(() => {
    if (!parsed || !parsed.ok) return null;
    return mergeClinicalDatabases(db, parsed.database, mergeMode);
  }, [db, parsed, mergeMode]);

  if (!isOpen) return null;

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawJson(reader.result);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleExportCurrent = () => {
    const today = new Date().toISOString().slice(0, 10);
    triggerJsonDownload(`plantaopro-base-${today}.json`, exportDatabaseJson(db));
    onNotify(
      'Backup exportado!',
      `${db.medications.length} medicações e ${db.protocols.length} protocolos salvos em .json.`
    );
  };

  const handleDownloadTemplate = () => {
    triggerJsonDownload(
      'plantaopro-modelo-expansao.json',
      exportDatabaseJson(SAMPLE_EXPANSION_TEMPLATE)
    );
    onNotify(
      'Modelo baixado!',
      'Edite o arquivo JSON ou envie como referência ao Gemini / NotebookLM.'
    );
  };

  const handleCopyGeminiPrompt = () => {
    onCopyPrompt(GEMINI_EXPANSION_PROMPT);
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 2500);
  };

  const handleApply = () => {
    if (!parsed || !parsed.ok || !simulatedMerge) return;
    onApplyImport(simulatedMerge.nextDb, simulatedMerge.stats, mergeMode);
    setRawJson('');
    setFileName('');
  };

  const previewItems = parsed?.ok
    ? [
        ...parsed.database.medications.map((m) => ({
          kind: 'Medicação',
          label: m.name,
        })),
        ...parsed.database.protocols.map((p) => ({
          kind: 'Protocolo',
          label: p.title,
        })),
        ...parsed.database.evolutions.map((e) => ({
          kind: 'Evolução',
          label: e.title,
        })),
      ]
    : [];

  return (
    <div
      id="import-db-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder shadow-2xl overflow-hidden animate-reveal">
        {/* Header */}
        <div className="px-5 py-4 border-b border-clinical-border dark:border-clinical-darkBorder flex items-center justify-between gap-2 bg-clinical-subtle/50 dark:bg-clinical-darkBg/50">
          <div>
            <h2
              id="import-modal-title"
              className="text-base font-extrabold text-slate-900 dark:text-white"
            >
              Expandir Base Clínica (.JSON / Gemini)
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Importe medicações e protocolos em lote a partir de um arquivo JSON ou gerado no Gemini / NotebookLM
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0"
            aria-label="Fechar janela de importação"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-navigation */}
        <div className="px-5 py-2.5 border-b border-clinical-border dark:border-clinical-darkBorder flex items-center gap-1.5 bg-white dark:bg-clinical-darkSurface">
          <button
            type="button"
            id="imp-tab-import"
            onClick={() => setTab('import')}
            className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition ${
              tab === 'import'
                ? 'font-extrabold bg-brand-600 text-white'
                : 'font-bold bg-clinical-subtle dark:bg-clinical-darkElevated text-slate-600 dark:text-slate-300'
            }`}
          >
            <FileJson className="w-3.5 h-3.5" />
            <span>Importar / Exportar JSON</span>
          </button>
          <button
            type="button"
            id="imp-tab-prompt"
            onClick={() => setTab('prompt')}
            className={`px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition ${
              tab === 'prompt'
                ? 'font-extrabold bg-brand-600 text-white'
                : 'font-bold bg-clinical-subtle dark:bg-clinical-darkElevated text-slate-600 dark:text-slate-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Prompt Gemini / NotebookLM</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {tab === 'import' ? (
            <>
              {/* Drag & Drop + File Picker */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`p-4 rounded-2xl border-2 border-dashed transition flex flex-col sm:flex-row items-center justify-between gap-3 ${
                  isDragging
                    ? 'border-brand-600 bg-brand-50/70 dark:bg-brand-950/30'
                    : 'border-clinical-border dark:border-clinical-darkBorder bg-clinical-subtle/50 dark:bg-clinical-darkBg/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 flex items-center justify-center shrink-0">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900 dark:text-white">
                      {fileName
                        ? `Arquivo carregado: ${fileName}`
                        : 'Selecione ou arraste um arquivo .json'}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Aceita pacotes completos, apenas medicações, apenas protocolos ou JSON copiado do Gemini
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    ref={fileInputRef}
                    id="imp-file-input"
                    type="file"
                    accept=".json,application/json,.txt"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-9 px-3.5 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder hover:border-brand-600 font-extrabold text-brand-700 dark:text-brand-400 transition whitespace-nowrap"
                  >
                    Escolher Arquivo
                  </button>
                </div>
              </div>

              {/* Paste JSON Area */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="imp-json-textarea"
                    className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                  >
                    Ou cole o conteúdo JSON abaixo
                  </label>
                  {rawJson && (
                    <button
                      type="button"
                      onClick={() => {
                        setRawJson('');
                        setFileName('');
                      }}
                      className="text-[11px] font-bold text-slate-500 hover:text-rose-600"
                    >
                      Limpar texto
                    </button>
                  )}
                </div>
                <textarea
                  id="imp-json-textarea"
                  rows={7}
                  value={rawJson}
                  onChange={(e) => setRawJson(e.target.value)}
                  placeholder='{"medications": [...], "protocols": [...], "evolutions": [...]}'
                  className="w-full p-3 rounded-2xl bg-clinical-subtle/60 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder font-mono text-[11px] text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-brand-600"
                />
              </div>

              {/* Merge Mode */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  id="imp-mode-merge"
                  onClick={() => setMergeMode('merge')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    mergeMode === 'merge'
                      ? 'bg-brand-50 dark:bg-brand-950/40 border-brand-600 text-brand-800 dark:text-brand-200'
                      : 'bg-white dark:bg-clinical-darkBg border-clinical-border dark:border-clinical-darkBorder text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Mesclar e Expandir Base (Recomendado)
                </button>
                <button
                  type="button"
                  id="imp-mode-replace"
                  onClick={() => setMergeMode('replace')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    mergeMode === 'replace'
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-800 dark:text-amber-200'
                      : 'bg-white dark:bg-clinical-darkBg border-clinical-border dark:border-clinical-darkBorder text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Substituir Coleções Importadas
                </button>
              </div>

              {/* Live Validation & Merge Preview */}
              <div id="imp-preview-box">
                {!parsed ? (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder text-slate-600 dark:text-slate-300 flex items-center justify-between gap-2 flex-wrap">
                    <span className="tabular-nums">
                      Base atual: <strong>{db.medications.length}</strong> medicações ·{' '}
                      <strong>{db.protocols.length}</strong> protocolos ·{' '}
                      <strong>{db.evolutions.length}</strong> evoluções
                    </span>
                    <button
                      type="button"
                      onClick={() => setTab('prompt')}
                      className="text-brand-700 dark:text-brand-400 font-extrabold underline"
                    >
                      Gerar JSON com Gemini / NotebookLM →
                    </button>
                  </div>
                ) : !parsed.ok ? (
                  <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-bold">
                    {parsed.error}
                  </div>
                ) : simulatedMerge ? (
                  <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/60 space-y-2.5">
                    <div className="font-extrabold text-brand-900 dark:text-brand-200 tabular-nums">
                      Pronto para importar:{' '}
                      {simulatedMerge.stats.medsAdded > 0 &&
                        `+${simulatedMerge.stats.medsAdded} medicações `}
                      {simulatedMerge.stats.medsUpdated > 0 &&
                        `(${simulatedMerge.stats.medsUpdated} atualizadas) `}
                      {simulatedMerge.stats.protsAdded > 0 &&
                        `+${simulatedMerge.stats.protsAdded} protocolos `}
                      {simulatedMerge.stats.protsUpdated > 0 &&
                        `(${simulatedMerge.stats.protsUpdated} atualizados) `}
                      {simulatedMerge.stats.evosAdded > 0 &&
                        `+${simulatedMerge.stats.evosAdded} evoluções `}
                      {simulatedMerge.stats.evosUpdated > 0 &&
                        `(${simulatedMerge.stats.evosUpdated} atualizadas)`}
                    </div>

                    <div className="space-y-1 text-[11px] text-slate-700 dark:text-slate-200">
                      {previewItems.slice(0, 6).map((item, idx) => (
                        <div key={`${item.kind}-${idx}`} className="truncate">
                          <span className="font-bold text-brand-700 dark:text-brand-400">
                            [{item.kind}]
                          </span>{' '}
                          {item.label}
                        </div>
                      ))}
                      {previewItems.length > 6 && (
                        <div className="text-slate-500 dark:text-slate-400 font-semibold tabular-nums">
                          + {previewItems.length - 6} outros itens incluídos
                        </div>
                      )}
                    </div>

                    {parsed.warnings.length > 0 && (
                      <div className="pt-2 border-t border-brand-200/70 dark:border-brand-800/50 text-[11px] text-amber-800 dark:text-amber-200">
                        {parsed.warnings.slice(0, 3).map((w, i) => (
                          <div key={i}>• {w}</div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-clinical-subtle/70 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder space-y-1.5">
                <div className="font-extrabold text-slate-900 dark:text-white">
                  Como expandir com Gemini ou NotebookLM (em 3 passos)
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-300">
                  <li>
                    Suba suas diretrizes, PDFs ou resumos no{' '}
                    <strong>NotebookLM</strong> ou no <strong>Gemini</strong>.
                  </li>
                  <li>
                    Copie o comando abaixo e informe quais doenças ou medicações
                    deseja transformar em fichas.
                  </li>
                  <li>
                    Copie o JSON gerado (ou salve como <code>.json</code>) e aplique
                    na aba <strong>Importar / Exportar JSON</strong>.
                  </li>
                </ol>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Comando Estruturado (Prompt + Esquema)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    id="imp-btn-download-template"
                    onClick={handleDownloadTemplate}
                    className="h-8 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar Modelo .json</span>
                  </button>
                  <button
                    type="button"
                    id="imp-btn-copy-prompt"
                    onClick={handleCopyGeminiPrompt}
                    className="h-8 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold flex items-center gap-1.5 transition"
                  >
                    {copiedPrompt ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Prompt Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Prompt</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <pre
                id="imp-prompt-text"
                className="p-3.5 rounded-2xl bg-clinical-subtle/60 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder font-mono text-[11px] text-slate-800 dark:text-slate-200 whitespace-pre-wrap max-h-72 overflow-y-auto leading-relaxed"
              >
                {GEMINI_EXPANSION_PROMPT}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-clinical-border dark:border-clinical-darkBorder bg-white dark:bg-clinical-darkSurface flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              id="imp-btn-export"
              onClick={handleExportCurrent}
              className="h-9 px-3 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
              <span>Exportar Base (.json)</span>
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  id="imp-btn-reset-confirm"
                  onClick={() => {
                    onResetToBaseline();
                    setConfirmReset(false);
                  }}
                  className="h-9 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition"
                >
                  Confirmar Restauração
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="h-9 px-2 rounded-xl bg-clinical-subtle dark:bg-clinical-darkElevated text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                id="imp-btn-reset"
                onClick={() => setConfirmReset(true)}
                className="h-9 px-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 dark:text-slate-400 flex items-center gap-1 transition"
                title="Voltar à base clínica original embutida"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar Original</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-xl bg-clinical-subtle dark:bg-clinical-darkElevated text-xs font-bold text-slate-700 dark:text-slate-200 transition"
            >
              Fechar
            </button>
            {tab === 'import' && (
              <button
                type="button"
                id="imp-btn-apply"
                disabled={!parsed?.ok}
                onClick={handleApply}
                className="h-10 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-extrabold shadow-sm transition"
              >
                Aplicar Expansão
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
