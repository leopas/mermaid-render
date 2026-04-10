# CRP-010 — Persistência Local First

**Status:** ✅ Concluído  
**Depende de:** CRP-009  
**Estimativa:** 130 min

## Objetivo
Salvar projetos, templates e overrides no navegador sem depender do backend.

## Escopo
- IndexedDB
- Autosave
- Reabertura do último projeto
- Snapshot de versão

## Contrato
```json
{
  "project": {},
  "diagrams": [],
  "templates": [],
  "meta": {
    "savedAt": "ISO-8601",
    "schemaVersion": 1
  }
}
```

## Regras obrigatórias
1. Autosave com debounce.
2. Recarregar a página não pode perder trabalho.
3. Migrations simples por `schemaVersion`.
4. Separar storage:
   - `projects`
   - `templates`
   - `recentProjects`

## DoD — Definition of Done
- [x] Projeto persiste após refresh
- [x] Autosave funciona
- [x] Template custom persiste
- [x] Lista de recentes funciona
- [x] Mudança de schema tem migração mínima
