import React, { useMemo, useState } from 'react';
import { Check, ClipboardCopy, RotateCcw, Search } from 'lucide-react';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  SCORE_DEFINITIONS,
  buildScoreCopyText,
  defaultScoreValues,
  fmtPt,
  searchScores,
  type ScoreDefinition,
  type ScoreField,
  type ScoreValues,
} from '../utils/scores';

// ============================================================================
// Escores clínicos — lista com busca + formulário por componentes, resultado
// em tempo real, interpretação, texto copiável e fonte original de cada um.
// As definições e os cálculos vivem em src/utils/scores.ts.
// ============================================================================

const inputCls =
  'w-full rounded-xl border border-clinical-border dark:border-clinical-darkBorder bg-white dark:bg-clinical-darkBg px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30';

const ScoreFieldInput: React.FC<{
  field: ScoreField;
  value: number | boolean;
  onChange: (value: number | boolean) => void;
}> = ({ field, value, onChange }) => {
  if (field.kind === 'check') {
    const checked = value === true;
    const pts = field.points ?? 1;
    return (
      <button
        type="button"
        aria-pressed={checked}
        onClick={() => onChange(!checked)}
        className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[13px] font-semibold transition ${
          checked
            ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400'
            : 'border-clinical-border bg-white text-slate-600 hover:border-brand-400 dark:border-clinical-darkBorder dark:bg-clinical-darkBg dark:text-slate-300'
        }`}
      >
        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
            checked
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-slate-300 dark:border-slate-600'
          }`}
        >
          {checked && <Check className="h-3.5 w-3.5" />}
        </span>
        <span className="flex-1">{field.label}</span>
        <span className="shrink-0 text-[11px] font-extrabold">
          {pts > 0 ? '+' : ''}
          {fmtPt(pts, pts % 1 ? 1 : 0)}
        </span>
      </button>
    );
  }

  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        {field.label}
      </span>
      {field.kind === 'select' ? (
        <select
          className={inputCls}
          value={typeof value === 'number' ? value : 0}
          onChange={(e) => onChange(Number(e.target.value))}
        >
          {field.options?.map((opt) => (
            <option key={`${opt.value}-${opt.label}`} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <span className="relative block">
          <input
            type="number"
            inputMode="decimal"
            className={`${inputCls} ${field.unit ? 'pr-16' : ''}`}
            value={typeof value === 'number' && Number.isFinite(value) ? value : ''}
            step={field.step ?? 1}
            min={field.min}
            max={field.max}
            onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
          />
          {field.unit && (
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
              {field.unit}
            </span>
          )}
        </span>
      )}
      {field.hint && (
        <span className="mt-1 block text-[11px] text-slate-400">{field.hint}</span>
      )}
    </label>
  );
};

const ScoreCard: React.FC<{ def: ScoreDefinition }> = ({ def }) => {
  const [values, setValues] = useState<ScoreValues>(() => defaultScoreValues(def));
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => def.compute(values), [def, values]);

  const copy = () => {
    copyTextToClipboard(buildScoreCopyText(def, values, result));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section className="rounded-3xl border border-clinical-border bg-white p-5 shadow-sm dark:border-clinical-darkBorder dark:bg-clinical-darkSurface">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            {def.category}
          </p>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{def.name}</h2>
          <p className="mt-0.5 max-w-xl text-[13px] text-slate-500 dark:text-slate-400">
            {def.description}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setValues(defaultScoreValues(def))}
          className="flex items-center gap-1.5 rounded-xl border border-clinical-border px-3 py-1.5 text-xs font-bold text-slate-500 transition hover:border-brand-400 hover:text-brand-700 dark:border-clinical-darkBorder dark:text-slate-400 dark:hover:text-brand-400"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Limpar
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {def.fields.map((field) => (
          <div
            key={field.id}
            className={field.kind === 'check' ? '' : 'sm:col-span-1'}
          >
            <ScoreFieldInput
              field={field}
              value={values[field.id] ?? false}
              onChange={(v) => setValues((prev) => ({ ...prev, [field.id]: v }))}
            />
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-clinical-subtle/70 p-4 dark:bg-clinical-darkBg">
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-extrabold leading-none text-slate-900 dark:text-white">
            {result.scoreLabel}
          </p>
          <p className="mt-1.5 text-[13px] font-bold text-brand-700 dark:text-brand-400">
            {result.interpretation}
          </p>
          {result.detail && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{result.detail}</p>
          )}
        </div>
        <button
          type="button"
          onClick={copy}
          className="flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-[13px] font-extrabold text-white transition hover:bg-brand-700"
        >
          {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
          {copied ? 'Copiado' : 'Copiar resultado'}
        </button>
      </div>

      <p className="mt-3 text-[11px] text-slate-400">Fonte: {def.source}</p>
    </section>
  );
};

export const ScoresView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(SCORE_DEFINITIONS[0].id);
  const results = useMemo(() => searchScores(query), [query]);
  const selected =
    SCORE_DEFINITIONS.find((d) => d.id === selectedId) ?? SCORE_DEFINITIONS[0];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <header>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Escores clínicos
        </h1>
        <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
          {SCORE_DEFINITIONS.length} escores com componentes, interpretação e fonte original.
          Resultado em tempo real, pronto para copiar ao prontuário.
        </p>
      </header>

      <div className="relative mt-4 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar escore (ex.: Wells, fragilidade, MELD)…"
          aria-label="Buscar escore"
          className={`${inputCls} pl-9`}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {results.map((def) => (
          <button
            key={def.id}
            type="button"
            onClick={() => setSelectedId(def.id)}
            className={`rounded-xl px-3 py-1.5 text-xs transition ${
              def.id === selected.id
                ? 'bg-brand-600 font-extrabold text-white'
                : 'bg-clinical-subtle font-bold text-slate-600 hover:bg-brand-50 hover:text-brand-700 dark:bg-clinical-darkElevated dark:text-slate-300 dark:hover:text-brand-400'
            }`}
          >
            {def.name.split(' — ')[0]}
          </button>
        ))}
        {results.length === 0 && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Nenhum escore encontrado para “{query}”.
          </p>
        )}
      </div>

      <div className="mt-5">
        {/* key remonta o formulário ao trocar de escore, zerando os valores */}
        <ScoreCard key={selected.id} def={selected} />
      </div>
    </div>
  );
};
