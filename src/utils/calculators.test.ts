// Testes das calculadoras clínicas (node:test, mesmo padrão do projeto).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INFUSION_DRUGS,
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
  dripFromGotas,
  hollidaySegarVolume24h,
  mlPerHourToDose,
} from './calculators';

const perto = (a: number, b: number, tol = 0.01) =>
  assert.ok(Math.abs(a - b) <= tol, `${a} deveria estar perto de ${b}`);

test('infusão: noradrenalina mcg/kg/min <-> mL/h (ida e volta)', () => {
  // 0,1 mcg/kg/min × 70 kg × 60 ÷ 64 mcg/mL = 6,5625 mL/h
  const mlH = doseToMlPerHour({
    dose: 0.1, unit: 'mcg/kg/min', weightKg: 70, concentrationPerMl: 64,
  });
  perto(mlH, 6.5625);
  perto(
    mlPerHourToDose({ mlPerHour: mlH, unit: 'mcg/kg/min', weightKg: 70, concentrationPerMl: 64 }),
    0.1,
    0.0001
  );
});

test('infusão: unidades sem peso e por hora', () => {
  // Vasopressina 0,03 un/min em 0,2 un/mL = 9 mL/h
  perto(
    doseToMlPerHour({ dose: 0.03, unit: 'unidades/min', weightKg: 0, concentrationPerMl: 0.2 }),
    9
  );
  // Midazolam 3 mg/h em 1 mg/mL = 3 mL/h
  perto(
    doseToMlPerHour({ dose: 3, unit: 'mg/h', weightKg: 0, concentrationPerMl: 1 }),
    3
  );
  // Cetamina 0,2 mg/kg/h × 70 kg ÷ 10 mg/mL = 1,4 mL/h
  perto(
    doseToMlPerHour({ dose: 0.2, unit: 'mg/kg/h', weightKg: 70, concentrationPerMl: 10 }),
    1.4
  );
  // Fentanil 1 mcg/kg/h × 70 ÷ 50 = 1,4 mL/h
  perto(
    doseToMlPerHour({ dose: 1, unit: 'mcg/kg/h', weightKg: 70, concentrationPerMl: 50 }),
    1.4
  );
  assert.ok(
    Number.isNaN(
      doseToMlPerHour({ dose: 0.1, unit: 'mcg/kg/min', weightKg: 0, concentrationPerMl: 64 })
    )
  );
});

test('catálogo de infusão cobre os 9 fármacos pedidos', () => {
  const ids = INFUSION_DRUGS.map((d) => d.id);
  for (const id of [
    'noradrenalina', 'adrenalina', 'dopamina', 'dobutamina', 'vasopressina',
    'midazolam', 'fentanil', 'propofol', 'cetamina',
  ]) {
    assert.ok(ids.includes(id), `faltou ${id}`);
  }
});

test('gotejamento: gotas/min e microgotas/min', () => {
  const r = calcDrip(1000, 8); // 125 mL/h
  perto(r.mlPerHour, 125);
  perto(r.gotasPorMin, 41.67);
  perto(r.microgotasPorMin, 125);
  const volta = dripFromGotas(20, 500); // 60 mL/h → 8,33 h
  perto(volta.mlPerHour, 60);
  perto(volta.horas, 8.33);
});

test('dose pediátrica por peso com teto', () => {
  const r = calcPediatricDose({
    pesoKg: 15, mgPorKgPorDose: 15, concentracaoMgPorMl: 50, dosesPorDia: 4,
  });
  perto(r.mgPorDose, 225);
  perto(r.mlPorDose, 4.5);
  perto(r.mgPorDia, 900);
  assert.equal(r.limitadaPeloTeto, false);
  const comTeto = calcPediatricDose({
    pesoKg: 60, mgPorKgPorDose: 15, concentracaoMgPorMl: 50, tetoMgPorDose: 750,
  });
  perto(comTeto.mgPorDose, 750);
  assert.equal(comTeto.limitadaPeloTeto, true);
});

