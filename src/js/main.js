import '../styles/main.css';
import './icons.js';
import { requestPersistentStorage, loadGistConfig, clearGistToken, pushProgressToGist, pullProgressFromGist } from './storage_db.js';
import { playFeedback } from './feedback.js';
import { generatePortfolioHtml } from './engine/portfolio_export.js';
import { computeFsrsSummary } from './engine/fsrs_engine.js';

// AltiumLab v16.2 (Mất gốc -> Senior Hardware Engineer) Bootstrap, Global Search (Ctrl+K), Profile Dashboard, JSON Backup & Keyboard Orchestrator

import { TRACKS, CURRICULUM_STAGES, CAPSTONE_PROJECTS, BENCH_COMPANION, PREFAB_CHECKLIST } from './data/roadmap.js';
import { SCHEMATIC_SHEETS, SCH_BUG_HUNTS } from './data/schematics.js';
import { LAB_MISSIONS, LAB_LEVELS, PCB_BUG_HUNTS } from './data/lab_levels.js';
import { SHORTCUTS_DATA } from './data/shortcuts.js';
import { GLOSSARY_TERMS, BASICS_TOPICS } from './data/theory.js';
import { TECH_DIAGRAMS, openDiagramLightbox } from './components/tech_diagrams.js';
import { QUIZ_QUESTIONS } from './data/quiz_bank.js';
import { POSTMORTEM_CASES } from './data/postmortem_paths.js';
import { CAPSTONE_FLOW, getCapstoneFlowStatus } from './data/capstone_flow.js';
import { DEBUG_BENCH_CASES } from './data/debug_simulator.js';
import * as calculators from './engine/calculators.js';
import * as sandboxSim from './engine/sandbox_sim.js';
import * as cadGeometry from './engine/cad_geometry.js';
import * as drcEngine from './engine/drc_engine.js';
import {
  appState,
  progressMeta,
  INLINE_TIPS,
  escapeHtml,
  loadState,
  hydrateFromIndexedDB,
  saveState,
  exportProgressJson,
  importProgressJson,
  updateGlobalProgress,
  applyTheme,
  switchView,
  setViewChangeCallback,
  resetAllProgress,
  showToast,
  computeGlobalStats,
  computeSkillRadar,
  getSrsDueIds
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
import { initAssessmentView, renderAssessmentView, resetAssessmentSession, handleAssessmentSubAction, pauseInterviewTimer } from './views/assessment_view.js';

// Register metadata counts for progress & skill radar
progressMeta.stages = CURRICULUM_STAGES;
progressMeta.capstones = CAPSTONE_PROJECTS;
progressMeta.benchLabsCount = BENCH_COMPANION.labs.length;
progressMeta.designChallengesCount = sandboxSim.DESIGN_CHALLENGES.length;
progressMeta.schMissionsCount = SCHEMATIC_SHEETS.reduce((a, s) => a + s.missions.length, 0);
progressMeta.schBugsCount = SCH_BUG_HUNTS.length;
progressMeta.labMissionsCount = LAB_MISSIONS.length;
progressMeta.labLevelsCount = LAB_LEVELS.length;
progressMeta.pcbBugsCount = PCB_BUG_HUNTS.length;
progressMeta.postMortemsCount = POSTMORTEM_CASES.length;
progressMeta.debugCasesCount = DEBUG_BENCH_CASES.length;
progressMeta.quizQuestions = QUIZ_QUESTIONS;

// Inline Glossary Tooltip Popover Controller
let glossaryOpenedAt = 0;
let glossaryOpenScrollY = 0;

function closeGlossaryPopover() {
  const pop = document.getElementById('glossary-popover');
  if (pop) pop.classList.add('hidden');
}

function openGlossaryPopover(anchorBtn, term) {
  const pop = document.getElementById('glossary-popover');
  const titleEl = document.getElementById('glossary-popover-title');
  const bodyEl = document.getElementById('glossary-popover-body');
  if (!pop || !titleEl || !bodyEl) return;
  const def = INLINE_TIPS[term];
  if (!def) return;

  titleEl.textContent = term;
  bodyEl.textContent = def;
  pop.classList.remove('hidden');
  glossaryOpenedAt = performance.now();
  glossaryOpenScrollY = window.scrollY;

  const rect = anchorBtn.getBoundingClientRect();
  const popW = Math.min(320, window.innerWidth - 24);
  pop.style.width = `${popW}px`;
  const popH = pop.offsetHeight || 110;

  let left = rect.left + rect.width / 2 - popW / 2;
  left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));

  let top = rect.bottom + 8;
  if (top + popH > window.innerHeight - 16) {
    top = Math.max(12, rect.top - popH - 8);
  }
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
}

