# CRP-004 — Template Engine

**Status:** ✅ Concluído  
**Depende de:** CRP-002, CRP-003  
**Estimativa:** 110 min

## Objetivo
Permitir criar templates reutilizáveis, versionados e aplicáveis em lote, com herança e delta por diagrama.

## Escopo
- Schema do template
- Merge template + overridePatch
- Validação
- Clone template
- Snapshot efetivo para render

## Contrato

### Entrada
```json
{
  "template": {},
  "overridePatch": {}
}
```

### Saída
```json
{
  "effectiveTheme": {},
  "effectiveHash": "sha256"
}
```

## Regras obrigatórias
1. Template é objeto base imutável.
2. Override é patch parcial.
3. Merge deve ser profundo e previsível.
4. Qualquer mudança em template ou override recalcula `effectiveHash`.
5. Persistir também `templateVersion`.
6. Campo `scope` deve ser `"flowchart"` no MVP.

## Schema mínimo
```json
{
  "name": "Dark Navy",
  "scope": "flowchart",
  "canvas": {
    "background": "#0D1B2A",
    "padding": 40
  },
  "node": {
    "fill": "#1E3A5F",
    "border": "#4AA8E0",
    "borderWidth": 1,
    "borderRadius": 8,
    "paddingX": 16,
    "paddingY": 12,
    "maxWidth": 320
  },
  "font": {
    "family": "Inter, Arial, sans-serif",
    "sizeTitle": 13,
    "sizeBody": 11,
    "colorTitle": "#E8F0FE",
    "colorBody": "#A8C4E0",
    "lineHeight": 1.45
  },
  "edge": {
    "color": "#4AA8E0",
    "width": 1.5,
    "labelColor": "#A8C4E0",
    "labelPaddingX": 12,
    "labelPaddingY": 6,
    "labelRadius": 8
  },
  "layout": {
    "layerGap": 70,
    "nodeGap": 60,
    "wrapPolicy": "wrap"
  }
}
```

## DoD — Definition of Done
- [x] Template inválido falha com mensagem útil
- [x] Override parcial funciona
- [x] Merge profundo estável
- [x] `effectiveHash` muda quando deve mudar
- [x] Template pode ser clonado sem compartilhar referência mutável
