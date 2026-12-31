import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  computeIpc2221,
  computeViaCurrent,
  computeThermal,
  computeBuckConverter,
  microstripZ0,
  computeMicrostripImpedance
} from '../src/js/engine/calculators.js';
import {
  computeWorstCaseFeedback,
  decodeResistorColor4,
  computeBatteryRuntime,
  simulatePwmMosfet,
  simulateDividerPullup
} from '../src/js/engine/sandbox_sim.js';
import { runDrcEngine, inspectNetMetrics } from '../src/js/engine/drc_engine.js';
import { computeConnectivityData, BOARD_RECT } from '../src/js/engine/cad_geometry.js';
import { generateCplCsv, generateGerberBundle } from '../src/js/engine/fab_export.js';
import { CURRICULUM_STAGES } from '../src/js/data/roadmap.js';
import { LAB_LEVELS } from '../src/js/data/lab_levels.js';
import { SHORTCUTS_DATA } from '../src/js/data/shortcuts.js';
import { DEBUG_BENCH_CASES } from '../src/js/data/debug_simulator.js';
import { QUIZ_QUESTIONS } from '../src/js/data/quiz_bank.js';
import { appState, importProgressJson, exportProgressJson, resetAllProgress } from '../src/js/store.js';

describe('v16.5 — Full Deep Audit Remediation & Regression Verification', () => {
  it('1. Rejects invalid JSON payloads without wiping user progress & blocks prototype pollution', () => {
    resetAllProgress();
    appState.completedSteps['step-test-keep'] = true;
    const emptyRes = importProgressJson('{}');
    expect(emptyRes.ok).toBe(false);
    expect(appState.completedSteps['step-test-keep']).toBe(true);

    const bogusRes = importProgressJson('{"foo":"bar"}');
    expect(bogusRes.ok).toBe(false);
    expect(appState.completedSteps['step-test-keep']).toBe(true);

    const validJson = exportProgressJson();
    const okRes = importProgressJson(validJson);
    expect(okRes.ok).toBe(true);
    expect(appState.completedSteps['step-test-keep']).toBe(true);

    const protoRes = importProgressJson('{"schemaVersion":9,"completedSteps":{"__proto__":{"polluted":true},"s1":true}}');
    expect(protoRes.ok).toBe(true);
    expect(({}).polluted).toBeUndefined();
    expect(appState.completedSteps.s1).toBe(true);
  });

  it('2. Rebalances all 30 roadmap stage checks (position & option length)', () => {
    expect(CURRICULUM_STAGES.length).toBe(30);
    const dist = { 0: 0, 1: 0, 2: 0, 3: 0 };
    let strictlyLongest = 0;
    for (const st of CURRICULUM_STAGES) {
      dist[st.check.answer]++;
      const cLen = st.check.options[st.check.answer].length;
      const maxD = Math.max(...st.check.options.filter((_, i) => i !== st.check.answer).map(o => o.length));
      if (cLen > maxD) strictlyLongest++;
    }
    expect(dist[0]).toBeGreaterThanOrEqual(5);
    expect(dist[1]).toBeGreaterThanOrEqual(5);
    expect(dist[2]).toBeGreaterThanOrEqual(5);
    expect(dist[3]).toBeGreaterThanOrEqual(5);
    expect(strictlyLongest).toBeLessThanOrEqual(10);
  });

  it('3. Hardens calculators.js against NaN, negative, zero, saturation & LDO boost edge cases', () => {
    const viaBad = computeViaCurrent({ drillMm: 0, platingUm: 0, dT: 0, boardThickMm: -1.6, tAmb: NaN });
    expect(Number.isFinite(viaBad.resistanceOhm)).toBe(true);
    expect(viaBad.resistanceOhm).toBeGreaterThan(0);

    const ipcEmptyTamb = computeIpc2221({ I: 1, dT: 10, oz: 1, layer: 'external', lengthMm: 50, tAmb: '' });
    expect(ipcEmptyTamb.tOp).toBe(35);

    const ldoBoost = computeThermal({ mode: 'ldo', vin: 3.3, vout: 5, iLoad: 0.5 });
    expect(ldoBoost.status).toBe('warn');
    expect(ldoBoost.warning).toBeTruthy();

    const buckZeroRef = computeBuckConverter({ vin: 12, vout: 5, vRef: 0 });
    expect(buckZeroRef.valid).toBe(false);

    const buckLowHeadroom = computeBuckConverter({ vin: 5.4, vout: 5.0 });
    expect(buckLowHeadroom.valid).toBe(false);

    const msLowEr = microstripZ0(0.35, 0.21, 0.5, 0.035);
    expect(Number.isFinite(msLowEr.z0)).toBe(true);

    const msSat = computeMicrostripImpedance({ targetZ0: 120, hMm: 0.21, er: 4.6 });
    expect(msSat.saturated).toBe(true);
    expect(msSat.warning).toBeTruthy();
  });

  it('4. Hardens sandbox_sim.js against divide-by-zero & invalid band edge cases', () => {
    const wc = computeWorstCaseFeedback({ vRef: 0.8, rTopK: 31.6, rBotK: 10, rTolPct: 100, vRefTolPct: 1 });
    expect(Number.isFinite(wc.vMax)).toBe(true);
    expect(Number.isFinite(wc.maxErrPct)).toBe(true);

    const badColor = decodeResistorColor4({ b1: 'brown', b2: 'black', mult: 'grey', tol: 'gold' });
    expect(badColor.valid).toBe(false);

    const pwmOff = simulatePwmMosfet({ dutyPct: 0 });
    expect(pwmOff.iPeakAmp).toBe(0);

    const divZero = simulateDividerPullup({ mode: 'divider', vcc: 0, r1K: 10, r2K: 10 });
    expect(divZero.vLoaded).toBe(0);

    const bat = computeBatteryRuntime({ capacityMah: 2000, activeMa: 50, sleepMa: 0.1, activeDutyPct: 10, usableFactor: 0 });
    expect(bat.hours).toBeGreaterThan(0);
  });

  it('5. Enforces DRC Rule 3 (THT opposite layer), Rule 6 (components/pads OOB), power regex & strict air-gap connectivity', () => {
    const j1 = {
      id: 'J1', name: 'CONN', type: 'CONN', x: 200, y: 200, w: 30, h: 30, rot: 0, layer: 'top',
      pads: [{ id: 'J1-1', dx: 0, dy: 0, net: '5V' }]
    };
    const botShort = [{ id: 't1', net: 'GND', layer: 'bot', widthMil: 12, points: [{ x: 180, y: 200 }, { x: 220, y: 200 }] }];
    const drcTht = runDrcEngine([j1], botShort, [], { gndPourActive: false });
    expect(drcTht.errors.some(e => e.type === 'Trace-Pad Clearance')).toBe(true);

    const oobComp = {
      id: 'R99', name: '10k', type: 'RES', x: BOARD_RECT.x, y: BOARD_RECT.y, w: 30, h: 20, rot: 0, layer: 'top',
      pads: [{ id: 'R99-1', dx: -15, dy: 0, net: 'SIG' }]
    };
    const drcOob = runDrcEngine([oobComp], [], [], { gndPourActive: false });
    expect(drcOob.errors.some(e => e.type === 'Keep-Out Violation')).toBe(true);

    // 6px air gap between two 12-mil traces must NOT falsely connect
    const p1 = { id: 'R1', name: 'R1', type: 'RES', x: 120, y: 120, w: 20, h: 12, rot: 0, layer: 'top', pads: [{ id: 'R1-1', dx: 0, dy: 0, net: 'SIG' }] };
    const p2 = { id: 'R2', name: 'R2', type: 'RES', x: 220, y: 120, w: 20, h: 12, rot: 0, layer: 'top', pads: [{ id: 'R2-1', dx: 0, dy: 0, net: 'SIG' }] };
    const gapTraces = [
      { id: 'tA', net: 'SIG', layer: 'top', widthMil: 12, points: [{ x: 120, y: 120 }, { x: 167, y: 120 }] },
      { id: 'tB', net: 'SIG', layer: 'top', widthMil: 12, points: [{ x: 173, y: 120 }, { x: 220, y: 120 }] }
    ];
    const connGap = computeConnectivityData([p1, p2], gapTraces, [], { gndPourActive: false });
    expect(connGap.unroutedPairs.length).toBeGreaterThan(0);

    // Top-layer SMD GND pads without vias must NOT auto-connect to bottom GND pour
    const smd1 = { id: 'C1', name: 'C1', type: 'CAP', x: 150, y: 150, w: 20, h: 12, rot: 0, layer: 'top', pads: [{ id: 'C1-2', dx: 0, dy: 0, net: 'GND' }] };
    const smd2 = { id: 'C2', name: 'C2', type: 'CAP', x: 250, y: 150, w: 20, h: 12, rot: 0, layer: 'top', pads: [{ id: 'C2-2', dx: 0, dy: 0, net: 'GND' }] };
    const connPour = computeConnectivityData([smd1, smd2], [], [], { gndPourActive: true });
    expect(connPour.unroutedPairs.length).toBe(1);

    expect(inspectNetMetrics([], [], [], 'AGND').isPowerNet).toBe(true);
    expect(inspectNetMetrics([], [], [], 'DGND').isPowerNet).toBe(true);
    expect(inspectNetMetrics([], [], [], 'SW_NODE').isPowerNet).toBe(true);
  });

  it('6. Fixes Gerber THT antipads, RF keepout void, Excellon format & excludes ANT1 from CPL', () => {
    const lvl5 = LAB_LEVELS.find(l => l.id === 'lvl-5');
    const comps5 = lvl5.createComponents();
    const cpl5 = generateCplCsv(comps5);
    expect(cpl5).not.toContain('ANT1,');

    const bundle = generateGerberBundle(comps5, [], [{ x: 200, y: 200, net: 'GND' }], 'bot', {
      gndPourActive: true,
      keepoutRect: { x: 495, y: 80, w: 78, h: 100 }
    });
    expect(bundle.gerber).toContain('RF Keepout Copper Void');
    expect(bundle.gerber).toContain('%LPC*%');
    expect(bundle.drill).toContain('METRIC');
    expect(bundle.drill).toContain('M30');
  });

  it('7. Verifies UI wiring, shortcuts, debug threshold, diagrams & README consistency', () => {
    const schView = readFileSync('src/js/views/schematic_view.js', 'utf8');
    expect(schView).toContain('bindSandboxBodyEvents(wrap)');
    expect(schView).not.toContain('wrap.innerHTML = renderActiveSandboxTab();\n  bindStudioEvents();');

    const assView = readFileSync('src/js/views/assessment_view.js', 'utf8');
    expect(assView).toContain('desktopFlashcardMode = false;');
    expect(assView).toContain('shortById');

    const rmView = readFileSync('src/js/views/roadmap_view.js', 'utf8');
    expect(rmView).toContain("activeHubDrawer === 'paths'");
    expect(rmView).toContain('Hiện 3 cấp cơ bản');

    const sShiftS = SHORTCUTS_DATA.find(s => s.keys === 'Shift+S');
    expect(sShiftS.kicad).toContain('H (High Contrast');
    const dbg1 = DEBUG_BENCH_CASES.find(d => d.id === 'dbg-1');
    expect(dbg1.instruments.scope).toContain('2.38V');
    const qt08 = QUIZ_QUESTIONS.find(q => q.id === 'q-t0-8');
    expect(qt08.bloom).toBe('calculate');

    const diagrams = readFileSync('src/js/components/tech_diagrams.js', 'utf8');
    expect(diagrams).toContain('scopedDefs');

    const readme = readFileSync('README.md', 'utf8');
    expect(readme).not.toContain('26 tệp Unit Tests');
  });
});
