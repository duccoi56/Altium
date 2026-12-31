import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { TECH_DIAGRAMS, STAGE_DIAGRAM_MAP, THEORY_DIAGRAM_MAP } from '../src/js/components/tech_diagrams.js';
import { SCHEMATIC_SHEETS } from '../src/js/data/schematics.js';
import { CURRICULUM_STAGES } from '../src/js/data/roadmap.js';
import { LAB_LEVELS } from '../src/js/data/lab_levels.js';
import { QUIZ_QUESTIONS } from '../src/js/data/quiz_bank.js';
import { POSTMORTEM_CASES } from '../src/js/data/postmortem_paths.js';
import { estimateFabOrder, buildSampleBomCsv, DEBUG_BENCH_CASES } from '../src/js/data/debug_simulator.js';
import { generateGerberBundle } from '../src/js/engine/fab_export.js';
import {
  computeThermal,
  computeOpAmp,
  computeBuckConverter,
  computeCrystalLoadCaps
} from '../src/js/engine/calculators.js';
import {
  computeBatteryRuntime,
  simulateDividerPullup,
  evaluateDesignChallenge
} from '../src/js/engine/sandbox_sim.js';

describe('v16.6 — Deep Content & Engineering Audit Remediation', () => {
  it('1. Fixes all SVG diagram defects and ensures 20/20 diagrams are mapped', () => {
    expect(Object.keys(TECH_DIAGRAMS).length).toBe(20);

    // opamp_rc_adc must have separate R2 and R1 to GND
    const opampSvg = TECH_DIAGRAMS.opamp_rc_adc.svg;
    expect(opampSvg).toContain('>R2<');
    expect(opampSvg).toContain('>R1<');
    expect(opampSvg).not.toContain('>R2 / R1<');

    // microstrip_mask label must not clip outside viewBox 640
    const msSvg = TECH_DIAGRAMS.microstrip_mask.svg;
    expect(msSvg).toContain('text-anchor="end"');
    expect(msSvg).not.toContain('x="488"');

    // liion_powerpath has GND symbol under R 100k
    expect(TECH_DIAGRAMS.liion_powerpath.svg).toContain('x1="248" y1="132" x2="264" y2="132"');

    // serial_protocols I2C has resistor bodies on SDA/SCL pull-ups
    expect(TECH_DIAGRAMS.serial_protocols.svg).toContain('x="287" y="63" width="10" height="14"');
    expect(TECH_DIAGRAMS.serial_protocols.svg).toContain('x="343" y="68" width="10" height="14"');

    // Every diagram in TECH_DIAGRAMS is referenced by at least one stage or theory map
    const used = new Set([...Object.values(STAGE_DIAGRAM_MAP), ...Object.values(THEORY_DIAGRAM_MAP)]);
    for (const key of Object.keys(TECH_DIAGRAMS)) {
      expect(used.has(key)).toBe(true);
    }
  });

  it('2. Fixes schematics.js USB 2.0 FS, Prepreg 3313, AP2112K Iq, Buck loss & ADC LSB', () => {
    const usbc = SCHEMATIC_SHEETS.find(s => s.id === 'usbc_hs');
    expect(usbc.svg).toContain('USB 2.0 FS (12M)');
    expect(usbc.svg).not.toContain('USB 2.0 HS');
    expect(usbc.components.U_MCU.formula).toContain('W ≈ 0.17mm');
    expect(usbc.components.U_MCU.formula).toContain('Solder Mask');

    const liion = SCHEMATIC_SHEETS.find(s => s.id === 'liion_pp');
    expect(liion.netInfo['+3V3_LP']).toContain('AP2112K: Iq ~55 µA');
    expect(liion.netInfo['+3V3_LP']).toContain('XC6206: Iq ~1 µA');

    const buck = SCHEMATIC_SHEETS.find(s => s.id === 'buck_pwm');
    expect(buck.components.U_BUCK.role).toContain('~0.87W');

    const opamp = SCHEMATIC_SHEETS.find(s => s.id === 'opamp_adc');
    expect(opamp.components.U_MCU.formula).toContain('/ 4096');
    expect(opamp.components.U_OA.theory).toContain('G = 19×');
  });

  it('3. Exports GBS solder mask openings and DRL drill holes for THT pads, while keeping lvl-4 USB-C SMD-only', () => {
    const lvl1 = LAB_LEVELS.find(l => l.id === 'lvl-1');
    const b1 = generateGerberBundle(lvl1.createComponents(), [], [], 'top');
    const gbs1 = b1.layers.gbs;
    const drl1 = b1.layers.drl;
    expect(gbs1).toContain('D03*');
    expect(drl1).toContain('T02C1.000');

    const lvl4 = LAB_LEVELS.find(l => l.id === 'lvl-4');
    const comps4 = lvl4.createComponents();
    const j1 = comps4.find(c => c.id === 'J1');
    expect(j1.tht).toBe(false);
    const b4 = generateGerberBundle(comps4, [], [], 'top');
    const gbl4 = b4.layers.gbl;
    const gbs4 = b4.layers.gbs;
    const drl4 = b4.layers.drl;
    expect(gbl4).not.toContain('D03*');
    expect(gbs4).not.toContain('D03*');
    expect(drl4).not.toContain('T02C1.000');
  });

  it('4. Validates zero/negative edge cases in calculators.js and sandbox_sim.js without silent fallback or crash', () => {
    // computeThermal rdsOnMohm = 0 -> 0 W (not 30 mOhm fallback)
    const th0 = computeThermal({ mode: 'mosfet', iLoad: 5, rdsOnMohm: 0, duty: 100 });
    expect(th0.pLossW).toBe(0);

    // computeBuckConverter rejects <= 0
    expect(computeBuckConverter({ vin: 0 }).valid).toBe(false);
    expect(computeBuckConverter({ vout: 0 }).valid).toBe(false);
    expect(computeBuckConverter({ iOut: 0 }).valid).toBe(false);
    expect(computeBuckConverter({ fSwKhz: 0 }).valid).toBe(false);

    // computeOpAmp G = 1.0 -> Voltage Follower
    const oa1 = computeOpAmp({ topo: 'noninv', targetGain: 1.0, r1Ohm: 1000 });
    expect(oa1.actualGain).toBe(1);
    expect(oa1.r2StdOhm).toBe(0);
    expect(oa1.warning).toBeTruthy();

    // computeCrystalLoadCaps C_L <= C_stray -> warning
    const xtal = computeCrystalLoadCaps({ cLoadPf: 4, cStrayPf: 6 });
    expect(xtal.cExactPf).toBe(0);
    expect(xtal.warning).toBeTruthy();

    // computeBatteryRuntime capacityMah = 0 -> 0 hours
    const bat0 = computeBatteryRuntime({ capacityMah: 0, activeMa: 50, sleepMa: 0.1, activeDutyPct: 10 });
    expect(bat0.hours).toBe(0);
    expect(bat0.days).toBe(0);

    // simulateDividerPullup string vcc must not throw
    const pull = simulateDividerPullup({ mode: 'pullup', vcc: '3.3', btnPressed: false, hasPullup: true });
    expect(pull.vPin).toBe(3.3);
    expect(pull.msg).toContain('+3.3V');

    // evaluateDesignChallenge rejects <= 0 resistors
    expect(evaluateDesignChallenge('dc-adc-div', { r1K: 0, r2K: 0 }).pass).toBe(false);
    expect(evaluateDesignChallenge('dc-worst-case', { rTopK: 0, rBotK: 10, rTolPct: 1 }).pass).toBe(false);
  });

  it('5. Fixes quiz_bank content, length bias, Post-Mortem 4 options, and roadmap/debug/UI consistency', () => {
    expect(QUIZ_QUESTIONS.length).toBe(150);
    const dist = [0, 0, 0, 0];
    let strictlyLongest = 0;
    for (const q of QUIZ_QUESTIONS) {
      dist[q.answer]++;
      const cLen = q.options[q.answer].length;
      const maxD = Math.max(...q.options.filter((_, i) => i !== q.answer).map(o => o.length));
      if (cLen > maxD) strictlyLongest++;
    }
    expect(dist).toEqual([38, 38, 37, 37]);
    expect(strictlyLongest).toBeLessThanOrEqual(32);

    const qt10 = QUIZ_QUESTIONS.find(q => q.id === 'q-t0-10');
    expect(qt10.q).toContain('xuyên lỗ/monolithic');

    const qli2 = QUIZ_QUESTIONS.find(q => q.id === 'q-li2');
    expect(qli2.options[3]).toContain('41.7 ngày');
    expect(qli2.explain).toContain('41.7 ngày');

    const qiso1 = QUIZ_QUESTIONS.find(q => q.id === 'q-iso1');
    const failShortCount = qiso1.options.filter(o => o.includes('Fail-Short')).length;
    expect(failShortCount).toBe(1);

    for (const pm of POSTMORTEM_CASES) {
      expect(pm.options.length).toBe(4);
    }

    const est = estimateFabOrder({ widthMm: 60, heightMm: 40, layers: 2, qty: 5, smtAssembly: false });
    expect(est.isOptimal).toBe(true);
    expect(buildSampleBomCsv()).toContain('Comment,Designator,Footprint,Quantity,LCSC Part #');
    expect(DEBUG_BENCH_CASES.find(c => c.id === 'dbg-5').symptom).toContain('NTC 100 kΩ');

    const st12 = CURRICULUM_STAGES.find(s => s.id === 'stage-12');
    expect(st12.tip).toContain('156.6°C');

    const prefabSrc = readFileSync('src/js/views/lab/lab_prefab.js', 'utf8');
    expect(prefabSrc).toContain('$${est.totalUsd.toFixed(2)}');
    expect(prefabSrc).toContain('PCB: $${est.pcbUsd.toFixed(2)}');
    expect(prefabSrc).toContain('est.isOptimal');

    const assessSrc = readFileSync('src/js/views/assessment_view.js', 'utf8');
    expect(assessSrc).toContain('export function pauseInterviewTimer');
    expect(assessSrc).toContain('const srsMasteredCount = fsrsSum.masteredCount;');
    expect(assessSrc).toContain('flashcardReviewQueue');

    const mainSrc = readFileSync('src/js/main.js', 'utf8');
    expect(mainSrc).toContain("if (viewName !== 'quiz') pauseInterviewTimer();");
  });
});
