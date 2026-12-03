// View 3: Multi-Level PCB CAD Lab (4 Levels + Auto-Save + Tap-to-Route + Ghost Guide + 3D), 5 PCB Bug Hunts & 12-Point Pre-Fab Sign-off

import { LAB_MISSIONS, LAB_LEVELS, PCB_BUG_HUNTS } from '../data/lab_levels.js';
import { PREFAB_CHECKLIST } from '../data/roadmap.js';
import {
  BOARD_RECT,
  GRID_PX,
  PX_TO_MM,
  PAD_RADIUS,
  VIA_RADIUS,
  traceWidthPx,
  getPadWorldPos,
  getAllPads,
  distPtToSeg,
  computeConnectivityData
} from '../engine/cad_geometry.js';
import { runDrcEngine } from '../engine/drc_engine.js';
import { drawPcb3D } from '../engine/pcb_3d.js';
import { appState, saveState, showToast, escapeHtml } from '../store.js';

let labMode = 'cad'; // 'cad' | 'bughunt' | 'prefab'
let activeLevelId = 'lvl-1';
let activePcbBugIdx = 0;

export const pcb = {
  tool: 'select',
  layer: 'top',
  widthMil: 12,
  cornerMode: '45',
  unit: 'mm',
  singleLayer: false,
  mode3D: false,
  zoom: 1,
  gridStepPx: 10,
  gndPourActive: false,
  showGhostGuide: false,
  tapRouteMode: false,
  selectedCompId: null,
  draggingCompId: null,
  dragOffset: { x: 0, y: 0 },
  dragMoved: false,
  routing: null,
  measureStart: null,
  measureEnd: null,
  mouseBoard: { x: 320, y: 210 },
  components: [],
  traces: [],
  vias: [],
  drcErrors: [],
  drcStale: true,
  focusedDrcIdx: -1,
  cachedConn: { unroutedPairs: [], fullyRoutedNets: 0, totalNets: 0 },
  engScore: null,
  engChecks: [],
  undoStack: [],
  redoStack: [],
  yaw3D: 0.42,
  pitch3D: 0.58,
  flip3D: false,
  orbitDragging: false,
  orbitLast: { x: 0, y: 0 }
};

let pcbCanvas = null;
let pcbCtx = null;

function getLevelObj() {
  return LAB_LEVELS.find(l => l.id === activeLevelId) || LAB_LEVELS[0];
}

function cloneState() {
  return {
    components: JSON.parse(JSON.stringify(pcb.components)),
    traces: JSON.parse(JSON.stringify(pcb.traces)),
    vias: JSON.parse(JSON.stringify(pcb.vias)),
    gndPourActive: pcb.gndPourActive
  };
}

function persistLabDraft() {
  if (!appState.labDrafts) appState.labDrafts = {};
  appState.labDrafts[activeLevelId] = cloneState();
  saveState();
}

function pushUndo() {
  pcb.undoStack.push(cloneState());
  if (pcb.undoStack.length > 40) pcb.undoStack.shift();
  pcb.redoStack = [];
  syncUndoButtons();
}

function syncUndoButtons() {
  const u = document.getElementById('btn-lab-undo');
  const r = document.getElementById('btn-lab-redo');
  if (u) u.disabled = pcb.undoStack.length === 0;
  if (r) r.disabled = pcb.redoStack.length === 0;
}

export function undoLab() {
  if (pcb.undoStack.length === 0) return;
  pcb.redoStack.push(cloneState());
  const prev = pcb.undoStack.pop();
  pcb.components = prev.components;
  pcb.traces = prev.traces;
  pcb.vias = prev.vias;
  pcb.gndPourActive = prev.gndPourActive;
  pcb.routing = null;
  pcb.drcStale = true;
  syncConnectivity();
  persistLabDraft();
  syncUndoButtons();
  updateRouteActionBar();
  drawPcb();
}

export function redoLab() {
  if (pcb.redoStack.length === 0) return;
  pcb.undoStack.push(cloneState());
  const next = pcb.redoStack.pop();
  pcb.components = next.components;
  pcb.traces = next.traces;
  pcb.vias = next.vias;
  pcb.gndPourActive = next.gndPourActive;
  pcb.routing = null;
  pcb.drcStale = true;
  syncConnectivity();
  persistLabDraft();
  syncUndoButtons();
  updateRouteActionBar();
  drawPcb();
}

export function loadLevel(levelId, silent = false, forceReset = false) {
  activeLevelId = levelId;
  const lvl = getLevelObj();
  if (forceReset && appState.labDrafts?.[levelId]) {
    delete appState.labDrafts[levelId];
    saveState();
  }
  const saved = !forceReset ? appState.labDrafts?.[levelId] : null;
  if (saved && Array.isArray(saved.components) && saved.components.length > 0) {
    pcb.components = JSON.parse(JSON.stringify(saved.components));
    pcb.traces = JSON.parse(JSON.stringify(saved.traces || []));
    pcb.vias = JSON.parse(JSON.stringify(saved.vias || []));
    pcb.gndPourActive = !!saved.gndPourActive;
  } else {
    pcb.components = lvl.createComponents();
    pcb.traces = [];
    pcb.vias = [];
    pcb.gndPourActive = !!lvl.defaultGndPour;
  }
  pcb.routing = null;
  pcb.selectedCompId = null;
  pcb.drcErrors = [];
  pcb.drcStale = true;
  pcb.focusedDrcIdx = -1;
  pcb.engScore = null;
  pcb.engChecks = [];
  pcb.undoStack = [];
  pcb.redoStack = [];
  pcb.measureStart = null;
  pcb.measureEnd = null;
  syncConnectivity();
  if (!silent) renderLabView();
}

function completeLabMission(id) {
  if (!appState.completedMissions) appState.completedMissions = {};
  if (appState.completedMissions[id]) return;
  appState.completedMissions[id] = true;
  saveState();
  renderLabMissionsList();
  showToast('Hoàn thành nhiệm vụ Phòng Lab! (+30 XP)', 'success');
}

function renderLvl1CoachSteps() {
  const el = document.getElementById('lvl1-coach-steps');
  if (!el || activeLevelId !== 'lvl-1') return;
  const s1 = pcb.tool === 'route' || pcb.traces.length > 0;
  const s2 = pcb.cachedConn.fullyRoutedNets >= 2;
  const s3 = pcb.cachedConn.unroutedPairs.length === 0;
  const s4 = pcb.engScore !== null && pcb.drcErrors.length === 0;
  const steps = [
    { ok: s1, num: '1', text: 'Bấm "Đi dây" (Ctrl+W) & chọn cỡ dây 25 mil' },
    { ok: s2, num: '2', text: 'Nhấp nối các chân cùng tên (+5V, +3V3)' },
    { ok: s3, num: '3', text: 'Nối LED_A & bật "Phủ GND" cho hết dây trắng' },
    { ok: s4, num: '4', text: 'Bấm "Chạy DRC & Chấm điểm" đạt 0 lỗi' }
  ];
  el.innerHTML = steps.map(st => `
    <div class="p-2 rounded-lg border flex items-start gap-2 ${st.ok ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-200' : 'bg-cad-bg/80 border-cad-border text-slate-300'}">
      <span class="w-4 h-4 rounded-full font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${st.ok ? 'bg-emerald-500 text-slate-950' : 'bg-cad-elevated text-amber-300 border border-cad-border'}">${st.ok ? '✓' : st.num}</span>
      <span class="leading-snug">${st.text}</span>
    </div>
  `).join('');
}

function syncGhostButtons() {
  const ghostBtn = document.getElementById('btn-toggle-ghost');
  if (ghostBtn) {
    ghostBtn.className = `px-2.5 py-1 rounded-lg border text-xs font-mono font-semibold transition ${
      pcb.showGhostGuide
        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/60'
        : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
    }`;
    ghostBtn.textContent = `Gợi ý mẫu: ${pcb.showGhostGuide ? 'BẬT' : 'TẮT'}`;
  }
  const coachGhost = document.getElementById('btn-coach-ghost');
  if (coachGhost) {
    coachGhost.textContent = pcb.showGhostGuide ? 'Ẩn đường mẫu' : 'Hiện đường đi dây mẫu';
  }
}

export function toggleGhostGuide() {
  pcb.showGhostGuide = !pcb.showGhostGuide;
  syncGhostButtons();
  drawPcb();
  showToast(
    pcb.showGhostGuide
      ? 'Đã bật lớp Gợi ý mẫu (nét đứt màu xanh ngọc) — kéo linh kiện/đi dây theo mẫu!'
      : 'Đã tắt lớp Gợi ý mẫu.',
    'info'
  );
}

function syncConnectivity() {
  pcb.cachedConn = computeConnectivityData(pcb.components, pcb.traces, pcb.vias, { gndPourActive: pcb.gndPourActive });
  if (pcb.cachedConn.fullyRoutedNets >= 2) completeLabMission('m-route');
  const cnt = document.getElementById('unrouted-count');
  if (cnt) cnt.textContent = String(pcb.cachedConn.unroutedPairs.length);
  const pourBtn = document.getElementById('btn-toggle-pour');
  if (pourBtn) {
    pourBtn.className = `px-2.5 py-1 rounded-lg border text-xs font-mono font-semibold transition ${
      pcb.gndPourActive
        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
        : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
    }`;
    pourBtn.textContent = `Phủ GND: ${pcb.gndPourActive ? 'BẬT' : 'TẮT'}`;
  }
  syncGhostButtons();
  renderLvl1CoachSteps();
}

export function initLabView() {
  if (pcb.components.length === 0) loadLevel('lvl-1', true);
  renderLabView();
}

export function handleLabSubAction(sub) {
  if (!sub) return;
  if (sub === 'mode:bughunt') {
    labMode = 'bughunt';
    renderLabView();
  } else if (sub === 'mode:prefab') {
    labMode = 'prefab';
    renderLabView();
  } else if (sub.startsWith('level:')) {
    labMode = 'cad';
    loadLevel(sub.slice(6), false);
  }
}

