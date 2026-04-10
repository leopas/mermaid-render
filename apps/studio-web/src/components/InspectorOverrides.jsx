/* eslint-disable react/prop-types -- subcomponentes internos com props em JSDoc */
import { mergeTemplateAndOverride } from '@mermaid-studio/template-engine';
import { isPathOverridden, isPatchNonEmpty } from '../lib/overridePatch.js';
import { useStudioStore } from '../store/useStudioStore.js';

const EMPTY_PATCH = /** @type {Record<string, unknown>} */ ({});

/**
 * @param {{ label: string, inherited: string }} props
 */
function InheritedHint({ label, inherited }) {
  return (
    <p className="inspector-ov__inherited" title="Valor herdado do template (sem override)">
      <span className="inspector-ov__inherited-label">{label}</span>
      <code className="inspector-ov__inherited-val">{inherited}</code>
    </p>
  );
}

/**
 * @param {{
 *   diagramId: string,
 *   section: string,
 *   fieldKey: string,
 *   label: string,
 *   inheritedDisplay: string,
 *   children: import('react').ReactNode,
 * }} props
 */
function OverrideRow({ diagramId, section, fieldKey, label, inheritedDisplay, children }) {
  const rawPatch = useStudioStore((s) => s.diagrams.find((x) => x.id === diagramId)?.overridePatch);
  const patch = rawPatch && typeof rawPatch === 'object' ? rawPatch : EMPTY_PATCH;
  const resetDiagramOverrideField = useStudioStore((s) => s.resetDiagramOverrideField);
  const overridden = isPathOverridden(patch, section, fieldKey);

  return (
    <div className={`inspector-ov__row${overridden ? ' inspector-ov__row--dirty' : ''}`}>
      <div className="inspector-ov__row-head">
        <span className="inspector-ov__field-label">{label}</span>
        {overridden ? (
          <button
            type="button"
            className="inspector-ov__reset-field"
            onClick={() => resetDiagramOverrideField(diagramId, section, fieldKey)}
          >
            Repor este campo
          </button>
        ) : null}
      </div>
      <InheritedHint label="Herdado" inherited={inheritedDisplay} />
      {children}
    </div>
  );
}

/**
 * @param {{ diagramId: string, templateDef: object, patch: Record<string, unknown> }} props
 */
