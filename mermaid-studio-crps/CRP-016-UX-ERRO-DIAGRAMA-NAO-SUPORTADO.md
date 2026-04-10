# CRP-016 — UX de erro para diagrama não suportado

**Status:** ✅ Concluido  
**Depende de:** CRP-015  
**Estimativa:** 40 min

## Objetivo
Melhorar a experiência de importação quando o utilizador tenta carregar um tipo de diagrama Mermaid fora do escopo do MVP (ex.: `sequenceDiagram`), com mensagem clara e acionável.

## Escopo
- Detectar cabeçalhos Mermaid não suportados durante import (ex.: `sequenceDiagram`)
- Emitir diagnóstico amigável no item importado (sem quebrar o lote)
- Mostrar recomendação explícita do que é suportado no MVP
- Manter auditoria do evento de falha (`diagram_parse_failed`) com contexto suficiente

## Mensagem mínima esperada
```text
`sequenceDiagram` ainda não é suportado no MVP.
Use apenas flowchart: graph TD, graph LR, graph BT ou graph RL.
```

## Regras obrigatórias
1. Erro deve apontar o tipo detectado (`sequenceDiagram`, `classDiagram`, etc.), quando possível.
2. Não vazar conteúdo completo do diagrama em logs; só metadados + resumo.
3. Import em lote continua a processar os demais ficheiros.
4. Mensagem final deve ser consistente entre detalhe do item com erro e banner/resumo de import.

## Ficheiros alvo (mínimo)
- `apps/studio-web/src/lib/batchImport.js`
- `apps/studio-web/src/components/ImportSummaryBanner.jsx` (se necessário para UX)
- `apps/studio-web/src/store/useStudioStore.js` (somente se precisar enriquecer evento)
- `apps/studio-web/src/lib/batchImport.test.js`

## DoD — Definition of Done
- [x] `sequenceDiagram` e identificado com mensagem amigavel
- [x] Texto orienta claramente o subset suportado (`graph TD|LR|BT|RL`)
- [x] Lote continua funcional com mistura de ficheiros validos/invalidos
- [x] Teste automatizado cobre regressao de UX
