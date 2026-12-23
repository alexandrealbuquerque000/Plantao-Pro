// ============================================================================
// Análise de gasometria arterial — função pura (sem React), com fontes.
// Passo a passo clássico: pH → distúrbio primário → compensação esperada →
// ânion gap (corrigido pela albumina) → delta ratio/delta-delta →
// distúrbios mistos → oxigenação (P/F e gradiente A–a) → conduta resumida.
//
// Fontes: Berend K, de Vries APJ, Gans ROB. Physiological approach to
// assessment of acid–base disturbances. N Engl J Med. 2014;371:1434-1445;
// Adrogué HJ, Madias NE. Management of life-threatening acid-base disorders.
// N Engl J Med. 1998;338:26-34 e 107-111; Winter RW (fórmula de Winter,
// 1967); ARDS Definition Task Force. JAMA. 2012;307:2526-2533 (Berlim, P/F).
// É apoio à interpretação: não substitui o contexto clínico nem gasometrias
// seriadas; conferir sempre valores, unidade e amostra (arterial × venosa).
// ============================================================================

export interface GasometriaInput {
  ph: number;
  /** PaCO2 em mmHg. */
  paco2: number;
  /** HCO3 em mEq/L (mmol/L). */
  hco3: number;
  sodio?: number;
  cloro?: number;
  /** Albumina em g/dL. */
  albumina?: number;
  /** Lactato em mmol/L. */
  lactato?: number;
  /** PaO2 em mmHg. */
  pao2?: number;
  /** FiO2 como fração (0,21–1,0). Valores > 1 são tratados como %. */
  fio2?: number;
  /** Idade em anos (opcional; gradiente A–a esperado ≈ idade/4 + 4). */
  idade?: number;
}

export interface GasometriaResult {
  valido: boolean;
  /** Ex.: "Acidemia" / "Alcalemia" / "pH normal". */
  estadoPh: string;
  disturbioPrimario: string;
  /** Compensação esperada calculada e se a observada está adequada. */
  compensacao: string;
  compensacaoAdequada: boolean | null;
  anionGap: number | null;
  anionGapCorrigido: number | null;
  deltaRatio: number | null;
  deltaDelta: number | null;
  /** HCO3 corrigido pelo excesso de ânion gap (delta-delta). */
  hco3Corrigido: number | null;
  /** Distúrbios mistos detectados (lista; vazia se nenhum). */
  disturbiosMistos: string[];
  /** Relação PaO2/FiO2, se PaO2 e FiO2 informadas. */
  relacaoPF: number | null;
  oxigenacao: string;
  gradienteAa: number | null;
  gradienteAaEsperado: number | null;
  lactatoInterpretacao: string | null;
  /** Interpretação passo a passo, em pt-BR. */
  passos: string[];
  /** Conduta sugerida resumida (genérica, ajustar ao caso). */
  conduta: string[];
  /** Texto copiável em CAIXA ALTA para o prontuário. */
  textoCopiavel: string;
  fonte: string;
}

export const GASOMETRIA_FONTE =
  'Berend K et al. N Engl J Med. 2014;371:1434-1445; Adrogué HJ, Madias NE. N Engl J Med. 1998;338:26-34; fórmula de Winter (1967); ARDS Definition Task Force (Berlim). JAMA. 2012;307:2526-2533.';

const f1 = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const f0 = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
const f2 = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const finito = (v: number | undefined): v is number =>
  v !== undefined && Number.isFinite(v);

/** PaCO2 esperada na acidose metabólica (Winter): 1,5 × HCO3 + 8 ± 2. */
export function paco2EsperadaWinter(hco3: number): { esperado: number; min: number; max: number } {
  const esperado = 1.5 * hco3 + 8;
  return { esperado, min: esperado - 2, max: esperado + 2 };
}

/** PaCO2 esperada na alcalose metabólica: 40 + 0,7 × (HCO3 − 24) ± 5. */
export function paco2EsperadaAlcaloseMetabolica(hco3: number) {
  const esperado = 40 + 0.7 * (hco3 - 24);
  return { esperado, min: esperado - 5, max: esperado + 5 };
}

