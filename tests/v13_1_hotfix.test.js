import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';

const root = resolve(process.cwd());

function walkJs(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walkJs(full));
    else if (full.endsWith('.js')) out.push(full);
  }
  return out;
}

describe('v13.1 Hotfix: Visual Bug Fixes & Automated Icon Integrity', () => {
  it('registers 100% of Lucide icons used in index.html and src/ inside src/js/icons.js', () => {
    const files = [resolve(root, 'index.html'), ...walkJs(resolve(root, 'src'))];
    const used = new Set();
    for (const f of files) {
      const txt = readFileSync(f, 'utf-8');
      for (const m of txt.matchAll(/data-lucide="([a-z0-9-]+)"/g)) {
        used.add(m[1]);
      }
    }
    const iconsFile = readFileSync(resolve(root, 'src/js/icons.js'), 'utf-8');
    const registered = new Set();
    for (const m of iconsFile.matchAll(/\b([A-Z][A-Za-z0-9]*)\b/g)) {
      const kebab = m[1]
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/([A-Za-z])([0-9]+)/g, '$1-$2')
        .toLowerCase();
      registered.add(kebab);
    }
    const missing = [...used].filter(k => !registered.has(k));
    expect(missing).toEqual([]);
  });

  it('prevents Lab PCB Thumb Dock occlusion, hides iOS Quick Settings on Desktop, and clears Toast on tab switch', () => {
    const lab = readFileSync(resolve(root, 'src/js/views/lab_view.js'), 'utf-8');
    const idx = readFileSync(resolve(root, 'index.html'), 'utf-8');
    const store = readFileSync(resolve(root, 'src/js/store.js'), 'utf-8');
    const ass = readFileSync(resolve(root, 'src/js/views/assessment_view.js'), 'utf-8');
    const rm = readFileSync(resolve(root, 'src/js/views/roadmap_view.js'), 'utf-8');

    expect(lab).toContain('h-[310px] sm:h-[440px]');
    expect(idx).toContain('id="ios-quick-settings-sheet"');
    expect(idx).toContain('hidden lg:hidden fixed inset-0 z-50');
    expect(store).toContain("getElementById('toast-container')");
    expect(ass).toContain('(${radar.length} Trục)');
    expect(ass).toContain("'Điện tử nền tảng': 'Nền tảng'");
    expect(rm).toContain('showOnboardingPanel = false;');
    expect(rm).toContain('min-h-[38px]');
  });
});
