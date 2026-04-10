# Arquitetura — Mermaid Studio Industrial

Documento canônico derivado do **CRP-000**. Os próximos CRPs não devem contradizer estes pontos sem novo ADR ou revisão explícita.

## Visão

Monorepo com UI web, núcleo de renderização compartilhado, exportação Node e API opcional. **Preview e export compartilham o mesmo código de layout.**

## Estrutura alvo do repositório

```text
mermaid-studio/   # raiz do monorepo (após CRP-001)
├── apps/
│   └── studio-web/                # React + Vite + Tailwind
├── packages/
│   ├── renderer-core/             # parser + layout + svg renderer (isomórfico)
│   ├── renderer-node/             # png renderer (node-canvas) + cli
│   ├── template-engine/           # merge template + overrides + presets
│   └── shared-schemas/            # Zod + JSON Schema gerado (contratos CRP-012)
├── services/
│   └── api/                       # FastAPI opcional
├── docs/
└── CURSOR.md
```

## Separação de responsabilidades

| Camada | Responsabilidade |
|--------|------------------|
| `studio-web` | Workspace, import batch, painel de propriedades, orquestração de preview/export |
| `renderer-core` | Parse (subset flowchart), medição de texto, layout, SVG |
| `renderer-node` | Rasterização PNG a partir do mesmo layout/SVG |
| `template-engine` | Baseline de tema + merge de overrides |
| `shared-schemas` | Contratos validáveis (Zod / JSON Schema) |
| `services/api` | Persistência remota e jobs opcionais — **não obrigatório para uso local** |

## Princípios não negociáveis

1. Mesmo input + mesmo template + mesmos overrides ⇒ **mesmo layout** (determinístico).
2. Preview SVG e export SVG usam **o mesmo código de layout**.
3. PNG é **derivado** desse layout; não há segundo cálculo de layout só para PNG.
4. **Template** = baseline; **override** = delta. Não persistir os dois misturados num único objeto sem distinção.
5. Importação em lote: **um arquivo inválido não derruba** o processamento dos demais.
6. O produto **funciona sem backend**; backend é extensão.

## Stack obrigatória

### Frontend

- React 18, Vite, Tailwind, Zustand  
- TanStack Query apenas quando o backend estiver ativo  

### Renderer core

- JavaScript com JSDoc, Zod, js-yaml  

### Renderer node

- node-canvas, commander  

### Backend opcional

- Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2  
- SQLite (dev) / PostgreSQL (prod)  

## Sequência de implementação

Ver [`CURSOR.md`](../CURSOR.md) na raiz do monorepo (ordem dos CRPs).

## Tooling na raiz do monorepo

- Workspaces npm: `apps/*`, `packages/*`, `services/*`
- ESLint 9 (flat config): `eslint.config.mjs` na raiz (ESM; substitui `eslint.config.js` quando o `package.json` raiz não usa `"type": "module"`)

## Documentos relacionados

- [`README.md`](../README.md) — primeiro uso, limitações, troubleshooting  
- [`RUNBOOK.md`](./RUNBOOK.md) — desenvolvimento, backend, exportação  
- [`SCOPE.md`](./SCOPE.md) — limites do MVP  
- [`CONTRACTS.md`](./CONTRACTS.md) — contratos de dados  
- [`SMOKE.md`](./SMOKE.md) — smoke manual e matriz de testes (CRP-013)  

## CI

- [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) — lint, testes Vitest, cobertura nos pacotes centrais, pytest da API.

## Observabilidade (CRP-014)

### Studio (`apps/studio-web`)

- Logger único: `src/lib/observability/logger.js` (`studioLogger` / JSON na consola; em produção só `warn`/`error`).
- Auditoria: `emitStudioEvent` grava anel em memória (últimos 300 eventos), persiste em IndexedDB (`kv.studioAuditEventLog`), e opcionalmente envia para `VITE_STUDIO_TELEMETRY_URL` (POST / `sendBeacon`).
- `traceId` em import em lote, export ZIP (painel) e operações de exportação em `exportPipeline.js`.
- Conteúdo Mermaid completo não vai para o log: `sanitizeForAudit` usa `sourceLength` e omite `effectiveTheme`/`definition` profundos.
- Contexto de projeto: `setStudioAuditContextProvider` em `App.jsx` (evita ciclo com o pipeline de export).

### API (`services/api`)

- Middleware `RequestIdMiddleware`: eco do `X-Request-ID` (ou UUID), logs JSON `request_started` / `request_finished` com `request_id`.
