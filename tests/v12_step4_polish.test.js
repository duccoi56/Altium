import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

describe('v12.0 Step 4: Anti-AI-Slop Polish, Ctrl+K Search & Version Sync', () => {
  const idx = fs.readFileSync(path.resolve('index.html'), 'utf-8');
  const rm = fs.readFileSync(path.resolve('src/js/views/roadmap_view.js'), 'utf-8');
  const main = fs.readFileSync(path.resolve('src/js/main.js'), 'utf-8');
  const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf-8'));

  it('removes decorative AI-Slop blur orbs and neon shadows', () => {
    expect(rm).not.toContain('blur-3xl');
    expect(rm).not.toContain('shadow-amber-500/20');
    expect(idx).not.toContain('shadow-amber-500/20');
  });

  it('syncs v12.0 version across index.html and package.json', () => {
    expect(pkg.version).toBe('13.0.0');
    expect(idx).toContain('Academy v13.0');
    expect(idx).not.toContain('v11.0');
  });

  it('indexes Atlas Diagrams & Basics Topics in Ctrl+K and fixes glossary.def bug', () => {
    expect(main).toContain("badge: 'Atlas Hình'");
    expect(main).toContain("badge: 'Nền tảng'");
    expect(main).not.toContain('gl.def');
    expect(main).toContain('gl.short || gl.desc');
  });
});
