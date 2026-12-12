# Expansão da Base Clínica — PlantãoPro

Para adicionar novas medicações, protocolos ou modelos de evolução sem modificar o código do aplicativo:

1. **Pelo próprio aplicativo (sem rebuild):**
   Clique em **Importar JSON** na barra superior, selecione ou cole um arquivo `.json` (você também pode copiar o **Prompt pronto para Gemini / NotebookLM** diretamente dentro dessa janela). Os itens são validados, mesclados e salvos imediatamente no navegador.

2. **Direto nesta pasta (`src/data/expansions/`):**
   Edite `custom-pack.json` ou adicione qualquer novo arquivo `.json` seguindo o formato abaixo — todos os arquivos `.json` desta pasta são carregados e mesclados automaticamente na inicialização:

```json
{
  "medications": [],
  "protocols": [],
  "evolutions": []
}
```
