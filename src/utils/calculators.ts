// ============================================================================
// Calculadoras clínicas — funções puras (sem React), com fontes citadas.
// Infusão de vasoativos/sedativos, gotejamento, dose pediátrica, IG/DPP,
// IMC/superfície corporal, eletrólitos, PAM e Holliday-Segar com a solução
// de manutenção montada (SG 5% + NaCl 20% + KCl 19,1%).
// ============================================================================

// ---------------------------------------------------------------------------
// Infusão contínua (bomba): dose <-> mL/h com concentração editável
// ---------------------------------------------------------------------------

/** Unidades de dose suportadas na conversão para mL/h. */
export type InfusionDoseUnit =
  | 'mcg/kg/min'
  | 'mcg/kg/h'
  | 'mg/kg/h'
  | 'mcg/min'
  | 'mg/h'
  | 'unidades/min'
  | 'unidades/h';

export const INFUSION_UNIT_LABELS: Record<InfusionDoseUnit, string> = {
  'mcg/kg/min': 'mcg/kg/min',
  'mcg/kg/h': 'mcg/kg/h',
  'mg/kg/h': 'mg/kg/h',
  'mcg/min': 'mcg/min',
  'mg/h': 'mg/h',
  'unidades/min': 'unidades/min',
  'unidades/h': 'unidades/h',
};

export interface InfusionDrug {
  id: string;
  name: string;
  /** Unidade de dose usual do fármaco. */
  defaultUnit: InfusionDoseUnit;
  /** Concentração padrão sugerida, na unidade de massa da dose por mL. */
  defaultConcentration: number;
  /** Rótulo da concentração, ex.: "mcg/mL (16 mg em 250 mL)". */
  concentrationLabel: string;
  /** Dose inicial sugerida no formulário (dentro da faixa usual). */
  defaultDose: number;
  /** Faixa usual de referência — titular sempre pelo efeito/protocolo local. */
  usualRange: string;
  source: string;
}

// Concentrações-padrão usuais de bomba; todas editáveis na tela. As faixas são
// de referência para conferência, não prescrição: titular pelo efeito clínico.
export const INFUSION_DRUGS: InfusionDrug[] = [
  {
    id: 'noradrenalina',
    name: 'Noradrenalina',
    defaultUnit: 'mcg/kg/min',
    defaultConcentration: 64,
    concentrationLabel: 'mcg/mL (16 mg em 250 mL)',
    defaultDose: 0.1,
    usualRange: 'Usual 0,05–0,5 mcg/kg/min, titular para PAM ≥ 65 mmHg',
    source: 'Surviving Sepsis Campaign 2021 (Evans L et al. Crit Care Med. 2021;49:e1063-e1143).',
  },
  {
    id: 'adrenalina',
    name: 'Adrenalina (infusão)',
    defaultUnit: 'mcg/kg/min',
    defaultConcentration: 64,
    concentrationLabel: 'mcg/mL (16 mg em 250 mL)',
    defaultDose: 0.05,
    usualRange: 'Usual 0,01–0,1 mcg/kg/min em choque, titular pelo efeito',
    source: 'Surviving Sepsis Campaign 2021; bula FDA epinephrine injection.',
  },
  {
    id: 'dopamina',
    name: 'Dopamina',
    defaultUnit: 'mcg/kg/min',
    defaultConcentration: 1600,
    concentrationLabel: 'mcg/mL (400 mg em 250 mL)',
    defaultDose: 5,
    usualRange: 'Usual 5–20 mcg/kg/min (efeito dose-dependente)',
    source: 'Bula FDA dopamine hydrochloride injection.',
  },
  {
    id: 'dobutamina',
    name: 'Dobutamina',
    defaultUnit: 'mcg/kg/min',
    defaultConcentration: 1000,
    concentrationLabel: 'mcg/mL (250 mg em 250 mL)',
    defaultDose: 5,
    usualRange: 'Usual 2,5–10 mcg/kg/min (até 20 em casos selecionados)',
    source: 'Bula FDA dobutamine injection.',
  },
  {
    id: 'vasopressina',
    name: 'Vasopressina',
    defaultUnit: 'unidades/min',
    defaultConcentration: 0.2,
    concentrationLabel: 'unidades/mL (20 unidades em 100 mL)',
    defaultDose: 0.03,
    usualRange: 'Usual 0,01–0,04 unidades/min (dose fixa, sem titular por peso)',
    source: 'Surviving Sepsis Campaign 2021; bula FDA vasopressin injection.',
  },
  {
    id: 'midazolam',
    name: 'Midazolam',
    defaultUnit: 'mg/h',
    defaultConcentration: 1,
    concentrationLabel: 'mg/mL (50 mg em 50 mL)',
    defaultDose: 3,
    usualRange: 'Usual 1–10 mg/h em sedação contínua, titular pela escala de sedação',
    source: 'PADIS Guidelines (Devlin JW et al. Crit Care Med. 2018;46:e825-e873); bula FDA midazolam.',
  },
  {
    id: 'fentanil',
    name: 'Fentanil',
    defaultUnit: 'mcg/kg/h',
    defaultConcentration: 50,
    concentrationLabel: 'mcg/mL (2.500 mcg em 50 mL)',
    defaultDose: 1,
    usualRange: 'Usual 0,5–3 mcg/kg/h em analgesia/sedação contínua',
    source: 'PADIS Guidelines 2018; bula FDA fentanyl citrate injection.',
  },
  {
    id: 'propofol',
    name: 'Propofol',
    defaultUnit: 'mcg/kg/min',
    defaultConcentration: 10000,
    concentrationLabel: 'mcg/mL (10 mg/mL, frasco puro)',
    defaultDose: 20,
    usualRange: 'Sedação usual 5–50 mcg/kg/min; vigiar triglicerídeos e PRIS em dose alta/prolongada',
    source: 'PADIS Guidelines 2018; bula FDA propofol injectable emulsion.',
  },
  {
    id: 'cetamina',
    name: 'Cetamina (infusão)',
    defaultUnit: 'mg/kg/h',
    defaultConcentration: 10,
    concentrationLabel: 'mg/mL (500 mg em 50 mL)',
    defaultDose: 0.2,
    usualRange: 'Analgesia/sedação adjuvante usual 0,1–0,5 mg/kg/h',
    source: 'PADIS Guidelines 2018; bula FDA ketamine hydrochloride injection.',
  },
];