export function renderLabView() {
  const sec = document.getElementById('view-lab');
  if (!sec) return;
  const solvedPcbBugs = PCB_BUG_HUNTS.filter(b => appState.solvedPcbBugs?.[b.id]).length;
  const donePrefab = PREFAB_CHECKLIST.filter(p => appState.prefabChecks?.[p.id]).length;

  sec.innerHTML = `
    <!-- Lab Mode Switcher -->
    <div class="rounded-2xl border border-cad-border bg-cad-panel p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div>
        <span class="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/35">
          <i data-lucide="circuit-board" class="w-3.5 h-3.5"></i> Multi-Level CAD Lab • Auto-Save • DRC 6 Luật + Xuất xưởng
        </span>
        <h2 class="text-lg sm:text-xl font-bold text-white mt-1">Phòng Lab Thiết kế PCB, Duyệt Lỗi &amp; Pre-Fab</h2>
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button type="button" data-lab-mode="cad" class="lab-mode-btn px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
          labMode === 'cad' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }">
          <i data-lucide="cpu" class="w-4 h-4"></i> ${LAB_LEVELS.length} Màn CAD
        </button>
        <button type="button" data-lab-mode="bughunt" class="lab-mode-btn px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
          labMode === 'bughunt' ? 'bg-rose-500 text-white border-rose-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }">
          <i data-lucide="scan-search" class="w-4 h-4"></i> Duyệt Lỗi (${solvedPcbBugs}/${PCB_BUG_HUNTS.length})
        </button>
        <button type="button" data-lab-mode="prefab" class="lab-mode-btn px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
          labMode === 'prefab' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }">
          <i data-lucide="clipboard-check" class="w-4 h-4"></i> Pre-Fab (${donePrefab}/${PREFAB_CHECKLIST.length})
        </button>
      </div>
    </div>

    ${labMode === 'cad' ? renderCadLabHtml() : labMode === 'bughunt' ? renderPcbBugHuntHtml() : renderPrefabChecklistHtml()}
  `;

  sec.querySelectorAll('.lab-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => { labMode = btn.dataset.labMode; renderLabView(); });
  });

  if (labMode === 'cad') {
    bindCadLabEvents();
    requestAnimationFrame(() => { resizePcbCanvas(); drawPcb(); });
  } else if (labMode === 'bughunt') {
    bindPcbBugHuntEvents();
    requestAnimationFrame(() => drawPcbBugCanvas());
  } else {
    bindPrefabEvents();
  }
  if (window.lucide) lucide.createIcons();
}

function renderCadLabHtml() {
  const lvl = getLevelObj();
  return `
    <!-- 5-Level Selector -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
      ${LAB_LEVELS.map(lv => {
        const act = lv.id === lvl.id;
        const best = appState.completedLabLevels?.[lv.id];
        const hasDraft = (appState.labDrafts?.[lv.id]?.traces?.length || 0) > 0;
        return `
          <button type="button" data-lvl-id="${lv.id}" class="lab-lvl-btn text-left p-3 rounded-xl border transition ${
            act ? 'bg-cad-elevated border-amber-500/60 shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
          }">
            <div class="flex items-center justify-between gap-1 text-[10px] font-mono">
              <span class="font-bold text-amber-400">${lv.num} • ${lv.track}</span>
              ${best != null ? `<span class="text-emerald-400 font-bold">✓ ${best}/100</span>` : hasDraft ? `<span class="text-sky-400">● Đã lưu</span>` : ''}
            </div>
            <div class="text-xs font-bold text-white mt-0.5 leading-snug">${escapeHtml(lv.title)}</div>
          </button>
        `;
      }).join('')}
    </div>

    <!-- Primary CAD Toolbar -->
    <div class="rounded-2xl border border-cad-border bg-cad-panel p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" id="tool-select" class="lab-tool-btn px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition">
          <i data-lucide="mouse-pointer-2" class="w-3.5 h-3.5"></i><span>Di chuyển</span>
        </button>
        <button type="button" id="tool-route" class="lab-tool-btn px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition">
          <i data-lucide="spline" class="w-3.5 h-3.5"></i><span>Đi dây</span><kbd class="kbd-key hidden sm:inline-flex">Ctrl+W</kbd>
        </button>
        <button type="button" id="btn-tap-route" class="px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1 transition ${
          pcb.tapRouteMode ? 'bg-teal-500/20 text-teal-300 border-teal-400/60' : 'border-cad-border bg-cad-bg text-slate-300 hover:text-white'
        }" title="Chế độ đi dây 2 chạm mượt cho cảm ứng/iPhone">
          <i data-lucide="hand" class="w-3.5 h-3.5"></i><span>2 Chạm: ${pcb.tapRouteMode ? 'BẬT' : 'TẮT'}</span>
        </button>
        <button type="button" id="tool-measure" class="lab-tool-btn px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition">
          <i data-lucide="ruler" class="w-3.5 h-3.5"></i><span>Đo</span><kbd class="kbd-key hidden sm:inline-flex">Ctrl+M</kbd>
        </button>
        <button type="button" id="btn-rotate" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-slate-200 hover:border-amber-500/50 flex items-center gap-1">
          <i data-lucide="rotate-cw" class="w-3.5 h-3.5"></i><span>Xoay</span><kbd class="kbd-key hidden sm:inline-flex">Space</kbd>
        </button>
        <button type="button" id="btn-flip" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-slate-200 hover:border-amber-500/50 flex items-center gap-1">
          <i data-lucide="flip-horizontal-2" class="w-3.5 h-3.5"></i><span>Lật</span><kbd class="kbd-key hidden sm:inline-flex">L</kbd>
        </button>
        <button type="button" id="btn-via" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-amber-300 hover:border-amber-500/50 flex items-center gap-1">
          <i data-lucide="disc" class="w-3.5 h-3.5"></i><span>Via</span><kbd class="kbd-key hidden sm:inline-flex">*</kbd>
        </button>
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" id="btn-single-layer" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-slate-200 flex items-center gap-1">
          <i data-lucide="layers" class="w-3.5 h-3.5"></i><span>1 Lớp</span><kbd class="kbd-key hidden sm:inline-flex">Shift+S</kbd>
        </button>
        <button type="button" id="btn-toggle-unit" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg font-mono font-bold text-amber-400">mm</button>
        <button type="button" id="btn-toggle-3d" class="px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 font-semibold flex items-center gap-1.5">
          <i data-lucide="box" class="w-3.5 h-3.5"></i><span id="view-mode-label">${pcb.mode3D ? 'Về 2D' : 'Xem 3D'}</span>
        </button>
        <button type="button" id="btn-flip-3d" class="${pcb.mode3D ? '' : 'hidden'} px-2.5 py-1.5 rounded-lg border border-sky-500/40 bg-sky-500/15 text-sky-300 font-semibold flex items-center gap-1">
          <span>Lật Bo (V+B)</span>
        </button>
        <button type="button" id="btn-run-drc" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1.5 shadow">
          <i data-lucide="shield-check" class="w-4 h-4"></i><span>Chạy DRC &amp; Chấm điểm</span>
        </button>
      </div>
    </div>

    <!-- Level Goal Guide -->
    <div class="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-100 leading-relaxed flex flex-wrap items-center justify-between gap-2">
      <div><strong class="text-sky-300">${lvl.num} — ${escapeHtml(lvl.title)}:</strong> ${escapeHtml(lvl.desc)}</div>
      <div class="font-mono text-[11px] text-amber-300 shrink-0">Chưa nối (MST): <strong id="unrouted-count">${pcb.cachedConn.unroutedPairs.length}</strong></div>
    </div>

    ${lvl.id === 'lvl-1' ? `
    <!-- Level 1 Guided Step-by-Step Coach -->
    <div id="lvl1-coach-bar" class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-mono font-bold text-emerald-300 uppercase tracking-wider text-[11px]">Hướng dẫn từng bước cho người mới (Bài 1)</span>
        <button type="button" id="btn-coach-ghost" class="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 font-mono text-[11px] font-bold transition">
          ${pcb.showGhostGuide ? 'Ẩn đường mẫu' : 'Hiện đường đi dây mẫu'}
        </button>
      </div>
      <div id="lvl1-coach-steps" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]"></div>
    </div>
    ` : ''}

    <!-- Main CAD Workspace -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      <div class="lg:col-span-8 rounded-2xl border border-cad-border bg-cad-panel overflow-hidden flex flex-col">
        <!-- Secondary Canvas Controls -->
        <div class="p-2.5 border-b border-cad-border bg-cad-elevated/50 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" id="layer-top" class="px-2.5 py-1 rounded-lg border font-bold transition">Top</button>
            <button type="button" id="layer-bot" class="px-2.5 py-1 rounded-lg border font-bold transition">Bottom</button>
            <select id="trace-width-select" aria-label="Độ rộng đường mạch" class="px-2 py-1 rounded-lg bg-cad-bg border border-cad-border text-slate-200 font-mono text-xs">
              <option value="8" ${pcb.widthMil === 8 ? 'selected' : ''}>8 mil (0.20 mm) — High-Speed</option>
              <option value="12" ${pcb.widthMil === 12 ? 'selected' : ''}>12 mil (0.30 mm) — Tín hiệu</option>
              <option value="25" ${pcb.widthMil === 25 ? 'selected' : ''}>25 mil (0.64 mm) — Nguồn</option>
              <option value="35" ${pcb.widthMil === 35 ? 'selected' : ''}>35 mil (0.89 mm) — Công suất</option>
            </select>
            <button type="button" id="btn-corner-mode" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg font-mono text-slate-300">Góc: <span class="text-amber-400">${pcb.cornerMode}°</span></button>
            <button type="button" id="btn-toggle-pour" class="px-2.5 py-1 rounded-lg border text-xs font-mono font-semibold">Phủ GND: ${pcb.gndPourActive ? 'BẬT' : 'TẮT'}</button>
            <button type="button" id="btn-toggle-ghost" class="px-2.5 py-1 rounded-lg border text-xs font-mono font-semibold transition ${pcb.showGhostGuide ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/60' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'}">Gợi ý mẫu: ${pcb.showGhostGuide ? 'BẬT' : 'TẮT'}</button>
            <button type="button" id="btn-grid-step" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg font-mono text-slate-300">Lưới: <span class="text-sky-400">${pcb.gridStepPx === 10 ? '1.27' : '0.64'}</span></button>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <div class="inline-flex items-center rounded-lg border border-cad-border bg-cad-bg overflow-hidden font-mono">
              <button type="button" id="btn-zoom-out" class="px-2 py-1 hover:bg-cad-elevated text-slate-300">−</button>
              <button type="button" id="btn-zoom-fit" class="px-2 py-1 text-amber-400 hover:bg-cad-elevated">${Math.round(pcb.zoom * 100)}%</button>
              <button type="button" id="btn-zoom-in" class="px-2 py-1 hover:bg-cad-elevated text-slate-300">+</button>
            </div>
            <button type="button" id="btn-lab-undo" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-300 disabled:opacity-40" ${pcb.undoStack.length === 0 ? 'disabled' : ''}>Hoàn tác</button>
            <button type="button" id="btn-lab-redo" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-300 disabled:opacity-40" ${pcb.redoStack.length === 0 ? 'disabled' : ''}>Làm lại</button>
            <button type="button" id="btn-clear-traces" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-300 hover:text-rose-300">Xóa dây</button>
            <button type="button" id="btn-reset-lab" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-300">Đặt lại</button>
          </div>
        </div>

        <!-- Canvas Area -->
        <div class="relative pcb-canvas-wrap bg-[#090d14]">
          <canvas id="pcb-canvas" class="block w-full h-[380px] sm:h-[440px] cursor-crosshair"></canvas>
          <div id="lab-status-pill" class="pointer-events-none absolute top-2.5 left-2.5 right-2.5 sm:right-auto max-w-full px-3 py-1.5 rounded-full bg-slate-950/90 border border-slate-700 text-[11px] font-mono text-slate-200 flex items-center gap-2 truncate">
            <span class="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
            <span id="lab-status-text" class="truncate">Kéo thả linh kiện sắp xếp. Chọn Đi dây (Ctrl+W) rồi nhấp Pad để nối mạch.</span>
          </div>
          <!-- Floating Mobile Active Route Action Bar -->
          <div id="lab-route-actions" class="hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950/95 border border-amber-500/50 shadow-xl text-xs font-mono">
            <button type="button" id="btn-route-via" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">Thả Via (*)</button>
            <button type="button" id="btn-route-finish" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">Chốt dây</button>
            <button type="button" id="btn-route-cancel" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold">Hủy</button>
          </div>
        </div>

        <!-- Coordinate Footer -->
        <div class="px-3 py-2 border-t border-cad-border bg-cad-elevated/40 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <span id="coord-readout">X: 0.00 mm • Y: 0.00 mm</span>
          <span id="selected-comp-readout">Đang chọn: Chưa chọn</span>
        </div>
      </div>

      <!-- Right Sidebar: Engineering Score + DRC Log + General Missions -->
      <div class="lg:col-span-4 space-y-4">
        <!-- Engineering Score & DRC Panel -->
        <div class="rounded-2xl border border-cad-border bg-cad-panel p-4 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-mono uppercase tracking-wider text-amber-400">DRC &amp; Điểm Kỹ thuật</span>
            <span id="drc-status-badge" class="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cad-bg border border-cad-border text-slate-400">Chưa chạy</span>
          </div>
          <div id="eng-score-box" class="hidden p-3 rounded-xl bg-cad-bg border border-cad-border space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs text-slate-400">Điểm chất lượng Layout</span>
              <span id="eng-score-val" class="text-lg font-mono font-bold text-emerald-400">100/100</span>
            </div>
            <div id="eng-checks-list" class="space-y-1.5 text-[11px]"></div>
          </div>
          <div id="drc-log" class="space-y-1.5 max-h-52 overflow-y-auto scrollbar-thin text-xs">
            <div class="text-slate-400 p-2 rounded-lg bg-cad-bg border border-cad-border">Bấm <strong>Chạy DRC &amp; Chấm điểm</strong> sau khi sắp xếp &amp; đi dây để kiểm tra 6 luật vật lý và chuẩn SI/PI.</div>
          </div>
        </div>

        <!-- Lab General Missions -->
        <div class="rounded-2xl border border-cad-border bg-cad-panel p-4 space-y-2.5">
          <div class="flex items-center justify-between">
            <span class="text-xs font-mono uppercase tracking-wider text-emerald-400">Thử thách CAD (+30 XP)</span>
            <span id="lab-mission-badge" class="text-xs font-mono font-bold text-emerald-300">0/5</span>
          </div>
          <div id="lab-missions-list" class="space-y-2 text-xs"></div>
        </div>
      </div>
    </div>
  `;
}

