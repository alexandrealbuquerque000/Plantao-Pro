import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFormattedPrescriptionText,
  buildPranchetaText,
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
  computeWeightDose,
  detectPadSafetyAlerts,
  filterEvolutions,
  filterMedications,
  filterProtocols,
  formatProtocolText,
  getSafetyBadges,
  applyBundledBaseline,
  mergeClinicalDatabases,
  normalizeStr,
  parseClinicalImportPayload,
} from './clinicalLogic';
import { INITIAL_CLINICAL_DATABASE } from '../data/clinicalDatabase';

test('database loads the Guia Master base (contagens mínimas)', () => {
  assert.ok(INITIAL_CLINICAL_DATABASE.medications.length >= 120);
  assert.ok(INITIAL_CLINICAL_DATABASE.protocols.length >= 56);
  assert.ok(INITIAL_CLINICAL_DATABASE.evolutions.length >= 15);
});

test('nenhum regime aponta para protocolo inexistente', () => {
  const protIds = new Set(INITIAL_CLINICAL_DATABASE.protocols.map((p) => p.id));
  const quebrados = INITIAL_CLINICAL_DATABASE.medications.flatMap((m) =>
    m.regimens
      .filter((r) => r.protocolId && !protIds.has(r.protocolId))
      .map((r) => `${m.id} -> ${r.protocolId}`)
  );
  assert.deepEqual(quebrados, []);
});

test('dipirona oral fora de protocolo GO, inclusive regime ligado', () => {
  const goIds = new Set(
    INITIAL_CLINICAL_DATABASE.protocols.filter((p) => p.area === 'go').map((p) => p.id)
  );
  const dip = INITIAL_CLINICAL_DATABASE.medications.find((m) => m.id === 'med-dipirona');
  assert.ok(dip?.pregnancyAlert);
  for (const r of dip?.regimens ?? []) {
    if (r.protocolId && goIds.has(r.protocolId)) {
      assert.doesNotMatch(r.dose + (r.preset?.route ?? ''), /oral|comprimido/i);
    }
  }
});

test('every bundled item carries a clinical reference (sem dose sem lastro)', () => {
  const semRef = [
    ...INITIAL_CLINICAL_DATABASE.medications,
    ...INITIAL_CLINICAL_DATABASE.protocols,
    ...INITIAL_CLINICAL_DATABASE.evolutions,
  ].filter((item) => !item.reference || item.reference.trim().length < 10);
  assert.deepEqual(semRef.map((i) => i.id), []);
});

test('normalizeStr strips diacritics and lowercases', () => {
  assert.equal(normalizeStr('Pré-Eclâmpsia Ácido'), 'pre-eclampsia acido');
});

test('filtering works across medications, protocols, and evolutions', () => {
  const ceft = filterMedications(INITIAL_CLINICAL_DATABASE.medications, 'ceftriaxona', 'all');
  assert.ok(ceft.some((m) => m.id === 'med-ceftriaxona'));

  const goProtocols = filterProtocols(INITIAL_CLINICAL_DATABASE.protocols, '', 'go');
  assert.ok(goProtocols.length > 0);
  assert.ok(goProtocols.every((p) => p.area === 'go'));

  const atestados = filterEvolutions(INITIAL_CLINICAL_DATABASE.evolutions, '', 'Atestados');
  assert.ok(atestados.length >= 1);
});

test('getSafetyBadges flags controlled, pregnancy-avoid, and renal alerts', () => {
  const badges = getSafetyBadges('Morfina Ibuprofeno Enoxaparina', 35);
  assert.ok(badges.some((b) => b.label === 'Receita Especial'));
  assert.ok(badges.some((b) => b.label === 'Evitar Gestação'));
  assert.ok(badges.some((b) => b.label === 'Alerta ClCr 35'));
});

test('computeWeightDose calculates Noradrenaline BIC, Amoxicillin Ped, and Alteplase accurately', () => {
  const nora = computeWeightDose({ weightRule: 'noradrenalina' }, 80);
  assert.ok(nora);
  assert.match(nora.summary, /3\.8 mL\/h/);

  const amoxPed = computeWeightDose({ weightRule: 'amoxicilina_ped' }, 15);
  assert.ok(amoxPed);
  assert.match(amoxPed.summary, /5\.0 mL VO de 8\/8h/);

  const alteplase = computeWeightDose({ weightRule: 'alteplase' }, 110);
  assert.ok(alteplase);
  // max 90 mg cap
  assert.match(alteplase.summary, /Total 90\.0 mg: 9\.0 mg bolus IV 1 min \+ 81\.0 mg BIC/);
});

