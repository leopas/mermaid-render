# CRP-009 — Exportador, PNG/SVG e Pipeline de Saída

**Status:** ✅ Concluído  
**Depende de:** CRP-008  
**Estimativa:** 150 min

## Objetivo
Permitir exportação individual e em lote em SVG e PNG, com relatório por item e nomes previsíveis.

## Escopo
- Export SVG no browser
- Export PNG via renderer-node
- Export individual
- Export em lote
- Relatório de saída

## Estratégia
- SVG: gerado direto do renderer-core
- PNG: gerado pelo `renderer-node` usando o mesmo layout, nunca outro layout

## Contrato de saída
```json
{
  "total": 10,
  "ok": 9,
  "errors": 1,
  "files": [
    {
      "diagramId": "uuid",
      "name": "fluxo-a",
      "outputs": ["fluxo-a.svg", "fluxo-a.png"],
      "durationMs": 42,
      "status": "ok"
    }
  ]
}
```

## Regras obrigatórias
1. Nome de arquivo deve ser estável.
2. Sufixo opcional por preset.
3. Formatos: `svg`, `png`, `both`.
4. Erro em 1 item não interrompe o lote.
5. Export individual deve estar disponível no preview.

## DoD — Definition of Done
- [x] Export SVG individual funciona
- [x] Export batch SVG funciona
- [x] PNG usa mesmo layout do SVG
- [x] Relatório JSON é gerado
- [x] Erros por item são isolados
