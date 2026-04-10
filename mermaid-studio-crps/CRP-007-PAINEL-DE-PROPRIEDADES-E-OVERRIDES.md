# CRP-007 — Painel de Propriedades e Overrides por Diagrama

**Status:** ✅ Concluído  
**Depende de:** CRP-006  
**Estimativa:** 140 min

## Objetivo
Permitir customização por diagrama sem destruir o template-base, preservando a lógica template + delta.

## Escopo
- Inspector
- Edição de background, fill, border, spacing, fontes
- Reset de override
- Badge visual indicando diagrama customizado

## Contrato
Override sempre deve ser persistido como patch:
```json
{
  "node": {
    "fill": "#223A5E"
  },
  "layout": {
    "nodeGap": 72
  }
}
```

## Regras obrigatórias
1. Nunca salvar o objeto efetivo como se fosse template.
2. Exibir diferença visual entre:
   - valor herdado
   - valor sobrescrito
3. Botão `Reset this field`
4. Botão `Reset all overrides`
5. Badge `Customized` na lista lateral

## DoD — Definition of Done
- [x] Usuário altera cor do nó e preview muda
- [x] Override parcial é salvo
- [x] Reset por campo funciona
- [x] Reset total funciona
- [x] Lista lateral sinaliza diagrama customizado
