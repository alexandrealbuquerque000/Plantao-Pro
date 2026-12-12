import React, { useEffect, useState } from 'react';
import { Copy, Plus, X } from 'lucide-react';
import type { Protocol, ProtocolItem } from '../types/clinical';

interface ProtocolModalProps {
  protocol: Protocol | null;
  onClose: () => void;
  onEdit: (protId: string) => void;
  onCopySelected: (protocol: Protocol, items: ProtocolItem[]) => void;
  onAddSelected: (protocol: Protocol, items: ProtocolItem[]) => void;
}

export const ProtocolModal: React.FC<ProtocolModalProps> = ({
  protocol,
  onClose,
  onEdit,
  onCopySelected,
  onAddSelected,
}) => {
  const [checkedIndices, setCheckedIndices] = useState<number[]>([]);

  useEffect(() => {
    if (protocol) {
      setCheckedIndices(
        protocol.items
          .map((item, idx) => (item.core ? idx : -1))
          .filter((idx) => idx !== -1)
      );
    }
  }, [protocol]);

  if (!protocol) return null;

  const toggleIndex = (idx: number) => {
    setCheckedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const selectAll = () => {
    setCheckedIndices(protocol.items.map((_, idx) => idx));
  };

  const selectedItems = protocol.items.filter((_, idx) =>
    checkedIndices.includes(idx)
  );

  return (
    <div
      id="protocol-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="protm-title"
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
                id="protm-area-badge"
                className="font-bold text-brand-700 dark:text-brand-400"
              >
                {protocol.area === 'go'
                  ? 'Ginecologia & Obstetrícia'
                  : protocol.subarea}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span
                id="protm-setting"
                className="font-semibold text-slate-600 dark:text-slate-300"
              >
                {protocol.setting}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span
                id="protm-cid"
                className="font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums"
              >
                CID {protocol.cid}
              </span>
            </div>
            <h2
              id="protm-title"
              className="text-lg font-extrabold text-slate-900 dark:text-white mt-1"
            >
              {protocol.title}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              id="protm-edit-btn"
              onClick={() => onEdit(protocol.id)}
              className="h-9 px-3 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-bold text-brand-700 dark:text-brand-400 hover:border-brand-600 transition whitespace-nowrap"
            >
              Editar Protocolo &amp; Conduta
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
              aria-label="Fechar protocolo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Prescrições do Protocolo (Marque para incluir na receita)
              </span>
              <button
                type="button"
                onClick={selectAll}
                className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
              >
                Marcar todos
              </button>
            </div>
            <div id="protm-items-list" className="space-y-2">
              {protocol.items.map((item, idx) => {
                const isChecked = checkedIndices.includes(idx);
                return (
                  <label
                    key={`${item.name}-${idx}`}
                    className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition ${
                      item.core
                        ? 'bg-brand-50/50 dark:bg-brand-950/20 border-brand-200 dark:border-brand-800/50'
                        : 'bg-white dark:bg-clinical-darkBg border-clinical-border dark:border-clinical-darkBorder'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleIndex(idx)}
                      className="protm-item-check mt-1 w-4 h-4 accent-teal-600 rounded"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {item.name}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          {item.role} · {item.route.replace('USO ', '')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                        {item.posology}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              Conduta Clínica &amp; Critérios
            </div>
            <div
              id="protm-conduct"
              className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed"
            >
              {protocol.conduct}
            </div>
            {protocol.reference && (
              <p className="text-[10px] leading-snug text-slate-400 dark:text-slate-500">
                Referência: {protocol.reference}
              </p>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-clinical-darkElevated/40 border border-clinical-border dark:border-clinical-darkBorder space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Orientações ao Paciente / Alta
            </div>
            <div
              id="protm-orientations"
              className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed"
            >
              {protocol.orientations}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-clinical-border dark:border-clinical-darkBorder bg-white dark:bg-clinical-darkSurface flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onCopySelected(protocol, selectedItems)}
            className="h-10 px-4 rounded-xl bg-clinical-subtle hover:bg-slate-200/70 dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 transition whitespace-nowrap"
          >
            <Copy className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            <span>Copiar Selecionados</span>
          </button>
          <button
            type="button"
            onClick={() => onAddSelected(protocol, selectedItems)}
            className="h-10 px-5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold flex items-center gap-2 shadow-sm transition whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Adicionar à Receita</span>
          </button>
        </div>
      </div>
    </div>
  );
};
