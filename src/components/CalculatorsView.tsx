import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, ClipboardCopy } from 'lucide-react';
import { copyTextToClipboard } from '../utils/clipboard';
import {
  INFUSION_DRUGS,
  INFUSION_UNIT_LABELS,
  calcAnionGap,
  calcBmi,
  calcBsaDuBois,
  calcBsaMosteller,
  calcCorrectedCalcium,
  calcCorrectedSodium,
  calcDrip,
  calcFreeWaterDeficit,
  calcGestationalAgeFromLmp,
  calcGestationalAgeFromUltrasound,
  calcHollidaySegarSolution,
  calcMeanArterialPressure,
  calcOsmolarity,
  calcPediatricDose,
  calcPotassiumDeficit,
  calcSodiumDeficit,
  doseToMlPerHour,
  mlPerHourToDose,
  type InfusionDoseUnit,
} from '../utils/calculators';
import { calcCockcroftGault, calcHollidayAndDengue } from '../utils/clinicalLogic';
import { analisarGasometria, GASOMETRIA_FONTE } from '../utils/gasometria';

// ============================================================================
// Calculadoras clínicas — tela única (aba principal, ao lado dos Escores).
// Absorveu o modal antigo e o botão flutuante: ClCr sincronizado com os
// alertas renais e hidratação da dengue vieram de lá. Cálculos puros em
// src/utils/calculators.ts e clinicalLogic.ts, com fontes visíveis.
// ============================================================================

const inputCls =
  'w-full rounded-xl border border-clinical-border dark:border-clinical-darkBorder bg-white dark:bg-clinical-darkBg px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30';

const fmt = (v: number, digits = 1) =>
  Number.isFinite(v)
    ? v.toLocaleString('pt-BR', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })
    : '—';

const NumField: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
  unit?: string;
  step?: number;
}> = ({ label, value, onChange, unit, step = 1 }) => (
  <label className="block">
    <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
      {label}
    </span>
    <span className="relative block">
      <input
        type="number"
        inputMode="decimal"
        className={`${inputCls} ${unit ? 'pr-16' : ''}`}
        value={Number.isFinite(value) ? value : ''}
        step={step}
        onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))}
      />
      {unit && (
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400">
          {unit}
        </span>
      )}
    </span>
  </label>
);

const CopyButton: React.FC<{ text: string; label?: string }> = ({ text, label = 'Copiar' }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        copyTextToClipboard(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      }}
      className="flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-[13px] font-extrabold text-white transition hover:bg-brand-700"
    >
      {copied ? <Check className="h-4 w-4" /> : <ClipboardCopy className="h-4 w-4" />}
      {copied ? 'Copiado' : label}
    </button>
  );
};

const Card: React.FC<{
  title: string;
  subtitle?: string;
  source?: string;
  children: React.ReactNode;
}> = ({ title, subtitle, source, children }) => (
  <section className="rounded-3xl border border-clinical-border bg-white p-5 shadow-sm dark:border-clinical-darkBorder dark:bg-clinical-darkSurface">
    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">{title}</h2>
    {subtitle && (
      <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">{subtitle}</p>
    )}
    <div className="mt-4">{children}</div>
    {source && <p className="mt-3 text-[11px] text-slate-400">Fonte: {source}</p>}
  </section>
);

const ResultBox: React.FC<{ children: React.ReactNode; copyText?: string }> = ({
  children,
  copyText,
}) => (
  <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-clinical-subtle/70 p-4 dark:bg-clinical-darkBg">
    <div className="min-w-0 flex-1 text-sm text-slate-700 dark:text-slate-200">{children}</div>
    {copyText && <CopyButton text={copyText} />}
  </div>
);

