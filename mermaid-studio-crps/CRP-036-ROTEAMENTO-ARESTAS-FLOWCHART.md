# CRP-036 — Roteamento de arestas no flowchart industrial

**Status:** ✅ Concluído  
**Depende de:** CRP-035  
**Estimativa:** 2–4 h

## Objetivo

Reduzir a sensação de “linhas bagunçadas” no preview e exportação SVG dos diagramas **flowchart** (`graph` / `flowchart` + subset suportado), quando várias arestas partem do mesmo nó, chegam ao mesmo nó ou compartilham o mesmo par origem→destino.

## Contexto técnico

O `renderer-core` desenhava cada aresta como **segmento reto** entre dois pontos fixos (centro da borda). Isso faz com que muitas ligações **coincidam geometricamente**, parecendo linhas duplicadas ou borradas.

## Escopo

- Roteamento **ortogonal** (quebras em 90°) quando origem e destino não estão alinhados no eixo principal do layout.
- **Portas distribuídas** ao longo da borda do nó para múltiplas saídas/entradas (ordenadas de forma determinística).
- **Desvio (stagger)** para múltiplas arestas com o mesmo par `from → to`.
- Manter **determinismo** (mesmo input → mesmo SVG) e compatibilidade com temas/overrides existentes.
- Fora de escopo neste CRP: roteamento tipo “full graphviz”, evitar todos os cruzamentos, ou subgraph real no layout.

## Ficheiros alvo

- `packages/renderer-core/src/edgePaths.js` (novo)
- `packages/renderer-core/src/svgRenderer.js`
- `packages/renderer-core/src/edgePaths.test.js` (novo)

## DoD — Definition of Done

- [x] Arestas em `LR`/`RL` e `TD`/`BT` usam caminhos ortogonais quando há desvio no eixo transversal.
- [x] Múltiplas arestas do mesmo nó ou para o mesmo nó usam portas distribuídas (sem empilhar no mesmo ponto).
- [x] Duplicatas `A --> B` repetidas no texto geram paths distinguíveis.
- [x] Testes automatizados cobrem fan-out, par duplicado e caso TD com quebra.
- [x] `renderDiagram` continua determinístico para um fixture conhecido.

## Notas para o Studio / backend

- Nenhuma alteração obrigatória em `apps/studio-web` ou API: o fluxo já consome `renderDiagram` do `renderer-core`.
- Export PNG (via SVG → raster) herda o mesmo desenho.
