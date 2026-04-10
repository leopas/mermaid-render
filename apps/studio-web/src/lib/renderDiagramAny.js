import { renderDiagram } from '@mermaid-studio/renderer-core';

let mermaidReady = false;

function parseSvgLayout(svg) {
  const vb = svg.match(/viewBox="\s*([-0-9.]+)\s+([-0-9.]+)\s+([-0-9.]+)\s+([-0-9.]+)\s*"/i);
  if (vb) {
    return { canvasW: Number(vb[3]) || 1200, canvasH: Number(vb[4]) || 800 };
  }
  const w = svg.match(/width="([0-9.]+)"/i);
  const h = svg.match(/height="([0-9.]+)"/i);
  return { canvasW: Number(w?.[1]) || 1200, canvasH: Number(h?.[1]) || 800 };
}

/**
 * Renderiza flowchart (renderer-core) e sequenceDiagram (mermaid runtime).
 * @param {{ source: string, engine?: string, effectiveTheme?: object }} p
 */
export async function renderDiagramAny({ source, engine, effectiveTheme }) {
  if (engine === 'sequence-diagram') {
    const mod = await import('mermaid');
    const mermaid = mod.default;
    if (!mermaidReady) {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'loose',
      });
      mermaidReady = true;
    }
    const id = `sequence-${crypto.randomUUID().replace(/-/g, '')}`;
    const r = await mermaid.render(id, source);
    return {
      svg: r.svg,
      layout: parseSvgLayout(r.svg),
    };
  }
  const out = renderDiagram({ source, template: effectiveTheme });
  return { svg: out.svg, layout: out.layout };
}
