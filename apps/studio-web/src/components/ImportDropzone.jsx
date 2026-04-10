import { useCallback } from 'react';
import { useStudioStore } from '../store/useStudioStore.js';

/**
 * @param {{ inputId?: string }} props
 * Se `inputId` for passado, o `<input type="file">` deve existir noutro sítio (ex.: App).
 */
// eslint-disable-next-line react/prop-types -- props documentados em JSDoc
export function ImportDropzone({ inputId } = {}) {
  const importFromFileList = useStudioStore((s) => s.importFromFileList);
  const isImporting = useStudioStore((s) => s.isImporting);

  const onFiles = useCallback(
    (/** @type {FileList | null} */ list) => {
      if (list?.length) void importFromFileList(list);
    },
    [importFromFileList],
  );

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      onFiles(e.dataTransfer.files);
    },
    [onFiles],
  );

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const inputProps = inputId
    ? {}
    : {
        id: 'import-mmd-input',
        className: 'import-dropzone__input',
      };

  return (
    <div
      className="import-dropzone"
      onDrop={onDrop}
      onDragOver={onDragOver}
      role="presentation"
    >
      {!inputId ? (
        <input
          type="file"
          accept=".mmd,text/plain"
          multiple
          {...inputProps}
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = '';
          }}
        />
      ) : null}
      <label
        htmlFor={inputId ?? 'import-mmd-input'}
        className="import-dropzone__label"
      >
        <span className="import-dropzone__title">Importar diagramas .mmd</span>
        <span className="import-dropzone__hint">
          Arraste ficheiros para aqui ou clique para escolher vários
        </span>
        {isImporting ? <span className="import-dropzone__loading">A importar…</span> : null}
      </label>
    </div>
  );
}
