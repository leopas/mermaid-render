# Escopo — MVP e fora de escopo

Documento canônico derivado do **CRP-000**.

## Foco do MVP

- **Subset flowchart** do Mermaid (“industrial-flowchart”), bem resolvido — **não** parity com todos os diagramas Mermaid no primeiro ciclo.
- Importação **em lote** de arquivos `.mmd`.
- **Templates** de identidade visual (baseline) e **overrides** por diagrama (delta).
- **Autosize e overflow**: o engine deve **medir texto e recalcular a caixa** — não depender só de heurísticas por contagem de caracteres.
- Export **SVG** e **PNG** com o mesmo pipeline de layout.
- **Persistência local-first**; backend Python opcional.

## Dentro do escopo (MVP)

- Monorepo conforme `docs/ARCHITECTURE.md`.
- Studio web: workspace, lista de diagramas, preview, propriedades/overrides, batch apply, export.
- Motor de template + presets.
- Contratos explícitos para diagramas, templates e jobs de render (ver `docs/CONTRACTS.md`).
- Testes e gates mínimos conforme CRP-013 (quando executado).

## Fora de escopo (MVP)

- Colaboração em tempo real.
- Editor WYSIWYG com arrastar/soltar nós.
- Suporte completo a **todos** os tipos de diagrama Mermaid.
- Autenticação empresarial / SSO (podem entrar em ciclos futuros).

## Regra de produto

O problema que o produto resolve não é “desenhar caixinhas”, e sim **governar estética e consistência operacional de muitos diagramas** (identidade visual e padronização em lote).
