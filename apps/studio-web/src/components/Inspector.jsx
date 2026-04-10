import { useEffect, useMemo, useState } from 'react';
import { useStudioStore } from '../store/useStudioStore.js';
import { InspectorOverrides } from './InspectorOverrides.jsx';
import { mergeProjectTemplates } from '../templates/mergeProjectTemplates.js';

export function Inspector() {
  const diagrams = useStudioStore((s) => s.diagrams);
  const templateVariations = useStudioStore((s) => s.templateVariations);
  const templates = useMemo(() => mergeProjectTemplates(templateVariations), [templateVariations]);
  const selectedId = useStudioStore((s) => s.selectedDiagramId);
  const applyTemplateToDiagram = useStudioStore((s) => s.applyTemplateToDiagram);
  const ui = useStudioStore((s) => s.ui);
  const setUi = useStudioStore((s) => s.setUi);

  const d = diagrams.find((x) => x.id === selectedId);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    setDraft(d?.source ?? '');
  }, [d?.id, d?.source]);

  useEffect(() => {
    if (!d || d.status !== 'ready') return;
    const diagramId = d.id;
    const t = setTimeout(() => {
      const st = useStudioStore.getState();
      if (st.selectedDiagramId !== diagramId) return;
      const cur = st.diagrams.find((x) => x.id === diagramId);
      if (!cur || cur.source === draft) return;
      st.setDiagramSource(diagramId, draft);
    }, 320);
    return () => clearTimeout(t);
  }, [draft, d?.id, d?.status]); // eslint-disable-line react-hooks/exhaustive-deps -- omitir `d` evita re-disparos desnecessários

  if (!d) {
    return (
      <aside className="inspector inspector--empty" aria-label="Propriedades">
        <p className="inspector__empty">Nenhum diagrama selecionado.</p>
      </aside>
    );
  }

  return (
    <aside className="inspector" aria-label="Propriedades">
      <h2 className="inspector__heading">Propriedades</h2>

      <div className="inspector__block">
        <label className="inspector__label" htmlFor="inspector-name">
          Ficheiro
        </label>
        <div id="inspector-name" className="inspector__value">
          {d.name}
        </div>
      </div>

      <div className="inspector__block">
        <label className="inspector__label" htmlFor="inspector-template">
          Template
        </label>
        <select
          id="inspector-template"
          className="inspector__select"
          value={typeof d.templateId === 'string' ? d.templateId : 'default'}
          disabled={d.status !== 'ready'}
          onChange={(e) => applyTemplateToDiagram(d.id, e.target.value)}
        >
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        {d.status === 'ready' ? (
          <p className="inspector__hint">Versão do template: {d.templateVersion ?? '—'}</p>
        ) : null}
      </div>

      {d.status === 'ready' ? (
        <div className="inspector__block">
          <InspectorOverrides
            diagramId={d.id}
            templateDef={
              (templates.find((t) => t.id === (typeof d.templateId === 'string' ? d.templateId : 'default')) ??
                templates[0]
              ).definition
            }
            patch={d.overridePatch && typeof d.overridePatch === 'object' ? d.overridePatch : {}}
          />
        </div>
      ) : null}

      <div className="inspector__block">
        <label className="inspector__label" htmlFor="inspector-source">
          Fonte (.mmd)
        </label>
        <textarea
          id="inspector-source"
          className="inspector__textarea"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          spellCheck={false}
          rows={14}
        />
      </div>

      <div className="inspector__block">
        <label className="inspector__label">
          <input
            type="checkbox"
            checked={ui.showGrid}
            onChange={(e) => setUi({ showGrid: e.target.checked })}
          />
          Grelha de fundo
        </label>
      </div>
    </aside>
  );
}
