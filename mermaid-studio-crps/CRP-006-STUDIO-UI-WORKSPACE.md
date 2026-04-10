# CRP-006 — Studio UI e Workspace Principal

**Status:** ✅ Concluído  
**Depende de:** CRP-005  
**Estimativa:** 180 min

## Objetivo
Criar a interface gráfica do studio, com cara de ferramenta de trabalho real, não de demo. O usuário deve conseguir ver a lista de diagramas, visualizar preview, trocar template e navegar sem atrito.

## Escopo
- Layout 3 colunas
- Sidebar de diagramas
- Área central de preview
- Sidebar de propriedades
- Toolbar superior
- Estado global com Zustand

## Layout obrigatório
```text
┌──────────────────────────────────────────────────────────┐
│ Toolbar: importar | salvar | template | exportar | zoom │
├──────────────┬──────────────────────────────┬────────────┤
│ DiagramList  │ PreviewCanvas                │ Inspector  │
│              │                              │            │
└──────────────┴──────────────────────────────┴────────────┘
```

## Regras obrigatórias
1. Preview re-renderiza ao trocar template, override ou source.
2. Diagrama com erro mostra painel de diagnóstico.
3. Preview usa SVG inline gerado pelo renderer-core.
4. Zoom mínimo: 50%; máximo: 200%.
5. Deve existir modo “fit to viewport”.

## Estado global mínimo
```js
{
  projectId: null,
  selectedDiagramId: null,
  diagrams: [],
  templates: [],
  ui: {
    zoom: 100,
    fitMode: true,
    showGrid: false
  }
}
```

## DoD — Definition of Done
- [x] Workspace abre sem backend
- [x] Selecionar diagrama altera preview
- [x] Trocar template altera preview
- [x] Zoom funciona
- [x] Estado persiste em memória da sessão