/**
 * Converte dose de infusão para velocidade da bomba (mL/h).
 * `concentrationPerMl` deve estar na mesma massa da dose (mcg, mg ou
 * unidades) por mL. Retorna NaN para entradas inválidas.
 */
export function doseToMlPerHour(input: {
  dose: number;
  unit: InfusionDoseUnit;
  weightKg: number;
  concentrationPerMl: number;
}): number {
  const { dose, unit, weightKg, concentrationPerMl } = input;
  if (dose < 0 || concentrationPerMl <= 0) return NaN;
  const porPeso = unit.includes('/kg/');
  if (porPeso && weightKg <= 0) return NaN;
  // Massa total por hora, na unidade da concentração.
  let massaPorHora: number;
  switch (unit) {
    case 'mcg/kg/min':
    case 'mcg/min':
      massaPorHora = dose * (porPeso ? weightKg : 1) * 60;
      break;
    case 'unidades/min':
      massaPorHora = dose * 60;
      break;
    default: // unidades já por hora
      massaPorHora = dose * (porPeso ? weightKg : 1);
      break;
  }
  return massaPorHora / concentrationPerMl;
}

/** Conversão inversa: velocidade da bomba (mL/h) para dose. */
export function mlPerHourToDose(input: {
  mlPerHour: number;
  unit: InfusionDoseUnit;
  weightKg: number;
  concentrationPerMl: number;
}): number {
  const { mlPerHour, unit, weightKg, concentrationPerMl } = input;
  if (mlPerHour < 0 || concentrationPerMl <= 0) return NaN;
  const porPeso = unit.includes('/kg/');
  if (porPeso && weightKg <= 0) return NaN;
  const massaPorHora = mlPerHour * concentrationPerMl;
  switch (unit) {
    case 'mcg/kg/min':
    case 'mcg/min':
      return massaPorHora / ((porPeso ? weightKg : 1) * 60);
    case 'unidades/min':
      return massaPorHora / 60;
    default:
      return massaPorHora / (porPeso ? weightKg : 1);
  }
}

// ---------------------------------------------------------------------------
// Gotejamento (equipo macrogotas 20 gotas/mL; microgotas 60 gotas/mL)
// ---------------------------------------------------------------------------

export interface DripResult {
  mlPerHour: number;
  /** Macrogotas por minuto (20 gotas = 1 mL). */
  gotasPorMin: number;
  /** Microgotas por minuto (60 microgotas = 1 mL). */
  microgotasPorMin: number;
}

