# CRP-014 — Observabilidade e Auditabilidade

**Status:** ✅ Concluído  
**Depende de:** CRP-013  
**Estimativa:** 100 min

## Objetivo
Registrar eventos relevantes do studio e do backend para diagnóstico, suporte e evolução do produto.

## Escopo
- Logger estruturado
- Event log local
- Telemetria opcional
- Audit trail de export/template apply

## Eventos mínimos
- import_started
- import_finished
- diagram_parse_failed
- template_applied
- override_changed
- export_started
- export_finished
- export_failed

## Regras obrigatórias
1. Sem `console.log` espalhado.
2. Logger com contexto.
3. Eventos sensíveis não devem vazar conteúdo inteiro do diagrama por padrão.
4. `traceId` por operação longa.

## DoD — Definition of Done
- [x] Eventos críticos registrados (`emitStudioEvent` + buffer + IndexedDB `studioAuditEventLog`)
- [x] Falha de export tem contexto útil (`export_failed` com `kind`, `message` / `sampleMessage`, `traceId`)
- [x] Aplicação em lote é auditável (`template_applied` com `scope: batch` e métricas; `override_changed`)
- [x] Logs do backend têm request id (`RequestIdMiddleware`, cabeçalho `X-Request-ID`, linhas JSON)
