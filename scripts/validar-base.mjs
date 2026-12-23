// scripts/validar-base.mjs — travas clínicas da base do Guia Master MedMuse.
// Uso: node scripts/validar-base.mjs [caminho.json]
// Sai com código 1 se qualquer trava falhar. Sem dependências.
import { readFileSync } from 'node:fs';

const caminho = process.argv[2] || 'src/data/clinicalDatabase.json';
const db = JSON.parse(readFileSync(caminho, 'utf8'));
const erros = [];

// Normaliza para comparar: minúsculas, sem acento, espaços colapsados.
const norm = (s) =>
  (s || '')
    .toString()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
const chave = (s) => norm(s).replace(/[^a-z0-9]+/g, ' ').trim();

const colecoes = [
  ['medications', 'name'],
  ['protocols', 'title'],
  ['evolutions', 'title'],
];
const idsVistos = new Map();
for (const [colecao, rotulo] of colecoes) {
  const nomes = new Map();
  for (const item of db[colecao] || []) {
    if (!item.id || idsVistos.has(item.id))
      erros.push(`${colecao}: id duplicado/ausente "${item.id}"`);
    idsVistos.set(item.id, colecao);
    const k = chave(item[rotulo]);
    if (nomes.has(k))
      erros.push(`${colecao}: duplicado "${item[rotulo]}" (${item.id} x ${nomes.get(k)})`);
    nomes.set(k, item.id);
    // Referência obrigatória: sem dose sem lastro.
    if (!item.reference || item.reference.trim().length < 10)
      erros.push(`${item.id}: sem referência clínica`);
  }
}

// Mesmo princípio ativo em dois verbetes = duplicidade entre grandes áreas.
const principios = new Map();
for (const m of db.medications || []) {
  if (!m.principioAtivo) continue;
  const k = chave(m.principioAtivo);
  if (principios.has(k))
    erros.push(`princípio ativo duplicado: ${m.principioAtivo} (${m.id} x ${principios.get(k)})`);
  principios.set(k, m.id);
}

// protocolId de regime tem de existir; medicationId de item de protocolo idem.
const protIds = new Set((db.protocols || []).map((p) => p.id));
const medIds = new Set((db.medications || []).map((m) => m.id));
for (const m of db.medications || [])
  for (const r of m.regimens || [])
    if (r.protocolId && !protIds.has(r.protocolId))
      erros.push(`${m.id}: regime "${r.condition}" aponta para protocolo inexistente ${r.protocolId}`);
for (const p of db.protocols || [])
  for (const it of p.items || [])
    if (it.medicationId && !medIds.has(it.medicationId))
      erros.push(`${p.id}: item "${it.name}" aponta para medicação inexistente ${it.medicationId}`);

// TRAVA GO: dipirona oral não entra em protocolo GO/gestante — nem como item,
// nem como regime de medicação ligado a protocolo GO.
const ehOral = (s) => /oral|\bvo\b|comprimido|gotas/i.test(s || '');
for (const p of db.protocols || []) {
  if (p.area !== 'go') continue;
  for (const it of p.items || [])
    if (/dipirona/i.test(it.name) && ehOral(it.route + ' ' + it.name))
      erros.push(`${p.id}: dipirona oral em protocolo GO (${it.name})`);
}
for (const m of db.medications || []) {
  if (!/dipirona/i.test(m.name)) continue;
  for (const r of m.regimens || []) {
    const prot = (db.protocols || []).find((p) => p.id === r.protocolId);
    if (prot?.area === 'go' && ehOral(r.dose + ' ' + (r.preset?.route || '')))
      erros.push(`${m.id}: regime oral de dipirona ligado a protocolo GO ${r.protocolId}`);
  }
  if (!m.pregnancyAlert) erros.push(`${m.id}: dipirona sem pregnancyAlert`);
}

if (erros.length) {
  console.error('BASE REPROVADA:\n- ' + erros.join('\n- '));
  process.exit(1);
}
console.log(
  `Base OK: ${db.medications.length} medicações, ${db.protocols.length} protocolos, ${db.evolutions.length} evoluções.`
);
