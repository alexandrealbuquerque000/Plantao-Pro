import type {
  EvolutionModel,
  Medication,
  MedicationBuilder,
  PadItem,
  PrescriberState,
  Protocol,
  ProtocolItem,
  SafetyBadge,
  WeightDoseResult,
} from '../types/clinical';

// Só prancheta e tema são salvos no navegador. A base clínica é oficial,
// embutida no site e somente para consulta: não é salva nem editável aqui.
export const STORAGE_KEYS = {
  PAD: 'plantaopro_pad_v4',
  THEME: 'plantaopro_theme_v4',
} as const;

// Chaves da época em que a base podia ser editada/importada pelo site.
// Servem apenas para a limpeza de migração abaixo.
export const LEGACY_DATABASE_STORAGE_KEYS = [
  'plantaopro_db_v4',
  'plantaopro_seen_expansions_v4',
] as const;

/**
 * Remove somente a base customizada antiga do navegador, para a base
 * oficial embutida ser sempre a exibida. Não toca na prancheta nem no
 * tema. Falha de armazenamento não pode impedir a abertura do site.
 */
export function clearLegacyDatabaseStorage(
  storage: Pick<Storage, 'removeItem'>
): void {
  for (const chave of LEGACY_DATABASE_STORAGE_KEYS) {
    try {
      storage.removeItem(chave);
    } catch {
      // Ignora: a base antiga já é ignorada na exibição de qualquer forma.
    }
  }
}

