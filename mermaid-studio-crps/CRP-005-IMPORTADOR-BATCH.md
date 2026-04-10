# CRP-005 — Importador Batch de Arquivos `.mmd`

**Status:** ✅ Concluído  
**Depende de:** CRP-004  
**Estimativa:** 90 min

## Objetivo
Permitir selecionar vários arquivos `.mmd` do computador, importar todos em uma vez, validar, marcar erros por item e montar um projeto local editável.

## Escopo
- File picker múltiplo
- Drag and drop
- Normalização de nomes
- Validação por arquivo
- Criação de projeto
- Lista lateral de diagramas

## Contrato

### Entrada
Lista de `File` do browser.

### Saída
Coleção de diagramas:
```json
[
  {
    "id": "uuid",
    "name": "fluxo-a.mmd",
    "source": "graph TD...",
    "status": "ready"
  }
]
```

## Regras obrigatórias
1. Importação não pode depender de backend.
2. Arquivo inválido entra com `status=error`, mas não interrompe os demais.
3. Duplicidade de nome deve ser tratada com slug + índice.
4. Arquivo vazio deve ser marcado com erro explícito.
5. Após importação, aplicar template default automaticamente.

## Componentes mínimos
- `ImportDropzone`
- `DiagramList`
- `ImportSummaryBanner`

## DoD — Definition of Done
- [x] Seleção múltipla funciona
- [x] Drag and drop funciona
- [x] Resumo mostra total/ok/error
- [x] Erro em 1 arquivo não trava lote
- [x] Projeto local é criado automaticamente
