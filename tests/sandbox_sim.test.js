import { describe, it, expect } from 'vitest';
import {
  simulateDcLed,
  decodeResistorColor4,
  decodeSmdResistor,
  decodeCapCode,
  convertUnit,
  simulateRcFilterBode,
  DESIGN_CHALLENGES
} from '../src/js/engine/sandbox_sim.js';

describe('sandbox_sim engine', () => {
  it('simulates DC LED circuit states (optimal vs overcurrent)', () => {
    const ok = simulateDcLed({ vSupply: 5, rOhm: 330 });
    expect(ok.status).toBe('optimal');
    expect(ok.iMa).toBeCloseTo(9.09, 1);

    const burned = simulateDcLed({ vSupply: 12, rOhm: 10 });
    expect(burned.iMa).toBeGreaterThan(100);
    expect(burned.status).not.toBe('optimal');
  });

  it('decodes 4-band resistor colors, SMD codes, and ceramic cap codes', () => {
    expect(decodeResistorColor4('brown', 'black', 'red', 'gold')).toEqual({ ohms: 1000, tolPct: 5 });
    expect(decodeSmdResistor('103').ohms).toBe(10000);
    expect(decodeSmdResistor('4R7').ohms).toBeCloseTo(4.7, 4);
    expect(decodeCapCode('104').nf).toBeCloseTo(100, 4);
  });

  it('converts engineering units and computes RC Bode response at cutoff frequency', () => {
    const conv = convertUnit('cap', 100, 'nF');
    expect(conv.uF).toBeCloseTo(0.1, 6);
    expect(conv.pF).toBeCloseTo(100000, 1);

    const bode = simulateRcFilterBode({ mode: 'lowpass', rOhm: 1000, cNf: 100, fTestHz: 1591.55 });
    expect(bode.fc).toBeCloseTo(1591.55, 1);
    expect(bode.atTest.db).toBeCloseTo(-3.01, 0);
  });

  it('loads all 10 physics-graded design challenges', () => {
    expect(DESIGN_CHALLENGES.length).toBe(10);
  });
});
