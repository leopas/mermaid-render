# Pacote de CRPs ? Mermaid Studio Industrial

Este pacote transforma o prompt original de `mermaid-renderer` em um produto utilizavel: **um studio grafico para importar varios arquivos `.mmd`, aplicar templates em lote, customizar cada diagrama e exportar com consistencia visual**.

Decisao central:
1. **MVP robusto = flowchart subset**, nao ?todo Mermaid?. Full parity no primeiro ciclo e armadilha de escopo.
2. **O problema de overflow de texto nao sera tratado por heuristica de caracteres**. O engine deve medir texto e recalcular a caixa.
3. **Preview e export precisam compartilhar o mesmo layout engine**; do contrario, voce cai no classico ?ficou bom na tela e quebrou no PNG?.
4. **Persistencia sera local-first**, com backend Python opcional e encaixavel.

Padrao Vibecoding Industrial aplicado:
- Unidade de mudanca = 1 CRP com escopo fechado.
- Nada de ?melhorar tudo? no mesmo PR.
- Toda decisao precisa ser verificavel por comando, teste ou artefato gerado.
- Todo comportamento persistido precisa ter contrato explicito.
- Todo render precisa ser deterministico para o mesmo input + template + overrides.

## Estrutura deste pacote

- `CRP-000-CONTEXTO.md`
- `CRP-001-MONOREPO-SCAFFOLDING.md`
- `CRP-002-RENDERER-CORE.md`
- `CRP-003-AUTOSIZE-E-OVERFLOW.md`
- `CRP-004-TEMPLATE-ENGINE.md`
- `CRP-005-IMPORTADOR-BATCH.md`
- `CRP-006-STUDIO-UI-WORKSPACE.md`
- `CRP-007-PAINEL-DE-PROPRIEDADES-E-OVERRIDES.md`
- `CRP-008-BATCH-APPLY-E-VARIACOES.md`
- `CRP-009-EXPORTADOR-E-PIPELINE.md`
- `CRP-010-PERSISTENCIA-LOCAL.md`
- `CRP-011-BACKEND-PYTHON-FASTAPI.md`
- `CRP-012-CONTRATOS-E-SCHEMAS.md`
- `CRP-013-TESTES-E-QUALIDADE.md`
- `CRP-014-OBSERVABILIDADE-E-AUDITABILIDADE.md`
- `CRP-015-README-RUNBOOK.md`
- `CRP-016-UX-ERRO-DIAGRAMA-NAO-SUPORTADO.md`
- `CRP-017-PREVIEW-FULLSCREEN-E-ZOOM-SLIDER.md`
- `CRP-018-SUPORTE-SEQUENCE-DIAGRAM.md`
- `CRP-019-SUPORTE-CLASS-DIAGRAM.md`
- `CRP-020-SUPORTE-STATE-DIAGRAM.md`
- `CRP-021-SUPORTE-ER-DIAGRAM.md`
- `CRP-022-SUPORTE-USER-JOURNEY.md`
- `CRP-023-SUPORTE-GANTT.md`
- `CRP-024-SUPORTE-PIE.md`
- `CRP-025-SUPORTE-QUADRANT.md`
- `CRP-026-SUPORTE-REQUIREMENT.md`
- `CRP-027-SUPORTE-GITGRAPH.md`
- `CRP-028-SUPORTE-MINDMAP.md`
- `CRP-029-SUPORTE-TIMELINE.md`
- `CRP-030-SUPORTE-SANKEY.md`
- `CRP-031-SUPORTE-XYCHART.md`
- `CRP-032-SUPORTE-BLOCK-BETA.md`
- `CRP-033-SUPORTE-PACKET-BETA.md`
- `CRP-034-SUPORTE-ARCHITECTURE-BETA.md`
- `CRP-035-SUPORTE-KANBAN.md`
- `CRP-036-ROTEAMENTO-ARESTAS-FLOWCHART.md`
- `CURSOR.md`

## Diretriz de produto

Nome sugerido do produto: **Mermaid Studio Industrial**

Posicionamento:
- Nao e so um renderizador.
- E um **aplicador de identidade visual e padronizacao diagramatica em lote**.
- O problema que resolve nao e ?desenhar caixinha?; e **governar a estetica e a consistencia operacional de muitos diagramas**.
