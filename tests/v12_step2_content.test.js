import { describe, it, expect } from 'vitest';
import { BASICS_TOPICS, DATASHEET_LAB, GLOSSARY_TERMS } from '../src/js/data/theory.js';
import { QUIZ_QUESTIONS, QUIZ_AXES } from '../src/js/data/quiz_bank.js';
import { getTheoryDiagram } from '../src/js/components/tech_diagrams.js';

describe('v12.0 Step 2: Zero-Knowledge-Gap Content & 150-Question Quiz Bank', () => {
  it('expands BASICS_TOPICS to 16 topics covering all 6 critical engineering gaps', () => {
    expect(BASICS_TOPICS.length).toBe(16);
    const ids = BASICS_TOPICS.map(t => t.id);
    for (const reqId of ['grounding', 'esd_protection', 'liion_bms', 'adc_signal', 'power_comm', 'dfm_dfa']) {
      expect(ids).toContain(reqId);
      expect(getTheoryDiagram(reqId), `Diagram missing for ${reqId}`).toBeTruthy();
    }
    for (const t of BASICS_TOPICS) {
      expect(t.name.length).toBeGreaterThan(5);
      expect(t.physics.length).toBeGreaterThan(40);
      expect(t.uses.length).toBeGreaterThanOrEqual(2);
      expect(t.formula.length).toBeGreaterThan(5);
    }
  });

  it('expands DATASHEET_LAB to 6 components and GLOSSARY_TERMS to 70 terms', () => {
    expect(DATASHEET_LAB.length).toBeGreaterThanOrEqual(6);
    const dsIds = DATASHEET_LAB.map(d => d.id);
    expect(dsIds).toContain('ds-tvs');
    expect(dsIds).toContain('ds-charger');
    for (const ds of DATASHEET_LAB) {
      expect(ds.rows.length).toBeGreaterThanOrEqual(4);
    }

    expect(GLOSSARY_TERMS.length).toBe(70);
    const uniqueTerms = new Set(GLOSSARY_TERMS.map(g => g.term));
    expect(uniqueTerms.size).toBe(70);
  });

  it('expands QUIZ_QUESTIONS to 150 balanced, valid questions with unique IDs', () => {
    expect(QUIZ_QUESTIONS.length).toBe(150);
    const validAxes = new Set(QUIZ_AXES.filter(a => a.id !== 'all').map(a => a.id));
    const seenIds = new Set();
    const ansDist = [0, 0, 0, 0];

    for (const q of QUIZ_QUESTIONS) {
      expect(seenIds.has(q.id), `Duplicate quiz id: ${q.id}`).toBe(false);
      seenIds.add(q.id);
      expect(validAxes.has(q.axis), `Invalid axis ${q.axis} on ${q.id}`).toBe(true);
      expect(q.options.length).toBe(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThanOrEqual(3);
      expect(q.q.length).toBeGreaterThan(15);
      expect(q.explain.length).toBeGreaterThan(15);
      ansDist[q.answer] += 1;
    }

    // Balanced A/B/C/D distribution (each within 20% - 30% of 150 = 30..45)
    for (const cnt of ansDist) {
      expect(cnt).toBeGreaterThanOrEqual(30);
      expect(cnt).toBeLessThanOrEqual(45);
    }
  });
});
