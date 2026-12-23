// ============================================================================
// Escores clínicos — definições declarativas + cálculo puro (sem React).
// Cada escore declara seus componentes (campos) e a função de cálculo, para a
// ScoresView renderizar qualquer um deles de forma genérica, com resultado em
// tempo real, interpretação e texto copiável. Conteúdo próprio, montado a
// partir das publicações originais citadas em `source` de cada escore.
// ============================================================================

export type ScoreFieldKind = 'select' | 'check' | 'number';

export interface ScoreFieldOption {
  label: string;
  value: number;
}

export interface ScoreField {
  id: string;
  label: string;
  kind: ScoreFieldKind;
  /** Opções de um campo 'select' (o valor é a pontuação do item). */
  options?: ScoreFieldOption[];
  /** Pontos somados quando um campo 'check' está marcado (pode ser negativo). */
  points?: number;
  /** Unidade exibida ao lado de um campo 'number'. */
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  defaultValue?: number;
  hint?: string;
}

export type ScoreValues = Record<string, number | boolean>;

export interface ScoreResult {
  /** Pontuação (ou valor) principal; NaN quando faltam dados válidos. */
  score: number;
  /** Rótulo pronto, ex.: "13/15", "MELD 24", "8,4% em 10 anos". */
  scoreLabel: string;
  /** Faixa de interpretação clínica do resultado. */
  interpretation: string;
  /** Detalhe complementar opcional (risco estimado, conduta sugerida etc.). */
  detail?: string;
}

export interface ScoreDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  /** Fonte original do escore, exibida na tela. */
  source: string;
  fields: ScoreField[];
  compute: (values: ScoreValues) => ScoreResult;
}

// ---------------------------------------------------------------------------
// Utilidades internas
// ---------------------------------------------------------------------------

const o = (label: string, value: number): ScoreFieldOption => ({ label, value });

const sel = (
  id: string,
  label: string,
  options: ScoreFieldOption[],
  hint?: string
): ScoreField => ({ id, label, kind: 'select', options, hint });

const chk = (id: string, label: string, points = 1, hint?: string): ScoreField => ({
  id,
  label,
  kind: 'check',
  points,
  hint,
});

const num = (
  id: string,
  label: string,
  defaultValue: number,
  unit?: string,
  step = 1,
  hint?: string
): ScoreField => ({ id, label, kind: 'number', defaultValue, unit, step, hint });

/** Lê um campo numérico/select como número (0 se ausente/inválido). */
const n = (values: ScoreValues, id: string): number => {
  const v = values[id];
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
};

const b = (values: ScoreValues, id: string): boolean => values[id] === true;

/** Soma select (valor) + check (pontos) de uma lista de campos. */
function sumFields(fields: ScoreField[], values: ScoreValues): number {
  return fields.reduce((total, f) => {
    if (f.kind === 'select') return total + n(values, f.id);
    if (f.kind === 'check') return total + (b(values, f.id) ? (f.points ?? 1) : 0);
    return total;
  }, 0);
}

/** Valores iniciais de um escore (primeira opção / default / desmarcado). */
export function defaultScoreValues(def: ScoreDefinition): ScoreValues {
  const values: ScoreValues = {};
  for (const f of def.fields) {
    if (f.kind === 'check') values[f.id] = false;
    else if (f.kind === 'number') values[f.id] = f.defaultValue ?? 0;
    else values[f.id] = f.options?.[0]?.value ?? 0;
  }
  return values;
}

/** Formata número em pt-BR com casas fixas (vírgula decimal). */
export function fmtPt(value: number, digits = 0): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/**
 * Monta o texto copiável de um escore: nome, componentes assinalados,
 * resultado e interpretação — pronto para colar no prontuário.
 */
export function buildScoreCopyText(
  def: ScoreDefinition,
  values: ScoreValues,
  result: ScoreResult
): string {
  const linhas: string[] = [`${def.name}: ${result.scoreLabel}`];
  const componentes: string[] = [];
  for (const f of def.fields) {
    if (f.kind === 'check' && b(values, f.id)) {
      const pts = f.points ?? 1;
      componentes.push(`${f.label} (${pts > 0 ? '+' : ''}${fmtPt(pts, pts % 1 ? 1 : 0)})`);
    } else if (f.kind === 'select') {
      const opt = f.options?.find((op) => op.value === n(values, f.id));
      if (opt) componentes.push(`${f.label}: ${opt.label}`);
    } else if (f.kind === 'number') {
      componentes.push(
        `${f.label}: ${fmtPt(n(values, f.id), (f.step ?? 1) < 1 ? 2 : 0)}${f.unit ? ` ${f.unit}` : ''}`
      );
    }
  }
  if (componentes.length > 0) linhas.push(`Componentes: ${componentes.join('; ')}.`);
  linhas.push(`Interpretação: ${result.interpretation}`);
  if (result.detail) linhas.push(result.detail);
  return linhas.join('\n');
}

// ---------------------------------------------------------------------------
// 1. Glasgow (ECG)
// ---------------------------------------------------------------------------
const glasgowFields: ScoreField[] = [
  sel('olhos', 'Abertura ocular', [
    o('4 — Espontânea', 4),
    o('3 — Ao comando verbal', 3),
    o('2 — À dor (pressão)', 2),
    o('1 — Ausente', 1),
  ]),
  sel('verbal', 'Resposta verbal', [
    o('5 — Orientado', 5),
    o('4 — Confuso', 4),
    o('3 — Palavras inapropriadas', 3),
    o('2 — Sons incompreensíveis', 2),
    o('1 — Ausente', 1),
  ]),
  sel('motora', 'Resposta motora', [
    o('6 — Obedece comandos', 6),
    o('5 — Localiza a dor', 5),
    o('4 — Flexão de retirada', 4),
    o('3 — Flexão anormal (decorticação)', 3),
    o('2 — Extensão anormal (descerebração)', 2),
    o('1 — Ausente', 1),
  ]),
];

const glasgow: ScoreDefinition = {
  id: 'glasgow',
  name: 'Escala de Coma de Glasgow',
  category: 'Neurologia',
  description: 'Nível de consciência: abertura ocular + resposta verbal + resposta motora (3–15).',
  source: 'Teasdale G, Jennett B. Lancet. 1974;2:81-84 (atualização: Teasdale et al. Lancet Neurol. 2014).',
  fields: glasgowFields,
  compute: (v) => {
    const total = sumFields(glasgowFields, v);
    const faixa =
      total >= 13
        ? 'Leve (13–15)'
        : total >= 9
          ? 'Moderado (9–12)'
          : 'Grave (≤ 8) — considerar via aérea definitiva';
    return {
      score: total,
      scoreLabel: `${total}/15 (AO ${n(v, 'olhos')} + RV ${n(v, 'verbal')} + RM ${n(v, 'motora')})`,
      interpretation: faixa,
      detail:
        total <= 8
          ? 'Glasgow ≤ 8: proteger via aérea e investigar causa; registrar componentes separadamente.'
          : undefined,
    };
  },
};

