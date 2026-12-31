import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { LAB_LEVELS } from '../src/js/data/lab_levels.js';
import { SCHEMATIC_SHEETS, SCH_BUG_HUNTS } from '../src/js/data/schematics.js';
import { runDrcEngine, evaluateEngineeringQuality } from '../src/js/engine/drc_engine.js';
import { generateGerberBundle } from '../src/js/engine/fab_export.js';
import { decodeSmdResistor, generateProtocolWaveforms } from '../src/js/engine/sandbox_sim.js';
import { BASICS_TOPICS, DATASHEET_LAB, SCOPE_WAVEFORMS, STACKUP_PRESETS } from '../src/js/data/theory.js';
import { CURRICULUM_STAGES, STUDY_PLANS } from '../src/js/data/roadmap.js';
import { TECH_DIAGRAMS } from '../src/js/components/tech_diagrams.js';
import { DEBUG_BENCH_CASES } from '../src/js/data/debug_simulator.js';
import { POSTMORTEM_CASES } from '../src/js/data/postmortem_paths.js';

const root = resolve(process.cwd());

describe('v16.4 Full Deep Audit Patches & Verification Suite', () => {
  it('1. Fixes AMS1117 SOT-223 pinout in lvl-1 (1:GND, 2:OUT, 3:IN)', () => {
    const lvl1 = LAB_LEVELS.find(l => l.id === 'lvl-1');
    const u1 = lvl1.createComponents().find(c => c.id === 'U1');
    expect(u1.name).toBe('AMS1117');
    expect(u1.pads.map(p => `${p.num}:${p.net}`)).toEqual(['GND:GND', 'OUT:+3V3', 'IN:+5V']);
  });

  it('2. Fixes buck_pwm IC to MP1584EN (500kHz, V_ref=0.8V) matching 52.3k/10k = 5.0V', () => {
    const buck = SCHEMATIC_SHEETS.find(s => s.id === 'buck_pwm');
    expect(buck.components.U_BUCK.title).toContain('MP1584EN');
    expect(buck.components.U_BUCK.title).not.toContain('TPS54302');
    expect(buck.svg).toContain('MP1584EN');
    expect(buck.svg).not.toContain('TPS54302');
  });

  it('3. DRC Rule 3 ignores Trace-Pad clearance between different layers (Bottom trace under Top SMD pad)', () => {
    const comps = [{
      id: 'R1', name: '10k', type: 'RES', x: 200, y: 200, w: 40, h: 20, rot: 0, layer: 'top',
      pads: [{ id: 'R1-1', num: '1', dx: 0, dy: 0, net: '+3V3' }]
    }];
    const botTrace = [{ id: 't1', net: 'SIG', layer: 'bot', widthMil: 12, points: [{ x: 160, y: 200 }, { x: 240, y: 200 }] }];
    const topTrace = [{ id: 't2', net: 'SIG', layer: 'top', widthMil: 12, points: [{ x: 160, y: 200 }, { x: 240, y: 200 }] }];
    const drcBot = runDrcEngine(comps, botTrace, []);
    const drcTop = runDrcEngine(comps, topTrace, []);
    expect(drcBot.errors.filter(e => e.type === 'Trace-Pad Clearance').length).toBe(0);
    expect(drcTop.errors.filter(e => e.type === 'Trace-Pad Clearance').length).toBeGreaterThan(0);
  });

  it('4. DRC lvl-3 Hot Loop uses rotated pad coordinates', () => {
    const lvl3 = LAB_LEVELS.find(l => l.id === 'lvl-3');
    const cUnrot = lvl3.createComponents();
    const cRot = lvl3.createComponents();
    // Place CIN, U1, L1 tightly and rotate CIN & L1 by 90 deg — rotated bbox must differ when rotated
    const cinA = cUnrot.find(c => c.id === 'CIN');
    const cinB = cRot.find(c => c.id === 'CIN');
    cinA.x = 220; cinA.y = 180; cinA.rot = 0;
    cinB.x = 220; cinB.y = 180; cinB.rot = 90;
    const qA = evaluateEngineeringQuality(cUnrot, [], [], { levelId: 'lvl-3', gndPourActive: true }, []);
    const qB = evaluateEngineeringQuality(cRot, [], [], { levelId: 'lvl-3', gndPourActive: true }, []);
    const mA = qA.checks.find(c => c.label.includes('Hot Loop'))?.metric;
    const mB = qB.checks.find(c => c.label.includes('Hot Loop'))?.metric;
    expect(mA).toBeTruthy();
    expect(mB).toBeTruthy();
    expect(mA).not.toBe(mB);
  });

  it('5. Gerber bottom GND pour emits RS-274X %LPC*% clearance cutouts around non-GND vias and bottom traces', () => {
    const traces = [{ id: 't1', net: '+5V', layer: 'bot', widthMil: 20, points: [{ x: 150, y: 150 }, { x: 250, y: 150 }] }];
    const vias = [{ x: 200, y: 200, net: '+5V' }, { x: 260, y: 200, net: 'GND' }];
    const bundle = generateGerberBundle([], traces, vias, 'bot', { gndPourActive: true });
    expect(bundle.layers.gbl).toContain('G36*');
    expect(bundle.layers.gbl).toContain('%LPC*%');
    expect(bundle.layers.gbl).toContain('%LPD*%');
    const clearIdx = bundle.layers.gbl.indexOf('%LPC*%');
    const darkAfterClear = bundle.layers.gbl.indexOf('%LPD*%', clearIdx);
    expect(darkAfterClear).toBeGreaterThan(clearIdx);
  });

  it('6. Clarifies LMV358 is RRO (not RRIO) across roadmap, theory, and schematics', () => {
    const s10 = CURRICULUM_STAGES.find(s => s.id === 'stage-10');
    const opamp = BASICS_TOPICS.find(t => t.id === 'opamp');
    const sbug7 = SCH_BUG_HUNTS.find(b => b.id === 'sbug-7');
    expect(s10.steps[1].text).toContain('Rail-to-Rail Output');
    expect(opamp.uses.join(' ')).toContain('Rail-to-Rail Output');
    expect(sbug7.fix).toContain('Rail-to-Rail Output');
  });

  it('7. Standardizes DW01A thresholds (2.4V / 4.28V) across roadmap, theory, schematics, and tech_diagrams', () => {
    const s14b = CURRICULUM_STAGES.find(s => s.id === 'stage-14b');
    const liion = BASICS_TOPICS.find(t => t.id === 'liion_bms');
    const pp = SCHEMATIC_SHEETS.find(s => s.id === 'liion_pp');
    expect(s14b.steps[1].text).toContain('2.4V');
    expect(s14b.steps[1].text).toContain('4.28V');
    expect(liion.uses[0]).toContain('2.4V');
    expect(liion.uses[0]).toContain('4.28V');
    expect(pp.components.BMS.formula).toContain('2.4V');
    expect(pp.components.BMS.formula).toContain('4.28V');
    expect(TECH_DIAGRAMS.liion_powerpath.svg).toContain('DW01A (2.4–4.28V)');
  });

  it('8. Fixes AMS1117 MLCC ESR note, TP4056 unit formula, 3313 mask note, and I2C 400kHz pull-up', () => {
    const ldo = DATASHEET_LAB.find(d => d.id === 'ds-ldo');
    const coutRow = ldo.rows.find(r => r.symbol === 'C_OUT');
    expect(coutRow.note).toContain('Tantalum');
    const pp = SCHEMATIC_SHEETS.find(s => s.id === 'liion_pp');
    expect(pp.components.U_CHG.formula).toContain('2400 Ω = 0.5 A = 500 mA');
    const wfI2c = SCOPE_WAVEFORMS.find(w => w.id === 'wf-i2c');
    expect(wfI2c.goodLabel).toContain('2.2kΩ');
    expect(STACKUP_PRESETS['3313'].layers[0].altiumTip).toContain('Solder Mask');
    expect(generateProtocolWaveforms({ protocol: 'i2c', byteVal: 0x41 }).title).toContain('2.2kΩ–4.7kΩ');
  });

  it('9. Fixes calc_view inputs (th-duty min=0, oa-gain min=0.1, oa.warning rendered) and sandbox_sim SMD decoder', () => {
    const calcSrc = readFileSync(resolve(root, 'src/js/views/calc_view.js'), 'utf8');
    expect(calcSrc).toContain('id="th-duty" type="number" step="5" min="0"');
    expect(calcSrc).toContain('id="oa-gain" type="number" step="0.1" min="0.1"');
    expect(calcSrc).toContain('oa.warning');
    expect(decodeSmdResistor('100R')).toMatchObject({ valid: true, ohms: 100 });
    expect(decodeSmdResistor('10R')).toMatchObject({ valid: true, ohms: 1.24, standard: 'EIA-96' });
    expect(decodeSmdResistor('1K')).toMatchObject({ valid: true, ohms: 1000 });
    expect(decodeSmdResistor('4R7')).toMatchObject({ valid: true, ohms: 4.7 });
    expect(decodeSmdResistor('R10')).toMatchObject({ valid: true, ohms: 0.1 });
  });

  it('10. Fixes minor polish items (lvl-5 RF_50, lvl-sandbox BÀI 6, no v7 text, ESP32 BOD 2.43V, 12V Relay diode, zero biased shuffles)', () => {
    const lvl5 = LAB_LEVELS.find(l => l.id === 'lvl-5');
    const lvl6 = LAB_LEVELS.find(l => l.id === 'lvl-sandbox');
    expect(lvl5.desc).toContain('RF_50');
    expect(lvl5.desc).not.toContain('RF_ANT');
    expect(lvl6.num).toBe('BÀI 6');
    expect(STUDY_PLANS.senior_12m.desc).not.toContain('v7');
    expect(DEBUG_BENCH_CASES.find(c => c.id === 'dbg-1').explanation).toContain('2.43V');
    expect(POSTMORTEM_CASES.find(c => c.id === 'pm-4').options[0]).toContain('1N4007');
    expect(POSTMORTEM_CASES.find(c => c.id === 'pm-4').options[0]).not.toContain('1N4148');

    for (const rel of ['src/js/engine/fsrs_engine.js', 'src/js/views/assessment_view.js', 'src/js/views/shortcuts_view.js']) {
      const src = readFileSync(resolve(root, rel), 'utf8');
      expect(src).not.toMatch(/Math\.random\(\)\s*-\s*0\.5/);
    }
  });
});
