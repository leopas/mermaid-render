# CURSOR ? Ordem de Execucao dos CRPs

**Canonico (DoD CRP-000):** [`CURSOR.md` na raiz do repositorio](../CURSOR.md) e documentacao em [`docs/`](../docs/).

## Ordem obrigatoria
1. CRP-000 ? Contexto Global e Decisoes de Arquitetura
2. CRP-001 ? Monorepo Scaffolding
3. CRP-002 ? Renderer Core Isomorfico
4. CRP-003 ? Autosize, Wrap e Overflow Control
5. CRP-004 ? Template Engine
6. CRP-005 ? Importador Batch de Arquivos `.mmd`
7. CRP-006 ? Studio UI e Workspace Principal ?
8. CRP-007 ? Painel de Propriedades e Overrides por Diagrama ?
9. CRP-008 ? Aplicacao em Lote e Variacoes ?
10. CRP-009 ? Exportador, PNG/SVG e Pipeline de Saida ?
11. CRP-010 ? Persistencia Local First ?
12. CRP-011 ? Backend Python FastAPI ?
13. CRP-012 ? Contratos, Schemas e Validacao ?
14. CRP-013 ? Testes, Gates e Qualidade ?
15. CRP-014 ? Observabilidade e Auditabilidade ?
16. CRP-015 ? README, Runbook e Material de Operacao ?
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
- Um CRP por vez.
- Nao pular dependencia.
- Nao reescrever arquitetura no meio da esteira.
- Toda mudanca deve citar arquivos tocados.
- Toda mudanca deve terminar com verificacao objetiva.

## Regra Git por CRP executado
1. Criar branch dedicada: `crp-0xx-slug-curto`.
2. Implementar apenas o escopo do CRP.
3. Rodar validacoes minimas do CRP (lint/testes/smoke especifico).
4. Fazer commit com mensagem iniciando por `CRP-0xx:`.
5. Fazer push da branch: `git push -u origin <branch>`.
6. Abrir PR para `main` com checklist DoD do CRP.

## Comando de verificacao por fase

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
6. Recarregar pagina e confirmar persistencia
7. Salvar projeto no backend opcional

## Criterio de pronto do produto
- Importa varios `.mmd`
- Aplica template em lote
- Permite override por diagrama
- Nao deixa texto escapar da caixa nos casos de teste
- Exporta SVG e PNG
- Persiste localmente
- Conecta opcionalmente a backend FastAPI
