import { describe, it, expect } from 'vitest';
import {
  computeRetrievability,
  normalizeFsrsCard,
  scheduleFsrsCard,
  computeFsrsSummary,
  buildDailyMicroDrill
} from '../src/js/engine/fsrs_engine.js';
import { generatePortfolioHtml } from '../src/js/engine/portfolio_export.js';
import { QUIZ_QUESTIONS } from '../src/js/data/quiz_bank.js';

describe('Phase 4 (v10.0) FSRS Adaptive Scheduler, Micro-Drill & Portfolio PDF', () => {
  it('computes FSRS power-law retrievability decay accurately', () => {
    expect(computeRetrievability(0, 10)).toBeCloseTo(1.0, 5);
    expect(computeRetrievability(10, 10)).toBeCloseTo(0.9, 2);
    expect(computeRetrievability(90, 10)).toBeCloseTo(0.5, 2);
  });

  it('migrates legacy Leitner cards and schedules Good vs Again intervals', () => {
    const now = 1_700_000_000_000;
    const migrated = normalizeFsrsCard({ box: 3, lapses: 1, nextReview: now }, now);
    expect(migrated.stability).toBeGreaterThan(2);

    const good = scheduleFsrsCard(null, 3, now);
    expect(good.stability).toBeGreaterThanOrEqual(2);
    expect(good.intervalDays).toBeGreaterThanOrEqual(1);

    const again = scheduleFsrsCard(good, 1, now + 86400000);
    expect(again.lapses).toBe(1);
    expect(again.stability).toBeLessThan(good.stability);
  });

  it('self-heals corrupted NaN FSRS cards without propagating NaN', () => {
    const now = 1_700_000_000_000;
    const healed = scheduleFsrsCard({ stability: NaN, difficulty: NaN, reps: NaN, lapses: NaN, lastSeen: NaN, nextReview: NaN }, 3, now);
    for (const key of ['stability', 'difficulty', 'reps', 'lapses', 'box', 'intervalDays', 'lastSeen', 'nextReview']) {
      expect(Number.isFinite(healed[key])).toBe(true);
    }
    expect(healed.stability).toBeGreaterThanOrEqual(1);
    expect(healed.difficulty).toBeGreaterThanOrEqual(1);
  });

  it('builds a 5-question Daily Micro-Drill prioritizing overdue FSRS cards', () => {
    const now = Date.now();
    const srsCards = {
      [QUIZ_QUESTIONS[0].id]: { stability: 1, difficulty: 7, reps: 1, lapses: 2, box: 1, lastSeen: now - 5 * 86400000, nextReview: now - 86400000 }
    };
    const drill = buildDailyMicroDrill(QUIZ_QUESTIONS, srsCards, 5, now);
    expect(drill.length).toBe(5);
    expect(drill[0].id).toBe(QUIZ_QUESTIONS[0].id);

    const sum = computeFsrsSummary(srsCards, now);
    expect(sum.totalTracked).toBe(1);
    expect(sum.dueCount).toBe(1);
  });

  it('generates print-ready A4 Engineer Portfolio HTML with embedded SVG Skill Radar', () => {
    const html = generatePortfolioHtml({
      stats: {
        pct: 72, xp: 4200, rankTitle: 'Mid-Level Hardware Engineer',
        doneSteps: 90, totalSteps: 120, doneCapstones: 3, totalCapstones: 5,
        doneDesignChallenges: 8, totalDesignChallenges: 10,
        doneLabLevels: 5, totalLabLevels: 6,
        doneSchBugs: 7, totalSchBugs: 8, donePcbBugs: 4, totalPcbBugs: 5,
        quizBest: 88
      },
      radar: [
        { label: 'Nguyên lý', pct: 85 },
        { label: 'Nguồn', pct: 75 },
        { label: 'PCB', pct: 90 }
      ],
      fsrsSummary: { avgRetentionPct: 92, masteredCount: 34 },
      streakDays: 14,
      dateStr: '2026-12-29'
    });
    expect(html).toContain('@page { size: A4');
    expect(html).toContain('<svg viewBox="0 0 300 246"');
    expect(html).toContain('Mid-Level Hardware Engineer');
    expect(html).toContain('4200 XP');
  });
});
