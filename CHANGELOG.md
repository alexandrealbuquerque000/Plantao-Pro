# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versionamento semântico.

## [1.8.0] - 2027-01-01

### Alterado
- **Revisão clínica mensal (01/01/2027)**: base conferida item a item contra GINA 2026, ADA Standards of Care 2027, RENAME 2026 (Portaria GM/MS nº 12.741/2026), PCDT da Anemia na DRC (Portaria Conjunta SAES/SCTIE nº 116/2026), FEBRASGO Protocolo nº 56 (TEV), SSC 2026 e documentos SBP de dez/2026. Detalhe e fontes em `docs/FONTES-CLINICAS.md`.
- **Asma (GINA 2026)**: O2 suplementar só se SpO2 < 92% (alvo 92–95%); prednisona do adulto 40–50 mg/dia por 5–7 dias (antes 40–60 mg no protocolo); prednisolona da criança 6–11 anos máx. 40 mg; salbutamol spray 4–10 jatos com espaçador a cada 20 min na 1ª hora com reavaliação; resgate anti-inflamatório (CI-formoterol/CI-SABA) reforçado na manutenção; referências GINA atualizadas para 2026.
- **Diabetes/HAS/DRC (ADA 2027)**: CGM desde o diagnóstico, AID preferido no DM1, iSGLT2 precoce para prevenir DRC no DM2, insulina basal semanal como opção e início de 2 anti-hipertensivos no diabetes se PA ≥ 140/90 mmHg nos kits DM2/HAS; CAD mantida no consenso de crises hiperglicêmicas (2024), sem mudança de conduta.
- **Sepse (SSC 2026)**: PAM 65 mmHg (60–65 mmHg se idade ≥ 65 anos), vasopressor concomitante aos fluidos no choque instável, beta-lactâmico em infusão prolongada após dose de ataque, controle de foco idealmente em até 6 h, sem albumina rotineira e UTI em até 6 h; referências atualizadas de SSC 2021 para 2026.
- **RENAME 2026**: citação atualizada onde a base cita a RENAME; a portaria não lista inclusões/exclusões item a item, então nenhum item entrou ou saiu só com base nela.

### Adicionado
- **Profilaxia de TEV na gestante/puérpera hospitalizada (FEBRASGO nº 56)**: regime novo na enoxaparina com escore ≥ 3 e dose SC 1x/dia por peso (20/40/60/80 mg ou 0,6 mg/kg/dia), início 8–12 h pós-parto, neuroeixo ≥12 h após dose profilática e duração 10–15 dias após a alta (até 6 semanas se alto risco); conduta espelhada no kit Puerpério.

### Conferido sem mudança
- **PCDT Anemia na DRC (2026)**: a base não tem alfaepoetina nem ferro IV da DRC e o texto final do PCDT ainda não estava no portal do MS — nenhuma dose alterada a partir da minuta da consulta pública.
- **SBP dez/2026 (docs. 81, 83 e 84)**: náuseas/vômitos (Roma V), SOMP (novo nome da SOP, critérios iguais) e neurodesenvolvimento — sem impacto em dose de plantão; registrados em `docs/FONTES-CLINICAS.md`.

## [1.7.4] - 2026-12-23

### Adicionado
- **Gasometria arterial nas Calculadoras**: análise completa a partir de pH, PaCO2 e HCO3, com Na/Cl, albumina, lactato, PaO2/FiO2 e idade opcionais — distúrbio primário, compensação esperada (Winter; aguda × crônica respiratória), ânion gap corrigido pela albumina, delta ratio/delta-delta, distúrbios mistos, oxigenação (P/F e gradiente A–a), interpretação passo a passo, conduta resumida e texto copiável em CAIXA ALTA, com fonte visível (Berend et al. NEJM 2014; Adrogué & Madias; Berlim 2012).

## [1.7.3] - 2026-12-23

