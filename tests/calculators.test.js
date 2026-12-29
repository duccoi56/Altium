import { describe, it, expect } from 'vitest';
import {
  nearestE24Resistor,
  formatOhm,
  computeVoltageDivider,
  computeLedResistor,
  computeRcFilter,
  computeIpc2221,
  computeViaCurrent,
  computeThermal,
  computeOpAmp,
  computeBuckConverter,
  microstripZ0,
  computeMicrostripImpedance,
  computeCrystalLoadCaps
} from '../src/js/engine/calculators.js';

describe('calculators engine', () => {
  it('snaps resistors to standard E24 values', () => {
    expect(nearestE24Resistor(310, 'ceil')).toBe(330);
    expect(nearestE24Resistor(330, 'ceil')).toBe(330);
    expect(formatOhm(4700)).toContain('4.7');
  });

  it('computes voltage divider accurately', () => {
    const res = computeVoltageDivider({ vin: 12, r1K: 10, r2K: 10 });
    expect(res.valid).toBe(true);
    expect(res.vout).toBeCloseTo(6, 5);
    expect(res.currMa).toBeCloseTo(0.6, 5);
    expect(res.rthK).toBeCloseTo(5, 5);
  });

  it('computes LED current-limiting resistor and power', () => {
    const res = computeLedResistor({ vcc: 5, vf: 2, mA: 10 });
    expect(res.valid).toBe(true);
    expect(res.rCalc).toBeCloseTo(300, 4);
    expect(res.rStd).toBe(300);
    expect(res.pMw).toBeCloseTo(30, 4);
  });

  it('computes RC low-pass cutoff frequency fc = 1 / (2*pi*R*C)', () => {
    const res = computeRcFilter({ rK: 1, cNf: 100 });
    expect(res.tauMs).toBeCloseTo(0.1, 6);
    expect(res.fcHz).toBeCloseTo(1591.55, 1);
  });

  it('computes IPC-2221 trace width wider for internal layers than external', () => {
    const ext = computeIpc2221({ I: 2, dT: 10, oz: 1, layer: 'external', lengthMm: 50, tAmb: 25 });
    const intl = computeIpc2221({ I: 2, dT: 10, oz: 1, layer: 'internal', lengthMm: 50, tAmb: 25 });
    expect(ext.widthMil).toBeGreaterThan(25);
    expect(intl.widthMil).toBeGreaterThan(ext.widthMil);
    expect(ext.tOp).toBe(35);
    expect(ext.vDrop).toBeGreaterThan(0);
  });

  it('computes via current capacity, thermal rise, Op-Amp, and Buck converter', () => {
    const via = computeViaCurrent({ drillMm: 0.3, platingUm: 25, dT: 10 });
    expect(via.maxAmp).toBeGreaterThan(1.0);
    expect(via.resistanceOhm).toBeGreaterThan(0);

    const therm = computeThermal({ mode: 'ldo', vin: 12, vout: 3.3, iLoad: 0.5 });
    expect(therm.pLossW).toBeCloseTo(4.35, 2);
    expect(therm.status).toBe('danger');

    const op = computeOpAmp({ topo: 'noninv', targetGain: 10, r1K: 10, vInMv: 100 });
    expect(op.actualGain).toBeCloseTo(10.1, 1);
    expect(op.r2StdOhm).toBe(91000);

    const buck = computeBuckConverter({ vin: 12, vout: 5, iOut: 2, fSwKhz: 500 });
    expect(buck.valid).toBe(true);
    expect(buck.duty).toBeCloseTo(5 / 12, 2);
    expect(buck.lStdUh).toBe(10);
  });

  it('converges microstrip impedance Z0 and crystal load caps', () => {
    const imp = computeMicrostripImpedance({ targetZ0: 50, targetZdiff: 90, hMm: 0.21, er: 4.6 });
    expect(microstripZ0(imp.wSingleMm, 0.21, 4.6).z0).toBeCloseTo(50, 0);
    expect(imp.zDiffActual).toBeCloseTo(90, 0);

    const xtal = computeCrystalLoadCaps({ cLoadPf: 12, cStrayPf: 4 });
    expect(xtal.cExactPf).toBeCloseTo(16, 4);
    expect(xtal.cStdPf).toBe(15);
  });
});
