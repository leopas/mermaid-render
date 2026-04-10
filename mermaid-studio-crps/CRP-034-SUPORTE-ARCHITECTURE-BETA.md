# CRP-035 - Suporte a Architecture Diagram (beta)

**Status:** [ ] Pendente  
**Depende de:** CRP-033  
**Estimativa:** 180 min

## Objetivo
Adicionar suporte de ponta a ponta ao tipo de diagrama `architecture-beta`, cobrindo import, validacao, preview, persistencia, export e historico no backend.

## Escopo
- Parser/normalizacao para `architecture-beta`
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
- Pydantic/JSON Schema aceitam o tipo `architecture-beta`
- Endpoints de projetos/diagramas validam e armazenam metadados relevantes
- Historico de render/export mantem rastreabilidade por tipo

## Casos minimos obrigatorios
- services
- groups
- edges
- icon placeholders
- theme mapping

## Regras obrigatorias
1. Nao regredir `flowchart` ja suportado.
2. Preview e export devem usar o mesmo resultado de layout.
3. Conteudo invalido entra como `status=error` sem quebrar lote.
4. Testes automaticos novos para parser, import, preview e export.

## Branch padrao
`crp-033-suporte-architecture-beta`

## DoD - Definition of Done
- [ ] Import de `architecture-beta` funciona com erro amigavel quando invalido
- [ ] Preview renderiza no studio sem quebrar outros tipos
- [ ] Export SVG/PNG funciona para o tipo
- [ ] Backend valida/persiste e responde via API
- [ ] Testes e smoke do tipo adicionados