// ---------------------------------------------------------------------------
// 2. NIHSS (itens completos, apresentação simplificada)
// ---------------------------------------------------------------------------
const nihssFields: ScoreField[] = [
  sel('loc', '1a. Nível de consciência', [
    o('0 — Alerta', 0),
    o('1 — Sonolento, desperta a estímulo leve', 1),
    o('2 — Torporoso, desperta a estímulo repetido/doloroso', 2),
    o('3 — Coma / sem resposta', 3),
  ]),
  sel('perguntas', '1b. Perguntas (mês e idade)', [
    o('0 — Responde ambas', 0),
    o('1 — Responde uma', 1),
    o('2 — Não responde nenhuma', 2),
  ]),
  sel('comandos', '1c. Comandos (abrir/fechar olhos e mão)', [
    o('0 — Executa ambos', 0),
    o('1 — Executa um', 1),
    o('2 — Não executa nenhum', 2),
  ]),
  sel('olhar', '2. Olhar conjugado', [
    o('0 — Normal', 0),
    o('1 — Paralisia parcial do olhar', 1),
    o('2 — Desvio forçado / paralisia total', 2),
  ]),
  sel('visual', '3. Campos visuais', [
    o('0 — Sem perda visual', 0),
    o('1 — Hemianopsia parcial', 1),
    o('2 — Hemianopsia completa', 2),
    o('3 — Hemianopsia bilateral / cegueira', 3),
  ]),
  sel('facial', '4. Paralisia facial', [
    o('0 — Normal', 0),
    o('1 — Paralisia menor (sulco nasolabial)', 1),
    o('2 — Paralisia parcial (face inferior)', 2),
    o('3 — Paralisia completa (face superior e inferior)', 3),
  ]),
  sel('bracoE', '5a. Motor — braço esquerdo (10 s)', [
    o('0 — Sem queda', 0),
    o('1 — Queda, mas mantém contra a gravidade', 1),
    o('2 — Algum esforço contra a gravidade', 2),
    o('3 — Sem esforço contra a gravidade', 3),
    o('4 — Sem movimento', 4),
  ]),
  sel('bracoD', '5b. Motor — braço direito (10 s)', [
    o('0 — Sem queda', 0),
    o('1 — Queda, mas mantém contra a gravidade', 1),
    o('2 — Algum esforço contra a gravidade', 2),
    o('3 — Sem esforço contra a gravidade', 3),
    o('4 — Sem movimento', 4),
  ]),
  sel('pernaE', '6a. Motor — perna esquerda (5 s)', [
    o('0 — Sem queda', 0),
    o('1 — Queda, mas mantém contra a gravidade', 1),
    o('2 — Algum esforço contra a gravidade', 2),
    o('3 — Sem esforço contra a gravidade', 3),
    o('4 — Sem movimento', 4),
  ]),
  sel('pernaD', '6b. Motor — perna direita (5 s)', [
    o('0 — Sem queda', 0),
    o('1 — Queda, mas mantém contra a gravidade', 1),
    o('2 — Algum esforço contra a gravidade', 2),
    o('3 — Sem esforço contra a gravidade', 3),
    o('4 — Sem movimento', 4),
  ]),
  sel('ataxia', '7. Ataxia de membros', [
    o('0 — Ausente', 0),
    o('1 — Presente em um membro', 1),
    o('2 — Presente em dois membros', 2),
  ]),
  sel('sensibilidade', '8. Sensibilidade', [
    o('0 — Normal', 0),
    o('1 — Perda leve a moderada', 1),
    o('2 — Perda grave / anestesia', 2),
  ]),
  sel('linguagem', '9. Linguagem (afasia)', [
    o('0 — Normal', 0),
    o('1 — Afasia leve a moderada', 1),
    o('2 — Afasia grave', 2),
    o('3 — Mudo / afasia global', 3),
  ]),
  sel('disartria', '10. Disartria', [
    o('0 — Normal', 0),
    o('1 — Leve a moderada', 1),
    o('2 — Grave / ininteligível', 2),
  ]),
  sel('extincao', '11. Extinção / negligência', [
    o('0 — Ausente', 0),
    o('1 — Extinção em uma modalidade', 1),
    o('2 — Negligência profunda / extinção bilateral', 2),
  ]),
];

const nihss: ScoreDefinition = {
  id: 'nihss',
  name: 'NIHSS — AVC isquêmico',
  category: 'Neurologia',
  description: 'Déficit neurológico no AVC agudo, item a item (0–42).',
  source: 'Brott T et al. Stroke. 1989;20:864-870; Lyden P et al. Stroke. 1994;25:2220-2226.',
  fields: nihssFields,
  compute: (v) => {
    const total = sumFields(nihssFields, v);
    const faixa =
      total === 0
        ? 'Sem déficit mensurável'
        : total <= 4
          ? 'AVC menor (1–4)'
          : total <= 15
            ? 'AVC moderado (5–15)'
            : total <= 20
              ? 'AVC moderado a grave (16–20)'
              : 'AVC grave (21–42)';
    return {
      score: total,
      scoreLabel: `${total}/42`,
      interpretation: faixa,
      detail: 'Pontuar o que o paciente faz (não o que poderia fazer); não treinar nem induzir respostas.',
    };
  },
};

// ---------------------------------------------------------------------------
// 3. SOFA
// ---------------------------------------------------------------------------
const sofaFields: ScoreField[] = [
  sel('respiracao', 'Respiração — PaO₂/FiO₂ (mmHg)', [
    o('0 — ≥ 400', 0),
    o('1 — < 400', 1),
    o('2 — < 300', 2),
    o('3 — < 200 com suporte ventilatório', 3),
    o('4 — < 100 com suporte ventilatório', 4),
  ]),
  sel('coagulacao', 'Coagulação — plaquetas (×10³/µL)', [
    o('0 — ≥ 150', 0),
    o('1 — < 150', 1),
    o('2 — < 100', 2),
    o('3 — < 50', 3),
    o('4 — < 20', 4),
  ]),
  sel('figado', 'Fígado — bilirrubina (mg/dL)', [
    o('0 — < 1,2', 0),
    o('1 — 1,2–1,9', 1),
    o('2 — 2,0–5,9', 2),
    o('3 — 6,0–11,9', 3),
    o('4 — ≥ 12,0', 4),
  ]),
  sel('cardiovascular', 'Cardiovascular — PAM / vasopressores', [
    o('0 — PAM ≥ 70 mmHg', 0),
    o('1 — PAM < 70 mmHg', 1),
    o('2 — Dopamina ≤ 5 ou dobutamina (qualquer dose)', 2),
    o('3 — Dopamina > 5, adrenalina ≤ 0,1 ou noradrenalina ≤ 0,1', 3),
    o('4 — Dopamina > 15, adrenalina > 0,1 ou noradrenalina > 0,1', 4),
  ], 'Doses em mcg/kg/min por pelo menos 1 hora.'),
  sel('snc', 'SNC — Glasgow', [
    o('0 — 15', 0),
    o('1 — 13–14', 1),
    o('2 — 10–12', 2),
    o('3 — 6–9', 3),
    o('4 — < 6', 4),
  ]),
  sel('renal', 'Renal — creatinina (mg/dL) / diurese', [
    o('0 — Creatinina < 1,2', 0),
    o('1 — 1,2–1,9', 1),
    o('2 — 2,0–3,4', 2),
    o('3 — 3,5–4,9 ou diurese < 500 mL/dia', 3),
    o('4 — ≥ 5,0 ou diurese < 200 mL/dia', 4),
  ]),
];

