# CRP-003 — Autosize, Wrap e Overflow Control

**Status:** ✅ Concluído  
**Depende de:** CRP-002  
**Estimativa:** 150 min

## Objetivo
Eliminar overflow de texto em nós e labels de edge, usando medição real e políticas explícitas de wrap, truncation e expansão de caixa.

## Escopo
- Medição de texto real.
- Regras de width mínimo e máximo.
- Reflow de linhas.
- Padding consistente.
- Edge label box sizing.

## Verdade dura
Tema não resolve overflow. `fill`, `border` e `lineColor` são cosmética. O problema é geométrico.

## Contrato

### Entrada
```js
measureAndFitLabel({
  lines,
  fontFamily,
  titleSize,
  bodySize,
  paddingX,
  paddingY,
  maxWidth,
  wrapPolicy
})
```

### Saída
```js
{
  fittedLines: [],
  width: 0,
  height: 0,
  overflowPolicyApplied: "wrap|expand|truncate"
}
```

## Regras obrigatórias
1. A caixa do nó deve crescer junto com o texto.
2. O engine deve permitir:
   - `wrapPolicy = "expand"`
   - `wrapPolicy = "wrap"`
   - `wrapPolicy = "truncate"`
3. Default do produto: `wrap`.
4. `maxWidth` por template; se estourar, quebrar linha.
5. Se uma única palavra ultrapassar `maxWidth`, aplicar `expand`.
6. `edgeLabel` tem padding próprio e radius próprio.
7. `node` e `edgeLabel` não compartilham o mesmo algoritmo sem parametrização.

## Arquivos obrigatórios
- `packages/renderer-core/src/textMeasure.js`
- `packages/renderer-core/src/wrap.js`
- `packages/renderer-core/src/edgeLabelLayout.js`

## Casos de teste obrigatórios
- Nó com 1 linha curta
- Nó com 3 linhas técnicas
- Nó com caminho de arquivo longo
- Palavra única enorme
- Edge label curta
- Edge label longa
- Template com `maxNodeWidth` pequeno
- Template com `wrapPolicy = expand`

## DoD — Definition of Done
- [x] Nenhum label de teste vaza para fora do box
- [x] `maxWidth` é respeitado quando aplicável
- [x] Palavra muito longa não some nem quebra SVG
- [x] Edge label com fundo ajustado ao texto
- [x] Casos de regressão documentados (`src/crp003-autosize.test.js` + teste de parser `\\n`)
