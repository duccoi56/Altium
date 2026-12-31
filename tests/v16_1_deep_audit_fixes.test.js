import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  computeThermal,
  computeBuckConverter,
  computeMicrostripImpedance
} from '../src/js/engine/calculators.js';
import {
  generateBomCsv,
  generateGerberBundle,
  generateGerberZip
} from '../src/js/engine/fab_export.js';
import {
  buildSampleBomCsv,
  buildSampleCplCsv,
  DEBUG_BENCH_CASES
} from '../src/js/data/debug_simulator.js';
import { QUIZ_QUESTIONS } from '../src/js/data/quiz_bank.js';
import { POSTMORTEM_CASES } from '../src/js/data/postmortem_paths.js';
import { SHORTCUTS_DATA } from '../src/js/data/shortcuts.js';
import { BASICS_TOPICS } from '../src/js/data/theory.js';
import { loadGistConfig, saveGistConfig, clearGistToken } from '../src/js/storage_db.js';

const ROOT = path.resolve(process.cwd());
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('v16.1 — Deep Audit Fixes Regression Suite (Phases 1–4)', () => {
  it('Phase 1: handles duty = 0% cleanly in computeThermal without defaulting to 100%', () => {
    const res = computeThermal({ mode: 'mosfet', iLoad: 5, rdsOnMohm: 50, duty: 0, thetaJa: 60, tAmb: 25 });
    expect(res.pLossW).toBe(0);
    expect(res.tJ).toBe(25);
    expect(res.status).toBe('safe');
  });

  it('Phase 1: uses exact DCM Buck physics and realistic LPI solder mask Z0 drop', () => {
    const dcm = computeBuckConverter({ vin: 12, vout: 5, iOut: 0.1, fSwKhz: 500, esrMohm: 50, lFixedUh: 10 });
    expect(dcm.mode).toBe('DCM');
    expect(dcm.duty).toBeLessThan(5 / 12);
    expect(dcm.iPeak).toBeCloseTo(0.3416, 2);
    expect(dcm.cOutUsedUf).toBe(10);

    const ms7628 = computeMicrostripImpedance({ targetZ0: 50, hMm: 0.21, er: 4.6 });
    const ms3313 = computeMicrostripImpedance({ targetZ0: 50, hMm: 0.10, er: 4.05 });
    expect(ms7628.maskDropOhm).toBeGreaterThanOrEqual(2.0);
    expect(ms7628.maskDropOhm).toBeLessThanOrEqual(4.5);
    expect(ms3313.maskDropOhm).toBeGreaterThanOrEqual(2.0);
    expect(ms3313.maskDropOhm).toBeLessThanOrEqual(4.5);
  });

  it('Phase 1: matches 100% of designators between sample BOM and CPL CSVs', () => {
    const bomDes = buildSampleBomCsv()
      .trim().split('\n').slice(1)
      .flatMap(l => (l.match(/^"[^"]*","([^"]*)"/)?.[1] || '').split(',').map(s => s.trim()))
      .filter(Boolean).sort();
    const cplDes = buildSampleCplCsv()
      .trim().split('\n').slice(1)
      .map(l => l.split(',')[0].trim())
      .filter(Boolean).sort();
    expect(cplDes).toEqual(bomDes);
    expect(cplDes.length).toBe(9);
  });

  it('Phase 1: exports pure JLCPCB BOM header, smart LCSC codes, dynamic apertures, rotated silkscreen & GND pour', () => {
    const comps = [
      { id: 'R1', kind: 'res', val: '10k', x: 150, y: 150, w: 34, h: 16, rot: 0, layer: 'top', pads: [] },
      { id: 'R2', kind: 'res', val: '12.3k', x: 200, y: 150, w: 34, h: 16, rot: 90, layer: 'top', pads: [] },
      { id: 'C1', kind: 'cap', val: '10uF', x: 250, y: 150, w: 34, h: 16, rot: 0, layer: 'top', pads: [] }
    ];
    const bom = generateBomCsv(comps, 'Board');
    expect(bom.split('\n')[0]).toBe('Comment,Designator,Footprint,Quantity,LCSC Part #');
    expect(bom).toContain('10k,R1,R_0603,1,C25804');
    expect(bom).toContain('12.3k,R2,R_0603,1,TBD');
    expect(bom).toContain('10uF,C1,C_0805,1,C15850');

    const traces = [
      { id: 't1', net: 'SIG', layer: 'top', widthMil: 8, points: [{ x: 120, y: 180 }, { x: 220, y: 180 }] },
      { id: 't2', net: 'PWR', layer: 'top', widthMil: 35, points: [{ x: 120, y: 210 }, { x: 220, y: 210 }] }
    ];
    const bundle = generateGerberBundle(comps, traces, [], 'top', { gndPourActive: true });
    expect(bundle.layers.gtl).toContain('%ADD10C,0.2032*%');
    expect(bundle.layers.gtl).toContain('%ADD11C,0.8890*%');
    expect(bundle.layers.gbl).toContain('G36*');
    expect(bundle.layers.gbl).toContain('G37*');

    const silk0 = generateGerberBundle([comps[0]], [], []).layers.gto;
    const silk90 = generateGerberBundle([{ ...comps[0], rot: 90 }], [], []).layers.gto;
    expect(silk0).not.toBe(silk90);

    const zip = generateGerberZip(comps, traces, [], 'board', { gndPourActive: true });
    expect(zip.stats.gndPourActive).toBe(true);
  });

  it('Phase 2: maintains 150 unique quiz questions, balanced answers, and technical fixes', () => {
    expect(QUIZ_QUESTIONS.length).toBe(150);
    const seenQ = new Set();
    const dist = [0, 0, 0, 0];
    for (const q of QUIZ_QUESTIONS) {
      const norm = q.q.trim().toLowerCase();
      expect(seenQ.has(norm)).toBe(false);
      seenQ.add(norm);
      dist[q.answer] += 1;
    }
    expect(dist).toEqual([38, 38, 37, 37]);

    const ap10 = QUIZ_QUESTIONS.find(q => q.id === 'q-ap10');
    expect(ap10.explain).toContain('15.4%');
    const pcb22 = QUIZ_QUESTIONS.find(q => q.id === 'q-pcb2-2');
    expect(pcb22.options[pcb22.answer]).not.toContain('Acid Trap');

    expect(DEBUG_BENCH_CASES.map(c => c.answer)).toEqual([1, 0, 2, 3, 1]);
    expect(POSTMORTEM_CASES.map(c => c.answer)).toEqual([1, 0, 2, 0, 2, 1]);
  });

  it('Phase 3 & 4: enforces Altium shortcuts, TP4056 units, sessionStorage token isolation, and v16.1 / 6-axis consistency', () => {
    expect(SHORTCUTS_DATA.some(s => s.keys === '2' && s.norm === '2')).toBe(true);
    expect(SHORTCUTS_DATA.some(s => s.keys === '3' && s.norm === '3')).toBe(true);
    expect(SHORTCUTS_DATA.some(s => s.keys === 'U + N' && s.norm === 'u+n')).toBe(true);
    expect(SHORTCUTS_DATA.some(s => s.keys.includes('Ctrl+Alt+2') || s.keys === 'U + M')).toBe(false);

    const li = BASICS_TOPICS.find(t => t.id === 'liion_bms');
    expect(li.formula).toContain('I_chg (A) ≈ 1200 / R_prog (Ω)');

    const ls = new Map();
    const ss = new Map();
    globalThis.localStorage = { getItem: k => ls.get(k) ?? null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) };
    globalThis.sessionStorage = { getItem: k => ss.get(k) ?? null, setItem: (k, v) => ss.set(k, String(v)), removeItem: k => ss.delete(k) };
    saveGistConfig({ token: 'ghp_test_token', gistId: 'gist_123' });
    expect(ls.get('altiumlab_gist_sync_v8')).not.toContain('ghp_test_token');
    expect(loadGistConfig()).toEqual({ token: 'ghp_test_token', gistId: 'gist_123' });
    clearGistToken();
    expect(loadGistConfig()).toEqual({ token: '', gistId: 'gist_123' });

    expect(read('src/js/main.js')).toContain('## 6 Trục Năng lực Kỹ sư');
    expect(read('src/js/components/tech_diagrams.js')).toContain('AltiumLab v16.2');
    expect(read('README.md')).toContain('v16.2');
  });
});
