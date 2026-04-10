import { useEffect, useState } from 'react';
import { DiagramList } from './components/DiagramList.jsx';
import { ImportSummaryBanner } from './components/ImportSummaryBanner.jsx';
import { BatchApplyBanner } from './components/BatchApplyBanner.jsx';
import { Toolbar, IMPORT_INPUT_ID } from './components/Toolbar.jsx';
import { PreviewCanvas } from './components/PreviewCanvas.jsx';
import { Inspector } from './components/Inspector.jsx';
import { useStudioStore } from './store/useStudioStore.js';
import { bootstrapPersistedSession } from './lib/persist/bootstrap.js';
import { attachPersistSubscription } from './lib/persist/subscribe.js';
import { hydrateAuditLogFromStorage, setStudioAuditContextProvider } from './lib/observability/index.js';

export default function App() {
  const importFromFileList = useStudioStore((s) => s.importFromFileList);
  const previewFullscreen = useStudioStore((s) => s.ui.previewFullscreen);
  const [persistReady, setPersistReady] = useState(false);

  useEffect(() => {
    let unsub = () => {};
    void (async () => {
      await bootstrapPersistedSession();
      await hydrateAuditLogFromStorage();
      setStudioAuditContextProvider(() => ({ projectId: useStudioStore.getState().projectId }));
      unsub = attachPersistSubscription();
      setPersistReady(true);
    })();
    return () => unsub();
  }, []);

  if (!persistReady) {
    return (
      <div className="app-boot" role="status">
        <p className="app-boot__msg">A carregar armazenamento local…</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <input
        id={IMPORT_INPUT_ID}
        type="file"
        accept=".mmd,text/plain"
        multiple
        className="sr-only"
        aria-hidden
        onChange={(e) => {
          if (e.target.files?.length) void importFromFileList(e.target.files);
          e.target.value = '';
        }}
      />

      <Toolbar />
      <ImportSummaryBanner />
      <BatchApplyBanner />

      <div className={`workspace${previewFullscreen ? ' workspace--preview-full' : ''}`}>
        <DiagramList />
        <PreviewCanvas />
        <Inspector />
      </div>
    </div>
  );
}
