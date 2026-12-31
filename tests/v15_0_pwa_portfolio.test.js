import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatePortfolioHtml } from '../src/js/engine/portfolio_export.js';
import { LAB_LEVELS } from '../src/js/data/lab_levels.js';
import { POSTMORTEM_CASES } from '../src/js/data/postmortem_paths.js';
import { DESIGN_CHALLENGES } from '../src/js/engine/sandbox_sim.js';

const root = resolve(process.cwd());

describe('v15.0 Stage 4: A4 Visual Engineer Portfolio & Smooth PWA Version Update', () => {
  it('generates A4 visual Portfolio PDF/HTML with Radar, 6 Lab PCB levels, 6 Post-Mortem cases, 10 Design Challenges & Certificate', () => {
    const html = generatePortfolioHtml({
      stats: {
        pct: 88, xp: 6400, rankTitle: 'Senior Hardware Engineer',
        doneSteps: 110, totalSteps: 120, doneCapstones: 4, totalCapstones: 5,
        doneDesignChallenges: 10, totalDesignChallenges: 10,
        doneLabLevels: 6, totalLabLevels: 6,
        doneSchBugs: 8, totalSchBugs: 8, donePcbBugs: 5, totalPcbBugs: 5,
        quizBest: 95
      },
      radar: [
        { label: 'Nguyên lý', pct: 92 },
        { label: 'Nguồn', pct: 88 },
        { label: 'PCB Layout', pct: 95 },
        { label: 'SI/PI', pct: 84 },
        { label: 'Đo kiểm', pct: 90 },
        { label: 'DFM/Fab', pct: 86 }
      ],
      fsrsSummary: { avgRetentionPct: 96, masteredCount: 55 },
      streakDays: 21,
      dateStr: '2026-12-29',
      labLevels: LAB_LEVELS.map((lv, i) => ({ num: lv.num, title: lv.title, score: 90 + i })),
      postMortems: POSTMORTEM_CASES.map(pm => ({ code: pm.code, title: pm.title, solved: true })),
      designChallenges: DESIGN_CHALLENGES.map(dc => ({ id: dc.id, title: dc.title, solved: true })),
      capstoneStatus: { completedCount: 4, total: 4, pct: 100, isCertified: true }
    });

    expect(html).toContain('@page { size: A4');
    expect(html).toContain('AltiumLab Academy v16.2');
    expect(html).toContain('<svg viewBox="0 0 300 246"');
    expect(html).toContain('6 Màn Phòng Lab PCB CAD');
    expect(html).toContain('6 Ca Chết mạch Thực tế');
    expect(html).toContain('10 Thử thách Thiết kế Tự chấm');
    expect(html).toContain('CHỨNG CHỈ MINI DỰ ÁN ĐÃ MỞ KHÓA');
    expect(html).toContain('90/100');
  });

  it('wires PWA update notification banner and SKIP_WAITING reload flow for iOS & GitHub Pages', () => {
    const idx = readFileSync(resolve(root, 'index.html'), 'utf-8');
    expect(idx).toContain('id="pwa-update-banner"');
    expect(idx).toContain('Đã có bản cập nhật mới — Chạm để tải lại');
    expect(idx).toContain('id="btn-pwa-reload"');

    const mn = readFileSync(resolve(root, 'src/js/main.js'), 'utf-8');
    expect(mn).toContain('showPwaUpdateBanner');
    expect(mn).toContain("type: 'SKIP_WAITING'");
    expect(mn).toContain('controllerchange');
    expect(mn).toContain('visibilitychange');

    const vc = readFileSync(resolve(root, 'vite.config.js'), 'utf-8');
    expect(vc).toContain('altiumlab-v16.2-');
    expect(vc).toContain("event.data.type === 'SKIP_WAITING'");
  });
});