// ==================== GLOBAL QUICK SEARCH (Ctrl+K) ====================
function buildSearchItems() {
  const items = [];
  CURRICULUM_STAGES.forEach(st => {
    items.push({
      badge: `Chặng ${st.num}`,
      title: st.title,
      sub: st.subtitle,
      hay: `${st.num} ${st.title} ${st.subtitle} ${st.summary}`.toLowerCase(),
      run: () => {
        appState.focusMode = false;
        appState.activeTrackId = st.trackId;
        appState.activeStageId = st.id;
        saveState();
        switchView('curriculum');
      }
    });
  });
  sandboxSim.DESIGN_CHALLENGES.forEach(ch => {
    items.push({
      badge: 'Thiết kế Tự chấm',
      title: ch.title,
      sub: ch.brief,
      hay: `${ch.title} ${ch.brief} ${ch.track}`.toLowerCase(),
      run: () => switchView('calculators', `design:${ch.id}`)
    });
  });
  SCHEMATIC_SHEETS.forEach(sh => {
    items.push({
      badge: 'Sơ đồ Mẫu',
      title: sh.title,
      sub: sh.subtitle,
      hay: `${sh.title} ${sh.subtitle} ${sh.badge}`.toLowerCase(),
      run: () => switchView('schematic', `sheet:${sh.id}`)
    });
  });
  SHORTCUTS_DATA.forEach(sc => {
    items.push({
      badge: 'Phím tắt',
      title: `${sc.keys} (KiCad: ${sc.kicad || '—'}) — ${sc.desc}`,
      sub: sc.tip,
      hay: `${sc.keys} ${sc.kicad || ''} ${sc.desc} ${sc.tip}`.toLowerCase(),
      run: () => switchView('shortcuts')
    });
  });
  Object.values(TECH_DIAGRAMS).forEach(dg => {
    items.push({
      badge: 'Atlas Hình',
      title: dg.title,
      sub: dg.subtitle,
      hay: `${dg.title} ${dg.subtitle} ${dg.takeaway}`.toLowerCase(),
      run: () => openDiagramLightbox(dg.id)
    });
  });
  BASICS_TOPICS.forEach(tp => {
    items.push({
      badge: 'Nền tảng',
      title: tp.name,
      sub: tp.unit,
      hay: `${tp.name} ${tp.unit} ${tp.physics}`.toLowerCase(),
      run: () => switchView('schematic', 'theory:basics')
    });
  });
  GLOSSARY_TERMS.forEach(gl => {
    items.push({
      badge: 'Từ điển',
      title: gl.term,
      sub: gl.short || gl.desc || '',
      hay: `${gl.term} ${gl.short || ''} ${gl.desc || ''}`.toLowerCase(),
      run: () => switchView('schematic', 'theory:glossary')
    });
  });
  return items;
}

let cachedSearchItems = null;
function openGlobalSearch() {
  const modal = document.getElementById('global-search-modal');
  const inp = document.getElementById('global-search-input');
  if (!modal || !inp) return;
  if (!cachedSearchItems) cachedSearchItems = buildSearchItems();
  modal.classList.remove('hidden');
  inp.value = '';
  renderSearchResults('');
  setTimeout(() => inp.focus(), 30);
}

function closeGlobalSearch() {
  document.getElementById('global-search-modal')?.classList.add('hidden');
}

