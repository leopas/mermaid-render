# Architecture Summary

## Stack
- Frontend: React + Vite + Tailwind + Zustand
- Core renderer: JavaScript + JSDoc + Zod
- Node renderer: node-canvas + commander
- Backend opcional: FastAPI + SQLAlchemy + Alembic

## Why this split
- UI precisa ser client-side e rápida.
- O core do layout precisa ser compartilhável entre preview e export.
- PNG precisa de ambiente Node para `node-canvas`.
- Persistência remota é útil, mas não deve travar o primeiro uso.

## MVP scope
- Flowchart subset
- Batch import
- Templates
- Overrides
- SVG/PNG export
- Local persistence

## Future scope
- Outros tipos de diagrama
- Compartilhamento
- Versionamento de template
- Biblioteca corporativa de templates
