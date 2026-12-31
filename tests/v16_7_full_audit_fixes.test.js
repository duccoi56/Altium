import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { computeThermal, computeBuckConverter } from '../src/js/engine/calculators.js';
import { simulatePwmMosfet, generateProtocolWaveforms } from '../src/js/engine/sandbox_sim.js';
import { generateGerberBundle, inferComponentMeta } from '../src/js/engine/fab_export.js';
import { getDrcFixHint } from '../src/js/engine/drc_engine.js';
import { generatePortfolioHtml } from '../src/js/engine/portfolio_export.js';
import { appState, importProgressJson, computeSkillRadar, progressMeta } from '../src/js/store.js';
import { CURRICULUM_STAGES, CAPSTONE_PROJECTS } from '../src/js/data/roadmap.js';
import { BASICS_TOPICS } from '../src/js/data/theory.js';
import { QUIZ_QUESTIONS } from '../src/js/data/quiz_bank.js';
import { SHORTCUTS_DATA } from '../src/js/data/shortcuts.js';
import { TECH_DIAGRAMS } from '../src/js/components/tech_diagrams.js';

const root = resolve(process.cwd());

describe('v16.7 Full Deep Audit Fixes Regression Suite', () => {
  it('1. assessment_view resets assessmentMode to standard when switching Track/Axis/SRS/Reset filters', () => {
    const src = readFileSync(resolve(root, 'src/js/views/assessment_view.js'), 'utf-8');
    const matches = src.match(/assessmentMode\s*=\s*'standard'/g) || [];
    expect(matches.length).toBeGreaterThanOrEqual(5);
  });

  it('2. store.js importProgressJson preserves junior and mid userLevel values from Onboarding', () => {
    for (const lvl of ['zero', 'beginner', 'junior', 'mid']) {
      const res = importProgressJson(JSON.stringify({ schemaVersion: 9, userLevel: lvl }));
      expect(res.ok).toBe(true);
      expect(appState.userLevel).toBe(lvl);
    }
  });

  it('3. schematic_view.js replaces dead dpMode with dpDividerTested and refreshes walkthrough bar live', () => {
    const src = readFileSync(resolve(root, 'src/js/views/schematic_view.js'), 'utf-8');
    expect(src).not.toContain("dpMode === 'divider'");
    expect(src).toContain('dpDividerTested');
    expect(src).toContain("document.getElementById('sandbox-walkthrough-bar')");
  });

  it('4 & 5. portfolio_export.js displays quizBest as raw count and capstones as criteria (not % or dự án)', () => {
    const html = generatePortfolioHtml({
      stats: {
        pct: 50, xp: 1200, rankTitle: 'Junior',
        doneSteps: 30, totalSteps: 90, doneCapstones: 8, totalCapstones: 20,
        doneDesignChallenges: 4, totalDesignChallenges: 10,
        doneLabLevels: 2, totalLabLevels: 6,
        doneSchBugs: 3, totalSchBugs: 8, donePcbBugs: 2, totalPcbBugs: 5,
        quizBest: 12
      },
      radar: [{ id: 'basics', label: 'Điện tử nền tảng', pct: 60 }]
    });
    expect(html).toContain('12 câu đúng/phiên');
    expect(html).not.toContain('>12%<');
    expect(html).toContain('8/20 tiêu chí');
    expect(html).not.toContain('8/20 dự án');
  });

  it('6 & 12. fab_export.js emits unambiguous Excellon METRIC,000.000 + G90/G05 and avoids false 1u LCSC match', () => {
    const bundle = generateGerberBundle([], [], [{ x: 120, y: 120, net: 'GND' }], 'top', {});
    expect(bundle.drill).toContain('METRIC,000.000');
    expect(bundle.drill).not.toContain('METRIC,TZ,000.000');
    expect(bundle.drill).toContain('\nG90\nG05\n');

    const c1u = inferComponentMeta({ id: 'C1', type: 'CAP', val: '1uF 0603' });
    expect(c1u.lcsc).toBe('C15849');
    const c21u = inferComponentMeta({ id: 'C2', type: 'CAP', val: '21uF' });
    expect(c21u.lcsc).not.toBe('C15849');
  });

  it('7. drc_engine.js GND fix hint explains Bottom GND pour + Via for Top SMD pads', () => {
    const hint = getDrcFixHint({ type: 'Un-Routed Net', msg: 'Chưa nối GND' });
    expect(hint).toContain('Phủ GND');
    expect(hint).toContain('Bottom');
    expect(hint).toContain('Via');
  });

  it('8 & 11. sandbox_sim.js handles PWM duty=100% without Flyback accurately and pulls I2C SCL LOW before STOP', () => {
    const sim = simulatePwmMosfet({ vSupply: 12, dutyPct: 100, freqHz: 1000, hasFlyback: false, mosfetType: 'logic' });
    expect(sim.status).toBe('ok');
    expect(sim.msg).not.toContain('Diode Flyback kẹp gọn');
    expect(sim.msg).toContain('100% DC');

    const wf = generateProtocolWaveforms({ protocol: 'i2c', byteVal: 0x41 });
    const scl = wf.tracks.find(t => t.name === 'SCL').levels;
    const sda = wf.tracks.find(t => t.name === 'SDA').levels;
    const ackIdx = wf.labels.indexOf('ACK');
    const stopIdx = wf.labels.indexOf('STOP');
    expect(ackIdx).toBeGreaterThan(0);
    expect(stopIdx).toBeGreaterThan(ackIdx + 1);
    // SCL must go LOW between ACK and STOP
    expect(scl.slice(ackIdx + 1, stopIdx)).toContain(0);
    // STOP occurs when SCL is HIGH and SDA transitions 0 -> 1
    expect(scl[stopIdx]).toBe(1);
    expect(sda[stopIdx - 1]).toBe(0);
    expect(sda[stopIdx]).toBe(1);
  });

  it('9 & 10. roadmap.js distinguishes AP2112K vs XC6206 and specifies MOSFET R_DS(on) @ 2.5V-3.3V in cap-1', () => {
    const st14b = CURRICULUM_STAGES.find(s => s.id === 'stage-14b');
    const s2 = st14b.steps.find(s => s.id === 's14b-2');
    expect(s2.text).toContain('55 µA');
    expect(s2.text).toContain('XC6206');
    expect(st14b.tip).toContain('4.5V');

    const cap1 = CAPSTONE_PROJECTS.find(c => c.id === 'cap-1');
    const c13 = cap1.checklist.find(i => i.id === 'c1-3');
    expect(c13.text).toContain('R_DS(on)');
    expect(c13.text).toContain('3.3V');
  });

  it('13. calculators.js warns on LDO vIn === vOut and rejects Buck vRef < 0.2V', () => {
    const th = computeThermal({ mode: 'ldo', vin: 3.3, vout: 3.3, iLoad: 0.2, tAmb: 25, thetaJa: 90 });
    expect(th.warning).toBeTruthy();

    const bk = computeBuckConverter({ vin: 12, vout: 3.3, iOut: 1, fSwKhz: 500, vRef: 0.1 });
    expect(bk.valid).toBe(false);
  });

  it('14, 15, 16. shortcuts, radar (lvl-2 + postMortems), theory V-Cut, quiz q-t0-4 & diagram acid trap harmonized', () => {
    const eos = SHORTCUTS_DATA.find(s => s.keys === 'E + O + S');
    expect(eos.kicad).toContain('Drill/Place File Origin');

    progressMeta.stages = CURRICULUM_STAGES;
    appState.completedLabLevels = { 'lvl-2': 85 };
    appState.solvedPostMortems = { 'pm-1': true };
    const radar = computeSkillRadar();
    expect(radar.find(r => r.id === 'pcb_2l').pct).toBeGreaterThan(0);
    expect(radar.find(r => r.id === 'bringup_debug').pct).toBeGreaterThan(0);

    const dfm = BASICS_TOPICS.find(t => t.id === 'dfm_dfa');
    expect(dfm.formula).toContain('MLCC ≥ 2–3mm');

    const q = QUIZ_QUESTIONS.find(x => x.id === 'q-t0-4');
    expect(q.q).toContain('cột 5 lỗ');
    expect(q.options.join(' ')).not.toContain('hàng 5 lỗ');

    const calcSrc = readFileSync(resolve(root, 'src/js/views/calc_view.js'), 'utf-8');
    expect(calcSrc).toContain('r.warning');

    expect(TECH_DIAGRAMS.defect_acid_trap.title).toContain('< 90°');
  });
});
