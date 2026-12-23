import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Check,
  ClipboardCopy,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  Save,
  Syringe,
  Trash2,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import { copyTextToClipboard } from '../utils/clipboard';

// ============================================================================
// Temporizador de PCR (RCP) — cronômetro total + ciclo de 2 minutos, alertas
// visuais/sonoros, registro cronológico de ritmos, choques, drogas e vias
// aéreas, relatório em CAIXA ALTA para o prontuário e atendimentos salvos
// em localStorage. Referência: AHA Guidelines for CPR and ECC (ACLS).
// ============================================================================

type PcrStatus = 'idle' | 'running' | 'paused' | 'finished';

interface PcrEvent {
  id: string;
  /** Segundos desde o início da RCP. */
  elapsedSec: number;
  /** Horário de relógio (HH:MM:SS) do registro. */
  clock: string;
  category: 'ritmo' | 'choque' | 'droga' | 'intervencao' | 'sistema';
  label: string;
}

interface SavedAttendance {
  id: string;
  savedAt: string;
  title: string;
  totalSec: number;
  outcome: string;
  report: string;
  events: PcrEvent[];
}

const SAVED_KEY = 'plantao-pro:pcr-atendimentos';
const CURRENT_KEY = 'plantao-pro:pcr-atual';
const CYCLE_SEC = 120;

const CAUSAS_REVERSIVEIS = [
  'Hipovolemia',
  'Hipóxia',
  'Hipo/hipercalemia e distúrbios metabólicos',
  'Hipotermia',
  'Tensão no tórax (pneumotórax hipertensivo)',
  'Tamponamento cardíaco',
  'Toxinas',
  'Trombose (coronária ou pulmonar)',
];

function formatDuration(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const seg = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(seg).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function clockNow(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour12: false });
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Monta o relatório do atendimento em CAIXA ALTA, pronto para o prontuário. */
export function buildPcrReport(input: {
  title: string;
  totalSec: number;
  outcome: string;
  events: PcrEvent[];
}): string {
  const choques = input.events.filter((e) => e.category === 'choque');
  const adrenalinas = input.events.filter((e) => e.label.startsWith('Adrenalina'));
  const amiodaronas = input.events.filter((e) => e.label.startsWith('Amiodarona'));
  const ritmos = input.events.filter((e) => e.category === 'ritmo');
  const intervencoes = input.events.filter((e) => e.category === 'intervencao');
  const inicio = input.events[0]?.clock ?? '—';
  const linhas = [
    `REGISTRO DE PARADA CARDIORRESPIRATÓRIA${input.title ? ` — ${input.title}` : ''}`,
    `INÍCIO DA RCP: ${inicio} | DURAÇÃO TOTAL: ${formatDuration(input.totalSec)} | DESFECHO: ${input.outcome || 'EM ANDAMENTO'}`,
    `RITMOS REGISTRADOS: ${ritmos.length ? ritmos.map((e) => `${e.label} (${formatDuration(e.elapsedSec)})`).join('; ') : 'NENHUM'}`,
    `CHOQUES: ${choques.length}${choques.length ? ` (${choques.map((e) => e.label).join('; ')})` : ''}`,
    `ADRENALINA 1 MG IV/IO: ${adrenalinas.length} DOSE(S)${adrenalinas.length ? ` AOS ${adrenalinas.map((e) => formatDuration(e.elapsedSec)).join(', ')}` : ''}`,
    `AMIODARONA: ${amiodaronas.length ? amiodaronas.map((e) => `${e.label} (${formatDuration(e.elapsedSec)})`).join('; ') : 'NÃO ADMINISTRADA'}`,
    `VIAS AÉREAS/INTERVENÇÕES: ${intervencoes.length ? intervencoes.map((e) => `${e.label} (${formatDuration(e.elapsedSec)})`).join('; ') : 'NENHUMA REGISTRADA'}`,
    'LINHA DO TEMPO:',
    ...input.events.map(
      (e) => `[${formatDuration(e.elapsedSec)}] ${e.clock} — ${e.label}`
    ),
  ];
  return linhas.join('\n').toUpperCase();
}

