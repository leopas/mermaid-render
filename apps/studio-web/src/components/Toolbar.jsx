import { useState } from 'react';
import { useStudioStore } from '../store/useStudioStore.js';
import { downloadSinglePng, downloadSingleSvg } from '../lib/exportPipeline.js';

const IMPORT_INPUT_ID = 'studio-import-mmd';

export function Toolbar() {
  const diagrams = useStudioStore((s) => s.diagrams);
  const selectedId = useStudioStore((s) => s.selectedDiagramId);
  const ui = useStudioStore((s) => s.ui);
  const setUi = useStudioStore((s) => s.setUi);
  const isImporting = useStudioStore((s) => s.isImporting);
  const exportSuffix = useStudioStore((s) => s.ui.exportSuffix ?? '');
  const projectName = useStudioStore((s) => s.projectName);
  const setProjectName = useStudioStore((s) => s.setProjectName);
  const recentProjects = useStudioStore((s) => s.recentProjects);
  const saveProjectNow = useStudioStore((s) => s.saveProjectNow);
  const loadStoredProject = useStudioStore((s) => s.loadStoredProject);

  const selected = diagrams.find((d) => d.id === selectedId);
  const [pngBusy, setPngBusy] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);
  const [recentMenu, setRecentMenu] = useState('');

  const exportSvg = () => {
    if (!selected || selected.status !== 'ready') return;
    void downloadSingleSvg(selected, exportSuffix).catch(() => {
      /* ignorar */
    });
  };

  const exportPng = async () => {
    if (!selected || selected.status !== 'ready' || pngBusy) return;
    setPngBusy(true);
    try {
      await downloadSinglePng(selected, exportSuffix, 2);
    } catch {
      /* ignorar */
    } finally {
      setPngBusy(false);
    }
  };

  const onSave = async () => {
    if (saveBusy) return;
    setSaveBusy(true);
    try {
      await saveProjectNow();
    } finally {
      setSaveBusy(false);
    }
  };

  return (
    <header className="toolbar" role="banner">
      <div className="toolbar__brand">
        <span className="toolbar__logo">Mermaid Studio</span>
        <span className="toolbar__badge">Industrial</span>
      </div>

      <div className="toolbar__project">
        <label className="sr-only" htmlFor="toolbar-project-name">
          Nome do projeto
        </label>
        <input
          id="toolbar-project-name"
          type="text"
          className="toolbar__project-name"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          spellCheck={false}
          placeholder="Nome do projeto"
          title="Nome usado na lista de recentes e no ZIP de exportação"
        />
      </div>

      <div className="toolbar__actions">
        <button
          type="button"
          className="toolbar__btn toolbar__btn--primary"
          onClick={() => document.getElementById(IMPORT_INPUT_ID)?.click()}
          disabled={isImporting}
        >
          Importar
        </button>
        <button
          type="button"
          className="toolbar__btn"
          onClick={() => void onSave()}
          disabled={saveBusy}
          title="Gravar projeto, diagramas e templates custom no IndexedDB (também autosave)"
        >
          {saveBusy ? 'A gravar…' : 'Salvar'}
        </button>
        <label className="sr-only" htmlFor="toolbar-recent">
          Projetos recentes
        </label>
        <select
          id="toolbar-recent"
          className="toolbar__recent"
          value={recentMenu}
          onChange={(e) => {
            const v = e.target.value;
            setRecentMenu('');
            if (v) void loadStoredProject(v);
          }}
          title="Abrir projeto gravado localmente"
        >
          <option value="">Recentes…</option>
          {recentProjects.map((r) => (
            <option key={r.projectId} value={r.projectId}>
              {r.projectName}
            </option>
          ))}
        </select>
        <span className="toolbar__sep" aria-hidden />
        <button
          type="button"
          className="toolbar__btn"
          onClick={exportSvg}
          disabled={!selected || selected.status !== 'ready'}
          title="Exportar SVG do diagrama selecionado (usa sufixo da área Exportar)"
        >
          Exportar SVG
        </button>
        <button
          type="button"
          className="toolbar__btn"
          onClick={() => void exportPng()}
          disabled={!selected || selected.status !== 'ready' || pngBusy}
          title="Exportar PNG (mesmo SVG rasterizado; alinhado ao renderer-node/Sharp)"
        >
          {pngBusy ? 'PNG…' : 'Exportar PNG'}
        </button>
      </div>

      <div className="toolbar__zoom" role="group" aria-label="Zoom do preview">
        <label className="toolbar__zoom-label">
          <input
            type="checkbox"
            checked={ui.fitMode}
            onChange={(e) => setUi({ fitMode: e.target.checked })}
          />
          Ajustar à vista
        </label>
        <label className="toolbar__zoom-label">
          <input
            type="checkbox"
            checked={Boolean(ui.previewFullscreen)}
            onChange={(e) => setUi({ previewFullscreen: e.target.checked })}
          />
          Preview em tela cheia
        </label>
        <label className="toolbar__zoom-slider">
          Zoom
          <input
            type="range"
            min={25}
            max={300}
            step={1}
            value={ui.zoom}
            onChange={(e) => setUi({ zoom: Number(e.target.value) })}
          />
          <span className="toolbar__zoom-value">{ui.zoom}%</span>
        </label>
      </div>
    </header>
  );
}

export { IMPORT_INPUT_ID };
