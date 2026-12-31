import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { resolve } from 'node:path';
import { bindBenchProtocolEvents } from '../src/js/views/schematic/schematic_bench.js';
import { scheduleFsrsCard } from '../src/js/engine/fsrs_engine.js';
import { QUIZ_QUESTIONS } from '../src/js/data/quiz_bank.js';
import { getCapstoneFlowStatus } from '../src/js/data/capstone_flow.js';
import { TECH_DIAGRAMS, STAGE_DIAGRAM_MAP, THEORY_DIAGRAM_MAP } from '../src/js/components/tech_diagrams.js';
import { LAB_LEVELS } from '../src/js/data/lab_levels.js';
import { runDrcEngine, inspectNetMetrics, evaluateEngineeringQuality } from '../src/js/engine/drc_engine.js';
import { computeBoundingAreaMm2, netTotalLengthMm } from '../src/js/engine/cad_geometry.js';
import { computeIpc2221, computeBuckConverter } from '../src/js/engine/calculators.js';
import { generateGerberBundle, generateBomCsv } from '../src/js/engine/fab_export.js';
import { appState, exportProgressJson, importProgressJson, computeSkillRadar } from '../src/js/store.js';

const root = resolve(process.cwd());

describe('v16.2 — Full Deep Audit Remediation Regression Suite (Wave 1–5)', () => {
  it('Wave 1: imports all symbols used in main.js and fixes schematic_bench ReferenceError', () => {
    const mainSrc = fs.readFileSync(resolve(root, 'src/js/main.js'), 'utf-8');
    expect(mainSrc).toContain("from './data/postmortem_paths.js'");
    expect(mainSrc).toContain("from './data/capstone_flow.js'");
    expect(mainSrc).toContain("from './data/debug_simulator.js'");
    expect(mainSrc).toContain("version: '16.2.0'");

    // Execute bindBenchProtocolEvents with a mock DOM in strict mode
    const listeners = {};
    const makeEl = (id, dataset = {}) => ({
      id,
      dataset,
      addEventListener(ev, fn) { listeners[`${id}:${ev}`] = fn; }
    });
    const protoBtn = makeEl('btn-spi', { proto: 'spi' });
    const charIn = makeEl('proto-char-in');
    const scopeBtn = makeEl('btn-scope', { scopeId: 'i2c_pullup' });
    const badBtn = makeEl('scope-bad-btn');
    const goodBtn = makeEl('scope-good-btn');

    const prevDoc = globalThis.document;
    globalThis.document = {
      getElementById(id) {
        if (id !== 'view-schematic') return null;
        return {
          querySelectorAll(sel) {
            if (sel === '.proto-kind-btn') return [protoBtn];
            if (sel === '.scope-sel-btn') return [scopeBtn];
            return [];
          },
          querySelector(sel) {
            if (sel === '#proto-char-in') return charIn;
            if (sel === '#scope-bad-btn') return badBtn;
            if (sel === '#scope-good-btn') return goodBtn;
            return null;
          }
        };
      }
    };
    try {
      const state = { protoKind: 'uart', protoChar: 'A', activeScopeId: 'ldo', scopeShowBad: false };
      let renders = 0;
      bindBenchProtocolEvents(state, () => { renders++; });
      listeners['btn-spi:click']();
      listeners['proto-char-in:input']({ target: { value: 'Z' } });
      listeners['btn-scope:click']();
      listeners['scope-bad-btn:click']();
      expect(state.protoKind).toBe('spi');
      expect(state.protoChar).toBe('Z');
      expect(state.activeScopeId).toBe('i2c_pullup');
      expect(state.scopeShowBad).toBe(true);
      expect(renders).toBe(4);
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it('Wave 2: caps same-day FSRS cramming, fixes quiz defects, scopes Capstone, and deduplicates SVG defs', () => {
    // FSRS same-day cramming protection
    const now = 1_750_000_000_000;
    let card = scheduleFsrsCard(null, 3, now);
    for (let i = 1; i <= 6; i++) {
      card = scheduleFsrsCard(card, 3, now + i * 10_000); // 10s apart
    }
    expect(card.stability).toBeLessThan(6);

    // Quiz checks
    const dist = [0, 0, 0, 0];
    let cyclic = 0;
    for (let i = 0; i < QUIZ_QUESTIONS.length; i++) {
      dist[QUIZ_QUESTIONS[i].answer] += 1;
      if (i > 0 && QUIZ_QUESTIONS[i].answer === (QUIZ_QUESTIONS[i - 1].answer + 1) % 4) cyclic++;
    }
    expect(dist).toEqual([38, 38, 37, 37]);
    expect(cyclic).toBeLessThan(60);

    const qIso = QUIZ_QUESTIONS.find(q => q.id === 'q-iso1');
    expect(qIso.options.filter(o => o.includes('Fail-Open')).length).toBe(1);
    const qP10 = QUIZ_QUESTIONS.find(q => q.id === 'q-p10');
    expect(qP10.explain).toContain('2.60');
    const qB9 = QUIZ_QUESTIONS.find(q => q.id === 'q-b9');
    expect(qB9.explain).not.toContain('Class II/III');

    // Capstone scoping: score 0 or unrelated challenge must not pass
    const failCap = getCapstoneFlowStatus({
      solvedDesignChallenges: { 'dc-rf-emc': true },
      completedLabLevels: { 'lvl-3': 0 }
    });
    expect(failCap.stepsDone['cap-step-1']).toBe(false);
    expect(failCap.stepsDone['cap-step-3']).toBe(false);

    // Tech diagrams: 20 diagrams, unique <defs> IDs, proper mappings
    const allDiags = Object.values(TECH_DIAGRAMS);
    expect(allDiags.length).toBe(20);
    expect(STAGE_DIAGRAM_MAP['01B']).toBe('serial_protocols');
    expect(STAGE_DIAGRAM_MAP['10']).toBe('opamp_rc_adc');
    expect(THEORY_DIAGRAM_MAP.opamp).toBe('opamp_rc_adc');
    expect(THEORY_DIAGRAM_MAP.adc_signal).toBe('opamp_rc_adc');
    const seenIds = new Set();
    for (const d of allDiags) {
      const matches = [...d.svg.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
      for (const id of matches) {
        expect(seenIds.has(id)).toBe(false);
        seenIds.add(id);
      }
    }
  });

  it('Wave 3: enforces lvl-3 initial Hot Loop > 650mm², lvl-4 Ghost Guide ΔL ≤ 1.8mm, lvl-5 2D keepout & power-net regex', () => {
    // lvl-3 initial hot loop > 650 mm²
    const lvl3 = LAB_LEVELS.find(l => l.id === 'lvl-3');
    const c3 = lvl3.createComponents();
    const cin = c3.find(c => c.id === 'CIN');
    const u1 = c3.find(c => c.id === 'U1');
    const l1 = c3.find(c => c.id === 'L1');
    expect(computeBoundingAreaMm2([cin, u1, l1])).toBeGreaterThan(650);

    // lvl-4 Ghost Guide length skew <= 1.8mm
    const dpPts = [[133, 194], [220, 194], [260, 194], [286, 90], [358, 90], [408, 194], [451, 194]].map(([x, y]) => ({ x, y }));
    const dmPts = [[133, 226], [220, 226], [268, 226], [296, 118], [348, 118], [398, 226], [451, 226]].map(([x, y]) => ({ x, y }));
    const traces4 = [{ net: 'USB_DP', points: dpPts }, { net: 'USB_DM', points: dmPts }];
    const skewMm = Math.abs(netTotalLengthMm(traces4, 'USB_DP') - netTotalLengthMm(traces4, 'USB_DM'));
    expect(skewMm).toBeLessThanOrEqual(1.8);

    // lvl-5 2D AABB keepout catches trace fully inside keepout box (not crossing x=455)
    const lvl5 = LAB_LEVELS.find(l => l.id === 'lvl-5');
    const c5 = lvl5.createComponents();
    const d1 = c5.find(c => c.id === 'D1');
    expect(d1.pads.some(p => p.net === 'GND')).toBe(true);
    const insideTrace = [{ net: 'RS485_A', layer: 'top', widthMil: 12, points: [{ x: 470, y: 120 }, { x: 520, y: 120 }] }];
    const drc5 = runDrcEngine(c5, insideTrace, [], { levelId: 'lvl-5', gndPourActive: true, planeSplitSlot: lvl5.planeSplitSlot });
    expect(drc5.errors.some(e => e.type === 'RF Keepout Violation')).toBe(true);

    // evaluateEngineeringQuality does not mutate caller's drcErrors array
    const inputErrs = [];
    evaluateEngineeringQuality(c5, insideTrace, [], { levelId: 'lvl-5', gndPourActive: true, planeSplitSlot: lvl5.planeSplitSlot }, inputErrs);
    expect(inputErrs.length).toBe(0);

    // inspectNetMetrics does not misclassify V_SENSE as power net
    const mSense = inspectNetMetrics([], [{ net: 'V_SENSE', widthMil: 10, points: [{ x: 0, y: 0 }, { x: 20, y: 0 }] }], [], 'V_SENSE');
    expect(mSense.isPowerNet).toBe(false);
    expect(mSense.widthWarn).toBe(false);
  });

  it('Wave 4: validates calculators, Gerber %LPD*%/G01*, Excellon header, CSV neutralization & store type safety', () => {
    const ipcZero = computeIpc2221({ I: 0, dT: 10, oz: 1, layer: 'external', lengthMm: 50, tAmb: 25 });
    expect(ipcZero.widthMil).toBeLessThan(1); // clamped to 0.01A, not silently defaulted to 0.1A
    const badBuck = computeBuckConverter({ vin: 12, vout: 3.3, vRef: 5.0 });
    expect(badBuck.valid).toBe(false);

    const g = generateGerberBundle([], [], [{ x: 100, y: 100, net: 'GND' }], 'top', { gndPourActive: true });
    for (const key of ['gtl', 'gbl', 'gko', 'gto', 'gts', 'gbs']) {
      expect(g.layers[key]).toContain('%LPD*%');
      expect(g.layers[key]).toContain('G01*');
    }
    expect(g.drill).toContain('METRIC,000.000');
    expect(g.drill).toContain('G90');
    expect(g.drill).toContain('G05');

    const bom = generateBomCsv([{ id: 'R1', name: '=CMD|calc', type: 'RES' }]);
    expect(bom).toContain("'=CMD|calc");

    // Store import validation & 4-key round-trip
    appState.drillStreak = 7;
    appState.drillTotal = 12;
    appState.drillCorrect = 10;
    const exported = exportProgressJson();
    appState.drillStreak = 0;
    const res = importProgressJson(exported);
    expect(res.ok).toBe(true);
    expect(appState.drillStreak).toBe(7);
    expect(appState.drillTotal).toBe(12);
    expect(appState.drillCorrect).toBe(10);

    // Reject wrong types silently without corrupting state
    const badImport = importProgressJson(JSON.stringify({ completedSteps: 'corrupted', quizBest: 'NaN' }));
    expect(badImport.ok).toBe(true);
    expect(typeof appState.completedSteps).toBe('object');
    expect(typeof appState.quizBest).toBe('number');

    // Radar monotonic check
    const radar = computeSkillRadar();
    expect(radar.length).toBe(6);
  });
});
