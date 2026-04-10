# CRP-015 — README, Runbook e Material de Operação

**Status:** ✅ Concluído  
**Depende de:** CRP-014  
**Estimativa:** 80 min

## Objetivo
Entregar documentação operacional clara para rodar, desenvolver, testar e evoluir o produto.

## Escopo
- README raiz
- README por pacote
- Runbook do backend
- Runbook de export
- Known limitations

## Seções obrigatórias do README
1. O que é o Mermaid Studio Industrial
2. O que o MVP suporta
3. O que o MVP não suporta
4. Como rodar frontend
5. Como rodar renderer-node
6. Como rodar backend
7. Como importar `.mmd`
8. Como criar template
9. Como exportar
10. Troubleshooting

## Limitações obrigatórias a declarar
- MVP focado em flowchart
- Nem todo dialeto Mermaid será aceito
- PNG depende do renderer-node
- Backend é opcional no primeiro uso

## DoD — Definition of Done
- [x] README raiz completo ([`README.md`](../README.md))
- [x] Runbook de desenvolvimento completo ([`docs/RUNBOOK.md`](../docs/RUNBOOK.md))
- [x] Limitações declaradas sem enrolação (README §3 + RUNBOOK)
- [x] Passo a passo de primeiro uso validado (README §7–9 + RUNBOOK “Primeiro uso”)
