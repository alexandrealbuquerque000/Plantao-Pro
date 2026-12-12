import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Plus, X } from 'lucide-react';
import type { Medication, PrescriberState, Protocol } from '../types/clinical';
import {
  buildFormattedPrescriptionText,
  computeWeightDose,
  getMedicationBuilderOptions,
  getSafetyBadges,
} from '../utils/clinicalLogic';

interface PrescriberModalProps {
  medication: Medication | null;
  patientWeight: number;
  currentClCr: number | null;
  protocols: Protocol[];
  onClose: () => void;
  onOpenEditor: (medId: string) => void;
  onOpenProtocol: (protId: string) => void;
  onCopyText: (text: string, med: Medication) => void;
  onAddToPad: (route: string, text: string, med: Medication) => void;
  onWeightAppliedToast: (summary: string) => void;
}

export const PrescriberModal: React.FC<PrescriberModalProps> = ({
  medication,
  patientWeight,
  currentClCr,
  protocols,
  onClose,
  onOpenEditor,
  onOpenProtocol,
  onCopyText,
  onAddToPad,
  onWeightAppliedToast,
}) => {
  const [state, setState] = useState<PrescriberState>({
    scenarioIdx: 0,
    presentation: '',
    route: '',
    dose: '',
    frequency: '',
    duration: '',
    quantity: '',
    instruction: '',
    manualMode: false,
  });
  const [manualText, setManualText] = useState('');

  const opts = useMemo(
    () => (medication ? getMedicationBuilderOptions(medication) : null),
    [medication]
  );

  const selectScenario = (med: Medication, idx: number) => {
    const builderOpts = getMedicationBuilderOptions(med);
    const reg = (med.regimens || [])[idx];

    if (reg && reg.preset) {
      setState({
        scenarioIdx: idx,
        presentation: reg.preset.presentation || builderOpts.presentations[0] || '',
        route: reg.preset.route || builderOpts.routes[0] || '',
        dose: reg.preset.dose || builderOpts.doses[0] || '',
        frequency: reg.preset.frequency || builderOpts.frequencies[0] || '',
        duration: reg.preset.duration || builderOpts.durations[0] || '',
        quantity: reg.preset.quantity || builderOpts.quantities[0] || '',
        instruction: reg.preset.instruction || builderOpts.instructions[0] || '',
        manualMode: false,
      });
    } else {
      setState({
        scenarioIdx: idx,
        presentation: builderOpts.presentations[0] || med.presentation,
        route: builderOpts.routes[0] || med.route,
        dose: reg?.dose || builderOpts.doses[0] || '',
        frequency: builderOpts.frequencies[0] || '',
        duration: builderOpts.durations[0] || '',
        quantity: builderOpts.quantities[0] || '01 CAIXA',
        instruction: builderOpts.instructions[0] || med.dilution || '',
        manualMode: false,
      });
    }
  };

  useEffect(() => {
    if (medication) {
      selectScenario(medication, 0);
    }
  }, [medication]);

  if (!medication || !opts) return null;

  const badges = getSafetyBadges(
    `${medication.name} ${medication.dilution || ''}`,
    currentClCr
  );
  const activeRegimen = (medication.regimens || [])[state.scenarioIdx];
  const linkedProtocolId =
    activeRegimen?.protocolId || medication.regimens?.[0]?.protocolId;
  const hasLinkedProtocol = Boolean(
    linkedProtocolId && protocols.some((p) => p.id === linkedProtocolId)
  );

  const weightCalc = computeWeightDose(medication, patientWeight);
  const formattedPreview = buildFormattedPrescriptionText(medication.name, state);
  const finalText = state.manualMode ? manualText.trim() : formattedPreview;

  const updateField = (key: keyof Omit<PrescriberState, 'scenarioIdx' | 'manualMode'>, val: string) => {
    setState((prev) => ({ ...prev, [key]: val }));
  };

  const renderChipGroup = (
    label: string,
    items: string[],
    fieldKey: keyof Omit<PrescriberState, 'scenarioIdx' | 'manualMode'>,
    currentVal: string
  ) => {
    const uniqueItems = Array.from(new Set([...(items || []), currentVal].filter(Boolean)));
    return (
      <div>
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          {label}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {uniqueItems.map((val) => {
            const isSelected = currentVal === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => updateField(fieldKey, val)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all text-left ${
                  isSelected
                    ? 'bg-brand-600 text-white border-brand-600 shadow-2xs'
                    : 'bg-clinical-subtle/70 dark:bg-clinical-darkBg text-slate-700 dark:text-slate-300 border-clinical-border dark:border-clinical-darkBorder hover:border-brand-500'
                }`}
              >
                {val}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      id="prescriber-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pm-med-name"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder shadow-2xl overflow-hidden animate-reveal">
        {/* Header */}
        <div className="px-5 py-4 border-b border-clinical-border dark:border-clinical-darkBorder flex items-start justify-between gap-3 bg-clinical-subtle/50 dark:bg-clinical-darkBg/50">
          <div>
            <div className="flex items-center gap-2 flex-wrap text-xs">
              <span
                id="pm-class-badge"
                className="font-bold text-brand-700 dark:text-brand-400"
              >
                {medication.class || 'Medicação Clínica'}
              </span>
              {badges.length > 0 && (
                <span
                  id="pm-safety-badge"
                  className="font-bold text-amber-700 dark:text-amber-300"
                >
                  · {badges.map((b) => b.label).join(' · ')}
                </span>
              )}
            </div>
            <h2
              id="pm-med-name"
              className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1"
            >
              {medication.name}
            </h2>
            <p
              id="pm-med-sub"
              className="text-xs text-slate-500 dark:text-slate-400 mt-0.5"
            >
              {medication.route} · {medication.presentation}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              id="pm-btn-edit-base"
              onClick={() => onOpenEditor(medication.id)}
              className="h-9 px-3 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-bold text-brand-700 dark:text-brand-400 hover:border-brand-600 transition whitespace-nowrap"
            >
              Editar Medicação / Esquemas
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
              aria-label="Fechar prescritor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              1. Cenário Clínico / Indicação
            </div>
            <div
              id="pm-scenarios-list"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2"
            >
              {(medication.regimens || []).map((reg, idx) => {
                const active = state.scenarioIdx === idx;
                return (
                  <button
                    key={`${reg.condition}-${idx}`}
                    type="button"
                    id={`pm-scenario-btn-${idx}`}
                    onClick={() => selectScenario(medication, idx)}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      active
                        ? 'bg-brand-50 dark:bg-brand-950/40 border-brand-600 text-brand-900 dark:text-brand-200 shadow-2xs'
                        : 'bg-white dark:bg-clinical-darkBg border-clinical-border dark:border-clinical-darkBorder text-slate-700 dark:text-slate-300 hover:border-brand-500'
                    }`}
                  >
                    <div className="text-xs font-extrabold leading-snug">
                      {reg.condition}
                    </div>
                    <div className="text-[11px] opacity-80 line-clamp-1 mt-0.5">
                      {reg.dose}
                    </div>
                  </button>
                );
              })}
            </div>
            {medication.reference && (
              <p className="mt-2 text-[10px] leading-snug text-slate-400 dark:text-slate-500">
                Referência: {medication.reference}
              </p>
            )}
          </div>

          {weightCalc && (
            <div
              id="pm-weight-box"
              className="p-3.5 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                <span className="text-xs font-extrabold text-brand-800 dark:text-brand-300 tabular-nums">
                  Dose Calculada para <span id="pm-weight-kg">{patientWeight}</span> kg
                </span>
                <button
                  type="button"
                  id="pm-apply-weight-btn"
                  onClick={() => {
                    updateField('dose', weightCalc.summary);
                    onWeightAppliedToast(weightCalc.summary);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition whitespace-nowrap"
                >
                  Usar Dose Calculada
                </button>
              </div>
              <p
                id="pm-weight-detail"
                className="font-mono text-xs text-brand-900 dark:text-brand-200 leading-relaxed tabular-nums"
              >
                {weightCalc.detail}
              </p>
            </div>
          )}

          {renderChipGroup('2. Apresentação', opts.presentations, 'presentation', state.presentation)}
          {renderChipGroup('3. Via de Administração', opts.routes, 'route', state.route)}
          {renderChipGroup('4. Dose por Tomada', opts.doses, 'dose', state.dose)}
          {renderChipGroup('5. Intervalo', opts.frequencies, 'frequency', state.frequency)}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {renderChipGroup('6. Duração', opts.durations, 'duration', state.duration)}
            {renderChipGroup('7. Quantidade Total', opts.quantities, 'quantity', state.quantity)}
          </div>

          {renderChipGroup(
            '8. Preparo / Diluição / Orientação',
            opts.instructions,
            'instruction',
            state.instruction
          )}

          {/* Real-time Preview */}
          <div className="p-4 rounded-2xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                Prévia da Prescrição Montada
              </span>
              <button
                type="button"
                id="pm-toggle-manual"
                onClick={() => {
                  if (!state.manualMode) {
                    setManualText(formattedPreview);
                  }
                  setState((prev) => ({ ...prev, manualMode: !prev.manualMode }));
                }}
                className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-brand-600 underline"
              >
                {state.manualMode
                  ? 'Voltar à prévia automática'
                  : 'Editar texto livremente'}
              </button>
            </div>

            {state.manualMode ? (
              <textarea
                id="pm-manual-textarea"
                rows={4}
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-brand-600"
              />
            ) : (
              <div
                id="pm-preview-box"
                className="font-mono text-xs text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed"
              >
                {formattedPreview}
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-clinical-darkElevated/50 border border-clinical-border dark:border-clinical-darkBorder text-xs space-y-1">
            <div className="font-bold text-slate-700 dark:text-slate-200">
              Diluição &amp; Observações Técnicas
            </div>
            <p
              id="pm-dilution-info"
              className="text-slate-600 dark:text-slate-300 leading-relaxed"
            >
              {medication.dilution || 'Seguir protocolo institucional.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-clinical-border dark:border-clinical-darkBorder bg-white dark:bg-clinical-darkSurface flex flex-wrap items-center justify-between gap-2">
          {hasLinkedProtocol && linkedProtocolId ? (
            <button
              type="button"
              id="pm-link-protocol-btn"
              onClick={() => onOpenProtocol(linkedProtocolId)}
              className="h-10 px-3.5 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkElevated text-xs font-bold text-slate-700 dark:text-slate-200 transition whitespace-nowrap"
            >
              Ver Protocolo da Doença
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => onCopyText(finalText, medication)}
              className="h-10 px-4 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 transition whitespace-nowrap"
            >
              <Copy className="w-4 h-4 text-brand-600 dark:text-brand-400" />
              <span>Copiar Só Este</span>
            </button>
            <button
              type="button"
              onClick={() => onAddToPad(state.route || medication.route, finalText, medication)}
              className="h-10 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold flex items-center gap-2 shadow-sm transition whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Adicionar à Receita</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
