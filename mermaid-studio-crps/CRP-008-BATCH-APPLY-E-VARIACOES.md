# CRP-008 — Aplicação em Lote e Variações

**Status:** ✅ Concluído  
**Depende de:** CRP-007  
**Estimativa:** 120 min

## Objetivo
Aplicar templates em lote sobre múltiplos diagramas, com possibilidade de exceções por item.

## Escopo
- Multi-select na lista
- `Apply template to selected`
- `Apply template to all`
- Criar variação a partir de template
- Preview rápido do impacto

## Regras obrigatórias
1. Template aplicado em lote não pode apagar overrides existentes sem confirmação.
2. Deve existir modo:
   - manter overrides
   - limpar overrides
3. Operação deve mostrar resumo:
   - total afetados
   - preservados
   - conflitantes

## Fluxo obrigatório
1. Usuário seleciona N diagramas.
2. Escolhe template.
3. Escolhe política de override.
4. Sistema aplica.
5. Sistema recalcula render hash de todos.
6. Lista lateral atualiza status.

## DoD — Definition of Done
- [x] Multi-select funciona
- [x] Aplicação em lote funciona
- [x] Política de manter/limpar override funciona
- [x] Resumo pós-operação aparece
- [x] Re-render em lote não congela UI de forma absurda
