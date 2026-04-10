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

## Regra operacional
- Um CRP por vez.
- Não pular dependência.
- Não reescrever arquitetura no meio da esteira.
- Toda mudança deve citar arquivos tocados.
- Toda mudança deve terminar com verificação objetiva.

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
