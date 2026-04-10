import JSZip from 'jszip';
import { allocateExportStem, sanitizeExportStem } from './exportNaming.js';
import { svgStringToPngBlob } from './svgToPng.js';
import { emitStudioEvent, newTraceId, getStudioAuditContext } from './observability/index.js';
import { renderDiagramAny } from './renderDiagramAny.js';

/**
 * @typedef {{ diagramId: string, name: string, outputs: string[], durationMs: number, status: 'ok' | 'error', error?: string }} ExportReportFile
 * @typedef {{ total: number, ok: number, errors: number, files: ExportReportFile[] }} ExportReport
 */

function yieldToMain() {
  return new Promise((r) => {
    requestAnimationFrame(() => r());
  });
}

/**
 * @param {Blob} blob
 * @param {string} filename
 */
export function triggerDownloadBlob(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** @returns {ExportReport} */
export function createEmptyExportReport() {
  return { total: 0, ok: 0, errors: 0, files: [] };
}

/**
 * @param {object} d diagrama ready
 * @param {'svg' | 'png' | 'both'} format
 * @param {string} stem
 * @param {number} [pngScale]
 */
async function renderDiagramOutputs(d, format, stem, pngScale = 2) {
  const { svg, layout } = await renderDiagramAny({
    source: d.source,
    engine: d.engine,
    effectiveTheme: d.effectiveTheme,
  });
  /** @type {string[]} */
  const outputs = [];
  /** @type {Record<string, Uint8Array | string>} */
  const files = {};

  if (format === 'svg' || format === 'both') {
    const fn = `${stem}.svg`;
    outputs.push(fn);
    files[fn] = svg;
  }
  if (format === 'png' || format === 'both') {
    const fn = `${stem}.png`;
    outputs.push(fn);
    const blob = await svgStringToPngBlob(svg, layout, pngScale);
    const ab = await blob.arrayBuffer();
    files[fn] = new Uint8Array(ab);
  }
  return { outputs, files };
}

/**
 * Exporta vários diagramas para um ZIP + relatório JSON (contrato CRP-009).
 * @param {object[]} diagrams
 * @param {string[]} targetIds
 * @param {{ format: 'svg'|'png'|'both', suffix?: string, pngScale?: number, projectId?: string, traceId?: string }} opts
 * @returns {Promise<ExportReport>}
 */
export async function exportDiagramsToZip(diagrams, targetIds, opts) {
  const { format, suffix = '', pngScale = 2 } = opts;
  const traceId = opts.traceId ?? newTraceId();
  const projectId = opts.projectId ?? getStudioAuditContext().projectId;
  emitStudioEvent('export_started', {
    traceId,
    projectId,
    kind: 'zip',
    format,
    targetCount: targetIds.length,
  });

  /** @type {ExportReport} */
  const report = createEmptyExportReport();
  report.total = targetIds.length;

  try {
  const zip = new JSZip();
  const folder = zip.folder('export');
  if (!folder) throw new Error('ZIP inválido');

  const usedStems = new Set();

  for (const id of targetIds) {
    const t0 = performance.now();
    const d = diagrams.find((x) => x.id === id);
    try {
      if (!d || d.status !== 'ready') {
        throw new Error('Diagrama não está pronto');
      }
      const stem = allocateExportStem(sanitizeExportStem(d.name), suffix, usedStems);
      const { outputs, files } = await renderDiagramOutputs(d, format, stem, pngScale);
      for (const [name, content] of Object.entries(files)) {
        if (typeof content === 'string') folder.file(name, content);
        else folder.file(name, content);
      }
      report.ok += 1;
      report.files.push({
        diagramId: d.id,
        name: stem,
        outputs,
        durationMs: Math.round(performance.now() - t0),
        status: 'ok',
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      report.errors += 1;
      report.files.push({
        diagramId: d?.id ?? id,
        name: d?.name ?? id,
        outputs: [],
        durationMs: Math.round(performance.now() - t0),
        status: 'error',
        error: msg,
      });
    }
    await yieldToMain();
  }

  const json = JSON.stringify(report, null, 2);
  folder.file('export-report.json', json);

  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  triggerDownloadBlob(blob, `mermaid-studio-export-${stamp}.zip`);

  emitStudioEvent('export_finished', {
    traceId,
    projectId,
    kind: 'zip',
    ok: report.ok,
    errors: report.errors,
    total: report.total,
  });
  if (report.errors > 0) {
    const firstErr = report.files.find((f) => f.status === 'error');
    emitStudioEvent('export_failed', {
      traceId,
      projectId,
      kind: 'zip_partial',
      failedCount: report.errors,
      sampleMessage: firstErr?.error,
    });
  }

  return report;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    emitStudioEvent('export_failed', {
      traceId,
      projectId,
      kind: 'zip_fatal',
      message: msg,
    });
    throw e;
  }
}

/**
 * @param {object} d
 * @param {string} [suffix]
 */
export async function downloadSingleSvg(d, suffix = '') {
  if (d.status !== 'ready') return;
  const traceId = newTraceId();
  const projectId = getStudioAuditContext().projectId;
  emitStudioEvent('export_started', {
    traceId,
    projectId,
    kind: 'single_svg',
    diagramId: d.id,
    diagramName: d.name,
  });
  try {
    const used = new Set();
    const stem = allocateExportStem(sanitizeExportStem(d.name), suffix, used);
    const { svg } = await renderDiagramAny({
      source: d.source,
      engine: d.engine,
      effectiveTheme: d.effectiveTheme,
    });
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownloadBlob(blob, `${stem}.svg`);
    emitStudioEvent('export_finished', {
      traceId,
      projectId,
      kind: 'single_svg',
      diagramId: d.id,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    emitStudioEvent('export_failed', {
      traceId,
      projectId,
      kind: 'single_svg',
      diagramId: d.id,
      message: msg,
    });
    throw e;
  }
}

/**
 * @param {object} d
 * @param {string} [suffix]
 * @param {number} [pngScale]
 */
export async function downloadSinglePng(d, suffix = '', pngScale = 2) {
  if (d.status !== 'ready') return;
  const traceId = newTraceId();
  const projectId = getStudioAuditContext().projectId;
  emitStudioEvent('export_started', {
    traceId,
    projectId,
    kind: 'single_png',
    diagramId: d.id,
    diagramName: d.name,
    pngScale,
  });
  try {
    const used = new Set();
    const stem = allocateExportStem(sanitizeExportStem(d.name), suffix, used);
    const { svg, layout } = await renderDiagramAny({
      source: d.source,
      engine: d.engine,
      effectiveTheme: d.effectiveTheme,
    });
    const blob = await svgStringToPngBlob(svg, layout, pngScale);
    triggerDownloadBlob(blob, `${stem}.png`);
    emitStudioEvent('export_finished', {
      traceId,
      projectId,
      kind: 'single_png',
      diagramId: d.id,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    emitStudioEvent('export_failed', {
      traceId,
      projectId,
      kind: 'single_png',
      diagramId: d.id,
      message: msg,
    });
    throw e;
  }
}
