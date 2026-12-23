import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, X } from 'lucide-react';
import { copyTextToClipboard } from '../utils/clipboard';

interface CopyPreviewModalProps {
  /** Controla a exibição; ao abrir, o texto volta para `initialText`. */
  open: boolean;
  /** Título curto do que será copiado (ex.: nome da medicação/protocolo). */
  title: string;
  /** Texto gerado pelo site, editável antes de copiar. */
  initialText: string;
  onClose: () => void;
  /** Opcional: avisado com o texto final logo após copiar. */
  onCopied?: (text: string) => void;
  /** Linha de apoio opcional abaixo do título. */
  subtitle?: string;
  copyLabel?: string;
  cancelLabel?: string;
}

/**
 * Prévia editável antes de copiar: o médico confere/ajusta o texto
 * (dose, via, observação) e só então copia para colar no prontuário.
 * Editar aqui não altera a base clínica — é só o texto desta cópia.
 *
 * Atalhos: Ctrl/Cmd+Enter copia; Esc fecha só esta prévia (captura o
 * evento antes do fechamento global de modais do App).
 */
export const CopyPreviewModal: React.FC<CopyPreviewModalProps> = ({
  open,
  title,
  initialText,
  onClose,
  onCopied,
  subtitle,
  copyLabel = 'Copiar',
  cancelLabel = 'Cancelar',
}) => {
  const [text, setText] = useState(initialText);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const titleId = useId();

  // Cada abertura começa do texto gerado, sem resíduo da cópia anterior.
  useEffect(() => {
    if (!open) return;
    setText(initialText);
    setCopied(false);
    const focusTimer = window.setTimeout(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      textarea.focus();
      // Cursor no fim: pronto para acrescentar observação sem selecionar tudo.
      const end = textarea.value.length;
      textarea.setSelectionRange(end, end);
    }, 0);
    return () => window.clearTimeout(focusTimer);
  }, [open, initialText]);

  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    },
    []
  );

  const edited = text !== initialText;
  const canCopy = text.trim().length > 0;

  const handleCopy = () => {
    if (!canCopy || copied) return;
    copyTextToClipboard(text);
    onCopied?.(text);
    setCopied(true);
    // Feedback breve e fecha: no plantão, copiar tem de ser um gesto só.
    closeTimerRef.current = window.setTimeout(onClose, 700);
  };

  // Esc/Ctrl+Enter em fase de captura para não fechar o modal de baixo
  // junto (o App escuta Esc no window para os demais modais).
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      } else if (
        event.key === 'Enter' &&
        (event.ctrlKey || event.metaKey)
      ) {
        event.preventDefault();
        event.stopPropagation();
        handleCopy();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
    // handleCopy lê text/copied atuais; reassina quando eles mudam.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, text, copied, onClose]);

  if (!open) return null;

  const lineCount = text === '' ? 0 : text.split('\n').length;

  // Mantém o Tab dentro da prévia enquanto ela está aberta.
  const handleTabTrap = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;
    const focusables = event.currentTarget.querySelectorAll<HTMLElement>(
      'button:not([disabled]), textarea:not([disabled])'
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs no-print"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={handleTabTrap}
    >
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder shadow-2xl overflow-hidden animate-reveal">
        {/* Cabeçalho */}
        <div className="px-5 py-4 border-b border-clinical-border dark:border-clinical-darkBorder flex items-start justify-between gap-3 bg-clinical-subtle/50 dark:bg-clinical-darkBg/50">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-base font-extrabold text-slate-900 dark:text-white leading-snug truncate"
            >
              {title}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {subtitle ??
                'Confira e ajuste o texto antes de copiar para o prontuário.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 shrink-0 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
            aria-label="Fechar prévia"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Texto editável */}
        <div className="flex-1 overflow-y-auto p-5">
          <label
            htmlFor={`${titleId}-texto`}
            className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2"
          >
            Texto que será copiado
          </label>
          <textarea
            id={`${titleId}-texto`}
            ref={textareaRef}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setCopied(false);
            }}
            rows={Math.min(Math.max(lineCount + 2, 6), 16)}
            spellCheck={false}
            className="w-full min-h-40 max-h-[52vh] resize-y rounded-2xl bg-clinical-subtle/70 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder px-3.5 py-3 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-100 focus:outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-600/10 transition"
            aria-describedby={`${titleId}-meta`}
          />
          <div
            id={`${titleId}-meta`}
            className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400"
          >
            <span className="tabular-nums">
              {lineCount} {lineCount === 1 ? 'linha' : 'linhas'} ·{' '}
              {text.length} caracteres
              {edited && (
                <span className="font-bold text-brand-700 dark:text-brand-400">
                  {' '}
                  · editado
                </span>
              )}
            </span>
            {edited && (
              <button
                type="button"
                onClick={() => {
                  setText(initialText);
                  setCopied(false);
                  textareaRef.current?.focus();
                }}
                className="inline-flex items-center gap-1 font-bold text-slate-500 hover:text-brand-700 dark:text-slate-400 dark:hover:text-brand-400 transition"
              >
                <RotateCcw className="w-3 h-3" />
                Restaurar original
              </button>
            )}
          </div>
        </div>

        {/* Ações */}
        <div className="px-5 py-4 border-t border-clinical-border dark:border-clinical-darkBorder flex items-center justify-end gap-2 bg-clinical-subtle/50 dark:bg-clinical-darkBg/50">
          <span className="mr-auto hidden sm:block text-[11px] text-slate-400 dark:text-slate-500">
            Ctrl+Enter copia · Esc fecha
          </span>
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:bg-clinical-subtle dark:hover:bg-clinical-darkBg transition whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!canCopy}
            className={`h-10 px-4 rounded-xl text-white text-xs font-extrabold flex items-center gap-1.5 shadow-2xs transition whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
              copied
                ? 'bg-emerald-600'
                : 'bg-brand-600 hover:bg-brand-700'
            }`}
          >
            {copied ? (
              <Check className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copied ? 'Copiado' : copyLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