const sofa: ScoreDefinition = {
  id: 'sofa',
  name: 'SOFA — disfunção orgânica',
  category: 'Terapia intensiva',
  description: 'Seis sistemas, 0–4 pontos cada (total 0–24). Aumento ≥ 2 define disfunção na sepse.',
  source: 'Vincent JL et al. Intensive Care Med. 1996;22:707-710; Singer M et al. JAMA. 2016;315:801-810 (Sepsis-3).',
  fields: sofaFields,
  compute: (v) => {
    const total = sumFields(sofaFields, v);
    const faixa =
      total <= 1
        ? 'Sem disfunção orgânica relevante'
        : total <= 5
          ? 'Disfunção leve a moderada'
          : total <= 10
            ? 'Disfunção importante — mortalidade crescente'
            : 'Disfunção grave de múltiplos órgãos';
    return {
      score: total,
      scoreLabel: `${total}/24`,
      interpretation: faixa,
      detail:
        'Na suspeita de infecção, aumento agudo ≥ 2 pontos sobre o basal caracteriza sepse (Sepsis-3). A tendência diária importa mais que o valor isolado.',
    };
  },
};

// ---------------------------------------------------------------------------
// 4. CURB-65
// ---------------------------------------------------------------------------
const curbFields: ScoreField[] = [
  chk('confusao', 'Confusão mental nova'),
  chk('ureia', 'Ureia > 50 mg/dL (BUN > 19 mg/dL)'),
  chk('respiracao', 'Frequência respiratória ≥ 30 irpm'),
  chk('pressao', 'PAS < 90 mmHg ou PAD ≤ 60 mmHg'),
  chk('idade', 'Idade ≥ 65 anos'),
];

const curb65: ScoreDefinition = {
  id: 'curb65',
  name: 'CURB-65 — pneumonia adquirida na comunidade',
  category: 'Pneumologia',
  description: 'Estratifica gravidade e local de tratamento da PAC (0–5).',
  source: 'Lim WS et al. Thorax. 2003;58:377-382.',
  fields: curbFields,
  compute: (v) => {
    const total = sumFields(curbFields, v);
    const mapa: Record<number, string> = {
      0: 'Baixo risco — considerar tratamento ambulatorial',
      1: 'Baixo risco — considerar tratamento ambulatorial',
      2: 'Risco intermediário — considerar internação (enfermaria)',
      3: 'Alto risco — internação; avaliar UTI',
      4: 'Alto risco — internação; avaliar UTI',
      5: 'Alto risco — internação; avaliar UTI',
    };
    return {
      score: total,
      scoreLabel: `${total}/5`,
      interpretation: mapa[total],
      detail: 'Decidir junto com saturação, comorbidades, suporte social e julgamento clínico.',
    };
  },
};

// ---------------------------------------------------------------------------
// 5. Wells para TVP
// ---------------------------------------------------------------------------
const wellsTvpFields: ScoreField[] = [
  chk('cancer', 'Câncer ativo (tratamento atual, < 6 meses ou paliativo)'),
  chk('paralisia', 'Paralisia, paresia ou imobilização gessada recente de membro inferior'),
  chk('acamado', 'Acamado ≥ 3 dias ou cirurgia maior nas últimas 12 semanas'),
  chk('dorTrajeto', 'Dor localizada no trajeto do sistema venoso profundo'),
  chk('edemaTotal', 'Edema de todo o membro inferior'),
  chk('panturrilha', 'Edema de panturrilha > 3 cm vs. lado assintomático (10 cm abaixo da tuberosidade tibial)'),
  chk('cacifo', 'Edema com cacifo maior no membro sintomático'),
  chk('colaterais', 'Veias superficiais colaterais (não varicosas)'),
  chk('tvpPrevia', 'TVP prévia documentada'),
  chk('alternativo', 'Diagnóstico alternativo pelo menos tão provável quanto TVP', -2),
];

const wellsTvp: ScoreDefinition = {
  id: 'wells-tvp',
  name: 'Wells — probabilidade de TVP',
  category: 'Tromboembolismo',
  description: 'Probabilidade pré-teste de trombose venosa profunda de membro inferior.',
  source: 'Wells PS et al. Lancet. 1997;350:1795-1798; Wells PS et al. N Engl J Med. 2003;349:1227-1235.',
  fields: wellsTvpFields,
  compute: (v) => {
    const total = sumFields(wellsTvpFields, v);
    const faixa =
      total <= 0
        ? 'Baixa probabilidade (≤ 0)'
        : total <= 2
          ? 'Probabilidade moderada (1–2)'
          : 'Alta probabilidade (≥ 3)';
    return {
      score: total,
      scoreLabel: `${total} pontos`,
      interpretation: faixa,
      detail:
        total < 2
          ? 'Modelo de dois níveis: TVP improvável (< 2) — D-dímero pode ajudar a excluir.'
          : 'Modelo de dois níveis: TVP provável (≥ 2) — ultrassonografia venosa indicada.',
    };
  },
};


// ---------------------------------------------------------------------------
// 5b. Wells para TEP (migrado do modal antigo de calculadoras)
// ---------------------------------------------------------------------------
const wellsTepFields: ScoreField[] = [
  chk('sinaisTvp', 'Sinais clínicos de TVP', 3),
  chk('tepProvavel', 'TEP é o diagnóstico mais provável', 3),
  chk('fc', 'Frequência cardíaca > 100 bpm', 1.5),
  chk('imobilizacao', 'Imobilização ≥ 3 dias ou cirurgia nas últimas 4 semanas', 1.5),
  chk('previo', 'TVP ou TEP prévio', 1.5),
  chk('hemoptise', 'Hemoptise', 1),
  chk('cancer', 'Neoplasia ativa', 1),
];