function renderSearchResults(rawQuery) {
  const box = document.getElementById('global-search-results');
  if (!box) return;
  if (!cachedSearchItems) cachedSearchItems = buildSearchItems();
  const q = rawQuery.trim().toLowerCase();
  const list = q ? cachedSearchItems.filter(it => it.hay.includes(q)).slice(0, 14) : cachedSearchItems.slice(0, 8);
  if (!list.length) {
    box.innerHTML = `<div class="p-6 text-center text-slate-400">Không tìm thấy kết quả cho "${escapeHtml(rawQuery)}".</div>`;
    return;
  }
  box.innerHTML = list.map((it, idx) => `
    <button type="button" data-sr-idx="${idx}" class="global-sr-btn w-full text-left px-4 py-3 hover:bg-cad-elevated transition flex items-start gap-3"> <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-cad-border shrink-0 mt-0.5">${escapeHtml(it.badge)}</span> <div class="min-w-0"> <div class="font-bold text-white truncate">${escapeHtml(it.title)}</div> <div class="text-[11px] text-slate-400 truncate mt-0.5">${escapeHtml(it.sub)}</div> </div> </button> `).join('');
  box.querySelectorAll('.global-sr-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = list[Number(btn.dataset.srIdx)];
      closeGlobalSearch();
      target?.run?.();
    });
  });
}

// Lab multi-key sequence buffer (V+B, T+G+A, T+D+R)
let labSeq = [];
let labSeqTimer = null;

function handleGlobalKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
    e.preventDefault();
    openGlobalSearch();
    return;
  }
  if (e.key === 'Escape') {
    closeGlossaryPopover();
    closeGlobalSearch();
    document.getElementById('backup-modal')?.classList.add('hidden');
    document.getElementById('profile-modal')?.classList.add('hidden');
    document.getElementById('reset-modal')?.classList.add('hidden');
    document.getElementById('ios-quick-settings-sheet')?.classList.add('hidden');
  }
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

function rerenderAllViews() {
  applyTheme(appState.theme || 'dark');
  updateGlobalProgress();
  loadLevel(pcb?.levelId || 'lvl-1', true);
  renderRoadmapView();
  renderSchematicView();
  renderLabView();
  renderShortcutsView();
  renderCalcView();
  renderAssessmentView();
}