### Removido
- **Temporizador de PCR**: aba e componente removidos a pedido — não será usado por enquanto. Todo o resto (Escores, Calculadoras, base 313/83/36) continua igual.

## [1.7.2] - 2026-12-23

### Removido
- **Seleção múltipla nos cards**: saíram o botãozinho "+" de seleção, "Copiar selecionados" e "Limpar seleção" — duplicavam o fluxo de adicionar à receita/prancheta, de onde já se copia tudo. Favoritos (★), adicionar à receita e cópia individual continuam iguais.

## [1.7.1] - 2026-12-23

### Removido
- **Calculadoras duplicadas**: saíram o botão flutuante de calculadoras rápidas e o botão ao lado do peso que abria o modal antigo. Calculadora agora é só a aba principal, ao lado dos Escores.

### Alterado
- **Tudo consolidado na aba Calculadoras/Escores**: o que só existia no modal antigo foi migrado — ClCr (Cockcroft-Gault) sincronizado com os alertas renais virou aba própria nas Calculadoras (atalho renal dos filtros abre direto nela), hidratação da dengue entrou junto ao Holliday-Segar e Wells para TEP entrou nos Escores (22 no total). Nenhuma calculadora foi perdida.

## [1.7.0] - 2026-12-23

### Adicionado
- **Temporizador de PCR**: cronômetro total e de ciclo de 2 min com alertas sonoros/visuais, registro com horário de ritmos, choques, adrenalina/amiodarona e intervenções, checklist 4H+4T, relatório copiável e atendimentos salvos localmente (AHA ACLS).
- **Escores clínicos (21)**: Glasgow, NIHSS, SOFA, CURB-65, Wells TVP, Genebra revisado, CHA2DS2-VASc, HAS-BLED, HEART, TIMI, Child-Pugh, MELD, Alvarado, Cockcroft-Gault, Framingham, CFS, Katz, Lawton, Rankin, PPS e ECOG — interpretação, texto copiável e fonte original em cada um.
- **Calculadoras ampliadas**: infusão/diluição de vasoativos e sedativos, gotejamento, dose pediátrica por peso, eletrólitos/ânion gap/osmolaridade, IG/DPP, IMC/superfície/PAM e **Holliday-Segar com a solução montada** (SG 5% + NaCl 20% + KCl 19,1% em mL e mEq, concentrações finais, GIR e alertas).
- **Base ampliada de 120/56/15 para 313 medicações, 83 protocolos e 36 modelos**: kits por diagnóstico (IVAS, sinusite, otite, amigdalite, gastroenterite, cistite, lombalgia, enxaqueca, ansiedade, depressão, dermatites, conjuntivite, pré-natal, puerpério, pediatria etc.), prescrição ambulatorial "para casa" e hospitalar somadas sem duplicar e sem alterar item existente, modelos de exame físico, procedimentos, orientações de alta, anamneses APS e documentos — tudo com referência de fonte confiável; divergência mantém a base anterior.
- **UX**: favoritos, seleção múltipla com cópia em lote e prévia editável, calculadoras rápidas flutuantes e **PWA offline** instalável. Base continua somente leitura.

### Corrigido
- Tons `brand-200/300/800/900/950` ausentes do tema (painéis perdiam fundo/borda) e largura do cabeçalho alinhada ao conteúdo.

## [1.6.0] - 2026-12-22

### Removido
- **Edição da base clínica pelo site**: saíram adicionar/editar/excluir medicação, protocolo e modelo de evolução, expandir a base, importar/exportar JSON e o prompt de expansão. No site, a base é somente para consulta; esse nível de edição é só do dono, no código-fonte (`src/data/clinicalDatabase.json`), com referência clínica e testes.

### Alterado
- **Base oficial sempre exibida**: base customizada antiga salva no navegador (edições/importações de versões anteriores) é ignorada e suas chaves são removidas na abertura, sem apagar prancheta nem tema. Consulta da base (120 medicações, 56 protocolos e 15 modelos com referência), busca/filtros, prancheta, receituário/impressão, transcritor de exames e calculadoras seguem intactos.

