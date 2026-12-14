# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versionamento semântico.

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
