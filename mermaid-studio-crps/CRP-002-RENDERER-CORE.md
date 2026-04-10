# CRP-002 — Renderer Core Isomórfico

**Status:** ✅ Concluído  
**Depende de:** CRP-001  
**Estimativa:** 120 min

## Objetivo
Implementar o coração determinístico do produto: parser de flowchart subset, cálculo de layout, sizing de nós, render SVG e contratos de erro.

## Escopo
- `parser.js`
- `layout.js`
- `svgRenderer.js`
- `errors.js`
- `index.js`

## Fora de escopo
- PNG
- CLI
- Backend
- Persistência

## Contrato

### Entrada
```js
renderDiagram({
  source,
  template,
  overrides
})
```

### Saída
```js
{
  ast,
  layout,
  svg,
  diagnostics: []
}
```

## Arquivos obrigatórios
- `packages/renderer-core/src/parser.js`
- `packages/renderer-core/src/layout.js`
- `packages/renderer-core/src/svgRenderer.js`
- `packages/renderer-core/src/errors.js`
- `packages/renderer-core/src/index.js`

## Regras obrigatórias
1. Suportar apenas:
   - `graph TD | LR | TB | RL | BT`
   - `ID["label"]`
   - `A --> B`
   - `A -->|"label"| B`
   - `A --- B`
2. Ignorar sem erro:
   - `subgraph`
   - `end`
   - `classDef`
   - `style`
   - `click`
   - comentários
3. Lançar erro explícito em:
   - arquivo vazio
   - sem header `graph`
   - zero nós
4. Layout determinístico:
   - layering por predecessores
   - gaps configuráveis em template
   - padding obrigatório do canvas

## Algoritmo mínimo
1. Parse do source em AST.
2. Normalização de labels em `lines[]`.
3. Medição de texto linha a linha.
4. Cálculo de `w/h` do nó.
5. Distribuição por camada.
6. Render em SVG com `rect`, `path`, `text`, `tspan`.

## Shape do layout
```js
{
  nodes: [{ id, x, y, w, h, lines }],
  edges: [{ fromId, toId, label, style }],
  canvasW: 0,
  canvasH: 0,
  direction: "TD",
  metrics: {
    lineHeightPx: 0,
    titleFontPx: 0,
    bodyFontPx: 0
  }
}
```

## DoD — Definition of Done
- [x] Parser gera AST estável
- [x] Layout não sobrepõe nós em casos simples
- [x] SVG abre corretamente no navegador
- [x] Mesmo input gera mesmo SVG
- [x] Testes unitários cobrindo parser/layout/svg