const wellsTep: ScoreDefinition = {
  id: 'wells-tep',
  name: 'Wells — probabilidade de TEP',
  category: 'Tromboembolismo',
  description: 'Probabilidade pré-teste de tromboembolismo pulmonar (modelo de dois níveis).',
  source: 'Wells PS et al. Thromb Haemost. 2000;83:416-420.',
  fields: wellsTepFields,
  compute: (v) => {
    const total = sumFields(wellsTepFields, v);
    return {
      score: total,
      scoreLabel: `${fmtPt(total, total % 1 ? 1 : 0)} pontos`,
      interpretation:
        total > 4
          ? 'TEP provável (> 4) — angiotomografia de tórax'
          : 'TEP improvável (≤ 4) — D-dímero pode ajudar a excluir',
      detail: 'Modelo de três níveis: < 2 baixa, 2–6 intermediária, > 6 alta probabilidade.',
    };
  },
};

// ---------------------------------------------------------------------------
// 6. Genebra revisado (TEP)
// ---------------------------------------------------------------------------
const genebraFields: ScoreField[] = [
  chk('idade', 'Idade > 65 anos', 1),
  chk('previo', 'TVP ou TEP prévio', 3),
  chk('cirurgia', 'Cirurgia ou fratura de membro inferior no último mês', 2),
  chk('cancer', 'Neoplasia maligna ativa', 2),
  chk('dorUnilateral', 'Dor unilateral em membro inferior', 3),
  chk('hemoptise', 'Hemoptise', 2),
  sel('fc', 'Frequência cardíaca', [
    o('0 — < 75 bpm', 0),
    o('3 — 75–94 bpm', 3),
    o('5 — ≥ 95 bpm', 5),
  ]),
  chk('palpacao', 'Dor à palpação venosa profunda + edema unilateral', 4),
];

const genebra: ScoreDefinition = {
  id: 'genebra-revisado',
  name: 'Genebra revisado — probabilidade de TEP',
  category: 'Tromboembolismo',
  description: 'Probabilidade pré-teste de tromboembolismo pulmonar, sem item subjetivo.',
  source: 'Le Gal G et al. Ann Intern Med. 2006;144:165-171.',
  fields: genebraFields,
  compute: (v) => {
    const total = sumFields(genebraFields, v);
    const faixa =
      total <= 3
        ? 'Baixa probabilidade (0–3)'
        : total <= 10
          ? 'Probabilidade intermediária (4–10)'
          : 'Alta probabilidade (≥ 11)';
    return {
      score: total,
      scoreLabel: `${total} pontos`,
      interpretation: faixa,
      detail:
        total <= 10
          ? 'Baixa/intermediária: D-dímero de alta sensibilidade pode excluir TEP se negativo.'
          : 'Alta: imagem (angiotomografia) sem depender de D-dímero.',
    };
  },
};

// ---------------------------------------------------------------------------
// 7. CHA2DS2-VASc
// ---------------------------------------------------------------------------
const chaFields: ScoreField[] = [
  chk('icc', 'Insuficiência cardíaca / disfunção de VE', 1),
  chk('has', 'Hipertensão arterial', 1),
  sel('idade', 'Idade', [
    o('0 — < 65 anos', 0),
    o('1 — 65–74 anos', 1),
    o('2 — ≥ 75 anos', 2),
  ]),
  chk('dm', 'Diabetes mellitus', 1),
  chk('avc', 'AVC, AIT ou tromboembolismo prévio', 2),
  chk('vascular', 'Doença vascular (IAM prévio, DAP, placa aórtica)', 1),
  chk('sexo', 'Sexo feminino', 1),
];

const cha2ds2vasc: ScoreDefinition = {
  id: 'cha2ds2-vasc',
  name: 'CHA₂DS₂-VASc — risco tromboembólico na FA',
  category: 'Cardiologia',
  description: 'Risco de AVC na fibrilação atrial e indicação de anticoagulação (0–9).',
  source: 'Lip GYH et al. Chest. 2010;137:263-272.',
  fields: chaFields,
  compute: (v) => {
    const total = sumFields(chaFields, v);
    const semSexo = total - (b(v, 'sexo') ? 1 : 0);
    const faixa =
      semSexo === 0
        ? 'Baixo risco — anticoagulação geralmente não indicada'
        : semSexo === 1
          ? 'Risco intermediário — considerar anticoagulação (decisão compartilhada)'
          : 'Alto risco — anticoagulação oral recomendada, salvo contraindicação';
    return {
      score: total,
      scoreLabel: `${total}/9`,
      interpretation: faixa,
      detail: 'O sexo feminino atua como modificador de risco; a decisão considera os fatores não relacionados ao sexo.',
    };
  },
};

// ---------------------------------------------------------------------------
// 8. HAS-BLED
// ---------------------------------------------------------------------------
const hasBledFields: ScoreField[] = [
  chk('has', 'Hipertensão não controlada (PAS > 160 mmHg)', 1),
  chk('renal', 'Função renal anormal (diálise, transplante ou Cr ≥ 2,26 mg/dL)', 1),
  chk('hepatica', 'Função hepática anormal (cirrose ou bilirrubina > 2× + enzimas > 3×)', 1),
  chk('avc', 'AVC prévio', 1),
  chk('sangramento', 'História/predisposição a sangramento ou anemia', 1),
  chk('inr', 'INR lábil (tempo em faixa terapêutica < 60%)', 1),
  chk('idoso', 'Idade > 65 anos', 1),
  chk('drogas', 'Antiagregante ou AINE em uso', 1),
  chk('alcool', 'Álcool ≥ 8 doses/semana', 1),
];

const hasBled: ScoreDefinition = {
  id: 'has-bled',
  name: 'HAS-BLED — risco de sangramento',
  category: 'Cardiologia',
  description: 'Risco hemorrágico em anticoagulação por fibrilação atrial (0–9).',
  source: 'Pisters R et al. Chest. 2010;138:1093-1100.',
  fields: hasBledFields,
  compute: (v) => {
    const total = sumFields(hasBledFields, v);
    return {
      score: total,
      scoreLabel: `${total}/9`,
      interpretation:
        total >= 3
          ? 'Alto risco de sangramento (≥ 3) — cautela e revisão frequente'
          : 'Risco baixo a moderado (0–2)',
      detail:
        'HAS-BLED alto não contraindica anticoagulação por si só: corrigir fatores modificáveis (PA, álcool, AINE/antiagregante, INR).',
    };
  },
};

