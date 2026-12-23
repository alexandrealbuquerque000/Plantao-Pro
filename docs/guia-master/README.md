# Guia Master MedMuse — fonte única e sincronização

Um guia, três superfícies, uma fonte. Atualizar uma vez propaga para tudo.

## Onde vive cada coisa

| Peça | Onde | Papel |
|---|---|---|
| Base estruturada (fonte única) | `src/data/clinicalDatabase.json` | 120 medicações, 56 protocolos, 15 modelos que o site consome |
| Guia narrativo completo | `docs/guia-master/GUIA-MASTER.md` | Condutas por síndrome, doses, referências, auditoria das fontes |
| Versão enxuta Dontpad | `docs/guia-master/dontpad-medmuse.txt` (gerado) | Texto puro para colar em dontpad.com/MedMuse |
| Cópia online | Google Docs na pasta Drive **Plantão PS** | Leitura rápida e fonte acessível para o agente |
| Site | https://alexandrealbuquerque000.github.io/Plantao-Pro/ | Plantao_Pro publicado do GitHub Pages |

## Como atualizar (fonte nova, correção ou diretriz nova)

1. Coloque a fonte nova na pasta do Drive **Plantão PS → Base de Conhecimento
   NotebookLM** e peça a implementação nesta conversa dedicada, ou edite
   diretamente `src/data/clinicalDatabase.json` + `GUIA-MASTER.md`.
2. Toda dose nova entra com `reference` visível (diretriz brasileira >
   internacional > bula ANVISA/RENAME). Sem referência, não entra.
3. Rode as travas e gere o Dontpad:

   ```bash
   npm run guia:validar   # duplicidade, referência, links, dipirona oral fora de GO
   npm run guia:dontpad   # regenera docs/guia-master/dontpad-medmuse.txt
   npm test               # validador + testes clínicos e do transcritor
   npm run build
   ```

4. Commit + push na `main`: o CI testa e o GitHub Pages publica o site. O
   navegador do hospital recebe a base nova no próximo carregamento (a base
   oficial embutida é sempre a exibida; base editada/importada antiga no
   navegador é descartada na abertura, sem apagar prancheta nem tema).
5. Cole o `dontpad-medmuse.txt` gerado na página do Dontpad e confira se não
   truncou. O Dontpad é público para quem tem o link e qualquer pessoa com o
   link pode editar: nunca colocar dado pessoal ou de paciente nele.
6. Atualize a cópia do Google Docs no Drive com o `GUIA-MASTER.md` novo.
7. Mudança clínica relevante: tag/release nova e registro no `CHANGELOG.md`.

## Regras permanentes

- Revisão clínica mensal, todo dia 1º (ver `docs/FONTES-CLINICAS.md`).
- Gestante sem dipirona oral de rotina; paracetamol é a 1ª escolha.
- Cada tema uma única vez: mesmo princípio ativo entre grandes áreas é um
  verbete só, com regimes por contexto (a trava de duplicidade cobra isso).
- Push do Google AI Studio pode regredir trabalho anterior: ao receber push
  novo, mesclar restaurando o que foi apagado, conferir visual renderizado,
  testar e só então publicar release.
- `[CONFERIR]` no guia = depende de protocolo local/antibiograma/apresentação
  da farmácia. Resolver contra a fonte primária antes de virar prescrição-modelo.

## Origem (v2026.12.22)

Fontes do Drive revisadas criticamente (inventário e correções nos apêndices
do guia): Protocolo de Urgências e Emergências Médicas (UPA Maringá, 2023),
Guia de Prescrições (Medway), Guia Internato GO, Modelo de Evolução Médica e
Guia de Prescrições e Condutas. Erros graves das fontes não foram propagados
(ex.: quelante de potássio "IV", glucagon em mg/h, dipirona 8 g/dia, IECA sob
título de gestação, fluconazol oral sem ressalva na gestação).
