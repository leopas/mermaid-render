# Smoke manual (ponta a ponta)

Checklist para validar o studio **fora** da suíte automatizada (Vitest/pytest). Executar após alterações em persistência, export ou layout.

## Pré-requisitos

- `npm install` na raiz do monorepo
- `npm run dev -w apps/studio-web` (ou `npm run dev` na raiz)
- Opcional: API em `cd services/api && uvicorn app.main:app --reload`

## Fluxo mínimo (≈5 min)

1. Importar **vários** ficheiros `.mmd` (≥5).
2. Aplicar um **template** do catálogo em **todos** os diagramas prontos.
3. Alterar **override** (ex.: cor de nó) num diagrama; confirmar preview.
4. **Exportar SVG** do selecionado; abrir o ficheiro e confirmar conteúdo.
5. **Exportar PNG** do mesmo; confirmar imagem válida.
6. **Gravar** (autosave ou botão Salvar); **recarregar** a página (F5) e confirmar que o projeto e diagramas regressam.
7. (Opcional) **Exportar ZIP** em lote (painel de exportação) com SVG e/ou PNG.

## Regressões obrigatórias (CRP-013)

| Cenário | Como verificar |
|--------|----------------|
| Label longo / caminho de ficheiro | Importar ou colar nó com texto estilo `C:\...\VeryLong...\file.mmd`; preview sem texto a escapar da caixa. |
| Muitos diagramas | Importar ~50 `.mmd` simples; lista e preview respondem. |
| Template em lote | Aplicar template a todos; diagramas `ready` atualizam tema. |
| Override preservado | Com override num nó, aplicar outro template em lote com política **manter overrides**; cor personalizada mantém-se. |
| Erro num item do lote | Importar mistura de `.mmd` válidos e inválidos; válidos ficam `ready`, inválidos `error` sem bloquear os outros. |
| Reload + autosave | Após edição, esperar autosave (~1 s) ou Salvar; F5; estado igual. |

## Matriz de testes automatizados

| Área | Onde |
|------|------|
| Parser | `packages/renderer-core` — `parser.test.js` |
| Layout | `renderer-core` — `layout.test.js` |
| Autosize / overflow | `renderer-core` — `crp003-autosize.test.js`, `regression-crp013-overflow.test.js` |
| Template merge | `packages/template-engine` |
| Import em lote | `apps/studio-web` — `batchImport.test.js` |
| Overrides | `studio-web` — `overridePatch.test.js` |
| Template em lote | `studio-web` — `batchTemplateRegression.test.js`, `batchApply.test.js` |
| Export SVG | `studio-web` — `exportPipeline.test.js`; `renderer-core` |
| Export PNG | `packages/renderer-node` — `index.test.js` |
| Persistência local | `studio-web` — `migrate.test.js`, `serialize.test.js` |
| API CRUD | `services/api/tests` — pytest |

## CI

O workflow [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) corre `npm run lint`, `npm run test`, `npm run test:coverage` (pacotes centrais) e pytest na API.

## Diagnóstico local (CRP-014)

- Consola: linhas JSON `studio.*` (nível info em desenvolvimento).
- IndexedDB → loja `kv` → chave `studioAuditEventLog` (JSON com histórico de eventos).
- Telemetria opcional: variável `VITE_STUDIO_TELEMETRY_URL` no build Vite.
- API: cada resposta inclui `X-Request-ID` para correlacionar com logs do servidor.
