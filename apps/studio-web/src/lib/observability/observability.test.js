import { describe, it, expect, beforeEach } from 'vitest';
import { sanitizeForAudit } from './sanitize.js';
import { emitStudioEvent, getRecentAuditEvents, newTraceId, clearAuditLogForTests } from './eventLog.js';

describe('sanitizeForAudit', () => {
  it('substitui source por sourceLength', () => {
    const src = 'graph TD\n' + 'x'.repeat(500);
    const out = sanitizeForAudit({ id: '1', source: src, name: 'a.mmd' });
    expect(out.source).toBeUndefined();
    expect(out.sourceLength).toBe(src.length);
    expect(out.id).toBe('1');
  });

  it('omite effectiveTheme profundo, mantendo chaves', () => {
    const out = sanitizeForAudit({
      effectiveTheme: { baseTheme: { node: { fill: '#fff' } }, name: 'T' },
    });
    expect(out.effectiveTheme).toBeUndefined();
    expect(Array.isArray(out.effectiveThemeKeys)).toBe(true);
  });
});

describe('emitStudioEvent', () => {
  beforeEach(() => {
    clearAuditLogForTests();
  });

  it('regista evento com traceId', () => {
    const traceId = newTraceId();
    emitStudioEvent('import_started', { traceId, projectId: 'p1', fileCount: 3 });
    const ev = getRecentAuditEvents();
    expect(ev.length).toBeGreaterThanOrEqual(1);
    const last = ev[ev.length - 1];
    expect(last.type).toBe('import_started');
    expect(last.traceId).toBe(traceId);
    expect(last.details.fileCount).toBe(3);
  });
});
