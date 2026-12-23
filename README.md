# PlantãoPro — Guia Clínico & Receituário

[![CI](https://github.com/alexandrealbuquerque000/Plantao-Pro/actions/workflows/ci.yml/badge.svg)](https://github.com/alexandrealbuquerque000/Plantao-Pro/actions/workflows/ci.yml)
[![Deploy](https://github.com/alexandrealbuquerque000/Plantao-Pro/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/alexandrealbuquerque000/Plantao-Pro/actions/workflows/deploy-pages.yml)
![Versão](https://img.shields.io/badge/vers%C3%A3o-1.6.0-blue)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-green)

Site rápido de apoio ao plantão, para abrir em **qualquer computador do hospital, sem login e sem instalar nada**: guia de medicamentos com dose por peso e BIC, protocolos, modelos de evolução, calculadoras clínicas, prancheta de prescrição e receituário SUS em folha inteira (2 vias = 2 cópias) — com texto pronto para copiar e colar no MV/G2i.

**▶ Abrir o site:** https://alexandrealbuquerque000.github.io/Plantao-Pro/

> ⚠️ Ferramenta de apoio. **Confira sempre dose, via e frequência em fonte oficial** e ajuste ao paciente real antes de prescrever.

## Como usar no plantão

1. Abra o link acima (vale salvar nos favoritos do computador do plantão).
2. Busque o medicamento/protocolo/modelo — a tecla `/` foca a busca.
3. Informe o peso do paciente para ver a dose calculada e os alertas de segurança.
4. Monte a prescrição na prancheta, revise e copie o texto (inclusive em CAIXA ALTA) para colar no sistema hospitalar, ou imprima o receituário SUS.
5. Ao terminar, limpe a prancheta — principalmente em computador compartilhado.

## Privacidade

- **Nenhum dado sai do navegador.** Não há login, servidor nem envio de dados de paciente pela rede.
- A base clínica é oficial, embutida no site e somente para consulta — não dá para adicionar, editar, excluir, importar nem exportar itens pela tela; isso é feito só pelo dono no código-fonte. Prancheta e tema ficam no `localStorage` do navegador daquele computador. Em máquina compartilhada, limpe a prancheta ao sair.
- Nenhuma chave de API é necessária nem deve ser colocada no site.

## Rodar localmente

Pré-requisito: Node.js 20+.

```bash
npm install
npm run dev      # desenvolvimento
npm test         # travas da base + testes da lógica clínica
npm run guia:validar  # valida a base do Guia Master
npm run guia:dontpad  # gera a versão enxuta do Dontpad MedMuse
npm run lint     # checagem de tipos (TypeScript)
npm run build    # build de produção em dist/
```

## Estrutura

```
src/
  App.tsx                  # tela principal e estado do aplicativo
  components/              # cartões, modais, prancheta, receituário, calculadoras
  data/clinicalDatabase.*  # base clínica oficial, somente consulta (313 medicações, 83 protocolos, 36 modelos, todos com referência clínica)
  types/clinical.ts        # tipos compartilhados
  utils/clinicalLogic.ts   # cálculos, filtros e textos (com testes)
  utils/clipboard.ts       # cópia com fallback para navegadores antigos
```

## Publicação

Todo push na `main` roda testes + build (CI) e publica o site no GitHub Pages automaticamente. Versões seguem versionamento semântico; mudanças ficam no [CHANGELOG.md](CHANGELOG.md).

## Licença

MIT — veja [LICENSE](LICENSE).

> Aba **Exames**: transcreve exames/laudos para texto pronto para o prontuário, localmente no navegador. A "IA Avançada" (Gemini) só funciona com servidor (AI Studio) e envia o exame para a API do Google — no site publicado ela fica indisponível e a transcrição local continua normal.
