// AltiumLab v3 (Zero -> Mastery) Application Bootstrap & Global Keyboard Orchestrator

import { CURRICULUM_STAGES, CAPSTONE_PROJECTS } from './data/roadmap.js';
import { SCHEMATIC_SHEETS, SCH_BUG_HUNTS } from './data/schematics.js';
import { LAB_MISSIONS, LAB_LEVELS, PCB_BUG_HUNTS } from './data/lab_levels.js';
import { QUIZ_QUESTIONS } from './data/quiz_bank.js';
import * as calculators from './engine/calculators.js';
import * as cadGeometry from './engine/cad_geometry.js';
import * as drcEngine from './engine/drc_engine.js';
import {
  appState,
  progressMeta,
  loadState,
  saveState,
  updateGlobalProgress,
  applyTheme,
  switchView,
  setViewChangeCallback,
  resetAllProgress,
  showToast,
  computeSkillRadar
} from './store.js';
import { initRoadmapView, renderRoadmapView } from './views/roadmap_view.js';
import { initSchematicView, renderSchematicView, handleSchematicSubAction } from './views/schematic_view.js';
import {
  pcb,
  initLabView,
  renderLabView,
  handleLabSubAction,
  resizePcbCanvas,
  drawPcb,
  setLabTool,
  rotateSelectedComp,
  flipSelectedComp,
  dropViaAndSwitchLayer,
  toggleSingleLayer,
  toggleGndPour,
  toggle3DMode,
  flip3DBoard,
  runDrcCheck,
  undoLab,
  redoLab,
  loadLevel
} from './views/lab_view.js';
import { initShortcutsView, renderShortcutsView, handleShortcutsKeydown, normalizeKeyEvent } from './views/shortcuts_view.js';
import { initCalcView, renderCalcView, handleCalcSubAction } from './views/calc_view.js';
import { initAssessmentView, renderAssessmentView, resetAssessmentSession } from './views/assessment_view.js';

// Register metadata counts for progress & skill radar
progressMeta.stages = CURRICULUM_STAGES;
progressMeta.capstones = CAPSTONE_PROJECTS;
progressMeta.schMissionsCount = SCHEMATIC_SHEETS.reduce((a, s) => a + s.missions.length, 0);
progressMeta.schBugsCount = SCH_BUG_HUNTS.length;
progressMeta.labMissionsCount = LAB_MISSIONS.length;
progressMeta.labLevelsCount = LAB_LEVELS.length;
progressMeta.pcbBugsCount = PCB_BUG_HUNTS.length;
progressMeta.quizQuestions = QUIZ_QUESTIONS;

// Lab multi-key sequence buffer (V+B, T+G+A, T+D+R)
let labSeq = [];
let labSeqTimer = null;