function boot() {
  loadState();
  applyTheme(appState.theme || 'dark');
  updateGlobalProgress();

  setViewChangeCallback((viewName, subAction) => {
    closeGlossaryPopover();
    if (viewName !== 'quiz') pauseInterviewTimer();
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
    if (viewName === 'quiz') {
      if (subAction) handleAssessmentSubAction(subAction);
      else renderAssessmentView();
    }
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

  // Global Quick Search modal
  document.getElementById('btn-global-search')?.addEventListener('click', openGlobalSearch);
  document.getElementById('btn-close-search')?.addEventListener('click', closeGlobalSearch);
  const searchModal = document.getElementById('global-search-modal');
  searchModal?.addEventListener('click', e => { if (e.target === searchModal) closeGlobalSearch(); });
  document.getElementById('global-search-input')?.addEventListener('input', e => renderSearchResults(e.target.value));

  // Theme toggle (shared between Desktop header & Mobile Quick Settings Sheet)
  const toggleTheme = () => {
    const next = appState.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    saveState();
    showToast(`Đã chuyển sang giao diện ${next === 'light' ? 'Sáng' : 'Tối'}.`, 'info');
  };
  document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);

  // Global Inline Glossary Tooltip delegation
  document.addEventListener('click', e => {
    const tipBtn = e.target?.closest?.('.glossary-tip');
    if (tipBtn) {
      e.stopPropagation();
      openGlossaryPopover(tipBtn, tipBtn.dataset.tipTerm);
      return;
    }
    if (e.target?.closest?.('#glossary-popover-close')) {
      closeGlossaryPopover();
      return;
    }
    if (!e.target?.closest?.('#glossary-popover')) {
      closeGlossaryPopover();
    }
  });
  window.addEventListener('scroll', () => {
    if (performance.now() - glossaryOpenedAt < 250) return;
    if (Math.abs(window.scrollY - glossaryOpenScrollY) > 28) closeGlossaryPopover();
  }, { passive: true });

  // Backup / Restore JSON Modal
  const backupModal = document.getElementById('backup-modal');
  document.getElementById('btn-open-backup-modal')?.addEventListener('click', () => backupModal?.classList.remove('hidden'));
  document.getElementById('btn-close-backup')?.addEventListener('click', () => backupModal?.classList.add('hidden'));
  backupModal?.addEventListener('click', e => { if (e.target === backupModal) backupModal.classList.add('hidden'); });
  document.getElementById('btn-download-backup')?.addEventListener('click', () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `altiumlab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast('Đã tải tệp sao lưu tiến độ (.json)!', 'success');
  });
  const applyRestore = raw => {
    const res = importProgressJson(raw);
    if (res.ok) {
      backupModal?.classList.add('hidden');
      rerenderAllViews();
      showToast('Khôi phục tiến độ thành công!', 'success');
    } else {
      showToast(res.error || 'Lỗi khôi phục JSON!', 'error');
    }
  };
  document.getElementById('btn-restore-backup-text')?.addEventListener('click', () => {
    const txt = document.getElementById('backup-json-textarea')?.value || '';
    applyRestore(txt);
  });
  document.getElementById('backup-file-input')?.addEventListener('change', e => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => applyRestore(reader.result);
    reader.readAsText(f);
  });

  // Engineer Mastery Profile Dashboard Modal (v7)
  const profileModal = document.getElementById('profile-modal');
  function buildProfileMarkdown() {
    const stats = computeGlobalStats();
    const radar = computeSkillRadar();
    const lines = [
      `# Hồ sơ Năng lực Kỹ sư — AltiumLab Academy v16.2`,
      `- **Danh hiệu hiện tại:** ${stats.rankTitle}`,
      `- **Tổng tiến độ:** ${stats.pct}% (${stats.xp} XP) • Chuỗi học: ${appState.studyStreakDays || 1} ngày`,
      `- **Chặng hoàn thành (tự kiểm):** ${Object.values(appState.solvedStageChecks || {}).filter(Boolean).length}/${CURRICULUM_STAGES.length}`,
      `- **Thử thách Thiết kế Tự chấm:** ${Object.values(appState.solvedDesignChallenges || {}).filter(Boolean).length}/${sandboxSim.DESIGN_CHALLENGES.length}`,
      `- **Lab PCB CAD (6 màn):** ${Object.keys(appState.completedLabLevels || {}).length}/${LAB_LEVELS.length}`,
      `- **Săn lỗi (Schematic + PCB):** ${Object.values(appState.solvedSchBugs || {}).filter(Boolean).length}/${SCH_BUG_HUNTS.length} & ${Object.values(appState.solvedPcbBugs || {}).filter(Boolean).length}/${PCB_BUG_HUNTS.length}`,
      `- **Ca Chết mạch (Post-Mortem):** ${Object.values(appState.solvedPostMortems || {}).filter(Boolean).length}/${POSTMORTEM_CASES.length}`,
      `- **Chứng chỉ Mini Dự án:** ${getCapstoneFlowStatus(appState).isCertified ? 'Đã mở khóa (' + CAPSTONE_FLOW.certTitle + ')' : getCapstoneFlowStatus(appState).completedCount + '/4 bước'}`,
      `- **Pre-Fab Sign-off:** ${Object.values(appState.prefabChecks || {}).filter(Boolean).length}/${PREFAB_CHECKLIST.length}`,
      `- **Kỷ lục Quiz:** ${appState.quizBest} • **SRS Nhớ vững (Hộp 3–5):** ${Object.values(appState.srsCards || {}).filter(c => c && c.box >= 3).length}`,
      ``,
      `## 6 Trục Năng lực Kỹ sư`,
      ...radar.map(r => `- **${r.label}:** ${r.pct}%`)
    ];
    return lines.join('\n');
  }
  function openProfileModal() {
    if (!profileModal) return;
    const stats = computeGlobalStats();
    const titleEl = document.getElementById('profile-rank-title');
    const bodyEl = document.getElementById('profile-dashboard-body');
    if (titleEl) titleEl.textContent = `${stats.rankTitle} (${stats.pct}% • ${stats.xp} XP)`;
    if (bodyEl) {
      const doneChecks = Object.values(appState.solvedStageChecks || {}).filter(Boolean).length;
      const doneDesign = Object.values(appState.solvedDesignChallenges || {}).filter(Boolean).length;
      const doneLabs = Object.keys(appState.completedLabLevels || {}).length;
      const doneSchBugs = Object.values(appState.solvedSchBugs || {}).filter(Boolean).length;
      const donePcbBugs = Object.values(appState.solvedPcbBugs || {}).filter(Boolean).length;
      const donePrefab = Object.values(appState.prefabChecks || {}).filter(Boolean).length;
      const srsMastered = Object.values(appState.srsCards || {}).filter(c => c && c.box >= 3).length;
      const srsDue = getSrsDueIds().length;

      const kpis = [
        ['Chặng đã chốt', `${doneChecks}/${CURRICULUM_STAGES.length}`, 'text-amber-400'],
        ['Thử thách Thiết kế', `${doneDesign}/${sandboxSim.DESIGN_CHALLENGES.length}`, 'text-emerald-400'],
        ['Lab PCB CAD', `${doneLabs}/${LAB_LEVELS.length}`, 'text-sky-400'],
        ['Săn lỗi (Sch+PCB)', `${doneSchBugs + donePcbBugs}/${SCH_BUG_HUNTS.length + PCB_BUG_HUNTS.length}`, 'text-rose-400'],
        ['Pre-Fab Xuất xưởng', `${donePrefab}/${PREFAB_CHECKLIST.length}`, 'text-teal-400'],
        ['SRS Nhớ vững / Đến hạn', `${srsMastered} / ${srsDue}`, 'text-purple-300']
      ];

      bodyEl.innerHTML = `
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5"> ${kpis.map(([lbl, val, cls]) => `
            <div class="p-3 rounded-xl bg-cad-bg border border-cad-border"> <div class="text-[10px] font-mono uppercase text-slate-400">${lbl}</div> <div class="text-base font-mono font-bold ${cls} mt-0.5">${val}</div> </div> `).join('')}
        </div> <div class="space-y-2"> <div class="font-mono uppercase text-[11px] text-sky-400 font-bold">Tiến độ 5 Cấp độ (Mất gốc → Senior)</div> ${TRACKS.map(tr => {
            const sts = CURRICULUM_STAGES.filter(s => s.trackId === tr.id);
            const tot = sts.reduce((a, s) => a + s.steps.length + 1, 0);
            const dn = sts.reduce((a, s) => a + s.steps.filter(st => appState.completedSteps?.[st.id]).length + (appState.solvedStageChecks?.[s.id] ? 1 : 0), 0);
            const pct = Math.round((dn / Math.max(1, tot)) * 100);
            return `
              <div class="p-2.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"> <div class="flex items-center justify-between gap-2"> <span class="font-semibold text-white">${escapeHtml(tr.num)}: ${escapeHtml(tr.name)} (${sts.length} chặng)</span> <span class="font-mono font-bold ${pct >= 60 ? 'text-emerald-400' : 'text-amber-400'}">${pct}%</span> </div> <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden"> <div class="h-full bg-gradient-to-r from-amber-500 to-emerald-400" style="width:${pct}%"></div> </div> </div> `;
          }).join('')}
        </div>
        ${(() => {
          const cap = getCapstoneFlowStatus(appState);
          return `
            <div id="profile-capstone-cert" class="p-3.5 rounded-xl border ${cap.isCertified ? 'bg-amber-500/15 border-amber-400 text-amber-100' : 'bg-cad-bg border-cad-border text-slate-300'} space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[11px] font-bold uppercase ${cap.isCertified ? 'text-amber-300' : 'text-sky-400'}">${cap.isCertified ? '★ Chứng chỉ Mini Dự án Đã mở khóa' : 'Chứng chỉ Mini Dự án (Liên hoàn 4 bước)'}</span>
                <span class="font-mono text-xs font-bold">${cap.completedCount}/${cap.total} bước</span>
              </div>
              <div class="font-bold text-white">${escapeHtml(CAPSTONE_FLOW.certTitle)}</div>
              <div class="text-[11px] ${cap.isCertified ? 'text-amber-200' : 'text-slate-400'}">${cap.isCertified ? 'Đã hoàn thành trọn vẹn quy trình: Tính toán Tab 4 → Datasheet Tab 2 → Layout 0 lỗi DRC & Gerber Tab 3.' : 'Hoàn thành 4 bước Thực hành Liên hoàn ở Tab 1 để mở khóa chứng chỉ này.'}</div>
            </div>`;
        })()} `;
    }
    profileModal.classList.remove('hidden');
  }
  document.getElementById('btn-open-profile-modal')?.addEventListener('click', openProfileModal);
  document.getElementById('btn-close-profile')?.addEventListener('click', () => profileModal?.classList.add('hidden'));
  document.getElementById('btn-close-profile-footer')?.addEventListener('click', () => profileModal?.classList.add('hidden'));
  profileModal?.addEventListener('click', e => { if (e.target === profileModal) profileModal.classList.add('hidden'); });
  document.getElementById('btn-export-profile-md')?.addEventListener('click', () => {
    const md = buildProfileMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `altiumlab-profile-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast('Đã xuất báo cáo Hồ sơ Năng lực Kỹ sư (.md)!', 'success');
  });

  // Reset Progress Modal
  const modal = document.getElementById('reset-modal');
  document.getElementById('btn-open-reset-modal')?.addEventListener('click', () => modal?.classList.remove('hidden'));
  document.getElementById('btn-cancel-reset')?.addEventListener('click', () => modal?.classList.add('hidden'));
  modal?.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
  document.getElementById('btn-confirm-reset')?.addEventListener('click', () => {
    modal?.classList.add('hidden');
    resetAllProgress();
    loadLevel('lvl-1', true, true);
    resetAssessmentSession();
    rerenderAllViews();
  });

  window.addEventListener('keydown', handleGlobalKeydown);
  window.addEventListener('resize', () => {
    closeGlossaryPopover();
    if (appState.activeView === 'lab') {
      resizePcbCanvas();
      drawPcb();
    }
  });

  // v15.0: Register Service Worker + Smooth PWA Update Banner ("Đã có bản cập nhật mới — Chạm để tải lại")
  const showPwaUpdateBanner = (waitingWorker) => {
    const banner = document.getElementById('pwa-update-banner');
    const reloadBtn = document.getElementById('btn-pwa-reload');
    const dismissBtn = document.getElementById('btn-pwa-dismiss');
    if (!banner) return;
    banner.classList.remove('hidden');
    if (reloadBtn) {
      reloadBtn.onclick = () => {
        if (waitingWorker) waitingWorker.postMessage({ type: 'SKIP_WAITING' });
        else window.location.reload();
      };
    }
    if (dismissBtn) {
      dismissBtn.onclick = () => banner.classList.add('hidden');
    }
  };
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    let swReloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloading) return;
      swReloading = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        showPwaUpdateBanner(reg.waiting);
      }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            showPwaUpdateBanner(nw);
          }
        });
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') reg.update().catch(() => {});
      });
    }).catch(() => {});
  }

  // Expose testable engine handle for QA automation
  window.__AltiumLabEngine = {
    version: '16.2.0',
    calculators,
    sandboxSim,
    cadGeometry,
    drcEngine,
    appState,
    pcb,
    exportProgressJson,
    importProgressJson,
    computeSkillRadar,
    runDrcCheck,
    loadLevel,
    switchView
  };


  // Phase 2 (v8.0): Persistent Storage + IndexedDB Recovery + Sound Toggle + Mobile Shortcuts + Gist Sync
  requestPersistentStorage().then((persisted) => {
    const badge = document.getElementById('storage-persist-badge');
    if (badge && persisted) badge.textContent = 'IndexedDB • Bền vững (iOS Safe)';
  });
  hydrateFromIndexedDB(() => {
    rerenderAllViews();
    showToast('Đã khôi phục tiến độ tự động từ IndexedDB!', 'info');
  });

  const syncSoundBtn = () => {
    const btn = document.getElementById('btn-sound-toggle');
    const icon = document.getElementById('sound-toggle-icon');
    const on = appState.soundEnabled !== false;
    if (btn) btn.setAttribute('aria-pressed', String(on));
    if (icon) {
      icon.setAttribute('data-lucide', on ? 'volume-2' : 'volume-x');
      icon.className = on ? 'w-4 h-4 text-emerald-400' : 'w-4 h-4 text-slate-500';
      if (window.lucide) window.lucide.createIcons();
    }
  };
  syncSoundBtn();

  document.getElementById('btn-export-profile-pdf')?.addEventListener('click', () => {
    const stats = computeGlobalStats();
    const radar = computeSkillRadar();
    const fsrsSummary = computeFsrsSummary(appState.srsCards);
    const htmlDoc = generatePortfolioHtml({
      stats,
      radar,
      fsrsSummary,
      streakDays: appState.studyStreakDays || 1,
      labLevels: LAB_LEVELS.map(lv => ({ num: lv.num, title: lv.title, score: appState.completedLabLevels?.[lv.id] ?? null })),
      postMortems: POSTMORTEM_CASES.map(pm => ({ code: pm.code, title: pm.title, solved: !!appState.solvedPostMortems?.[pm.id] })),
      designChallenges: sandboxSim.DESIGN_CHALLENGES.map(dc => ({ id: dc.id, title: dc.title, solved: !!appState.solvedDesignChallenges?.[dc.id] })),
      capstoneStatus: getCapstoneFlowStatus(appState),
      debugCases: DEBUG_BENCH_CASES.map(dc => ({ code: dc.code, title: dc.title, solved: !!appState.solvedDebugCases?.[dc.id] }))
    });
    const win = window.open('', '_blank', 'width=900,height=720');
    if (win) {
      win.document.open();
      win.document.write(htmlDoc);
      win.document.close();
      setTimeout(() => { try { win.print(); } catch {} }, 350);
    } else {
      const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `AltiumLab-Portfolio-${new Date().toISOString().slice(0, 10)}.html`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }
    playFeedback('success', appState.soundEnabled !== false);
    showToast('Đã tạo Hồ sơ Năng lực Portfolio chuẩn in PDF!', 'success');
  });


  const EDA_LABELS = { both: 'Altium+KiCad', altium: 'Altium', kicad: 'KiCad 8/9' };
  const syncEdaBtn = () => {
    const lbl = document.getElementById('eda-mode-label');
    if (lbl) lbl.textContent = EDA_LABELS[appState.edaMode || 'both'] || 'Altium+KiCad';
  };
  syncEdaBtn();
  document.getElementById('btn-eda-mode')?.addEventListener('click', () => {
    const order = ['both', 'altium', 'kicad'];
    const cur = appState.edaMode || 'both';
    appState.edaMode = order[(order.indexOf(cur) + 1) % order.length];
    saveState();
    syncEdaBtn();
    renderShortcutsView();
    showToast(`Đã chuyển chế độ EDA: ${EDA_LABELS[appState.edaMode]}`, 'info');
  });


  document.getElementById('btn-sound-toggle')?.addEventListener('click', () => {
    appState.soundEnabled = appState.soundEnabled === false;
    saveState();
    syncSoundBtn();
    if (appState.soundEnabled) playFeedback('tap', true);
    showToast(appState.soundEnabled ? 'Đã bật âm thanh & rung phản hồi.' : 'Đã tắt âm thanh phản hồi.', 'info');
  });

  const syncQuickSettingsSheet = () => {
    const tv = document.getElementById('qs-theme-val');
    if (tv) tv.textContent = appState.theme === 'light' ? 'Chế độ Sáng' : 'Chế độ Tối';
    const sv = document.getElementById('qs-sound-val');
    if (sv) {
      const on = appState.soundEnabled !== false;
      sv.textContent = on ? 'Đang BẬT' : 'Đang TẮT';
      sv.className = on ? 'text-[10px] font-mono text-emerald-400' : 'text-[10px] font-mono text-slate-400';
    }
    const ev = document.getElementById('qs-eda-val');
    if (ev) {
      const m = appState.edaMode || 'both';
      ev.textContent = m === 'both' ? 'Altium+KiCad' : m === 'altium' ? 'Altium' : 'KiCad';
    }
  };
  const qsSheet = document.getElementById('ios-quick-settings-sheet');
  const closeQs = () => qsSheet?.classList.add('hidden');
  document.getElementById('btn-mobile-settings')?.addEventListener('click', () => {
    syncQuickSettingsSheet();
    qsSheet?.classList.remove('hidden');
  });
  document.getElementById('btn-close-qs-sheet')?.addEventListener('click', closeQs);
  qsSheet?.addEventListener('click', e => { if (e.target === qsSheet) closeQs(); });
  document.getElementById('qs-theme-btn')?.addEventListener('click', () => {
    toggleTheme();
    syncQuickSettingsSheet();
  });
  document.getElementById('qs-sound-btn')?.addEventListener('click', () => {
    document.getElementById('btn-sound-toggle')?.click();
    syncQuickSettingsSheet();
  });
  document.getElementById('qs-eda-btn')?.addEventListener('click', () => {
    document.getElementById('btn-eda-mode')?.click();
    syncQuickSettingsSheet();
  });
  document.getElementById('qs-shortcuts-btn')?.addEventListener('click', () => {
    closeQs();
    switchView('shortcuts');
  });
  document.getElementById('qs-backup-btn')?.addEventListener('click', () => {
    closeQs();
    document.getElementById('btn-open-backup-modal')?.click();
  });

  const gistCfg = loadGistConfig();
  const tokenEl = document.getElementById('gist-token-input');
  const gistIdEl = document.getElementById('gist-id-input');
  if (tokenEl) tokenEl.value = gistCfg.token;
  if (gistIdEl) gistIdEl.value = gistCfg.gistId;

  document.getElementById('btn-gist-push')?.addEventListener('click', async () => {
    const res = await pushProgressToGist(tokenEl?.value || '', gistIdEl?.value || '', exportProgressJson());
    if (res.ok) {
      if (gistIdEl) gistIdEl.value = res.gistId;
      playFeedback('success', appState.soundEnabled !== false);
      showToast(`Đã đẩy tiến độ lên GitHub Gist (${res.gistId.slice(0, 8)}...)!`, 'success');
    } else {
      playFeedback('error', appState.soundEnabled !== false);
      showToast(res.error, 'error');
    }
  });

  document.getElementById('btn-gist-clear')?.addEventListener('click', () => {
    clearGistToken();
    if (tokenEl) tokenEl.value = '';
    playFeedback('tap', appState.soundEnabled !== false);
    showToast('Đã xóa GitHub Token khỏi bộ nhớ phiên trình duyệt.', 'info');
  });

  document.getElementById('btn-gist-pull')?.addEventListener('click', async () => {
    const res = await pullProgressFromGist(tokenEl?.value || '', gistIdEl?.value || '');
    if (res.ok) {
      const imp = importProgressJson(res.content);
      if (imp.ok) {
        rerenderAllViews();
        playFeedback('success', appState.soundEnabled !== false);
        showToast('Đã đồng bộ tiến độ từ GitHub Gist thành công!', 'success');
        document.getElementById('backup-modal')?.classList.add('hidden');
      } else {
        showToast('Dữ liệu Gist không đúng định dạng JSON AltiumLab.', 'error');
      }
    } else {
      playFeedback('error', appState.soundEnabled !== false);
      showToast(res.error, 'error');
    }
  });

  if (window.lucide) lucide.createIcons();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