## [1.5.1] - 2026-12-22

### Corrigido
- **Guia Master reorganizado**: sumário clicável, tabelas de acesso rápido por área, protocolos em formato de prescrição pronta para copiar, tabela de medicações com alerta de gestação e modelos em bloco copiável; lista de erros e marcações de pendência removidas do texto de uso.
- **Base clínica**: item duplicado de azitromicina na PAC ambulatorial removido; itens de hidratação da dengue nomeados por grupo (C/D); adrenalina IM na anafilaxia sem teto de doses; ocitocina profilática logo após o nascimento; reposição de potássio na CAD com dose explícita; insulina da CAD sem bolus rotineiro.

## [1.5.0] - 2026-12-22

### Adicionado
- **Guia Master MedMuse**: guia médico único a partir das fontes da pasta Plantão PS/Base de Conhecimento NotebookLM do Drive, com cada dose reconferida contra diretrizes e erros das fontes corrigidos (não propagados). Vive em `docs/guia-master/GUIA-MASTER.md`, com cópia em Google Docs no Drive e versão enxuta no Dontpad MedMuse gerada da mesma base (`npm run guia:dontpad`).
- **Base ampliada de 90/27/8 para 120 medicações, 56 protocolos e 15 modelos**: entraram os 23 protocolos que faltavam (AVCi, HDA/HDB, hiperêmese, DIP, cólica nefrética, celulite, delirium, abstinência, intoxicações, ascite/PBE, hipocalemia, HAS puerpério, síndrome gripal, RPMO/GBS, SUA, abortamento/ectópica, alta parto normal etc.), bronquiectasia, crise hipertensiva, hipoglicemia, pancreatite, PCR não chocável e 30 medicações (tenecteplase, ticagrelor, terlipressina, naloxona, glucagon, vitamina K, protamina, esmolol, nitroprussiato, valproato, fluconazol, tiamina, enalapril puerpério etc.), todos com referência visível.
- **Travas de fonte única** (`scripts/validar-base.mjs`, roda no `npm test`): duplicidade por nome/princípio ativo, referência obrigatória, regime apontando para protocolo inexistente e dipirona oral fora de protocolo GO inclusive via regime ligado.

### Corrigido
- **Importação perdia lastro**: itens importados pelo app agora preservam `reference` e `pregnancyAlert`; sem referência, entram marcados para conferir em fonte oficial.
- **Dipirona/escopolamina ligadas à alta cesárea**: regime oral não-obstétrico desvinculado do protocolo GO.
- **Revisão clínica**: `docs/FONTES-CLINICAS.md` alinhado à regra vigente — mensal, todo dia 1º (antes dizia semestral).

## [1.4.0] - 2026-12-15