// ---------------------------------------------------------------------------
// Infusão contínua: dose <-> mL/h
// ---------------------------------------------------------------------------
const InfusionSection: React.FC = () => {
  const [drugId, setDrugId] = useState(INFUSION_DRUGS[0].id);
  const drug = INFUSION_DRUGS.find((d) => d.id === drugId) ?? INFUSION_DRUGS[0];
  const [peso, setPeso] = useState(70);
  const [dose, setDose] = useState(drug.defaultDose);
  const [unit, setUnit] = useState<InfusionDoseUnit>(drug.defaultUnit);
  const [concentracao, setConcentracao] = useState(drug.defaultConcentration);

  const trocarDroga = (id: string) => {
    const nova = INFUSION_DRUGS.find((d) => d.id === id) ?? INFUSION_DRUGS[0];
    setDrugId(id);
    setDose(nova.defaultDose);
    setUnit(nova.defaultUnit);
    setConcentracao(nova.defaultConcentration);
  };

  const mlH = doseToMlPerHour({ dose, unit, weightKg: peso, concentrationPerMl: concentracao });
  const massa = unit.startsWith('mcg') ? 'mcg/mL' : unit.startsWith('mg') ? 'mg/mL' : 'unidades/mL';

  return (
    <Card
      title="Infusão contínua — vasoativos e sedativos"
      subtitle="Converte dose em velocidade da bomba (e o inverso), com concentração editável."
      source={drug.source}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Fármaco
          </span>
          <select className={inputCls} value={drugId} onChange={(e) => trocarDroga(e.target.value)}>
            {INFUSION_DRUGS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <NumField label="Peso" value={peso} onChange={setPeso} unit="kg" step={0.1} />
        <NumField
          label="Concentração da solução"
          value={concentracao}
          onChange={setConcentracao}
          unit={massa}
          step={0.01}
        />
        <NumField label="Dose" value={dose} onChange={setDose} step={0.01} />
        <label className="block">
          <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Unidade da dose
          </span>
          <select
            className={inputCls}
            value={unit}
            onChange={(e) => setUnit(e.target.value as InfusionDoseUnit)}
          >
            {(Object.keys(INFUSION_UNIT_LABELS) as InfusionDoseUnit[]).map((u) => (
              <option key={u} value={u}>
                {INFUSION_UNIT_LABELS[u]}
              </option>
            ))}
          </select>
        </label>
        <NumField
          label="Velocidade na bomba (editável — recalcula a dose)"
          value={Number.isFinite(mlH) ? Math.round(mlH * 100) / 100 : NaN}
          unit="mL/h"
          step={0.1}
          onChange={(v) =>
            setDose(
              mlPerHourToDose({ mlPerHour: v, unit, weightKg: peso, concentrationPerMl: concentracao })
            )
          }
        />
      </div>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Concentração-padrão sugerida: {drug.concentrationLabel}. {drug.usualRange}.
      </p>
      <ResultBox
        copyText={`${drug.name}: ${fmt(dose, dose < 1 ? 3 : 2)} ${INFUSION_UNIT_LABELS[unit]} = ${fmt(mlH, 1)} mL/h (concentração ${fmt(concentracao, concentracao < 1 ? 2 : 0)} ${massa}, peso ${fmt(peso, 0)} kg).`}
      >
        <span className="text-xl font-extrabold text-slate-900 dark:text-white">
          {fmt(mlH, 1)} mL/h
        </span>{' '}
        para {fmt(dose, dose < 1 ? 3 : 2)} {INFUSION_UNIT_LABELS[unit]} de {drug.name}.
      </ResultBox>
    </Card>
  );
};

// ---------------------------------------------------------------------------
// Gotejamento + dose pediátrica
// ---------------------------------------------------------------------------
const DripSection: React.FC = () => {
  const [volume, setVolume] = useState(1000);
  const [horas, setHoras] = useState(8);
  const r = calcDrip(volume, horas);
  return (
    <Card
      title="Gotejamento"
      subtitle="Macrogotas: 20 gotas = 1 mL. Microgotas: 60 microgotas = 1 mL."
    >
      <div className="grid grid-cols-2 gap-3">
        <NumField label="Volume" value={volume} onChange={setVolume} unit="mL" step={50} />
        <NumField label="Tempo" value={horas} onChange={setHoras} unit="h" step={0.5} />
      </div>
      <ResultBox
        copyText={`${fmt(volume, 0)} mL em ${fmt(horas, 1)} h = ${fmt(r.mlPerHour, 1)} mL/h = ${fmt(r.gotasPorMin, 0)} gotas/min = ${fmt(r.microgotasPorMin, 0)} microgotas/min.`}
      >
        <span className="text-xl font-extrabold text-slate-900 dark:text-white">
          {fmt(r.mlPerHour, 1)} mL/h
        </span>{' '}
        = {fmt(r.gotasPorMin, 0)} gotas/min = {fmt(r.microgotasPorMin, 0)} microgotas/min.
      </ResultBox>
    </Card>
  );
};

const PediatricDoseSection: React.FC = () => {
  const [peso, setPeso] = useState(15);
  const [mgKg, setMgKg] = useState(15);
  const [concentracao, setConcentracao] = useState(50);
  const [dosesDia, setDosesDia] = useState(4);
  const [teto, setTeto] = useState(NaN);
  const r = calcPediatricDose({
    pesoKg: peso,
    mgPorKgPorDose: mgKg,
    concentracaoMgPorMl: concentracao,
    dosesPorDia: dosesDia,
    tetoMgPorDose: Number.isFinite(teto) ? teto : undefined,
  });
  return (
    <Card
      title="Dose pediátrica por peso"
      subtitle="mg/kg/dose → mg e mL por dose, com teto opcional por dose."
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <NumField label="Peso" value={peso} onChange={setPeso} unit="kg" step={0.1} />
        <NumField label="Dose" value={mgKg} onChange={setMgKg} unit="mg/kg/dose" step={0.5} />
        <NumField label="Concentração" value={concentracao} onChange={setConcentracao} unit="mg/mL" step={1} />
        <NumField label="Doses por dia" value={dosesDia} onChange={setDosesDia} step={1} />
        <NumField label="Teto por dose (opcional)" value={teto} onChange={setTeto} unit="mg" step={10} />
      </div>
      <ResultBox
        copyText={`Dose para ${fmt(peso, 1)} kg: ${fmt(r.mgPorDose, 1)} mg/dose = ${fmt(r.mlPorDose, 2)} mL/dose, ${fmt(dosesDia, 0)}×/dia (${fmt(r.mgPorDia, 0)} mg/dia).`}
      >
        <span className="text-xl font-extrabold text-slate-900 dark:text-white">
          {fmt(r.mgPorDose, 1)} mg = {fmt(r.mlPorDose, 2)} mL por dose
        </span>{' '}
        ({fmt(r.mgPorDia, 0)} mg/dia em {fmt(dosesDia, 0)} doses)
        {r.limitadaPeloTeto && (
          <span className="ml-2 font-bold text-amber-600 dark:text-amber-400">
            — limitada pelo teto informado
          </span>
        )}
      </ResultBox>
    </Card>
  );
};

// ---------------------------------------------------------------------------
// Holliday-Segar com solução montada
// ---------------------------------------------------------------------------
const HollidaySection: React.FC = () => {
  const [peso, setPeso] = useState(10);
  const [naKg, setNaKg] = useState(3);
  const [kKg, setKKg] = useState(2);
  const [glicose, setGlicose] = useState(5);
  const r = useMemo(
    () =>
      calcHollidaySegarSolution({
        pesoKg: peso,
        sodioMeqKgDia: naKg,
        potassioMeqKgDia: kKg,
        glicosePercentual: glicose,
      }),
    [peso, naKg, kKg, glicose]
  );

  const linhas: [string, string][] = [
    [`Soro glicosado ${fmt(glicose, 1)}% (q.s.p.)`, `${fmt(r.soroGlicosadoMl, 1)} mL`],
    [`NaCl 20% — ${fmt(r.sodioTotalMeq, 1)} mEq de Na`, `${fmt(r.nacl20Ml, 1)} mL`],
    [`KCl 19,1% — ${fmt(r.potassioTotalMeq, 1)} mEq de K`, `${fmt(r.kcl191Ml, 1)} mL`],
    ['Volume total em 24 h', `${fmt(r.volume24hMl, 0)} mL`],
    ['Velocidade de infusão', `${fmt(r.velocidadeMlH, 1)} mL/h`],
    [
      'Concentração final',
      `Na ${fmt(r.sodioFinalMeqL, 0)} mEq/L · K ${fmt(r.potassioFinalMeqL, 0)} mEq/L`,
    ],
    ['Taxa de infusão de glicose (GIR)', `${fmt(r.girMgKgMin, 1)} mg/kg/min`],
  ];

  return (
    <Card
      title="Holliday-Segar — manutenção com solução montada"
      subtitle="Regra 100/50/20 + necessidades usuais (Na 3, K 2 mEq/kg/dia) convertidas para NaCl 20% (3,42 mEq/mL) e KCl 19,1% (2,56 mEq/mL) em soro glicosado."
      source="Holliday MA, Segar WE. Pediatrics. 1957;19:823-832; Feld LG et al. Pediatrics. 2018;142:e20183083 (AAP — manutenção isotônica); Sociedade Brasileira de Pediatria (fluidoterapia)."
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <NumField label="Peso" value={peso} onChange={setPeso} unit="kg" step={0.1} />
        <NumField label="Sódio" value={naKg} onChange={setNaKg} unit="mEq/kg/dia" step={0.5} />
        <NumField label="Potássio" value={kKg} onChange={setKKg} unit="mEq/kg/dia" step={0.5} />
        <NumField label="Glicose do soro" value={glicose} onChange={setGlicose} unit="%" step={1} />
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-clinical-border dark:border-clinical-darkBorder">
        {linhas.map(([rotulo, valor], i) => (
          <div
            key={rotulo}
            className={`flex items-center justify-between gap-3 px-4 py-2.5 text-sm ${
              i % 2
                ? 'bg-clinical-subtle/50 dark:bg-clinical-darkBg/60'
                : 'bg-white dark:bg-clinical-darkSurface'
            }`}
          >
            <span className="font-semibold text-slate-600 dark:text-slate-300">{rotulo}</span>
            <span className="font-extrabold text-slate-900 dark:text-white">{valor}</span>
          </div>
        ))}
      </div>

      {r.alertas.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {r.alertas.map((alerta) => (
            <li
              key={alerta}
              className="flex gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {alerta}
            </li>
          ))}
        </ul>
      )}

      <ResultBox copyText={r.prescricao}>
        <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">{r.prescricao}</pre>
      </ResultBox>
    </Card>
  );
};


