# Runbook — desenvolvimento e operação

Complementa o [README raiz](../README.md) com passos de desenvolvimento, backend e exportação.

## Ambiente de desenvolvimento

1. **Clonar** o repositório e instalar dependências na raiz:
   ```bash
   npm install
   ```
2. **Gerar artefactos de schema** (necessário para a API validar payloads):
   ```bash
   npm run build -w @mermaid-studio/shared-schemas
   ```
3. **Qualidade local** (alinhado ao CI):
   ```bash
   npm run lint
   npm run test
   npm run test:coverage
   cd services/api && pip install -r requirements.txt && python -m pytest tests -q
   ```
4. **Estrutura**: `apps/studio-web` (UI), `packages/*` (núcleo, templates, schemas), `services/api` (FastAPI opcional).

## Backend FastAPI (opcional)

### Arranque

```bash
cd services/api
pip install -r requirements.txt
# Na raiz do monorepo (para `packages/shared-schemas/generated/*.json`):
npm run build -w @mermaid-studio/shared-schemas
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- **Health**: `GET http://localhost:8000/health`
- **OpenAPI**: `http://localhost:8000/docs`
- Cada resposta inclui cabeçalho **`X-Request-ID`** (observabilidade CRP-014).

### Base de dados

- Por defeito: **SQLite** (`sqlite:///./studio.db` no cwd da API, configurável via `DATABASE_URL` em `app/config.py` / variável de ambiente).
- **PostgreSQL**: definir `DATABASE_URL` (ex. `postgresql+psycopg://...`) e instalar o driver correspondente.
- Migrações: `alembic upgrade head` (com cwd e env corretos).

### Deploy mínimo

- Incluir no artefacto: código `services/api`, dependências Python, pasta `packages/shared-schemas/generated/` **ou** correr `npm run build -w @mermaid-studio/shared-schemas` no pipeline antes do arranque.
- Variáveis: `DATABASE_URL` se não for SQLite por defeito.

## Export no studio (ZIP, SVG, PNG)

### Fluxo na UI

1. Diagramas em estado **ready** com tema efetivo (`effectiveTheme`).
2. **Individual**: botões na pré-visualização / toolbar → ficheiro `.svg` ou `.png`.
3. **Lote**: painel Exportar → escolher formato (SVG / PNG / ambos), opcional sufixo → ZIP dos selecionados ou de todos os prontos.

### Conteúdo do ZIP

- Pasta `export/` com ficheiros por diagrama.
- `export/export-report.json`: totais, durações, erros por diagrama (contrato CRP-009).

### PNG no browser vs Node

- **Browser**: rasterização a partir do SVG gerado pelo `renderer-core` (mesmo layout que o preview).
- **Node (produção / automação)**: pacote `renderer-node` + Sharp — ver [README do renderer-node](../packages/renderer-node/README.md).

## Primeiro uso (validação rápida)

1. `npm install && npm run dev`
2. Importar pelo menos um `.mmd` com `graph TD` válido.
3. Confirmar preview e export SVG.
4. (Opcional) Exportar PNG e/ou ZIP.
5. Recarregar a página e confirmar que o projeto reaparece (IndexedDB).
6. (Opcional) Subir API e apontar o studio para o backend quando existir integração explícita na UI.

## Limitações operacionais (resumo)

- Motor centrado em **flowchart**; outras gramáticas não são suportadas no MVP.
- Validação de templates/overrides na API reflete o schema partilhado; não envie campos extra no payload de template.