### Corrigido
- **Exames — plaquetas/leucócitos truncados**: o leitor parava em 3 dígitos e transformava 83000 em 830 e 14200 em 142. Agora o número é lido inteiro em qualquer formato brasileiro (83.000, 83000, 83 mil/mm³, 83 x10³/µL → PLQ 83.000 /MM3), com testes de regressão cobrindo exatamente o erro relatado.
- **Exames — unidade de medida**: cada exame sai com unidade (HB 11,4 G/DL, CR 1,45 MG/DL, NA 138 MEQ/L, PCR 84,5 MG/L). A unidade do laudo é preservada (PCR em mg/dL continua mg/dL, troponina em ng/mL continua ng/mL); sem unidade no laudo entra a canônica. Unidade fora do padrão gera aviso, nunca conversão chutada.
- **Exames — itens omitidos**: entraram eritrócitos, VPM, reticulócitos, fibrinogênio, bicarbonato, ferro/CTLF/IST, vitamina D, B12, folato, cortisol, PSA, T3 livre, globulina, VLDL, proteinúria 24h, relação proteína/creatinina, tipagem sanguínea, Coombs indireto, anti-HBs, anti-HBc, sífilis, dengue NS1 e GBS; EAS ganhou glicose, bilirrubina, urobilinogênio, bactérias, células epiteliais, cilindros, cristais e proteína em cruzes (++); gasometria ganhou unidades e eletrólitos/glicose/Hb da própria gaso. Item que o leitor não reconhece não some em silêncio: aparece no quadro "Confira antes de colar no prontuário".
- **Exames — incerteza sinalizada**: valor ambíguo ou implausível (ex.: plaquetas "83" sem dizer se é mil) sai com [CONFERIR] e aviso na tela, sem chutar 83.000; com qualquer ponto de conferência, a cópia automática é suspensa até o usuário revisar. Também corrigidos: hemoglobina que sumia quando havia HbA1c no laudo, linfócitos atípicos trocados com linfócitos, rótulo com sigla/unidade entre parênteses, faixa de referência antes do resultado, VDRL 1:64 virando "1", decimal com ponto (1.45 → 1,45) e confusões de OCR (83.OOO → 83.000). OCR local com bloco de tabela e espaços entre colunas; PDF separa colunas.
- **Impressão — folha inteira**: o receituário agora imprime uma via só em A4 retrato, ocupando a folha inteira em tamanho normal (antes: duas vias espremidas em paisagem, proporção errada). Para duas vias, imprimir duas cópias. Receita longa quebra para a página seguinte sem cortar, com assinatura no fim. Conferido em PDF renderizado (A4, 1 página na receita comum).

### Alterado
- **Botão "IA avançada"**: some no site público (GitHub Pages), onde não há servidor e embutir chave de IA a exporia a qualquer visitante; a tela explica isso e a leitura local (texto/PDF/OCR) com conferência automática é o caminho. Na versão com servidor (AI Studio) o botão continua, destacado quando há ponto para conferir, e o prompt da IA ganhou as mesmas regras de unidade, milhar, não omitir e [CONFERIR].

## [1.3.2] - 2026-12-14

### Corrigido
- **Exames**: alinhamento refeito — os dois quadros (entrada e texto formatado) agora têm exatamente a mesma largura, altura e topo, com cabeçalho e rodapé de altura fixa; as opções de formatação saíram de dentro do cartão e viraram uma barra própria em largura total, com controles do mesmo tamanho e capitalização uniforme em português (sem mistura de maiúsculas e minúsculas nos rótulos). Avisos e nota de privacidade também foram para fora dos cartões, para nada desalinhar. A saída para o prontuário continua em caixa alta, como deve ser.

## [1.3.1] - 2026-12-14

### Melhorado
- **Exames**: revisão de interface no padrão visual do site — textos claros em português (sem jargão), passos numerados (1 colar/enviar, 2 copiar), botões com alvo de toque maior no celular, foco inicial sem abrir o teclado no celular e indicador de edição manual com restauração do texto automático.
- **Exames**: validação de arquivo enviado (PDF, imagem ou texto, até 25 MB) com aviso claro; botão Limpar também aparece quando só há imagem carregada; mesmo arquivo pode ser reenviado.

## [1.3.0] - 2026-12-14

### Adicionado
- **Exames (Lab Transcriber)**: transcrição de exames laboratoriais e laudos para texto em CAIXA ALTA pronto para o prontuário, com OCR/PDF locais no navegador. O botão opcional "IA Avançada" usa a API do Gemini apenas quando há servidor (AI Studio); no site estático do GitHub Pages ele avisa a indisponibilidade e a transcrição local segue normal. Aviso de privacidade explícito na tela: só a IA Avançada envia o exame para a API do Google.

