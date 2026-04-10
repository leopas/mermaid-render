import { useState } from 'react';
import { useStudioStore } from '../store/useStudioStore.js';
import { resolveBatchTargetIds } from '../lib/batchApply.js';
import { exportDiagramsToZip } from '../lib/exportPipeline.js';
import { newTraceId } from '../lib/observability/index.js';

export function ExportPanel() {
  const diagrams = useStudioStore((s) => s.diagrams);
  const batchSelectedIds = useStudioStore((s) => s.batchSelectedIds);
  const projectId = useStudioStore((s) => s.projectId);
  const exportSuffix = useStudioStore((s) => s.ui.exportSuffix ?? '');
  const setUi = useStudioStore((s) => s.setUi);

  const [format, setFormat] = useState(/** @type {'svg' | 'png' | 'both'} */ ('both'));
  const [busy, setBusy] = useState(false);

  const selectedIds = resolveBatchTargetIds(diagrams, 'selected', batchSelectedIds);
  const allReadyIds = diagrams.filter((d) => d.status === 'ready').map((d) => d.id);

  const runZip = async (mode) => {
    const targetIds = mode === 'all' ? allReadyIds : selectedIds;
    const readyInTarget = targetIds.filter((id) =>
      diagrams.some((d) => d.id === id && d.status === 'ready'),
    );
    if (readyInTarget.length === 0) {
      window.alert(
        mode === 'all'
          ? 'Não há diagramas prontos para exportar.'
          : 'Selecione diagramas prontos na lista (checkbox) ou use “todos”.',
      );
      return;
    }
    setBusy(true);
    try {
      await exportDiagramsToZip(diagrams, targetIds, {
        format,
        suffix: exportSuffix,
        pngScale: 2,
        projectId,
        traceId: newTraceId(),
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      window.alert(`Falha na exportação: ${msg}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="export-panel">
      <h3 className="export-panel__title">Exportar</h3>
      <p className="export-panel__lead">
        Lote: ZIP com ficheiros + <code>export/export-report.json</code> (contrato CRP-009). PNG rasteriza o
        mesmo SVG do renderer-core (alinhado ao pipeline Sharp em Node).
      </p>

      <label className="export-panel__label" htmlFor="export-suffix">
        Sufixo opcional (ficheiros)
      </label>
      <input
        id="export-suffix"
        type="text"
        className="export-panel__input"
        value={exportSuffix}
        onChange={(e) => setUi({ exportSuffix: e.target.value })}
        placeholder="ex.: v1 ou cliente-x"
        spellCheck={false}
      />

      <fieldset className="export-panel__fieldset">
        <legend className="export-panel__legend">Formato</legend>
        <label className="export-panel__radio">
          <input type="radio" name="ex-fmt" checked={format === 'svg'} onChange={() => setFormat('svg')} />
          SVG
        </label>
        <label className="export-panel__radio">
          <input type="radio" name="ex-fmt" checked={format === 'png'} onChange={() => setFormat('png')} />
          PNG
        </label>
        <label className="export-panel__radio">
          <input type="radio" name="ex-fmt" checked={format === 'both'} onChange={() => setFormat('both')} />
          Ambos
        </label>
      </fieldset>

      <div className="export-panel__actions">
        <button
          type="button"
          className="export-panel__btn export-panel__btn--primary"
          disabled={busy || batchSelectedIds.length === 0}
          onClick={() => void runZip('selected')}
        >
          ZIP — selecionados
        </button>
        <button
          type="button"
          className="export-panel__btn"
          disabled={busy || allReadyIds.length === 0}
          onClick={() => void runZip('all')}
        >
          ZIP — todos prontos
        </button>
      </div>
    </div>
  );
}
