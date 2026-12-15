import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CALIBRATION_LAB_SAMPLE,
  reconstructPdfLinesFromItems,
  transcribeExamText,
} from './labTranscriber';

test('transcribeExamText matches exact calibration output and omits absolute differential counts', () => {
  const result = transcribeExamText(CALIBRATION_LAB_SAMPLE, {
    mode: 'lean',
    showDifferential: true,
    separator: ' | ',
  });

  assert.equal(result.kind, 'lab');
  assert.equal(
    result.formatted,
    'LAB (13/12): HB 11,4 G/DL | HT 34,2% | LEUCO 14.200 /MM3 (BAST 6% / SEG 78% / LINF 11% / MON 5% / EOS 0% / BASO 0%) | PLQ 312.000 /MM3 | CR 1,45 MG/DL | UR 58 MG/DL | NA 138 MEQ/L | K 4,9 MEQ/L | PCR 84,5 MG/L'
  );
  // Ensure no absolute differential counts leaked
  assert.ok(!result.formatted.includes('852'));
  assert.ok(!result.formatted.includes('11.076'));
});

test('transcribeExamText toggles complete, abnormal-only, hide differential, and separators cleanly', () => {
  const complete = transcribeExamText(CALIBRATION_LAB_SAMPLE, {
    mode: 'complete',
    showDifferential: true,
    separator: ' | ',
  });
  assert.match(complete.formatted, /VCM 86,0 FL/);

  const abnormal = transcribeExamText(CALIBRATION_LAB_SAMPLE, {
    mode: 'abnormal',
    showDifferential: false,
    separator: ' / ',
  });
  // NA 138, K 4,9, PLQ 312.000 are normal and omitted in abnormal-only mode
  assert.ok(!abnormal.formatted.includes('NA 138 MEQ/L'));
  assert.ok(!abnormal.formatted.includes('PLQ 312.000 /MM3'));
  assert.ok(abnormal.formatted.includes('HB 11,4 G/DL'));
  assert.ok(abnormal.formatted.includes('CR 1,45 MG/DL'));
  assert.ok(abnormal.formatted.includes('PCR 84,5 MG/L'));
  // Differential percentages omitted when showDifferential = false
  assert.ok(abnormal.formatted.includes('LEUCO 14.200 /MM3'));
  assert.ok(!abnormal.formatted.includes('BAST 6%'));
  // Custom separator applied
  assert.ok(abnormal.formatted.includes(' / '));
});

test('transcribeExamText groups multiple dates chronologically and handles gasometry + EAS', () => {
  const multi = `
Data da Coleta: 10/12/2026
Hemoglobina: 10,2 g/dL
Creatinina: 1,9 mg/dL

Data da Coleta: 12/12/2026
Hemoglobina: 10,8 g/dL
Creatinina: 1,3 mg/dL
Gasometria Arterial:
pH: 7,32
pCO2: 48 mmHg
pO2: 82 mmHg
HCO3: 24 mEq/L
BE: -1,5
SatO2: 96%
Lactato: 2,4 mmol/L

Urina Tipo 1 (EAS):
Densidade: 1.020
pH: 6,0
Leucócitos: Positivo
Nitrito: Negativo
Proteínas: Ausente
`;

  const res = transcribeExamText(multi, {
    mode: 'lean',
    showDifferential: true,
    separator: ' | ',
  });

  const lines = res.formatted.split('\n');
  assert.equal(lines[0], 'LAB (10/12): HB 10,2 G/DL | CR 1,9 MG/DL');
  assert.equal(lines[1], 'LAB (12/12): HB 10,8 G/DL | CR 1,3 MG/DL');
  assert.match(lines[2], /^GASO ART \(12\/12\): PH 7,32 \| PCO2 48 MMHG \| PO2 82 MMHG \| HCO3 24 MEQ\/L \| BE -1,5 MEQ\/L \| SAT 96% \| LACT 2,4 MMOL\/L/);
  assert.match(lines[3], /^EAS \(12\/12\): DENS 1020 \| PH 6,0 \| LEUCO POS \| NIT NEG \| PROT AUSENTE/);
});

