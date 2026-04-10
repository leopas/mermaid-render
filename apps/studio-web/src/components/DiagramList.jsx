import { useStudioStore } from '../store/useStudioStore.js';
import { isPatchNonEmpty } from '../lib/overridePatch.js';
import { DiagramBatchPanel } from './DiagramBatchPanel.jsx';
import { ExportPanel } from './ExportPanel.jsx';

export function DiagramList() {
  const diagrams = useStudioStore((s) => s.diagrams);
  const selectedId = useStudioStore((s) => s.selectedDiagramId);
  const batchSelectedIds = useStudioStore((s) => s.batchSelectedIds);
  const selectDiagram = useStudioStore((s) => s.selectDiagram);
  const toggleBatchDiagramSelection = useStudioStore((s) => s.toggleBatchDiagramSelection);

  if (diagrams.length === 0) {
    return (
      <aside className="diagram-list diagram-list--empty">
        <p className="diagram-list__empty">Nenhum diagrama importado.</p>
      </aside>
    );
  }

  return (
    <aside className="diagram-list">
      <h2 className="diagram-list__heading">Diagramas</h2>
      <ul className="diagram-list__ul">
        {diagrams.map((d) => {
          const batchOn = batchSelectedIds.includes(d.id);
          return (
            <li key={d.id} className="diagram-list__li">
              <label className="diagram-list__check-wrap" title="Selecionar para lote">
                <input
                  type="checkbox"
                  className="diagram-list__check"
                  checked={batchOn}
                  onChange={() => toggleBatchDiagramSelection(d.id)}
                  aria-label={`Incluir ${d.name} no lote`}
                />
              </label>
              <button
                type="button"
                className={`diagram-list__item${selectedId === d.id ? ' diagram-list__item--active' : ''}`}
                onClick={() => selectDiagram(d.id)}
              >
                <span className="diagram-list__name">{d.name}</span>
                <span className="diagram-list__badges">
                  {d.status === 'ready' && isPatchNonEmpty(d.overridePatch ?? {}) ? (
                    <span
                      className="diagram-list__badge diagram-list__badge--custom"
                      title="Diagrama com overrides locais"
                    >
                      Customized
                    </span>
                  ) : null}
                  <span
                    className={`diagram-list__badge diagram-list__badge--${d.status === 'ready' ? 'ok' : 'err'}`}
                  >
                    {d.status === 'ready' ? 'ok' : 'erro'}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <DiagramBatchPanel />
      <ExportPanel />
    </aside>
  );
}
