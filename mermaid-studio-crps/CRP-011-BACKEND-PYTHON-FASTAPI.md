# CRP-011 — Backend Python FastAPI

**Status:** ✅ Concluído  
**Depende de:** CRP-010  
**Estimativa:** 180 min

## Objetivo
Adicionar backend opcional para salvar projetos, templates, artefatos renderizados e histórico de exportação.

## Escopo
- FastAPI
- healthcheck
- CRUD de projetos
- CRUD de templates
- upload lógico de diagramas
- histórico de render/export

## Verdade dura
Não enfie backend antes de validar o studio local. Primeiro prove usabilidade; depois persista em servidor.

## Rotas mínimas
- `GET /health`
- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/{id}`
- `PUT /api/projects/{id}`
- `POST /api/templates`
- `GET /api/templates`
- `POST /api/renders`
- `GET /api/renders/{id}`

## Modelo mínimo
```py
Project(id, name, description, created_at, updated_at)
Diagram(id, project_id, name, source, engine, template_id, override_patch, ast_hash, render_hash)
Template(id, name, scope, payload, version)
RenderJob(id, project_id, status, format, outputs, started_at, finished_at, error)
```

## Stack
- FastAPI
- SQLAlchemy 2
- Pydantic v2
- SQLite dev / PostgreSQL prod
- Alembic

## DoD — Definition of Done
- [x] `/health` responde
- [x] CRUD de projeto funciona
- [x] Template persiste em banco
- [x] RenderJob persiste histórico
- [x] OpenAPI gerada (`/docs`, `/openapi.json`)