interface CurrentSnapshot {
  title: string;
  outcome: string;
  accumulatedSec: number;
  cycleOffsetSec: number;
  events: PcrEvent[];
  causas: string[];
}

export const PcrTimerView: React.FC = () => {
  const snapshotInicial = useMemo(
    () =>
      typeof window === 'undefined'
        ? null
        : loadJson<CurrentSnapshot | null>(CURRENT_KEY, null),
    []
  );

  const [status, setStatus] = useState<PcrStatus>(
    snapshotInicial?.events?.length ? 'paused' : 'idle'
  );
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [accumulatedSec, setAccumulatedSec] = useState(snapshotInicial?.accumulatedSec ?? 0);
  const [cycleOffsetSec, setCycleOffsetSec] = useState(snapshotInicial?.cycleOffsetSec ?? 0);
  const [now, setNow] = useState(() => Date.now());
  const [events, setEvents] = useState<PcrEvent[]>(snapshotInicial?.events ?? []);
  const [title, setTitle] = useState(snapshotInicial?.title ?? '');
  const [outcome, setOutcome] = useState(snapshotInicial?.outcome ?? '');
  const [muted, setMuted] = useState(false);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [energiaChoque, setEnergiaChoque] = useState(200);
  const [outraDroga, setOutraDroga] = useState('');
  const [causas, setCausas] = useState<string[]>(snapshotInicial?.causas ?? []);
  const [saved, setSaved] = useState<SavedAttendance[]>(() =>
    typeof window === 'undefined' ? [] : loadJson<SavedAttendance[]>(SAVED_KEY, [])
  );
  const [copied, setCopied] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastCycleIndexRef = useRef(0);
  const adrenalineAlertedRef = useRef<number | null>(null);
  const alertTimeoutRef = useRef<number | null>(null);

  const elapsedSec =
    accumulatedSec + (status === 'running' && startedAt ? (now - startedAt) / 1000 : 0);
  const cycleElapsed = Math.max(0, elapsedSec - cycleOffsetSec);
  const cycleRemaining = Math.max(0, CYCLE_SEC - (cycleElapsed % CYCLE_SEC));
  const cycleNumber = Math.floor(cycleElapsed / CYCLE_SEC) + 1;

  const lastAdrenaline = useMemo(() => {
    const doses = events.filter((e) => e.label.startsWith('Adrenalina'));
    return doses.length ? doses[doses.length - 1].elapsedSec : null;
  }, [events]);
  const sinceAdrenaline = lastAdrenaline === null ? null : elapsedSec - lastAdrenaline;
  const shockCount = events.filter((e) => e.category === 'choque').length;
  const adrenalineCount = events.filter((e) => e.label.startsWith('Adrenalina')).length;

  // --- Som (WebAudio) -------------------------------------------------------
  const beep = useCallback(
    (vezes = 1, frequencia = 880) => {
      if (muted || typeof window === 'undefined') return;
      try {
        if (!audioCtxRef.current) {
          const Ctx =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext })
              .webkitAudioContext;
          if (!Ctx) return;
          audioCtxRef.current = new Ctx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') void ctx.resume();
        for (let i = 0; i < vezes; i++) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t0 = ctx.currentTime + i * 0.28;
          osc.type = 'sine';
          osc.frequency.value = frequencia;
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.exponentialRampToValueAtTime(0.25, t0 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
          osc.connect(gain).connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.25);
        }
      } catch {
        // Sem áudio disponível: o alerta visual continua funcionando.
      }
    },
    [muted]
  );

  const flashAlert = useCallback((msg: string) => {
    setAlertMsg(msg);
    if (alertTimeoutRef.current) window.clearTimeout(alertTimeoutRef.current);
    alertTimeoutRef.current = window.setTimeout(() => setAlertMsg(null), 6000);
  }, []);

  // --- Relógio --------------------------------------------------------------
  useEffect(() => {
    if (status !== 'running') return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [status]);

  const logEvent = useCallback(
    (category: PcrEvent['category'], label: string, atSec?: number) => {
      const evento: PcrEvent = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        elapsedSec: Math.floor(atSec ?? elapsedSec),
        clock: clockNow(),
        category,
        label,
      };
      setEvents((prev) => [...prev, evento]);
      return evento;
    },
    [elapsedSec]
  );

  // Alerta de fim de ciclo (2 min): som + faixa visual + registro automático.
  useEffect(() => {
    if (status !== 'running') return;
    const idx = Math.floor(cycleElapsed / CYCLE_SEC);
    if (idx > lastCycleIndexRef.current) {
      lastCycleIndexRef.current = idx;
      beep(3, 880);
      flashAlert('Fim do ciclo de 2 minutos — checar ritmo e pulso (pausa < 10 s).');
      logEvent('sistema', `Fim do ciclo ${idx} de 2 min — checar ritmo/pulso`);
    }
  }, [cycleElapsed, status, beep, flashAlert, logEvent]);

  // Alerta da janela de adrenalina (3–5 min desde a última dose).
  useEffect(() => {
    if (status !== 'running' || lastAdrenaline === null) return;
    if (
      elapsedSec - lastAdrenaline >= 180 &&
      adrenalineAlertedRef.current !== lastAdrenaline
    ) {
      adrenalineAlertedRef.current = lastAdrenaline;
      beep(2, 660);
      flashAlert('Janela de adrenalina aberta (3–5 min desde a última dose).');
    }
  }, [elapsedSec, lastAdrenaline, status, beep, flashAlert]);

  // Autosave do atendimento em andamento (sobrevive a recarregar a página).
  useEffect(() => {
    try {
      const snapshot: CurrentSnapshot = {
        title,
        outcome,
        accumulatedSec: Math.floor(elapsedSec),
        cycleOffsetSec,
        events,
        causas,
      };
      window.localStorage.setItem(CURRENT_KEY, JSON.stringify(snapshot));
    } catch {
      // localStorage indisponível: segue sem autosave.
    }
    // elapsedSec muda a cada tick; salvar só quando algo estrutural muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, outcome, events, causas, cycleOffsetSec, status]);

  // --- Ações principais -----------------------------------------------------
  const iniciar = () => {
    setStartedAt(Date.now());
    setNow(Date.now());
    setStatus('running');
    beep(1, 520); // também desbloqueia o AudioContext no gesto do usuário
    if (events.length === 0) logEvent('sistema', 'Início da RCP', 0);
  };

  const pausar = () => {
    setAccumulatedSec(elapsedSec);
    setStartedAt(null);
    setStatus('paused');
  };

  const registrarRitmo = (ritmo: string) => {
    logEvent('ritmo', ritmo);
    if (ritmo === 'RCE — retorno da circulação espontânea') {
      setAccumulatedSec(elapsedSec);
      setStartedAt(null);
      setStatus('finished');
      setOutcome('RCE');
      beep(2, 1046);
      flashAlert('RCE registrado — iniciar cuidados pós-PCR.');
    }
  };

  const novoCiclo = () => {
    setCycleOffsetSec(elapsedSec);
    lastCycleIndexRef.current = 0;
    logEvent('sistema', 'Ritmo/pulso checados — novo ciclo de 2 min');
  };

  const relatorio = useMemo(
    () => buildPcrReport({ title, totalSec: elapsedSec, outcome, events }),
    [title, elapsedSec, outcome, events]
  );

  const salvarAtendimento = () => {
    if (events.length === 0) return;
    const registro: SavedAttendance = {
      id: `${Date.now()}`,
      savedAt: new Date().toLocaleString('pt-BR'),
      title: title || `PCR ${new Date().toLocaleDateString('pt-BR')}`,
      totalSec: Math.floor(elapsedSec),
      outcome: outcome || 'Sem desfecho registrado',
      report: relatorio,
      events,
    };
    const lista = [registro, ...saved];
    setSaved(lista);
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(lista));
    } catch {
      // Mantém em memória se o armazenamento estiver cheio/indisponível.
    }
    flashAlert('Atendimento salvo neste navegador.');
  };

  const novoAtendimento = () => {
    if (events.length > 0 && !window.confirm('Limpar o atendimento atual e começar outro?')) {
      return;
    }
    setStatus('idle');
    setStartedAt(null);
    setAccumulatedSec(0);
    setCycleOffsetSec(0);
    setEvents([]);
    setTitle('');
    setOutcome('');
    setCausas([]);
    lastCycleIndexRef.current = 0;
    adrenalineAlertedRef.current = null;
    try {
      window.localStorage.removeItem(CURRENT_KEY);
    } catch {
      // ignore
    }
  };

  const excluirSalvo = (id: string) => {
    const lista = saved.filter((s) => s.id !== id);
    setSaved(lista);
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(lista));
    } catch {
      // ignore
    }
  };

  const copiarRelatorio = (texto: string) => {
    copyTextToClipboard(texto);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const alternarCausa = (causa: string) => {
    setCausas((prev) => {
      const marcada = prev.includes(causa);
      if (!marcada) logEvent('intervencao', `Causa reversível avaliada: ${causa}`);
      return marcada ? prev.filter((c) => c !== causa) : [...prev, causa];
    });
  };

  const cycleUrgent = status === 'running' && cycleRemaining <= 10;
  const adrenalineState =
    sinceAdrenaline === null
      ? 'sem-dose'
      : sinceAdrenaline < 180
        ? 'aguardando'
        : sinceAdrenaline <= 300
          ? 'janela'
          : 'atrasada';

  const botaoBase =
    'rounded-2xl px-3 py-3 text-[13px] font-extrabold transition disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
            <HeartPulse className="h-5 w-5 text-red-500" /> Temporizador de PCR
          </h1>
          <p className="mt-1 max-w-2xl text-[13px] text-slate-500 dark:text-slate-400">
            Ciclos de 2 minutos, adrenalina a cada 3–5 minutos e registro cronológico completo.
            Fonte: American Heart Association — Guidelines for CPR and Emergency Cardiovascular
            Care (ACLS), atualização vigente.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={muted}
            className="flex items-center gap-1.5 rounded-xl border border-clinical-border px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-brand-400 dark:border-clinical-darkBorder dark:text-slate-300"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {muted ? 'Som desligado' : 'Som ligado'}
          </button>
          <button
            type="button"
            onClick={() => beep(2, 880)}
            className="rounded-xl border border-clinical-border px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-brand-400 dark:border-clinical-darkBorder dark:text-slate-300"
          >
            Testar som
          </button>
        </div>
      </header>

      {alertMsg && (
        <div
          role="alert"
          className="mt-4 animate-pulse rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-extrabold text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300"
        >
          {alertMsg}
        </div>
      )}

      {/* Cronômetros */}
      <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-clinical-border bg-white p-5 text-center shadow-sm dark:border-clinical-darkBorder dark:bg-clinical-darkSurface">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tempo total de RCP
          </p>
          <p className="mt-1 font-mono text-6xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {formatDuration(elapsedSec)}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-clinical-subtle px-3 py-1 dark:bg-clinical-darkElevated">
              <Zap className="mr-1 inline h-3.5 w-3.5 text-amber-500" />
              {shockCount} choque(s)
            </span>
            <span className="rounded-full bg-clinical-subtle px-3 py-1 dark:bg-clinical-darkElevated">
              <Syringe className="mr-1 inline h-3.5 w-3.5 text-brand-600" />
              {adrenalineCount} adrenalina(s)
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                adrenalineState === 'janela'
                  ? 'animate-pulse bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                  : adrenalineState === 'atrasada'
                    ? 'animate-pulse bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
                    : 'bg-clinical-subtle dark:bg-clinical-darkElevated'
              }`}
            >
              {sinceAdrenaline === null
                ? 'Adrenalina: nenhuma dose ainda'
                : `Última adrenalina há ${formatDuration(sinceAdrenaline)}${
                    adrenalineState === 'janela'
                      ? ' — janela 3–5 min'
                      : adrenalineState === 'atrasada'
                        ? ' — acima de 5 min'
                        : ''
                  }`}
            </span>
          </div>
        </div>

        <div
          className={`rounded-3xl border p-5 text-center shadow-sm transition ${
            cycleUrgent
              ? 'animate-pulse border-red-400 bg-red-50 dark:border-red-500/60 dark:bg-red-500/10'
              : 'border-clinical-border bg-white dark:border-clinical-darkBorder dark:bg-clinical-darkSurface'
          }`}
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Ciclo {cycleNumber} — restam para checar ritmo/pulso
          </p>
          <p
            className={`mt-1 font-mono text-6xl font-extrabold tabular-nums ${
              cycleUrgent ? 'text-red-600 dark:text-red-400' : 'text-brand-700 dark:text-brand-400'
            }`}
          >
            {formatDuration(cycleRemaining)}
          </p>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-clinical-subtle dark:bg-clinical-darkElevated">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${
                cycleUrgent ? 'bg-red-500' : 'bg-brand-500'
              }`}
              style={{ width: `${Math.min(100, (cycleElapsed % CYCLE_SEC) / CYCLE_SEC * 100)}%` }}
            />
          </div>
          <button
            type="button"
            onClick={novoCiclo}
            disabled={status === 'idle'}
            className="mt-3 rounded-xl border border-brand-600 px-4 py-2 text-xs font-extrabold text-brand-700 transition hover:bg-brand-50 disabled:opacity-40 dark:text-brand-400 dark:hover:bg-brand-500/10"
          >
            Chequei ritmo/pulso — reiniciar ciclo
          </button>
        </div>
      </section>

      {/* Controles principais */}
      <section className="mt-4 flex flex-wrap items-center gap-2.5">
        {status !== 'running' ? (
          <button
            type="button"
            onClick={iniciar}
            className={`${botaoBase} flex items-center gap-2 bg-red-600 px-6 text-white hover:bg-red-700`}
          >
            <Play className="h-4 w-4" />
            {status === 'idle' ? 'Iniciar RCP' : status === 'finished' ? 'Retomar RCP' : 'Retomar'}
          </button>
        ) : (
          <button
            type="button"
            onClick={pausar}
            className={`${botaoBase} flex items-center gap-2 bg-slate-800 px-6 text-white hover:bg-slate-900 dark:bg-slate-700`}
          >
            <Pause className="h-4 w-4" /> Pausar
          </button>
        )}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Identificação curta (ex.: leito 4 — iniciais)"
          aria-label="Identificação curta do atendimento"
          className="min-w-52 flex-1 rounded-2xl border border-clinical-border bg-white px-3 py-3 text-[13px] font-semibold text-slate-900 outline-none focus:border-brand-500 dark:border-clinical-darkBorder dark:bg-clinical-darkBg dark:text-white"
        />
        <select
          value={outcome}
          onChange={(e) => setOutcome(e.target.value)}
          aria-label="Desfecho"
          className="rounded-2xl border border-clinical-border bg-white px-3 py-3 text-[13px] font-bold text-slate-700 outline-none focus:border-brand-500 dark:border-clinical-darkBorder dark:bg-clinical-darkBg dark:text-slate-200"
        >
          <option value="">Desfecho…</option>
          <option value="RCE">RCE</option>
          <option value="Óbito">Óbito</option>
          <option value="Transferência">Transferência</option>
          <option value="RCP suspensa">RCP suspensa</option>
        </select>
        <button
          type="button"
          onClick={salvarAtendimento}
          disabled={events.length === 0}
          className={`${botaoBase} flex items-center gap-2 bg-brand-600 text-white hover:bg-brand-700`}
        >
          <Save className="h-4 w-4" /> Salvar atendimento
        </button>
        <button
          type="button"
          onClick={novoAtendimento}
          className={`${botaoBase} flex items-center gap-2 border border-clinical-border text-slate-600 hover:border-red-400 hover:text-red-600 dark:border-clinical-darkBorder dark:text-slate-300`}
        >
          <RotateCcw className="h-4 w-4" /> Limpar / novo
        </button>
      </section>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          {/* Ritmos */}
          <section className="rounded-3xl border border-clinical-border bg-white p-5 shadow-sm dark:border-clinical-darkBorder dark:bg-clinical-darkSurface">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              <Activity className="h-4 w-4 text-brand-600" /> Ritmo
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => registrarRitmo('FV / TV sem pulso')}
                className={`${botaoBase} bg-red-600 text-white hover:bg-red-700`}
              >
                FV / TV sem pulso
              </button>
              <button
                type="button"
                onClick={() => registrarRitmo('AESP')}
                className={`${botaoBase} bg-amber-500 text-white hover:bg-amber-600`}
              >
                AESP
              </button>
              <button
                type="button"
                onClick={() => registrarRitmo('Assistolia')}
                className={`${botaoBase} bg-slate-700 text-white hover:bg-slate-800`}
              >
                Assistolia
              </button>
              <button
                type="button"
                onClick={() => registrarRitmo('RCE — retorno da circulação espontânea')}
                className={`${botaoBase} bg-emerald-600 text-white hover:bg-emerald-700`}
              >
                RCE
              </button>
            </div>

            <h2 className="mt-5 flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              <Zap className="h-4 w-4 text-amber-500" /> Choque (desfibrilação)
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {[120, 150, 200].map((j) => (
                <button
                  key={j}
                  type="button"
                  aria-pressed={energiaChoque === j}
                  onClick={() => setEnergiaChoque(j)}
                  className={`rounded-xl px-3 py-2 text-xs font-extrabold transition ${
                    energiaChoque === j
                      ? 'bg-amber-500 text-white'
                      : 'bg-clinical-subtle text-slate-600 dark:bg-clinical-darkElevated dark:text-slate-300'
                  }`}
                >
                  {j} J
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  logEvent('choque', `Choque ${shockCount + 1} — ${energiaChoque} J bifásico`)
                }
                className={`${botaoBase} flex-1 bg-amber-500 text-white hover:bg-amber-600`}
              >
                Registrar choque {shockCount + 1} ({energiaChoque} J)
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              Bifásico: 120–200 J conforme o fabricante; choques seguintes iguais ou crescentes.
            </p>
          </section>

          {/* Drogas */}
          <section className="rounded-3xl border border-clinical-border bg-white p-5 shadow-sm dark:border-clinical-darkBorder dark:bg-clinical-darkSurface">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              <Syringe className="h-4 w-4 text-brand-600" /> Drogas
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => logEvent('droga', 'Adrenalina 1 mg IV/IO')}
                className={`${botaoBase} ${
                  adrenalineState === 'janela' || adrenalineState === 'atrasada'
                    ? 'animate-pulse bg-red-600 text-white hover:bg-red-700'
                    : 'bg-brand-600 text-white hover:bg-brand-700'
                }`}
              >
                Adrenalina 1 mg
              </button>
              <button
                type="button"
                onClick={() => logEvent('droga', 'Amiodarona 300 mg IV/IO')}
                className={`${botaoBase} border border-brand-600 text-brand-700 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10`}
              >
                Amiodarona 300 mg
              </button>
              <button
                type="button"
                onClick={() => logEvent('droga', 'Amiodarona 150 mg IV/IO')}
                className={`${botaoBase} border border-brand-600 text-brand-700 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10`}
              >
                Amiodarona 150 mg
              </button>
            </div>
            <div className="mt-2.5 flex gap-2.5">
              <input
                type="text"
                value={outraDroga}
                onChange={(e) => setOutraDroga(e.target.value)}
                placeholder="Outra medicação (ex.: bicarbonato 1 mEq/kg)"
                aria-label="Outra medicação"
                className="flex-1 rounded-2xl border border-clinical-border bg-white px-3 py-2.5 text-[13px] font-semibold text-slate-900 outline-none focus:border-brand-500 dark:border-clinical-darkBorder dark:bg-clinical-darkBg dark:text-white"
              />
              <button
                type="button"
                disabled={!outraDroga.trim()}
                onClick={() => {
                  logEvent('droga', outraDroga.trim());
                  setOutraDroga('');
                }}
                className={`${botaoBase} bg-slate-700 py-2.5 text-white hover:bg-slate-800`}
              >
                Registrar
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              Adrenalina 1 mg IV/IO a cada 3–5 min. Amiodarona na FV/TVsp refratária: 300 mg,
              depois 150 mg.
            </p>
          </section>

          {/* Via aérea e intervenções */}
          <section className="rounded-3xl border border-clinical-border bg-white p-5 shadow-sm dark:border-clinical-darkBorder dark:bg-clinical-darkSurface">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              <Wind className="h-4 w-4 text-brand-600" /> Via aérea e intervenções
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                'Ventilação bolsa-máscara',
                'Via aérea supraglótica',
                'Intubação orotraqueal',
                'Capnografia (ETCO₂) instalada',
                'Acesso venoso periférico',
                'Acesso intraósseo',
                'Compressões mecânicas',
                'Ultrassom à beira-leito',
              ].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => logEvent('intervencao', item)}
                  className="rounded-xl bg-clinical-subtle px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700 dark:bg-clinical-darkElevated dark:text-slate-200 dark:hover:text-brand-400"
                >
                  + {item}
                </button>
              ))}
            </div>

            <h3 className="mt-5 text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Causas reversíveis (4H + 4T) — marcar as avaliadas
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {CAUSAS_REVERSIVEIS.map((causa) => {
                const marcada = causas.includes(causa);
                return (
                  <button
                    key={causa}
                    type="button"
                    aria-pressed={marcada}
                    onClick={() => alternarCausa(causa)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      marcada
                        ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400'
                        : 'border-clinical-border text-slate-600 dark:border-clinical-darkBorder dark:text-slate-300'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        marcada ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {marcada && <Check className="h-3 w-3" />}
                    </span>
                    {causa}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Histórico + relatório */}
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-3xl border border-clinical-border bg-white p-5 shadow-sm dark:border-clinical-darkBorder dark:bg-clinical-darkSurface">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
              Histórico do atendimento
            </h2>
            {events.length === 0 ? (
              <p className="mt-3 text-[13px] text-slate-500 dark:text-slate-400">
                Nenhum registro ainda. Inicie a RCP e toque nos botões conforme os eventos.
              </p>
            ) : (
              <ol className="mt-3 max-h-80 space-y-1.5 overflow-y-auto pr-1">
                {[...events].reverse().map((e) => (
                  <li
                    key={e.id}
                    className="flex items-baseline gap-2 rounded-xl bg-clinical-subtle/60 px-3 py-2 text-[13px] dark:bg-clinical-darkBg"
                  >
                    <span className="shrink-0 font-mono text-xs font-extrabold text-brand-700 dark:text-brand-400">
                      {formatDuration(e.elapsedSec)}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-slate-400">{e.clock}</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {e.label}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="rounded-3xl border border-clinical-border bg-white p-5 shadow-sm dark:border-clinical-darkBorder dark:bg-clinical-darkSurface">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                Relatório p/ prontuário
              </h2>
              <button
                type="button"
                onClick={() => copiarRelatorio(relatorio)}
                disabled={events.length === 0}
                className="flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-brand-700 disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
            </div>
            <pre className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-2xl bg-clinical-subtle/60 p-3.5 font-mono text-[11px] leading-relaxed text-slate-700 dark:bg-clinical-darkBg dark:text-slate-300">
              {events.length ? relatorio : 'O relatório aparece aqui conforme os registros.'}
            </pre>
          </section>

          {saved.length > 0 && (
            <section className="rounded-3xl border border-clinical-border bg-white p-5 shadow-sm dark:border-clinical-darkBorder dark:bg-clinical-darkSurface">
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-700 dark:text-slate-200">
                Atendimentos salvos (neste navegador)
              </h2>
              <ul className="mt-3 space-y-2">
                {saved.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center gap-2 rounded-2xl bg-clinical-subtle/60 px-3.5 py-2.5 dark:bg-clinical-darkBg"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-extrabold text-slate-800 dark:text-slate-100">
                        {s.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {s.savedAt} · {formatDuration(s.totalSec)} · {s.outcome}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copiarRelatorio(s.report)}
                      className="rounded-lg bg-brand-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white transition hover:bg-brand-700"
                    >
                      Copiar relatório
                    </button>
                    <button
                      type="button"
                      onClick={() => excluirSalvo(s.id)}
                      aria-label={`Excluir atendimento ${s.title}`}
                      className="rounded-lg border border-clinical-border p-1.5 text-slate-400 transition hover:border-red-400 hover:text-red-600 dark:border-clinical-darkBorder"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