// Hidratação da dengue (migrada do modal antigo), pelo peso do cabeçalho.
const DengueSection: React.FC<{ patientWeight: number }> = ({ patientWeight }) => {
  const [peso, setPeso] = useState(patientWeight || 70);
  useEffect(() => { if (patientWeight > 0) setPeso(patientWeight); }, [patientWeight]);
  const r = calcHollidayAndDengue(peso || 0);
  return (
    <Card
      title="Hidratação na dengue"
      subtitle="Volumes por grupo, a partir do peso (sincronizado com o peso do cabeçalho)."
      source="Ministério da Saúde. Dengue: diagnóstico e manejo clínico — adulto e criança (protocolo vigente)."
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <NumField label="Peso" value={peso} onChange={setPeso} unit="kg" step={0.5} />
      </div>
      <ResultBox
        copyText={`Dengue (${fmt(peso, 0)} kg): Grupos A/B 60 mL/kg/dia = ${fmt(r.dengueABTotal, 0)} mL/dia (${fmt(r.dengueABSro, 0)} mL SRO + ${fmt(r.dengueABLiquids, 0)} mL líquidos); Grupo C 10 mL/kg na 1ª h = ${fmt(r.dengueC, 0)} mL IV; Grupo D 20 mL/kg em 20 min = ${fmt(r.dengueD, 0)} mL IV.`}
      >
        <span className="block">Grupos A/B (60 mL/kg/dia): <strong className="text-slate-900 dark:text-white">{fmt(r.dengueABTotal, 0)} mL/dia</strong> ({fmt(r.dengueABSro, 0)} mL SRO + {fmt(r.dengueABLiquids, 0)} mL líquidos)</span>
        <span className="block">Grupo C (10 mL/kg na 1ª hora): <strong className="text-slate-900 dark:text-white">{fmt(r.dengueC, 0)} mL IV</strong></span>
        <span className="block">Grupo D (20 mL/kg em 20 min): <strong className="text-slate-900 dark:text-white">{fmt(r.dengueD, 0)} mL IV</strong></span>
      </ResultBox>
    </Card>
  );
};

