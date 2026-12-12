import React from 'react';
import { ChevronRight, Copy, Plus } from 'lucide-react';
import type { Protocol } from '../types/clinical';
import { getSafetyBadges } from '../utils/clinicalLogic';

interface ProtocolCardProps {
  protocol: Protocol;
  onOpenProtocol: (protId: string) => void;
  onQuickAdd: (protId: string) => void;
  onQuickCopy: (protId: string) => void;
}

export const ProtocolCard: React.FC<ProtocolCardProps> = ({
  protocol,
  onOpenProtocol,
  onQuickAdd,
  onQuickCopy,
}) => {
  const coreItems = protocol.items.filter((i) => i.core);
  // Selo de segurança: avisa no card se algum item deve ser evitado na gestação.
  const badges = getSafetyBadges(
    protocol.items.map((i) => i.name).join(' '),
    null
  ).filter((b) => b.label === 'Evitar Gestação');
  const areaLabel =
    protocol.area === 'go' ? 'Ginecologia & Obstetrícia' : protocol.subarea;

  return (
    <article className="group rounded-2xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder hover:border-brand-600 dark:hover:border-brand-500 p-4 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3">
      <button
        type="button"
        onClick={() => onOpenProtocol(protocol.id)}
        className="text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-xl"
      >
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span
            className={`font-extrabold ${
              protocol.area === 'go'
                ? 'text-pink-700 dark:text-pink-300'
                : 'text-brand-700 dark:text-brand-400'
            }`}
          >
            {areaLabel}
          </span>
          <span className="font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            CID {protocol.cid}
          </span>
        </div>

        <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-400 transition-colors mt-1.5 leading-snug">
          {protocol.title}
        </h3>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
          {protocol.setting}
        </p>

        {protocol.reference && (
          <p className="mt-1 text-[10px] leading-snug text-slate-400 dark:text-slate-500">
            Ref.: {protocol.reference}
          </p>
        )}
        {badges.map((b) => (
          <p key={b.label} className="mt-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300">
            ⚠ {b.label} — conferir item a item
          </p>
        ))}
        <div className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {coreItems.slice(0, 3).map((item, idx) => (
            <React.Fragment key={`${item.name}-${idx}`}>
              {idx > 0 && (
                <span className="mx-1.5 text-slate-400" aria-hidden="true">
                  ·
                </span>
              )}
              <span className="font-semibold">
                {item.name.split('—')[0].trim()}
              </span>
            </React.Fragment>
          ))}
          {protocol.items.length > 3 && (
            <span className="ml-1.5 text-[11px] font-semibold text-slate-400 tabular-nums">
              (+{protocol.items.length - 3} opções)
            </span>
          )}
        </div>
      </button>

      <div className="pt-2.5 border-t border-slate-100 dark:border-clinical-darkBorder flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpenProtocol(protocol.id)}
          className="text-xs font-extrabold text-brand-700 dark:text-brand-400 hover:underline flex items-center gap-1 py-1"
        >
          <span>Ver conduta / editar</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onQuickAdd(protocol.id)}
            className="h-9 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold flex items-center gap-1 shadow-2xs transition whitespace-nowrap"
            title={`Adicionar 1ª linha de ${protocol.title} à Receita`}
            aria-label={`Adicionar ${protocol.title} à Receita`}
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Receita</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickCopy(protocol.id)}
            className="w-9 h-9 rounded-xl bg-clinical-subtle hover:bg-slate-200 dark:bg-clinical-darkElevated text-slate-700 dark:text-slate-200 flex items-center justify-center transition"
            title={`Copiar 1ª linha de ${protocol.title}`}
            aria-label={`Copiar ${protocol.title}`}
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
