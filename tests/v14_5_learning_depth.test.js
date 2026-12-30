import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DATASHEET_LAB } from '../src/js/data/theory.js';
import { CAPSTONE_FLOW, getCapstoneFlowStatus } from '../src/js/data/capstone_flow.js';

const root = resolve(process.cwd());

describe('v14.5 Stage 3: Datasheet Interactive Annotator, End-to-End Capstone Flow & Daily 3-Minute Routine', () => {
  it('includes all 6 core ICs in DATASHEET_LAB with interactive symbols, practical notes, and Tab 4 calculator links', () => {
    const ids = DATASHEET_LAB.map(d => d.id);
    for (const coreId of ['ds-ldo', 'ds-mosfet', 'ds-stm32', 'ds-esp32', 'ds-mp1584', 'ds-tvs']) {
      expect(ids).toContain(coreId);
      const item = DATASHEET_LAB.find(d => d.id === coreId);
      expect(item.rows.length).toBeGreaterThanOrEqual(4);
      for (const r of item.rows) {
        expect(r.symbol).toBeTruthy();
        expect(r.calcSub).toMatch(/^tab:/);
        expect(r.practical).toBeTruthy();
      }
    }
  });

  it('wires clickable Datasheet Interactive Annotator table & Tab 4 calculator jump in schematic_view.js', () => {
    const sv = readFileSync(resolve(root, 'src/js/views/schematic_view.js'), 'utf-8');
    expect(sv).toContain('id="ds-interactive-table"');
    expect(sv).toContain('id="ds-annotator-panel"');
    expect(sv).toContain('ds-param-cell');
    expect(sv).toContain('id="btn-ds-jump-calc"');
    expect(sv).toContain("switchView('calculators'");
  });

  it('tracks 4-step End-to-End Capstone Flow and unlocks Mini Project Certificate when steps 1-3 complete', () => {
    expect(CAPSTONE_FLOW.steps.length).toBe(4);
    const empty = getCapstoneFlowStatus({});
    expect(empty.completedCount).toBe(0);
    expect(empty.isCertified).toBe(false);

    const partial = getCapstoneFlowStatus({
      solvedDesignChallenges: { 'dc-1': true },
      completedLabLevels: { 'lvl-3': 92 }
    });
    expect(partial.stepsDone['cap-step-1']).toBe(true);
    expect(partial.stepsDone['cap-step-3']).toBe(true);
    expect(partial.isCertified).toBe(false);

    const certified = getCapstoneFlowStatus({
      solvedDesignChallenges: { 'dc-1': true },
      solvedSchBugs: { 'bug-1': true },
      completedLabLevels: { 'lvl-3': 95 }
    });
    expect(certified.completedCount).toBe(4);
    expect(certified.pct).toBe(100);
    expect(certified.isCertified).toBe(true);
  });

  it('wires Daily 3-Minute Routine, Capstone Flow card, Flashcards jump, and Profile Certificate badge', () => {
    const rv = readFileSync(resolve(root, 'src/js/views/roadmap_view.js'), 'utf-8');
    expect(rv).toContain('id="daily-routine-card"');
    expect(rv).toContain('id="btn-daily-stage"');
    expect(rv).toContain('id="btn-daily-flashcards"');
    expect(rv).toContain('id="btn-daily-postmortem"');
    expect(rv).toContain('id="capstone-flow-card"');

    const mn = readFileSync(resolve(root, 'src/js/main.js'), 'utf-8');
    expect(mn).toContain('id="profile-capstone-cert"');
    expect(mn).toContain('handleAssessmentSubAction');

    const av = readFileSync(resolve(root, 'src/js/views/assessment_view.js'), 'utf-8');
    expect(av).toContain('export function handleAssessmentSubAction');
  });
});
