import { useMemo, useState } from 'react';
import { useStudioStore } from '../store/useStudioStore.js';
import { mergeProjectTemplates } from '../templates/mergeProjectTemplates.js';
import { describeBatchApplyImpact, resolveBatchTargetIds } from '../lib/batchApply.js';

export function DiagramBatchPanel() {
  const diagrams = useStudioStore((s) => s.diagrams);
  const batchSelectedIds = useStudioStore((s) => s.batchSelectedIds);
  const templateVariations = useStudioStore((s) => s.templateVariations);
  const applyTemplateBatch = useStudioStore((s) => s.applyTemplateBatch);
  const addTemplateVariation = useStudioStore((s) => s.addTemplateVariation);
  const toggleBatchSelectAllReady = useStudioStore((s) => s.toggleBatchSelectAllReady);
  const clearBatchDiagramSelection = useStudioStore((s) => s.clearBatchDiagramSelection);

  const templates = useMemo(() => mergeProjectTemplates(templateVariations), [templateVariations]);

  const [batchTemplateId, setBatchTemplateId] = useState('default');
  const [overridePolicy, setOverridePolicy] = useState(/** @type {'keep' | 'clear'} */ ('keep'));
  const [variationBaseId, setVariationBaseId] = useState('default');
  const [variationName, setVariationName] = useState('');
  const [busy, setBusy] = useState(false);

  const selectedTargetIds = useMemo(
    () => resolveBatchTargetIds(diagrams, 'selected', batchSelectedIds),
    [diagrams, batchSelectedIds],
  );
  const allTargetIds = useMemo(() => resolveBatchTargetIds(diagrams, 'all', []), [diagrams]);

  const impactSelected = useMemo(
    () => describeBatchApplyImpact(diagrams, selectedTargetIds, overridePolicy),
    [diagrams, selectedTargetIds, overridePolicy],
  );
  const impactAll = useMemo(
    () => describeBatchApplyImpact(diagrams, allTargetIds, overridePolicy),
    [diagrams, allTargetIds, overridePolicy],
  );

  const runBatch = async (targetMode) => {
    const targetIds = targetMode === 'all' ? allTargetIds : selectedTargetIds;
    const impact = describeBatchApplyImpact(diagrams, targetIds, overridePolicy);
    if (impact.readyCount === 0) {
      window.alert('Nenhum diagrama pronto para aplicar o template (verifique a seleção ou erros).');
      return;
    }
    if (impact.needsClearConfirm) {
      const ok = window.confirm(
        `Repor todos os overrides locais em ${impact.diagramsWithOverrides} diagrama(s) com personalização? Esta ação não pode ser desfeita.`,
      );
      if (!ok) return;
    }
    setBusy(true);
    try {
      await applyTemplateBatch({
        templateCatalogId: batchTemplateId,
        targetMode,
        overridePolicy,
      });
    } finally {
      setBusy(false);
    }
  };

  const createVariation = () => {
    const name = variationName.trim() || 'Variação';
    addTemplateVariation(variationBaseId, name);
    setVariationName('');
  };

  return (
    <div className="diagram-batch-panel">
      <h3 className="diagram-batch-panel__title">Lote e variações</h3>

      <div className="diagram-batch-panel__row diagram-batch-panel__row--tools">
        <button type="button" className="diagram-batch-panel__linkish" onClick={() => toggleBatchSelectAllReady()}>
          Inverter seleção (prontos)
        </button>
        <button type="button" className="diagram-batch-panel__linkish" onClick={() => clearBatchDiagramSelection()}>
          Limpar seleção
        </button>
      </div>

      <label className="diagram-batch-panel__label" htmlFor="batch-template">
        Template a aplicar
      </label>
      <select
        id="batch-template"
        className="diagram-batch-panel__select"
        value={batchTemplateId}
        onChange={(e) => setBatchTemplateId(e.target.value)}
      >
        {templates.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>

      <fieldset className="diagram-batch-panel__fieldset">
        <legend className="diagram-batch-panel__legend">Política de overrides</legend>
        <label className="diagram-batch-panel__radio">
          <input
            type="radio"
            name="ov-pol"
            checked={overridePolicy === 'keep'}
            onChange={() => setOverridePolicy('keep')}
          />
          Manter overrides existentes
        </label>
        <label className="diagram-batch-panel__radio">
          <input
            type="radio"
            name="ov-pol"
            checked={overridePolicy === 'clear'}
            onChange={() => setOverridePolicy('clear')}
          />
          Limpar overrides (repor ao template)
        </label>
      </fieldset>

      <div className="diagram-batch-panel__preview" aria-live="polite">
        <p className="diagram-batch-panel__preview-title">Impacto rápido</p>
        <p className="diagram-batch-panel__preview-line">
          <strong>Seleção:</strong> {impactSelected.readyCount} pronto
          {impactSelected.readyCount !== 1 ? 's' : ''},{' '}
          {impactSelected.diagramsWithOverrides} com overrides
          {impactSelected.skippedNotReady > 0
            ? `, ${impactSelected.skippedNotReady} ignorado${impactSelected.skippedNotReady !== 1 ? 's' : ''} (não prontos)`
            : ''}
          .
        </p>
        <p className="diagram-batch-panel__preview-line">
          <strong>Todos:</strong> {impactAll.readyCount} pronto{impactAll.readyCount !== 1 ? 's' : ''},{' '}
          {impactAll.diagramsWithOverrides} com overrides.
        </p>
        {overridePolicy === 'clear' && impactSelected.diagramsWithOverrides > 0 ? (
          <p className="diagram-batch-panel__preview-warn">
            Ao aplicar à seleção com “limpar”, será pedida confirmação se houver personalização.
          </p>
        ) : null}
      </div>

      <div className="diagram-batch-panel__actions">
        <button
          type="button"
          className="diagram-batch-panel__btn diagram-batch-panel__btn--primary"
          disabled={busy || batchSelectedIds.length === 0}
          onClick={() => void runBatch('selected')}
        >
          Aplicar aos selecionados
        </button>
        <button
          type="button"
          className="diagram-batch-panel__btn"
          disabled={busy || diagrams.filter((d) => d.status === 'ready').length === 0}
          onClick={() => void runBatch('all')}
        >
          Aplicar a todos
        </button>
      </div>

      <div className="diagram-batch-panel__variation" aria-label="Nova variação de template">
        <p className="diagram-batch-panel__variation-title">Variação a partir do template</p>
        <label className="diagram-batch-panel__label" htmlFor="var-base">
          Template base
        </label>
        <select
          id="var-base"
          className="diagram-batch-panel__select"
          value={variationBaseId}
          onChange={(e) => setVariationBaseId(e.target.value)}
        >
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <label className="diagram-batch-panel__label" htmlFor="var-name">
          Nome da variação
        </label>
        <input
          id="var-name"
          type="text"
          className="diagram-batch-panel__input"
          value={variationName}
          onChange={(e) => setVariationName(e.target.value)}
          placeholder="ex.: Cliente ACME"
        />
        <button type="button" className="diagram-batch-panel__btn" onClick={createVariation}>
          Criar variação
        </button>
        <p className="diagram-batch-panel__hint">
          A variação fica disponível nos menus de template (inspector e lote).
        </p>
      </div>
    </div>
  );
}
