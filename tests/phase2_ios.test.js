import { describe, it, expect } from 'vitest';
import { playFeedback, triggerHaptic } from '../src/js/feedback.js';
import {
  idbGet,
  idbSet,
  idbDelete,
  requestPersistentStorage,
  pushProgressToGist,
  pullProgressFromGist
} from '../src/js/storage_db.js';
import { createDefaultState, detectSystemTheme } from '../src/js/store.js';

describe('Phase 2 (v8.0) iOS PWA, Feedback & Persistent Storage', () => {
  it('handles audio/haptic feedback gracefully in non-browser environments', () => {
    expect(triggerHaptic('light')).toBe(false);
    expect(playFeedback('success', false)).toBe(false);
    expect(playFeedback('tap', true)).toBe(false);
  });

  it('degrades gracefully when IndexedDB or storage.persist is unavailable', async () => {
    expect(await idbSet('k', { a: 1 })).toBe(false);
    expect(await idbGet('k')).toBeNull();
    expect(await idbDelete('k')).toBe(false);
    expect(await requestPersistentStorage()).toBe(false);
  });

  it('validates GitHub Gist sync inputs before network requests', async () => {
    const pushErr = await pushProgressToGist('', '', '{}');
    expect(pushErr.ok).toBe(false);
    expect(pushErr.error).toContain('Token');

    const pullErr = await pullProgressFromGist('', '');
    expect(pullErr.ok).toBe(false);
    expect(pullErr.error).toContain('Gist ID');
  });

  it('defaults soundEnabled to true and detects theme safely', () => {
    const st = createDefaultState();
    expect(st.soundEnabled).toBe(true);
    expect(['dark', 'light']).toContain(detectSystemTheme());
  });
});
