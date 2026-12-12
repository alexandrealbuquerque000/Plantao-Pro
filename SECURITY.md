# Segurança e privacidade

- Site estático, sem login e sem servidor: nenhum dado de paciente é enviado pela rede.
- Dados ficam apenas no `localStorage` do navegador. Em computador compartilhado de hospital, limpe a prancheta ao terminar.
- Nenhuma chave de API é necessária. Nunca coloque segredo em variável exposta ao navegador nem commite arquivo `.env`.
- Conteúdo clínico é apoio à decisão: confira dose/via/frequência em fonte oficial antes de prescrever.
- Achou um problema? Abra uma issue sem incluir dados de paciente.
