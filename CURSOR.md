# CURSOR ? Ordem de execucao dos CRPs

Este ficheiro na **raiz do repositorio** cumpre o DoD do CRP-000. Os textos completos de cada CRP estao em [`mermaid-studio-crps/`](./mermaid-studio-crps/).

**Documentacao canonica:** [`README.md`](./README.md), [`docs/RUNBOOK.md`](./docs/RUNBOOK.md), [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md), [`docs/SCOPE.md`](./docs/SCOPE.md), [`docs/CONTRACTS.md`](./docs/CONTRACTS.md), [`docs/SMOKE.md`](./docs/SMOKE.md).

## Ordem obrigatoria

1. CRP-000 ? Contexto global e decisoes de arquitetura ?
2. CRP-001 ? Monorepo scaffolding ?
3. CRP-002 ? Renderer core isomorfico ?
4. CRP-003 ? Autosize, wrap e overflow control ?
5. CRP-004 ? Template engine ?
6. CRP-005 ? Importador batch de ficheiros `.mmd` ?
7. CRP-006 ? Studio UI e workspace principal ?
8. CRP-007 ? Painel de propriedades e overrides por diagrama ?
9. CRP-008 ? Aplicacao em lote e variacoes ?
10. CRP-009 ? Exportador, PNG/SVG e pipeline de saida ?
11. CRP-010 ? Persistencia local first ?
12. CRP-011 ? Backend Python FastAPI ?
13. CRP-012 ? Contratos, schemas e validacao ?
14. CRP-013 ? Testes, gates e qualidade ?
15. CRP-014 ? Observabilidade e auditabilidade ?
16. CRP-015 ? README, runbook e material de operacao ?
17. CRP-016 ? UX de erro para diagrama nao suportado ?
18. CRP-017 ? Preview em tela completa e zoom slider
19. CRP-018 ? Suporte a Sequence Diagram
20. CRP-019 ? Suporte a Class Diagram
21. CRP-020 ? Suporte a State Diagram
22. CRP-021 ? Suporte a Entity Relationship Diagram
23. CRP-022 ? Suporte a User Journey Diagram
24. CRP-023 ? Suporte a Gantt Diagram
25. CRP-024 ? Suporte a Pie Chart
26. CRP-025 ? Suporte a Quadrant Chart
27. CRP-026 ? Suporte a Requirement Diagram
28. CRP-027 ? Suporte a GitGraph
29. CRP-028 ? Suporte a Mindmap
30. CRP-029 ? Suporte a Timeline
31. CRP-030 ? Suporte a Sankey
32. CRP-031 ? Suporte a XY Chart
33. CRP-032 ? Suporte a Block Diagram (beta)
34. CRP-033 ? Suporte a Packet Diagram (beta)
35. CRP-034 ? Suporte a Architecture Diagram (beta)
36. CRP-035 ? Suporte a Kanban
37. CRP-036 ? Roteamento de arestas no flowchart industrial

## Regra operacional

- Um CRP de cada vez.
- Nao saltar dependencias.
- Nao reescrever a arquitetura no meio da esteira.
- Toda alteracao deve citar ficheiros tocados.
- Toda alteracao deve terminar com verificacao objetiva.

## Regra Git por CRP executado

1. Criar branch dedicada: `crp-0xx-slug-curto`.
2. Implementar apenas o escopo do CRP.
3. Rodar validacoes minimas do CRP (lint/testes/smoke especifico).
4. Fazer commit com mensagem iniciando por `CRP-0xx:`.
5. Fazer push da branch: `git push -u origin <branch>`.
6. Abrir PR para `main` com checklist DoD do CRP.

## Comandos de verificacao por fase

### Base

```bash
npm install
npm run lint
npm run test
```

### Frontend

```bash
npm run dev -w apps/studio-web
```

### Backend

```bash
cd services/api
uvicorn app.main:app --reload
```

### Smoke final

1. Importar 5 ficheiros `.mmd`
2. Aplicar template default em todos
3. Customizar 1 diagrama
4. Exportar SVG de todos
5. Exportar PNG de 1 diagrama
6. Recarregar pagina e confirmar persistencia
7. Guardar projeto no backend opcional

## Criterio de pronto do produto

- Importa varios `.mmd`
- Aplica template em lote
- Permite override por diagrama
- Nao deixa texto escapar da caixa nos casos de teste
- Exporta SVG e PNG
- Persiste localmente
- Liga opcionalmente ao backend FastAPI
