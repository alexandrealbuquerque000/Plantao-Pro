// Testes da análise de gasometria arterial (node:test, padrão do projeto).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analisarGasometria,
  hco3EsperadoRespiratorio,
  paco2EsperadaAlcaloseMetabolica,
  paco2EsperadaWinter,
} from './gasometria';

const perto = (a: number, b: number, tol = 0.01) =>
  assert.ok(Math.abs(a - b) <= tol, `${a} deveria estar perto de ${b}`);

test('Winter: HCO3 12 → PaCO2 esperada 26 (24–28)', () => {
  const w = paco2EsperadaWinter(12);
  perto(w.esperado, 26);
  perto(w.min, 24);
  perto(w.max, 28);
});

test('alcalose metabólica: HCO3 38 → PaCO2 esperada 49,8', () => {
  perto(paco2EsperadaAlcaloseMetabolica(38).esperado, 49.8);
});

test('HCO3 esperado respiratório agudo × crônico', () => {
  perto(hco3EsperadoRespiratorio(60, false), 26); // +1/10 agudo
  perto(hco3EsperadoRespiratorio(60, true), 31); // +3,5/10 crônico
  perto(hco3EsperadoRespiratorio(20, false), 20); // −2/10 agudo
  perto(hco3EsperadoRespiratorio(20, true), 15); // −4,5/10 crônico
});

test('acidose metabólica com ânion gap elevado e compensação adequada', () => {
  // Cetoacidose típica: pH 7,20, PaCO2 26, HCO3 12, Na 140, Cl 104 → AG 24
  const r = analisarGasometria({ ph: 7.2, paco2: 26, hco3: 12, sodio: 140, cloro: 104, lactato: 1.2 });
  assert.equal(r.valido, true);
  assert.match(r.disturbioPrimario, /Acidose metabólica/);
  assert.equal(r.compensacaoAdequada, true);
  perto(r.anionGap!, 24);
  perto(r.deltaRatio!, 1); // (24−12)/(24−12)
  perto(r.hco3Corrigido!, 24);
});

test('acidose metabólica + respiratória: PaCO2 acima de Winter', () => {
  const r = analisarGasometria({ ph: 7.05, paco2: 45, hco3: 12, sodio: 140, cloro: 110 });
  assert.equal(r.compensacaoAdequada, false);
  assert.ok(r.disturbiosMistos.some((m) => m.includes('respiratória')));
});

test('delta ratio > 2: ânion gap elevado + alcalose metabólica', () => {
  // AG 30 com HCO3 20 → delta ratio (30−12)/(24−20) = 4,5
  const r = analisarGasometria({ ph: 7.38, paco2: 35, hco3: 20, sodio: 145, cloro: 95 });
  perto(r.anionGap!, 30);
  perto(r.deltaRatio!, 4.5);
  assert.ok(r.disturbiosMistos.some((m) => m.includes('alcalose metabólica')));
});

test('ânion gap corrigido pela albumina baixa', () => {
  // AG bruto 12, albumina 2,0 → corrigido 12 + 2,5×2 = 17
  const r = analisarGasometria({ ph: 7.3, paco2: 30, hco3: 15, sodio: 135, cloro: 108, albumina: 2.0 });
  perto(r.anionGap!, 12);
  perto(r.anionGapCorrigido!, 17);
});

test('acidose respiratória crônica compensada', () => {
  // DPOC retentor: pH 7,36, PaCO2 60, HCO3 32 (esperado crônico 31 ±2)
  const r = analisarGasometria({ ph: 7.36, paco2: 60, hco3: 32 });
  assert.equal(r.compensacaoAdequada, true);
  assert.equal(r.disturbiosMistos.length, 1); // só o aviso de pH normal misto/compensado
});

test('alcalose respiratória aguda', () => {
  const r = analisarGasometria({ ph: 7.55, paco2: 25, hco3: 21 });
  assert.match(r.disturbioPrimario, /Alcalose respiratória/);
  assert.equal(r.compensacaoAdequada, true);
});

test('oxigenação: P/F e gradiente A–a', () => {
  // PaO2 80 com FiO2 0,40 → P/F 200; PAO2 = 0,4×713 − 40/0,8 = 235,2; A–a 155,2
  const r = analisarGasometria({ ph: 7.4, paco2: 40, hco3: 24, pao2: 80, fio2: 0.4, idade: 60 });
  perto(r.relacaoPF!, 200);
  perto(r.gradienteAa!, 155.2, 0.1);
  perto(r.gradienteAaEsperado!, 19);
  // FiO2 em % também é aceita
  const r2 = analisarGasometria({ ph: 7.4, paco2: 40, hco3: 24, pao2: 80, fio2: 40 });
  perto(r2.relacaoPF!, 200);
});

test('lactato alto gera interpretação e conduta', () => {
  const r = analisarGasometria({ ph: 7.25, paco2: 28, hco3: 14, sodio: 138, cloro: 100, lactato: 5.5 });
  assert.match(r.lactatoInterpretacao!, /muito elevado/);
  assert.ok(r.conduta.some((c) => c.includes('Lactato')));
});

test('texto copiável em CAIXA ALTA e fonte presente', () => {
  const r = analisarGasometria({ ph: 7.2, paco2: 26, hco3: 12, sodio: 140, cloro: 104 });
  assert.equal(r.textoCopiavel, r.textoCopiavel.toUpperCase());
  assert.match(r.textoCopiavel, /GASOMETRIA ARTERIAL/);
  assert.match(r.fonte, /Berend/);
});

test('entradas inválidas não quebram', () => {
  assert.equal(analisarGasometria({ ph: NaN, paco2: 40, hco3: 24 }).valido, false);
  assert.equal(analisarGasometria({ ph: 7.4, paco2: 0, hco3: 24 }).valido, false);
});
