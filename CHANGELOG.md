# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/); versionamento semântico.

## [1.0.0] - 2026-12-12

### Adicionado
- Primeira versão profissional do site criado no Google AI Studio: guia clínico com 71 medicamentos, 27 protocolos e 8 modelos de evolução, dose por peso/BIC, calculadoras, prancheta de prescrição, receituário SUS em 2 vias e importação/exportação da base.
- README, CONTRIBUTING, SECURITY, licença MIT, templates de issue/PR.
- CI com testes + build e deploy automático no GitHub Pages (`/Plant-o-Pro/`).

### Corrigido
- Dependências: removidas as não utilizadas (express, dotenv, @google/genai, motion, esbuild antigo que quebrava o `npm install` por conflito com o Vite 8).
- `package.json` com nome, versão 1.0.0 e script de testes.
- Favicon referenciado no HTML e duplicata de 564 KB removida da raiz.
- `.env.example` sem chave: site estático não usa nem deve expor chave de API.
