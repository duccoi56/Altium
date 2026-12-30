import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getDrcFixHint, inspectNetMetrics } from '../src/js/engine/drc_engine.js';
import { LAB_LEVELS } from '../src/js/data/lab_levels.js';

const root = resolve(process.cwd());

describe('v14.2 Stage 2: Mini-Altium PCB Lab Pro (DRC Auto-Pan + Hints, Net Inspector, 3D Presets)', () => {
  it('provides actionable Vietnamese physical-rule fix hints for all DRC error types', () => {
    expect(getDrcFixHint({ type: 'Clearance Violation', msg: 'Khe hở nhỏ' })).toContain('6 mil');
    expect(getDrcFixHint({ type: 'Short-Circuit', msg: 'Chập mạch' })).toContain('Via');
    expect(getDrcFixHint({ type: 'Un-Routed Net', msg: 'Chưa nối GND' })).toContain('Phủ GND');
    expect(getDrcFixHint({ type: 'Return Path Violation', msg: 'Cắt khe GND' })).toContain('L2 GND');
    expect(getDrcFixHint({ type: 'RF Keepout Violation', msg: 'Xâm lấn Anten' })).toContain('2.4 GHz');
    expect(getDrcFixHint({ type: 'Keep-Out Violation', msg: 'Sát mép bo' })).toContain('Keep-Out');
  });

  it('computes Pad Net Inspector length (mm) and warns when a power net trace is < 20 mil', () => {
    const lvl1 = LAB_LEVELS[0];
    const thinPowerTraces = [
      { net: '+5V', layer: 'top', widthMil: 12, points: [{ x: 100, y: 100 }, { x: 180, y: 100 }] }
    ];
    const warnRes = inspectNetMetrics(lvl1.createComponents(), thinPowerTraces, [], '+5V');
    expect(warnRes.net).toBe('+5V');
    expect(warnRes.padCount).toBeGreaterThanOrEqual(2);
    expect(warnRes.totalLengthMm).toBeGreaterThan(0);
    expect(warnRes.isPowerNet).toBe(true);
    expect(warnRes.widthWarn).toBe(true);
    expect(warnRes.warningMsg).toContain('< 20 mil');

    const thickPowerTraces = [
      { net: '+5V', layer: 'top', widthMil: 25, points: [{ x: 100, y: 100 }, { x: 180, y: 100 }] }
    ];
    const safeRes = inspectNetMetrics(lvl1.createComponents(), thickPowerTraces, [], '+5V');
    expect(safeRes.widthWarn).toBe(false);

    const signalTraces = [
      { net: 'LED_A', layer: 'top', widthMil: 12, points: [{ x: 100, y: 100 }, { x: 160, y: 100 }] }
    ];
    const sigRes = inspectNetMetrics(lvl1.createComponents(), signalTraces, [], 'LED_A');
    expect(sigRes.isPowerNet).toBe(false);
    expect(sigRes.widthWarn).toBe(false);
  });

  it('wires DRC Auto-Pan, Fix Hint card, Net Inspector HUD, and 3D 1-tap presets in lab_view.js', () => {
    const lv = readFileSync(resolve(root, 'src/js/views/lab_view.js'), 'utf-8');
    expect(lv).toContain('export function panToBoardPoint');
    expect(lv).toContain('export function focusDrcError');
    expect(lv).toContain('id="lab-drc-hint-card"');
    expect(lv).toContain('btn-drc-hint');
    expect(lv).toContain('Gợi ý cách sửa');
    expect(lv).toContain('id="lab-net-inspector-pill"');
    expect(lv).toContain('export function updateNetInspectorHud');
    expect(lv).toContain('id="lab-3d-presets"');
    expect(lv).toContain('id="btn-3d-top"');
    expect(lv).toContain('id="btn-3d-bottom"');
    expect(lv).toContain('id="btn-3d-iso"');
    expect(lv).toContain('export function set3DPreset');
    expect(lv).toContain('pcb.orbitVelYaw');
  });

  it('renders inspectedNet highlights, DRC focus crosshair, and sharper 3D details', () => {
    const ren = readFileSync(resolve(root, 'src/js/views/lab/lab_renderer.js'), 'utf-8');
    expect(ren).toContain('pcb.inspectedNet');
    expect(ren).toContain('auto-pan focus halo');

    const p3d = readFileSync(resolve(root, 'src/js/engine/pcb_3d.js'), 'utf-8');
    expect(p3d).toContain('Soft ambient board drop shadow');
    expect(p3d).toContain("cType === 'IC'");
  });
});