### Restaurado
- Mescla com a v1.2.0 após push do AI Studio que havia sobrescrito o trabalho anterior: base clínica completa (90 medicações com referência e alertas de gestação), referência visível nos cards/modais, README/CHANGELOG/LICENSE/SECURITY/CONTRIBUTING, `docs/FONTES-CLINICAS.md`, workflows de CI/deploy e caminho base do GitHub Pages.

## [1.2.0] - 2026-12-12

### Adicionado
- Referência clínica visível em **todos** os itens da base (90 medicações, 27 protocolos, 8 evoluções), com hierarquia diretriz brasileira > internacional > bula ANVISA/RENAME e política de revisão semestral em `docs/FONTES-CLINICAS.md`. Teste automatizado falha se algum item ficar sem referência. A referência não entra no texto copiado para o MV/G2i.

### Corrigido
- Sulfato ferroso/ácido fólico: separadas profilaxia (40 mg Fe + folato 0,4 mg/dia; 5 mg só alto risco) e anemia ferropriva na gestação (60–200 mg/dia de ferro elementar).
- CAD: limiar de potássio unificado pela ADA (não iniciar insulina se K+ < 3,3; repor junto entre 3,3–5,2).
- Prednisona: esquemas por GINA/GOLD e retirada da indicação de alta de anafilaxia; fenoterol sem uso em hipercalemia e com preferência explícita por salbutamol.
- Sepse: item de volume alinhado ao cristaloide balanceado e gatilho de vasopressina; atestado sem CPF/RG e com a Resolução CFM 2.381/2024.

## [1.1.0] - 2026-12-12

### Adicionado
- 19 medicações novas relevantes ao plantão/GO (misoprostol, metilergometrina, penicilina G cristalina, nitrofurantoína, fosfomicina, doxiciclina, gentamicina, meropenem, levetiracetam, heparina, metoprolol, digoxina, vasopressina, glicose 50%, ringer lactato, metoclopramida, dimenidrinato, progesterona e sulfato ferroso/ácido fólico) — base de 71 para 90 medicações.
- Alerta de gestação visível nos cards de medicação e protocolo; aviso fixo para conferir dose em fonte oficial; busca por vários termos; botão "Limpar tudo" apaga itens, paciente e unidade.
- `docs/FONTES-CLINICAS.md` com as fontes da revisão clínica.

### Corrigido
- Revisão clínica completa: analgesia na gestante com paracetamol como 1ª escolha (dipirona fora da rotina dos protocolos de GO e dose IV máxima corrigida), HPP com tranexâmico em até 3 h + metilergometrina/misoprostol, ITU na gestação com alternativas por cultura, anafilaxia sem corticoide rotineiro e sem teto de adrenalina, CAD sem bolus rotineiro e com trava de K+ 3,5, sepse com noradrenalina periférica, clopidogrel por estratégia/idade, hipercalemia com gluconato 30 mL e glicose 25 g, meningite com vancomicina condicionada, EME com levetiracetam e dengue grupo C atualizado.
- A base salva no navegador agora recebe as correções e medicações novas do site (antes ficava presa à base antiga), preservando itens criados pelo usuário.

## [1.0.0] - 2026-12-12

### Adicionado
- Primeira versão profissional do site criado no Google AI Studio: guia clínico com 71 medicamentos, 27 protocolos e 8 modelos de evolução, dose por peso/BIC, calculadoras, prancheta de prescrição, receituário SUS em 2 vias e importação/exportação da base.
- README, CONTRIBUTING, SECURITY, licença MIT, templates de issue/PR.
- CI com testes + build e deploy automático no GitHub Pages (`/Plantao-Pro/`).

### Corrigido
- Dependências: removidas as não utilizadas (express, dotenv, @google/genai, motion, esbuild antigo que quebrava o `npm install` por conflito com o Vite 8).
- `package.json` com nome, versão 1.0.0 e script de testes.
- Favicon referenciado no HTML e duplicata de 564 KB removida da raiz.
- `.env.example` sem chave: site estático não usa nem deve expor chave de API.
