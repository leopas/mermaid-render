# Contratos de dados

Documento canônico derivado do **CRP-000**. A validação compartilhada entre frontend, template-engine e backend está no **CRP-012** (`@mermaid-studio/shared-schemas`, JSON em `packages/shared-schemas/generated/`, Pydantic + `jsonschema` na API).

## Enums canónicos (ecossistema)

| Nome | Valores |
|------|---------|
| `Engine` | `industrial-flowchart` |
| `DiagramStatus` | `ready` \| `dirty` \| `rendering` \| `error` |
| `RenderFormat` | `svg` \| `png` \| `both` |
| `RenderStatus` | `queued` \| `running` \| `ok` \| `error` |
| `WrapPolicy` | `wrap` \| `expand` \| `truncate` |

O documento Zod de **template** e **override patch** é definido uma única vez em `@mermaid-studio/shared-schemas` (reexportado pelo `template-engine`). O build do pacote gera `template-definition.json` e `override-patch.json` (JSON Schema draft-07) consumidos pela API Python.

## Diagrama

Representa um arquivo fonte no projeto do studio.

| Campo | Tipo / valores | Descrição |
|-------|------------------|-----------|
| `id` | UUID | Identificador estável. |
| `name` | string | Nome exibido / arquivo (ex.: `fluxo-a.mmd`). |
| `source` | string | Texto Mermaid (subset flowchart). |
| `engine` | `"industrial-flowchart"` | Motor de layout usado. |
| `templateId` | UUID \| `null` | Template baseline aplicado. |
| `overridePatch` | objeto | Delta sobre o tema efetivo; não substitui o template inteiro. |
| `status` | `ready` \| `dirty` \| `rendering` \| `error` | Estado de parse/render. |
| `astHash` | SHA-256 | Hash do AST normalizado (estabilidade/determinismo). |
| `lastRenderHash` | SHA-256 | Hash do último render bem-sucedido. |

```json
{
  "id": "uuid",
  "name": "fluxo-a.mmd",
  "source": "graph TD\nA[API]-->B[DB]",
  "engine": "industrial-flowchart",
  "templateId": "uuid|null",
  "overridePatch": {},
      "status": "ready|dirty|rendering|error",
  "astHash": "sha256",
  "lastRenderHash": "sha256"
}
```

## Template

Baseline visual por escopo de diagrama.

| Campo | Tipo / valores | Descrição |
|-------|------------------|-----------|
| `id` | UUID | Identificador estável. |
| `name` | string | Nome amigável. |
| `scope` | ex.: `"flowchart"` | Para qual subset vale. |
| `baseTheme` | objeto | `canvas`, `node`, `font`, `edge`, `layout` (estrutura evolutiva). |
| `cssHooks` | objeto | Ajustes finos (ex.: padding/radius de labels em arestas). |
| `version` | number inteiro | Versionamento do schema do template. |

```json
{
  "id": "uuid",
  "name": "Dark Navy Default",
  "scope": "flowchart",
  "baseTheme": {
    "canvas": {},
    "node": {},
    "font": {},
    "edge": {},
    "layout": {}
  },
  "cssHooks": {
    "edgeLabelPaddingX": 12,
    "edgeLabelRadius": 8
  },
  "version": 1
}
```

## Render job

Unidade de trabalho de exportação/preview headless quando aplicável.

| Campo | Tipo / valores | Descrição |
|-------|------------------|-----------|
| `diagramId` | UUID | Diagrama alvo. |
| `effectiveTheme` | objeto | Tema após template + overrides (para auditoria/reprodução). |
| `format` | `svg` \| `png` \| `both` | Saída solicitada. |
| `status` | `queued` \| `running` \| `ok` \| `error` | Estado do job. |
| `durationMs` | number | Duração (ms). |
| `outputs` | array | Referências ou blobs conforme implementação (CRP-009). |

```json
{
  "diagramId": "uuid",
  "effectiveTheme": {},
  "format": "svg|png|both",
  "status": "queued|running|ok|error",
  "durationMs": 0,
  "outputs": []
}
```