// ---------------------------------------------------------------------------
// 9. HEART
// ---------------------------------------------------------------------------
const heartFields: ScoreField[] = [
  sel('historia', 'História clínica', [
    o('0 — Pouco suspeita', 0),
    o('1 — Moderadamente suspeita', 1),
    o('2 — Altamente suspeita', 2),
  ]),
  sel('ecg', 'ECG', [
    o('0 — Normal', 0),
    o('1 — Alterações inespecíficas de repolarização', 1),
    o('2 — Depressão significativa do ST', 2),
  ]),
  sel('idade', 'Idade', [
    o('0 — < 45 anos', 0),
    o('1 — 45–64 anos', 1),
    o('2 — ≥ 65 anos', 2),
  ]),
  sel('risco', 'Fatores de risco', [
    o('0 — Nenhum conhecido', 0),
    o('1 — 1–2 fatores', 1),
    o('2 — ≥ 3 fatores ou doença aterosclerótica conhecida', 2),
  ], 'DM, tabagismo, HAS, hipercolesterolemia, obesidade, história familiar.'),
  sel('troponina', 'Troponina', [
    o('0 — ≤ limite normal', 0),
    o('1 — 1–3× o limite normal', 1),
    o('2 — > 3× o limite normal', 2),
  ]),
];

const heart: ScoreDefinition = {
  id: 'heart',
  name: 'HEART — dor torácica',
  category: 'Cardiologia',
  description: 'Risco de evento cardíaco maior em 6 semanas na dor torácica (0–10).',
  source: 'Six AJ et al. Neth Heart J. 2008;16:191-196; Backus BE et al. Int J Cardiol. 2013;168:2153-2158.',
  fields: heartFields,
  compute: (v) => {
    const total = sumFields(heartFields, v);
    const faixa =
      total <= 3
        ? 'Baixo risco (0–3) — alta precoce pode ser considerada'
        : total <= 6
          ? 'Risco intermediário (4–6) — observação e investigação'
          : 'Alto risco (7–10) — internação e estratégia invasiva precoce';
    return { score: total, scoreLabel: `${total}/10`, interpretation: faixa };
  },
};

// ---------------------------------------------------------------------------
// 10. TIMI (angina instável / IAM sem supra)
// ---------------------------------------------------------------------------
const timiFields: ScoreField[] = [
  chk('idade', 'Idade ≥ 65 anos'),
  chk('fatores', '≥ 3 fatores de risco para DAC'),
  chk('dac', 'DAC conhecida (estenose ≥ 50%)'),
  chk('aas', 'Uso de aspirina nos últimos 7 dias'),
  chk('angina', 'Angina grave recente (≥ 2 episódios em 24 h)'),
  chk('st', 'Desvio do segmento ST ≥ 0,5 mm'),
  chk('marcador', 'Marcador de necrose miocárdica positivo'),
];

const timi: ScoreDefinition = {
  id: 'timi-sca',
  name: 'TIMI — SCA sem supra de ST',
  category: 'Cardiologia',
  description: 'Risco de morte, IAM ou revascularização urgente em 14 dias (0–7).',
  source: 'Antman EM et al. JAMA. 2000;284:835-842.',
  fields: timiFields,
  compute: (v) => {
    const total = sumFields(timiFields, v);
    // Risco composto em 14 dias da coorte original, por pontuação.
    const risco = [4.7, 4.7, 8.3, 13.2, 19.9, 26.2, 40.9, 40.9][total];
    return {
      score: total,
      scoreLabel: `${total}/7`,
      interpretation:
        total <= 2
          ? 'Risco baixo a intermediário'
          : total <= 4
            ? 'Risco intermediário a alto'
            : 'Risco alto',
      detail: `Risco estimado do desfecho composto em 14 dias: ${fmtPt(risco, 1)}% (coorte original).`,
    };
  },
};

// ---------------------------------------------------------------------------
// 11. Child-Pugh
// ---------------------------------------------------------------------------
const childFields: ScoreField[] = [
  sel('bilirrubina', 'Bilirrubina total', [
    o('1 — < 2 mg/dL', 1),
    o('2 — 2–3 mg/dL', 2),
    o('3 — > 3 mg/dL', 3),
  ]),
  sel('albumina', 'Albumina sérica', [
    o('1 — > 3,5 g/dL', 1),
    o('2 — 2,8–3,5 g/dL', 2),
    o('3 — < 2,8 g/dL', 3),
  ]),
  sel('inr', 'INR', [
    o('1 — < 1,7', 1),
    o('2 — 1,7–2,3', 2),
    o('3 — > 2,3', 3),
  ]),
  sel('ascite', 'Ascite', [
    o('1 — Ausente', 1),
    o('2 — Leve / controlada com diurético', 2),
    o('3 — Moderada a grave / refratária', 3),
  ]),
  sel('encefalopatia', 'Encefalopatia hepática', [
    o('1 — Ausente', 1),
    o('2 — Graus I–II', 2),
    o('3 — Graus III–IV', 3),
  ]),
];

const childPugh: ScoreDefinition = {
  id: 'child-pugh',
  name: 'Child-Pugh — cirrose',
  category: 'Hepatologia',
  description: 'Gravidade da doença hepática crônica: classe A (5–6), B (7–9) ou C (10–15).',
  source: 'Pugh RNH et al. Br J Surg. 1973;60:646-649.',
  fields: childFields,
  compute: (v) => {
    const total = sumFields(childFields, v);
    const classe = total <= 6 ? 'A' : total <= 9 ? 'B' : 'C';
    const faixa =
      classe === 'A'
        ? 'Classe A — doença bem compensada'
        : classe === 'B'
          ? 'Classe B — comprometimento funcional significativo'
          : 'Classe C — doença descompensada';
    return { score: total, scoreLabel: `${total}/15 — classe ${classe}`, interpretation: faixa };
  },
};

// ---------------------------------------------------------------------------
// 12. MELD (clássico)
// ---------------------------------------------------------------------------
const meldFields: ScoreField[] = [
  num('bilirrubina', 'Bilirrubina total', 1.0, 'mg/dL', 0.1),
  num('inr', 'INR', 1.0, '', 0.01),
  num('creatinina', 'Creatinina', 1.0, 'mg/dL', 0.01),
  chk('dialise', 'Diálise ≥ 2× na última semana (creatinina fixada em 4,0)'),
];

/** MELD clássico com os limites usuais (labs ≥ 1; creatinina ≤ 4; faixa 6–40). */
export function calcMeld(
  bilirrubina: number,
  inr: number,
  creatinina: number,
  dialise = false
): number {
  const bili = Math.max(1, bilirrubina);
  const inrSeguro = Math.max(1, inr);
  const creat = dialise ? 4 : Math.min(4, Math.max(1, creatinina));
  const bruto =
    3.78 * Math.log(bili) + 11.2 * Math.log(inrSeguro) + 9.57 * Math.log(creat) + 6.43;
  return Math.min(40, Math.max(6, Math.round(bruto)));
}