export function InspectorOverrides({ diagramId, templateDef, patch }) {
  const setDiagramOverrideField = useStudioStore((s) => s.setDiagramOverrideField);
  const resetAllDiagramOverrides = useStudioStore((s) => s.resetAllDiagramOverrides);

  const baseDoc = mergeTemplateAndOverride(templateDef, {});
  const effDoc = mergeTemplateAndOverride(templateDef, patch);

  const fmt = (v) => (v === undefined || v === null ? '—' : String(v));

  const hasAny = isPatchNonEmpty(patch);

  return (
    <div className="inspector-ov">
      <h3 className="inspector-ov__title">Overrides do diagrama</h3>
      <p className="inspector-ov__lead">
        Alterações são guardadas como patch sobre o template — nunca substituem o template base.
      </p>
      {hasAny ? (
        <button
          type="button"
          className="inspector-ov__reset-all"
          onClick={() => resetAllDiagramOverrides(diagramId)}
        >
          Repor todos os overrides
        </button>
      ) : null}

      <section className="inspector-ov__section" aria-label="Canvas">
        <h4 className="inspector-ov__section-title">Canvas</h4>
        <OverrideRow
          diagramId={diagramId}
          section="canvas"
          fieldKey="background"
          label="Fundo (background)"
          inheritedDisplay={fmt(baseDoc.canvas?.background)}
        >
          <input
            type="text"
            className="inspector-ov__input"
            value={effDoc.canvas?.background ?? ''}
            onChange={(e) =>
              setDiagramOverrideField(diagramId, 'canvas', 'background', e.target.value)
            }
            spellCheck={false}
            placeholder={fmt(baseDoc.canvas?.background)}
          />
        </OverrideRow>
      </section>

      <section className="inspector-ov__section" aria-label="Nó">
        <h4 className="inspector-ov__section-title">Nó</h4>
        <OverrideRow
          diagramId={diagramId}
          section="node"
          fieldKey="fill"
          label="Preenchimento (fill)"
          inheritedDisplay={fmt(baseDoc.node?.fill)}
        >
          <input
            type="text"
            className="inspector-ov__input"
            value={effDoc.node?.fill ?? ''}
            onChange={(e) => setDiagramOverrideField(diagramId, 'node', 'fill', e.target.value)}
            spellCheck={false}
            placeholder={fmt(baseDoc.node?.fill)}
          />
        </OverrideRow>
        <OverrideRow
          diagramId={diagramId}
          section="node"
          fieldKey="border"
          label="Contorno (border)"
          inheritedDisplay={fmt(baseDoc.node?.border)}
        >
          <input
            type="text"
            className="inspector-ov__input"
            value={effDoc.node?.border ?? ''}
            onChange={(e) => setDiagramOverrideField(diagramId, 'node', 'border', e.target.value)}
            spellCheck={false}
            placeholder={fmt(baseDoc.node?.border)}
          />
        </OverrideRow>
        <OverrideRow
          diagramId={diagramId}
          section="node"
          fieldKey="paddingX"
          label="Espaçamento X (paddingX)"
          inheritedDisplay={fmt(baseDoc.node?.paddingX)}
        >
          <input
            type="number"
            className="inspector-ov__input inspector-ov__input--num"
            min={0}
            step={1}
            value={effDoc.node?.paddingX ?? ''}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isFinite(n) || n < 0) return;
              setDiagramOverrideField(diagramId, 'node', 'paddingX', n);
            }}
          />
        </OverrideRow>
        <OverrideRow
          diagramId={diagramId}
          section="node"
          fieldKey="paddingY"
          label="Espaçamento Y (paddingY)"
          inheritedDisplay={fmt(baseDoc.node?.paddingY)}
        >
          <input
            type="number"
            className="inspector-ov__input inspector-ov__input--num"
            min={0}
            step={1}
            value={effDoc.node?.paddingY ?? ''}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isFinite(n) || n < 0) return;
              setDiagramOverrideField(diagramId, 'node', 'paddingY', n);
            }}
          />
        </OverrideRow>
      </section>

      <section className="inspector-ov__section" aria-label="Layout">
        <h4 className="inspector-ov__section-title">Layout</h4>
        <OverrideRow
          diagramId={diagramId}
          section="layout"
          fieldKey="nodeGap"
          label="Espaço entre nós (nodeGap)"
          inheritedDisplay={fmt(baseDoc.layout?.nodeGap)}
        >
          <input
            type="number"
            className="inspector-ov__input inspector-ov__input--num"
            min={0}
            step={1}
            value={effDoc.layout?.nodeGap ?? ''}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isFinite(n) || n < 0) return;
              setDiagramOverrideField(diagramId, 'layout', 'nodeGap', n);
            }}
          />
        </OverrideRow>
        <OverrideRow
          diagramId={diagramId}
          section="layout"
          fieldKey="layerGap"
          label="Espaço entre camadas (layerGap)"
          inheritedDisplay={fmt(baseDoc.layout?.layerGap)}
        >
          <input
            type="number"
            className="inspector-ov__input inspector-ov__input--num"
            min={0}
            step={1}
            value={effDoc.layout?.layerGap ?? ''}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isFinite(n) || n < 0) return;
              setDiagramOverrideField(diagramId, 'layout', 'layerGap', n);
            }}
          />
        </OverrideRow>
      </section>

      <section className="inspector-ov__section" aria-label="Tipografia">
        <h4 className="inspector-ov__section-title">Tipografia</h4>
        <OverrideRow
          diagramId={diagramId}
          section="font"
          fieldKey="family"
          label="Família (family)"
          inheritedDisplay={fmt(baseDoc.font?.family)}
        >
          <input
            type="text"
            className="inspector-ov__input"
            value={effDoc.font?.family ?? ''}
            onChange={(e) => setDiagramOverrideField(diagramId, 'font', 'family', e.target.value)}
            spellCheck={false}
            placeholder={fmt(baseDoc.font?.family)}
          />
        </OverrideRow>
        <OverrideRow
          diagramId={diagramId}
          section="font"
          fieldKey="sizeBody"
          label="Corpo (sizeBody)"
          inheritedDisplay={fmt(baseDoc.font?.sizeBody)}
        >
          <input
            type="number"
            className="inspector-ov__input inspector-ov__input--num"
            min={1}
            step={1}
            value={effDoc.font?.sizeBody ?? ''}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isFinite(n) || n <= 0) return;
              setDiagramOverrideField(diagramId, 'font', 'sizeBody', n);
            }}
          />
        </OverrideRow>
        <OverrideRow
          diagramId={diagramId}
          section="font"
          fieldKey="sizeTitle"
          label="Título (sizeTitle)"
          inheritedDisplay={fmt(baseDoc.font?.sizeTitle)}
        >
          <input
            type="number"
            className="inspector-ov__input inspector-ov__input--num"
            min={1}
            step={1}
            value={effDoc.font?.sizeTitle ?? ''}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isFinite(n) || n <= 0) return;
              setDiagramOverrideField(diagramId, 'font', 'sizeTitle', n);
            }}
          />
        </OverrideRow>
      </section>
    </div>
  );
}