export function calcDrip(volumeMl: number, horas: number): DripResult {
  if (volumeMl <= 0 || horas <= 0) {
    return { mlPerHour: NaN, gotasPorMin: NaN, microgotasPorMin: NaN };
  }
  const mlPerHour = volumeMl / horas;
  return {
    mlPerHour,
    gotasPorMin: mlPerHour / 3, // (mL/h × 20 gotas/mL) / 60 min
    microgotasPorMin: mlPerHour, // (mL/h × 60 microgotas/mL) / 60 min
  };
}

/** Volume/tempo a partir de uma velocidade em gotas/min (macrogotas). */
export function dripFromGotas(gotasPorMin: number, volumeMl: number) {
  if (gotasPorMin <= 0 || volumeMl <= 0) return { mlPerHour: NaN, horas: NaN };
  const mlPerHour = gotasPorMin * 3;
  return { mlPerHour, horas: volumeMl / mlPerHour };
}

// ---------------------------------------------------------------------------
// Dose pediátrica por peso
// ---------------------------------------------------------------------------

export interface PediatricDoseResult {
  mgPorDose: number;
  mlPorDose: number;
  mgPorDia: number;
  /** Verdadeiro quando a dose foi limitada pelo teto informado. */
  limitadaPeloTeto: boolean;
}

export function calcPediatricDose(input: {
  pesoKg: number;
  mgPorKgPorDose: number;
  concentracaoMgPorMl: number;
  dosesPorDia?: number;
  tetoMgPorDose?: number;
}): PediatricDoseResult {
  const { pesoKg, mgPorKgPorDose, concentracaoMgPorMl } = input;
  const dosesPorDia = input.dosesPorDia ?? 1;
  if (pesoKg <= 0 || mgPorKgPorDose < 0 || concentracaoMgPorMl <= 0) {
    return { mgPorDose: NaN, mlPorDose: NaN, mgPorDia: NaN, limitadaPeloTeto: false };
  }
  const bruta = pesoKg * mgPorKgPorDose;
  const teto = input.tetoMgPorDose;
  const limitada = teto !== undefined && teto > 0 && bruta > teto;
  const mgPorDose = limitada ? teto : bruta;
  return {
    mgPorDose,
    mlPorDose: mgPorDose / concentracaoMgPorMl,
    mgPorDia: mgPorDose * dosesPorDia,
    limitadaPeloTeto: limitada,
  };
}

// ---------------------------------------------------------------------------
// Idade gestacional e data provável do parto
// ---------------------------------------------------------------------------

export interface GestationalAgeResult {
  valid: boolean;
  semanas: number;
  dias: number;
  /** DPP formatada pt-BR (dd/mm/aaaa). */
  dpp: string;
  trimestre: string;
}

function trimestreLabel(semanas: number): string {
  if (semanas < 14) return '1º trimestre';
  if (semanas < 28) return '2º trimestre';
  return '3º trimestre';
}

function meiaNoiteLocal(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0);
}

/** IG/DPP pela DUM (regra de Naegele: DPP = DUM + 280 dias). */
export function calcGestationalAgeFromLmp(
  dumIso: string,
  referencia: Date = new Date()
): GestationalAgeResult {
  const invalido = { valid: false, semanas: 0, dias: 0, dpp: '', trimestre: '' };
  if (!dumIso) return invalido;
  const dum = new Date(`${dumIso}T12:00:00`);
  if (Number.isNaN(dum.getTime())) return invalido;
  const diffDias = Math.floor(
    (meiaNoiteLocal(referencia).getTime() - dum.getTime()) / 86400000
  );
  if (diffDias < 0) return invalido;
  const semanas = Math.floor(diffDias / 7);
  const dpp = new Date(dum.getTime() + 280 * 86400000);
  return {
    valid: true,
    semanas,
    dias: diffDias % 7,
    dpp: dpp.toLocaleDateString('pt-BR'),
    trimestre: trimestreLabel(semanas),
  };
}

