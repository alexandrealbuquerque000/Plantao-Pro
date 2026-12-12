import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CalculatorTab } from '../types/clinical';
import {
  calcCha2ds2Vasc,
  calcCockcroftGault,
  calcCorrectedSodium,
  calcCurb65,
  calcGlasgow,
  calcHollidayAndDengue,
  calcObFromDum,
  calcObFromUsg,
  calcPam,
  calcWellsTep,
} from '../utils/clinicalLogic';

interface CalculatorsModalProps {
  isOpen: boolean;
  initialTab: CalculatorTab;
  patientWeight: number;
  onClose: () => void;
  onUpdateClCr: (clcr: number) => void;
  onOpenProtocol: (protId: string) => void;
  onCopyObText: (text: string) => void;
}

const CALC_TABS: { id: CalculatorTab; label: string }[] = [
  { id: 'ob', label: 'IG & DPP (DUM + USG)' },
  { id: 'renal', label: 'ClCr Renal' },
  { id: 'curb', label: 'CURB-65' },
  { id: 'chad', label: 'CHA₂DS₂-VASc' },
  { id: 'wells', label: 'Wells TEP' },
  { id: 'neuro', label: 'Glasgow & PAM' },
  { id: 'sodium', label: 'Sódio & Água' },
  { id: 'ped', label: 'Holliday & Dengue' },
];

