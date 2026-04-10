import { parseFlowchart } from './parser.js';
import { resolveTheme, buildLayout } from './layout.js';
import { renderSvg } from './svgRenderer.js';

export { parseFlowchart } from './parser.js';
export { resolveTheme, buildLayout, estimateLineWidth } from './layout.js';
export { measureLineWidth, measureHeuristicWidth } from './textMeasure.js';
export { measureAndFitLabel } from './wrap.js';
export { layoutEdgeLabel } from './edgeLabelLayout.js';
export { renderSvg } from './svgRenderer.js';
export { RenderError, ErrorCodes } from './errors.js';

/**
 * @param {{ source: string, template?: Record<string, unknown>, overrides?: Record<string, unknown> }} opts
 */
export function renderDiagram({ source, template = {}, overrides = {} }) {
  const diagnostics = [];
  const ast = parseFlowchart(source, diagnostics);
  const theme = resolveTheme(template, overrides);
  const layout = buildLayout(ast, theme);
  const svg = renderSvg(layout, theme);
  return { ast, layout, svg, diagnostics };
}
