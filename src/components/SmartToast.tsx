import React, { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import type { ToastData } from '../types/clinical';

interface SmartToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

export const SmartToast: React.FC<SmartToastProps> = ({ toast, onDismiss }) => {
  useEffect(() => {
    if (!toast) return;
    const timeoutMs = toast.copiedText ? 5000 : 3000;
    const timer = window.setTimeout(onDismiss, timeoutMs);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div
      id="toast-container"
      className="fixed bottom-20 right-4 sm:right-6 z-50 max-w-sm w-[calc(100%-2rem)] no-print pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-auto p-3.5 rounded-2xl bg-slate-900 dark:bg-clinical-darkElevated text-white shadow-2xl border border-slate-700 animate-reveal">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
            <div>
              <div className="text-xs font-extrabold">{toast.title}</div>
              <div className="text-[11px] text-slate-300">{toast.subtitle}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            className="text-slate-400 hover:text-white p-0.5"
            aria-label="Fechar notificação"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {toast.copiedText && (
          <div className="mt-2.5 p-2 rounded-xl bg-black/30 font-mono text-[10px] text-slate-200 max-h-24 overflow-y-auto whitespace-pre-wrap">
            {toast.copiedText}
          </div>
        )}

        {toast.techNote && (
          <div className="mt-2 pt-2 border-t border-white/10 text-[11px] text-amber-300 leading-snug">
            <span className="font-bold">Diluição / Nota:</span> {toast.techNote}
          </div>
        )}
      </div>
    </div>
  );
};
