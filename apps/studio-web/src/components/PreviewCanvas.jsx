import { useRef, useEffect, useState } from 'react';
import { useStudioStore } from '../store/useStudioStore.js';
import { downloadSinglePng, downloadSingleSvg } from '../lib/exportPipeline.js';
import { ImportDropzone } from './ImportDropzone.jsx';
import { IMPORT_INPUT_ID } from './Toolbar.jsx';
import { renderDiagramAny } from '../lib/renderDiagramAny.js';

export function PreviewCanvas() {
  const diagrams = useStudioStore((s) => s.diagrams);
  const selectedId = useStudioStore((s) => s.selectedDiagramId);
  const ui = useStudioStore((s) => s.ui);
  const exportSuffix = useStudioStore((s) => s.ui.exportSuffix ?? '');

  const viewportRef = useRef(null);
  const [viewportSize, setViewportSize] = useState({ w: 0, h: 0 });
  const [pngBusy, setPngBusy] = useState(false);

  const d = diagrams.find((x) => x.id === selectedId);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setViewportSize({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    setViewportSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const [preview, setPreview] = useState({
    svg: '',
    layout: null,
    parseError: null,
  });

  useEffect(() => {
    let canceled = false;
    void (async () => {
      if (!d || d.status !== 'ready') {
        if (!canceled) setPreview({ svg: '', layout: null, parseError: null });
        return;
      }
      try {
        const r = await renderDiagramAny({
          source: d.source,
          engine: d.engine,
          effectiveTheme: d.effectiveTheme,
        });
        if (!canceled) {
          setPreview({ svg: r.svg, layout: r.layout, parseError: null });
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (!canceled) {
          setPreview({ svg: '', layout: null, parseError: msg });
        }
      }
    })();
    return () => {
      canceled = true;
    };
  }, [d?.id, d?.source, d?.status, d?.engine, d?.effectiveTheme]); // eslint-disable-line react-hooks/exhaustive-deps

  const { svg, layout, parseError } = preview;

  const fitScale =
    layout && viewportSize.w > 0 && viewportSize.h > 0
      ? Math.min(viewportSize.w / layout.canvasW, viewportSize.h / layout.canvasH) * 0.94
      : 1;

  const userZoom = Math.max(0.25, Math.min(3, ui.zoom / 100));
  const scale = ui.fitMode ? fitScale * userZoom : userZoom;

  const gridClass = ui.showGrid ? ' preview-canvas__viewport--grid' : '';

  if (!d) {
    return (
      <section className="preview-canvas" aria-label="Preview">
        <div className={`preview-canvas__viewport${gridClass}`} ref={viewportRef}>
          <div className="preview-canvas__empty">
            <p className="preview-canvas__placeholder">Selecione um diagrama na lista.</p>
            {diagrams.length === 0 ? <ImportDropzone inputId={IMPORT_INPUT_ID} /> : null}
          </div>
        </div>
      </section>
    );
  }

  if (d.status === 'error') {
    return (
      <section className="preview-canvas" aria-label="Preview">
        <div className={`preview-canvas__viewport preview-canvas__viewport--diagnostic${gridClass}`} ref={viewportRef}>
          <div className="preview-canvas__diagnostic">
            <h2 className="preview-canvas__title">{d.name}</h2>
            <p className="preview-canvas__error-label">Diagnóstico</p>
            <p className="preview-canvas__error-msg">{d.errorMessage ?? 'Erro desconhecido'}</p>
            <pre className="preview-canvas__source">{d.source}</pre>
          </div>
        </div>
      </section>
    );
  }

  if (parseError) {
    return (
      <section className="preview-canvas" aria-label="Preview">
        <div className={`preview-canvas__viewport preview-canvas__viewport--diagnostic${gridClass}`} ref={viewportRef}>
          <div className="preview-canvas__diagnostic">
            <h2 className="preview-canvas__title">{d.name}</h2>
            <p className="preview-canvas__error-label">Falha ao gerar SVG</p>
            <p className="preview-canvas__error-msg">{parseError}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="preview-canvas" aria-label="Preview">
      <div className="preview-canvas__quick-export" role="group" aria-label="Exportação rápida do preview">
        <button
          type="button"
          className="preview-canvas__quick-btn"
          onClick={() => {
            if (!d) return;
            void downloadSingleSvg(d, exportSuffix);
          }}
        >
          Descarregar SVG
        </button>
        <button
          type="button"
          className="preview-canvas__quick-btn"
          disabled={pngBusy}
          onClick={() => {
            if (!d || pngBusy) return;
            setPngBusy(true);
            void downloadSinglePng(d, exportSuffix, 2).finally(() => setPngBusy(false));
          }}
        >
          {pngBusy ? 'PNG…' : 'Descarregar PNG'}
        </button>
      </div>
      <div className={`preview-canvas__viewport${gridClass}`} ref={viewportRef}>
        <div
          className="preview-canvas__scaled"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            width: layout ? `${layout.canvasW}px` : 'auto',
            height: layout ? `${layout.canvasH}px` : 'auto',
          }}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
    </section>
  );
}
