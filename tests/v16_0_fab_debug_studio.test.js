import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  JLCPCB_BASIC_PARTS,
  GERBER_LAYER_MAP,
  estimateFabOrder,
  buildSampleBomCsv,
  buildSampleCplCsv,
  DEBUG_BENCH_CASES
} from '../src/js/data/debug_simulator.js';
import { appState, createDefaultState, computeGlobalStats } from '../src/js/store.js';
import { generatePortfolioHtml } from '../src/js/engine/portfolio_export.js';

const ROOT = path.resolve(process.cwd());
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('v16.0 — JLCPCB Real-Board Fab Studio & Live Bench Debug Simulator', () => {
  it('computes accurate JLCPCB cost, lead time, and DFM warnings', () => {
    const cheap = estimateFabOrder({ layers: 2, widthMm: 60, heightMm: 45, qty: 5, finish: 'hasl_lf', smtAssembly: false });
    expect(cheap.isPromoSize).toBe(true);
    expect(cheap.pcbUsd).toBe(3.5);
    expect(cheap.smtUsd).toBe(0);
    expect(cheap.warnings[0]).toContain('tối ưu');

    const pricey = estimateFabOrder({ layers: 4, widthMm: 140, heightMm: 110, qty: 10, finish: 'enig', smtAssembly: true, uniqueExtendedParts: 3 });
    expect(pricey.isPromoSize).toBe(false);
    expect(pricey.smtUsd).toBeGreaterThan(20);
    expect(pricey.warnings.some(w => w.includes('100×100'))).toBe(true);
    expect(pricey.warnings.some(w => w.includes('Extended Parts'))).toBe(true);
  });

  it('generates valid JLCPCB BOM and CPL CSV files with real LCSC Basic Parts', () => {
    const bom = buildSampleBomCsv();
    const cpl = buildSampleCplCsv();
    expect(bom).toContain('Comment,Designator,Footprint,Quantity,LCSC Part #');
    expect(bom).toContain('C14663');
    expect(bom).toContain('C6186');
    expect(cpl).toContain('Designator,Mid X,Mid Y,Layer,Rotation');
    expect(JLCPCB_BASIC_PARTS.length).toBeGreaterThanOrEqual(6);
    expect(GERBER_LAYER_MAP.length).toBe(7);
  });

  it('provides 5 complete Live Bench Debug Interview cases with all 4 lab instruments', () => {
    expect(DEBUG_BENCH_CASES.length).toBe(5);
    for (const c of DEBUG_BENCH_CASES) {
      expect(c.instruments.vom.length).toBeGreaterThan(15);
      expect(c.instruments.psu.length).toBeGreaterThan(15);
      expect(c.instruments.scope.length).toBeGreaterThan(15);
      expect(c.instruments.thermal.length).toBeGreaterThan(10);
      expect(c.options.length).toBe(4);
      expect(c.answer).toBeGreaterThanOrEqual(0);
      expect(c.answer).toBeLessThan(4);
      expect(c.explanation.length).toBeGreaterThan(40);
    }
  });

  it('integrates JLCPCB Fab Studio in lab_prefab.js and Bench Debug Simulator in assessment_view.js', () => {
    const prefab = read('src/js/views/lab/lab_prefab.js');
    expect(prefab).toContain('id="jlcpcb-fab-studio"');
    expect(prefab).toContain('id="btn-fab-dl-bom"');
    expect(prefab).toContain('id="btn-fab-dl-cpl"');
    expect(prefab).toContain('id="prefab-checklist-panel"');

    const assess = read('src/js/views/assessment_view.js');
    expect(assess).toContain('id="debug-sim-panel"');
    expect(assess).toContain('id="btn-toggle-debug-sim"');
    expect(assess).toContain('dbg-inst-btn');
    expect(assess).toContain('dbg-opt-btn');
    expect(assess).toContain('id="dbg-probe-log"');
  });

  it('persists solvedDebugCases in store.js and renders Bench Debug section in A4 Portfolio', () => {
    const fresh = createDefaultState();
    expect(fresh.solvedDebugCases).toEqual({});
    const storeSrc = read('src/js/store.js');
    expect(storeSrc).toContain('solvedDebugCases: appState.solvedDebugCases');

    appState.solvedDebugCases = { 'dbg-1': true, 'dbg-2': true };
    const stats = computeGlobalStats();
    expect(stats.doneDebugCases).toBe(2);
    expect(stats.totalDebugCases).toBe(5);

    const html = generatePortfolioHtml({
      stats,
      radar: [],
      fsrsSummary: { avgRetentionPct: 95, masteredCount: 5 },
      debugCases: DEBUG_BENCH_CASES.map(dc => ({ code: dc.code, title: dc.title, solved: !!appState.solvedDebugCases[dc.id] }))
    });
    expect(html).toContain('5 Ca Phỏng vấn Thực chiến Bench Debug');
    expect(html).toContain('CASE-01');
    expect(html).toContain('AltiumLab Academy v16.2');
    appState.solvedDebugCases = {};
  });

  it('fixes v16.0 deep-audit bugs: masteredFlashcards persistence/XP, IndexedDB sync & html.light CSS', () => {
    const fresh = createDefaultState();
    expect(fresh.masteredFlashcards).toEqual({});
    const storeSrc = read('src/js/store.js');
    expect(storeSrc).toContain('masteredFlashcards: appState.masteredFlashcards');
    expect(storeSrc).toContain('idbSet(STORAGE_KEY, payload)');

    appState.masteredFlashcards = { 'DC Bias': true, 'ESR': true };
    const st = computeGlobalStats();
    expect(st.doneFlashcards).toBe(2);
    appState.masteredFlashcards = {};

    const css = read('src/styles/main.css');
    expect(css).not.toContain('.light-mode');
  });
});