const meld: ScoreDefinition = {
  id: 'meld',
  name: 'MELD — doença hepática terminal',
  category: 'Hepatologia',
  description: 'Mortalidade em 3 meses na cirrose, a partir de bilirrubina, INR e creatinina (6–40).',
  source: 'Kamath PS et al. Hepatology. 2001;33:464-470; Wiesner R et al. Gastroenterology. 2003;124:91-96.',
  fields: meldFields,
  compute: (v) => {
    if (
      !Number.isFinite(v['bilirrubina']) ||
      !Number.isFinite(v['inr']) ||
      !Number.isFinite(v['creatinina'])
    ) {
      return { score: NaN, scoreLabel: '—', interpretation: 'Preencha bilirrubina, INR e creatinina.' };
    }
    const total = calcMeld(
      n(v, 'bilirrubina'),
      n(v, 'inr'),
      n(v, 'creatinina'),
      b(v, 'dialise')
    );
    const faixa =
      total < 10
        ? 'Mortalidade em 3 meses baixa (< 10)'
        : total < 20
          ? 'Mortalidade em 3 meses intermediária (10–19)'
          : total < 30
            ? 'Mortalidade em 3 meses alta (20–29)'
            : 'Mortalidade em 3 meses muito alta (≥ 30)';
    return {
      score: total,
      scoreLabel: `MELD ${total}`,
      interpretation: faixa,
      detail: 'Valores laboratoriais < 1 são fixados em 1 e a creatinina é limitada a 4,0 mg/dL (regras clássicas de alocação).',
    };
  },
};

// ---------------------------------------------------------------------------
// 13. Alvarado (apendicite aguda)
// ---------------------------------------------------------------------------
const alvaradoFields: ScoreField[] = [
  chk('migracao', 'Migração da dor para a fossa ilíaca direita', 1),
  chk('anorexia', 'Anorexia', 1),
  chk('nausea', 'Náusea e/ou vômitos', 1),
  chk('dorFid', 'Dor à palpação da fossa ilíaca direita', 2),
  chk('rebote', 'Dor à descompressão brusca (rebote)', 1),
  chk('febre', 'Temperatura ≥ 37,3 °C', 1),
  chk('leucocitose', 'Leucocitose > 10.000/µL', 2),
  chk('desvio', 'Desvio à esquerda (neutrofilia > 75%)', 1),
];

const alvarado: ScoreDefinition = {
  id: 'alvarado',
  name: 'Alvarado — apendicite aguda',
  category: 'Cirurgia',
  description: 'Probabilidade clínica de apendicite aguda (0–10).',
  source: 'Alvarado A. Ann Emerg Med. 1986;15:557-564.',
  fields: alvaradoFields,
  compute: (v) => {
    const total = sumFields(alvaradoFields, v);
    const faixa =
      total <= 4
        ? 'Apendicite improvável (0–4)'
        : total <= 6
          ? 'Possível (5–6) — observação/imagem'
          : total <= 8
            ? 'Provável (7–8)'
            : 'Muito provável (9–10)';
    return {
      score: total,
      scoreLabel: `${total}/10`,
      interpretation: faixa,
      detail: 'Desempenho menor em mulheres e idosos; imagem quando o quadro não fecha clinicamente.',
    };
  },
};

// ---------------------------------------------------------------------------
// 14. Cockcroft-Gault
// ---------------------------------------------------------------------------
const cockcroftFields: ScoreField[] = [
  num('idade', 'Idade', 60, 'anos'),
  num('peso', 'Peso', 70, 'kg', 0.1),
  num('creatinina', 'Creatinina sérica', 1.0, 'mg/dL', 0.01),
  sel('sexo', 'Sexo', [o('Masculino (× 1,0)', 1), o('Feminino (× 0,85)', 0.85)]),
];

/** Clearance de creatinina estimado por Cockcroft-Gault (mL/min). */
export function calcCockcroftGaultScore(
  idade: number,
  pesoKg: number,
  creatinina: number,
  sexoFeminino: boolean
): number {
  if (idade <= 0 || idade >= 140 || pesoKg <= 0 || creatinina <= 0) return NaN;
  const bruto = ((140 - idade) * pesoKg) / (72 * creatinina);
  return sexoFeminino ? bruto * 0.85 : bruto;
}

const cockcroft: ScoreDefinition = {
  id: 'cockcroft-gault',
  name: 'Cockcroft-Gault — clearance de creatinina',
  category: 'Nefrologia',
  description: 'Estimativa do clearance de creatinina para ajuste de dose de fármacos.',
  source: 'Cockcroft DW, Gault MH. Nephron. 1976;16:31-41.',
  fields: cockcroftFields,
  compute: (v) => {
    const clcr = calcCockcroftGaultScore(
      n(v, 'idade'),
      n(v, 'peso'),
      n(v, 'creatinina'),
      n(v, 'sexo') < 1
    );
    if (!Number.isFinite(clcr)) {
      return { score: NaN, scoreLabel: '—', interpretation: 'Preencha idade, peso e creatinina válidos.' };
    }
    const faixa =
      clcr >= 90
        ? 'Função renal preservada (≥ 90 mL/min)'
        : clcr >= 60
          ? 'Redução leve (60–89 mL/min)'
          : clcr >= 30
            ? 'Redução moderada (30–59 mL/min) — ajustar doses'
            : clcr >= 15
              ? 'Redução grave (15–29 mL/min) — ajustar doses'
              : 'Falência renal (< 15 mL/min)';
    return {
      score: clcr,
      scoreLabel: `${fmtPt(clcr, 0)} mL/min`,
      interpretation: faixa,
      detail: 'Não usar com creatinina instável (lesão renal aguda) nem em extremos de massa muscular.',
    };
  },
};

// ---------------------------------------------------------------------------
// 15. Framingham — risco cardiovascular global em 10 anos (D'Agostino 2008)
// ---------------------------------------------------------------------------
const framinghamFields: ScoreField[] = [
  sel('sexo', 'Sexo', [o('Masculino', 1), o('Feminino', 0)]),
  num('idade', 'Idade', 50, 'anos', 1, 'Validado para 30–74 anos sem doença cardiovascular prévia.'),
  num('colesterol', 'Colesterol total', 200, 'mg/dL'),
  num('hdl', 'HDL-colesterol', 50, 'mg/dL'),
  num('pas', 'Pressão arterial sistólica', 120, 'mmHg'),
  chk('tratada', 'Hipertensão em tratamento'),
  chk('tabagismo', 'Tabagismo atual'),
  chk('dm', 'Diabetes mellitus'),
];

