import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('v13.0 Step 1+2: iPhone Pro Max Shell, Quick Settings Sheet & Mobile Roadmap/Theory', () => {
  const idx = fs.readFileSync(path.resolve('index.html'), 'utf-8');
  const rm = fs.readFileSync(path.resolve('src/js/views/roadmap_view.js'), 'utf-8');
  const sch = fs.readFileSync(path.resolve('src/js/views/schematic_view.js'), 'utf-8');

  it('provides compact iOS header trigger and Quick Settings Bottom Sheet', () => {
    expect(idx).toContain('id="btn-mobile-settings"');
    expect(idx).toContain('id="ios-quick-settings-sheet"');
    for (const id of ['qs-theme-btn', 'qs-sound-btn', 'qs-eda-btn', 'qs-shortcuts-btn', 'qs-backup-btn']) {
      expect(idx).toContain(`id="${id}"`);
    }
  });

  it('adds 1-row Mobile Stage Strip and 30-stage Bottom Sheet drawer to Roadmap', () => {
    expect(rm).toContain('id="mobile-stage-strip"');
    expect(rm).toContain('id="roadmap-drawer-sheet"');
    expect(rm).toContain('id="btn-open-roadmap-drawer"');
  });

  it('uses 4-col mobile segmented studio tabs and horizontal sub-tab strips in Schematic/Theory', () => {
    expect(sch).toContain('grid grid-cols-4 gap-1 sm:flex');
    expect(sch).toContain('flex-nowrap overflow-x-auto no-scrollbar');
  });
});