/** IG/DPP a partir de ultrassom com IG conhecida na data do exame. */
export function calcGestationalAgeFromUltrasound(
  dataUsgIso: string,
  semanasNoUsg: number,
  diasNoUsg: number,
  referencia: Date = new Date()
): GestationalAgeResult {
  const invalido = { valid: false, semanas: 0, dias: 0, dpp: '', trimestre: '' };
  if (!dataUsgIso || !Number.isFinite(semanasNoUsg) || semanasNoUsg < 0) return invalido;
  const usg = new Date(`${dataUsgIso}T12:00:00`);
  if (Number.isNaN(usg.getTime())) return invalido;
  const decorridos = Math.floor(
    (meiaNoiteLocal(referencia).getTime() - usg.getTime()) / 86400000
  );
  if (decorridos < 0) return invalido;
  const totalDias = semanasNoUsg * 7 + (diasNoUsg || 0) + decorridos;
  const semanas = Math.floor(totalDias / 7);
  const dpp = new Date(meiaNoiteLocal(referencia).getTime() + (280 - totalDias) * 86400000);
  return {
    valid: true,
    semanas,
    dias: totalDias % 7,
    dpp: dpp.toLocaleDateString('pt-BR'),
    trimestre: trimestreLabel(semanas),
  };
}

// ---------------------------------------------------------------------------
// IMC, superfície corporal e PAM
// ---------------------------------------------------------------------------

export function calcBmi(pesoKg: number, alturaM: number): { imc: number; faixa: string } {
  if (pesoKg <= 0 || alturaM <= 0) return { imc: NaN, faixa: '—' };
  const imc = pesoKg / (alturaM * alturaM);
  const faixa =
    imc < 18.5
      ? 'Baixo peso'
      : imc < 25
        ? 'Eutrofia'
        : imc < 30
          ? 'Sobrepeso'
          : imc < 35
            ? 'Obesidade grau I'
            : imc < 40
              ? 'Obesidade grau II'
              : 'Obesidade grau III';
  return { imc, faixa };
}

/** Superfície corporal por Mosteller (m²) — a mais usada à beira-leito. */
export function calcBsaMosteller(pesoKg: number, alturaCm: number): number {
  if (pesoKg <= 0 || alturaCm <= 0) return NaN;
  return Math.sqrt((pesoKg * alturaCm) / 3600);
}

/** Superfície corporal por Du Bois & Du Bois (m²). */
export function calcBsaDuBois(pesoKg: number, alturaCm: number): number {
  if (pesoKg <= 0 || alturaCm <= 0) return NaN;
  return 0.007184 * Math.pow(alturaCm, 0.725) * Math.pow(pesoKg, 0.425);
}

/** Pressão arterial média: PAD + (PAS − PAD)/3. */
export function calcMeanArterialPressure(pas: number, pad: number): number {
  if (pas <= 0 || pad <= 0) return NaN;
  return (pas + 2 * pad) / 3;
}

// ---------------------------------------------------------------------------
// Eletrólitos e equilíbrio ácido-base
// ---------------------------------------------------------------------------

/**
 * Sódio corrigido pela hiperglicemia.
 * Katz (1973): +1,6 mEq/L a cada 100 mg/dL de glicose acima de 100.
 * Hillier (1999): +2,4 mEq/L a cada 100 mg/dL — mais fiel com glicose > 400.
 */
export function calcCorrectedSodium(sodio: number, glicose: number) {
  const excesso = Math.max(0, glicose - 100) / 100;
  return {
    katz: sodio + 1.6 * excesso,
    hillier: sodio + 2.4 * excesso,
  };
}

/**
 * Déficit de sódio (mEq) = água corporal total × (Na alvo − Na atual).
 * Fator de água corporal: 0,6 homem adulto, 0,5 mulher/idoso, 0,45 idosa.
 */
export function calcSodiumDeficit(input: {
  pesoKg: number;
  sodioAtual: number;
  sodioAlvo: number;
  fatorAguaCorporal: number;
}): { aguaCorporalTotalL: number; deficitMeq: number } {
  const agua = input.pesoKg * input.fatorAguaCorporal;
  return {
    aguaCorporalTotalL: agua,
    deficitMeq: agua * (input.sodioAlvo - input.sodioAtual),
  };
}

/** Déficit de água livre (L) na hipernatremia: ACT × (Na atual/140 − 1). */
export function calcFreeWaterDeficit(
  pesoKg: number,
  sodioAtual: number,
  fatorAguaCorporal: number
): number {
  if (pesoKg <= 0 || sodioAtual <= 0) return NaN;
  return pesoKg * fatorAguaCorporal * (sodioAtual / 140 - 1);
}

/**
 * Déficit corporal total estimado de potássio na hipocalemia.
 * Regra prática: cada queda de 1 mEq/L no K sérico corresponde a um déficit
 * total aproximado de 200–400 mEq (maior quanto mais baixo o K). É estimativa
 * para planejar reposição lenta e monitorada, não dose única.
 */
