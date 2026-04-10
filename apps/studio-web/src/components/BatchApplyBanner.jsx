import { useStudioStore } from '../store/useStudioStore.js';

export function BatchApplyBanner() {
  const summary = useStudioStore((s) => s.lastBatchApplySummary);
  const dismiss = useStudioStore((s) => s.dismissBatchApplySummary);

  if (!summary) return null;

  const policyLabel = summary.overridePolicy === 'keep' ? 'Manter overrides' : 'Limpar overrides';
  const targetLabel = summary.targetMode === 'all' ? 'todos os diagramas' : 'seleção';

  return (
    <div className="batch-apply-banner" role="status">
      <div className="batch-apply-banner__body">
        <strong>Template em lote:</strong> {summary.templateName} → {targetLabel} ({policyLabel}).
        <ul className="batch-apply-banner__list">
          <li>
            <strong>{summary.affected}</strong>{' '}
            {summary.affected === 1 ? 'diagrama atualizado' : 'diagramas atualizados'}
          </li>
          {summary.overridePolicy === 'keep' && summary.preservedOverrides > 0 ? (
            <li>
              Overrides <strong>preservados</strong> em {summary.preservedOverrides} diagrama
              {summary.preservedOverrides !== 1 ? 's' : ''}
            </li>
          ) : null}
          {summary.overridePolicy === 'clear' && summary.overridesRemoved > 0 ? (
            <li>
              Overrides <strong>repostos</strong> em {summary.overridesRemoved} diagrama
              {summary.overridesRemoved !== 1 ? 's' : ''}
            </li>
          ) : null}
          {summary.skippedNotReady > 0 ? (
            <li className="batch-apply-banner__warn">
              <strong>{summary.skippedNotReady}</strong> ignorado
              {summary.skippedNotReady !== 1 ? 's' : ''} (não prontos / com erro)
            </li>
          ) : null}
        </ul>
      </div>
      <button type="button" className="batch-apply-banner__dismiss" onClick={() => dismiss()}>
        Fechar
      </button>
    </div>
  );
}
