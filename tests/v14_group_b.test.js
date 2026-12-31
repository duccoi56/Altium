import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PROJECT_PATHS, POSTMORTEM_CASES } from '../src/js/data/postmortem_paths.js';
import { CURRICULUM_STAGES } from '../src/js/data/roadmap.js';

const root = resolve(process.cwd());

describe('v14.0 Group B: Interactive Lab DRC, Post-Mortem Cases, Project Paths & Flashcards', () => {
  it('provides 3 valid Project-Based Paths pointing to real curriculum stages', () => {
    expect(PROJECT_PATHS.length).toBe(3);
    const validStageNums = new Set(CURRICULUM_STAGES.map(s => s.num));
    for (const pp of PROJECT_PATHS) {
      expect(pp.stageNums.length).toBeGreaterThanOrEqual(5);
      for (const sn of pp.stageNums) {
        expect(validStageNums.has(sn)).toBe(true);
      }
    }
  });

  it('provides 6 real-world Post-Mortem Board Failure cases with valid answers & root causes', () => {
    expect(POSTMORTEM_CASES.length).toBe(6);
    for (const c of POSTMORTEM_CASES) {
      expect(c.options.length).toBe(4);
      expect(c.answer).toBeGreaterThanOrEqual(0);
      expect(c.answer).toBeLessThan(c.options.length);
      expect(c.rootCause.length).toBeGreaterThan(40);
    }
  });

  it('wires Click-to-Highlight DRC, Net Progress pill, and 1-Tap/Swipe Flashcards in views', () => {
    const lab = readFileSync(resolve(root, 'src/js/views/lab_view.js'), 'utf-8');
    const rm = readFileSync(resolve(root, 'src/js/views/roadmap_view.js'), 'utf-8');
    const ass = readFileSync(resolve(root, 'src/js/views/assessment_view.js'), 'utf-8');

    expect(lab).toContain('id="lab-net-progress"');
    expect(lab).toContain('setLabDrcDrawer(false)');
    expect(lab).toContain('Đang soi lỗi DRC:');
    expect(lab).toContain('navigator.vibrate');

    expect(rm).toContain('id="project-paths-strip"');
    expect(rm).toContain('id="btn-toggle-postmortem"');
    expect(rm).toContain('id="postmortem-lab-panel"');

    expect(ass).toContain('id="flashcard-panel"');
    expect(ass).toContain('id="flashcard-stage"');
    expect(ass).toContain('data-quiz-mob-tab="flashcard"');
    expect(ass).toContain('id="btn-fc-good"');
    expect(ass).toContain('touchstart');
  });
});