test('transcribeExamText formats descriptive imaging reports concisely in uppercase', () => {
  const ctReport = `
TOMOGRAFIA COMPUTADORIZADA DE TÓRAX
Data do exame: 13/12/2026
Técnica: Cortes axiais sem contraste venoso.
Conclusão: Consolidação parenquimatosa em lobo inferior direito com pequeno derrame pleural ipsilateral. Sem pneumotórax.
Assinado eletronicamente por Dr. Fulano CRM 12345.
`;
  const res = transcribeExamText(ctReport, {
    mode: 'lean',
    showDifferential: true,
    separator: ' | ',
  });

  assert.equal(res.kind, 'imaging');
  assert.equal(
    res.formatted,
    'TC TÓRAX (13/12): CONSOLIDAÇÃO PARENQUIMATOSA EM LOBO INFERIOR DIREITO COM PEQUENO DERRAME PLEURAL IPSILATERAL. SEM PNEUMOTÓRAX'
  );
});

test('reconstructPdfLinesFromItems orders multi-column PDF text spatially by Y then X', () => {
  const lines = reconstructPdfLinesFromItems([
    { str: '11,4 g/dL', x: 220, y: 700 },
    { str: 'Hemoglobina:', x: 40, y: 701 },
    { str: '1,45 mg/dL', x: 220, y: 680 },
    { str: 'Creatinina:', x: 40, y: 679 },
  ]);

  assert.deepEqual(lines, [
    'Hemoglobina: | 11,4 g/dL',
    'Creatinina: | 1,45 mg/dL',
  ]);
  // E o parser lê o valor depois do separador de coluna normalmente.
  const r = transcribeExamText(lines.join('\n'), {
    mode: 'complete', showDifferential: true, separator: ' | ',
  });
  assert.match(r.formatted, /HB 11,4 G\/DL/);
  assert.match(r.formatted, /CR 1,45 MG\/DL/);
});

// --- Regressões relatadas pelo Alexandre em 14/12/2026 (v1.4.0) ---

test('plaquetas/leucócitos sem separador de milhar não são truncados (83000 ≠ 830)', () => {
  const r = transcribeExamText(
    'Data da Coleta: 14/12/2026\nHemoglobina: 11,4 g/dL\nLeucócitos: 14200 /mm³\nPlaquetas: 83000 /mm³',
    { mode: 'complete', showDifferential: true, separator: ' | ' }
  );
  assert.match(r.formatted, /LEUCO 14\.200 \/MM3/);
  assert.match(r.formatted, /PLQ 83\.000 \/MM3/);
  assert.ok(!/\bPLQ 830\b/.test(r.formatted));
  assert.deepEqual(r.warnings, []);
});

test('milhar brasileiro, mil/mm³ e x10³/µL convergem para o mesmo valor com unidade', () => {
  for (const texto of [
    'Plaquetas: 83.000 /mm³',
    'Plaquetas: 83000 /mm³',
    'Plaquetas: 83 mil/mm³',
    'Plaquetas: 83 x10³/µL',
    'Plaquetas (/mm³): 83.000',
    'Plaquetas: 83 000 /mm³',
  ]) {
    const r = transcribeExamText(texto, {
      mode: 'complete', showDifferential: true, separator: ' | ',
    });
    assert.match(r.formatted, /PLQ 83\.000 \/MM3/, texto);
    assert.deepEqual(r.warnings, [], texto);
  }
});

test('unidade do laudo é preservada e unidade ausente recebe a canônica', () => {
  const r = transcribeExamText(
    'PCR: 8,45 mg/dL\nTroponina: 0,04 ng/mL\nD-dímero: 0,8 µg/mL\nCreatinina: 1,45\nHemoglobina: 114 g/L',
    { mode: 'complete', showDifferential: true, separator: ' | ' }
  );
  assert.match(r.formatted, /PCR 8,45 MG\/DL/);
  assert.match(r.formatted, /TROP 0,04 NG\/ML/);
  assert.match(r.formatted, /D-DIM 0,8 UG\/ML/);
  assert.match(r.formatted, /CR 1,45 MG\/DL/);
  assert.match(r.formatted, /HB 114 G\/L/);
  assert.deepEqual(r.warnings, []);
});

test('valor ambíguo ou implausível é sinalizado [CONFERIR], nunca chutado', () => {
  const r = transcribeExamText('Plaquetas: 83\nLeucócitos: 14,2', {
    mode: 'complete', showDifferential: true, separator: ' | ',
  });
  assert.match(r.formatted, /PLQ 83 \/MM3 \[CONFERIR\]/);
  assert.match(r.formatted, /LEUCO 14,2 \/MM3 \[CONFERIR\]/);
  assert.ok(r.warnings.length >= 2);
  // Não inventa 83.000 nem 14.200 sem a unidade de milhar no laudo.
  assert.ok(!r.formatted.includes('83.000'));
  assert.ok(!r.formatted.includes('14.200'));
});

