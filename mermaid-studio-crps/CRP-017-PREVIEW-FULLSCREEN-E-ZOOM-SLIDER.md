# CRP-017 - Preview em tela completa e zoom slider

**Status:** ✅ Concluido  
**Depende de:** CRP-016  
**Estimativa:** 70 min

## Objetivo
Melhorar a UX de visualizacao para diagramas grandes e pequenos, garantindo que o preview ocupe melhor a area util e permitindo controlo fino de zoom por slider.

## Escopo
- Ajustar comportamento de fit-to-viewport para ocupar a area central com melhor aproveitamento visual
- Adicionar slider de zoom (faixa + valor atual) no studio
- Sincronizar slider com estado global (`ui.zoom`, `ui.fitMode`)
- Preservar exportacao/preview sem alterar o layout deterministico
- Garantir acessibilidade basica do controlo de zoom (labels e teclado)

## Regras obrigatorias
1. Slider deve permitir ajuste continuo (ex.: 25% a 300%).
2. Modo fit deve continuar disponivel; ao ativar fit, slider nao some.
3. Nao quebrar preview de flowchart nem sequenceDiagram.
4. Alteracoes apenas de visualizacao (sem impactar hashes ou contratos de diagrama).

## Frontend - ficheiros alvo
- `apps/studio-web/src/components/PreviewCanvas.jsx`
- `apps/studio-web/src/components/Toolbar.jsx` (ou componente dedicado de zoom)
- `apps/studio-web/src/store/useStudioStore.js`
- testes em `apps/studio-web/src/App.test.jsx` e/ou testes de componente

## Backend - previsao
- Sem mudanca de contrato obrigatoria neste CRP.
- Apenas verificar que a API nao depende de estado de zoom/fit do frontend.

## DoD - Definition of Done
- [x] Preview deixa de aparecer "minuscule" no centro para casos comuns
- [x] Slider de zoom funcional com feedback visual do valor
- [x] Fit mode e zoom manual coexistem sem comportamento confuso
- [x] Teste automatizado cobre regressao de UX do zoom/fit
