// scripts/gerar-dontpad.mjs — gera a versão enxuta do Guia Master para o Dontpad
// a partir da MESMA base que alimenta o Plantao_Pro (fonte única).
// Uso: node scripts/gerar-dontpad.mjs [versao]
// Saída: docs/guia-master/dontpad-medmuse.txt
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const versao = process.argv[2] || new Date().toISOString().slice(0, 10).replaceAll('-', '.');
const db = JSON.parse(readFileSync('src/data/clinicalDatabase.json', 'utf8'));
const linhas = [];
const add = (s = '') => linhas.push(s);

add('GUIA MASTER DE PLANTAO — MedMuse (versao enxuta p/ acesso rapido)');
add(`Versao ${versao} | ${db.medications.length} medicacoes, ${db.protocols.length} protocolos, ${db.evolutions.length} modelos`);
add('Completo e atualizado: https://alexandrealbuquerque000.github.io/Plantao-Pro/');
add('AVISO: apoio de plantao. Conferir dose/via/contraindicacao em fonte oficial e adaptar ao paciente (peso, rim, gestacao, alergia, protocolo local). Pagina publica para quem tem o link — sem dado de paciente.');
add('Regra GO: gestante sem dipirona oral de rotina; paracetamol e a 1a escolha.');
add('');
add('================ PROTOCOLOS ================');
for (const area of ['emergencia', 'go']) {
  add('');
  add(area === 'go' ? '----- GINECOLOGIA E OBSTETRICIA -----' : '----- EMERGENCIA / CLINICA -----');
  for (const p of db.protocols.filter((x) => x.area === area)) {
    add('');
    add(`## ${p.title} [CID ${p.cid}] (${p.setting})`);
    for (const it of p.items) add(`- ${it.role}: ${it.name} — ${it.posology}`);
    if (p.conduct) add(p.conduct);
    if (p.orientations) add('Orientacoes: ' + p.orientations.replaceAll('\n', ' '));
    add(`Ref: ${p.reference}`);
  }
}
add('');
add('================ MEDICACOES (dose principal) ================');
for (const m of db.medications) {
  add('');
  add(`## ${m.name} — ${m.class} | ${m.route} | ${m.presentation}`);
  if (m.dilution) add(`Preparo: ${m.dilution}`);
  for (const r of m.regimens) add(`- ${r.condition}: ${r.dose}`);
  if (m.pregnancyAlert) add(`ALERTA GESTACAO: ${m.pregnancyAlert}`);
  add(`Ref: ${m.reference}`);
}
add('');
add('================ MODELOS DE EVOLUCAO / DOCUMENTOS ================');
for (const e of db.evolutions) {
  add('');
  add(`## ${e.title} (${e.category})`);
  add(e.content);
  add(`Ref: ${e.reference}`);
}
add('');
add(`Fim — Guia Master MedMuse v${versao}. Atualizacao: editar a base no Plantao_Pro (docs/guia-master/README.md) e regenerar este texto.`);

mkdirSync('docs/guia-master', { recursive: true });
const texto = linhas.join('\n') + '\n';
writeFileSync('docs/guia-master/dontpad-medmuse.txt', texto);
console.log(`Dontpad gerado: ${texto.length} caracteres, ${linhas.length} linhas.`);
