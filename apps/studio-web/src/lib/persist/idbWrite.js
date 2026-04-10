import { openMermaidStudioDb } from './db.js';
import { buildPersistRecord } from './serialize.js';

/**
 * @param {IDBDatabase} db
 * @param {import('./serialize.js').PersistedProjectRecord} record
 */
export function idbSaveProjectBundle(db, record) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['projects', 'templates', 'recentProjects', 'kv'], 'readwrite');
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
    tx.oncomplete = () => resolve();

    tx.objectStore('projects').put({
      id: record.id,
      savedAt: record.savedAt,
      project: record.project,
      diagrams: record.diagrams,
      templates: record.templates,
      meta: record.meta,
    });

    const tplStore = tx.objectStore('templates');
    for (const t of record.templates) {
      tplStore.put({
        id: t.id,
        name: t.name,
        definition: t.definition,
        updatedAt: record.savedAt,
      });
    }

    tx.objectStore('recentProjects').put({
      projectId: record.id,
      projectName: record.project.projectName,
      savedAt: record.savedAt,
    });

    tx.objectStore('kv').put({ key: 'lastProjectId', value: record.id });
  });
}

/**
 * @param {string} key
 */
export async function idbGetKv(key) {
  const db = await openMermaidStudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readonly');
    const req = tx.objectStore('kv').get(key);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result ?? null);
  });
}

/**
 * @param {string} projectId
 */
export async function idbGetProject(projectId) {
  const db = await openMermaidStudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('projects', 'readonly');
    const req = tx.objectStore('projects').get(projectId);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result ?? null);
  });
}

export async function idbListRecentProjects() {
  const db = await openMermaidStudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('recentProjects', 'readonly');
    const req = tx.objectStore('recentProjects').getAll();
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const arr = /** @type {{ projectId: string, projectName: string, savedAt: string }[]} */ (
        req.result ?? []
      );
      arr.sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime());
      resolve(arr.slice(0, 20));
    };
  });
}

/**
 * @param {string} key
 * @param {string} value
 */
export async function idbPutKv(key, value) {
  const db = await openMermaidStudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readwrite');
    tx.onerror = () => reject(tx.error ?? new Error('kv tx'));
    tx.oncomplete = () => resolve();
    tx.objectStore('kv').put({ key, value });
  });
}

/**
 * @param {object} state
 */
export async function persistStoreState(state) {
  const db = await openMermaidStudioDb();
  const record = buildPersistRecord(state);
  await idbSaveProjectBundle(db, record);
}
