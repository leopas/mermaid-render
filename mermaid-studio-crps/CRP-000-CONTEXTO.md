# CRP-000 — Contexto Global e Decisões de Arquitetura

**Status:** ✅ Concluído  
**Depende de:** nenhum  
**Estimativa:** 35 min

## Objetivo
Definir a arquitetura-alvo do Mermaid Studio Industrial, os limites do MVP, a sequência de implementação e os contratos que todos os próximos CRPs devem respeitar.

## Escopo
- Definir arquitetura monorepo.
- Separar preview, layout, template e persistência.
- Fixar escopo funcional do MVP.
- Fixar regras de determinismo, autosize e batch apply.

## Fora de escopo
- Colaboração em tempo real.
- Editor WYSIWYG com drag-and-drop de nós.
- Suporte completo a todos os tipos de diagrama Mermaid no MVP.
- Auth empresarial.

## Verdade dura
Se tentar suportar **todos** os dialetos do Mermaid já no primeiro ciclo, você mata o produto. O MVP tem que focar em **flowchart** e fazê-lo muito bem.

## Arquitetura alvo

```text
mermaid-studio/
├── apps/
│   └── studio-web/                # React + Vite + Tailwind
├── packages/
│   ├── renderer-core/             # parser + layout + svg renderer (isomórfico)
│   ├── renderer-node/             # png renderer (node-canvas) + cli
│   ├── template-engine/           # merge template + overrides + presets
│   └── shared-schemas/            # zod/json schemas
├── services/
│   └── api/                       # FastAPI opcional
├── docs/
└── CURSOR.md
```

## Princípios não negociáveis
1. Mesmo input + mesmo template + mesmos overrides = mesmo layout.
2. Preview SVG e export SVG devem usar o mesmo código de layout.
3. PNG é derivado do mesmo layout, nunca recalculado com outra lógica.
4. Template é baseline. Override é delta. Nunca misturar os dois no mesmo objeto persistido.
5. Importação em lote não pode quebrar tudo por causa de um arquivo ruim.
6. Projeto deve funcionar sem backend; backend é extensão, não pré-condição.

## Contratos principais

### Contrato de diagrama
```json
{
  "id": "uuid",
  "name": "fluxo-a.mmd",
  "source": "graph TD\nA[API]-->B[DB]",
  "engine": "industrial-flowchart",
  "templateId": "uuid|null",
  "overridePatch": {},
  "status": "ready|error|dirty",
  "astHash": "sha256",
  "lastRenderHash": "sha256"
}
```

### Contrato de template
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

### Contrato de render job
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

## Stack obrigatória

### Frontend
- React 18
- Vite
- Tailwind
- Zustand
- TanStack Query (somente quando backend for ativado)

### Renderer core
- JavaScript com JSDoc
- zod
- js-yaml

### Renderer node
- node-canvas
- commander

### Backend opcional
- Python 3.12
- FastAPI
- Pydantic v2
- SQLAlchemy 2
- SQLite dev / PostgreSQL prod

## Sequência obrigatória
1. Scaffolding do monorepo
2. Renderer core
3. Autosize/overflow
4. Template engine
5. Batch import
6. Studio UI
7. Overrides
8. Batch apply
9. Export
10. Persistência local
11. Backend Python
12. Testes
13. Observabilidade
14. README/Runbook

## DoD — Definition of Done
- [x] Arquitetura registrada em `docs/ARCHITECTURE.md`
- [x] Escopo do MVP registrado em `docs/SCOPE.md`
- [x] Contratos registrados em `docs/CONTRACTS.md`
- [x] Sequência de CRPs registrada em `CURSOR.md` (raiz do repo)
