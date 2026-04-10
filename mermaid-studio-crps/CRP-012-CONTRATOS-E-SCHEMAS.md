# CRP-012 — Contratos, Schemas e Validação

**Status:** ✅ Concluído  
**Depende de:** CRP-011  
**Estimativa:** 90 min

## Objetivo
Centralizar contratos compartilhados entre frontend, renderer e backend.

## Escopo
- Zod no frontend/packages
- JSON Schema exportável
- Pydantic no backend
- Normalização de enums e status

## Enums obrigatórios
```text
Engine = industrial-flowchart
DiagramStatus = ready | dirty | rendering | error
RenderFormat = svg | png | both
RenderStatus = queued | running | ok | error
WrapPolicy = wrap | expand | truncate
```

## Regras obrigatórias
1. Mesmo enum em todo o ecossistema.
2. Schema de template precisa existir em um lugar só.
3. Backend não pode aceitar payload arbitrário sem validação.
4. Frontend não pode persistir objeto inválido.

## DoD — Definition of Done
- [x] Schemas centralizados (`@mermaid-studio/shared-schemas`, template reexportado no `template-engine`)
- [x] Frontend valida import e save (Zod em `batchImport` + persistência em `serialize.js`)
- [x] Backend valida requests (`jsonschema` + `Literal` Pydantic alinhados aos enums)
- [x] Enums convergem (Zod + Pydantic + `docs/CONTRACTS.md`)
- [x] OpenAPI e JSON Schema coerentes (payload de template / `override_patch` vs ficheiros em `packages/shared-schemas/generated/`)
