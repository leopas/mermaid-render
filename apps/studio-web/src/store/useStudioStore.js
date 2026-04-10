import { create } from 'zustand';
import {
  buildRenderSnapshot,
  parseOverridePatch,
  cloneTemplateDefinition,
} from '@mermaid-studio/template-engine';
import { TEMPLATE_CATALOG } from '../templates/presets.js';
import { importMmdFiles, validateMmdSource } from '../lib/batchImport.js';
import { deletePathFromPatch, setPathInPatch, isPatchNonEmpty } from '../lib/overridePatch.js';
import { resolveBatchTargetIds } from '../lib/batchApply.js';
import { idbListRecentProjects } from '../lib/persist/idbWrite.js';
import { resolveTemplateDefFromState, resolveTemplateLabelFromState } from './templateResolve.js';
import { emitStudioEvent, newTraceId } from '../lib/observability/index.js';

/**
 * @param {string} templateId
 */
function snapshotForTemplateId(templateId) {
  const tpl = TEMPLATE_CATALOG.find((t) => t.id === templateId) ?? TEMPLATE_CATALOG[0];
  return buildRenderSnapshot({ template: tpl.definition, overridePatch: {} });
}

export const useStudioStore = create((set, get) => ({
  projectId: crypto.randomUUID(),
  projectName: 'Novo projeto',
  diagrams: [],
  selectedDiagramId: null,
  /** Variações de template criadas na sessão (id estável, definição clonada). */
  templateVariations: [],
  /** Multi-seleção para operações em lote. */
  batchSelectedIds: [],
  /** Últimos projetos gravados (IndexedDB). */
  recentProjects: /** @type {{ projectId: string, projectName: string, savedAt: string }[]} */ ([]),
  isImporting: false,

  lastBatchApplySummary: /** @type {null | {
    templateId: string,
    templateName: string,
    targetMode: 'selected' | 'all',
    overridePolicy: 'keep' | 'clear',
    affected: number,
    preservedOverrides: number,
    overridesRemoved: number,
    skippedNotReady: number,
    diagramsWithOverridesTouched: number,
  }} */ (null),

  ui: {
    zoom: 100,
    fitMode: true,
    showGrid: false,
    previewFullscreen: false,
    /** Sufixo opcional nos nomes exportados (ex.: preset, sprint). */
    exportSuffix: '',
  },

  setUi: (
    /** @type {Partial<{ zoom: number, fitMode: boolean, showGrid: boolean, previewFullscreen: boolean, exportSuffix: string }>} */ patch
  ) =>
    set((s) => ({ ui: { ...s.ui, ...patch } })),

  selectDiagram: (id) => set({ selectedDiagramId: id }),

  setProjectName: (projectName) => set({ projectName }),

  saveProjectNow: async () => {
    const { flushPersistNow } = await import('../lib/persist/subscribe.js');
    await flushPersistNow();
  },

  /** @param {string} projectId */
  loadStoredProject: async (projectId) => {
    const { loadProjectIntoStore } = await import('../lib/persist/loadProject.js');
    const ok = await loadProjectIntoStore(projectId);
    if (!ok) window.alert('Projeto não encontrado no armazenamento local.');
  },

  refreshRecentProjects: async () => {
    const list = await idbListRecentProjects();
    set({ recentProjects: list });
  },

  dismissBatchApplySummary: () => set({ lastBatchApplySummary: null }),

  /** @param {string} id */
  toggleBatchDiagramSelection: (id) =>
    set((s) => {
      const next = new Set(s.batchSelectedIds);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { batchSelectedIds: [...next] };
    }),

  setBatchSelectAllReady: () =>
    set((s) => ({
      batchSelectedIds: s.diagrams.filter((d) => d.status === 'ready').map((d) => d.id),
    })),

  clearBatchDiagramSelection: () => set({ batchSelectedIds: [] }),

  toggleBatchSelectAllReady: () =>
    set((s) => {
      const readyIds = s.diagrams.filter((d) => d.status === 'ready').map((d) => d.id);
      const allSelected =
        readyIds.length > 0 && readyIds.every((id) => s.batchSelectedIds.includes(id));
      if (allSelected) return { batchSelectedIds: [] };
      return { batchSelectedIds: [...readyIds] };
    }),

  /**
   * @param {string} baseTemplateId
   * @param {string} displayName
   */
  addTemplateVariation: (baseTemplateId, displayName) => {
    set((state) => {
      const baseDef = resolveTemplateDefFromState(state, baseTemplateId);
      const def = cloneTemplateDefinition(baseDef);
      const trimmed = (displayName || '').trim() || 'Variação';
      def.name = trimmed;
      const id = `var-${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
      return {
        templateVariations: [...state.templateVariations, { id, name: trimmed, definition: def }],
      };
    });
  },

  importFromFileList: async (/** @type {FileList | File[]} */ fileList) => {
    const files = Array.from(fileList ?? []);
    if (files.length === 0) return;

    const traceId = newTraceId();
    const projectId = get().projectId;
    emitStudioEvent('import_started', { traceId, projectId, fileCount: files.length });

    set({ isImporting: true });
    try {
      const snap = snapshotForTemplateId('default');
      const batch = await importMmdFiles(
        files,
        get().diagrams.map((d) => d.name),
        snap,
      );

      for (const d of batch) {
        if (d.status === 'error') {
          emitStudioEvent('diagram_parse_failed', {
            traceId,
            projectId,
            diagramId: d.id,
            name: d.name,
            message: d.errorMessage,
          });
        }
      }

      set((state) => {
        const nextDiagrams = [...state.diagrams, ...batch];
        const keepSelection =
          state.selectedDiagramId &&
          nextDiagrams.some((d) => d.id === state.selectedDiagramId);
        const selected =
          keepSelection
            ? state.selectedDiagramId
            : batch.find((d) => d.status === 'ready')?.id ?? batch[0]?.id ?? null;

        return {
          diagrams: nextDiagrams,
          projectName:
            state.diagrams.length === 0 && batch.length > 0 ? 'Projeto importado' : state.projectName,
          selectedDiagramId: selected,
        };
      });

      const readyN = batch.filter((d) => d.status === 'ready').length;
      const errN = batch.filter((d) => d.status === 'error').length;
      emitStudioEvent('import_finished', {
        traceId,
        projectId,
        received: batch.length,
        ready: readyN,
        error: errN,
      });
    } finally {
      set({ isImporting: false });
    }
  },

  /**
   * @param {string} diagramId
   * @param {string} templateCatalogId
   */
  applyTemplateToDiagram: (diagramId, templateCatalogId) => {
    const pid = get().projectId;
    set((state) => ({
      diagrams: state.diagrams.map((d) => {
        if (d.id !== diagramId || d.status !== 'ready') return d;
        const patch = d.overridePatch && typeof d.overridePatch === 'object' ? d.overridePatch : {};
        const tplDef = resolveTemplateDefFromState(state, templateCatalogId);
        const snap = buildRenderSnapshot({
          template: tplDef,
          overridePatch: patch,
        });
        queueMicrotask(() =>
          emitStudioEvent('template_applied', {
            projectId: pid,
            scope: 'single',
            diagramId,
            templateId: templateCatalogId,
          }),
        );
        return {
          ...d,
          templateId: templateCatalogId,
          overridePatch: patch,
          effectiveTheme: structuredClone(snap.effectiveTheme),
          templateVersion: snap.effectiveTheme.templateVersion,
        };
      }),
    }));
  },

  /**
   * @param {{ templateCatalogId: string, targetMode: 'selected' | 'all', overridePolicy: 'keep' | 'clear' }} opts
   */
  applyTemplateBatch: async ({ templateCatalogId, targetMode, overridePolicy }) => {
    const state = get();
    const targetIds = resolveBatchTargetIds(state.diagrams, targetMode, state.batchSelectedIds);
    const templateName = resolveTemplateLabelFromState(state, templateCatalogId);

    /** @type {{ id: string, patch: Record<string, unknown> }[]} */
    const readyUpdates = [];
    let skippedNotReady = 0;
    let preservedOverrides = 0;
    let overridesRemoved = 0;

    for (const id of targetIds) {
      const d = state.diagrams.find((x) => x.id === id);
      if (!d || d.status !== 'ready') {
        skippedNotReady += 1;
        continue;
      }
      const had = isPatchNonEmpty(d.overridePatch ?? {});
      const patch =
        overridePolicy === 'clear'
          ? {}
          : d.overridePatch && typeof d.overridePatch === 'object'
            ? d.overridePatch
            : {};
      if (overridePolicy === 'keep' && had) preservedOverrides += 1;
      if (overridePolicy === 'clear' && had) overridesRemoved += 1;
      readyUpdates.push({ id, patch });
    }

    const CHUNK = 28;
    for (let i = 0; i < readyUpdates.length; i += CHUNK) {
      const slice = readyUpdates.slice(i, i + CHUNK);
      set((s) => {
        const tplDef = resolveTemplateDefFromState(s, templateCatalogId);
        const byId = Object.fromEntries(slice.map((u) => [u.id, u]));
        return {
          diagrams: s.diagrams.map((d) => {
            const u = byId[d.id];
            if (!u || d.status !== 'ready') return d;
            const snap = buildRenderSnapshot({
              template: tplDef,
              overridePatch: u.patch,
            });
            return {
              ...d,
              templateId: templateCatalogId,
              overridePatch: structuredClone(u.patch),
              effectiveTheme: structuredClone(snap.effectiveTheme),
              templateVersion: snap.effectiveTheme.templateVersion,
            };
          }),
        };
      });
      await new Promise((r) => {
        requestAnimationFrame(() => r());
      });
    }

    const batchTraceId = newTraceId();
    set({
      lastBatchApplySummary: {
        templateId: templateCatalogId,
        templateName,
        targetMode,
        overridePolicy,
        affected: readyUpdates.length,
        preservedOverrides: overridePolicy === 'keep' ? preservedOverrides : 0,
        overridesRemoved: overridePolicy === 'clear' ? overridesRemoved : 0,
        skippedNotReady,
        diagramsWithOverridesTouched:
          overridePolicy === 'keep' ? preservedOverrides : overridesRemoved,
      },
    });
    emitStudioEvent('template_applied', {
      traceId: batchTraceId,
      projectId: get().projectId,
      scope: 'batch',
      templateId: templateCatalogId,
      templateName,
      targetMode,
      overridePolicy,
      affected: readyUpdates.length,
      skippedNotReady,
      preservedOverrides: overridePolicy === 'keep' ? preservedOverrides : 0,
      overridesRemoved: overridePolicy === 'clear' ? overridesRemoved : 0,
    });
  },

  /**
   * @param {string} diagramId
   * @param {string} source
   */
  setDiagramSource: (diagramId, source) => {
    const diagnostics = [];
    const v = validateMmdSource(source, diagnostics);
    set((state) => ({
      diagrams: state.diagrams.map((d) => {
        if (d.id !== diagramId) return d;
        if (!v.ok) {
          return {
            ...d,
            source,
            status: 'error',
            errorMessage: v.message,
          };
        }
        const tplId = typeof d.templateId === 'string' ? d.templateId : 'default';
        const patch = d.overridePatch && typeof d.overridePatch === 'object' ? d.overridePatch : {};
        const tplDef = resolveTemplateDefFromState(state, tplId);
        const snap = buildRenderSnapshot({
          template: tplDef,
          overridePatch: patch,
        });
        return {
          ...d,
          source,
          status: 'ready',
          errorMessage: undefined,
          overridePatch: patch,
          effectiveTheme: structuredClone(snap.effectiveTheme),
          templateVersion: snap.effectiveTheme.templateVersion,
        };
      }),
    }));
  },

  /**
   * @param {string} diagramId
   * @param {string} section
   * @param {string} key
   * @param {unknown} value
   */
  setDiagramOverrideField: (diagramId, section, key, value) => {
    set((state) => ({
      diagrams: state.diagrams.map((d) => {
        if (d.id !== diagramId || d.status !== 'ready') return d;
        const nextPatch = setPathInPatch(d.overridePatch ?? {}, section, key, value);
        try {
          parseOverridePatch(nextPatch);
          const tid = typeof d.templateId === 'string' ? d.templateId : 'default';
          const tplDef = resolveTemplateDefFromState(state, tid);
          const snap = buildRenderSnapshot({
            template: tplDef,
            overridePatch: nextPatch,
          });
          const projId = state.projectId;
          queueMicrotask(() =>
            emitStudioEvent('override_changed', {
              projectId: projId,
              action: 'set',
              diagramId,
              section,
              key,
              valueKind: typeof value,
            }),
          );
          return {
            ...d,
            overridePatch: nextPatch,
            effectiveTheme: structuredClone(snap.effectiveTheme),
            templateVersion: snap.effectiveTheme.templateVersion,
          };
        } catch {
          return d;
        }
      }),
    }));
  },

  /**
   * @param {string} diagramId
   * @param {string} section
   * @param {string} key
   */
  resetDiagramOverrideField: (diagramId, section, key) => {
    set((state) => ({
      diagrams: state.diagrams.map((d) => {
        if (d.id !== diagramId || d.status !== 'ready') return d;
        const nextPatch = deletePathFromPatch(d.overridePatch ?? {}, section, key);
        const tid = typeof d.templateId === 'string' ? d.templateId : 'default';
        const tplDef = resolveTemplateDefFromState(state, tid);
        const snap = buildRenderSnapshot({
          template: tplDef,
          overridePatch: nextPatch,
        });
        const projId = state.projectId;
        queueMicrotask(() =>
          emitStudioEvent('override_changed', {
            projectId: projId,
            action: 'reset_field',
            diagramId,
            section,
            key,
          }),
        );
        return {
          ...d,
          overridePatch: nextPatch,
          effectiveTheme: structuredClone(snap.effectiveTheme),
          templateVersion: snap.effectiveTheme.templateVersion,
        };
      }),
    }));
  },

  /** @param {string} diagramId */
  resetAllDiagramOverrides: (diagramId) => {
    set((state) => ({
      diagrams: state.diagrams.map((d) => {
        if (d.id !== diagramId || d.status !== 'ready') return d;
        const tid = typeof d.templateId === 'string' ? d.templateId : 'default';
        const tplDef = resolveTemplateDefFromState(state, tid);
        const snap = buildRenderSnapshot({
          template: tplDef,
          overridePatch: {},
        });
        const projId = state.projectId;
        queueMicrotask(() =>
          emitStudioEvent('override_changed', {
            projectId: projId,
            action: 'reset_all',
            diagramId,
          }),
        );
        return {
          ...d,
          overridePatch: {},
          effectiveTheme: structuredClone(snap.effectiveTheme),
          templateVersion: snap.effectiveTheme.templateVersion,
        };
      }),
    }));
  },
}));
