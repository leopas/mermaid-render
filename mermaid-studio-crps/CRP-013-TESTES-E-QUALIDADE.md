# CRP-013 — Testes, Gates e Qualidade

**Status:** ✅ Concluído  
**Depende de:** CRP-012  
**Estimativa:** 140 min

## Objetivo
Fechar o ciclo com testes de unidade, integração e smoke tests do studio e do backend.

## Escopo
- Vitest para renderer/packages
- React Testing Library para UI
- Pytest para API
- Casos de regressão de overflow
- Smoke export

## Matriz mínima de testes
1. Parser
2. Layout
3. Autosize
4. Template merge
5. Import em lote
6. Overrides
7. Export SVG
8. Export PNG
9. Persistência local
10. API CRUD

## Regressões obrigatórias
- Label longo com path de arquivo
- 50 diagramas importados
- template aplicado em lote
- override preservado
- erro em 1 item do lote
- reload do navegador com autosave

## DoD — Definition of Done
- [x] Cobertura relevante nos packages centrais (`npm run test:coverage` — `renderer-core` + `template-engine`, thresholds no Vitest)
- [x] Casos de overflow cobertos (`crp003-autosize`, `regression-crp013-overflow`, naming longo em export)
- [x] Smoke do fluxo ponta a ponta documentado ([`docs/SMOKE.md`](../docs/SMOKE.md))
- [x] CI executa lint + testes ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml))