test('prancheta consolidation, uppercase, and AINE/renal alerts work', () => {
  const pad = [
    {
      id: '1',
      route: 'USO ORAL',
      name: 'Ibuprofeno 600mg — 01 CAIXA',
      posology: 'Tomar 01 cp 8/8h.',
      orientations: 'Retornar se piora.',
    },
    {
      id: '2',
      route: 'USO ORAL',
      name: 'Cetoprofeno 100mg — 01 CAIXA',
      posology: 'Tomar 01 cp 12/12h.',
      orientations: '',
    },
  ];

  const textNormal = buildPranchetaText(pad, true, false);
  assert.match(textNormal, /^USO ORAL\n1\. Ibuprofeno/);
  assert.match(textNormal, /ORIENTAÇÕES:\nRetornar se piora\./);

  const textUpper = buildPranchetaText(pad, false, true);
  assert.equal(textUpper, textUpper.toUpperCase());
  assert.ok(!textUpper.includes('ORIENTAÇÕES:'));

  const alerts = detectPadSafetyAlerts(pad, 38);
  assert.equal(alerts.length, 2);
});

test('buildFormattedPrescriptionText and formatProtocolText format cleanly', () => {
  const rx = buildFormattedPrescriptionText('Ceftriaxona (Rocefin)', {
    route: 'USO INTRAVENOSO',
    presentation: 'Frasco-ampola 1 g (IV)',
    quantity: '14 AMPOLAS',
    dose: '2 g (02 frascos)',
    frequency: '1x ao dia (24/24h)',
    duration: 'Por 7 dias',
    instruction: 'Diluir em 100 mL SF 0,9%.',
  });
  assert.match(rx, /USO INTRAVENOSO\nCeftriaxona \(Frasco-ampola 1 g \(IV\)\) — 14 AMPOLAS/);

  const protText = formatProtocolText(
    { orientations: 'Beber bastante água.' },
    [
      {
        core: true,
        role: '1ª Linha',
        route: 'USO ORAL',
        name: 'Cefalexina 500mg — 28 COMPRIMIDOS',
        posology: '01 cp VO 6/6h por 7 dias.',
      },
    ]
  );
  assert.match(protText, /USO ORAL\n1\. Cefalexina 500mg/);
  assert.match(protText, /ORIENTAÇÕES:\nBeber bastante água\./);
});

test('all 8 clinical calculators compute accurate results', () => {
  const ref = new Date('2026-06-15T12:00:00');
  const dumRes = calcObFromDum('2026-03-09', ref);
  assert.equal(dumRes.valid, true);
  assert.equal(dumRes.weeks, 14);
  assert.equal(dumRes.days, 0);

  const usgRes = calcObFromUsg('2026-05-04', 8, 2, ref);
  assert.equal(usgRes.valid, true);
  assert.equal(usgRes.weeks, 14);
  assert.equal(usgRes.days, 2);

  const renal = calcCockcroftGault(60, 70, 1.0, 1);
  assert.equal(renal.clcr, 78);

  const curb = calcCurb65(2);
  assert.equal(curb.protocolId, 'prot-pac-internado');

  assert.match(calcCha2ds2Vasc(2), /Anticoagulação oral recomendada/);
  assert.match(calcWellsTep(4.5), /TEP Provável/);
  assert.equal(calcPam(120, 80).pam, 93);
  assert.equal(calcGlasgow(4, 5, 6).total, 15);
  assert.equal(calcCorrectedSodium(128, 450), 'Sódio Corrigido = 133.6 mEq/L');

  const ped = calcHollidayAndDengue(25);
  assert.equal(ped.holliday24h, 1600);
  assert.equal(ped.dengueABTotal, 1500);
  assert.equal(ped.dengueC, 250);
  assert.equal(ped.dengueD, 500);
});

