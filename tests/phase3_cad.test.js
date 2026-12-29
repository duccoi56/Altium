import { describe, it, expect } from 'vitest';
import {
  generateBomCsv,
  generateCplCsv,
  generateGerberBundle,
  computeMaxComponentHeightMm
} from '../src/js/engine/fab_export.js';
import { analyzeSignalIntegrity } from '../src/js/engine/drc_engine.js';
import { LAB_LEVELS } from '../src/js/data/lab_levels.js';
import { createDefaultState } from '../src/js/store.js';

describe('Phase 3 (v9.0) CAD Pro, Manufacturing Export & Signal Integrity', () => {
  it('includes Level 6 Free Sandbox Pro in LAB_LEVELS', () => {
    const sandbox = LAB_LEVELS.find((l) => l.id === 'lvl-sandbox');
    expect(sandbox).toBeDefined();
    expect(sandbox.createComponents().length).toBeGreaterThanOrEqual(3);
  });

  it('generates valid JLCPCB BOM CSV, CPL CSV, and RS-274X Gerber + Excellon Drill', () => {
    const comps = LAB_LEVELS[0].createComponents();
    const traces = [
      { id: 't1', net: '5V', layer: 'top', widthMil: 25, points: [{ x: 120, y: 180 }, { x: 240, y: 180 }] }
    ];
    const vias = [{ x: 240, y: 180, net: '5V' }];

    const bom = generateBomCsv(comps, 'TestBoard');
    expect(bom).toContain('Comment,Designator,Footprint,Quantity,LCSC Part #');

    const cpl = generateCplCsv(comps);
    expect(cpl).toContain('Designator,Mid X,Mid Y,Layer,Rotation');
    expect(cpl).toContain('mm,');

    const bundle = generateGerberBundle(comps, traces, vias, 'top');
    expect(bundle.gerber).toContain('%MOMM*%');
    expect(bundle.gerber).toContain('%FSLAX44Y44*%');
    expect(bundle.gerber).toContain('M02*');
    expect(bundle.drill).toContain('M48');
    expect(bundle.drill).toContain('M30');
    expect(bundle.stats.tracesCount).toBe(1);
    expect(bundle.stats.viasCount).toBe(1);
  });

  it('detects acute-angle Acid Traps (< 85 deg) and computes Differential Pair skew', () => {
    const traces = [
      // Sharp 45-degree hairpin acid trap
      { id: 't-acid', net: 'SIG', layer: 'top', points: [{ x: 100, y: 100 }, { x: 150, y: 100 }, { x: 120, y: 130 }] },
      // USB diff pair with skew
      { id: 't-dp', net: 'USB_DP', layer: 'top', points: [{ x: 100, y: 200 }, { x: 200, y: 200 }] },
      { id: 't-dm', net: 'USB_DM', layer: 'top', points: [{ x: 100, y: 220 }, { x: 260, y: 220 }] }
    ];
    const si = analyzeSignalIntegrity(traces);
    expect(si.acidTraps.length).toBe(1);
    expect(si.acidTraps[0].angleDeg).toBeLessThan(85);
    expect(si.diffPairs.length).toBe(1);
    expect(si.diffPairs[0].skewMm).toBeGreaterThan(0);
  });

  it('computes 3D max component height and defaults edaMode to both', () => {
    const z = computeMaxComponentHeightMm(LAB_LEVELS[0].createComponents());
    expect(z.maxHeightMm).toBeGreaterThan(0);
    expect(z.totalStackMm).toBeCloseTo(z.maxHeightMm + 1.6, 2);
    expect(createDefaultState().edaMode).toBe('both');
  });
});