// Clearance de creatinina (migrado do modal antigo): sincroniza o ClCr com
// os alertas de ajuste renal das medicações e da prancheta.
const RenalSection: React.FC<{
  patientWeight: number;
  onUpdateClCr: (clcr: number) => void;
}> = ({ patientWeight, onUpdateClCr }) => {
  const [idade, setIdade] = useState(60);
  const [peso, setPeso] = useState(patientWeight || 70);
  const [creatinina, setCreatinina] = useState(1.2);
  const [sexo, setSexo] = useState(1);
  useEffect(() => { if (patientWeight > 0) setPeso(patientWeight); }, [patientWeight]);
  const r = calcCockcroftGault(idade, peso, creatinina, sexo);
  useEffect(() => { onUpdateClCr(r.clcr); }, [r.clcr, onUpdateClCr]);
  return (
    <Card
      title="Clearance de creatinina (Cockcroft-Gault)"
      subtitle="O resultado alimenta os alertas de ajuste renal das medicações e da prancheta."
      source="Cockcroft DW, Gault MH. Nephron. 1976;16:31-41."
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <NumField label="Idade" value={idade} onChange={setIdade} unit="anos" />
        <NumField label="Peso" value={peso} onChange={setPeso} unit="kg" step={0.5} />
        <NumField label="Creatinina" value={creatinina} onChange={setCreatinina} unit="mg/dL" step={0.1} />
        <label className="block">
          <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">Sexo</span>
          <select className={inputCls} value={sexo} onChange={(e) => setSexo(Number(e.target.value))}>
            <option value={1}>Masculino</option>
            <option value={0.85}>Feminino (×0,85)</option>
          </select>
        </label>
      </div>
      <ResultBox copyText={`ClCr estimado (Cockcroft-Gault): ${fmt(r.clcr, 0)} mL/min ${r.statusLabel}`}>
        <span className="text-xl font-extrabold text-slate-900 dark:text-white">{fmt(r.clcr, 0)} mL/min</span>{' '}
        {r.statusLabel}
      </ResultBox>
    </Card>
  );
};

