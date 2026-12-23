// Testes dos escores clínicos (node:test, mesmo padrão do projeto).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCORE_DEFINITIONS,
  buildScoreCopyText,
  calcCockcroftGaultScore,
  calcFraminghamRisk10y,
  calcMeld,
  defaultScoreValues,
  searchScores,
  type ScoreValues,
} from './scores';

function def(id: string) {
  const found = SCORE_DEFINITIONS.find((d) => d.id === id);
  assert.ok(found, `escore ${id} deve existir`);
  return found;
}

function compute(id: string, overrides: ScoreValues = {}) {
  const d = def(id);
  return d.compute({ ...defaultScoreValues(d), ...overrides });
}

test('catálogo tem os 22 escores (21 + Wells TEP migrado do modal), todos com fonte', () => {
  assert.equal(SCORE_DEFINITIONS.length, 22);
  for (const d of SCORE_DEFINITIONS) {
    assert.ok(d.source.length > 10, `${d.id} sem fonte`);
    assert.ok(d.fields.length > 0, `${d.id} sem componentes`);
  }
});

test('busca encontra escore sem acento e por categoria', () => {
  assert.ok(searchScores('glasgow').some((d) => d.id === 'glasgow'));
  assert.ok(searchScores('geriatria').length >= 3);
  assert.equal(searchScores('').length, 22);
});

test('Glasgow: padrão 15 e grave ≤ 8', () => {
  assert.equal(compute('glasgow').score, 15);
  const grave = compute('glasgow', { olhos: 2, verbal: 2, motora: 4 });
  assert.equal(grave.score, 8);
  assert.match(grave.interpretation, /Grave/);
});

test('NIHSS soma os 15 itens (máximo 42)', () => {
  assert.equal(compute('nihss').score, 0);
  const maximo = compute('nihss', {
    loc: 3, perguntas: 2, comandos: 2, olhar: 2, visual: 3, facial: 3,
    bracoE: 4, bracoD: 4, pernaE: 4, pernaD: 4, ataxia: 2,
    sensibilidade: 2, linguagem: 3, disartria: 2, extincao: 2,
  });
  assert.equal(maximo.score, 42);
});

test('SOFA soma os seis sistemas', () => {
  const r = compute('sofa', {
    respiracao: 3, coagulacao: 2, figado: 1, cardiovascular: 3, snc: 2, renal: 2,
  });
  assert.equal(r.score, 13);
});

test('CURB-65, Wells TVP (com item −2) e Genebra revisado', () => {
  assert.equal(compute('curb65', { confusao: true, idade: true }).score, 2);
  const wells = compute('wells-tvp', {
    cancer: true, dorTrajeto: true, edemaTotal: true, alternativo: true,
  });
  assert.equal(wells.score, 1); // 3 − 2
  assert.match(wells.detail ?? '', /improvável/);
  const genebra = compute('genebra-revisado', { previo: true, fc: 5, hemoptise: true });
  assert.equal(genebra.score, 10);
  assert.match(genebra.interpretation, /intermediária/);
});

test('CHA2DS2-VASc e HAS-BLED', () => {
  const cha = compute('cha2ds2-vasc', { has: true, idade: 2, avc: true, sexo: true });
  assert.equal(cha.score, 6);
  assert.match(cha.interpretation, /recomendada/);
  const has = compute('has-bled', { has: true, idoso: true, alcool: true });
  assert.equal(has.score, 3);
  assert.match(has.interpretation, /Alto risco/);
});

test('HEART e TIMI com risco da coorte original', () => {
  assert.equal(compute('heart', { historia: 2, ecg: 2, idade: 2, risco: 2, troponina: 2 }).score, 10);
  const timi = compute('timi-sca', { idade: true, st: true, marcador: true });
  assert.equal(timi.score, 3);
  assert.match(timi.detail ?? '', /13,2%/);
});

test('Child-Pugh classifica A/B/C', () => {
  assert.match(compute('child-pugh').scoreLabel, /classe A/);
  const c = compute('child-pugh', {
    bilirrubina: 3, albumina: 3, inr: 3, ascite: 3, encefalopatia: 3,
  });
  assert.equal(c.score, 15);
  assert.match(c.scoreLabel, /classe C/);
});

test('MELD: limites clássicos e diálise', () => {
  assert.equal(calcMeld(1, 1, 1), 6); // piso da escala
  assert.equal(calcMeld(0.5, 0.8, 0.6), 6); // labs < 1 fixados em 1
  // 3,78·ln(3) + 11,2·ln(2) + 9,57·ln(2) + 6,43 ≈ 25,0
  assert.equal(calcMeld(3, 2, 2), 25);
  assert.equal(calcMeld(1, 1, 1, true), calcMeld(1, 1, 4)); // diálise fixa Cr em 4
  assert.equal(calcMeld(50, 10, 10), 40); // teto
});

test('Alvarado pondera dor em FID e leucocitose com 2 pontos', () => {
  const r = compute('alvarado', { dorFid: true, leucocitose: true, migracao: true, febre: true });
  assert.equal(r.score, 6);
  assert.match(r.interpretation, /Possível/);
});

test('Cockcroft-Gault: homem, mulher e entrada inválida', () => {
  // (140−60)×70 / (72×1) ≈ 77,8
  assert.ok(Math.abs(calcCockcroftGaultScore(60, 70, 1, false) - 77.78) < 0.01);
  assert.ok(Math.abs(calcCockcroftGaultScore(60, 70, 1, true) - 66.11) < 0.01);
  assert.ok(Number.isNaN(calcCockcroftGaultScore(60, 70, 0, false)));
});

test('Framingham: risco sobe com fatores e difere por sexo', () => {
  const base = {
    idade: 55, colesterolTotal: 220, hdl: 45, pas: 140,
    hipertensaoTratada: false, tabagismo: false, diabetes: false,
  };
  const homem = calcFraminghamRisk10y({ ...base, sexoFeminino: false });
  const mulher = calcFraminghamRisk10y({ ...base, sexoFeminino: true });
  assert.ok(homem > mulher);
  assert.ok(homem > 10 && homem < 30, `risco plausível: ${homem}`);
  const comFatores = calcFraminghamRisk10y({
    ...base, sexoFeminino: false, tabagismo: true, diabetes: true, pas: 170,
  });
  assert.ok(comFatores > homem);
});

test('escalas funcionais: CFS, Katz, Lawton, Rankin, PPS, ECOG', () => {
  assert.equal(compute('cfs', { nivel: 7 }).score, 7);
  assert.match(compute('cfs', { nivel: 7 }).interpretation, /grave/);
  assert.equal(compute('katz', { banho: true, vestir: true, alimentacao: true }).score, 3);
  assert.equal(compute('lawton').score, 0);
  assert.equal(compute('rankin', { nivel: 3 }).score, 3);
  assert.equal(compute('pps').score, 100);
  assert.equal(compute('ecog', { nivel: 2 }).score, 2);
});

test('texto copiável traz componentes, resultado e interpretação', () => {
  const d = def('curb65');
  const values = { ...defaultScoreValues(d), confusao: true, idade: true };
  const texto = buildScoreCopyText(d, values, d.compute(values));
  assert.match(texto, /CURB-65/);
  assert.match(texto, /Confusão mental nova \(\+1\)/);
  assert.match(texto, /Interpretação:/);
});

test('Wells TEP: > 4 provável, ≤ 4 improvável', () => {
  assert.equal(compute('wells-tep').score, 0);
  const provavel = compute('wells-tep', { sinaisTvp: true, tepProvavel: true });
  assert.equal(provavel.score, 6);
  assert.match(provavel.interpretation, /provável/);
});
