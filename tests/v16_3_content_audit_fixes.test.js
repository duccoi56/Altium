import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { resolve } from 'path';
import { getCapstoneFlowStatus } from '../src/js/data/capstone_flow.js';
import { LAB_LEVELS, PCB_BUG_HUNTS } from '../src/js/data/lab_levels.js';
import { generateBomCsv } from '../src/js/engine/fab_export.js';
import { QUIZ_QUESTIONS } from '../src/js/data/quiz_bank.js';
import { POSTMORTEM_CASES } from '../src/js/data/postmortem_paths.js';
import { DEBUG_BENCH_CASES, estimateFabOrder } from '../src/js/data/debug_simulator.js';
import { computeOpAmp } from '../src/js/engine/calculators.js';
import { DATASHEET_LAB } from '../src/js/data/theory.js';
import { SCH_BUG_HUNTS } from '../src/js/data/schematics.js';
import { SHORTCUTS_DATA } from '../src/js/data/shortcuts.js';

const root = resolve(process.cwd());

describe('v16.3 Deep Content Audit Fixes & Regression Suite', () => {
  it('unlocks Capstone Step 1 with real power challenge dc-power-12to33 and blocks premature step-4 certification', () => {
    const step1 = getCapstoneFlowStatus({
      solvedDesignChallenges: { 'dc-power-12to33': true }
    });
    expect(step1.stepsDone['cap-step-1']).toBe(true);
    expect(step1.isCertified).toBe(false);

    const premature = getCapstoneFlowStatus({
      capstoneFlowSteps: { 'cap-step-4': true }
    });
    expect(premature.isCertified).toBe(false);
    expect(premature.stepsDone['cap-step-4']).toBe(false);
  });

  it('maps real footprints & LCSC codes in BOM CSV across all 6 Lab levels', () => {
    const bomById = {};
    for (const lvl of LAB_LEVELS) {
      bomById[lvl.id] = generateBomCsv(lvl.createComponents());
    }
    expect(bomById['lvl-1']).toContain('AMS1117,U1,SOT-223-3,1,C6186');
    expect(bomById['lvl-2']).toContain('STM32,U1,LQFP-48_7x7mm,1,C8734');
    expect(bomById['lvl-3']).toContain('22µF IN,CIN,C_0805,1,C45783');
    expect(bomById['lvl-3']).toContain('47µF OUT,COUT,C_1206,1,C96123');
    expect(bomById['lvl-3']).toContain('BUCK IC,U1,SOIC-8-EP_3.9x4.9mm,1,C26588');
    expect(bomById['lvl-4']).toContain('USB-C,J1,USB-C-SMD-16P,1,C2765186');
    expect(bomById['lvl-4']).toContain('STM32 HS,U1,LQFP-48_7x7mm,1,C8734');
    expect(bomById['lvl-5']).toContain('SM712 TVS,D1,SOT-23-3,1,C85364');
    expect(bomById['lvl-5']).toContain('ESP32 RF,U1,ESP32-WROOM-32E,1,C701342');
    expect(bomById['lvl-5']).toContain('ANT 2.4G,ANT1,PCB_ANT_2.4GHz,1,N/A');
  });

  it('eliminates option-length bias in Quiz Bank (150 Qs), Post-Mortem (6) and Debug Simulator (5)', () => {
    expect(QUIZ_QUESTIONS.length).toBe(150);
    let strictlyLongest = 0;
    const ansDist = { 0: 0, 1: 0, 2: 0, 3: 0 };
    for (const q of QUIZ_QUESTIONS) {
      ansDist[q.answer]++;
      const cLen = q.options[q.answer].length;
      const maxD = Math.max(...q.options.filter((_, i) => i !== q.answer).map(o => o.length));
      if (cLen > maxD) strictlyLongest++;
      expect(new Set(q.options.map(o => o.trim().toLowerCase())).size).toBe(4);
    }
    expect(ansDist).toEqual({ 0: 38, 1: 38, 2: 37, 3: 37 });
    expect(strictlyLongest / QUIZ_QUESTIONS.length).toBeLessThan(0.4);

    const pmStrict = POSTMORTEM_CASES.filter(c => {
      const cLen = c.options[c.answer].length;
      const maxD = Math.max(...c.options.filter((_, i) => i !== c.answer).map(o => o.length));
      return cLen > maxD;
    }).length;
    expect(pmStrict).toBeLessThanOrEqual(2);

    const dbgStrict = DEBUG_BENCH_CASES.filter(c => {
      const cLen = c.options[c.answer].length;
      const maxD = Math.max(...c.options.filter((_, i) => i !== c.answer).map(o => o.length));
      return cLen > maxD;
    }).length;
    expect(dbgStrict).toBeLessThanOrEqual(2);
  });

  it('handles edge cases in computeOpAmp and estimateFabOrder plus minor content consistency fixes', () => {
    const op = computeOpAmp({ topo: 'noninv', targetGain: 0.5, r1K: 10, vInMv: 100 });
    expect(op.warning).toBeTruthy();
    expect(Math.abs(op.errPct)).toBeLessThan(5);

    const fabStr = estimateFabOrder({ layers: '2', thicknessMm: '1.6', widthMm: 60, heightMm: 45, qty: 5, finish: 'hasl_lf' });
    const fabNum = estimateFabOrder({ layers: 2, thicknessMm: 1.6, widthMm: 60, heightMm: 45, qty: 5, finish: 'hasl_lf' });
    expect(fabStr.totalUsd).toBe(fabNum.totalUsd);
    expect(fabStr.leadDays).toBe(fabNum.leadDays);

    const pbug3 = PCB_BUG_HUNTS.find(b => b.id === 'pbug-3');
    expect(pbug3.title).toContain('2.5A');

    const sbug5 = SCH_BUG_HUNTS.find(b => b.id === 'sbug-5');
    expect(sbug5.fix).not.toContain('IRLZ44N');
    expect(sbug5.fix).toContain('SI2302');

    const dsChg = DATASHEET_LAB.find(d => d.id === 'ds-charger');
    expect(JSON.stringify(dsChg)).toContain('I_chg (A) ≈ 1200 / R_prog (Ω)');

    const qBat4 = QUIZ_QUESTIONS.find(q => q.id === 'q-bat4');
    expect(qBat4.q).toContain('I_chg (A) ≈ 1200 / R_prog (Ω)');

    const tgm = SHORTCUTS_DATA.find(s => s.keys === 'T + G + M');
    expect(tgm.kicad).toContain('Zone Properties');

    const readme = readFileSync(resolve(root, 'README.md'), 'utf-8');
    expect(readme).toContain('20 biểu đồ vector SVG');
    const testCount = readdirSync(resolve(root, 'tests')).filter(f => f.endsWith('.test.js')).length;
    expect(testCount).toBeGreaterThanOrEqual(26);
    expect(readme).toContain(`${testCount} tệp`);
  });
});
