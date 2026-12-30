import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(process.cwd());

describe('v14.1 Stage 1: Mobile Above-the-Fold, Light Mode Sync, Touch Targets & Bottom Pill Toast', () => {
  it('converts PCB Bug Hunt (5 cases) and Design Challenges (10 cases) to 1-row snap-x strips on < lg', () => {
    const bugHunt = readFileSync(resolve(root, 'src/js/views/lab/lab_bughunt.js'), 'utf-8');
    const calc = readFileSync(resolve(root, 'src/js/views/calc_view.js'), 'utf-8');

    expect(bugHunt).toContain('id="pcb-bughunt-strip"');
    expect(bugHunt).toContain('overflow-x-auto snap-x no-scrollbar');
    expect(bugHunt).toContain('lg:flex-col');
    expect(bugHunt).toContain('shrink-0 snap-start');

    expect(calc).toContain('id="design-challenges-strip"');
    expect(calc).toContain('overflow-x-auto snap-x no-scrollbar');
    expect(calc).toContain('lg:flex-col');
    expect(calc).toContain('shrink-0 snap-start');
  });

  it('syncs #qs-theme-btn label, icon & aria-pressed immediately inside applyTheme() and shared toggleTheme()', () => {
    const html = readFileSync(resolve(root, 'index.html'), 'utf-8');
    const store = readFileSync(resolve(root, 'src/js/store.js'), 'utf-8');
    const main = readFileSync(resolve(root, 'src/js/main.js'), 'utf-8');

    expect(html).toContain('id="qs-theme-icon"');
    expect(html).toContain('id="qs-theme-val"');
    expect(store).toContain("getElementById('qs-theme-val')");
    expect(store).toContain("getElementById('qs-theme-icon')");
    expect(store).toContain("isLight ? 'Chế độ Sáng' : 'Chế độ Tối'");
    expect(main).toContain('const toggleTheme = () =>');
    expect(main).toContain('toggleTheme();');
  });

  it('hardens Light Mode contrast for solid accent buttons and dark canvas wrappers', () => {
    const css = readFileSync(resolve(root, 'src/styles/main.css'), 'utf-8');

    expect(css).toContain('html.light .bg-rose-500.text-white');
    expect(css).toContain('html.light .bg-purple-500.text-white');
    expect(css).toContain('html.light .bg-slate-950 .text-white');
    expect(css).toContain('html.light #btn-exit-fullscreen-float');
    expect(css).toContain('html.light .text-rose-200\\/90');
  });

  it('upgrades all remaining Tab 1 & Tab 2 small buttons to >= 36px touch targets', () => {
    const files = [
      'src/js/views/roadmap_view.js',
      'src/js/views/schematic_view.js',
      'src/js/views/schematic/schematic_bench.js',
      'src/js/components/tech_diagrams.js'
    ];
    const bigTokens = [
      'min-h-[36px]', 'min-h-[38px]', 'min-h-[40px]', 'min-h-[44px]',
      'min-h-[46px]', 'min-h-[48px]', 'h-9', 'h-10', 'h-11',
      'py-2', 'py-2.5', 'p-2.5', 'p-3', 'p-3.5', 'p-4'
    ];

    for (const rel of files) {
      const txt = readFileSync(resolve(root, rel), 'utf-8');
      const matches = txt.match(/<button\b[^>]*>/g) || [];
      for (const tag of matches) {
        const hasBigTarget = bigTokens.some(tok => tag.includes(tok));
        expect(hasBigTarget, `Undersized button in ${rel}: ${tag.slice(0, 120)}`).toBe(true);
      }
    }
  });

  it('positions mobile Toast as a compact pill above Bottom Nav (bottom-[72px])', () => {
    const html = readFileSync(resolve(root, 'index.html'), 'utf-8');
    const css = readFileSync(resolve(root, 'src/styles/main.css'), 'utf-8');

    expect(html).toContain('id="toast-container" class="fixed bottom-[72px]');
    expect(html).toContain('lg:top-16 lg:right-4');
    expect(css).toContain('#toast-container .toast-item');
    expect(css).toContain('border-radius: 9999px;');
    expect(css).toContain('bottom: calc(72px + env(safe-area-inset-bottom));');
  });
});
