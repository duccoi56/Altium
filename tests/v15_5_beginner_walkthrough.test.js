import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { SCHEMATIC_SHEETS } from '../src/js/data/schematics.js';

const ROOT = path.resolve(process.cwd());
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('v15.5 — Beginner Walkthrough, Anti-Overload Hub & Block-by-Block Schematic Reader', () => {
  it('collapses Capstone Flow and Project Paths behind a compact 2-button drawer bar on Tab 1', () => {
    const roadmap = read('src/js/views/roadmap_view.js');
    expect(roadmap).toContain('activeHubDrawer');
    expect(roadmap).toContain('id="hub-extra-toggle-bar"');
    expect(roadmap).toContain('id="btn-hub-capstone"');
    expect(roadmap).toContain('id="btn-hub-paths"');
    expect(roadmap).toContain('id="capstone-flow-card"');
    expect(roadmap).toContain('id="project-paths-strip"');
  });

  it('adds live Guided Interactive Walkthrough on Tab 2 Live Sandbox', () => {
    const sch = read('src/js/views/schematic_view.js');
    expect(sch).toContain('getSandboxWalkthroughSteps');
    expect(sch).toContain('renderSandboxWalkthroughHtml');
    expect(sch).toContain('id="sandbox-walkthrough-bar"');
    expect(sch).toContain('id="btn-toggle-sb-guide"');
  });

  it('adds Block-by-Block Schematic Reader filter bar with SVG dimming on Tab 2', () => {
    const sch = read('src/js/views/schematic_view.js');
    expect(sch).toContain('activeSchBlock');
    expect(sch).toContain('id="sch-block-filter-bar"');
    expect(sch).toContain('sch-block-btn');
    expect(sch).toContain('0.16');
  });

  it('ensures every interactive schematic sheet has >= 2 distinct functional blocks', () => {
    expect(SCHEMATIC_SHEETS.length).toBeGreaterThanOrEqual(6);
    for (const sheet of SCHEMATIC_SHEETS) {
      const blocks = new Set(Object.values(sheet.components || {}).map((c) => c.block).filter(Boolean));
      expect(blocks.size, `Sheet ${sheet.id} should have >= 2 blocks`).toBeGreaterThanOrEqual(2);
    }
  });

  it('upgrades PCB Lab Guided Walkthrough to cover all 6 levels universally', () => {
    const lab = read('src/js/views/lab_view.js');
    expect(lab).toContain('getWalkthroughStepsForLevel');
    for (const lvlId of ['lvl-1', 'lvl-2', 'lvl-3', 'lvl-4', 'lvl-5', 'lvl-sandbox']) {
      expect(lab).toContain(lvlId);
    }
    expect(lab).toContain('id="lvl1-coach-bar"');
    expect(lab).toContain('id="lvl1-coach-steps"');
  });
});
