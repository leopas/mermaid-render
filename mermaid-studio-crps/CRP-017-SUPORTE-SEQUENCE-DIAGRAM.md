# CRP-017 - Suporte a Sequence Diagram

**Status:** ✅ Concluido  
**Depende de:** CRP-016  
**Estimativa:** 180 min

## Objetivo
Adicionar suporte de ponta a ponta ao tipo de diagrama `sequenceDiagram`, cobrindo import, validacao, preview, persistencia, export e historico no backend.

## Escopo
- Parser/normalizacao para `sequenceDiagram`
- Layout/render no `renderer-core` com comportamento deterministico
- Preview no `studio-web`
- Contratos/schemas (`shared-schemas`) para o novo tipo
- Persistencia local (`IndexedDB`) com `engine`/metadata apropriados
- Backend FastAPI valida e persiste payloads relacionados
- Export SVG/PNG e report de lote sem regressao

## Frontend - mudancas minimas
- `apps/studio-web`: importador, lista, preview, inspector e mensagens de erro
- Selecao e edicao sem quebrar o fluxo existente de flowchart
- Regras de UX para fallback quando recurso nao suportado

## Backend - mudancas minimas
- Pydantic/JSON Schema aceitam o tipo `sequenceDiagram`
- Endpoints de projetos/diagramas validam e armazenam metadados relevantes
- Historico de render/export mantem rastreabilidade por tipo

## Casos minimos obrigatorios
- participant
- actor
- message arrows
- note
- autonumber

## Regras obrigatorias
1. Nao regredir `flowchart` ja suportado.
2. Preview e export devem usar o mesmo resultado de layout.
3. Conteudo invalido entra como `status=error` sem quebrar lote.
4. Testes automaticos novos para parser, import, preview e export.

## Branch padrao
`crp-017-suporte-sequence-diagram`

## DoD - Definition of Done
- [x] Import de `sequenceDiagram` funciona com erro amigavel quando invalido
- [x] Preview renderiza no studio sem quebrar outros tipos
- [x] Export SVG/PNG funciona para o tipo
- [x] Backend valida/persiste e responde via API
- [x] Testes e smoke do tipo adicionados