/**
 * Risco de doença cardiovascular global em 10 anos (equação de Framingham
 * de D'Agostino et al., Circulation 2008), em porcentagem.
 */
export function calcFraminghamRisk10y(input: {
  sexoFeminino: boolean;
  idade: number;
  colesterolTotal: number;
  hdl: number;
  pas: number;
  hipertensaoTratada: boolean;
  tabagismo: boolean;
  diabetes: boolean;
}): number {
  const { sexoFeminino, idade, colesterolTotal, hdl, pas } = input;
  if (idade <= 0 || colesterolTotal <= 0 || hdl <= 0 || pas <= 0) return NaN;
  // Coeficientes da publicação original (modelo com lipídios).
  const coef = sexoFeminino
    ? {
        idade: 2.32888, colesterol: 1.20904, hdl: -0.70833,
        pasTratada: 2.82263, pasNaoTratada: 2.76157,
        tabagismo: 0.52873, diabetes: 0.69154,
        media: 26.1931, sobrevivenciaBasal: 0.95012,
      }
    : {
        idade: 3.06117, colesterol: 1.1237, hdl: -0.93263,
        pasTratada: 1.99881, pasNaoTratada: 1.93303,
        tabagismo: 0.65451, diabetes: 0.57367,
        media: 23.9802, sobrevivenciaBasal: 0.88936,
      };
  const soma =
    coef.idade * Math.log(idade) +
    coef.colesterol * Math.log(colesterolTotal) +
    coef.hdl * Math.log(hdl) +
    (input.hipertensaoTratada ? coef.pasTratada : coef.pasNaoTratada) * Math.log(pas) +
    (input.tabagismo ? coef.tabagismo : 0) +
    (input.diabetes ? coef.diabetes : 0);
  const risco = 1 - Math.pow(coef.sobrevivenciaBasal, Math.exp(soma - coef.media));
  return risco * 100;
}

const framingham: ScoreDefinition = {
  id: 'framingham',
  name: 'Framingham — risco cardiovascular em 10 anos',
  category: 'Cardiologia',
  description: 'Risco global de doença cardiovascular em 10 anos (30–74 anos, sem DCV prévia).',
  source: "D'Agostino RB Sr et al. Circulation. 2008;117:743-753.",
  fields: framinghamFields,
  compute: (v) => {
    const risco = calcFraminghamRisk10y({
      sexoFeminino: n(v, 'sexo') === 0,
      idade: n(v, 'idade'),
      colesterolTotal: n(v, 'colesterol'),
      hdl: n(v, 'hdl'),
      pas: n(v, 'pas'),
      hipertensaoTratada: b(v, 'tratada'),
      tabagismo: b(v, 'tabagismo'),
      diabetes: b(v, 'dm'),
    });
    if (!Number.isFinite(risco)) {
      return { score: NaN, scoreLabel: '—', interpretation: 'Preencha idade, lipídios e PAS válidos.' };
    }
    const faixa =
      risco < 10
        ? 'Risco baixo (< 10% em 10 anos)'
        : risco < 20
          ? 'Risco intermediário (10–20% em 10 anos)'
          : 'Risco alto (> 20% em 10 anos)';
    return {
      score: risco,
      scoreLabel: `${fmtPt(risco, 1)}% em 10 anos`,
      interpretation: faixa,
      detail: 'Fora da faixa etária validada ou com DCV prévia, o valor é apenas extrapolação.',
    };
  },
};

// ---------------------------------------------------------------------------
// 16. Clinical Frailty Scale (CFS)
// ---------------------------------------------------------------------------
const cfs: ScoreDefinition = {
  id: 'cfs',
  name: 'CFS — escala clínica de fragilidade',
  category: 'Geriatria',
  description: 'Fragilidade global do idoso, do muito apto ao terminal (1–9).',
  source: 'Rockwood K et al. CMAJ. 2005;173:489-495 (versão 2.0, 2020).',
  fields: [
    sel('nivel', 'Nível de fragilidade (situação basal, 2 semanas antes da doença aguda)', [
      o('1 — Muito apto: robusto, ativo, exercício regular', 1),
      o('2 — Apto: sem sintomas ativos, exercício ocasional', 2),
      o('3 — Controlando bem: comorbidades controladas, não ativo regularmente', 3),
      o('4 — Vulnerável: sintomas limitam atividades, mas independente', 4),
      o('5 — Fragilidade leve: ajuda em AIVD (finanças, transporte, medicação)', 5),
      o('6 — Fragilidade moderada: ajuda em todas as AIVD e no banho/vestir', 6),
      o('7 — Fragilidade grave: totalmente dependente para cuidados pessoais', 7),
      o('8 — Fragilidade muito grave: acamado, dependência total', 8),
      o('9 — Terminal: expectativa de vida < 6 meses', 9),
    ]),
  ],
  compute: (v) => {
    const total = n(v, 'nivel');
    const faixa =
      total <= 3
        ? 'Não frágil (1–3)'
        : total === 4
          ? 'Vulnerável / pré-frágil (4)'
          : total <= 6
            ? 'Fragilidade leve a moderada (5–6)'
            : 'Fragilidade grave (7–9)';
    return { score: total, scoreLabel: `CFS ${total}/9`, interpretation: faixa };
  },
};

// ---------------------------------------------------------------------------
// 17. Katz — atividades básicas de vida diária
// ---------------------------------------------------------------------------
const katzFields: ScoreField[] = [
  chk('banho', 'Banho — independente'),
  chk('vestir', 'Vestir-se — independente'),
  chk('higiene', 'Higiene pessoal / uso do vaso sanitário — independente'),
  chk('transferencia', 'Transferência (cama/cadeira) — independente'),
  chk('continencia', 'Continência — independente'),
  chk('alimentacao', 'Alimentação — independente'),
];

const katz: ScoreDefinition = {
  id: 'katz',
  name: 'Katz — atividades básicas de vida diária',
  category: 'Geriatria',
  description: 'Independência em 6 atividades básicas (marcar as independentes; 0–6).',
  source: 'Katz S et al. JAMA. 1963;185:914-919.',
  fields: katzFields,
  compute: (v) => {
    const total = sumFields(katzFields, v);
    const faixa =
      total === 6
        ? 'Independente em todas as atividades'
        : total >= 4
          ? 'Dependência parcial'
          : 'Dependência importante';
    return { score: total, scoreLabel: `${total}/6`, interpretation: faixa };
  },
};

