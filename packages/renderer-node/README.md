# @mermaid-studio/renderer-node

Renderização **PNG** a partir do mesmo layout/SVG que o `renderer-core`, usando **Sharp** (Node).

## CLI

Após `npm install` na raiz ou neste pacote:

```bash
npx mermaid-studio-render entrada.mmd saida.png
```

O binário está definido em `package.json` (`mermaid-studio-render`).

## API programática

Ver `src/index.js` — funções como `renderDiagramToPngBuffer`, `renderDiagramToSvgParts`.

## Documentação

- [README raiz](../../README.md) — secção renderer-node.
- [Runbook — export](../../docs/RUNBOOK.md#export-no-studio-zip-svg-png)
