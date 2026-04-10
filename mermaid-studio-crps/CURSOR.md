# CURSOR — Ordem de Execução dos CRPs

**Canónico (DoD CRP-000):** [`CURSOR.md` na raiz do repositório](../CURSOR.md) e documentação em [`docs/`](../docs/).

## Ordem obrigatória
1. CRP-000 — Contexto Global e Decisões de Arquitetura
2. CRP-001 — Monorepo Scaffolding
3. CRP-002 — Renderer Core Isomórfico
4. CRP-003 — Autosize, Wrap e Overflow Control
5. CRP-004 — Template Engine
6. CRP-005 — Importador Batch de Arquivos `.mmd`
7. CRP-006 — Studio UI e Workspace Principal ✅
8. CRP-007 — Painel de Propriedades e Overrides por Diagrama ✅
9. CRP-008 — Aplicação em Lote e Variações ✅
10. CRP-009 — Exportador, PNG/SVG e Pipeline de Saída ✅
11. CRP-010 — Persistência Local First ✅
12. CRP-011 — Backend Python FastAPI ✅
13. CRP-012 — Contratos, Schemas e Validação ✅
14. CRP-013 — Testes, Gates e Qualidade ✅
15. CRP-014 — Observabilidade e Auditabilidade ✅
16. CRP-015 — README, Runbook e Material de Operação ✅
17. CRP-016 — UX de erro para diagrama nao suportado ✅
18. CRP-017 — Suporte a Sequence Diagram ✅
19. CRP-018 — Suporte a Class Diagram
20. CRP-019 — Suporte a State Diagram
21. CRP-020 — Suporte a Entity Relationship Diagram
22. CRP-021 — Suporte a User Journey Diagram
23. CRP-022 — Suporte a Gantt Diagram
24. CRP-023 — Suporte a Pie Chart
25. CRP-024 — Suporte a Quadrant Chart
26. CRP-025 — Suporte a Requirement Diagram
27. CRP-026 — Suporte a GitGraph
28. CRP-027 — Suporte a Mindmap
29. CRP-028 — Suporte a Timeline
30. CRP-029 — Suporte a Sankey
31. CRP-030 — Suporte a XY Chart
32. CRP-031 — Suporte a Block Diagram (beta)
33. CRP-032 — Suporte a Packet Diagram (beta)
34. CRP-033 — Suporte a Architecture Diagram (beta)
35. CRP-034 — Suporte a Kanban

## Regra operacional
- Um CRP por vez.
- Não pular dependência.
- Não reescrever arquitetura no meio da esteira.
- Toda mudança deve citar arquivos tocados.
- Toda mudança deve terminar com verificação objetiva.

## Regra Git por CRP executado
1. Criar branch dedicada: `crp-0xx-slug-curto`.
2. Implementar apenas o escopo do CRP.
3. Rodar validações mínimas do CRP (lint/testes/smoke específico).
4. Fazer commit com mensagem iniciando por `CRP-0xx:`.
5. Fazer push da branch: `git push -u origin <branch>`.
6. Abrir PR para `main` com checklist DoD do CRP.

## Comando de verificação por fase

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
1. Importar 5 arquivos `.mmd`
2. Aplicar template default em todos
3. Customizar 1 diagrama
4. Exportar SVG de todos
5. Exportar PNG de 1 diagrama
6. Recarregar página e confirmar persistência
7. Salvar projeto no backend opcional

## Critério de pronto do produto
- Importa vários `.mmd`
- Aplica template em lote
- Permite override por diagrama
- Não deixa texto escapar da caixa nos casos de teste
- Exporta SVG e PNG
- Persiste localmente
- Conecta opcionalmente a backend FastAPI