function renderPcbBugHuntHtml() {
  const bug = PCB_BUG_HUNTS[activePcbBugIdx] || PCB_BUG_HUNTS[0];
  const isSolved = !!appState.solvedPcbBugs?.[bug.id];

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div class="lg:col-span-4 space-y-2">
        <div class="text-xs font-mono uppercase tracking-wider text-rose-400 px-1">5 Bài Duyệt Layout (PCB Bug Hunt)</div>
        ${PCB_BUG_HUNTS.map((b, i) => {
          const solved = !!appState.solvedPcbBugs?.[b.id];
          const act = i === activePcbBugIdx;
          return `
            <button type="button" data-pbug-idx="${i}" class="pbug-case-btn w-full text-left p-3 rounded-xl border transition flex items-start gap-2.5 ${
              act ? 'bg-cad-elevated border-rose-500/60 shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
            }">
              <span class="w-6 h-6 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                solved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/15 text-rose-300 border border-rose-500/35'
              }">${solved ? '✓' : i + 1}</span>
              <div class="min-w-0">
                <div class="text-xs font-bold text-white leading-snug">${escapeHtml(b.title)}</div>
                <div class="text-[10px] font-mono text-slate-400 mt-0.5">${b.level}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="lg:col-span-8 rounded-2xl border border-cad-border bg-cad-panel p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3">
          <div>
            <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/35">${bug.level} • SENIOR PCB REVIEW</span>
            <h3 class="text-base sm:text-lg font-bold text-white mt-1">${escapeHtml(bug.title)}</h3>
          </div>
          ${isSolved ? '<span class="text-xs font-mono font-bold text-emerald-400 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40">✓ Đã bắt đúng lỗi (+45 XP)</span>' : ''}
        </div>
        <p class="text-xs sm:text-sm text-amber-100 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">${escapeHtml(bug.prompt)}</p>

        <div class="rounded-xl border border-cad-border bg-[#090d14] overflow-hidden">
          <canvas id="pcb-bug-canvas" class="block w-full h-[320px] sm:h-[360px] cursor-crosshair"></canvas>
        </div>

        ${isSolved ? `
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35">
              <div class="font-mono font-bold text-rose-400 mb-1">1. LỖI LAYOUT PHÁT HIỆN</div>
              <p class="text-slate-200 leading-relaxed">${escapeHtml(bug.cause)}</p>
            </div>
            <div class="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35">
              <div class="font-mono font-bold text-amber-400 mb-1">2. HẬU QUẢ THỰC TẾ</div>
              <p class="text-slate-200 leading-relaxed">${escapeHtml(bug.impact)}</p>
            </div>
            <div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35">
              <div class="font-mono font-bold text-emerald-400 mb-1">3. CÁCH SỬA CHUẨN</div>
              <p class="text-slate-200 leading-relaxed">${escapeHtml(bug.fix)}</p>
            </div>
          </div>
        ` : '<div class="text-xs text-slate-400 font-mono">Mẹo: Quan sát kỹ khoảng cách tụ, độ rộng dây, mặt phẳng L2 GND và vị trí Via rồi nhấp thẳng vào điểm gây lỗi trên bo mạch.</div>'}
      </div>
    </div>
  `;
}

function renderLabMissionsList() {
  const list = document.getElementById('lab-missions-list');
  const badge = document.getElementById('lab-mission-badge');
  if (!list) return;
  const done = LAB_MISSIONS.filter(m => appState.completedMissions?.[m.id]).length;
  if (badge) badge.textContent = `${done}/${LAB_MISSIONS.length}`;
  list.innerHTML = LAB_MISSIONS.map(m => {
    const ok = !!appState.completedMissions?.[m.id];
    return `
      <div class="p-2.5 rounded-xl border flex items-start gap-2 ${ok ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-cad-bg border-cad-border text-slate-300'}">
        <span class="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${ok ? 'bg-emerald-500 text-slate-950' : 'border border-slate-600 text-slate-500'}">${ok ? '✓' : '•'}</span>
        <span>${escapeHtml(m.text)}</span>
      </div>
    `;
  }).join('');
}

function updateToolbarActiveStyles() {
  const toolStyles = {
    select: 'tool-select',
    route: 'tool-route',
    measure: 'tool-measure'
  };
  Object.entries(toolStyles).forEach(([t, id]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const act = pcb.tool === t;
    el.className = `lab-tool-btn px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition ${
      act ? 'bg-amber-500/20 text-amber-300 border-amber-500/60' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
    }`;
  });
  const lt = document.getElementById('layer-top');
  const lb = document.getElementById('layer-bot');
  if (lt) lt.className = `px-2.5 py-1 rounded-lg border font-bold transition ${pcb.layer === 'top' ? 'bg-red-500/25 text-red-300 border-red-400' : 'bg-cad-bg text-slate-400 border-cad-border'}`;
  if (lb) lb.className = `px-2.5 py-1 rounded-lg border font-bold transition ${pcb.layer === 'bot' ? 'bg-blue-500/25 text-blue-300 border-blue-400' : 'bg-cad-bg text-slate-400 border-cad-border'}`;
  const sl = document.getElementById('btn-single-layer');
  if (sl) sl.className = `px-2.5 py-1.5 rounded-lg border flex items-center gap-1 transition ${pcb.singleLayer ? 'bg-sky-500/20 text-sky-300 border-sky-400' : 'border-cad-border bg-cad-bg text-slate-200'}`;
}

function updateRouteActionBar() {
  const bar = document.getElementById('lab-route-actions');
  if (bar) bar.classList.toggle('hidden', !pcb.routing || pcb.mode3D);
}

function setStatusText(msg) {
  const el = document.getElementById('lab-status-text');
  if (el) el.textContent = msg;
}

export function setLabTool(tool) {
  pcb.tool = tool;
  if (tool !== 'route') pcb.routing = null;
  if (tool !== 'measure') { pcb.measureStart = null; pcb.measureEnd = null; }
  updateToolbarActiveStyles();
  updateRouteActionBar();
  const msgMap = {
    select: 'Chế độ Di chuyển: Kéo linh kiện sắp xếp, Space xoay 90°, L lật Top/Bottom.',
    route: 'Chế độ Đi dây (Ctrl+W): Nhấp Pad/Via/Dây nguồn → đi tới điểm cùng Net (nhấn * thả Via).',
    measure: 'Chế độ Đo (Ctrl+M): Nhấp điểm 1 rồi điểm 2 để đo khoảng cách thực.'
  };
  setStatusText(msgMap[tool] || '');
  renderLvl1CoachSteps();
  drawPcb();
}

export function rotateSelectedComp() {
  const c = pcb.components.find(x => x.id === pcb.selectedCompId) || pcb.components[0];
  if (!c) return;
  pushUndo();
  pcb.selectedCompId = c.id;
  c.rot = (c.rot + 90) % 360;
  pcb.drcStale = true;
  completeLabMission('m-rotate');
  syncConnectivity();
  persistLabDraft();
  drawPcb();
}

export function flipSelectedComp() {
  const c = pcb.components.find(x => x.id === pcb.selectedCompId) || pcb.components[0];
  if (!c) return;
  pushUndo();
  pcb.selectedCompId = c.id;
  c.layer = c.layer === 'top' ? 'bot' : 'top';
  pcb.drcStale = true;
  syncConnectivity();
  persistLabDraft();
  drawPcb();
  showToast(`Đã lật ${c.id} sang lớp ${c.layer === 'top' ? 'Top' : 'Bottom'}`, 'info');
}

export function dropViaAndSwitchLayer() {
  if (!pcb.routing) {
    pcb.layer = pcb.layer === 'top' ? 'bot' : 'top';
    updateToolbarActiveStyles();
    drawPcb();
    showToast(`Đã chuyển lớp vẽ sang ${pcb.layer === 'top' ? 'Top (Đỏ)' : 'Bottom (Xanh)'}`, 'info');
    return;
  }
  pushUndo();
  const pt = { x: snap(pcb.mouseBoard.x), y: snap(pcb.mouseBoard.y) };
  const seg = computeOrthogonal(pcb.routing.points[pcb.routing.points.length - 1], pt);
  const fullPts = [...pcb.routing.points, ...seg];
  if (fullPts.length >= 2) {
    pcb.traces.push({ net: pcb.routing.net, layer: pcb.routing.layer, widthMil: pcb.widthMil, points: fullPts });
  }
  pcb.vias.push({ x: pt.x, y: pt.y, net: pcb.routing.net });
  pcb.layer = pcb.routing.layer === 'top' ? 'bot' : 'top';
  pcb.routing = { net: pcb.routing.net, layer: pcb.layer, points: [pt] };
  pcb.drcStale = true;
  updateToolbarActiveStyles();
  syncConnectivity();
  persistLabDraft();
  drawPcb();
  showToast(`Thả Via [${pcb.routing.net}] & chuyển sang ${pcb.layer.toUpperCase()}`, 'info');
}

export function toggleSingleLayer() {
  pcb.singleLayer = !pcb.singleLayer;
  if (pcb.singleLayer) completeLabMission('m-single');
  updateToolbarActiveStyles();
  drawPcb();
}

export function toggleGndPour() {
  pushUndo();
  pcb.gndPourActive = !pcb.gndPourActive;
  pcb.drcStale = true;
  syncConnectivity();
  persistLabDraft();
  drawPcb();
  showToast(pcb.gndPourActive ? 'Đã phủ đồng Polygon Pour GND (T+G+A)!' : 'Đã tắt vùng phủ đồng GND.', 'info');
}

export function toggle3DMode() {
  pcb.mode3D = !pcb.mode3D;
  if (pcb.mode3D) {
    pcb.routing = null;
    completeLabMission('m-3d');
  }
  const lbl = document.getElementById('view-mode-label');
  if (lbl) lbl.textContent = pcb.mode3D ? 'Về 2D' : 'Xem 3D';
  const flipBtn = document.getElementById('btn-flip-3d');
  if (flipBtn) flipBtn.classList.toggle('hidden', !pcb.mode3D);
  updateRouteActionBar();
  drawPcb();
}

export function flip3DBoard() {
  if (!pcb.mode3D) toggle3DMode();
  pcb.flip3D = !pcb.flip3D;
  drawPcb();
  showToast(`Đã lật bo mạch 3D sang mặt ${pcb.flip3D ? 'BOTTOM' : 'TOP'} (V+B)`, 'info');
}

export function runDrcCheck() {
  const lvl = getLevelObj();
  const { errors, conn, engineering } = runDrcEngine(pcb.components, pcb.traces, pcb.vias, {
    levelId: lvl.id,
    gndPourActive: pcb.gndPourActive,
    planeSplitSlot: lvl.planeSplitSlot
  });
  pcb.cachedConn = conn;
  pcb.drcErrors = errors;
  pcb.drcStale = false;
  pcb.focusedDrcIdx = -1;
  pcb.engScore = engineering.score;
  pcb.engChecks = engineering.checks;

  const cnt = document.getElementById('unrouted-count');
  if (cnt) cnt.textContent = String(conn.unroutedPairs.length);

  const badge = document.getElementById('drc-status-badge');
  const log = document.getElementById('drc-log');
  const scoreBox = document.getElementById('eng-score-box');
  const scoreVal = document.getElementById('eng-score-val');
  const checksEl = document.getElementById('eng-checks-list');

  if (scoreBox && scoreVal && checksEl) {
    scoreBox.classList.remove('hidden');
    scoreVal.textContent = `${engineering.score}/100`;
    scoreVal.className = `text-lg font-mono font-bold ${engineering.score >= 85 ? 'text-emerald-400' : engineering.score >= 60 ? 'text-amber-400' : 'text-rose-400'}`;
    checksEl.innerHTML = engineering.checks.map(ck => `
      <div class="flex items-start justify-between gap-2 p-2 rounded-lg border ${ck.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-amber-500/10 border-amber-500/35 text-amber-200'}">
        <span>${ck.ok ? '✓' : '⚠'} ${escapeHtml(ck.label)}</span>
        <span class="font-mono font-bold shrink-0">${escapeHtml(ck.metric)}</span>
      </div>
    `).join('');
  }

  if (errors.length === 0) {
    if (badge) {
      badge.textContent = 'PASS • 0 LỖI';
      badge.className = 'text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/50 text-emerald-300';
    }
    if (log) log.innerHTML = `<div class="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200"><strong>Tuyệt vời! 0 lỗi DRC.</strong> Điểm kỹ thuật: <strong>${engineering.score}/100</strong>.</div>`;
    if (engineering.score >= 80) {
      if (!appState.completedLabLevels) appState.completedLabLevels = {};
      const prev = appState.completedLabLevels[lvl.id] || 0;
      appState.completedLabLevels[lvl.id] = Math.max(prev, engineering.score);
      completeLabMission('m-drc');
      saveState();
      showToast(`Hoàn thành ${lvl.num} với ${engineering.score}/100 điểm kỹ thuật! (+60 XP)`, 'success');
    } else {
      showToast(`Đạt 0 lỗi DRC (${engineering.score}/100) — tối ưu thêm tiêu chí SI/PI để ≥ 85 điểm!`, 'info');
    }
  } else {
    if (badge) {
      badge.textContent = `${errors.length} LỖI DRC`;
      badge.className = 'text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-500/20 border border-rose-500/50 text-rose-300';
    }
    if (log) {
      log.innerHTML = errors.map((er, idx) => `
        <button type="button" data-drc-idx="${idx}" class="drc-item-btn w-full text-left p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 text-rose-200 transition">
          <div class="font-mono font-bold text-[10px] text-rose-400">${escapeHtml(er.type)}</div>
          <div class="mt-0.5">${escapeHtml(er.msg)}</div>
        </button>
      `).join('');
      log.querySelectorAll('.drc-item-btn').forEach(b => {
        b.addEventListener('click', () => {
          pcb.focusedDrcIdx = Number(b.dataset.drcIdx);
          if (pcb.mode3D) toggle3DMode();
          drawPcb();
        });
      });
    }
    showToast(`DRC phát hiện ${errors.length} lỗi (nhấp vào lỗi để soi vị trí).`, 'warn');
  }
  renderLvl1CoachSteps();
  drawPcb();
  return { errors, conn, engineering };
}

function snap(v) { return Math.round(v / pcb.gridStepPx) * pcb.gridStepPx; }

function computeOrthogonal(p1, p2) {
  if (pcb.cornerMode === '90') {
    if (Math.abs(p2.x - p1.x) < 1 || Math.abs(p2.y - p1.y) < 1) return [{ x: p2.x, y: p2.y }];
    return [{ x: p2.x, y: p1.y }, { x: p2.x, y: p2.y }];
  }
  const dx = p2.x - p1.x, dy = p2.y - p1.y;
  const adx = Math.abs(dx), ady = Math.abs(dy);
  if (adx < 1 || ady < 1 || Math.abs(adx - ady) < 1) return [{ x: p2.x, y: p2.y }];
  if (adx > ady) return [{ x: p1.x + Math.sign(dx) * (adx - ady), y: p1.y }, { x: p2.x, y: p2.y }];
  return [{ x: p1.x, y: p1.y + Math.sign(dy) * (ady - adx) }, { x: p2.x, y: p2.y }];
}

function screenToBoard(clientX, clientY) {
  const rect = pcbCanvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const cw = rect.width, ch = rect.height;
  const scale = Math.min(cw / 640, ch / 420) * pcb.zoom;
  const ox = (cw - 640 * scale) / 2;
  const oy = (ch - 420 * scale) / 2;
  return { x: (sx - ox) / scale, y: (sy - oy) / scale };
}

function findHitTarget(bx, by) {
  const padTol = pcb.tapRouteMode ? 14 : 5;
  for (const p of getAllPads(pcb.components)) {
    if (Math.hypot(bx - p.x, by - p.y) <= PAD_RADIUS + padTol) return { kind: 'pad', obj: p, x: p.x, y: p.y, net: p.net };
  }
  for (const v of pcb.vias) {
    if (Math.hypot(bx - v.x, by - v.y) <= VIA_RADIUS + padTol) return { kind: 'via', obj: v, x: v.x, y: v.y, net: v.net };
  }
  for (const tr of pcb.traces) {
    if (tr.layer !== pcb.layer) continue;
    for (let i = 0; i < tr.points.length - 1; i++) {
      if (distPtToSeg(bx, by, tr.points[i].x, tr.points[i].y, tr.points[i + 1].x, tr.points[i + 1].y) <= traceWidthPx(tr.widthMil) / 2 + padTol) {
        return { kind: 'trace', obj: tr, x: snap(bx), y: snap(by), net: tr.net };
      }
    }
  }
  return null;
}

function findCompAt(bx, by) {
  for (let i = pcb.components.length - 1; i >= 0; i--) {
    const c = pcb.components[i];
    const hw = (c.rot % 180 === 0 ? c.w : c.h) / 2;
    const hh = (c.rot % 180 === 0 ? c.h : c.w) / 2;
    if (bx >= c.x - hw && bx <= c.x + hw && by >= c.y - hh && by <= c.y + hh) return c;
  }
  return null;
}

function finishActiveRoute() {
  if (!pcb.routing) return;
  if (pcb.routing.points.length >= 2) {
    pushUndo();
    pcb.traces.push({ net: pcb.routing.net, layer: pcb.routing.layer, widthMil: pcb.widthMil, points: [...pcb.routing.points] });
    pcb.drcStale = true;
    syncConnectivity();
    persistLabDraft();
  }
  pcb.routing = null;
  updateRouteActionBar();
  drawPcb();
}

function bindCadLabEvents() {
  const sec = document.getElementById('view-lab');
  if (!sec) return;
  pcbCanvas = sec.querySelector('#pcb-canvas');
  pcbCtx = pcbCanvas?.getContext('2d') || null;

  sec.querySelectorAll('.lab-lvl-btn').forEach(btn => {
    btn.addEventListener('click', () => loadLevel(btn.dataset.lvlId, false));
  });

  sec.querySelector('#tool-select')?.addEventListener('click', () => setLabTool('select'));
  sec.querySelector('#tool-route')?.addEventListener('click', () => setLabTool('route'));
  sec.querySelector('#btn-tap-route')?.addEventListener('click', () => {
    pcb.tapRouteMode = !pcb.tapRouteMode;
    if (pcb.tapRouteMode) setLabTool('route');
    const b = document.getElementById('btn-tap-route');
    if (b) {
      b.className = `px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1 transition ${
        pcb.tapRouteMode ? 'bg-teal-500/20 text-teal-300 border-teal-400/60' : 'border-cad-border bg-cad-bg text-slate-300 hover:text-white'
      }`;
      b.innerHTML = `<i data-lucide="hand" class="w-3.5 h-3.5"></i><span>2 Chạm: ${pcb.tapRouteMode ? 'BẬT' : 'TẮT'}</span>`;
      if (window.lucide) lucide.createIcons();
    }
    showToast(pcb.tapRouteMode ? 'Đã bật Đi dây 2 Chạm (chạm Pad 1 → chạm Pad 2 tự nối 45° siêu mượt cho iPhone!)' : 'Đã tắt chế độ Đi dây 2 Chạm.', 'info');
  });
  sec.querySelector('#tool-measure')?.addEventListener('click', () => setLabTool('measure'));
  sec.querySelector('#btn-rotate')?.addEventListener('click', rotateSelectedComp);
  sec.querySelector('#btn-flip')?.addEventListener('click', flipSelectedComp);
  sec.querySelector('#btn-via')?.addEventListener('click', dropViaAndSwitchLayer);
  sec.querySelector('#btn-single-layer')?.addEventListener('click', toggleSingleLayer);
  sec.querySelector('#btn-toggle-pour')?.addEventListener('click', toggleGndPour);
  sec.querySelector('#btn-toggle-ghost')?.addEventListener('click', toggleGhostGuide);
  sec.querySelector('#btn-coach-ghost')?.addEventListener('click', toggleGhostGuide);
  sec.querySelector('#btn-toggle-3d')?.addEventListener('click', toggle3DMode);
  sec.querySelector('#btn-flip-3d')?.addEventListener('click', flip3DBoard);
  sec.querySelector('#btn-run-drc')?.addEventListener('click', runDrcCheck);
  sec.querySelector('#btn-toggle-unit')?.addEventListener('click', e => {
    pcb.unit = pcb.unit === 'mm' ? 'mil' : 'mm';
    e.currentTarget.textContent = pcb.unit;
    drawPcb();
  });
  sec.querySelector('#layer-top')?.addEventListener('click', () => { pcb.layer = 'top'; updateToolbarActiveStyles(); drawPcb(); });
  sec.querySelector('#layer-bot')?.addEventListener('click', () => { pcb.layer = 'bot'; updateToolbarActiveStyles(); drawPcb(); });
  sec.querySelector('#trace-width-select')?.addEventListener('change', e => { pcb.widthMil = Number(e.target.value) || 12; });
  sec.querySelector('#btn-corner-mode')?.addEventListener('click', e => {
    pcb.cornerMode = pcb.cornerMode === '45' ? '90' : '45';
    e.currentTarget.innerHTML = `Góc: <span class="text-amber-400">${pcb.cornerMode}°</span>`;
    drawPcb();
  });
  sec.querySelector('#btn-grid-step')?.addEventListener('click', e => {
    pcb.gridStepPx = pcb.gridStepPx === 10 ? 5 : 10;
    e.currentTarget.innerHTML = `Lưới: <span class="text-sky-400">${pcb.gridStepPx === 10 ? '1.27' : '0.64'}</span>`;
    drawPcb();
  });
  sec.querySelector('#btn-zoom-in')?.addEventListener('click', () => { pcb.zoom = Math.min(2.0, +(pcb.zoom + 0.15).toFixed(2)); updateZoomText(); drawPcb(); });
  sec.querySelector('#btn-zoom-out')?.addEventListener('click', () => { pcb.zoom = Math.max(0.65, +(pcb.zoom - 0.15).toFixed(2)); updateZoomText(); drawPcb(); });
  sec.querySelector('#btn-zoom-fit')?.addEventListener('click', () => { pcb.zoom = 1; updateZoomText(); drawPcb(); });
  sec.querySelector('#btn-lab-undo')?.addEventListener('click', undoLab);
  sec.querySelector('#btn-lab-redo')?.addEventListener('click', redoLab);
  sec.querySelector('#btn-clear-traces')?.addEventListener('click', () => {
    if (pcb.traces.length || pcb.vias.length) {
      pushUndo();
      pcb.traces = []; pcb.vias = []; pcb.routing = null; pcb.drcStale = true;
      syncConnectivity(); persistLabDraft(); updateRouteActionBar(); drawPcb();
      showToast('Đã xóa toàn bộ dây & Via.', 'info');
    }
  });
  sec.querySelector('#btn-reset-lab')?.addEventListener('click', () => { loadLevel(activeLevelId, false, true); showToast('Đã đặt lại bài Lab & xóa bản nháp.', 'info'); });
  sec.querySelector('#btn-route-via')?.addEventListener('click', dropViaAndSwitchLayer);
  sec.querySelector('#btn-route-finish')?.addEventListener('click', finishActiveRoute);
  sec.querySelector('#btn-route-cancel')?.addEventListener('click', () => { pcb.routing = null; updateRouteActionBar(); drawPcb(); });

  // Pointer events on canvas
  if (pcbCanvas) {
    pcbCanvas.addEventListener('pointerdown', e => {
      if (e.button === 2) { pcb.routing = null; updateRouteActionBar(); drawPcb(); return; }
      pcbCanvas.setPointerCapture?.(e.pointerId);
      if (pcb.mode3D) {
        pcb.orbitDragging = true;
        pcb.orbitLast = { x: e.clientX, y: e.clientY };
        return;
      }
      const pt = screenToBoard(e.clientX, e.clientY);
      pcb.mouseBoard = pt;

      if (pcb.tool === 'select') {
        const comp = findCompAt(pt.x, pt.y);
        if (comp) {
          pcb.selectedCompId = comp.id;
          pcb.draggingCompId = comp.id;
          pcb.dragMoved = false;
          pcb.dragOffset = { x: pt.x - comp.x, y: pt.y - comp.y };
          const rd = document.getElementById('selected-comp-readout');
          if (rd) rd.textContent = `Đang chọn: ${comp.id} (${comp.name}) • ${comp.layer.toUpperCase()} • ${comp.rot}°`;
        } else {
          pcb.selectedCompId = null;
        }
        drawPcb();
      } else if (pcb.tool === 'route') {
        const hit = findHitTarget(pt.x, pt.y);
        if (!pcb.routing) {
          if (hit) {
            pcb.routing = { net: hit.net, layer: pcb.layer, points: [{ x: hit.x, y: hit.y }] };
            setStatusText(pcb.tapRouteMode
              ? `[2 Chạm] Đã chọn nguồn [${hit.net}] — chạm tiếp vào Pad đích cùng Net để tự nối 45°!`
              : `Đang đi dây [${hit.net}] trên ${pcb.layer.toUpperCase()} — nhấp Pad/Via/Dây cùng Net để chốt, nhấn * thả Via.`);
            updateRouteActionBar();
          } else {
            showToast('Hãy nhấp vào Pad, Via hoặc đoạn dây có sẵn để bắt đầu đi dây!', 'warn');
          }
        } else {
          if (hit && hit.net === pcb.routing.net) {
            pushUndo();
            const seg = computeOrthogonal(pcb.routing.points[pcb.routing.points.length - 1], { x: hit.x, y: hit.y });
            pcb.traces.push({ net: pcb.routing.net, layer: pcb.routing.layer, widthMil: pcb.widthMil, points: [...pcb.routing.points, ...seg] });
            pcb.routing = null;
            pcb.drcStale = true;
            syncConnectivity();
            persistLabDraft();
            updateRouteActionBar();
            setStatusText('Đã nối dây & tự động lưu! Tiếp tục đi dây hoặc bấm Chạy DRC.');
          } else if (hit && hit.net !== pcb.routing.net) {
            showToast(`Sai Net! Đang đi [${pcb.routing.net}], không thể nối vào [${hit.net}].`, 'error');
          } else if (!pcb.tapRouteMode) {
            const snapped = { x: snap(pt.x), y: snap(pt.y) };
            const seg = computeOrthogonal(pcb.routing.points[pcb.routing.points.length - 1], snapped);
            pcb.routing.points.push(...seg);
          }
        }
        drawPcb();
      } else if (pcb.tool === 'measure') {
        if (!pcb.measureStart || pcb.measureEnd) {
          pcb.measureStart = { x: snap(pt.x), y: snap(pt.y) };
          pcb.measureEnd = null;
        } else {
          pcb.measureEnd = { x: snap(pt.x), y: snap(pt.y) };
        }
        drawPcb();
      }
    });

    pcbCanvas.addEventListener('pointermove', e => {
      if (pcb.mode3D && pcb.orbitDragging) {
        const dx = e.clientX - pcb.orbitLast.x;
        const dy = e.clientY - pcb.orbitLast.y;
        pcb.orbitLast = { x: e.clientX, y: e.clientY };
        pcb.yaw3D += dx * 0.01;
        pcb.pitch3D = Math.max(0.18, Math.min(1.42, pcb.pitch3D + dy * 0.008));
        drawPcb();
        return;
      }
      const pt = screenToBoard(e.clientX, e.clientY);
      pcb.mouseBoard = pt;
      const cr = document.getElementById('coord-readout');
      if (cr) {
        const xm = (pt.x - BOARD_RECT.x) * PX_TO_MM;
        const ym = (pt.y - BOARD_RECT.y) * PX_TO_MM;
        cr.textContent = pcb.unit === 'mm'
          ? `X: ${xm.toFixed(2)} mm • Y: ${ym.toFixed(2)} mm`
          : `X: ${(xm / 0.0254).toFixed(0)} mil • Y: ${(ym / 0.0254).toFixed(0)} mil`;
      }
      if (pcb.draggingCompId) {
        const comp = pcb.components.find(c => c.id === pcb.draggingCompId);
        if (comp) {
          if (!pcb.dragMoved) { pushUndo(); pcb.dragMoved = true; }
          const nx = snap(pt.x - pcb.dragOffset.x);
          const ny = snap(pt.y - pcb.dragOffset.y);
          comp.x = Math.max(BOARD_RECT.x + 26, Math.min(BOARD_RECT.x + BOARD_RECT.w - 26, nx));
          comp.y = Math.max(BOARD_RECT.y + 26, Math.min(BOARD_RECT.y + BOARD_RECT.h - 26, ny));
          pcb.drcStale = true;
          syncConnectivity();
        }
      }
      drawPcb();
    });

    pcbCanvas.addEventListener('pointerup', () => {
      if (pcb.draggingCompId && pcb.dragMoved) persistLabDraft();
      pcb.draggingCompId = null;
      pcb.orbitDragging = false;
    });
    pcbCanvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  updateToolbarActiveStyles();
  syncConnectivity();
  renderLabMissionsList();
  updateRouteActionBar();
}

function updateZoomText() {
  const el = document.getElementById('btn-zoom-fit');
  if (el) el.textContent = `${Math.round(pcb.zoom * 100)}%`;
}

export function resizePcbCanvas() {
  if (!pcbCanvas) return;
  const rect = pcbCanvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  pcbCanvas.width = Math.round(rect.width * dpr);
  pcbCanvas.height = Math.round(rect.height * dpr);
  if (pcbCtx) pcbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

export function drawPcb() {
  if (!pcbCanvas || !pcbCtx) return;
  const rect = pcbCanvas.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;
  const cw = rect.width, ch = rect.height;
  const lvl = getLevelObj();

  if (pcb.mode3D) {
    drawPcb3D(pcbCtx, cw, ch, {
      components: pcb.components,
      traces: pcb.traces,
      vias: pcb.vias,
      zoom: pcb.zoom,
      yaw3D: pcb.yaw3D,
      pitch3D: pcb.pitch3D,
      flip3D: pcb.flip3D,
      gndPourActive: pcb.gndPourActive,
      is4Layer: lvl.is4Layer
    });
    return;
  }

  const ctx = pcbCtx;
  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, cw, ch);

  const scale = Math.min(cw / 640, ch / 420) * pcb.zoom;
  const ox = (cw - 640 * scale) / 2;
  const oy = (ch - 420 * scale) / 2;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  // Board FR-4 surface
  ctx.fillStyle = pcb.gndPourActive ? 'rgba(16, 185, 129, 0.14)' : '#101826';
  ctx.fillRect(BOARD_RECT.x, BOARD_RECT.y, BOARD_RECT.w, BOARD_RECT.h);

  // Grid dots
  ctx.fillStyle = 'rgba(148,163,184,0.22)';
  for (let gx = BOARD_RECT.x; gx <= BOARD_RECT.x + BOARD_RECT.w; gx += GRID_PX) {
    for (let gy = BOARD_RECT.y; gy <= BOARD_RECT.y + BOARD_RECT.h; gy += GRID_PX) {
      ctx.fillRect(gx - 0.7, gy - 0.7, 1.4, 1.4);
    }
  }

  // Polygon Pour GND hatching indicator
  if (pcb.gndPourActive) {
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.lineWidth = 1;
    for (let d = -BOARD_RECT.h; d < BOARD_RECT.w; d += 18) {
      ctx.beginPath();
      ctx.moveTo(BOARD_RECT.x + Math.max(0, d), BOARD_RECT.y + Math.max(0, -d));
      ctx.lineTo(BOARD_RECT.x + Math.min(BOARD_RECT.w, d + BOARD_RECT.h), BOARD_RECT.y + Math.min(BOARD_RECT.h, BOARD_RECT.w - d));
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(52, 211, 153, 0.75)';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.fillText(lvl.is4Layer ? 'L2: SOLID GND PLANE' : 'BOTTOM: POLYGON POUR (GND)', BOARD_RECT.x + 10, BOARD_RECT.y + BOARD_RECT.h - 10);
  }

  // Level 4 L2 Plane Split Obstacle (visual warning!)
  if (lvl.planeSplitSlot) {
    const s = lvl.planeSplitSlot;
    ctx.save();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 12;
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
    ctx.globalAlpha = 0.95;
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fb923c';
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(s.label ? s.label.split('(')[0].trim() : 'KHE CẮT L2 GND', s.x1, s.y1 - 8);
    ctx.fillText(s.subLabel || '(ĐI VÒNG PHÍA TRÊN!)', s.x1, s.y2 + 14);
    ctx.restore();
  }

  // Keep-Out border
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 2;
  ctx.strokeRect(BOARD_RECT.x, BOARD_RECT.y, BOARD_RECT.w, BOARD_RECT.h);

  // Ghost Reference Solution Overlay (all 4 levels)
  if (pcb.showGhostGuide) {
    drawGhostGuide(ctx, lvl);
  }

  // Traces (Bottom first, then Top)
  for (const drawLayer of ['bot', 'top']) {
    const dim = pcb.singleLayer && pcb.layer !== drawLayer;
    ctx.save();
    ctx.globalAlpha = dim ? 0.14 : 0.95;
    ctx.strokeStyle = drawLayer === 'top' ? '#ef4444' : '#3b82f6';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const tr of pcb.traces) {
      if (tr.layer !== drawLayer || tr.points.length < 2) continue;
      ctx.lineWidth = traceWidthPx(tr.widthMil);
      ctx.beginPath();
      tr.points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Active routing preview
  if (pcb.routing) {
    const last = pcb.routing.points[pcb.routing.points.length - 1];
    const snapPt = { x: snap(pcb.mouseBoard.x), y: snap(pcb.mouseBoard.y) };
    const prevSeg = computeOrthogonal(last, snapPt);
    const pts = [...pcb.routing.points, ...prevSeg];
    ctx.save();
    ctx.strokeStyle = pcb.routing.layer === 'top' ? '#f87171' : '#60a5fa';
    ctx.lineWidth = traceWidthPx(pcb.widthMil);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.restore();
  }

  // Vias
  for (const v of pcb.vias) {
    ctx.beginPath(); ctx.arc(v.x, v.y, VIA_RADIUS, 0, Math.PI * 2); ctx.fillStyle = '#eab308'; ctx.fill();
    ctx.beginPath(); ctx.arc(v.x, v.y, 2.8, 0, Math.PI * 2); ctx.fillStyle = '#090d14'; ctx.fill();
  }

  // Components & Pads
  for (const c of pcb.components) {
    const dim = pcb.singleLayer && pcb.layer !== c.layer;
    const hw = (c.rot % 180 === 0 ? c.w : c.h) / 2;
    const hh = (c.rot % 180 === 0 ? c.h : c.w) / 2;
    ctx.save();
    ctx.globalAlpha = dim ? 0.2 : 1;
    ctx.fillStyle = c.layer === 'top' ? 'rgba(30,41,59,0.78)' : 'rgba(30,58,138,0.45)';
    ctx.strokeStyle = c.id === pcb.selectedCompId ? '#38bdf8' : '#facc15';
    ctx.lineWidth = c.id === pcb.selectedCompId ? 2.4 : 1.5;
    ctx.fillRect(c.x - hw, c.y - hh, hw * 2, hh * 2);
    ctx.strokeRect(c.x - hw, c.y - hh, hw * 2, hh * 2);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(c.id, c.x, c.y - hh - 5);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '8.5px "JetBrains Mono", monospace';
    ctx.fillText(c.name, c.x, c.y + hh + 11);
    ctx.restore();

    for (const p of c.pads) {
      const pos = getPadWorldPos(c, p);
      ctx.beginPath(); ctx.arc(pos.x, pos.y, PAD_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = (pcb.routing && pcb.routing.net === p.net) ? '#38bdf8' : '#d97706';
      ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = '#fef08a'; ctx.stroke();
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 3.1, 0, Math.PI * 2); ctx.fillStyle = '#090d14'; ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.net, pos.x, pos.y + PAD_RADIUS + 9);
    }
  }

  // Kruskal MST Ratsnest airwires
  ctx.save();
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  for (const pair of pcb.cachedConn.unroutedPairs) {
    ctx.beginPath();
    ctx.moveTo(pair.a.x, pair.a.y);
    ctx.lineTo(pair.b.x, pair.b.y);
    ctx.stroke();
  }
  ctx.restore();

  // DRC error markers
  pcb.drcErrors.forEach((er, idx) => {
    const foc = idx === pcb.focusedDrcIdx;
    ctx.save();
    ctx.strokeStyle = foc ? '#fde047' : '#fb7185';
    ctx.lineWidth = foc ? 3 : 2;
    ctx.beginPath();
    ctx.arc(er.x, er.y, foc ? 16 : 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  });

  // Measure tool line
  if (pcb.measureStart) {
    const end = pcb.measureEnd || { x: snap(pcb.mouseBoard.x), y: snap(pcb.mouseBoard.y) };
    const distMm = Math.hypot(end.x - pcb.measureStart.x, end.y - pcb.measureStart.y) * PX_TO_MM;
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(pcb.measureStart.x, pcb.measureStart.y); ctx.lineTo(end.x, end.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#0f172a';
    const mx = (pcb.measureStart.x + end.x) / 2, my = (pcb.measureStart.y + end.y) / 2;
    ctx.fillRect(mx - 38, my - 12, 76, 18);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(pcb.unit === 'mm' ? `${distMm.toFixed(2)} mm` : `${(distMm / 0.0254).toFixed(0)} mil`, mx, my);
    ctx.restore();
  }

  ctx.restore();
}

function drawGhostGuide(ctx, lvl) {
  ctx.save();
  const drawPath = (pts, widthPx = 4, color = 'rgba(34, 211, 238, 0.55)', label = null) => {
    if (!pts || pts.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = widthPx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.stroke();
    if (label) {
      const a = pts[0], b = pts[1];
      const lx = (a[0] + b[0]) / 2;
      const ly = Math.min(a[1], b[1]) - 8;
      ctx.setLineDash([]);
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  };

  const drawTargetZone = (x, y, w, h, text) => {
    ctx.save();
    ctx.fillStyle = 'rgba(34, 211, 238, 0.10)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 8.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y - h / 2 - 4);
    ctx.restore();
  };

  const drawBanner = (text) => {
    ctx.save();
    ctx.fillStyle = 'rgba(8, 51, 68, 0.88)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.fillRect(BOARD_RECT.x + 8, BOARD_RECT.y + 8, BOARD_RECT.w - 16, 20);
    ctx.strokeRect(BOARD_RECT.x + 8, BOARD_RECT.y + 8, BOARD_RECT.w - 16, 20);
    ctx.fillStyle = '#a5f3fc';
    ctx.font = 'bold 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(text, BOARD_RECT.x + BOARD_RECT.w / 2, BOARD_RECT.y + 21);
    ctx.restore();
  };

  const padPos = (compId, padId) => {
    const c = pcb.components.find(k => k.id === compId);
    const p = c?.pads.find(k => k.id === padId);
    return c && p ? getPadWorldPos(c, p) : null;
  };

  if (lvl.id === 'lvl-1') {
    const j5 = padPos('J1', 'J1-1'), uIn = padPos('U1', 'U1-1');
    const uOut = padPos('U1', 'U1-3'), r1 = padPos('R1', 'R1-1'), r2 = padPos('R1', 'R1-2');
    const c1 = padPos('C1', 'C1-1'), ledA = padPos('LED1', 'LED1-1');
    if (j5 && uIn) drawPath([[j5.x, j5.y], [uIn.x - 24, j5.y], [uIn.x, uIn.y]], 6.5, 'rgba(34, 211, 238, 0.65)', '+5V (25 mil)');
    if (uOut && r1) drawPath([[uOut.x, uOut.y], [r1.x - 16, uOut.y], [r1.x, r1.y]], 6.5, 'rgba(34, 211, 238, 0.65)', '+3V3 (25 mil)');
    if (uOut && c1) drawPath([[uOut.x, uOut.y], [uOut.x, c1.y - 24], [c1.x, c1.y]], 5.5, 'rgba(34, 211, 238, 0.55)');
    if (r2 && ledA) drawPath([[r2.x, r2.y], [ledA.x, r2.y], [ledA.x, ledA.y]], 3.5, 'rgba(34, 211, 238, 0.65)', 'LED_A (12 mil)');
    drawBanner('GỢI Ý MẪU BÀI 1: Đi dây theo nét xanh ngọc + Bật "Phủ GND" để nối tự động toàn bộ GND');
  } else if (lvl.id === 'lvl-2') {
    drawTargetZone(218, 174, 58, 34, 'KÉO C1 VÀO ĐÂY (≤ 9mm)');
    drawTargetZone(398, 200, 62, 40, 'KÉO Y1 VÀO ĐÂY (NGẮN)');
    drawPath([[134, 274], [200, 274], [200, 174], [264, 174]], 6, 'rgba(34, 211, 238, 0.6)', '+3V3 (25 mil)');
    drawPath([[336, 180], [378, 180], [378, 200]], 3, 'rgba(34, 211, 238, 0.6)', 'OSC_IN');
    drawPath([[336, 220], [418, 220], [418, 200]], 3, 'rgba(34, 211, 238, 0.6)', 'OSC_OUT');
    drawBanner('GỢI Ý MẪU BÀI 2: Kéo C1 sát VDD, Y1 sát OSC_IN/OUT → Đi dây ngắn → Bật Phủ GND (T+G+A)');
  } else if (lvl.id === 'lvl-3') {
    drawTargetZone(222, 200, 60, 38, 'KÉO CIN SÁT U1');
    drawTargetZone(388, 176, 70, 56, 'KÉO L1 SÁT SW');
    drawTargetZone(470, 210, 62, 38, 'KÉO COUT SÁT L1');
    drawPath([[119, 182], [204, 182], [272, 182]], 7, 'rgba(34, 211, 238, 0.65)', '+12V (25-35 mil)');
    drawPath([[328, 182], [366, 176]], 7.5, 'rgba(34, 211, 238, 0.75)', 'SW NGẮN');
    drawPath([[410, 176], [452, 210], [452, 315], [420, 315]], 6.5, 'rgba(34, 211, 238, 0.55)', '+5V');
    drawPath([[328, 218], [328, 315], [380, 315]], 3, 'rgba(56, 189, 248, 0.75)', 'FB (TRÁNH XA SW)');
    drawBanner('GỢI Ý MẪU BÀI 3: Gom CIN + U1 + L1 tạo Hot Loop nhỏ gọn, dây công suất ≥ 25 mil');
  } else if (lvl.id === 'lvl-4') {
    drawPath([[133, 194], [220, 194], [260, 194], [286, 102], [358, 102], [408, 194], [451, 194]], 3.2, 'rgba(34, 211, 238, 0.75)', 'USB_DP (VÒNG LÊN TRÊN)');
    drawPath([[133, 226], [220, 226], [268, 226], [296, 118], [348, 118], [398, 226], [451, 226]], 3.2, 'rgba(56, 189, 248, 0.75)', 'USB_DM (SONG SONG)');
    drawBanner('GỢI Ý MẪU BÀI 4: Đi cặp USB D+/D− song song vòng LÊN TRÊN khe cắt cam (Y < 145) để ΔL ≤ 1.8 mm');
  } else if (lvl.id === 'lvl-5') {
    drawTargetZone(186, 270, 56, 66, 'KÉO TVS D1 SÁT J1');
    drawPath([[284, 125], [507, 125]], 4.0, 'rgba(192, 132, 252, 0.8)', 'RF_50 NGẮN (50Ω)');
    drawPath([[128, 256], [186, 256], [400, 256]], 3.2, 'rgba(34, 211, 238, 0.75)', 'RS485_A');
    drawPath([[128, 284], [186, 284], [400, 284]], 3.2, 'rgba(56, 189, 248, 0.75)', 'RS485_B');
    drawBanner('GỢI Ý MẪU BÀI 5: Kéo TVS D1 sát J1 (≤ 20mm) → Đi RF_50 thẳng ra ANT1 → Đi RS-485 phía dưới');
  }
  ctx.restore();
}

// ==================== PCB REVIEW BUG HUNT CANVAS ====================
function bindPcbBugHuntEvents() {
  const sec = document.getElementById('view-lab');
  if (!sec) return;
  sec.querySelectorAll('.pbug-case-btn').forEach(btn => {
    btn.addEventListener('click', () => { activePcbBugIdx = Number(btn.dataset.pbugIdx); renderLabView(); });
  });

  const canvas = sec.querySelector('#pcb-bug-canvas');
  if (!canvas) return;
  canvas.addEventListener('pointerdown', e => {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 640, rect.height / 400);
    const ox = (rect.width - 640 * scale) / 2;
    const oy = (rect.height - 400 * scale) / 2;
    const bx = (e.clientX - rect.left - ox) / scale;
    const by = (e.clientY - rect.top - oy) / scale;

    const bug = PCB_BUG_HUNTS[activePcbBugIdx];
    const dist = Math.hypot(bx - bug.hotspot.x, by - bug.hotspot.y);
    if (dist <= bug.hotspot.r + 14) {
      const first = !appState.solvedPcbBugs?.[bug.id];
      if (!appState.solvedPcbBugs) appState.solvedPcbBugs = {};
      appState.solvedPcbBugs[bug.id] = true;
      saveState();
      if (first) showToast(`Chẩn đoán chính xác lỗi PCB! (+45 XP)`, 'success');
      renderLabView();
    } else {
      showToast('Chưa đúng vị trí lỗi — hãy soi kỹ lại bố cục bo mạch!', 'warn');
    }
  });
}

function drawPcbBugCanvas() {
  const canvas = document.getElementById('pcb-bug-canvas');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cw = rect.width, ch = rect.height;
  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, cw, ch);
  const scale = Math.min(cw / 640, ch / 400);
  const ox = (cw - 640 * scale) / 2;
  const oy = (ch - 400 * scale) / 2;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  // FR-4 Board
  ctx.fillStyle = '#0f2922';
  ctx.fillRect(40, 30, 560, 340);
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 30, 560, 340);

  const bug = PCB_BUG_HUNTS[activePcbBugIdx];
  const solved = !!appState.solvedPcbBugs?.[bug.id];

  const drawBox = (x, y, w, h, id, sub, stroke = '#facc15') => {
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = stroke; ctx.lineWidth = 1.8;
    ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText(id, x + w / 2, y + h / 2 - 4);
    ctx.fillStyle = '#94a3b8'; ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(sub, x + w / 2, y + h / 2 + 12);
  };

  if (bug.renderHint === 'decoupling') {
    drawBox(110, 120, 110, 110, 'U1 STM32', 'VDD / GND');
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(220, 150); ctx.lineTo(390, 150); ctx.lineTo(390, 300); ctx.lineTo(455, 300); ctx.stroke();
    ctx.fillStyle = '#f87171'; ctx.font = '10px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('Dây nguồn dài ~40 mm!', 320, 140);
    drawBox(455, 280, 72, 40, 'C2 100nF', 'DECOUPLING', '#38bdf8');
  } else if (bug.renderHint === 'splitplane') {
    ctx.fillStyle = 'rgba(16,185,129,0.22)'; ctx.fillRect(44, 34, 260, 332); ctx.fillRect(336, 34, 260, 332);
    ctx.fillStyle = '#090d14'; ctx.fillRect(304, 34, 32, 332);
    ctx.fillStyle = '#fb923c'; ctx.font = 'bold 10px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('KHE CẮT L2 GND', 320, 58);
    drawBox(90, 155, 76, 100, 'J1 USB', 'D+ / D−');
    drawBox(460, 155, 96, 100, 'U1 MCU', 'USB HS');
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(166, 195); ctx.lineTo(460, 195); ctx.moveTo(166, 215); ctx.lineTo(460, 215); ctx.stroke();
  } else if (bug.renderHint === 'thintrace') {
    drawBox(80, 115, 85, 85, 'J1 12V', '2.5A IN');
    drawBox(455, 115, 100, 85, 'M1 LOAD', 'MOTOR 2.5A');
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(165, 155); ctx.lineTo(455, 155); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 11px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('Track +12V: 6 mil (0.15 mm) — tải 2.5A!', 310, 142);
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(165, 260); ctx.lineTo(455, 260); ctx.stroke();
    ctx.fillStyle = '#60a5fa'; ctx.fillText('GND Pour rộng OK', 310, 282);
  } else if (bug.renderHint === 'xtalnoise') {
    drawBox(90, 145, 105, 105, 'U1 STM32', 'OSC_IN/OUT');
    drawBox(435, 155, 70, 56, 'Y1 8MHz', 'XTAL', '#c084fc');
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(195, 175); ctx.lineTo(435, 175); ctx.moveTo(195, 198); ctx.lineTo(435, 198); ctx.stroke();
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(465, 55); ctx.lineTo(465, 340); ctx.stroke();
    ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 10px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('DÂY BUCK SW (500kHz 12V) CẮT NGANG!', 465, 48);
  } else {
    drawBox(245, 145, 130, 130, 'U1 BUCK QFN', '3A • 1.8W');
    ctx.fillStyle = 'rgba(239,68,68,0.45)'; ctx.fillRect(280, 190, 60, 50);
    ctx.strokeStyle = '#f87171'; ctx.strokeRect(280, 190, 60, 50);
    ctx.fillStyle = '#fecdd3'; ctx.font = 'bold 9.5px "JetBrains Mono", monospace'; ctx.textAlign = 'center';
    ctx.fillText('Exposed Pad', 310, 212);
    ctx.fillText('(0 Thermal Via!)', 310, 226);
  }

  if (solved) {
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(bug.hotspot.x, bug.hotspot.y, bug.hotspot.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// ==================== V5: REAL-WORLD PRE-FAB SIGN-OFF CHECKLIST ====================
function renderPrefabChecklistHtml() {
  const doneCnt = PREFAB_CHECKLIST.filter(p => appState.prefabChecks?.[p.id]).length;
  const pct = Math.round((doneCnt / PREFAB_CHECKLIST.length) * 100);
  const groups = [...new Set(PREFAB_CHECKLIST.map(p => p.group))];

  return `
    <div id="prefab-checklist-panel" class="rounded-2xl border border-emerald-500/40 bg-cad-panel p-5 space-y-5 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-cad-border pb-4">
        <div>
          <span class="text-[10px] font-mono uppercase tracking-wider text-emerald-400">Hồ sơ Nghiệm thu Trước khi Đặt xưởng (JLCPCB / PCBWay)</span>
          <h3 class="text-base sm:text-lg font-bold text-white mt-0.5">12 Tiêu chí Vàng Pre-Fab Sign-off (${doneCnt}/${PREFAB_CHECKLIST.length} — ${pct}%)</h3>
          <p class="text-slate-400 mt-0.5">Dùng bảng này kiểm tra chính bo mạch thật của bạn trước khi nén file Gerber gửi nhà máy!</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="btn-export-prefab-md" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition">
            Tải Báo cáo Review (.md)
          </button>
          <button type="button" id="btn-reset-prefab" class="px-3 py-2 rounded-xl border border-cad-border bg-cad-bg text-slate-300 hover:text-rose-300 font-semibold transition">
            Bỏ tích tất cả
          </button>
        </div>
      </div>

      <div class="w-full h-2 rounded-full bg-cad-bg overflow-hidden">
        <div class="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all" style="width:${pct}%"></div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${groups.map(grp => `
          <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-2.5">
            <div class="font-mono font-bold text-amber-400 uppercase text-[11px]">${escapeHtml(grp)}</div>
            ${PREFAB_CHECKLIST.filter(p => p.group === grp).map(item => {
              const ok = !!appState.prefabChecks?.[item.id];
              return `
                <label class="flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                  ok ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-cad-panel border-cad-border text-slate-300 hover:border-slate-500'
                }">
                  <input type="checkbox" class="prefab-cb mt-0.5 accent-emerald-500 w-4 h-4 shrink-0" data-pf-id="${item.id}" ${ok ? 'checked' : ''} />
                  <span class="leading-relaxed">${escapeHtml(item.text)}</span>
                </label>
              `;
            }).join('')}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function bindPrefabEvents() {
  const sec = document.getElementById('view-lab');
  if (!sec) return;
  sec.querySelectorAll('.prefab-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      if (!appState.prefabChecks) appState.prefabChecks = {};
      appState.prefabChecks[cb.dataset.pfId] = cb.checked;
      saveState();
      renderLabView();
    });
  });
  sec.querySelector('#btn-reset-prefab')?.addEventListener('click', () => {
    appState.prefabChecks = {};
    saveState();
    renderLabView();
    showToast('Đã đặt lại Checklist Pre-Fab cho dự án bo mạch mới.', 'info');
  });
  sec.querySelector('#btn-export-prefab-md')?.addEventListener('click', () => {
    const lines = [
      '# AltiumLab — PCB Pre-Fab Sign-off Report',
      `Ngày kiểm tra: ${new Date().toISOString().slice(0, 10)}`,
      ''
    ];
    PREFAB_CHECKLIST.forEach(p => {
      lines.push(`- [${appState.prefabChecks?.[p.id] ? 'x' : ' '}] **${p.group}**: ${p.text}`);
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pcb-prefab-review-checklist.md';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast('Đã tải file Báo cáo Review (pcb-prefab-review-checklist.md)!', 'success');
  });
}