test('IG/DPP por DUM e por ultrassom', () => {
  const ref = new Date(2026, 0, 29, 12); // 29/01/2026
  const dum = calcGestationalAgeFromLmp('2026-01-01', ref);
  assert.equal(dum.valid, true);
  assert.equal(dum.semanas, 4);
  assert.equal(dum.dias, 0);
  assert.equal(dum.dpp, '08/10/2026'); // DUM + 280 dias
  const usg = calcGestationalAgeFromUltrasound('2026-01-01', 8, 3, ref);
  assert.equal(usg.semanas, 12);
  assert.equal(usg.dias, 3);
  assert.equal(calcGestationalAgeFromLmp('2027-01-01', ref).valid, false);
});

test('IMC, superfície corporal e PAM', () => {
  const { imc, faixa } = calcBmi(70, 1.75);
  perto(imc, 22.86);
  assert.equal(faixa, 'Eutrofia');
  perto(calcBsaMosteller(70, 175), 1.84);
  perto(calcBsaDuBois(70, 175), 1.85, 0.02);
  perto(calcMeanArterialPressure(120, 80), 93.33);
});

test('sódio corrigido (Katz e Hillier), déficit de sódio e água livre', () => {
  const corr = calcCorrectedSodium(128, 600); // excesso de 500 mg/dL
  perto(corr.katz, 136);
  perto(corr.hillier, 140);
  perto(calcCorrectedSodium(140, 90).katz, 140); // sem hiperglicemia
  const deficit = calcSodiumDeficit({
    pesoKg: 70, sodioAtual: 120, sodioAlvo: 130, fatorAguaCorporal: 0.6,
  });
  perto(deficit.aguaCorporalTotalL, 42);
  perto(deficit.deficitMeq, 420);
  perto(calcFreeWaterDeficit(70, 154, 0.6), 4.2);
});

test('potássio, cálcio corrigido, ânion gap e osmolaridade', () => {
  const k = calcPotassiumDeficit(3.0, 4.0);
  perto(k.deficitMinMeq, 200);
  perto(k.deficitMaxMeq, 400);
  perto(calcCorrectedCalcium(8.0, 3.0), 8.8);
  const gap = calcAnionGap(140, 104, 24, 2.0);
  perto(gap.anionGap, 12);
  perto(gap.anionGapCorrigido, 17);
  const osm = calcOsmolarity(140, 90, 30);
  perto(osm.total, 290);
  perto(osm.efetiva, 285);
});

test('Holliday-Segar: regra 100/50/20', () => {
  perto(hollidaySegarVolume24h(8), 800);
  perto(hollidaySegarVolume24h(15), 1250);
  perto(hollidaySegarVolume24h(25), 1600);
});

test('Holliday-Segar: solução montada para 10 kg (Na 3, K 2 mEq/kg/dia)', () => {
  const r = calcHollidaySegarSolution({ pesoKg: 10 });
  perto(r.volume24hMl, 1000);
  perto(r.velocidadeMlH, 41.67);
  perto(r.sodioTotalMeq, 30);
  perto(r.potassioTotalMeq, 20);
  perto(r.nacl20Ml, 30 / 3.42); // ≈ 8,8 mL de NaCl 20%
  perto(r.kcl191Ml, 20 / 2.56); // ≈ 7,8 mL de KCl 19,1%
  perto(r.soroGlicosadoMl, 1000 - 30 / 3.42 - 20 / 2.56, 0.1);
  perto(r.sodioFinalMeqL, 30);
  perto(r.potassioFinalMeqL, 20);
  perto(r.girMgKgMin, 3.47); // 41,7 mL/h × 50 mg/mL ÷ (60 × 10 kg)
  // Solução hipotônica deve gerar o alerta da AAP.
  assert.ok(r.alertas.some((a) => a.includes('hipotônica')));
  assert.match(r.prescricao, /NACL 20%/);
  assert.match(r.prescricao, /KCL 19,1%/);
  assert.match(r.prescricao, /1\.000 ML EM 24 H/);
});

test('Holliday-Segar: teto de 2.500 mL/dia e necessidades editáveis', () => {
  const r = calcHollidaySegarSolution({ pesoKg: 80 });
  assert.equal(r.limitadoPeloTeto, true);
  perto(r.volume24hMl, 2500);
  const custom = calcHollidaySegarSolution({
    pesoKg: 20, sodioMeqKgDia: 4, potassioMeqKgDia: 1,
  });
  perto(custom.sodioTotalMeq, 80);
  perto(custom.potassioTotalMeq, 20);
  perto(custom.volume24hMl, 1500);
});
