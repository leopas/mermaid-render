import { useStudioStore } from '../store/useStudioStore.js';

export function ImportSummaryBanner() {
  const diagrams = useStudioStore((s) => s.diagrams);
  if (diagrams.length === 0) return null;

  const ok = diagrams.filter((d) => d.status === 'ready').length;
  const err = diagrams.filter((d) => d.status === 'error').length;
  const total = diagrams.length;

  return (
    <div className="import-summary" role="status">
      <strong>{total}</strong> diagrama{total !== 1 ? 's' : ''} —{' '}
      <span className="import-summary__ok">{ok} ok</span>
      {err > 0 ? (
        <>
          , <span className="import-summary__err">{err} com erro</span>
        </>
      ) : null}
    </div>
  );
}