function handleGlobalKeydown(e) {
  const tag = (e.target?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

  if (appState.activeView === 'shortcuts') {
    handleShortcutsKeydown(e);
    return;
  }

  if (appState.activeView === 'lab') {
    const norm = normalizeKeyEvent(e);
    if (!norm) return;

    if (norm === 'ctrl+z') { e.preventDefault(); undoLab(); return; }
    if (norm === 'ctrl+y') { e.preventDefault(); redoLab(); return; }
    if (norm === 'ctrl+w') { e.preventDefault(); setLabTool('route'); return; }
    if (norm === 'ctrl+m') { e.preventDefault(); setLabTool('measure'); return; }
    if (norm === 'space')  { e.preventDefault(); rotateSelectedComp(); return; }
    if (norm === 'l')      { e.preventDefault(); flipSelectedComp(); return; }
    if (norm === '*')      { e.preventDefault(); dropViaAndSwitchLayer(); return; }
    if (norm === 'shift+s'){ e.preventDefault(); toggleSingleLayer(); return; }
    if (norm === 'escape') { pcb.routing = null; setLabTool('select'); return; }
    if (norm === 'g')      { e.preventDefault(); document.getElementById('btn-grid-step')?.click(); return; }
    if (norm === 'ctrl+alt+3') { e.preventDefault(); if (!pcb.mode3D) toggle3DMode(); return; }
    if (norm === 'ctrl+alt+2') { e.preventDefault(); if (pcb.mode3D) toggle3DMode(); return; }
    if (norm === 'ctrl+pagedown') { e.preventDefault(); document.getElementById('btn-zoom-fit')?.click(); return; }

    // Sequence chords: v+b (Flip 3D), t+g+a (Polygon Pour GND), t+d+r (Run DRC)
    if (norm.length === 1) {
      labSeq.push(norm);
      clearTimeout(labSeqTimer);
      labSeqTimer = setTimeout(() => { labSeq = []; }, 1400);
      const seq = labSeq.join('+');
      if (seq === 'v+b')   { e.preventDefault(); labSeq = []; flip3DBoard(); }
      else if (seq === 't+g+a') { e.preventDefault(); labSeq = []; toggleGndPour(); }
      else if (seq === 't+d+r') { e.preventDefault(); labSeq = []; runDrcCheck(); }
    }
  }
}

function boot() {
  loadState();
  applyTheme(appState.theme || 'dark');
  updateGlobalProgress();

  // Route view switches & deep links from Roadmap / Skill Radar
  setViewChangeCallback((viewName, subAction) => {
    if (viewName === 'curriculum') renderRoadmapView();
    if (viewName === 'schematic') {
      if (subAction) handleSchematicSubAction(subAction);
      else renderSchematicView();
    }
    if (viewName === 'lab') {
      if (subAction) handleLabSubAction(subAction);
      else {
        renderLabView();
        requestAnimationFrame(() => { resizePcbCanvas(); drawPcb(); });
      }
    }
    if (viewName === 'shortcuts') renderShortcutsView();
    if (viewName === 'calculators') {
      if (subAction) handleCalcSubAction(subAction);
      else renderCalcView();
    }
    if (viewName === 'quiz') renderAssessmentView();
  });

  // Init all 6 views
  initRoadmapView();
  initSchematicView();
  initLabView();
  initShortcutsView();
  initCalcView();
  initAssessmentView();

  // Top & Bottom navigation buttons
  document.querySelectorAll('.tab-btn[data-view]').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  // Brand logo returns home
  document.getElementById('brand-home-btn')?.addEventListener('click', () => switchView('curriculum'));

  // Theme toggle
  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    const next = appState.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    saveState();
    showToast(`Đã chuyển sang giao diện ${next === 'light' ? 'Sáng' : 'Tối'}.`, 'info');
  });

  // Reset Progress Modal
  const modal = document.getElementById('reset-modal');
  document.getElementById('btn-open-reset-modal')?.addEventListener('click', () => modal?.classList.remove('hidden'));
  document.getElementById('btn-cancel-reset')?.addEventListener('click', () => modal?.classList.add('hidden'));
  modal?.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
  document.getElementById('btn-confirm-reset')?.addEventListener('click', () => {
    modal?.classList.add('hidden');
    resetAllProgress();
    loadLevel('lvl-1', true);
    resetAssessmentSession();
    renderRoadmapView();
    renderSchematicView();
    renderLabView();
    renderShortcutsView();
  });

  window.addEventListener('keydown', handleGlobalKeydown);
  window.addEventListener('resize', () => {
    if (appState.activeView === 'lab') {
      resizePcbCanvas();
      drawPcb();
    }
  });

  // Register Service Worker for GitHub Pages + iOS PWA offline caching
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Expose testable engine handle for QA automation
  window.__AltiumLabEngine = {
    version: '3.0.0',
    calculators,
    cadGeometry,
    drcEngine,
    appState,
    pcb,
    computeSkillRadar,
    runDrcCheck,
    loadLevel,
    switchView
  };

  if (window.lucide) lucide.createIcons();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