test('rótulo com sigla/unidade entre parênteses e HbA1c não apagam a hemoglobina', () => {
  const r = transcribeExamText(
    'Hemoglobina glicada: 6,2 %\nHemoglobina (Hb): 11,4 g/dL\nCreatinina (mg/dL) 1,45',
    { mode: 'complete', showDifferential: true, separator: ' | ' }
  );
  assert.match(r.formatted, /HB 11,4 G\/DL/);
  assert.match(r.formatted, /HBA1C 6,2%/);
  assert.match(r.formatted, /CR 1,45 MG\/DL/);
});

test('linfócitos atípicos não trocam com linfócitos', () => {
  const r = transcribeExamText(
    'Leucócitos: 10.000 /mm³\nLinfócitos atípicos: 3%\nLinfócitos: 25%\nSegmentados: 60%',
    { mode: 'complete', showDifferential: true, separator: ' | ' }
  );
  assert.match(r.formatted, /LINF 25%/);
  assert.match(r.formatted, /LINF ATIP 3%/);
});

test('itens antes omitidos entram; desconhecidos vão para conferência', () => {
  const r = transcribeExamText(
    [
      'Hemoglobina: 11,4 g/dL',
      'Eritrócitos: 4,10 milhões/mm³',
      'VPM: 9,8 fL',
      'Fibrinogênio: 420 mg/dL',
      'Vitamina D 25-OH: 22 ng/mL',
      'Ferro sérico: 45 µg/dL',
      'Tipagem sanguínea: O positivo',
      'VDRL: 1:64',
      'Anti-HBs: Reagente',
      'Marcador Experimental X: 7,7',
    ].join('\n'),
    { mode: 'complete', showDifferential: true, separator: ' | ' }
  );
  assert.match(r.formatted, /ERIT 4,10 MILHOES\/MM3/);
  assert.match(r.formatted, /VPM 9,8 FL/);
  assert.match(r.formatted, /FIBRIN 420 MG\/DL/);
  assert.match(r.formatted, /VIT D 22 NG\/ML/);
  assert.match(r.formatted, /FERRO 45 UG\/DL/);
  assert.match(r.formatted, /TIPAGEM O POS/);
  assert.match(r.formatted, /VDRL 1:64/);
  assert.match(r.formatted, /ANTI-HBS REAGENTE/);
  assert.deepEqual(r.unrecognized, ['MARCADOR EXPERIMENTAL X']);
});

test('OCR com O no lugar de zero e l no lugar de um é corrigido', () => {
  const r = transcribeExamText(
    'Plaquetas: 83.OOO /mm3\nLeucocitos: l4.200 /mm3\nHemoglobina: 11,4 g/dl',
    { mode: 'complete', showDifferential: true, separator: ' | ' }
  );
  assert.match(r.formatted, /PLQ 83\.000 \/MM3/);
  assert.match(r.formatted, /LEUCO 14\.200 \/MM3/);
  assert.match(r.formatted, /HB 11,4 G\/DL/);
});

test('faixa de referência antes do resultado não vira o valor', () => {
  const r = transcribeExamText('Hemoglobina 12,0 - 16,0 11,4 g/dL', {
    mode: 'complete', showDifferential: true, separator: ' | ',
  });
  assert.match(r.formatted, /HB 11,4 G\/DL/);
});

test('decimal com ponto vira vírgula e EAS/gaso ganham itens e unidades', () => {
  const r = transcribeExamText(
    [
      'Creatinina: 1.45 mg/dL',
      'Gasometria Arterial: pH 7.32 pCO2 48 HCO3 24 BE -1,5 SatO2 96% Sódio 138 Potássio 4,9',
      'Urina Tipo 1: Densidade 1.020 pH 6,0 Proteínas ++ Glicose Negativo Nitrito Positivo Bactérias Numerosas',
    ].join('\n'),
    { mode: 'complete', showDifferential: true, separator: ' | ' }
  );
  assert.match(r.formatted, /CR 1,45 MG\/DL/);
  assert.match(r.formatted, /PH 7,32/);
  assert.match(r.formatted, /NA 138 MEQ\/L/);
  assert.match(r.formatted, /K 4,9 MEQ\/L/);
  assert.match(r.formatted, /PROT \+\+/);
  assert.match(r.formatted, /NIT POS/);
});
