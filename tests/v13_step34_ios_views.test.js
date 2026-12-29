import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(process.cwd());

describe('v13.0 Step 3 + Step 4: iPhone Pro Max Lab PCB, Calc & Assessment Redesign', () => {
  it('Tab 3 (Lab PCB) hides redundant desktop toolbar on < lg and provides slide-up DRC & Export Bottom Drawer', () => {
    const lab = readFileSync(resolve(root, 'src/js/views/lab_view.js'), 'utf-8');
    expect(lab).toContain('hidden lg:flex rounded-xl border border-cad-border bg-cad-panel p-3');
    expect(lab).toContain('id="lab-inspector-drawer"');
    expect(lab).toContain('id="lab-inspector-backdrop"');
    expect(lab).toContain('id="btn-open-drc-drawer"');
    expect(lab).toContain('id="btn-close-drc-drawer"');
    expect(lab).toContain('export function setLabDrcDrawer');
    expect(lab).toContain('setLabDrcDrawer(true)');
    expect(lab).toContain('id="mob-btn-3d"');
    expect(lab).toContain('id="btn-toggle-coach-mobile"');
    // Desktop right sidebar & export buttons remain intact
    expect(lab).toContain('lg:col-span-4');
    expect(lab).toContain('id="btn-export-gerber"');
    expect(lab).toContain('id="btn-export-bom"');
    expect(lab).toContain('id="btn-export-cpl"');
  });

  it('Tab 4 (Tính toán) uses 1-row horizontal snap tab strip and Sticky Live Result Strip on mobile', () => {
    const calc = readFileSync(resolve(root, 'src/js/views/calc_view.js'), 'utf-8');
    expect(calc).toContain('id="calc-tab-strip"');
    expect(calc).toContain('flex-nowrap overflow-x-auto snap-x no-scrollbar sm:flex-wrap');
    expect(calc).toContain('id="calc-sticky-result"');
    expect(calc).toContain('id="sticky-ipc-width"');
    expect(calc).toContain('id="sticky-ipc-vdrop"');
    expect(calc).toContain('id="sticky-ipc-power"');
    expect(calc).toContain('id="sticky-th-tj"');
    expect(calc).toContain('id="sticky-imp-w50"');
  });

  it('Tab 5 (Đánh giá) provides mobile Segmented Switch (Phòng thi vs Radar) and >= 48px touch option buttons', () => {
    const ass = readFileSync(resolve(root, 'src/js/views/assessment_view.js'), 'utf-8');
    expect(ass).toContain("let mobileQuizTab = 'exam'");
    expect(ass).toContain('id="quiz-mobile-switch"');
    expect(ass).toContain('data-quiz-mob-tab="exam"');
    expect(ass).toContain('data-quiz-mob-tab="radar"');
    expect(ass).toContain('id="quiz-radar-panel"');
    expect(ass).toContain('min-h-[48px]');
    expect(ass).toContain('min-h-[46px]');
  });
});
