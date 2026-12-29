import { describe, it, expect } from 'vitest';
import { QUIZ_QUESTIONS } from '../src/js/data/quiz_bank.js';
import { shuffleQuestionOptions } from '../src/js/views/assessment_view.js';
import { decodeSmdResistor } from '../src/js/engine/sandbox_sim.js';
import { computeBuckConverter, computeMicrostripImpedance, computeIpc2221 } from '../src/js/engine/calculators.js';
import { generateGerberZip } from '../src/js/engine/fab_export.js';
import { LAB_LEVELS } from '../src/js/data/lab_levels.js';

describe('v11.0 Step 1 & Step 2: Quiz Balance, EIA-96, Buck DCM/ESR, Solder Mask & 7-Layer Gerber ZIP', () => {
  it('balances static quiz answer distribution across A/B/C/D and shuffles safely at runtime', () => {
    const dist = { 0: 0, 1: 0, 2: 0, 3: 0 };
    for (const q of QUIZ_QUESTIONS) dist[q.answer] += 1;
    expect(dist[0]).toBeGreaterThanOrEqual(24);
    expect(dist[1]).toBeGreaterThanOrEqual(24);
    expect(dist[2]).toBeGreaterThanOrEqual(24);
    expect(dist[3]).toBeGreaterThanOrEqual(24);

    const sample = QUIZ_QUESTIONS[0];
    const correctText = sample.options[sample.answer];
    const shuffled = shuffleQuestionOptions(sample, () => 0.1);
    expect(shuffled.options[shuffled.answer]).toBe(correctText);
    expect(shuffled.options.length).toBe(sample.options.length);
  });

  it('decodes EIA-96 1% SMD resistor codes accurately', () => {
    const r1 = decodeSmdResistor('01C');
    expect(r1.valid).toBe(true);
    expect(r1.ohms).toBe(10000);
    expect(r1.standard).toBe('EIA-96');

    const r2 = decodeSmdResistor('68X');
    expect(r2.valid).toBe(true);
    expect(r2.ohms).toBeCloseTo(49.9, 1);

    const r3 = decodeSmdResistor('47B');
    expect(r3.valid).toBe(true);
    expect(r3.ohms).toBe(3010);
  });

  it('computes Buck DCM warning, ESR ripple, Solder Mask Z0 drop, and IPC-2152 note', () => {
    const dcm = computeBuckConverter({ vin: 12, vout: 5, iOut: 0.1, fSwKhz: 500, esrMohm: 50, lFixedUh: 10 });
    expect(dcm.valid).toBe(true);
    expect(dcm.mode).toBe('DCM');
    expect(dcm.dcmWarning).toBeTruthy();
    expect(dcm.vRippleEsrMv).toBeGreaterThan(0);
    expect(dcm.vRippleTotalMv).toBeCloseTo(dcm.vRippleCapMv + dcm.vRippleEsrMv, 1);

    const ccm = computeBuckConverter({ vin: 12, vout: 5, iOut: 2.0, fSwKhz: 500, esrMohm: 30 });
    expect(ccm.mode).toBe('CCM');
    expect(ccm.dcmWarning).toBeNull();

    const ms = computeMicrostripImpedance({ targetZ0: 50, targetZdiff: 90, hMm: 0.21, er: 4.6 });
    expect(ms.z0WithMask).toBeLessThan(50);
    expect(ms.maskDropOhm).toBeGreaterThan(0);

    const ipc = computeIpc2221({ I: 2, dT: 10, oz: 1, layer: 'external', lengthMm: 50, tAmb: 25 });
    expect(ipc.ipc2152Note).toContain('IPC-2152');
  });

  it('generates a valid single-file 7-layer JLCPCB Gerber ZIP archive', () => {
    const comps = LAB_LEVELS[0].createComponents();
    const traces = [
      { id: 't1', net: '5V', layer: 'top', widthMil: 25, points: [{ x: 120, y: 180 }, { x: 240, y: 180 }] },
      { id: 't2', net: 'GND', layer: 'bot', widthMil: 20, points: [{ x: 120, y: 220 }, { x: 240, y: 220 }] }
    ];
    const vias = [{ x: 240, y: 180, net: '5V' }];
    const zip = generateGerberZip(comps, traces, vias, 'testboard');

    expect(zip.fileNames).toEqual([
      'testboard-TopCopper.gtl',
      'testboard-BottomCopper.gbl',
      'testboard-BoardOutline.gko',
      'testboard-TopSolderMask.gts',
      'testboard-BottomSolderMask.gbs',
      'testboard-TopSilkscreen.gto',
      'testboard-Drill.drl'
    ]);
    // Verify PK\x03\x04 local file header magic bytes
    expect(zip.bytes[0]).toBe(0x50);
    expect(zip.bytes[1]).toBe(0x4b);
    expect(zip.bytes[2]).toBe(0x03);
    expect(zip.bytes[3]).toBe(0x04);
    expect(zip.stats.layerCount).toBe(7);
  });
});
