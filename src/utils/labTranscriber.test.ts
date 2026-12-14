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
    'LAB (13/12): HB 11,4 | HT 34,2% | LEUCO 14.200 (BAST 6% / SEG 78% / LINF 11% / MON 5% / EOS 0% / BASO 0%) | PLQ 312.000 | CR 1,45 | UR 58 | NA 138 | K 4,9 | PCR 84,5'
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
  assert.match(complete.formatted, /VCM 86,0/);

  const abnormal = transcribeExamText(CALIBRATION_LAB_SAMPLE, {
    mode: 'abnormal',
    showDifferential: false,
    separator: ' / ',
  });
  // NA 138, K 4,9, PLQ 312.000 are normal and omitted in abnormal-only mode
  assert.ok(!abnormal.formatted.includes('NA 138'));
  assert.ok(!abnormal.formatted.includes('PLQ 312.000'));
  assert.ok(abnormal.formatted.includes('HB 11,4'));
  assert.ok(abnormal.formatted.includes('CR 1,45'));
  assert.ok(abnormal.formatted.includes('PCR 84,5'));
  // Differential percentages omitted when showDifferential = false
  assert.ok(abnormal.formatted.includes('LEUCO 14.200'));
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
  assert.equal(lines[0], 'LAB (10/12): HB 10,2 | CR 1,9');
  assert.equal(lines[1], 'LAB (12/12): HB 10,8 | CR 1,3');
  assert.match(lines[2], /^GASO ART \(12\/12\): PH 7,32 \| PCO2 48 \| PO2 82 \| HCO3 24 \| BE -1,5 \| SAT 96% \| LACT 2,4/);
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
    'Hemoglobina: 11,4 g/dL',
    'Creatinina: 1,45 mg/dL',
  ]);
});
