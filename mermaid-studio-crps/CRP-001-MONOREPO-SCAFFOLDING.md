# CRP-001 — Monorepo Scaffolding

**Status:** ✅ Concluído  
**Depende de:** CRP-000  
**Estimativa:** 45 min

## Objetivo
Criar a base executável do monorepo com workspaces, scripts, lint, testes e diretórios prontos para evolução incremental.

## Escopo
- Estruturar o repositório.
- Configurar `npm workspaces`.
- Criar packages e apps vazios com stubs.
- Garantir comandos de bootstrap e smoke test.

## Contrato

### Entrada
Nenhuma.

### Saída
Estrutura mínima:

```text
mermaid-studio/
├── package.json
├── .editorconfig
├── .gitignore
├── .npmrc
├── eslint.config.mjs
├── apps/studio-web/
├── packages/renderer-core/
├── packages/renderer-node/
├── packages/template-engine/
├── packages/shared-schemas/
├── services/api/
├── docs/
└── CURSOR.md
```

## Implementação
1. Criar `package.json` raiz com:
   - `private: true`
   - `workspaces: ["apps/*", "packages/*", "services/*"]`
   - scripts: `dev`, `build`, `test`, `lint`, `typecheck:noop`

2. Criar `apps/studio-web` com Vite React.
3. Criar packages com `package.json` independentes.
4. Criar `services/api` com `requirements.txt`, `app/main.py`.
5. Criar `docs/ARCHITECTURE.md`, `docs/CONTRACTS.md`, `docs/SCOPE.md`.

## Arquivos obrigatórios

### `package.json` raiz
```json
{
  "name": "mermaid-studio",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*",
    "services/*"
  ],
  "scripts": {
    "dev": "npm run dev -w apps/studio-web",
    "build": "npm run build -ws",
    "test": "npm run test -ws --if-present",
    "lint": "npm run lint -ws --if-present"
  }
}
```

### `packages/renderer-core/package.json`
```json
{
  "name": "@mermaid-studio/renderer-core",
  "version": "0.1.0",
  "type": "module",
  "main": "src/index.js",
  "scripts": {
    "test": "vitest run",
    "lint": "eslint ."
  }
}
```

### `packages/renderer-node/package.json`
```json
{
  "name": "@mermaid-studio/renderer-node",
  "version": "0.1.0",
  "type": "module",
  "bin": {
    "mermaid-studio-render": "cli.js"
  },
  "main": "src/index.js",
  "scripts": {
    "test": "vitest run",
    "lint": "eslint ."
  }
}
```

## DoD — Definition of Done
- [x] `npm install` executa sem erro
- [x] `npm run lint` executa sem erro
- [x] `npm run test` executa mesmo com stubs
- [x] `apps/studio-web` sobe com `npm run dev`
- [x] `services/api/app/main.py` responde `/health`
