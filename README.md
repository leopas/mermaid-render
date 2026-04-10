# Mermaid Studio Industrial

Monorepo do **Mermaid Studio Industrial**: aplicação web para importar dezenas de diagramas `.mmd`, aplicar **templates** e **overrides** por diagrama, pré-visualizar e exportar **SVG** e **PNG** com o mesmo motor de layout.

## 1. O que é

Ferramenta de trabalho para equipas que precisam de **consistência visual** e **lote** (importação, tema, exportação), sobre um subconjunto **flowchart** do Mermaid tratado de forma determinística (“industrial-flowchart”). Não é um clone completo do Mermaid Live Editor.

## 2. O que o MVP suporta

- Subset **flowchart** (`graph TD` / `graph LR`, nós e arestas alinhados ao parser do repo).
- Importação em **lote** de ficheiros `.mmd`.
- **Templates** (baseline visual) e **overrides** por diagrama (delta).
- **Preview SVG** e exportação **SVG** no browser; **PNG** no browser (canvas) e via **renderer-node** (Sharp).
- **Persistência local** (IndexedDB): projeto, diagramas e variações de template.
- **API FastAPI opcional** (projetos, templates, histórico de renders) — ver [Runbook — Backend](docs/RUNBOOK.md#backend-fastapi-opcional).

Documentação canónica: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/SCOPE.md`](docs/SCOPE.md), [`docs/CONTRACTS.md`](docs/CONTRACTS.md).

## 3. O que o MVP não suporta

- **Outros tipos** de diagrama Mermaid (sequence, class, etc.) — foco em flowchart.
- **Nem todo o dialeto** Mermaid é aceite; sintaxe fora do subset falha no parse (diagrama em estado de erro).
- **PNG “de referência” headless** em CI/produção usa **`renderer-node`** (Node + Sharp), não só o browser.
- **Backend não é obrigatório** no primeiro uso: o produto funciona só com o studio e armazenamento local.

## 4. Como correr o frontend

Requisitos: **Node.js 20+**, npm.

```bash
npm install
npm run dev
```

Abre o Vite em `apps/studio-web` (URL indicada no terminal, habitualmente `http://localhost:5173`).

Build de produção:

```bash
npm run build -w studio-web
npm run preview -w studio-web
```

## 5. Como correr o renderer-node

O pacote expõe o binário `mermaid-studio-render` (ver [`packages/renderer-node/README.md`](packages/renderer-node/README.md)).

```bash
cd packages/renderer-node
npm install
npx mermaid-studio-render caminho/entrada.mmd caminho/saida.png
```

Gera PNG a partir do texto Mermaid e tema mínimo interno ao CLI. Para integração programática, ver `packages/renderer-node/src/index.js`.

## 6. Como correr o backend

```bash
cd services/api
pip install -r requirements.txt
# Garantir JSON Schema gerado (a partir da raiz do repo):
npm run build -w @mermaid-studio/shared-schemas
uvicorn app.main:app --reload
```

Detalhes (BD, variáveis, migrações): [Runbook — Backend](docs/RUNBOOK.md#backend-fastapi-opcional).

## 7. Como importar `.mmd`

1. Arranque o studio (`npm run dev`).
2. Use **Importar** na barra de ferramentas (ou o atalho exposto na UI).
3. Selecione um ou mais ficheiros `.mmd`. Cada ficheiro torna-se um diagrama na lista.
4. Ficheiros inválidos ficam com estado **erro**; os válidos seguem **ready** sem bloquear o lote.

## 8. Como criar / usar template

- **Presets**: o catálogo vive em `apps/studio-web/src/templates/presets.js` e `defaultTemplate.js` (schema Zod alinhado com [`docs/CONTRACTS.md`](docs/CONTRACTS.md) e `@mermaid-studio/shared-schemas`).
- Na UI: escolha um template no painel de propriedades / ações em lote; pode **duplicar** como variação com nome próprio.
- Para alterar o catálogo por código: edite as definições (objetos `scope: 'flowchart'`, blocos `canvas`, `node`, `font`, `edge`, `layout`) e volte a correr o studio.

## 9. Como exportar

- **Um diagrama**: na pré-visualização ou na barra, **Descarregar SVG** / **Descarregar PNG** (PNG usa canvas no browser).
- **Lote**: painel **Exportar** — ZIP com ficheiros + `export/export-report.json` (ver [Runbook — Export](docs/RUNBOOK.md#export-no-studio-zip-svg-png)).

## 10. Troubleshooting

| Problema | O que verificar |
|----------|-----------------|
| Parse / diagrama em erro | Sintaxe flowchart suportada pelo motor; mensagem no painel do diagrama. |
| PNG falha no browser | Canvas / memória; tente SVG ou PNG via `renderer-node`. |
| API devolve 422 em template/diagrama | Payload deve cumprir JSON Schema em `packages/shared-schemas/generated/`; correr `npm run build -w @mermaid-studio/shared-schemas`. |
| Persistência não grava | Consola: erros `persist.*`; quota IndexedDB; não usar modo privado agressivo. |
| Testes / CI | `npm run lint`, `npm run test`, `npm run test:coverage`; Python: `pytest` em `services/api`. |

Mais: [docs/SMOKE.md](docs/SMOKE.md) (smoke manual), [docs/RUNBOOK.md](docs/RUNBOOK.md) (operação e desenvolvimento).

## Scripts úteis (raiz)

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Studio web em desenvolvimento |
| `npm run build` | Build de todos os workspaces que definem `build` |
| `npm run test` | Testes em todos os workspaces |
| `npm run lint` | ESLint + `compileall` da API |
| `npm run test:coverage` | Cobertura Vitest em `renderer-core` e `template-engine` |

## Licença e CRPs

Especificação da esteira: pasta [`mermaid-studio-crps/`](mermaid-studio-crps/) (inclui [`00-LEIA-ME-PRIMEIRO.md`](mermaid-studio-crps/00-LEIA-ME-PRIMEIRO.md)).
