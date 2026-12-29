import { describe, it, expect } from 'vitest';
import {
  createDefaultState,
  escapeHtml,
  exportProgressJson,
  importProgressJson
} from '../src/js/store.js';

describe('store utilities', () => {
  it('escapes HTML special characters safely', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  });

  it('creates valid default state and round-trips JSON export/import', () => {
    const def = createDefaultState();
    expect(def.activeView).toBe('curriculum');
    expect(def.theme).toBe('dark');

    const json = exportProgressJson();
    const parsed = JSON.parse(json);
    expect(parsed.schemaVersion).toBeGreaterThanOrEqual(7);
    expect(parsed.activeTrackId).toBeDefined();
    expect(parsed.srsCards).toBeDefined();

    expect(importProgressJson(json).ok).toBe(true);
    expect(importProgressJson('not valid json').ok).toBe(false);
  });
});