test('parseClinicalImportPayload handles Gemini markdown fences, missing IDs, and arrays', () => {
  const geminiResponse = `Aqui está o arquivo JSON solicitado:
\`\`\`json
{
  "medications": [
    {
      "name": "Meropenem",
      "route": "USO INTRAVENOSO",
      "presentation": "Frasco-ampola 1 g",
      "regimens": [
        { "condition": "Sepse Grave", "dose": "1 g IV 8/8h" }
      ]
    }
  ],
  "protocols": [
    {
      "area": "Ginecologia & Obstetrícia",
      "title": "Sepse Puerperal",
      "cid": "O85",
      "items": [
        { "core": true, "role": "1ª Linha", "route": "USO INTRAVENOSO", "name": "Clindamicina 900mg", "posology": "900 mg IV 8/8h" }
      ],
      "conduct": "Iniciar ATB em < 1h.",
      "orientations": "Vigilância."
    }
  ]
}
\`\`\``;

  const parsed = parseClinicalImportPayload(geminiResponse);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.database.medications.length, 1);
  assert.equal(parsed.database.medications[0].id, 'med-meropenem');
  assert.equal(parsed.database.protocols.length, 1);
  assert.equal(parsed.database.protocols[0].area, 'go');
  assert.equal(parsed.database.protocols[0].id, 'prot-sepse-puerperal');
  assert.equal(parsed.warnings.length, 2);

  const bad = parseClinicalImportPayload('not valid json');
  assert.equal(bad.ok, false);
  assert.ok(bad.error);
});

test('mergeClinicalDatabases adds new records and updates duplicates cleanly', () => {
  const incoming = parseClinicalImportPayload(
    JSON.stringify({
      medications: [
        {
          id: 'med-ceftriaxona',
          name: 'Ceftriaxona (Rocefin)',
          route: 'USO INTRAVENOSO / INTRAMUSCULAR',
          presentation: 'Frasco-ampola 1 g',
          regimens: [{ condition: 'Atualizado', dose: '2 g IV 24/24h' }],
        },
        {
          id: 'med-teste-nova',
          name: 'Medicação Teste Nova',
          route: 'USO INTRAVENOSO',
          presentation: 'Frasco-ampola 1 g',
          regimens: [{ condition: 'Sepse Grave', dose: '1 g IV 8/8h' }],
        },
      ],
      protocols: [
        {
          id: 'prot-novo-teste',
          area: 'emergencia',
          subarea: 'Sepse, TVP & Outros',
          setting: 'UTI',
          title: 'Protocolo Teste Expansão',
          cid: 'A41.9',
          items: [],
          conduct: 'Conduta teste',
          orientations: 'Orientações teste',
        },
      ],
    })
  );

  assert.equal(incoming.ok, true);
  const { nextDb, stats } = mergeClinicalDatabases(
    INITIAL_CLINICAL_DATABASE,
    incoming.database,
    'merge'
  );

  assert.equal(stats.medsAdded, 1);
  assert.equal(stats.medsUpdated, 1);
  assert.equal(stats.protsAdded, 1);
  assert.equal(nextDb.medications.length, INITIAL_CLINICAL_DATABASE.medications.length + 1);
  assert.equal(nextDb.protocols.length, INITIAL_CLINICAL_DATABASE.protocols.length + 1);
});


test('base oficial atualiza a salva sem apagar itens do usuário', () => {
  const saved = {
    medications: [
      { id: 'med-dipirona', name: 'Dipirona antiga', route: 'USO ORAL', presentation: 'x', regimens: [] },
      { id: 'med-minha', name: 'Minha medicação', route: 'USO ORAL', presentation: 'x', regimens: [] },
    ],
    protocols: [],
    evolutions: [],
  };
  const merged = applyBundledBaseline(saved, INITIAL_CLINICAL_DATABASE);
  assert.equal(merged.medications.length, INITIAL_CLINICAL_DATABASE.medications.length + 1);
  assert.ok(merged.medications.some((m) => m.id === 'med-minha'));
  assert.ok(!merged.medications.some((m) => m.name === 'Dipirona antiga'));
});

test('protocolos de gestação não usam dipirona de rotina', () => {
  const go = INITIAL_CLINICAL_DATABASE.protocols.filter((p) => p.area === 'go');
  for (const prot of go) {
    assert.ok(
      !prot.items.some((i) => /dipirona/i.test(i.name)),
      `${prot.title} não deve prescrever dipirona de rotina`
    );
  }
});