/**
 * HCO3 esperado nos distúrbios respiratórios:
 * acidose aguda +1 / crônica +3,5 por 10 mmHg de PaCO2 acima de 40;
 * alcalose aguda −2 / crônica −4,5 por 10 mmHg abaixo de 40.
 */
export function hco3EsperadoRespiratorio(paco2: number, cronico: boolean): number {
  const delta = (paco2 - 40) / 10;
  if (paco2 >= 40) return 24 + delta * (cronico ? 3.5 : 1);
  return 24 + delta * (cronico ? 4.5 : 2);
}

export function analisarGasometria(input: GasometriaInput): GasometriaResult {
  const { ph, paco2, hco3 } = input;
  const invalido: GasometriaResult = {
    valido: false,
    estadoPh: '—',
    disturbioPrimario: 'Informe pH, PaCO2 e HCO3 válidos.',
    compensacao: '',
    compensacaoAdequada: null,
    anionGap: null,
    anionGapCorrigido: null,
    deltaRatio: null,
    deltaDelta: null,
    hco3Corrigido: null,
    disturbiosMistos: [],
    relacaoPF: null,
    oxigenacao: '',
    gradienteAa: null,
    gradienteAaEsperado: null,
    lactatoInterpretacao: null,
    passos: [],
    conduta: [],
    textoCopiavel: '',
    fonte: GASOMETRIA_FONTE,
  };
  if (
    !Number.isFinite(ph) || ph < 6.5 || ph > 8.0 ||
    !Number.isFinite(paco2) || paco2 <= 0 ||
    !Number.isFinite(hco3) || hco3 <= 0
  ) {
    return invalido;
  }

  const passos: string[] = [];
  const mistos: string[] = [];
  const conduta: string[] = [];

  // 1) pH ------------------------------------------------------------------
  const estadoPh = ph < 7.35 ? 'Acidemia' : ph > 7.45 ? 'Alcalemia' : 'pH normal';
  passos.push(
    `1. pH ${f2(ph)}: ${estadoPh.toLowerCase()} (referência 7,35–7,45).`
  );
  if (ph < 7.1) passos.push('   Acidemia grave (pH < 7,10): risco hemodinâmico — tratar a causa com urgência e reavaliar de perto.');
  if (ph > 7.6) passos.push('   Alcalemia grave (pH > 7,60): risco de arritmia/convulsão — tratar a causa com urgência.');

  // 2) Distúrbio primário ---------------------------------------------------
  const metabolicoAcido = hco3 < 22;
  const metabolicoAlcalino = hco3 > 26;
  const respiratorioAcido = paco2 > 45;
  const respiratorioAlcalino = paco2 < 35;

  let primario: string;
  let tipo: 'acidose-metabolica' | 'alcalose-metabolica' | 'acidose-respiratoria' | 'alcalose-respiratoria' | 'normal' | 'misto';
  if (ph < 7.35) {
    if (metabolicoAcido && respiratorioAcido) {
      tipo = 'misto';
      primario = 'Acidose metabólica + acidose respiratória (distúrbio misto)';
      mistos.push('Acidose metabólica associada à acidose respiratória: o pulmão não está compensando — pensar em fadiga ventilatória, depressão do SNC ou doença pulmonar grave.');
    } else if (metabolicoAcido) {
      tipo = 'acidose-metabolica';
      primario = 'Acidose metabólica primária';
    } else if (respiratorioAcido) {
      tipo = 'acidose-respiratoria';
      primario = 'Acidose respiratória primária';
    } else {
      tipo = 'misto';
      primario = 'Acidemia sem componente dominante claro — conferir valores/amostra e distúrbio misto';
    }
  } else if (ph > 7.45) {
    if (metabolicoAlcalino && respiratorioAlcalino) {
      tipo = 'misto';
      primario = 'Alcalose metabólica + alcalose respiratória (distúrbio misto)';
      mistos.push('Alcalose metabólica associada à alcalose respiratória: hiperventilação além da compensação — pensar em dor, ansiedade, sepse inicial, TEP, hipóxia ou estímulo central.');
    } else if (metabolicoAlcalino) {
      tipo = 'alcalose-metabolica';
      primario = 'Alcalose metabólica primária';
    } else if (respiratorioAlcalino) {
      tipo = 'alcalose-respiratoria';
      primario = 'Alcalose respiratória primária';
    } else {
      tipo = 'misto';
      primario = 'Alcalemia sem componente dominante claro — conferir valores/amostra e distúrbio misto';
    }
  } else if ((metabolicoAcido && respiratorioAlcalino) || (metabolicoAlcalino && respiratorioAcido)) {
    tipo = 'misto';
    primario = 'pH normal com distúrbio misto compensado (metabólico + respiratório em sentidos opostos)';
    mistos.push('pH normal não exclui distúrbio grave: HCO3 e PaCO2 alterados em sentidos opostos indicam distúrbio misto ou compensação completa — interpretar pela compensação esperada e pelo ânion gap.');
  } else {
    tipo = 'normal';
    primario = 'Sem distúrbio ácido-base evidente';
  }
  passos.push(`2. PaCO2 ${f0(paco2)} mmHg (35–45) e HCO3 ${f1(hco3)} mEq/L (22–26): ${primario}.`);

  // 3) Compensação esperada -------------------------------------------------
  let compensacao = '';
  let compensacaoAdequada: boolean | null = null;
  // pH normal com PaCO2 e HCO3 deslocados no mesmo sentido = distúrbio
  // respiratório crônico compensado (ex.: DPOC retentor): a compensação
  // renal esperada é a referência, não a metabólica.
  const respiratorioCompensado =
    tipo === 'misto' && ph >= 7.35 && ph <= 7.45 &&
    ((respiratorioAcido && metabolicoAlcalino) || (respiratorioAlcalino && metabolicoAcido));
  if (respiratorioCompensado) {
    const agudo = hco3EsperadoRespiratorio(paco2, false);
    const cronico = hco3EsperadoRespiratorio(paco2, true);
    const lo = Math.min(agudo, cronico) - 2;
    const hi = Math.max(agudo, cronico) + 2;
    compensacaoAdequada = hco3 >= lo && hco3 <= hi;
    compensacao = `HCO3 esperado: agudo ${f1(agudo)} / crônico ${f1(cronico)} mEq/L (±2); observado ${f1(hco3)} mEq/L.`;
    if (hco3 > hi) mistos.push('HCO3 acima do esperado para compensação renal: alcalose metabólica associada.');
    else if (hco3 < lo) mistos.push('HCO3 abaixo do esperado para compensação renal: acidose metabólica associada.');
  } else if (tipo === 'acidose-metabolica' || (tipo === 'misto' && metabolicoAcido)) {
    const w = paco2EsperadaWinter(hco3);
    compensacaoAdequada = paco2 >= w.min && paco2 <= w.max;
    compensacao = `Winter: PaCO2 esperada ${f0(w.esperado)} mmHg (${f0(w.min)}–${f0(w.max)}); observada ${f0(paco2)} mmHg.`;
    if (paco2 > w.max) {
      mistos.push('PaCO2 acima da esperada por Winter: acidose respiratória associada (hipoventilação/fadiga) — avaliar via aérea e ventilação.');
    } else if (paco2 < w.min) {
      mistos.push('PaCO2 abaixo da esperada por Winter: alcalose respiratória associada (hiperventilação além da compensação).');
    }
  } else if (tipo === 'alcalose-metabolica' || (tipo === 'misto' && metabolicoAlcalino)) {
    const e = paco2EsperadaAlcaloseMetabolica(hco3);
    compensacaoAdequada = paco2 >= e.min && paco2 <= e.max;
    compensacao = `PaCO2 esperada ${f0(e.esperado)} mmHg (${f0(e.min)}–${f0(e.max)}); observada ${f0(paco2)} mmHg.`;
    if (paco2 < e.min) mistos.push('PaCO2 abaixo da esperada: alcalose respiratória associada.');
    else if (paco2 > e.max) mistos.push('PaCO2 acima da esperada: acidose respiratória associada (hipoventilação além da compensação — atenção, compensação da alcalose metabólica raramente passa de 55–60 mmHg).');
  } else if (tipo === 'acidose-respiratoria' || tipo === 'alcalose-respiratoria') {
    const agudo = hco3EsperadoRespiratorio(paco2, false);
    const cronico = hco3EsperadoRespiratorio(paco2, true);
    const lo = Math.min(agudo, cronico) - 2;
    const hi = Math.max(agudo, cronico) + 2;
    compensacaoAdequada = hco3 >= lo && hco3 <= hi;
    compensacao = `HCO3 esperado: agudo ${f1(agudo)} / crônico ${f1(cronico)} mEq/L (±2); observado ${f1(hco3)} mEq/L.`;
    if (hco3 > hi) mistos.push('HCO3 acima do esperado para compensação renal: alcalose metabólica associada.');
    else if (hco3 < lo) mistos.push('HCO3 abaixo do esperado para compensação renal: acidose metabólica associada.');
    else {
      const pertoAgudo = Math.abs(hco3 - agudo) <= Math.abs(hco3 - cronico);
      passos.push(`   Padrão mais próximo do ${pertoAgudo ? 'agudo (sem tempo de compensação renal)' : 'crônico (compensação renal estabelecida)'}.`);
    }
  }
  if (compensacao) {
    passos.push(`3. Compensação — ${compensacao} ${compensacaoAdequada ? 'Compensação adequada.' : 'Fora do esperado: distúrbio misto.'}`);
  }

  // 4) Ânion gap e delta ----------------------------------------------------
  let anionGap: number | null = null;
  let anionGapCorrigido: number | null = null;
  let deltaRatio: number | null = null;
  let deltaDelta: number | null = null;
  let hco3Corrigido: number | null = null;
  if (finito(input.sodio) && finito(input.cloro)) {
    anionGap = input.sodio - (input.cloro + hco3);
    anionGapCorrigido = finito(input.albumina) && input.albumina > 0
      ? anionGap + 2.5 * (4.0 - input.albumina)
      : anionGap;
    const ag = anionGapCorrigido;
    passos.push(
      `4. Ânion gap ${f0(anionGap)} mEq/L` +
      (anionGapCorrigido !== anionGap ? `, corrigido pela albumina ${f0(ag)} mEq/L` : '') +
      ` (referência usual 8–16; > 16 sugere acidose metabólica com ânion gap elevado).`
    );
    if (ag > 16) {
      passos.push('   Ânion gap elevado: pensar em lactato, cetoacidose, insuficiência renal, intoxicações (metanol, etilenoglicol, salicilatos) — mnemônico GOLDMARK.');
      if (hco3 < 24) {
        deltaRatio = (ag - 12) / (24 - hco3);
        deltaDelta = (ag - 12) - (24 - hco3);
        hco3Corrigido = hco3 + (ag - 12);
        let leitura: string;
        if (deltaRatio < 0.4) leitura = 'predomínio de acidose hiperclorêmica (ânion gap normal) associada';
        else if (deltaRatio < 0.8) leitura = 'acidose mista: ânion gap elevado + hiperclorêmica';
        else if (deltaRatio <= 2) leitura = 'acidose metabólica com ânion gap elevado isolada';
        else leitura = 'ânion gap elevado + alcalose metabólica associada (ou acidose respiratória crônica compensada)';
        passos.push(
          `   Delta ratio ${f1(deltaRatio)} e delta-delta ${deltaDelta >= 0 ? '+' : ''}${f1(deltaDelta)} (HCO3 corrigido ${f1(hco3Corrigido)} mEq/L): ${leitura}.`
        );
        if (deltaRatio < 0.8) mistos.push('Delta ratio < 0,8: componente hiperclorêmico associado (diarreia, fístula, ATR, excesso de NaCl 0,9%).');
        if (deltaRatio > 2) mistos.push('Delta ratio > 2: alcalose metabólica associada (vômitos, diuréticos, contração de volume) ou HCO3 cronicamente elevado.');
      }
    } else if (metabolicoAcido) {
      passos.push('   Acidose metabólica com ânion gap normal (hiperclorêmica): diarreia, acidose tubular renal, fístulas, excesso de solução salina.');
    }
  } else if (metabolicoAcido) {
    passos.push('4. Informe Na e Cl para calcular o ânion gap e separar acidose com gap elevado × hiperclorêmica.');
  }

  // 5) Lactato ---------------------------------------------------------------
  let lactatoInterpretacao: string | null = null;
  if (finito(input.lactato)) {
    const l = input.lactato;
    lactatoInterpretacao =
      l < 2 ? `Lactato ${f1(l)} mmol/L: dentro do usual (< 2).`
      : l < 4 ? `Lactato ${f1(l)} mmol/L: elevado — hipoperfusão tecidual, sepse, isquemia, convulsão, metformina, beta-agonistas; repetir após ressuscitação (clareamento).`
      : `Lactato ${f1(l)} mmol/L: muito elevado — choque/hipoperfusão grave até prova em contrário; ressuscitação guiada e busca da causa sem demora.`;
    passos.push(`5. ${lactatoInterpretacao}`);
  }

  // 6) Oxigenação -------------------------------------------------------------
  let relacaoPF: number | null = null;
  let gradienteAa: number | null = null;
  let gradienteAaEsperado: number | null = null;
  let oxigenacao = '';
  const fio2 = finito(input.fio2) ? (input.fio2 > 1 ? input.fio2 / 100 : input.fio2) : undefined;
  if (finito(input.pao2) && fio2 !== undefined && fio2 > 0) {
    relacaoPF = input.pao2 / fio2;
    const faixa =
      relacaoPF > 400 ? 'oxigenação preservada'
      : relacaoPF > 300 ? 'hipoxemia leve'
      : relacaoPF > 200 ? 'hipoxemia moderada (faixa SDRA leve por Berlim, se critérios clínicos/PEEP presentes)'
      : relacaoPF > 100 ? 'hipoxemia importante (faixa SDRA moderada por Berlim, se critérios presentes)'
      : 'hipoxemia grave (faixa SDRA grave por Berlim, se critérios presentes)';
    // PAO2 alveolar ao nível do mar: FiO2 × (760 − 47) − PaCO2/0,8
    const pao2Alveolar = fio2 * (760 - 47) - paco2 / 0.8;
    gradienteAa = pao2Alveolar - input.pao2;
    gradienteAaEsperado = finito(input.idade) ? input.idade / 4 + 4 : null;
    oxigenacao = `PaO2 ${f0(input.pao2)} mmHg com FiO2 ${f0(fio2 * 100)}%: relação P/F ${f0(relacaoPF)} — ${faixa}. Gradiente A–a ${f0(gradienteAa)} mmHg` +
      (gradienteAaEsperado !== null
        ? ` (esperado ≈ ${f0(gradienteAaEsperado)} mmHg para a idade; ${gradienteAa > gradienteAaEsperado + 10 ? 'aumentado: shunt/desequilíbrio V/Q/difusão' : 'dentro do esperado: hipoventilação ou FiO2 baixa como mecanismo'}).`
        : ' (informe a idade para o valor esperado; gradiente normal com hipoxemia sugere hipoventilação).');
    passos.push(`6. Oxigenação — ${oxigenacao}`);
  } else if (finito(input.pao2)) {
    oxigenacao = `PaO2 ${f0(input.pao2)} mmHg (informe a FiO2 para P/F e gradiente A–a).`;
    passos.push(`6. ${oxigenacao}`);
  }

  // Conduta resumida -----------------------------------------------------------
  if (tipo === 'acidose-metabolica' || mistos.some((m) => m.includes('ânion gap'))) {
    conduta.push('Tratar a causa da acidose metabólica (perfusão/sepse, cetoacidose, renal, intoxicação, perdas de HCO3) — bicarbonato não é rotina; considerar em acidemia grave (pH < 7,1) com instabilidade ou hipercalemia, conforme protocolo e especialista.');
  }
  if (tipo === 'alcalose-metabolica') {
    conduta.push('Alcalose metabólica: corrigir volume, cloro e potássio (soro fisiológico se cloro-responsiva), revisar diuréticos/vômitos/SNG; acetazolamida em casos selecionados.');
  }
  if (tipo === 'acidose-respiratoria' || mistos.some((m) => m.includes('acidose respiratória associada'))) {
    conduta.push('Acidose respiratória: garantir via aérea e ventilação (posicionamento, broncodilatador se broncoespasmo, VNI/IOT conforme consciência, trabalho respiratório e causa); não corrigir PaCO2 cronicamente elevada de forma abrupta.');
  }
  if (tipo === 'alcalose-respiratoria') {
    conduta.push('Alcalose respiratória: tratar o estímulo à hiperventilação (dor, ansiedade, hipóxia, sepse, TEP, febre); evitar sedação apenas para "normalizar" a PaCO2.');
  }
  if (finito(input.lactato) && input.lactato >= 2) {
    conduta.push('Lactato elevado: ressuscitação e controle do foco conforme protocolo de sepse/choque, repetir lactato para clareamento.');
  }
  if (relacaoPF !== null && relacaoPF <= 300) {
    conduta.push('Hipoxemia: oxigênio titulado, posicionamento, investigar causa (pneumonia, edema, TEP, SDRA); P/F ≤ 200–300 considerar VNI/alto fluxo/UTI e, em SDRA, ventilação protetora e prona conforme protocolo.');
  }
  if (conduta.length === 0) {
    conduta.push('Sem distúrbio importante: manter monitorização e repetir gasometria se houver mudança clínica.');
  }
  conduta.push('Repetir gasometria após intervenção e correlacionar com clínica, eletrólitos e função renal.');

  const textoCopiavel = [
    `GASOMETRIA ARTERIAL: PH ${f2(ph)} | PACO2 ${f0(paco2)} MMHG | HCO3 ${f1(hco3)} MEQ/L` +
      (finito(input.pao2) ? ` | PAO2 ${f0(input.pao2)} MMHG` : '') +
      (fio2 !== undefined ? ` | FIO2 ${f0(fio2 * 100)}%` : '') +
      (anionGapCorrigido !== null ? ` | ÂNION GAP ${f0(anionGapCorrigido)} MEQ/L` : '') +
      (finito(input.lactato) ? ` | LACTATO ${f1(input.lactato)} MMOL/L` : '') +
      (relacaoPF !== null ? ` | P/F ${f0(relacaoPF)}` : ''),
    `INTERPRETAÇÃO: ${primario.toUpperCase()}${compensacao ? `. COMPENSAÇÃO: ${compensacao.toUpperCase()}` : ''}`,
    ...(mistos.length ? [`DISTÚRBIOS MISTOS: ${mistos.join(' ').toUpperCase()}`] : []),
    ...(oxigenacao ? [`OXIGENAÇÃO: ${oxigenacao.toUpperCase()}`] : []),
    `CONDUTA: ${conduta.join(' ').toUpperCase()}`,
  ].join('\n');

  return {
    valido: true,
    estadoPh,
    disturbioPrimario: primario,
    compensacao,
    compensacaoAdequada,
    anionGap,
    anionGapCorrigido,
    deltaRatio,
    deltaDelta,
    hco3Corrigido,
    disturbiosMistos: mistos,
    relacaoPF,
    oxigenacao,
    gradienteAa,
    gradienteAaEsperado,
    lactatoInterpretacao,
    passos,
    conduta,
    textoCopiavel,
    fonte: GASOMETRIA_FONTE,
  };
}
