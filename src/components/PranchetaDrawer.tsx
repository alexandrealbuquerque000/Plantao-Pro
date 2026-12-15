import React, { useEffect, useState } from 'react';
import { Copy, Printer, X } from 'lucide-react';
import type { PadItem } from '../types/clinical';
import { buildPranchetaText, detectPadSafetyAlerts } from '../utils/clinicalLogic';

interface PranchetaDrawerProps {
  isOpen: boolean;
  activePad: PadItem[];
  currentClCr: number | null;
  includeOrientations: boolean;
  uppercase: boolean;
  patientName: string;
  unitName: string;
  onPatientNameChange: (val: string) => void;
  onUnitNameChange: (val: string) => void;
  onToggleOrientations: () => void;
  onToggleUppercase: () => void;
  onUpdateField: (id: string, field: keyof PadItem, value: string) => void;
  onAddCustomItem: () => void;
  onRemoveItem: (id: string) => void;
  onClearPad: () => void;
  onClose: () => void;
  onCopyRecipe: (finalText: string) => void;
  onPrintSus: (finalText: string) => void;
}

export const PranchetaDrawer: React.FC<PranchetaDrawerProps> = ({
  isOpen,
  activePad,
  currentClCr,
  includeOrientations,
  uppercase,
  patientName,
  unitName,
  onPatientNameChange,
  onUnitNameChange,
  onToggleOrientations,
  onToggleUppercase,
  onUpdateField,
  onAddCustomItem,
  onRemoveItem,
  onClearPad,
  onClose,
  onCopyRecipe,
  onPrintSus,
}) => {
  const generatedText = buildPranchetaText(activePad, includeOrientations, uppercase);
  const [previewText, setPreviewText] = useState(generatedText);

  useEffect(() => {
    setPreviewText(generatedText);
  }, [generatedText]);

  if (!isOpen) return null;

  const alerts = detectPadSafetyAlerts(activePad, currentClCr);

  return (
    <div
      id="prancheta-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Receita e Prescrição Ativa"
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl h-full bg-white dark:bg-clinical-darkSurface border-l border-clinical-border dark:border-clinical-darkBorder shadow-2xl flex flex-col animate-reveal">
        {/* Header */}
        <div className="px-5 py-4 border-b border-clinical-border dark:border-clinical-darkBorder flex items-center justify-between gap-2 bg-clinical-subtle/50 dark:bg-clinical-darkBg/50">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Receita &amp; Prescrição Ativa
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Edite qualquer item, adicione medicações avulsas, copie ou imprima em folha inteira (2 vias = 2 cópias)
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onAddCustomItem}
              className="h-9 px-3 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800 text-xs font-extrabold hover:bg-brand-100 transition whitespace-nowrap"
            >
              + Item Livre
            </button>
            <button
              type="button"
              onClick={onClearPad}
              className="h-9 px-2.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition whitespace-nowrap"
            >
              Limpar tudo
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white"
              aria-label="Fechar receita"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Patient Info for Print */}
        <div className="px-5 py-3 border-b border-clinical-border dark:border-clinical-darkBorder grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-50/60 dark:bg-clinical-darkBg/30">
          <input
            id="sus-patient-name"
            type="text"
            value={patientName}
            onChange={(e) => onPatientNameChange(e.target.value)}
            aria-label="Nome do Paciente para impressão"
            placeholder="Nome do Paciente (para impressão)"
            className="sm:col-span-2 h-9 px-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder text-xs focus:outline-none focus:border-brand-600"
          />
          <input
            id="sus-unit-name"
            type="text"
            value={unitName}
            onChange={(e) => onUnitNameChange(e.target.value)}
            aria-label="Unidade, UBS ou UPA"
            placeholder="Unidade / UBS / UPA"
            className="h-9 px-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder text-xs focus:outline-none focus:border-brand-600"
          />
        </div>

        {/* Safety Alerts */}
        {alerts.length > 0 && (
          <div
            id="pad-safety-alerts"
            className="px-5 py-2.5 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-200 space-y-1 font-semibold"
          >
            {alerts.map((a, idx) => (
              <div key={idx}>• {a}</div>
            ))}
          </div>
        )}

        {/* Editable Structured Items + Final Text Preview */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Itens da Receita (Edite diretamente nos campos abaixo)
            </div>
            <div id="pad-items-chips" className="space-y-2.5">
              {activePad.length === 0 ? (
                <div className="p-5 rounded-2xl border border-dashed border-clinical-border dark:border-clinical-darkBorder text-center text-xs text-slate-500 dark:text-slate-400">
                  Sua receita está vazia. Clique em{' '}
                  <strong>&quot;+ Receita&quot;</strong> em qualquer medicação ou em{' '}
                  <strong>&quot;+ Item Livre&quot;</strong> acima.
                </div>
              ) : (
                activePad.map((item, idx) => {
                  const isTopical =
                    item.route &&
                    (item.route.includes('TÓPICO') ||
                      item.route.includes('VAGINAL') ||
                      item.route.includes('NASAL'));
                  const selectValue = isTopical ? 'USO TÓPICO / VAGINAL' : item.route;

                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-2xl bg-clinical-subtle/70 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-1 flex-wrap sm:flex-nowrap">
                          <span className="font-extrabold text-brand-700 dark:text-brand-400 tabular-nums">
                            #{idx + 1}
                          </span>
                          <select
                            aria-label={`Via do item ${idx + 1}`}
                            value={selectValue}
                            onChange={(e) =>
                              onUpdateField(item.id, 'route', e.target.value)
                            }
                            className="h-8 px-2 rounded-lg bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder font-bold text-[11px]"
                          >
                            <option value="USO ORAL">USO ORAL</option>
                            <option value="USO INTRAVENOSO">USO INTRAVENOSO</option>
                            <option value="USO INTRAMUSCULAR">USO INTRAMUSCULAR</option>
                            <option value="USO SUBCUTÂNEO">USO SUBCUTÂNEO</option>
                            <option value="USO INALATÓRIO">USO INALATÓRIO</option>
                            <option value="USO TÓPICO / VAGINAL">
                              USO TÓPICO / VAGINAL
                            </option>
                          </select>
                          <input
                            type="text"
                            aria-label={`Nome e quantidade do item ${idx + 1}`}
                            value={item.name}
                            onChange={(e) =>
                              onUpdateField(item.id, 'name', e.target.value)
                            }
                            placeholder="Medicação e quantidade"
                            className="flex-1 min-w-[160px] h-8 px-2.5 rounded-lg bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder font-extrabold text-slate-900 dark:text-white focus:outline-none focus:border-brand-600"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="text-rose-600 hover:text-rose-700 dark:text-rose-400 font-bold px-2.5 py-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 shrink-0"
                          title={`Remover ${item.name}`}
                          aria-label={`Remover ${item.name}`}
                        >
                          ✕
                        </button>
                      </div>
                      <input
                        type="text"
                        aria-label={`Posologia do item ${idx + 1}`}
                        value={item.posology}
                        onChange={(e) =>
                          onUpdateField(item.id, 'posology', e.target.value)
                        }
                        placeholder="Posologia e instruções de uso"
                        className="w-full h-8 px-2.5 rounded-lg bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder text-slate-700 dark:text-slate-200 focus:outline-none focus:border-brand-600"
                      />
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5 gap-2">
              <label
                htmlFor="pad-preview-textarea"
                className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400"
              >
                Texto Final Consolidado (Editável)
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  id="btn-toggle-orientations"
                  onClick={onToggleOrientations}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    includeOrientations
                      ? 'bg-brand-100 text-brand-700 dark:bg-brand-600/20 dark:text-brand-400'
                      : 'bg-clinical-subtle dark:bg-clinical-darkElevated text-slate-600 dark:text-slate-300'
                  }`}
                >
                  + Orientações
                </button>
                <button
                  type="button"
                  id="btn-toggle-uppercase"
                  onClick={onToggleUppercase}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    uppercase
                      ? 'bg-brand-600 text-white'
                      : 'bg-clinical-subtle dark:bg-clinical-darkElevated text-slate-600 dark:text-slate-300'
                  }`}
                >
                  CAIXA ALTA
                </button>
              </div>
            </div>
            <textarea
              id="pad-preview-textarea"
              rows={10}
              value={previewText}
              onChange={(e) => setPreviewText(e.target.value)}
              placeholder="Adicione medicações clicando em '+ Receita' nos cartões..."
              className="w-full p-3.5 rounded-2xl bg-clinical-subtle/60 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder font-mono text-xs text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-brand-600"
            />
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="px-5 py-3.5 border-t border-clinical-border dark:border-clinical-darkBorder flex items-center justify-between gap-2 bg-white dark:bg-clinical-darkSurface flex-wrap">
          <button
            type="button"
            onClick={() => onPrintSus(previewText.trim())}
            className="h-10 px-4 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 transition whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span>Imprimir receituário (folha inteira)</span>
          </button>
          <button
            type="button"
            onClick={() => onCopyRecipe(previewText.trim())}
            className="h-10 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold flex items-center gap-2 shadow-sm transition whitespace-nowrap"
          >
            <Copy className="w-4 h-4" />
            <span>Copiar Receita Completa</span>
          </button>
        </div>
      </div>
    </div>
  );
};
