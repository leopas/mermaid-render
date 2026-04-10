# Mermaid Studio API

Backend **FastAPI** opcional: projetos, diagramas, templates, histórico de renders.

## Arranque

```bash
pip install -r requirements.txt
# Na raiz do monorepo:
npm run build -w @mermaid-studio/shared-schemas
uvicorn app.main:app --reload
```

## Documentação

- [Runbook — Backend](../../docs/RUNBOOK.md#backend-fastapi-opcional)
- OpenAPI em `/docs` com o servidor em execução.

## Qualidade

```bash
python -m compileall app alembic -q
python -m pytest tests -q
```

(ou `npm run lint` / `npm run test` a partir do workspace `@mermaid-studio/api` na raiz.)
