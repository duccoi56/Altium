import { describe, it, expect } from 'vitest';
import {
  getPadWorldPos,
  distPtToSeg,
  segmentsIntersect,
  distSegToSeg,
  traceLengthPx,
  computeConnectivityData
} from '../src/js/engine/cad_geometry.js';
import { runDrcEngine } from '../src/js/engine/drc_engine.js';
import { LAB_LEVELS } from '../src/js/data/lab_levels.js';

describe('cad_geometry & drc_engine', () => {
  it('transforms pad coordinates with 90-degree rotation', () => {
    const comp = { x: 100, y: 200, rot: 90 };
    const pad = { dx: 10, dy: 0 };
    const pos = getPadWorldPos(comp, pad);
    expect(pos.x).toBeCloseTo(100, 5);
    expect(pos.y).toBeCloseTo(210, 5);
  });

  it('computes distances and segment intersections accurately', () => {
    expect(distPtToSeg(5, 5, 0, 0, 10, 0)).toBeCloseTo(5, 5);
    const cross = segmentsIntersect(0, 0, 10, 10, 0, 10, 10, 0);
    expect(cross.hit).toBe(true);
    expect(cross.x).toBeCloseTo(5, 5);
    expect(cross.y).toBeCloseTo(5, 5);
    expect(segmentsIntersect(0, 0, 10, 0, 0, 5, 10, 5).hit).toBe(false);
    expect(distSegToSeg({ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 4 }, { x: 10, y: 4 }).dist).toBeCloseTo(4, 5);
  });

  it('computes trace length and detects crossing short circuit on same layer in DRC', () => {
    const tr = { points: [{ x: 0, y: 0 }, { x: 30, y: 0 }, { x: 30, y: 40 }] };
    expect(traceLengthPx(tr)).toBeCloseTo(70, 5);

    const lvl1 = LAB_LEVELS[0];
    const comps = lvl1.createComponents();
    const conn = computeConnectivityData(comps, [], [], { gndPourActive: false });
    expect(conn.unroutedPairs.length).toBeGreaterThan(0);
    expect(conn.totalNets).toBeGreaterThan(0);

    const shortTraces = [
      { id: 't1', net: '5V', layer: 'top', widthMil: 12, points: [{ x: 200, y: 150 }, { x: 260, y: 210 }] },
      { id: 't2', net: 'GND', layer: 'top', widthMil: 12, points: [{ x: 200, y: 210 }, { x: 260, y: 150 }] }
    ];
    const drc = runDrcEngine(comps, shortTraces, [], { gndPourActive: false });
    expect(drc.errors.length).toBeGreaterThan(0);
  });
});