export const CalculatorsModal: React.FC<CalculatorsModalProps> = ({
  isOpen,
  initialTab,
  patientWeight,
  onClose,
  onUpdateClCr,
  onOpenProtocol,
  onCopyObText,
}) => {
  const [tab, setTab] = useState<CalculatorTab>(initialTab);

  // 1. OB state
  const [dumStr, setDumStr] = useState('');
  const [usgDateStr, setUsgDateStr] = useState('');
  const [usgWeeks, setUsgWeeks] = useState('');
  const [usgDays, setUsgDays] = useState('0');

  // 2. Renal state
  const [crAge, setCrAge] = useState(60);
  const [crWeight, setCrWeight] = useState(patientWeight || 70);
  const [crVal, setCrVal] = useState(1.2);
  const [crSex, setCrSex] = useState(1);

  // 3. CURB-65 state
  const [curbChecks, setCurbChecks] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
  ]);

  // 4. CHA2DS2-VASc state
  const [chadChecks, setChadChecks] = useState<boolean[]>(Array(8).fill(false));

  // 5. Wells TEP state
  const [wellsChecks, setWellsChecks] = useState<boolean[]>(Array(7).fill(false));

  // 6. Neuro & PAM state
  const [pas, setPas] = useState(120);
  const [pad, setPad] = useState(80);
  const [gcsO, setGcsO] = useState(4);
  const [gcsV, setGcsV] = useState(5);
  const [gcsM, setGcsM] = useState(6);

  // 7. Sodium state
  const [naVal, setNaVal] = useState(128);
  const [naGlu, setNaGlu] = useState(450);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setCrWeight(patientWeight || 70);
    }
  }, [isOpen, initialTab, patientWeight]);

  // Trigger ClCr sync whenever renal inputs change while on renal tab
  const renalResult = calcCockcroftGault(crAge, crWeight, crVal, crSex);
  useEffect(() => {
    if (isOpen && tab === 'renal') {
      onUpdateClCr(renalResult.clcr);
    }
  }, [isOpen, tab, renalResult.clcr, onUpdateClCr]);

  if (!isOpen) return null;

  const dumRes = calcObFromDum(dumStr);
  const usgRes = calcObFromUsg(
    usgDateStr,
    parseInt(usgWeeks, 10),
    parseInt(usgDays, 10) || 0
  );

  const curbPts = curbChecks.filter(Boolean).length;
  const curbRes = calcCurb65(curbPts);

  const chadWeights = [1, 1, 2, 1, 2, 1, 1, 1];
  const chadPts = chadChecks.reduce(
    (sum, checked, idx) => sum + (checked ? chadWeights[idx] : 0),
    0
  );

  const wellsWeights = [3, 3, 1.5, 1.5, 1.5, 1, 1];
  const wellsPts = wellsChecks.reduce(
    (sum, checked, idx) => sum + (checked ? wellsWeights[idx] : 0),
    0
  );

  const pamRes = calcPam(pas, pad);
  const gcsRes = calcGlasgow(gcsO, gcsV, gcsM);
  const sodiumText = calcCorrectedSodium(naVal, naGlu);
  const pedRes = calcHollidayAndDengue(patientWeight || 70);

  return (
    <div
      id="calculators-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Calculadoras Clínicas de Plantão"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder shadow-2xl overflow-hidden animate-reveal">
        {/* Header */}
        <div className="px-5 py-4 border-b border-clinical-border dark:border-clinical-darkBorder flex items-center justify-between bg-clinical-subtle/50 dark:bg-clinical-darkBg/50">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Calculadoras Clínicas de Plantão
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Resultados conectados automaticamente ao peso e alertas renais
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white dark:bg-clinical-darkElevated border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white"
            aria-label="Fechar calculadoras"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Calculator Tabs */}
        <div className="px-5 py-2.5 border-b border-clinical-border dark:border-clinical-darkBorder flex items-center gap-1.5 overflow-x-auto bg-white dark:bg-clinical-darkSurface">
          {CALC_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              id={`ctab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs shrink-0 whitespace-nowrap transition ${
                tab === t.id
                  ? 'font-extrabold bg-brand-600 text-white'
                  : 'font-bold bg-clinical-subtle dark:bg-clinical-darkElevated text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Calculator Body */}
        <div id="calc-body" className="flex-1 overflow-y-auto p-5 text-xs">
          {tab === 'ob' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-clinical-subtle/60 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    1. Cálculo pela DUM (Data da Última Menstruação)
                  </h3>
                  <span className="text-[11px] font-bold text-brand-700 dark:text-brand-400">
                    Regra de Naegele
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <div>
                    <label htmlFor="calc-dum" className="block font-bold mb-1">
                      Data da Última Menstruação (DUM)
                    </label>
                    <input
                      id="calc-dum"
                      type="date"
                      value={dumStr}
                      onChange={(e) => setDumStr(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder"
                    />
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder">
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      Resultado pela DUM
                    </div>
                    <div
                      id="calc-ob-dum-out"
                      className="mt-1 font-mono font-extrabold text-xs text-brand-700 dark:text-brand-400 tabular-nums"
                    >
                      {dumRes.text}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-clinical-subtle/60 dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    2. Cálculo pelo 1º Ultrassom (USG Obstétrico)
                  </h3>
                  <span className="text-[11px] font-bold text-purple-700 dark:text-purple-300">
                    Padrão-Ouro 1º Trim
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="calc-usg-date" className="block font-bold mb-1">
                      Data do 1º USG
                    </label>
                    <input
                      id="calc-usg-date"
                      type="date"
                      value={usgDateStr}
                      onChange={(e) => setUsgDateStr(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder"
                    />
                  </div>
                  <div>
                    <label htmlFor="calc-usg-weeks" className="block font-bold mb-1">
                      Semanas no USG
                    </label>
                    <input
                      id="calc-usg-weeks"
                      type="number"
                      min={4}
                      max={42}
                      placeholder="Ex: 8"
                      value={usgWeeks}
                      onChange={(e) => setUsgWeeks(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="calc-usg-days" className="block font-bold mb-1">
                      Dias no USG (0 a 6)
                    </label>
                    <input
                      id="calc-usg-days"
                      type="number"
                      min={0}
                      max={6}
                      value={usgDays}
                      onChange={(e) => setUsgDays(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder tabular-nums"
                    />
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white dark:bg-clinical-darkSurface border border-clinical-border dark:border-clinical-darkBorder flex items-center justify-between gap-2 flex-wrap">
                  <div>
                    <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      IG Atual Corrigida &amp; DPP pelo 1º USG
                    </div>
                    <div
                      id="calc-ob-usg-out"
                      className="mt-1 font-mono font-extrabold text-xs text-brand-700 dark:text-brand-400 tabular-nums"
                    >
                      {usgRes.text}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const lines: string[] = [];
                      if (dumRes.valid) lines.push(`DUM -> ${dumRes.text}`);
                      if (usgRes.valid) lines.push(`1º USG -> ${usgRes.text}`);
                      if (lines.length > 0) onCopyObText(lines.join('\n'));
                    }}
                    className="h-9 px-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold whitespace-nowrap"
                  >
                    Copiar IG/DPP
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'renal' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Clearance de Creatinina (Cockcroft-Gault)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="cr-age" className="block font-bold mb-1">
                    Idade (anos)
                  </label>
                  <input
                    id="cr-age"
                    type="number"
                    value={crAge}
                    onChange={(e) => setCrAge(parseFloat(e.target.value) || 0)}
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="cr-weight" className="block font-bold mb-1">
                    Peso (kg)
                  </label>
                  <input
                    id="cr-weight"
                    type="number"
                    value={crWeight}
                    onChange={(e) => setCrWeight(parseFloat(e.target.value) || 0)}
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="cr-val" className="block font-bold mb-1">
                    Creatinina (mg/dL)
                  </label>
                  <input
                    id="cr-val"
                    type="number"
                    step={0.1}
                    value={crVal}
                    onChange={(e) => setCrVal(parseFloat(e.target.value) || 0)}
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="cr-sex" className="block font-bold mb-1">
                    Sexo
                  </label>
                  <select
                    id="cr-sex"
                    value={crSex}
                    onChange={(e) => setCrSex(parseFloat(e.target.value))}
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
                  >
                    <option value={1}>Masculino</option>
                    <option value={0.85}>Feminino (x0,85)</option>
                  </select>
                </div>
              </div>
              <div
                id="calc-renal-out"
                className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50 font-mono text-sm font-extrabold tabular-nums"
              >
                ClCr Estimado: {renalResult.clcr} mL/min {renalResult.statusLabel}
              </div>
            </div>
          )}

          {tab === 'curb' && (
            <div className="space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Escore CURB-65 (Pneumonia Adquirida na Comunidade)
              </h3>
              {[
                'Confusão mental aguda',
                'Ureia > 50 mg/dL (ou BUN > 19)',
                'Respiração: FR ≥ 30 irpm',
                'Baixa PA: PAS < 90 ou PAD ≤ 60 mmHg',
                'Idade ≥ 65 anos',
              ].map((label, idx) => (
                <label
                  key={label}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={curbChecks[idx]}
                    onChange={() =>
                      setCurbChecks((prev) =>
                        prev.map((v, i) => (i === idx ? !v : v))
                      )
                    }
                    className="w-4 h-4 accent-teal-600"
                  />
                  <span>{label}</span>
                </label>
              ))}
              <div
                id="calc-curb-out"
                className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50 font-bold flex items-center justify-between flex-wrap gap-2 tabular-nums"
              >
                <span>
                  CURB-65 = {curbRes.points} pontos — {curbRes.message}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProtocol(curbRes.protocolId);
                  }}
                  className="underline text-brand-700 dark:text-brand-400 font-extrabold"
                >
                  Abrir Protocolo
                </button>
              </div>
            </div>
          )}

          {tab === 'chad' && (
            <div className="space-y-2.5">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Escore CHA₂DS₂-VASc (Risco Tromboembólico na FA)
              </h3>
              {[
                'Insuficiência Cardíaca / Disfunção VE (+1)',
                'Hipertensão Arterial (+1)',
                'Idade ≥ 75 anos (+2)',
                'Diabetes Mellitus (+1)',
                'AVC / AIT / Tromboembolismo prévio (+2)',
                'Doença Vascular (IAM, DAP, placa aórtica) (+1)',
                'Idade 65–74 anos (+1)',
                'Sexo Feminino (+1)',
              ].map((label, idx) => (
                <label
                  key={label}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={chadChecks[idx]}
                    onChange={() =>
                      setChadChecks((prev) =>
                        prev.map((v, i) => (i === idx ? !v : v))
                      )
                    }
                    className="w-4 h-4 accent-teal-600"
                  />
                  <span>{label}</span>
                </label>
              ))}
              <div
                id="calc-chad-out"
                className="p-3.5 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50 font-bold tabular-nums"
              >
                {calcCha2ds2Vasc(chadPts)}
              </div>
            </div>
          )}

          {tab === 'wells' && (
            <div className="space-y-2.5">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Escore de Wells (Probabilidade de TEP)
              </h3>
              {[
                'Sinais clínicos de TVP (+3,0)',
                'TEP é o diagnóstico mais provável (+3,0)',
                'Frequência Cardíaca > 100 bpm (+1,5)',
                'Imobilização ≥ 3 dias ou cirurgia nas últimas 4 semanas (+1,5)',
                'TVP ou TEP prévio (+1,5)',
                'Hemoptise (+1,0)',
                'Neoplasia ativa (+1,0)',
              ].map((label, idx) => (
                <label
                  key={label}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={wellsChecks[idx]}
                    onChange={() =>
                      setWellsChecks((prev) =>
                        prev.map((v, i) => (i === idx ? !v : v))
                      )
                    }
                    className="w-4 h-4 accent-teal-600"
                  />
                  <span>{label}</span>
                </label>
              ))}
              <div
                id="calc-wells-out"
                className="p-3.5 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50 font-bold tabular-nums"
              >
                {calcWellsTep(wellsPts)}
              </div>
            </div>
          )}

          {tab === 'neuro' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Pressão Arterial Média (PAM) &amp; Escala de Glasgow
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pam-pas" className="block font-bold mb-1">
                    PAS (mmHg)
                  </label>
                  <input
                    id="pam-pas"
                    type="number"
                    value={pas}
                    onChange={(e) => setPas(parseFloat(e.target.value) || 0)}
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="pam-pad" className="block font-bold mb-1">
                    PAD (mmHg)
                  </label>
                  <input
                    id="pam-pad"
                    type="number"
                    value={pad}
                    onChange={(e) => setPad(parseFloat(e.target.value) || 0)}
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder tabular-nums"
                  />
                </div>
              </div>
              <div
                id="calc-pam-out"
                className="p-3.5 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50 font-mono font-extrabold tabular-nums"
              >
                {pamRes.text}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-clinical-border dark:border-clinical-darkBorder">
                <div>
                  <label htmlFor="gcs-o" className="block font-bold mb-1">
                    Abertura Ocular (1–4)
                  </label>
                  <select
                    id="gcs-o"
                    value={gcsO}
                    onChange={(e) => setGcsO(parseInt(e.target.value, 10))}
                    className="w-full h-9 px-2 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
                  >
                    <option value={4}>4 - Espontânea</option>
                    <option value={3}>3 - Ao chamado</option>
                    <option value={2}>2 - À dor</option>
                    <option value={1}>1 - Ausente</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="gcs-v" className="block font-bold mb-1">
                    Resposta Verbal (1–5)
                  </label>
                  <select
                    id="gcs-v"
                    value={gcsV}
                    onChange={(e) => setGcsV(parseInt(e.target.value, 10))}
                    className="w-full h-9 px-2 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
                  >
                    <option value={5}>5 - Orientada</option>
                    <option value={4}>4 - Confusa</option>
                    <option value={3}>3 - Palavras inapropriadas</option>
                    <option value={2}>2 - Sons incompreensíveis</option>
                    <option value={1}>1 - Ausente</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="gcs-m" className="block font-bold mb-1">
                    Resposta Motora (1–6)
                  </label>
                  <select
                    id="gcs-m"
                    value={gcsM}
                    onChange={(e) => setGcsM(parseInt(e.target.value, 10))}
                    className="w-full h-9 px-2 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder"
                  >
                    <option value={6}>6 - Obedece comandos</option>
                    <option value={5}>5 - Localiza dor</option>
                    <option value={4}>4 - Retirada inespecífica</option>
                    <option value={3}>3 - Decorticação</option>
                    <option value={2}>2 - Descerebração</option>
                    <option value={1}>1 - Ausente</option>
                  </select>
                </div>
              </div>
              <div
                id="calc-gcs-out"
                className="p-3.5 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50 font-mono font-extrabold tabular-nums"
              >
                {gcsRes.text}
              </div>
            </div>
          )}

          {tab === 'sodium' && (
            <div className="space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                Sódio Corrigido pela Glicemia (Fórmula de Katz)
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="na-val" className="block font-bold mb-1">
                    Sódio Medido (mEq/L)
                  </label>
                  <input
                    id="na-val"
                    type="number"
                    value={naVal}
                    onChange={(e) => setNaVal(parseFloat(e.target.value) || 0)}
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="na-glu" className="block font-bold mb-1">
                    Glicemia / HGT (mg/dL)
                  </label>
                  <input
                    id="na-glu"
                    type="number"
                    value={naGlu}
                    onChange={(e) => setNaGlu(parseFloat(e.target.value) || 0)}
                    className="w-full h-9 px-3 rounded-xl bg-clinical-subtle dark:bg-clinical-darkBg border border-clinical-border dark:border-clinical-darkBorder tabular-nums"
                  />
                </div>
              </div>
              <div
                id="calc-na-out"
                className="p-3.5 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50 font-mono font-extrabold tabular-nums"
              >
                {sodiumText}
              </div>
            </div>
          )}

          {tab === 'ped' && (
            <div className="space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white tabular-nums">
                Holliday-Segar &amp; Hidratação Dengue ({patientWeight || 70} kg)
              </h3>
              <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-950/30 border border-brand-200 dark:border-brand-800/50 space-y-1.5 font-mono tabular-nums">
                <div>
                  <strong>Holliday-Segar (24h):</strong> {pedRes.holliday24h} mL/24h ({pedRes.hollidayRate} mL/h)
                </div>
                <div>
                  <strong>Dengue Grupos A/B (60 mL/kg/dia):</strong> {pedRes.dengueABTotal} mL/dia ({pedRes.dengueABSro} mL SRO + {pedRes.dengueABLiquids} mL líquidos)
                </div>
                <div>
                  <strong>Dengue Grupo C (10 mL/kg 1ªh):</strong> {pedRes.dengueC} mL IV na 1ª hora
                </div>
                <div>
                  <strong>Dengue Grupo D (20 mL/kg 20 min):</strong> {pedRes.dengueD} mL IV em 20 minutos
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
