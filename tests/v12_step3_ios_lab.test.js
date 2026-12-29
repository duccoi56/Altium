import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('v12.0 Step 3: iPhone Pro Max / iOS Safari PCB Lab UX', () => {
  const labSrc = fs.readFileSync(path.resolve('src/js/views/lab_view.js'), 'utf-8');
  const cssSrc = fs.readFileSync(path.resolve('src/styles/main.css'), 'utf-8');

  it('provides 44px Apple HIG Mobile CAD Thumb Dock with all 7 core controls', () => {
    expect(labSrc).toContain('id="lab-mobile-dock"');
    for (const id of ['mob-tool-select', 'mob-tool-route', 'mob-tap-route', 'mob-rotate', 'mob-via', 'mob-undo', 'mob-drc']) {
      expect(labSrc).toContain(`id="${id}"`);
    }
    expect(labSrc).toContain('min-h-[44px]');
  });

  it('supports Fullscreen CAD mode with iOS safe-area insets and 3x Retina DPR', () => {
    expect(labSrc).toContain('export function toggleLabFullscreen');
    expect(labSrc).toContain('id="btn-lab-fullscreen"');
    expect(labSrc).toContain('Math.min(3, window.devicePixelRatio || 1)');
    expect(labSrc).toContain("addEventListener('gesturestart'");
    expect(cssSrc).toContain('#lab-cad-stage.lab-fullscreen-active');
    expect(cssSrc).toContain('env(safe-area-inset-top)');
    expect(cssSrc).toContain('env(safe-area-inset-bottom)');
    expect(cssSrc).toContain('overscroll-behavior: contain');
  });
});