export function normalizeStr(str: string | undefined | null): string {
  return (str || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function getSafetyBadges(
  text: string,
  currentClCr: number | null
): SafetyBadge[] {
  const norm = normalizeStr(text);
  const badges: SafetyBadge[] = [];

  if (
    norm.includes('morfina') ||
    norm.includes('fentanil') ||
    norm.includes('diazepam') ||
    norm.includes('midazolam') ||
    norm.includes('fenobarbital') ||
    norm.includes('haloperidol') ||
    norm.includes('quetamina') ||
    norm.includes('codeina') ||
    norm.includes('tramadol')
  ) {
    badges.push({ label: 'Receita Especial', tone: 'purple' });
  }

  if (
    norm.includes('contraindicado na gestacao') ||
    norm.includes('ci gestacao') ||
    norm.includes('ibuprofeno') ||
    norm.includes('cetoprofeno') ||
    norm.includes('naproxeno') ||
    norm.includes('diclofenaco') ||
    norm.includes('nimesulida') ||
    norm.includes('ciprofloxacino') ||
    norm.includes('levofloxacino') ||
    norm.includes('doxiciclina') ||
    norm.includes('atorvastatina') ||
    norm.includes('captopril') ||
    norm.includes('enalapril') ||
    norm.includes('losartana') ||
    norm.includes('varfarina') ||
    norm.includes('metilergometrina') ||
    norm.includes('misoprostol') ||
    norm.includes('cabergolina')
  ) {
    badges.push({ label: 'Evitar Gestação', tone: 'rose' });
  }

  if (
    currentClCr !== null &&
    currentClCr < 45 &&
    (norm.includes('enoxaparina') ||
      norm.includes('vancomicina') ||
      norm.includes('cetoprofeno') ||
      norm.includes('ibuprofeno') ||
      norm.includes('piperacilina'))
  ) {
    badges.push({ label: `Alerta ClCr ${currentClCr}`, tone: 'amber' });
  }

  return badges;
}

export function filterMedications(
  medications: Medication[],
  searchQuery: string,
  activeFilter: string
): Medication[] {
  const q = normalizeStr(searchQuery);
  return medications.filter((m) => {
    const hay = normalizeStr(
      `${m.name} ${m.class || ''} ${m.aliases || ''} ${m.presentation} ${(m.regimens || [])
        .map((r) => r.condition)
        .join(' ')}`
    );
    if (q && !q.split(/\s+/).every((t) => hay.includes(t))) return false;

    const rNorm = normalizeStr(m.route);
    if (activeFilter === 'oral') return rNorm.includes('oral');
    if (activeFilter === 'iv') return rNorm.includes('intravenoso');
    if (activeFilter === 'im_sc')
      return rNorm.includes('intramuscular') || rNorm.includes('subcutaneo');
    if (activeFilter === 'inal_top')
      return (
        rNorm.includes('inalatorio') ||
        rNorm.includes('nasal') ||
        rNorm.includes('topico') ||
        rNorm.includes('vaginal')
      );
    if (activeFilter === 'ped')
      return normalizeStr(`${m.name} ${m.aliases || ''}`).includes('ped');
    return true;
  });
}

export function filterProtocols(
  protocols: Protocol[],
  searchQuery: string,
  activeFilter: string
): Protocol[] {
  const q = normalizeStr(searchQuery);
  return protocols.filter((p) => {
    const hay = normalizeStr(
      `${p.title} ${p.subarea} ${p.cid} ${p.setting} ${p.items
        .map((i) => i.name)
        .join(' ')} ${p.conduct}`
    );
    if (q && !q.split(/\s+/).every((t) => hay.includes(t))) return false;
    if (activeFilter === 'all') return true;
    if (activeFilter === 'emergencia' || activeFilter === 'go') {
      return p.area === activeFilter;
    }
    return p.subarea === activeFilter;
  });
}

export function filterEvolutions(
  evolutions: EvolutionModel[],
  searchQuery: string,
  activeFilter: string
): EvolutionModel[] {
  const q = normalizeStr(searchQuery);
  return evolutions.filter((ev) => {
    const hay = normalizeStr(
      `${ev.title} ${ev.category} ${ev.tags || ''} ${ev.content}`
    );
    if (q && !hay.includes(q)) return false;
    if (activeFilter !== 'all' && ev.category !== activeFilter) return false;
    return true;
  });
}

export function getMedicationBuilderOptions(med: Medication): MedicationBuilder {
  if (med.builder && med.builder.presentations && med.builder.presentations.length > 0) {
    return med.builder;
  }
  const isOral = normalizeStr(med.route).includes('oral');
  const isIV = normalizeStr(med.route).includes('intravenoso');

  return {
    presentations: [med.presentation || 'Apresentação padrão'],
    routes: (med.route || 'USO ORAL')
      .split('/')
      .map((r) => {
        const trimmed = r.trim();
        return trimmed.startsWith('USO') ? trimmed : `USO ${trimmed}`;
      }),
    doses: (med.regimens || [])
      .map((r) => r.dose.split('.')[0].trim())
      .slice(0, 4)
      .concat(['01 unidade']),
    frequencies: isIV
      ? [
          'Dose única',
          'De 6/6 horas',
          'De 8/8 horas',
          'De 12/12 horas',
          '1x ao dia (24/24h)',
          'Infusão Contínua (BIC)',
        ]
      : [
          'De 6/6 horas',
          'De 8/8 horas',
          'De 12/12 horas',
          '1x ao dia (24/24h)',
          'Dose única',
          'Se dor ou febre',
        ],
    durations: isOral
      ? ['Por 5 dias', 'Por 7 dias', 'Por 10 dias', 'Uso contínuo', 'Dose única']
      : ['Dose única', 'Por 5 dias', 'Por 7 dias', 'Durante internação'],
    quantities: isOral
      ? ['01 CAIXA', '14 COMPRIMIDOS', '21 COMPRIMIDOS', '28 COMPRIMIDOS', 'USO CONTÍNUO']
      : ['01 AMPOLA', '02 AMPOLAS', '05 AMPOLAS', '10 AMPOLAS'],
    instructions: [
      med.dilution ||
        (isOral ? 'Tomar via oral com água.' : 'Administrar conforme diluição padrão.'),
    ],
  };
}

export function buildFormattedPrescriptionText(
  medName: string,
  state: Pick<
    PrescriberState,
    'route' | 'presentation' | 'quantity' | 'dose' | 'frequency' | 'duration' | 'instruction'
  >
): string {
  const cleanName = medName.split('(')[0].trim();
  const header = `${state.route}\n${cleanName} (${state.presentation}) — ${state.quantity}`;
  const bodyParts = [state.dose, state.frequency, state.duration]
    .filter(Boolean)
    .join(', ');
  const extra = state.instruction
    ? `\nModo de uso / Preparo: ${state.instruction}`
    : '';
  return `${header}\nPosologia: ${bodyParts}.${extra}`;
}

export function createQuickMedicationPadItem(med: Medication): PadItem {
  const reg = (med.regimens && med.regimens[0]) || {
    condition: 'Esquema padrão',
    dose: med.presentation,
  };
  const cleanName = med.name.split('(')[0].trim();

  let itemName = `${cleanName} (${med.presentation})`;
  let itemRoute = med.route;
  let itemPosology = reg.dose;

  if (reg.preset) {
    itemRoute = reg.preset.route || med.route;
    itemName = `${cleanName} (${reg.preset.presentation || med.presentation}) — ${
      reg.preset.quantity || '01 CAIXA'
    }`;
    const parts = [reg.preset.dose, reg.preset.frequency, reg.preset.duration]
      .filter(Boolean)
      .join(', ');
    itemPosology = `${parts}.${
      reg.preset.instruction ? ` ${reg.preset.instruction}` : ''
    }`;
  }

  return {
    id: `pad-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    route: itemRoute,
    name: itemName,
    posology: itemPosology,
    orientations: '',
  };
}

export function computeWeightDose(
  med: Pick<Medication, 'weightRule'> | null | undefined,
  w: number
): WeightDoseResult | null {
  if (!med || !med.weightRule || !w || w <= 0) return null;

  switch (med.weightRule) {
    case 'amoxicilina_ped': {
      const daily50 = Math.round(w * 50);
      const ml8h = (daily50 / 3 / 50).toFixed(1);
      const ml12h = (daily50 / 2 / 50).toFixed(1);
      return {
        summary: `${ml8h} mL VO de 8/8h (ou ${ml12h} mL VO de 12/12h) — 50 mg/kg/dia`,
        detail: `Dose diária (50 mg/kg): ${daily50} mg/dia. Suspensão 250 mg/5 mL: dar ${ml8h} mL de 8/8h ou ${ml12h} mL de 12/12h.`,
      };
    }
    case 'adrenalina': {
      const pedIm = Math.min(0.3, w * 0.01).toFixed(2);
      return {
        summary: `Anafilaxia Pediátrica: ${pedIm} mL (${pedIm} mg) IM no vasto lateral`,
        detail: `Anafilaxia Pediatria (0,01 mg/kg, máx 0,3 mg): ${pedIm} mL IM puro. Adulto: 0,5 mL IM.`,
      };
    }
    case 'noradrenalina': {
      const mlMin = ((0.05 * w * 60) / 64).toFixed(1);
      const mlMax = ((1.0 * w * 60) / 64).toFixed(1);
      return {
        summary: `Iniciar BIC a ${mlMin} mL/h (0,05 mcg/kg/min) — Solução 64 mcg/mL`,
        detail: `Solução 16 mg + 234 mL SG 5% (64 mcg/mL): 0,05 mcg/kg/min = ${mlMin} mL/h | 1,0 mcg/kg/min = ${mlMax} mL/h.`,
      };
    }
    case 'dobutamina': {
      const mlStart = ((2.5 * w * 60) / 1000).toFixed(1);
      const ml10 = ((10 * w * 60) / 1000).toFixed(1);
      return {
        summary: `Iniciar BIC a ${mlStart} mL/h (2,5 mcg/kg/min) — Solução 1000 mcg/mL`,
        detail: `Solução 250 mg + 230 mL SF 0,9% (1000 mcg/mL): 2,5 mcg/kg/min = ${mlStart} mL/h | 10 mcg/kg/min = ${ml10} mL/h.`,
      };
    }
    case 'enoxaparina': {
      const full = Math.round(w * 1);
      return {
        summary: `${full} mg SC de 12/12 horas (1 mg/kg/dose)`,
        detail: `Anticoagulação plena (1 mg/kg): ${full} mg SC 12/12h (ou ${full} mg SC 1x/dia se ClCr < 30 mL/min).`,
      };
    }
    case 'alteplase': {
      const total = Math.min(90, w * 0.9);
      const totalStr = total.toFixed(1);
      const bolus = (total * 0.1).toFixed(1);
      const inf = (total * 0.9).toFixed(1);
      return {
        summary: `Total ${totalStr} mg: ${bolus} mg bolus IV 1 min + ${inf} mg BIC em 60 min`,
        detail: `AVCi (0,9 mg/kg, máx 90 mg): Dose total ${totalStr} mg -> ${bolus} mL bolus + ${inf} mL em 1h.`,
      };
    }
    case 'etomidato': {
      const mg = w * 0.3;
      const ml = (mg / 2).toFixed(1);
      return {
        summary: `${mg.toFixed(1)} mg (${ml} mL) IV em bolus rápido (0,3 mg/kg)`,
        detail: `SRI Etomidato (2 mg/mL): ${mg.toFixed(1)} mg = ${ml} mL IV bolus.`,
      };
    }
    case 'quetamina': {
      const mg = Math.round(w * 1.5);
      const ml = (mg / 50).toFixed(1);
      return {
        summary: `${mg} mg (${ml} mL) IV lento em 60s (1,5 mg/kg)`,
        detail: `SRI Quetamina (50 mg/mL): ${mg} mg = ${ml} mL IV lento.`,
      };
    }
    case 'propofol': {
      const mg = Math.round(w * 1.5);
      const ml = (mg / 10).toFixed(1);
      return {
        summary: `${mg} mg (${ml} mL) IV em bolus (1,5 mg/kg)`,
        detail: `SRI Propofol (10 mg/mL): ${mg} mg = ${ml} mL IV bolus.`,
      };
    }
    case 'succinilcolina': {
      const mg = Math.round(w * 1.5);
      const ml = (mg / 10).toFixed(1);
      return {
        summary: `${mg} mg (${ml} mL da sol. 10 mg/mL) IV bolus (1,5 mg/kg)`,
        detail: `Succinilcolina (100 mg + 10 mL AD): ${mg} mg = ${ml} mL IV bolus.`,
      };
    }
    case 'rocuronio': {
      const mg = Math.round(w * 1.0);
      const ml = (mg / 10).toFixed(1);
      return {
        summary: `${mg} mg (${ml} mL) IV em bolus (1,0 mg/kg)`,
        detail: `Rocurônio (10 mg/mL): ${mg} mg = ${ml} mL IV bolus.`,
      };
    }
    case 'fenitoina': {
      const mg = Math.round(w * 20);
      const amps = (mg / 250).toFixed(1);
      return {
        summary: `${mg} mg (${amps} ampolas) + 250 mL SF 0,9% IV em 30 min (20 mg/kg)`,
        detail: `Hidantalização (20 mg/kg): ${mg} mg (${amps} amp de 250 mg) em 250 mL SF 0,9%, máx 50 mg/min.`,
      };
    }
    case 'sf09': {
      const v30 = Math.round(w * 30);
      const v10 = Math.round(w * 10);
      const v20 = Math.round(w * 20);
      return {
        summary: `${v30} mL IV rápido (30 mL/kg — Sepse/Anafilaxia)`,
        detail: `30 mL/kg = ${v30} mL | Dengue Grupo C (10 mL/kg) = ${v10} mL | Dengue Grupo D (20 mL/kg) = ${v20} mL.`,
      };
    }
    case 'insulina': {
      const b = (w * 0.1).toFixed(1);
      const mlh = ((w * 0.1) / 0.2).toFixed(1);
      return {
        summary: `Bolus ${b} UI IV + BIC ${mlh} mL/h (${b} UI/h — sol. 0,2 UI/mL)`,
        detail: `CAD (0,1 UI/kg): Bolus ${b} UI IV + BIC a ${mlh} mL/h (50 UI + 250 mL SF 0,9%).`,
      };
    }
    case 'nac': {
      const f1 = Math.min(15000, Math.round(w * 150));
      const f2 = Math.min(5000, Math.round(w * 50));
      const f3 = Math.min(10000, Math.round(w * 100));
      return {
        summary: `1ª fase: ${(f1 / 1000).toFixed(1)} g IV em 1h (150 mg/kg, máx 15 g)`,
        detail: `Intoxicação Paracetamol (21h): 1ª fase ${(f1 / 1000).toFixed(1)} g (1h) | 2ª fase ${(f2 / 1000).toFixed(1)} g (4h) | 3ª fase ${(f3 / 1000).toFixed(1)} g (16h).`,
      };
    }
    case 'albumina': {
      const d1 = Math.round(w * 1.5);
      const d3 = Math.round(w * 1.0);
      return {
        summary: `PBE Dia 1: ${d1} g (${Math.ceil(d1 / 10)} frascos 50 mL) IV (1,5 g/kg)`,
        detail: `PBE: D1 (1,5 g/kg) = ${d1} g (${(d1 / 0.2).toFixed(0)} mL) | D3 (1,0 g/kg) = ${d3} g (${(d3 / 0.2).toFixed(0)} mL).`,
      };
    }
    case 'fentanil': {
      const mcg = Math.round(w * 2);
      const ml = (mcg / 50).toFixed(1);
      return {
        summary: `${mcg} mcg (${ml} mL) IV lento pré-SRI (2 mcg/kg)`,
        detail: `Pré-tratamento SRI (1–3 mcg/kg): 2 mcg/kg = ${mcg} mcg (${ml} mL puro lento).`,
      };
    }
    case 'furosemida': {
      const low = Math.round(w * 0.5);
      const high = Math.round(w * 1.0);
      return {
        summary: `${low} a ${high} mg IV em bolus (0,5 a 1 mg/kg)`,
        detail: `EAP / IC Descompensada (0,5–1 mg/kg): ${low} a ${high} mg (${(low / 10).toFixed(1)} a ${(high / 10).toFixed(1)} mL) IV bolus.`,
      };
    }
    case 'midazolam': {
      const bolus = (w * 0.2).toFixed(1);
      const bicLow = (w * 0.05).toFixed(1);
      const bicHigh = (w * 0.1).toFixed(1);
      return {
        summary: `Ataque ${bolus} mg IV + BIC ${bicLow} a ${bicHigh} mL/h (sol. 1 mg/mL)`,
        detail: `Sedação/EME: Ataque 0,2 mg/kg = ${bolus} mg | Manutenção BIC (1 mg/mL): ${bicLow} a ${bicHigh} mL/h.`,
      };
    }
    case 'morfina': {
      const mg = Math.min(10, w * 0.1).toFixed(1);
      return {
        summary: `2 a 4 mg IV lento (até 0,1 mg/kg = ${mg} mg da sol. 1 mg/mL)`,
        detail: `Solução decimal 1 mg/mL: iniciar 2 a 4 mL IV lento; dose cheia 0,1 mg/kg = ${mg} mg (${mg} mL).`,
      };
    }
    case 'prednisona': {
      const mg = Math.min(60, Math.round(w * 1));
      return {
        summary: `${mg} mg VO 1x/dia pela manhã (1 mg/kg/dia, máx 60 mg)`,
        detail: `Dose anti-inflamatória/neurite (1 mg/kg/dia, máx 60 mg): ${mg} mg/dia VO.`,
      };
    }
    default:
      return null;
  }
}

export function formatProtocolText(
  protocol: Pick<Protocol, 'orientations'>,
  items: ProtocolItem[]
): string {
  const grouped: Record<string, ProtocolItem[]> = {};
  items.forEach((it) => {
    const r = it.route || 'USO ORAL';
    if (!grouped[r]) grouped[r] = [];
    grouped[r].push(it);
  });

  const out: string[] = [];
  let counter = 1;
  Object.keys(grouped).forEach((route) => {
    out.push(route);
    grouped[route].forEach((it) => {
      out.push(`${counter}. ${it.name}`);
      out.push(`   ${it.posology}`);
      counter++;
    });
    out.push('');
  });

  if (protocol.orientations) {
    out.push('ORIENTAÇÕES:');
    out.push(protocol.orientations);
  }
  return out.join('\n').trim();
}

export function buildPranchetaText(
  activePad: PadItem[],
  includeOrientations: boolean,
  uppercase: boolean
): string {
  if (activePad.length === 0) return '';
  const grouped: Record<string, PadItem[]> = {};
  activePad.forEach((item) => {
    const r = item.route || 'USO ORAL';
    if (!grouped[r]) grouped[r] = [];
    grouped[r].push(item);
  });

  const lines: string[] = [];
  let num = 1;
  const orients = new Set<string>();

  Object.keys(grouped).forEach((route) => {
    lines.push(route);
    grouped[route].forEach((it) => {
      lines.push(`${num}. ${it.name}`);
      lines.push(`   ${it.posology}`);
      if (it.orientations) orients.add(it.orientations);
      num++;
    });
    lines.push('');
  });

  if (includeOrientations && orients.size > 0) {
    lines.push('ORIENTAÇÕES:');
    orients.forEach((o) => lines.push(o));
  }

  let result = lines.join('\n').trim();
  if (uppercase) result = result.toUpperCase();
  return result;
}

export function detectPadSafetyAlerts(
  activePad: PadItem[],
  currentClCr: number | null
): string[] {
  if (activePad.length === 0) return [];
  const alerts: string[] = [];
  const fullStr = normalizeStr(
    activePad.map((i) => `${i.name} ${i.posology}`).join(' ')
  );
  const aines = ['ibuprofeno', 'cetoprofeno', 'naproxeno', 'diclofenaco', 'nimesulida'].filter(
    (a) => fullStr.includes(a)
  );
  if (aines.length >= 2) {
    alerts.push(
      `Duplicidade de AINE detectada (${aines.join(' + ')}): risco de toxicidade GI e renal.`
    );
  }
  if (
    currentClCr !== null &&
    currentClCr < 45 &&
    (fullStr.includes('enoxaparina') ||
      fullStr.includes('ibuprofeno') ||
      fullStr.includes('cetoprofeno'))
  ) {
    alerts.push(
      `Atenção Função Renal (ClCr ${currentClCr} mL/min): revisar dose de heparina ou evitar AINE.`
    );
  }
  return alerts;
}

// =========================================================================
// CLINICAL CALCULATORS PURE FUNCTIONS
// =========================================================================

export function getTrimesterLabel(weeks: number): string {
  if (weeks < 14) return '1º Trimestre';
  if (weeks < 28) return '2º Trimestre';
  return '3º Trimestre';
}

export function calcObFromDum(
  dumStr: string,
  referenceDate: Date = new Date()
): { valid: boolean; text: string; weeks?: number; days?: number; dpp?: string } {
  if (!dumStr) return { valid: false, text: 'Selecione a data da DUM' };
  const dum = new Date(`${dumStr}T12:00:00`);
  const nowMid = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    12,
    0,
    0
  );
  const diffDays = Math.floor((nowMid.getTime() - dum.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0 || Number.isNaN(diffDays)) {
    return { valid: false, text: 'Data futura inválida' };
  }
  const weeks = Math.floor(diffDays / 7);
  const days = diffDays % 7;
  const dppDate = new Date(dum.getTime() + 280 * 24 * 60 * 60 * 1000);
  const dpp = dppDate.toLocaleDateString('pt-BR');
  return {
    valid: true,
    weeks,
    days,
    dpp,
    text: `IG: ${weeks}s ${days}d (${getTrimesterLabel(weeks)}) | DPP: ${dpp}`,
  };
}

export function calcObFromUsg(
  usgDateStr: string,
  usgWeeks: number,
  usgDays: number = 0,
  referenceDate: Date = new Date()
): { valid: boolean; text: string; weeks?: number; days?: number; dpp?: string } {
  if (!usgDateStr || Number.isNaN(usgWeeks)) {
    return { valid: false, text: 'Preencha a data e as semanas do 1º USG' };
  }
  const usgDate = new Date(`${usgDateStr}T12:00:00`);
  const nowMid = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
    12,
    0,
    0
  );
  const elapsedDays = Math.floor(
    (nowMid.getTime() - usgDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (elapsedDays < 0 || Number.isNaN(elapsedDays)) {
    return { valid: false, text: 'Data do USG não pode ser futura' };
  }
  const totalDaysAtUsg = usgWeeks * 7 + (usgDays || 0);
  const currentTotalDays = totalDaysAtUsg + elapsedDays;
  const curWeeks = Math.floor(currentTotalDays / 7);
  const curDays = currentTotalDays % 7;
  const remainingDaysTo280 = 280 - currentTotalDays;
  const dppDate = new Date(nowMid.getTime() + remainingDaysTo280 * 24 * 60 * 60 * 1000);
  const dpp = dppDate.toLocaleDateString('pt-BR');
  return {
    valid: true,
    weeks: curWeeks,
    days: curDays,
    dpp,
    text: `IG Hoje: ${curWeeks}s ${curDays}d (${getTrimesterLabel(
      curWeeks
    )}) | DPP (USG): ${dpp}`,
  };
}

export function calcCockcroftGault(
  age: number,
  weight: number,
  creatinine: number,
  sexFactor: number
): { clcr: number; statusLabel: string } {
  const safeCr = creatinine > 0 ? creatinine : 1;
  const clcr = Math.round(((140 - age) * weight * sexFactor) / (72 * safeCr));
  const statusLabel =
    clcr < 30
      ? '(Disfunção Grave — Ajustar ATB e Enoxaparina!)'
      : clcr < 60
      ? '(Disfunção Moderada)'
      : '(Preservada)';
  return { clcr, statusLabel };
}

export function calcCurb65(points: number): {
  points: number;
  message: string;
  protocolId: string;
} {
  const message =
    points <= 1
      ? '0–1 pt: Tratamento Ambulatorial (PAC)'
      : points === 2
      ? '2 pts: Internação em Enfermaria'
      : '3–5 pts: Pneumonia Grave — Avaliar UTI';
  const protocolId = points <= 1 ? 'prot-pac-ambulatorial' : 'prot-pac-internado';
  return { points, message, protocolId };
}

export function calcCha2ds2Vasc(points: number): string {
  const rec =
    points >= 2
      ? 'Anticoagulação oral recomendada (DOAC ou Varfarina)'
      : points === 1
      ? 'Considerar anticoagulação oral'
      : 'Baixo risco';
  return `CHA₂DS₂-VASc = ${points} pontos — ${rec}`;
}

export function calcWellsTep(points: number): string {
  const rec =
    points > 4
      ? 'TEP Provável (> 4 pts): AngioTC de Tórax'
      : 'TEP Improvável (≤ 4 pts): Solicitar D-dímero';
  return `Wells = ${points} pontos — ${rec}`;
}

export function calcPam(pas: number, pad: number): { pam: number; text: string } {
  const pam = Math.round((pas + 2 * pad) / 3);
  const note = pam < 65 ? '(Hipotensão / Alvo Sepse ≥ 65 mmHg)' : '(Adequada)';
  return { pam, text: `PAM = ${pam} mmHg ${note}` };
}

export function calcGlasgow(o: number, v: number, m: number): { total: number; text: string } {
  const total = o + v + m;
  const note = total <= 8 ? '— TCE Grave / Indicação de IOT!' : '';
  return { total, text: `Glasgow = ${total}/15 (AO ${o} + RV ${v} + RM ${m}) ${note}`.trim() };
}

export function calcCorrectedSodium(na: number, glucose: number): string {
  const corr = (na + 0.016 * Math.max(0, glucose - 100)).toFixed(1);
  return `Sódio Corrigido = ${corr} mEq/L`;
}

export function calcHollidayAndDengue(weight: number) {
  const h24 =
    weight <= 10
      ? weight * 100
      : weight <= 20
      ? 1000 + (weight - 10) * 50
      : 1500 + (weight - 20) * 20;
  return {
    holliday24h: Math.round(h24),
    hollidayRate: (h24 / 24).toFixed(1),
    dengueABTotal: Math.round(weight * 60),
    dengueABSro: Math.round(weight * 20),
    dengueABLiquids: Math.round(weight * 40),
    dengueC: Math.round(weight * 10),
    dengueD: Math.round(weight * 20),
  };
}