export function calcPotassiumDeficit(kAtual: number, kAlvo = 4.0) {
  const queda = Math.max(0, kAlvo - kAtual);
  return {
    deficitMinMeq: queda * 200,
    deficitMaxMeq: queda * 400,
  };
}

/** Cálcio corrigido pela albumina: Ca + 0,8 × (4,0 − albumina g/dL). */
export function calcCorrectedCalcium(calcioTotal: number, albumina: number): number {
  return calcioTotal + 0.8 * (4.0 - albumina);
}

/** Ânion gap = Na − (Cl + HCO₃); corrigido: + 2,5 × (4,0 − albumina). */
export function calcAnionGap(
  sodio: number,
  cloro: number,
  bicarbonato: number,
  albumina?: number
) {
  const gap = sodio - (cloro + bicarbonato);
  const corrigido =
    albumina !== undefined && albumina > 0 ? gap + 2.5 * (4.0 - albumina) : gap;
  return { anionGap: gap, anionGapCorrigido: corrigido };
}

/**
 * Osmolaridade plasmática calculada (mOsm/kg) com ureia em mg/dL:
 * 2×Na + glicose/18 + ureia/6. Osmolaridade efetiva exclui a ureia.
 */
export function calcOsmolarity(sodio: number, glicose: number, ureia: number) {
  const efetiva = 2 * sodio + glicose / 18;
  return { total: efetiva + ureia / 6, efetiva };
}

// ---------------------------------------------------------------------------
// Holliday-Segar — manutenção hídrica pediátrica + solução montada
// ---------------------------------------------------------------------------

/** NaCl 20%: 200 mg/mL ÷ 58,44 mg/mmol ≈ 3,42 mEq/mL de Na⁺. */
export const NACL_20_MEQ_POR_ML = 3.42;
/** KCl 19,1%: 191 mg/mL ÷ 74,55 mg/mmol ≈ 2,56 mEq/mL de K⁺. */
export const KCL_191_MEQ_POR_ML = 2.56;

export interface HollidaySegarInput {
  pesoKg: number;
  /** Necessidade de sódio (padrão usual 3 mEq/kg/dia). */
  sodioMeqKgDia?: number;
  /** Necessidade de potássio (padrão usual 2 mEq/kg/dia). */
  potassioMeqKgDia?: number;
  /** Concentração da glicose do soro base (padrão 5%). */
  glicosePercentual?: number;
  /** Teto de volume diário (padrão clássico 2.500 mL/dia). */
  tetoMlDia?: number;
}

export interface HollidaySegarResult {
  volume24hMl: number;
  velocidadeMlH: number;
  /** Verdadeiro se o teto diário limitou o volume da fórmula. */
  limitadoPeloTeto: boolean;
  sodioTotalMeq: number;
  potassioTotalMeq: number;
  /** Volume de NaCl 20% a acrescentar (mL). */
  nacl20Ml: number;
  /** Volume de KCl 19,1% a acrescentar (mL). */
  kcl191Ml: number;
  /** Volume de soro glicosado para completar (q.s.p.). */
  soroGlicosadoMl: number;
  glicosePercentual: number;
  /** Concentrações finais na solução montada. */
  sodioFinalMeqL: number;
  potassioFinalMeqL: number;
  /** Taxa de infusão de glicose (mg/kg/min). */
  girMgKgMin: number;
  /** Alertas de concentração/tonicidade para conferência. */
  alertas: string[];
  /** Prescrição da solução em texto, pronta para copiar. */
  prescricao: string;
}

/** Volume de manutenção em 24 h pela regra 100/50/20 (Holliday & Segar, 1957). */
export function hollidaySegarVolume24h(pesoKg: number): number {
  if (pesoKg <= 0) return NaN;
  if (pesoKg <= 10) return pesoKg * 100;
  if (pesoKg <= 20) return 1000 + (pesoKg - 10) * 50;
  return 1500 + (pesoKg - 20) * 20;
}

const fmt1 = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const fmt0 = (v: number) =>
  v.toLocaleString('pt-BR', { maximumFractionDigits: 0 });

/**
 * Monta a solução de manutenção: volume por Holliday-Segar e eletrólitos
 * pelas necessidades usuais, convertidos para NaCl 20% e KCl 19,1% em
 * soro glicosado q.s.p., com concentrações finais, GIR e alertas.
 *
 * Fontes: Holliday MA, Segar WE. Pediatrics. 1957;19:823-832 (regra
 * 100/50/20; necessidades usuais Na 3 e K 2 mEq/kg/dia); Feld LG et al.
 * Pediatrics. 2018;142:e20183083 (AAP: manutenção isotônica dos 28 dias aos
 * 18 anos — soluções hipotônicas aumentam o risco de hiponatremia);
 * Sociedade Brasileira de Pediatria, documentos de fluidoterapia pediátrica.
 */
