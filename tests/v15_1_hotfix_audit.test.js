import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  appState,
  createDefaultState,
  exportProgressJson,
  importProgressJson,
  computeGlobalStats,
  recordQuestionOutcome,
  progressMeta
} from '../src/js/store.js';
import { generatePortfolioHtml } from '../src/js/engine/portfolio_export.js';

const root = resolve(process.cwd());

describe('v15.1 Hotfix Audit: Persistence, Portfolio A4 Real Stats, Real FSRS & UI Sync', () => {
  it('persists and restores solvedPostMortems, capstoneFlowSteps, dailyRoutineDone, soundEnabled, and edaMode in JSON backup', () => {
    Object.assign(appState, createDefaultState());
    appState.solvedPostMortems = { 'pm-1': true, 'pm-2': true };
    appState.capstoneFlowSteps = { 'cap-step-1': true, 'cap-step-2': true };
    appState.dailyRoutineDone = { '2026-12-29': { stage: true, flashcards: true } };
    appState.soundEnabled = false;
    appState.edaMode = 'kicad';

    const exported = exportProgressJson();
    const parsed = JSON.parse(exported);
    expect(parsed.solvedPostMortems).toEqual({ 'pm-1': true, 'pm-2': true });
    expect(parsed.capstoneFlowSteps).toEqual({ 'cap-step-1': true, 'cap-step-2': true });
    expect(parsed.dailyRoutineDone).toEqual({ '2026-12-29': { stage: true, flashcards: true } });
    expect(parsed.soundEnabled).toBe(false);
    expect(parsed.edaMode).toBe('kicad');

    // Reset and re-import to verify round-trip
    Object.assign(appState, createDefaultState());
    const res = importProgressJson(exported);
    expect(res.ok).toBe(true);
    expect(appState.solvedPostMortems['pm-1']).toBe(true);
    expect(appState.capstoneFlowSteps['cap-step-2']).toBe(true);
    expect(appState.dailyRoutineDone['2026-12-29'].flashcards).toBe(true);
    expect(appState.soundEnabled).toBe(false);
    expect(appState.edaMode).toBe('kicad');
  });

  it('passes real computeGlobalStats() into generatePortfolioHtml() with zero undefined or NaN strings', () => {
    Object.assign(appState, createDefaultState());
    appState.solvedPostMortems = { 'pm-1': true };
    appState.completedLabLevels = { 'lvl-1': 92 };
    appState.quizBest = 12;
    const stats = computeGlobalStats();
    expect(progressMeta.labLevelsCount).toBe(6);
    expect(stats.donePostMortems).toBe(1);
    expect(stats.totalLabLevels).toBe(6);
    expect(stats.doneSteps).toBe(0);
    expect(stats.totalSteps).toBeGreaterThan(0);

    const html = generatePortfolioHtml({
      stats,
      radar: [{ label: 'PCB', pct: 80 }],
      fsrsSummary: { avgRetentionPct: 95, masteredCount: 5 },
      streakDays: 3
    });
    expect(html).not.toContain('undefined');
    expect(html).not.toContain('NaN');
    expect(html).toContain('1/6 màn');
    expect(html).toContain('12 câu đúng/phiên');
  });

  it('records real FSRS stability & difficulty metrics in recordQuestionOutcome()', () => {
    Object.assign(appState, createDefaultState());
    const now = 1_750_000_000_000;
    recordQuestionOutcome('q-test-fsrs', 'basics', true, now);
    const card = appState.srsCards['q-test-fsrs'];
    expect(card).toBeTruthy();
    expect(Number.isFinite(card.stability)).toBe(true);
    expect(Number.isFinite(card.difficulty)).toBe(true);
    expect(card.reps).toBe(1);
    expect(card.intervalDays).toBeGreaterThanOrEqual(1);
  });

  it('syncs Net Inspector & DRC Hint on unit toggle/clear/undo and includes Light Mode contrast polish', () => {
    const lv = readFileSync(resolve(root, 'src/js/views/lab_view.js'), 'utf-8');
    expect(lv).toContain('updateNetInspectorHud();\n    drawPcb();');
    expect(lv).toContain('updateNetInspectorHud(); updateDrcHintCard(); drawPcb();');

    const css = readFileSync(resolve(root, 'src/styles/main.css'), 'utf-8');
    expect(css).toContain('html.light #pwa-update-banner');
    expect(css).toContain('html.light #daily-routine-card');
    expect(css).toContain('html.light #ds-annotator-panel');

    const mn = readFileSync(resolve(root, 'src/js/main.js'), 'utf-8');
    expect(mn).toContain('Chứng chỉ Mini Dự án:');
  });
});