// ---------------------------------------------------------------------------
// 18. Lawton — atividades instrumentais (versão dicotômica 0–8)
// ---------------------------------------------------------------------------
const lawtonFields: ScoreField[] = [
  chk('telefone', 'Usar o telefone — independente'),
  chk('compras', 'Fazer compras — independente'),
  chk('refeicoes', 'Preparar refeições — independente'),
  chk('casa', 'Cuidar da casa — independente'),
  chk('roupas', 'Lavar roupas — independente'),
  chk('transporte', 'Usar transporte / deslocar-se — independente'),
  chk('medicacao', 'Tomar a própria medicação — independente'),
  chk('financas', 'Lidar com finanças — independente'),
];

const lawton: ScoreDefinition = {
  id: 'lawton',
  name: 'Lawton — atividades instrumentais de vida diária',
  category: 'Geriatria',
  description: 'Independência em 8 atividades instrumentais (marcar as independentes; 0–8).',
  source: 'Lawton MP, Brody EM. Gerontologist. 1969;9:179-186.',
  fields: lawtonFields,
  compute: (v) => {
    const total = sumFields(lawtonFields, v);
    const faixa =
      total === 8
        ? 'Independente em todas as atividades instrumentais'
        : total >= 5
          ? 'Dependência parcial'
          : 'Dependência importante';
    return {
      score: total,
      scoreLabel: `${total}/8`,
      interpretation: faixa,
      detail: 'Versão dicotômica (independente = 1). Outras versões pontuam 7–21; registrar qual foi usada.',
    };
  },
};

// ---------------------------------------------------------------------------
// 19. Rankin modificada (mRS)
// ---------------------------------------------------------------------------
const rankin: ScoreDefinition = {
  id: 'rankin',
  name: 'Rankin modificada (mRS) — incapacidade',
  category: 'Neurologia',
  description: 'Incapacidade global, muito usada após AVC (0–6).',
  source: 'van Swieten JC et al. Stroke. 1988;19:604-607.',
  fields: [
    sel('nivel', 'Grau de incapacidade', [
      o('0 — Sem sintomas', 0),
      o('1 — Sem incapacidade significativa, apesar de sintomas', 1),
      o('2 — Incapacidade leve: independente, sem retomar tudo', 2),
      o('3 — Incapacidade moderada: alguma ajuda, anda sem assistência', 3),
      o('4 — Incapacidade moderada a grave: não anda sem assistência', 4),
      o('5 — Incapacidade grave: acamado, incontinente, cuidado constante', 5),
      o('6 — Óbito', 6),
    ]),
  ],
  compute: (v) => {
    const total = n(v, 'nivel');
    const faixa =
      total <= 1
        ? 'Desfecho favorável (0–1)'
        : total === 2
          ? 'Independente com limitação leve (2)'
          : total <= 3
            ? 'Dependência parcial (3)'
            : total <= 5
              ? 'Dependência importante (4–5)'
              : 'Óbito (6)';
    return { score: total, scoreLabel: `mRS ${total}/6`, interpretation: faixa };
  },
};

// ---------------------------------------------------------------------------
// 20. PPS — Palliative Performance Scale
// ---------------------------------------------------------------------------
const pps: ScoreDefinition = {
  id: 'pps',
  name: 'PPS — escala de desempenho paliativo',
  category: 'Cuidados paliativos',
  description: 'Funcionalidade em cuidados paliativos, em degraus de 10% (0–100%).',
  source: 'Anderson F et al. J Palliat Care. 1996;12:5-11.',
  fields: [
    sel('nivel', 'Nível de desempenho', [
      o('100% — Atividade normal, sem evidência de doença', 100),
      o('90% — Atividade normal, alguma evidência de doença', 90),
      o('80% — Atividade normal com esforço', 80),
      o('70% — Incapaz de atividade normal/trabalho, autocuidado completo', 70),
      o('60% — Autocuidado reduzido, assistência ocasional', 60),
      o('50% — Principalmente sentado/deitado, assistência importante', 50),
      o('40% — Principalmente na cama, assistência predominante', 40),
      o('30% — Totalmente acamado, cuidado total', 30),
      o('20% — Totalmente acamado, ingesta mínima', 20),
      o('10% — Totalmente acamado, só cuidados de conforto', 10),
      o('0% — Óbito', 0),
    ]),
  ],
  compute: (v) => {
    const total = n(v, 'nivel');
    const faixa =
      total >= 70
        ? 'Funcionalidade preservada (70–100%)'
        : total >= 40
          ? 'Funcionalidade reduzida (40–60%)'
          : total > 0
            ? 'Funcionalidade muito reduzida (10–30%)'
            : 'Óbito';
    return { score: total, scoreLabel: `PPS ${total}%`, interpretation: faixa };
  },
};

// ---------------------------------------------------------------------------
// 21. ECOG
// ---------------------------------------------------------------------------
const ecog: ScoreDefinition = {
  id: 'ecog',
  name: 'ECOG — performance status',
  category: 'Oncologia',
  description: 'Desempenho funcional em oncologia (0–5).',
  source: 'Oken MM et al. Am J Clin Oncol. 1982;5:649-655.',
  fields: [
    sel('nivel', 'Performance status', [
      o('0 — Totalmente ativo, sem restrições', 0),
      o('1 — Restrito em atividade extenuante; trabalho leve possível', 1),
      o('2 — Ambulatório, autocuidado completo, incapaz de trabalhar; > 50% do dia fora da cama', 2),
      o('3 — Autocuidado limitado; > 50% do dia na cama/cadeira', 3),
      o('4 — Totalmente incapaz; confinado à cama/cadeira', 4),
      o('5 — Óbito', 5),
    ]),
  ],
  compute: (v) => {
    const total = n(v, 'nivel');
    const faixa =
      total <= 1
        ? 'Bom desempenho (0–1)'
        : total === 2
          ? 'Desempenho intermediário (2)'
          : total <= 4
            ? 'Desempenho ruim (3–4)'
            : 'Óbito (5)';
    return { score: total, scoreLabel: `ECOG ${total}/5`, interpretation: faixa };
  },
};

// ---------------------------------------------------------------------------
// Catálogo completo (ordem de exibição)
// ---------------------------------------------------------------------------
export const SCORE_DEFINITIONS: ScoreDefinition[] = [
  glasgow,
  nihss,
  sofa,
  curb65,
  wellsTvp,
  wellsTep,
  genebra,
  cha2ds2vasc,
  hasBled,
  heart,
  timi,
  childPugh,
  meld,
  alvarado,
  cockcroft,
  framingham,
  cfs,
  katz,
  lawton,
  rankin,
  pps,
  ecog,
];

/** Busca escores por nome, categoria ou descrição (sem acento, minúsculas). */
export function searchScores(query: string): ScoreDefinition[] {
  const normalize = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const q = normalize(query);
  if (!q) return SCORE_DEFINITIONS;
  return SCORE_DEFINITIONS.filter((def) =>
    normalize(`${def.name} ${def.category} ${def.description} ${def.id}`).includes(q)
  );
}