export function calcHollidaySegarSolution(
  input: HollidaySegarInput
): HollidaySegarResult {
  const peso = input.pesoKg;
  const naKg = input.sodioMeqKgDia ?? 3;
  const kKg = input.potassioMeqKgDia ?? 2;
  const glicosePct = input.glicosePercentual ?? 5;
  const teto = input.tetoMlDia ?? 2500;

  const volumeBruto = hollidaySegarVolume24h(peso);
  const limitado = Number.isFinite(volumeBruto) && volumeBruto > teto;
  const volume = limitado ? teto : volumeBruto;
  const velocidade = volume / 24;

  const sodioTotal = peso * naKg;
  const potassioTotal = peso * kKg;
  const naclMl = sodioTotal / NACL_20_MEQ_POR_ML;
  const kclMl = potassioTotal / KCL_191_MEQ_POR_ML;
  const soroMl = Math.max(0, volume - naclMl - kclMl);

  const sodioFinal = volume > 0 ? sodioTotal / (volume / 1000) : NaN;
  const potassioFinal = volume > 0 ? potassioTotal / (volume / 1000) : NaN;
  // GIR: mL/h × (glicose % × 10 mg/mL) ÷ (60 min × peso kg)
  const gir = peso > 0 ? (velocidade * glicosePct * 10) / (60 * peso) : NaN;

  const alertas: string[] = [];
  if (limitado) {
    alertas.push(
      `Volume limitado ao teto de ${fmt0(teto)} mL/dia (a fórmula daria ${fmt0(volumeBruto)} mL/dia).`
    );
  }
  if (Number.isFinite(sodioFinal) && sodioFinal < 130) {
    alertas.push(
      `Solução hipotônica (Na final ${fmt0(sodioFinal)} mEq/L): a AAP recomenda manutenção isotônica dos 28 dias aos 18 anos pelo risco de hiponatremia — reavaliar a concentração de sódio conforme o caso.`
    );
  }
  if (Number.isFinite(potassioFinal) && potassioFinal > 40) {
    alertas.push(
      `K final ${fmt0(potassioFinal)} mEq/L acima de 40 mEq/L: conferir via de acesso, velocidade e monitorização antes de infundir.`
    );
  }
  if (Number.isFinite(gir) && (gir < 2 || gir > 8)) {
    alertas.push(
      `Taxa de infusão de glicose de ${fmt1(gir)} mg/kg/min fora da faixa usual de manutenção — conferir glicemia e concentração do soro.`
    );
  }
  alertas.push(
    'Não iniciar potássio sem diurese estabelecida e função renal conhecida; ajustar por eletrólitos seriados.'
  );

  const prescricao = [
    `SOLUÇÃO DE MANUTENÇÃO (HOLLIDAY-SEGAR) — PESO ${fmt1(peso)} KG`,
    `SORO GLICOSADO ${fmt1(glicosePct)}% ............ ${fmt1(soroMl)} ML`,
    `NACL 20% (${fmt1(sodioTotal)} MEQ DE NA) ...... ${fmt1(naclMl)} ML`,
    `KCL 19,1% (${fmt1(potassioTotal)} MEQ DE K) .... ${fmt1(kclMl)} ML`,
    `VOLUME TOTAL: ${fmt0(volume)} ML EM 24 H — INFUNDIR A ${fmt1(velocidade)} ML/H IV`,
    `CONCENTRAÇÃO FINAL: NA ${fmt0(sodioFinal)} MEQ/L | K ${fmt0(potassioFinal)} MEQ/L | GLICOSE ${fmt1(glicosePct)}% (GIR ${fmt1(gir)} MG/KG/MIN)`,
  ].join('\n');

  return {
    volume24hMl: volume,
    velocidadeMlH: velocidade,
    limitadoPeloTeto: limitado,
    sodioTotalMeq: sodioTotal,
    potassioTotalMeq: potassioTotal,
    nacl20Ml: naclMl,
    kcl191Ml: kclMl,
    soroGlicosadoMl: soroMl,
    glicosePercentual: glicosePct,
    sodioFinalMeqL: sodioFinal,
    potassioFinalMeqL: potassioFinal,
    girMgKgMin: gir,
    alertas,
    prescricao,
  };
}