// ---------------------------------------------------------------------------
// Eletrólitos e ácido-base
// ---------------------------------------------------------------------------
const ElectrolytesSection: React.FC = () => {
  const [sodio, setSodio] = useState(128);
  const [glicose, setGlicose] = useState(450);
  const [peso, setPeso] = useState(70);
  const [naAlvo, setNaAlvo] = useState(135);
  const [fator, setFator] = useState(0.6);
  const [potassio, setPotassio] = useState(3.0);
  const [calcio, setCalcio] = useState(8.0);
  const [albumina, setAlbumina] = useState(3.0);
  const [cloro, setCloro] = useState(104);
  const [bic, setBic] = useState(24);
  const [ureia, setUreia] = useState(30);

  const naCorr = calcCorrectedSodium(sodio, glicose);
  const deficitNa = calcSodiumDeficit({
    pesoKg: peso, sodioAtual: sodio, sodioAlvo: naAlvo, fatorAguaCorporal: fator,
  });
  const aguaLivre = calcFreeWaterDeficit(peso, sodio, fator);
  const deficitK = calcPotassiumDeficit(potassio);
  const caCorr = calcCorrectedCalcium(calcio, albumina);
  const gap = calcAnionGap(sodio, cloro, bic, albumina);
  const osm = calcOsmolarity(sodio, glicose, ureia);

  return (
    <div className="space-y-5">
      <Card
        title="Sódio — correção pela glicemia, déficit e água livre"
        subtitle="Katz: +1,6 mEq/L por 100 mg/dL de glicose acima de 100. Hillier: +2,4 (mais fiel com glicose > 400 mg/dL)."
        source="Katz MA. N Engl J Med. 1973;289:843-844; Hillier TA et al. Am J Med. 1999;106:399-403."
      >
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <NumField label="Sódio medido" value={sodio} onChange={setSodio} unit="mEq/L" />
          <NumField label="Glicose" value={glicose} onChange={setGlicose} unit="mg/dL" step={10} />
          <NumField label="Peso" value={peso} onChange={setPeso} unit="kg" />
          <NumField label="Sódio alvo" value={naAlvo} onChange={setNaAlvo} unit="mEq/L" />
          <label className="block">
            <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Água corporal total
            </span>
            <select className={inputCls} value={fator} onChange={(e) => setFator(Number(e.target.value))}>
              <option value={0.6}>0,6 — homem adulto</option>
              <option value={0.5}>0,5 — mulher / idoso</option>
              <option value={0.45}>0,45 — mulher idosa</option>
            </select>
          </label>
        </div>
        <ResultBox
          copyText={`Na corrigido: ${fmt(naCorr.katz, 1)} mEq/L (Katz) / ${fmt(naCorr.hillier, 1)} mEq/L (Hillier). Déficit de Na até ${fmt(naAlvo, 0)}: ${fmt(deficitNa.deficitMeq, 0)} mEq (ACT ${fmt(deficitNa.aguaCorporalTotalL, 1)} L).`}
        >
          Na corrigido:{' '}
          <strong className="text-slate-900 dark:text-white">{fmt(naCorr.katz, 1)} mEq/L</strong>{' '}
          (Katz) · {fmt(naCorr.hillier, 1)} mEq/L (Hillier). Déficit até {fmt(naAlvo, 0)}:{' '}
          <strong className="text-slate-900 dark:text-white">
            {fmt(deficitNa.deficitMeq, 0)} mEq
          </strong>{' '}
          (água corporal {fmt(deficitNa.aguaCorporalTotalL, 1)} L).
          {sodio > 140 && (
            <>
              {' '}Déficit de água livre:{' '}
              <strong className="text-slate-900 dark:text-white">{fmt(aguaLivre, 1)} L</strong>.
            </>
          )}
          <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
            Corrigir hiponatremia crônica no máximo 8–10 mEq/L em 24 h (risco de desmielinização osmótica).
          </span>
        </ResultBox>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card
          title="Potássio — déficit estimado"
          subtitle="Cada queda de 1 mEq/L ≈ déficit total de 200–400 mEq. Estimativa para reposição lenta e monitorada."
        >
          <NumField label="Potássio sérico" value={potassio} onChange={setPotassio} unit="mEq/L" step={0.1} />
          <ResultBox
            copyText={`K ${fmt(potassio, 1)} mEq/L: déficit corporal estimado de ${fmt(deficitK.deficitMinMeq, 0)}–${fmt(deficitK.deficitMaxMeq, 0)} mEq (alvo 4,0).`}
          >
            Déficit estimado:{' '}
            <strong className="text-slate-900 dark:text-white">
              {fmt(deficitK.deficitMinMeq, 0)}–{fmt(deficitK.deficitMaxMeq, 0)} mEq
            </strong>{' '}
            (alvo 4,0 mEq/L). IV periférico usualmente ≤ 10 mEq/h; acima disso, acesso central e monitorização.
          </ResultBox>
        </Card>

        <Card
          title="Cálcio corrigido pela albumina"
          subtitle="Ca corrigido = Ca total + 0,8 × (4,0 − albumina)."
          source="Payne RB et al. Br Med J. 1973;4:643-646."
        >
          <div className="grid grid-cols-2 gap-3">
            <NumField label="Cálcio total" value={calcio} onChange={setCalcio} unit="mg/dL" step={0.1} />
            <NumField label="Albumina" value={albumina} onChange={setAlbumina} unit="g/dL" step={0.1} />
          </div>
          <ResultBox copyText={`Cálcio corrigido: ${fmt(caCorr, 2)} mg/dL (Ca total ${fmt(calcio, 1)}, albumina ${fmt(albumina, 1)} g/dL).`}>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white">
              {fmt(caCorr, 2)} mg/dL
            </span>{' '}
            (referência aproximada 8,5–10,5 mg/dL; cálcio iônico é o padrão quando há dúvida).
          </ResultBox>
        </Card>

        <Card
          title="Ânion gap"
          subtitle="Na − (Cl + HCO₃); corrigido pela albumina: + 2,5 × (4,0 − albumina)."
        >
          <div className="grid grid-cols-3 gap-3">
            <NumField label="Sódio" value={sodio} onChange={setSodio} unit="mEq/L" />
            <NumField label="Cloro" value={cloro} onChange={setCloro} unit="mEq/L" />
            <NumField label="Bicarbonato" value={bic} onChange={setBic} unit="mEq/L" />
          </div>
          <ResultBox
            copyText={`Ânion gap: ${fmt(gap.anionGap, 0)} mEq/L (corrigido pela albumina: ${fmt(gap.anionGapCorrigido, 0)} mEq/L).`}
          >
            <span className="text-xl font-extrabold text-slate-900 dark:text-white">
              {fmt(gap.anionGap, 0)} mEq/L
            </span>{' '}
            · corrigido {fmt(gap.anionGapCorrigido, 0)} mEq/L (albumina {fmt(albumina, 1)} g/dL).
            Referência usual 8–16 mEq/L conforme o método.
          </ResultBox>
        </Card>

        <Card
          title="Osmolaridade plasmática calculada"
          subtitle="2×Na + glicose/18 + ureia/6 (ureia em mg/dL). Efetiva exclui a ureia."
        >
          <div className="grid grid-cols-3 gap-3">
            <NumField label="Sódio" value={sodio} onChange={setSodio} unit="mEq/L" />
            <NumField label="Glicose" value={glicose} onChange={setGlicose} unit="mg/dL" step={10} />
            <NumField label="Ureia" value={ureia} onChange={setUreia} unit="mg/dL" step={5} />
          </div>
          <ResultBox
            copyText={`Osmolaridade calculada: ${fmt(osm.total, 0)} mOsm/kg (efetiva ${fmt(osm.efetiva, 0)} mOsm/kg).`}
          >
            <span className="text-xl font-extrabold text-slate-900 dark:text-white">
              {fmt(osm.total, 0)} mOsm/kg
            </span>{' '}
            · efetiva {fmt(osm.efetiva, 0)} mOsm/kg (referência 275–295).
          </ResultBox>
        </Card>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// IG/DPP, IMC/superfície corporal e PAM
// ---------------------------------------------------------------------------
const ObstetricsSection: React.FC = () => {
  const [dum, setDum] = useState('');
  const [usgData, setUsgData] = useState('');
  const [usgSemanas, setUsgSemanas] = useState(NaN);
  const [usgDias, setUsgDias] = useState(0);
  const porDum = calcGestationalAgeFromLmp(dum);
  const porUsg = calcGestationalAgeFromUltrasound(usgData, usgSemanas, usgDias);

  return (
    <Card
      title="Idade gestacional e DPP"
      subtitle="Pela DUM (regra de Naegele) e pelo ultrassom com IG conhecida."
      source="Naegele FC, 1830; ACOG Committee Opinion 700 (métodos de datação da gestação)."
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block">
            <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Data da última menstruação (DUM)
            </span>
            <input type="date" className={inputCls} value={dum} onChange={(e) => setDum(e.target.value)} />
          </label>
          <ResultBox
            copyText={
              porDum.valid
                ? `IG pela DUM: ${porDum.semanas}s ${porDum.dias}d (${porDum.trimestre}) | DPP: ${porDum.dpp}.`
                : undefined
            }
          >
            {porDum.valid ? (
              <>
                IG{' '}
                <strong className="text-slate-900 dark:text-white">
                  {porDum.semanas}s {porDum.dias}d
                </strong>{' '}
                ({porDum.trimestre}) · DPP {porDum.dpp}
              </>
            ) : (
              'Informe a DUM para calcular.'
            )}
          </ResultBox>
        </div>
        <div>
          <div className="grid grid-cols-3 gap-3">
            <label className="col-span-3 block sm:col-span-1">
              <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Data do USG
              </span>
              <input
                type="date"
                className={inputCls}
                value={usgData}
                onChange={(e) => setUsgData(e.target.value)}
              />
            </label>
            <NumField label="IG no USG (semanas)" value={usgSemanas} onChange={setUsgSemanas} />
            <NumField label="Dias" value={usgDias} onChange={setUsgDias} />
          </div>
          <ResultBox
            copyText={
              porUsg.valid
                ? `IG pelo USG: ${porUsg.semanas}s ${porUsg.dias}d (${porUsg.trimestre}) | DPP: ${porUsg.dpp}.`
                : undefined
            }
          >
            {porUsg.valid ? (
              <>
                IG{' '}
                <strong className="text-slate-900 dark:text-white">
                  {porUsg.semanas}s {porUsg.dias}d
                </strong>{' '}
                ({porUsg.trimestre}) · DPP {porUsg.dpp}
              </>
            ) : (
              'Informe data e IG do ultrassom.'
            )}
          </ResultBox>
        </div>
      </div>
    </Card>
  );
};

const BodySection: React.FC = () => {
  const [peso, setPeso] = useState(70);
  const [alturaCm, setAlturaCm] = useState(170);
  const [pas, setPas] = useState(120);
  const [pad, setPad] = useState(80);
  const { imc, faixa } = calcBmi(peso, alturaCm / 100);
  const bsaM = calcBsaMosteller(peso, alturaCm);
  const bsaD = calcBsaDuBois(peso, alturaCm);
  const pam = calcMeanArterialPressure(pas, pad);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card
        title="IMC e superfície corporal"
        subtitle="Superfície corporal por Mosteller e por Du Bois."
        source="Mosteller RD. N Engl J Med. 1987;317:1098; Du Bois D, Du Bois EF. Arch Intern Med. 1916;17:863-871; OMS (faixas de IMC)."
      >
        <div className="grid grid-cols-2 gap-3">
          <NumField label="Peso" value={peso} onChange={setPeso} unit="kg" step={0.1} />
          <NumField label="Altura" value={alturaCm} onChange={setAlturaCm} unit="cm" />
        </div>
        <ResultBox
          copyText={`IMC ${fmt(imc, 1)} kg/m² (${faixa}); superfície corporal ${fmt(bsaM, 2)} m² (Mosteller) / ${fmt(bsaD, 2)} m² (Du Bois).`}
        >
          IMC{' '}
          <strong className="text-slate-900 dark:text-white">{fmt(imc, 1)} kg/m²</strong> ({faixa})
          · SC {fmt(bsaM, 2)} m² (Mosteller) / {fmt(bsaD, 2)} m² (Du Bois)
        </ResultBox>
      </Card>

      <Card title="Pressão arterial média (PAM)" subtitle="PAM = PAD + (PAS − PAD)/3.">
        <div className="grid grid-cols-2 gap-3">
          <NumField label="PAS" value={pas} onChange={setPas} unit="mmHg" />
          <NumField label="PAD" value={pad} onChange={setPad} unit="mmHg" />
        </div>
        <ResultBox copyText={`PAM ${fmt(pam, 0)} mmHg (PA ${fmt(pas, 0)}×${fmt(pad, 0)} mmHg).`}>
          <span className="text-xl font-extrabold text-slate-900 dark:text-white">
            {fmt(pam, 0)} mmHg
          </span>{' '}
          {pam < 65 ? '— abaixo do alvo usual de 65 mmHg no choque.' : '— no alvo usual (≥ 65 mmHg).'}
        </ResultBox>
      </Card>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Gasometria arterial: distúrbio, compensação, ânion gap/delta, oxigenação
// ---------------------------------------------------------------------------
const GasometriaSection: React.FC = () => {
  const [ph, setPh] = useState(7.32);
  const [paco2, setPaco2] = useState(32);
  const [hco3, setHco3] = useState(16);
  const [sodio, setSodio] = useState(138);
  const [cloro, setCloro] = useState(104);
  const [albumina, setAlbumina] = useState(NaN);
  const [lactato, setLactato] = useState(NaN);
  const [pao2, setPao2] = useState(NaN);
  const [fio2, setFio2] = useState(NaN);
  const [idade, setIdade] = useState(NaN);
  const r = useMemo(
    () =>
      analisarGasometria({
        ph, paco2, hco3,
        sodio: Number.isFinite(sodio) ? sodio : undefined,
        cloro: Number.isFinite(cloro) ? cloro : undefined,
        albumina: Number.isFinite(albumina) ? albumina : undefined,
        lactato: Number.isFinite(lactato) ? lactato : undefined,
        pao2: Number.isFinite(pao2) ? pao2 : undefined,
        fio2: Number.isFinite(fio2) ? fio2 : undefined,
        idade: Number.isFinite(idade) ? idade : undefined,
      }),
    [ph, paco2, hco3, sodio, cloro, albumina, lactato, pao2, fio2, idade]
  );

  return (
    <Card
      title="Gasometria arterial — análise completa"
      subtitle="pH, PaCO2 e HCO3 obrigatórios; Na/Cl liberam ânion gap e delta, albumina corrige o gap, PaO2/FiO2 liberam P/F e gradiente A–a. Interpretação passo a passo, distúrbios mistos e conduta resumida."
      source={GASOMETRIA_FONTE}
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <NumField label="pH" value={ph} onChange={setPh} step={0.01} />
        <NumField label="PaCO2" value={paco2} onChange={setPaco2} unit="mmHg" />
        <NumField label="HCO3" value={hco3} onChange={setHco3} unit="mEq/L" step={0.5} />
        <NumField label="Sódio" value={sodio} onChange={setSodio} unit="mEq/L" />
        <NumField label="Cloro" value={cloro} onChange={setCloro} unit="mEq/L" />
        <NumField label="Albumina (opcional)" value={albumina} onChange={setAlbumina} unit="g/dL" step={0.1} />
        <NumField label="Lactato (opcional)" value={lactato} onChange={setLactato} unit="mmol/L" step={0.1} />
        <NumField label="PaO2 (opcional)" value={pao2} onChange={setPao2} unit="mmHg" />
        <NumField label="FiO2 (opcional)" value={fio2} onChange={setFio2} unit="%" step={1} />
        <NumField label="Idade (opcional)" value={idade} onChange={setIdade} unit="anos" />
      </div>

      {r.valido ? (
        <>
          <div className="mt-4 rounded-2xl bg-brand-50 p-4 dark:bg-clinical-darkBg">
            <span className="text-lg font-extrabold text-slate-900 dark:text-white">
              {r.disturbioPrimario}
            </span>
            {r.compensacao && (
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                {r.compensacao}{' '}
                <strong className={r.compensacaoAdequada ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                  {r.compensacaoAdequada ? 'Compensação adequada.' : 'Fora do esperado — distúrbio misto.'}
                </strong>
              </span>
            )}
            <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-slate-700 dark:text-slate-200">
              {r.anionGapCorrigido !== null && <span>Ânion gap {fmt(r.anionGapCorrigido, 0)} mEq/L</span>}
              {r.deltaRatio !== null && <span>Delta ratio {fmt(r.deltaRatio, 1)}</span>}
              {r.relacaoPF !== null && <span>P/F {fmt(r.relacaoPF, 0)}</span>}
              {r.gradienteAa !== null && <span>Gradiente A–a {fmt(r.gradienteAa, 0)} mmHg</span>}
            </span>
          </div>

          <ol className="mt-4 space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
            {r.passos.map((passo) => (
              <li key={passo} className="whitespace-pre-wrap">{passo}</li>
            ))}
          </ol>

          {r.disturbiosMistos.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {r.disturbiosMistos.map((m) => (
                <li key={m} className="flex gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {m}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Conduta sugerida (resumida — ajustar ao caso)
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-200">
              {r.conduta.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>

          <ResultBox copyText={r.textoCopiavel}>
            <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed">{r.textoCopiavel}</pre>
          </ResultBox>
        </>
      ) : (
        <ResultBox>{r.disturbioPrimario}</ResultBox>
      )}
    </Card>
  );
};

// ---------------------------------------------------------------------------
// Tela com abas
// ---------------------------------------------------------------------------
const TABS = [
  { id: 'infusao', label: 'Infusão (bomba)' },
  { id: 'holliday', label: 'Holliday-Segar' },
  { id: 'pediatria', label: 'Dose pediátrica e gotejamento' },
  { id: 'eletrolitos', label: 'Eletrólitos e ácido-base' },
  { id: 'gasometria', label: 'Gasometria arterial' },
  { id: 'obstetricia', label: 'IG e DPP' },
  { id: 'renal', label: 'ClCr renal' },
  { id: 'corpo', label: 'IMC, superfície corporal e PAM' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export type CalculatorsTabId = TabId;

export const CalculatorsView: React.FC<{
  patientWeight: number;
  onUpdateClCr: (clcr: number) => void;
  /** Aba inicial (ex.: atalho renal dos filtros abre direto no ClCr). */
  initialTab?: TabId;
}> = ({ patientWeight, onUpdateClCr, initialTab = 'infusao' }) => {
  const [tab, setTab] = useState<TabId>(initialTab);
  useEffect(() => { setTab(initialTab); }, [initialTab]);
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <header>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          Calculadoras clínicas
        </h1>
        <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
          Infusão, manutenção pediátrica com solução montada, dengue, ClCr renal, eletrólitos e mais — resultado em
          tempo real, com fonte e texto copiável.
        </p>
      </header>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-3 py-1.5 text-xs transition ${
              tab === t.id
                ? 'bg-brand-600 font-extrabold text-white'
                : 'bg-clinical-subtle font-bold text-slate-600 hover:bg-brand-50 hover:text-brand-700 dark:bg-clinical-darkElevated dark:text-slate-300 dark:hover:text-brand-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-5">
        {tab === 'infusao' && <InfusionSection />}
        {tab === 'holliday' && (<><HollidaySection /><DengueSection patientWeight={patientWeight} /></>)}
        {tab === 'pediatria' && (
          <>
            <PediatricDoseSection />
            <DripSection />
          </>
        )}
        {tab === 'eletrolitos' && <ElectrolytesSection />}
        {tab === 'gasometria' && <GasometriaSection />}
        {tab === 'obstetricia' && <ObstetricsSection />}
        {tab === 'renal' && <RenalSection patientWeight={patientWeight} onUpdateClCr={onUpdateClCr} />}
        {tab === 'corpo' && <BodySection />}
      </div>
    </div>
  );
};
