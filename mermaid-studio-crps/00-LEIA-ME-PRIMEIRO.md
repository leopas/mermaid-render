# Pacote de CRPs — Mermaid Studio Industrial

Este pacote transforma o prompt original de `mermaid-renderer` em um produto utilizável: **um studio gráfico para importar vários arquivos `.mmd`, aplicar templates em lote, customizar cada diagrama e exportar com consistência visual**.

Decisão central:
1. **MVP robusto = flowchart subset**, não “todo Mermaid”. Full parity no primeiro ciclo é armadilha de escopo.
2. **O problema de overflow de texto não será tratado por heurística de caracteres**. O engine deve medir texto e recalcular a caixa.
3. **Preview e export precisam compartilhar o mesmo layout engine**; do contrário, você cai no clássico “ficou bom na tela e quebrou no PNG”.
4. **Persistência será local-first**, com backend Python opcional e encaixável.

Padrão Vibecoding Industrial aplicado:
- Unidade de mudança = 1 CRP com escopo fechado.
- Nada de “melhorar tudo” no mesmo PR.
- Toda decisão precisa ser verificável por comando, teste ou artefato gerado.
- Todo comportamento persistido precisa ter contrato explícito.
- Todo render precisa ser determinístico para o mesmo input + template + overrides.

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
- `CRP-017-SUPORTE-SEQUENCE-DIAGRAM.md`
- `CRP-018-SUPORTE-CLASS-DIAGRAM.md`
- `CRP-019-SUPORTE-STATE-DIAGRAM.md`
- `CRP-020-SUPORTE-ER-DIAGRAM.md`
- `CRP-021-SUPORTE-USER-JOURNEY.md`
- `CRP-022-SUPORTE-GANTT.md`
- `CRP-023-SUPORTE-PIE.md`
- `CRP-024-SUPORTE-QUADRANT.md`
- `CRP-025-SUPORTE-REQUIREMENT.md`
- `CRP-026-SUPORTE-GITGRAPH.md`
- `CRP-027-SUPORTE-MINDMAP.md`
- `CRP-028-SUPORTE-TIMELINE.md`
- `CRP-029-SUPORTE-SANKEY.md`
- `CRP-030-SUPORTE-XYCHART.md`
- `CRP-031-SUPORTE-BLOCK-BETA.md`
- `CRP-032-SUPORTE-PACKET-BETA.md`
- `CRP-033-SUPORTE-ARCHITECTURE-BETA.md`
- `CRP-034-SUPORTE-KANBAN.md`
- `CURSOR.md`

## Diretriz de produto

Nome sugerido do produto: **Mermaid Studio Industrial**

Posicionamento:
- Não é só um renderizador.
- É um **aplicador de identidade visual e padronização diagramática em lote**.
- O problema que resolve não é “desenhar caixinha”; é **governar a estética e a consistência operacional de muitos diagramas**.
