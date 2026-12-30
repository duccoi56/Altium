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
import { runDrcEngine, analyzeSignalIntegrity, getDrcFixHint, inspectNetMetrics } from '../engine/drc_engine.js';
import { generateBomCsv, generateCplCsv, generateGerberZip } from '../engine/fab_export.js';
import { drawPcb3D } from '../engine/pcb_3d.js';
import { appState, saveState, showToast, escapeHtml } from '../store.js';
import { playFeedback } from '../feedback.js';

import { renderPrefabChecklistHtml, bindPrefabEvents } from './lab/lab_prefab.js';
import { renderPcbBugHuntHtml, bindPcbBugHuntEvents, drawPcbBugCanvas } from './lab/lab_bughunt.js';
import { drawPcb as renderPcbCanvas } from './lab/lab_renderer.js';

let labMode = 'cad'; // 'cad' | 'bughunt' | 'prefab'
let activeLevelId = 'lvl-1';
let activePcbBugIdx = 0;
let labDrcDrawerOpen = false;

export const pcb = {
  tool: 'select',
  layer: 'top',
  widthMil: 12,
  cornerMode: '45',
  unit: 'mm',
  singleLayer: false,
  mode3D: false,
  fullscreen: false,
  zoom: 1,
  panX: 0,
  panY: 0,
  touchLoupe: null,
  crossProbeTarget: null,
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
  orbitLast: { x: 0, y: 0 },
  orbitVelYaw: 0,
  orbitVelPitch: 0,
  preset3D: 'iso',
  inspectedNet: null,
  inspectedNetInfo: null,
  drcHintVisible: false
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
  const mu = document.getElementById('mob-undo');
  if (mu) mu.disabled = pcb.undoStack.length === 0;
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
  pcb.zoom = 1;
  pcb.panX = 0;
  pcb.panY = 0;
  pcb.inspectedNet = null;
  pcb.inspectedNetInfo = null;
  pcb.drcHintVisible = false;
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

function getWalkthroughStepsForLevel(lvlId) {
  const sRoute = pcb.tool === 'route' || pcb.traces.length > 0;
  const sNets = pcb.cachedConn.fullyRoutedNets >= 2;
  const sAllConn = pcb.cachedConn.unroutedPairs.length === 0;
  const sDrcOk = pcb.engScore !== null && pcb.drcErrors.length === 0;

  if (lvlId === 'lvl-1') {
    return [
      { ok: sRoute, num: '1', text: 'Bấm "Đi dây" (Ctrl+W) & chọn cỡ dây 25 mil cho nguồn' },
      { ok: sNets, num: '2', text: 'Nối các Pad cùng tên (+5V, +3V3) — tránh cắt chéo nhau' },
      { ok: sAllConn, num: '3', text: 'Nối LED_A & bật "Phủ GND" (T+G+A) cho hết dây trắng' },
      { ok: sDrcOk, num: '4', text: 'Bấm "Chạy DRC & Chấm điểm" đạt 0 lỗi' }
    ];
  }
  if (lvlId === 'lvl-2') {
    return [
      { ok: pcb.showGhostGuide || pcb.undoStack.length > 0, num: '1', text: 'Bật "Đường mẫu" và kéo C1 sát chân VDD (< 9mm), Y1 sát OSC' },
      { ok: sRoute, num: '2', text: 'Đi dây ngắn cho OSC_IN / OSC_OUT và +3V3 (25 mil)' },
      { ok: pcb.gndPourActive && sAllConn, num: '3', text: 'Bật "Phủ GND" nối toàn bộ chân mass sạch nhiễu' },
      { ok: sDrcOk, num: '4', text: 'Chạy DRC đạt 0 lỗi & kiểm tra điểm SI/PI ≥ 85/100' }
    ];
  }
  if (lvlId === 'lvl-3') {
    return [
      { ok: pcb.undoStack.length > 0 || pcb.showGhostGuide, num: '1', text: 'Gom C_IN + U1 + L1 sát nhau để thu nhỏ Hot Loop' },
      { ok: pcb.traces.some(t => t.widthMil >= 25), num: '2', text: 'Đi dây nguồn +12V, SW, +5V bản to ≥ 25 mil' },
      { ok: sAllConn, num: '3', text: 'Đi dây Feedback (FB) vòng tránh xa node SW & bật Phủ GND' },
      { ok: sDrcOk, num: '4', text: 'Chạy DRC đạt 0 lỗi & điểm nguồn xung ≥ 85/100' }
    ];
  }
  if (lvlId === 'lvl-4') {
    return [
      { ok: pcb.showGhostGuide || sRoute, num: '1', text: 'Quan sát khe cắt cam trên L2 GND — KHÔNG đi dây cắt ngang!' },
      { ok: sNets, num: '2', text: 'Đi cặp vi sai USB_DP / USB_DM song song vòng lên trên (Y < 145)' },
      { ok: sAllConn, num: '3', text: 'Cân chiều dài 2 dây USB lệch ΔL ≤ 1.8 mm' },
      { ok: sDrcOk, num: '4', text: 'Chạy DRC đạt 0 lỗi Return Path & xuất Gerber' }
    ];
  }
  if (lvlId === 'lvl-5') {
    return [
      { ok: pcb.undoStack.length > 0 || pcb.showGhostGuide, num: '1', text: 'Kéo TVS D1 sát cổng J1 (≤ 20mm) để chặn ESD ngay cửa ngõ' },
      { ok: sNets, num: '2', text: 'Đi dây RF_50 ngắn thẳng ra ANT1, giữ trống vùng Antenna Keepout' },
      { ok: sAllConn, num: '3', text: 'Đi cặp RS485_A / RS485_B phía dưới bo tránh vùng RF' },
      { ok: sDrcOk, num: '4', text: 'Chạy DRC đạt 0 lỗi RF Keepout & kiểm tra 3D' }
    ];
  }
  return [
    { ok: pcb.components.length >= 2, num: '1', text: 'Thêm linh kiện từ Kho Sandbox Pro & kéo sắp xếp gọn' },
    { ok: sRoute, num: '2', text: 'Chuyển sang Đi dây (Ctrl+W) hoặc 2 Chạm để nối mạch' },
    { ok: pcb.gndPourActive || pcb.vias.length > 0, num: '3', text: 'Thử thả Via (*) nhảy lớp Bottom hoặc bật Phủ GND' },
    { ok: pcb.engScore !== null, num: '4', text: 'Chạy DRC & xuất bộ Gerber 7 lớp + BOM/CPL' }
  ];
}

function renderLvl1CoachSteps() {
  const el = document.getElementById('lvl1-coach-steps');
  if (!el) return;
  const steps = getWalkthroughStepsForLevel(activeLevelId);
  el.innerHTML = steps.map(st => `
    <div class="p-2 rounded-lg border flex items-start gap-2 ${st.ok ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-200' : 'bg-cad-bg/80 border-cad-border text-slate-300'}"> <span class="w-4 h-4 rounded-full font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${st.ok ? 'bg-emerald-500 text-slate-950' : 'bg-cad-elevated text-amber-300 border border-cad-border'}">${st.ok ? '✓' : st.num}</span> <span class="leading-snug">${st.text}</span> </div> `).join('');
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
  const netProg = document.getElementById('lab-net-progress');
  if (netProg) {
    const totalNets = pcb.cachedConn.totalNets || (pcb.cachedConn.fullyRoutedNets + pcb.cachedConn.unroutedPairs.length);
    const doneNets = pcb.cachedConn.fullyRoutedNets || 0;
    const allDone = pcb.cachedConn.unroutedPairs.length === 0 && totalNets > 0;
    netProg.textContent = allDone ? `Đã nối xong ${doneNets}/${totalNets} Net` : `Đã nối ${doneNets}/${totalNets} Net`;
    netProg.className = `px-2 py-0.5 rounded border font-bold tabular-nums ${allDone ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-cad-bg border-cad-border text-amber-300'}`;
  }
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
  if (typeof sub === 'string' && sub.startsWith('probe:')) {
    labMode = 'cad';
    pcb.crossProbeTarget = sub.slice(6);
    renderLabView();
    showToast(`Cross-Probe từ Sơ đồ: đang highlight [${pcb.crossProbeTarget}] trên PCB!`, 'info');
    return;
  }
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
    <!-- Lab Mode Switcher --> <div class="rounded-xl border border-cad-border bg-cad-panel p-2.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-2 sm:gap-3"> <div class="hidden sm:block"> <span class="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-cad-border"> <i data-lucide="circuit-board" class="w-3.5 h-3.5"></i> Multi-Level CAD Lab • Auto-Save • DRC 6 Luật + Xuất xưởng
        </span> <h2 class="hidden sm:block text-lg sm:text-xl font-bold text-white mt-1">Phòng Lab Thiết kế PCB, Duyệt Lỗi &amp; Pre-Fab</h2> </div> <div class="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto shrink-0"> <button type="button" data-lab-mode="cad" class="lab-mode-btn px-2 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition flex items-center justify-center gap-1 sm:gap-1.5 ${
          labMode === 'cad' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }"> <i data-lucide="cpu" class="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"></i> <span class="truncate">${LAB_LEVELS.length} Màn CAD</span>
        </button> <button type="button" data-lab-mode="bughunt" class="lab-mode-btn px-2 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition flex items-center justify-center gap-1 sm:gap-1.5 ${
          labMode === 'bughunt' ? 'bg-rose-500 text-white border-rose-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }"> <i data-lucide="scan-search" class="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"></i> <span class="truncate">Lỗi (${solvedPcbBugs}/${PCB_BUG_HUNTS.length})</span>
        </button> <button type="button" data-lab-mode="prefab" class="lab-mode-btn px-2 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition flex items-center justify-center gap-1 sm:gap-1.5 ${
          labMode === 'prefab' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }"> <i data-lucide="clipboard-check" class="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"></i> <span class="truncate">Pre-Fab (${donePrefab}/${PREFAB_CHECKLIST.length})</span>
        </button> </div> </div> ${labMode === 'cad' ? renderCadLabHtml() : labMode === 'bughunt' ? renderPcbBugHuntHtml(activePcbBugIdx) : renderPrefabChecklistHtml()}
  `;

  sec.querySelectorAll('.lab-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => { labMode = btn.dataset.labMode; renderLabView(); });
  });

  if (labMode === 'cad') {
    bindCadLabEvents();
    requestAnimationFrame(() => { resizePcbCanvas(); drawPcb(); });
  } else if (labMode === 'bughunt') {
    bindPcbBugHuntEvents(() => activePcbBugIdx, (idx) => { activePcbBugIdx = idx; }, renderLabView);
    requestAnimationFrame(() => drawPcbBugCanvas(activePcbBugIdx));
  } else {
    bindPrefabEvents(renderLabView);
  }
  if (window.lucide) lucide.createIcons();
}

function renderCadLabHtml() {
  const lvl = getLevelObj();
  return `
    <!-- 6-Level Selector (Horizontal Snap Strip on iPhone, 6-Col Grid on Desktop) --> <div class="flex overflow-x-auto snap-x no-scrollbar gap-2 pb-1 lg:grid lg:grid-cols-6 lg:overflow-visible lg:pb-0"> ${LAB_LEVELS.map(lv => {
        const act = lv.id === lvl.id;
        const best = appState.completedLabLevels?.[lv.id];
        const hasDraft = (appState.labDrafts?.[lv.id]?.traces?.length || 0) > 0;
        return `
          <button type="button" data-lvl-id="${lv.id}" class="lab-lvl-btn min-w-[152px] shrink-0 snap-start lg:min-w-0 text-left p-2.5 sm:p-3 rounded-xl border transition ${
            act ? 'bg-cad-elevated border-amber-400 shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
          }"> <div class="flex items-center justify-between gap-1 text-[10px] font-mono"> <span class="font-bold text-amber-400">${lv.num} • ${lv.track}</span> ${best != null ? `<span class="text-emerald-400 font-bold"> ${best}/100</span>` : hasDraft ? `<span class="text-sky-400">● Đã lưu</span>` : ''}
            </div> <div class="text-xs font-bold text-white mt-0.5 leading-snug">${escapeHtml(lv.title)}</div> </button> `;
      }).join('')}
    </div> <!-- Primary CAD Toolbar (Desktop >= lg; Mobile uses Canvas-First Thumb Dock) --> <div class="hidden lg:flex rounded-xl border border-cad-border bg-cad-panel p-3 flex-wrap items-center justify-between gap-2 text-xs"> <div class="flex flex-wrap items-center gap-1.5"> <button type="button" id="tool-select" class="lab-tool-btn px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition"> <i data-lucide="mouse-pointer-2" class="w-3.5 h-3.5"></i><span>Di chuyển</span> </button> <button type="button" id="tool-route" class="lab-tool-btn px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition"> <i data-lucide="spline" class="w-3.5 h-3.5"></i><span>Đi dây</span><kbd class="kbd-key hidden sm:inline-flex">Ctrl+W</kbd> </button> <button type="button" id="btn-tap-route" class="px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1 transition ${
          pcb.tapRouteMode ? 'bg-teal-500/20 text-teal-300 border-teal-400/60' : 'border-cad-border bg-cad-bg text-slate-300 hover:text-white'
        }" title="Chế độ đi dây 2 chạm mượt cho cảm ứng/iPhone"> <i data-lucide="hand" class="w-3.5 h-3.5"></i><span>2 Chạm: ${pcb.tapRouteMode ? 'BẬT' : 'TẮT'}</span> </button> <button type="button" id="tool-measure" class="lab-tool-btn px-2.5 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 transition"> <i data-lucide="ruler" class="w-3.5 h-3.5"></i><span>Đo</span><kbd class="kbd-key hidden sm:inline-flex">Ctrl+M</kbd> </button> <button type="button" id="btn-rotate" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-slate-200 hover:border-cad-border flex items-center gap-1"> <i data-lucide="rotate-cw" class="w-3.5 h-3.5"></i><span>Xoay</span><kbd class="kbd-key hidden sm:inline-flex">Space</kbd> </button> <button type="button" id="btn-flip" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-slate-200 hover:border-cad-border flex items-center gap-1"> <i data-lucide="flip-horizontal-2" class="w-3.5 h-3.5"></i><span>Lật</span><kbd class="kbd-key hidden sm:inline-flex">L</kbd> </button> <button type="button" id="btn-via" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-amber-300 hover:border-cad-border flex items-center gap-1"> <i data-lucide="disc" class="w-3.5 h-3.5"></i><span>Via</span><kbd class="kbd-key hidden sm:inline-flex">*</kbd> </button> </div> <div class="flex flex-wrap items-center gap-1.5"> <button type="button" id="btn-single-layer" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-slate-200 flex items-center gap-1"> <i data-lucide="layers" class="w-3.5 h-3.5"></i><span>1 Lớp</span><kbd class="kbd-key hidden sm:inline-flex">Shift+S</kbd> </button> <button type="button" id="btn-toggle-unit" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg font-mono font-bold text-amber-400">${pcb.unit}</button> <button type="button" id="btn-toggle-3d" class="px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 font-semibold flex items-center gap-1.5"> <i data-lucide="box" class="w-3.5 h-3.5"></i><span id="view-mode-label">${pcb.mode3D ? 'Về 2D' : 'Xem 3D'}</span> </button> <button type="button" id="btn-flip-3d" class="${pcb.mode3D ? '' : 'hidden'} px-2.5 py-1.5 rounded-lg border border-cad-border bg-sky-500/15 text-sky-300 font-semibold flex items-center gap-1"> <span>Lật Bo (V+B)</span> </button> <button type="button" id="btn-run-drc" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-1.5 shadow"> <i data-lucide="shield-check" class="w-4 h-4"></i><span>Chạy DRC &amp; Chấm điểm</span> </button> </div> </div> <!-- Level Goal Guide --> <div class="p-2.5 sm:p-3 rounded-xl bg-sky-500/10 border border-cad-border text-xs text-sky-100 leading-snug flex flex-wrap items-center justify-between gap-2"> <div class="line-clamp-2 sm:line-clamp-none flex-1 min-w-[200px]"><strong class="text-sky-300">${lvl.num} — ${escapeHtml(lvl.title)}:</strong> <span class="hidden sm:inline">${escapeHtml(lvl.desc)}</span><span class="sm:hidden text-slate-300">${escapeHtml(lvl.desc)}</span></div> <div class="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-between sm:justify-end"> <div class="font-mono text-[11px] text-amber-300 tabular-nums">Chưa nối (MST): <strong id="unrouted-count">${pcb.cachedConn.unroutedPairs.length}</strong></div> <button type="button" id="btn-open-drc-drawer" class="lg:hidden px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/50 text-amber-300 font-mono text-[11px] font-bold flex items-center gap-1"><i data-lucide="panel-bottom-open" class="w-3.5 h-3.5"></i><span>DRC &amp; Xuất file</span></button> </div> </div> <!-- v15.5: Universal Guided Step-by-Step Coach for All 6 Levels -->
    <div id="lvl1-coach-bar" class="p-2.5 sm:p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-mono font-bold text-emerald-300 uppercase tracking-wider text-[11px]">Dẫn từng bước • ${escapeHtml(lvl.num)}</span>
        <div class="flex items-center gap-1.5">
          <button type="button" id="btn-coach-ghost" class="min-h-[32px] px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 font-mono text-[11px] font-bold transition">${pcb.showGhostGuide ? 'Ẩn mẫu' : 'Đường mẫu'}</button>
          <button type="button" id="btn-toggle-coach-mobile" class="sm:hidden min-h-[32px] px-2.5 py-1 rounded-lg bg-cad-bg border border-emerald-500/40 text-emerald-300 font-mono text-[11px] font-semibold">4 bước ▾</button>
        </div>
      </div>
      <div id="lvl1-coach-steps" class="hidden sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]"></div>
    </div>

    ${pcb.crossProbeTarget ? `
    <div class="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-xs text-cyan-200 flex items-center justify-between gap-2">
      <span class="font-mono">Cross-Probe đang đánh dấu: <strong class="text-white">${escapeHtml(pcb.crossProbeTarget)}</strong></span>
      <button type="button" id="btn-clear-cross-probe" class="px-2.5 py-1 rounded-lg bg-cad-bg border border-cad-border text-slate-200 hover:text-white font-semibold">Tắt đánh dấu</button>
    </div>` : ''}
    ${lvl.id === 'lvl-sandbox' ? `
    <div class="p-3 rounded-xl bg-cad-panel border border-cad-border text-xs flex flex-wrap items-center justify-between gap-2">
      <span class="font-mono font-bold text-amber-400 uppercase text-[11px]">Kho Linh kiện Sandbox Pro:</span>
      <div class="flex flex-wrap items-center gap-1.5">
        <button type="button" data-spawn-kind="res" class="spawn-comp-btn px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border hover:border-amber-400 text-slate-200 font-mono font-semibold">+ Điện trở (10k)</button>
        <button type="button" data-spawn-kind="cap" class="spawn-comp-btn px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border hover:border-amber-400 text-slate-200 font-mono font-semibold">+ Tụ lọc (100nF)</button>
        <button type="button" data-spawn-kind="led" class="spawn-comp-btn px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border hover:border-amber-400 text-slate-200 font-mono font-semibold">+ Đèn LED</button>
        <button type="button" data-spawn-kind="conn" class="spawn-comp-btn px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border hover:border-amber-400 text-slate-200 font-mono font-semibold">+ Header 2P</button>
        <button type="button" id="btn-delete-selected-comp" class="px-2.5 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/35 hover:bg-rose-500/25 text-rose-300 font-mono font-semibold">Xóa LK đang chọn</button>
      </div>
    </div>` : ''}
    <!-- Main CAD Workspace --> <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"> <div id="lab-cad-stage" class="lg:col-span-8 rounded-xl border border-cad-border bg-cad-panel overflow-hidden flex flex-col ${pcb.fullscreen ? 'lab-fullscreen-active' : ''}"> <!-- Secondary Canvas Controls --> <div class="p-2 sm:p-2.5 border-b border-cad-border bg-cad-elevated/50 flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center justify-between gap-1.5 sm:gap-2 text-xs"> <div class="flex flex-nowrap sm:flex-wrap items-center gap-1.5 shrink-0"> <button type="button" id="layer-top" class="px-2.5 py-1 rounded-lg border font-bold transition">Top</button> <button type="button" id="layer-bot" class="px-2.5 py-1 rounded-lg border font-bold transition">Bottom</button> <select id="trace-width-select" aria-label="Độ rộng đường mạch" class="px-2 py-1 rounded-lg bg-cad-bg border border-cad-border text-slate-200 font-mono text-xs"> <option value="8" ${pcb.widthMil === 8 ? 'selected' : ''}>8 mil (0.20 mm) — High-Speed</option> <option value="12" ${pcb.widthMil === 12 ? 'selected' : ''}>12 mil (0.30 mm) — Tín hiệu</option> <option value="25" ${pcb.widthMil === 25 ? 'selected' : ''}>25 mil (0.64 mm) — Nguồn</option> <option value="35" ${pcb.widthMil === 35 ? 'selected' : ''}>35 mil (0.89 mm) — Công suất</option> </select> <button type="button" id="btn-corner-mode" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg font-mono text-slate-300">Góc: <span class="text-amber-400">${pcb.cornerMode}°</span></button> <button type="button" id="btn-toggle-pour" class="px-2.5 py-1 rounded-lg border text-xs font-mono font-semibold">Phủ GND: ${pcb.gndPourActive ? 'BẬT' : 'TẮT'}</button> <button type="button" id="btn-toggle-ghost" class="px-2.5 py-1 rounded-lg border text-xs font-mono font-semibold transition ${pcb.showGhostGuide ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/60' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'}">Gợi ý mẫu: ${pcb.showGhostGuide ? 'BẬT' : 'TẮT'}</button> <button type="button" id="btn-grid-step" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg font-mono text-slate-300">Lưới: <span class="text-sky-400">${pcb.gridStepPx === 10 ? '1.27' : '0.64'}</span></button> </div> <div class="flex flex-nowrap sm:flex-wrap items-center gap-1.5 shrink-0"> <div class="inline-flex items-center rounded-lg border border-cad-border bg-cad-bg overflow-hidden font-mono"> <button type="button" id="btn-zoom-out" class="px-2 py-1 hover:bg-cad-elevated text-slate-300">−</button> <button type="button" id="btn-zoom-fit" class="px-2 py-1 text-amber-400 hover:bg-cad-elevated">${Math.round(pcb.zoom * 100)}%</button> <button type="button" id="btn-zoom-in" class="px-2 py-1 hover:bg-cad-elevated text-slate-300">+</button> </div> <button type="button" id="btn-lab-undo" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-300 disabled:opacity-40" ${pcb.undoStack.length === 0 ? 'disabled' : ''}>Hoàn tác</button> <button type="button" id="btn-lab-redo" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-300 disabled:opacity-40" ${pcb.redoStack.length === 0 ? 'disabled' : ''}>Làm lại</button> <button type="button" id="btn-clear-traces" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-300 hover:text-rose-300">Xóa dây</button> <button type="button" id="btn-reset-lab" class="px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-300 shrink-0">Đặt lại</button> <button type="button" id="mob-btn-3d" class="lg:hidden px-2 py-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 font-semibold shrink-0">${pcb.mode3D ? '2D' : '3D'}</button> <button type="button" id="mob-btn-flip" class="lg:hidden px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-200 font-semibold shrink-0">Lật</button> <button type="button" id="mob-btn-measure" class="lg:hidden px-2 py-1 rounded-lg border border-cad-border bg-cad-bg text-slate-200 font-semibold shrink-0">Đo</button> <button type="button" id="btn-lab-fullscreen" class="px-2.5 py-1 rounded-lg border border-sky-400/50 bg-sky-500/15 text-sky-300 font-semibold shrink-0 flex items-center gap-1" title="Phóng toàn màn hình CAD (Tối ưu iPhone)"><i data-lucide="maximize-2" class="w-3.5 h-3.5"></i><span>${pcb.fullscreen ? 'Thu nhỏ' : 'Toàn màn'}</span></button> </div> </div> <!-- Canvas Area --> <div class="relative pcb-canvas-wrap bg-[#090d14]"> <canvas id="pcb-canvas" class="block w-full h-[310px] sm:h-[440px] cursor-crosshair"></canvas> <button type="button" id="btn-exit-fullscreen-float" class="${pcb.fullscreen ? 'flex' : 'hidden'} absolute top-2.5 right-2.5 z-30 min-h-[34px] px-2.5 py-1 rounded-full bg-slate-950/95 border border-sky-400/60 text-sky-300 font-mono text-[11px] font-bold items-center gap-1 shadow-lg"><i data-lucide="minimize-2" class="w-3.5 h-3.5"></i><span>Thu nhỏ</span></button> <div id="lab-status-pill" class="pointer-events-none absolute top-2.5 left-2.5 right-2.5 sm:right-auto max-w-full px-3 py-1.5 rounded-full bg-slate-950/90 border border-slate-700 text-[11px] font-mono text-slate-200 flex items-center gap-2 truncate"> <span class="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span> <span id="lab-status-text" class="truncate">Kéo thả linh kiện sắp xếp. Chọn Đi dây (Ctrl+W) rồi nhấp Pad để nối mạch.</span> </div> <!-- Floating Mobile Active Route Action Bar --> <div id="lab-route-actions" class="hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950/95 border border-cad-border shadow-xl text-xs font-mono"> <button type="button" id="btn-route-via" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-cad-border font-bold">Thả Via (*)</button> <button type="button" id="btn-route-finish" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">Chốt dây</button> <button type="button" id="btn-route-cancel" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold">Hủy</button> </div>
 <!-- v14.2: 3D 1-Tap Camera Presets Bar (Top / Bottom / Isometric) -->
 <div id="lab-3d-presets" class="${pcb.mode3D ? 'flex' : 'hidden'} absolute top-11 right-2.5 z-20 items-center gap-1 p-1 rounded-xl bg-slate-950/90 border border-sky-400/40 shadow-lg text-[11px] font-mono">
   <button type="button" id="btn-3d-top" class="min-h-[34px] px-2.5 py-1 rounded-lg font-bold transition ${pcb.preset3D === 'top' ? 'bg-sky-500 text-slate-950' : 'text-slate-200 hover:bg-slate-800'}">Top</button>
   <button type="button" id="btn-3d-bottom" class="min-h-[34px] px-2.5 py-1 rounded-lg font-bold transition ${pcb.preset3D === 'bottom' ? 'bg-sky-500 text-slate-950' : 'text-slate-200 hover:bg-slate-800'}">Bottom</button>
   <button type="button" id="btn-3d-iso" class="min-h-[34px] px-2.5 py-1 rounded-lg font-bold transition ${pcb.preset3D === 'iso' ? 'bg-sky-500 text-slate-950' : 'text-slate-200 hover:bg-slate-800'}">Isometric</button>
 </div>
 <!-- v14.2: Floating Pad & Net Inspector HUD -->
 <div id="lab-net-inspector-pill" class="hidden absolute bottom-2.5 left-2.5 right-2.5 sm:right-auto z-20 max-w-md px-3 py-2 rounded-xl bg-slate-950/95 border border-cyan-400/55 shadow-xl text-[11px] font-mono text-cyan-100"></div>
 <!-- v14.2: Floating Interactive DRC Fix Hint Card -->
 <div id="lab-drc-hint-card" class="hidden absolute bottom-2.5 right-2.5 left-2.5 sm:left-auto z-30 sm:max-w-sm p-3 rounded-xl bg-slate-950/95 border border-amber-400/65 shadow-2xl text-xs text-slate-100 space-y-1.5"></div> </div> <!-- Coordinate Footer + Live Net Progress --> <div class="px-3 py-1.5 sm:py-2 border-t border-cad-border bg-cad-elevated/40 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400"> <span id="coord-readout">X: 0.00 mm • Y: 0.00 mm</span> <span id="lab-net-progress" class="px-2 py-0.5 rounded bg-cad-bg border border-cad-border text-amber-300 font-bold tabular-nums">Net: 0/0</span> <span id="selected-comp-readout" class="hidden sm:inline">Đang chọn: Chưa chọn</span> </div> <!-- iPhone Pro Max / Mobile CAD Thumb Dock (44px Apple HIG targets) --> <div id="lab-mobile-dock" class="lg:hidden grid grid-cols-7 gap-1 p-1.5 border-t border-cad-border bg-cad-panel/95 text-[10px] font-semibold"> <button type="button" id="mob-tool-select" class="min-h-[44px] rounded-lg border border-cad-border bg-cad-bg text-slate-200 flex flex-col items-center justify-center gap-0.5"><i data-lucide="mouse-pointer-2" class="w-3.5 h-3.5"></i><span>Chọn</span></button> <button type="button" id="mob-tool-route" class="min-h-[44px] rounded-lg border border-cad-border bg-cad-bg text-slate-200 flex flex-col items-center justify-center gap-0.5"><i data-lucide="spline" class="w-3.5 h-3.5"></i><span>Dây</span></button> <button type="button" id="mob-tap-route" class="min-h-[44px] rounded-lg border border-cad-border bg-cad-bg text-slate-200 flex flex-col items-center justify-center gap-0.5"><i data-lucide="hand" class="w-3.5 h-3.5"></i><span>2 Chạm</span></button> <button type="button" id="mob-rotate" class="min-h-[44px] rounded-lg border border-cad-border bg-cad-bg text-slate-200 flex flex-col items-center justify-center gap-0.5"><i data-lucide="rotate-cw" class="w-3.5 h-3.5"></i><span>Xoay</span></button> <button type="button" id="mob-via" class="min-h-[44px] rounded-lg border border-cad-border bg-cad-bg text-amber-300 flex flex-col items-center justify-center gap-0.5"><i data-lucide="disc" class="w-3.5 h-3.5"></i><span>Via</span></button> <button type="button" id="mob-undo" class="min-h-[44px] rounded-lg border border-cad-border bg-cad-bg text-slate-200 disabled:opacity-40 flex flex-col items-center justify-center gap-0.5" ${pcb.undoStack.length === 0 ? 'disabled' : ''}><i data-lucide="undo-2" class="w-3.5 h-3.5"></i><span>Hoàn</span></button> <button type="button" id="mob-drc" class="min-h-[44px] rounded-lg bg-amber-500 text-slate-950 font-bold flex flex-col items-center justify-center gap-0.5"><i data-lucide="shield-check" class="w-3.5 h-3.5"></i><span>DRC</span></button> </div> </div> <!-- Mobile Backdrop for DRC & Export Bottom Drawer -->
      <div id="lab-inspector-backdrop" class="${labDrcDrawerOpen ? 'fixed' : 'hidden'} lg:hidden inset-0 z-[74] bg-slate-950/75 backdrop-blur-[2px]"></div>
      <!-- Right Sidebar (Desktop lg:col-span-4) / Slide-Up Bottom Drawer (Mobile < lg) -->
      <div id="lab-inspector-drawer" class="${labDrcDrawerOpen ? 'fixed inset-x-0 bottom-0 z-[75] max-h-[82dvh] overflow-y-auto bg-cad-panel border-t border-cad-border rounded-t-2xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] shadow-2xl' : 'hidden'} lg:block lg:static lg:z-auto lg:max-h-none lg:overflow-visible lg:bg-transparent lg:border-0 lg:rounded-none lg:p-0 lg:shadow-none lg:col-span-4 space-y-4">
        <div class="lg:hidden flex items-center justify-between gap-2 pb-2.5 border-b border-cad-border sticky top-0 bg-cad-panel z-10">
          <div>
            <div class="text-[10px] font-mono uppercase tracking-wider text-amber-400">Inspector • DRC &amp; Sản xuất</div>
            <div class="text-sm font-bold text-white">Kiểm tra lỗi &amp; Xuất JLCPCB</div>
          </div>
          <button type="button" id="btn-close-drc-drawer" class="min-w-[36px] min-h-[36px] px-2.5 rounded-lg bg-cad-bg border border-cad-border text-slate-300 font-bold text-xs flex items-center gap-1"><i data-lucide="x" class="w-4 h-4"></i><span>Đóng</span></button>
        </div> <!-- Engineering Score & DRC Panel --> <div class="rounded-xl border border-cad-border bg-cad-panel p-4 space-y-3"> <div class="flex items-center justify-between gap-2"> <span class="text-xs font-mono uppercase tracking-wider text-amber-400">DRC &amp; Điểm Kỹ thuật</span> <span id="drc-status-badge" class="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cad-bg border border-cad-border text-slate-400">Chưa chạy</span> </div> <div id="eng-score-box" class="hidden p-3 rounded-xl bg-cad-bg border border-cad-border space-y-2"> <div class="flex items-center justify-between"> <span class="text-xs text-slate-400">Điểm chất lượng Layout</span> <span id="eng-score-val" class="text-lg font-mono font-bold text-emerald-400">100/100</span> </div> <div id="eng-checks-list" class="space-y-1.5 text-[11px]"></div> </div> <div id="drc-log" class="space-y-1.5 max-h-52 overflow-y-auto scrollbar-thin text-xs"> <div class="text-slate-400 p-2 rounded-lg bg-cad-bg border border-cad-border">Bấm <strong>Chạy DRC &amp; Chấm điểm</strong> sau khi sắp xếp &amp; đi dây để kiểm tra 6 luật vật lý và chuẩn SI/PI.</div> </div> </div> <!-- Manufacturing Output (JLCPCB) -->
      <div class="rounded-xl border border-cad-border bg-cad-panel p-4 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-mono uppercase tracking-wider text-sky-400">Xuất file Sản xuất (JLCPCB)</span>
          <span class="text-[10px] font-mono text-slate-400">RS-274X • 7 Lớp</span>
        </div>
        <div class="grid grid-cols-1 gap-2 text-xs">
          <button type="button" id="btn-export-gerber" class="w-full px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold flex items-center justify-center gap-1.5 transition">
            <i data-lucide="download" class="w-3.5 h-3.5"></i><span>Tải trọn bộ Gerber 7 lớp (.zip)</span>
          </button>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" id="btn-export-bom" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg hover:border-sky-400 text-slate-200 font-mono font-semibold transition">BOM (.csv)</button>
            <button type="button" id="btn-export-cpl" class="px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg hover:border-sky-400 text-slate-200 font-mono font-semibold transition">CPL (.csv)</button>
          </div>
        </div>
      </div>
      <!-- Lab General Missions --> <div class="rounded-xl border border-cad-border bg-cad-panel p-4 space-y-2.5"> <div class="flex items-center justify-between"> <span class="text-xs font-mono uppercase tracking-wider text-emerald-400">Thử thách CAD (+30 XP)</span> <span id="lab-mission-badge" class="text-xs font-mono font-bold text-emerald-300">0/5</span> </div> <div id="lab-missions-list" class="space-y-2 text-xs"></div> </div> </div> </div> `;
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
      <div class="p-2.5 rounded-xl border flex items-start gap-2 ${ok ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-cad-bg border-cad-border text-slate-300'}"> <span class="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${ok ? 'bg-emerald-500 text-slate-950' : 'border border-slate-600 text-slate-500'}">${ok ? '✓' : '•'}</span> <span>${escapeHtml(m.text)}</span> </div> `;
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
      act ? 'bg-amber-500/20 text-amber-300 border-amber-400' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
    }`;
  });
  const lt = document.getElementById('layer-top');
  const lb = document.getElementById('layer-bot');
  if (lt) lt.className = `px-2.5 py-1 rounded-lg border font-bold transition ${pcb.layer === 'top' ? 'bg-red-500/25 text-red-300 border-red-400' : 'bg-cad-bg text-slate-400 border-cad-border'}`;
  if (lb) lb.className = `px-2.5 py-1 rounded-lg border font-bold transition ${pcb.layer === 'bot' ? 'bg-blue-500/25 text-blue-300 border-blue-400' : 'bg-cad-bg text-slate-400 border-cad-border'}`;
  const sl = document.getElementById('btn-single-layer');
  if (sl) sl.className = `px-2.5 py-1.5 rounded-lg border flex items-center gap-1 transition ${pcb.singleLayer ? 'bg-sky-500/20 text-sky-300 border-sky-400' : 'border-cad-border bg-cad-bg text-slate-200'}`;
  const ms = document.getElementById('mob-tool-select');
  const mr = document.getElementById('mob-tool-route');
  const mt = document.getElementById('mob-tap-route');
  if (ms) ms.className = `min-h-[44px] rounded-lg border flex flex-col items-center justify-center gap-0.5 transition ${pcb.tool === 'select' ? 'bg-amber-500/20 text-amber-300 border-amber-400' : 'border-cad-border bg-cad-bg text-slate-200'}`;
  if (mr) mr.className = `min-h-[44px] rounded-lg border flex flex-col items-center justify-center gap-0.5 transition ${pcb.tool === 'route' ? 'bg-amber-500/20 text-amber-300 border-amber-400' : 'border-cad-border bg-cad-bg text-slate-200'}`;
  if (mt) mt.className = `min-h-[44px] rounded-lg border flex flex-col items-center justify-center gap-0.5 transition ${pcb.tapRouteMode ? 'bg-teal-500/20 text-teal-300 border-teal-400/60' : 'border-cad-border bg-cad-bg text-slate-200'}`;
}

export function setLabDrcDrawer(open) {
  labDrcDrawerOpen = !!open;
  const drawer = document.getElementById('lab-inspector-drawer');
  const backdrop = document.getElementById('lab-inspector-backdrop');
  if (drawer) {
    if (labDrcDrawerOpen) {
      drawer.classList.remove('hidden');
      drawer.classList.add('fixed', 'inset-x-0', 'bottom-0', 'z-[75]', 'max-h-[82dvh]', 'overflow-y-auto', 'bg-cad-panel', 'border-t', 'border-cad-border', 'rounded-t-2xl', 'p-4', 'shadow-2xl');
    } else {
      drawer.classList.add('hidden');
      drawer.classList.remove('fixed', 'inset-x-0', 'bottom-0', 'z-[75]', 'max-h-[82dvh]', 'overflow-y-auto', 'bg-cad-panel', 'border-t', 'border-cad-border', 'rounded-t-2xl', 'p-4', 'shadow-2xl');
    }
  }
  if (backdrop) {
    backdrop.classList.toggle('hidden', !labDrcDrawerOpen);
    backdrop.classList.toggle('fixed', labDrcDrawerOpen);
  }
}

export function toggleLabFullscreen(forceState) {
  pcb.fullscreen = typeof forceState === 'boolean' ? forceState : !pcb.fullscreen;
  const stage = document.getElementById('lab-cad-stage');
  if (stage) stage.classList.toggle('lab-fullscreen-active', pcb.fullscreen);
  document.body.style.overflow = pcb.fullscreen ? 'hidden' : '';
  const fExit = document.getElementById('btn-exit-fullscreen-float'); if (fExit) { fExit.classList.toggle('hidden', !pcb.fullscreen); fExit.classList.toggle('flex', pcb.fullscreen); }
  const btn = document.getElementById('btn-lab-fullscreen');
  if (btn) {
    btn.innerHTML = `<i data-lucide="${pcb.fullscreen ? 'minimize-2' : 'maximize-2'}" class="w-3.5 h-3.5"></i><span>${pcb.fullscreen ? 'Thu nhỏ' : 'Toàn màn'}</span>`;
    if (window.lucide) lucide.createIcons();
  }
  requestAnimationFrame(() => { resizePcbCanvas(); drawPcb(); });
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

let anim3DFrame = null;
let animPanFrame = null;
let orbitInertiaFrame = null;

function sync3DPresetButtons() {
  const bar = document.getElementById('lab-3d-presets');
  if (bar) {
    bar.classList.toggle('hidden', !pcb.mode3D);
    bar.classList.toggle('flex', pcb.mode3D);
  }
  const map = { top: 'btn-3d-top', bottom: 'btn-3d-bottom', iso: 'btn-3d-iso' };
  Object.entries(map).forEach(([k, id]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = `min-h-[34px] px-2.5 py-1 rounded-lg font-bold transition ${
      pcb.preset3D === k ? 'bg-sky-500 text-slate-950' : 'text-slate-200 hover:bg-slate-800'
    }`;
  });
}

export function set3DPreset(preset) {
  if (!pcb.mode3D) toggle3DMode();
  if (orbitInertiaFrame) { cancelAnimationFrame(orbitInertiaFrame); orbitInertiaFrame = null; }
  if (anim3DFrame) { cancelAnimationFrame(anim3DFrame); anim3DFrame = null; }
  pcb.preset3D = preset;
  const target = preset === 'top'
    ? { flip: false, yaw: 0, pitch: 1.52 }
    : preset === 'bottom'
      ? { flip: true, yaw: 0, pitch: 1.52 }
      : { flip: false, yaw: 0.42, pitch: 0.58 };
  pcb.flip3D = target.flip;
  sync3DPresetButtons();
  const startYaw = pcb.yaw3D;
  const startPitch = pcb.pitch3D;
  if (typeof requestAnimationFrame !== 'function' || typeof performance === 'undefined') {
    pcb.yaw3D = target.yaw;
    pcb.pitch3D = target.pitch;
    drawPcb();
    return;
  }
  const t0 = performance.now();
  const dur = 240;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    const ease = 1 - Math.pow(1 - p, 3);
    pcb.yaw3D = startYaw + (target.yaw - startYaw) * ease;
    pcb.pitch3D = startPitch + (target.pitch - startPitch) * ease;
    drawPcb();
    if (p < 1) anim3DFrame = requestAnimationFrame(step);
    else anim3DFrame = null;
  };
  anim3DFrame = requestAnimationFrame(step);
}

export function panToBoardPoint(bx, by, minZoom = 1.45) {
  if (!pcbCanvas) return;
  const rect = pcbCanvas.getBoundingClientRect();
  const cw = rect.width || 640;
  const ch = rect.height || 420;
  const targetZoom = Math.min(2.6, Math.max(pcb.zoom || 1, minZoom));
  const newScale = Math.min(cw / 640, ch / 420) * targetZoom;
  const targetPanX = (320 - bx) * newScale;
  const targetPanY = (210 - by) * newScale;
  if (animPanFrame) { cancelAnimationFrame(animPanFrame); animPanFrame = null; }
  if (typeof requestAnimationFrame !== 'function' || typeof performance === 'undefined') {
    pcb.zoom = +targetZoom.toFixed(2);
    pcb.panX = targetPanX;
    pcb.panY = targetPanY;
    updateZoomText();
    drawPcb();
    return;
  }
  const z0 = pcb.zoom || 1, x0 = pcb.panX || 0, y0 = pcb.panY || 0;
  const t0 = performance.now();
  const dur = 240;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    const ease = 1 - Math.pow(1 - p, 3);
    pcb.zoom = +(z0 + (targetZoom - z0) * ease).toFixed(2);
    pcb.panX = x0 + (targetPanX - x0) * ease;
    pcb.panY = y0 + (targetPanY - y0) * ease;
    updateZoomText();
    drawPcb();
    if (p < 1) animPanFrame = requestAnimationFrame(step);
    else animPanFrame = null;
  };
  animPanFrame = requestAnimationFrame(step);
}

export function updateNetInspectorHud() {
  const el = document.getElementById('lab-net-inspector-pill');
  if (!el) return;
  if (!pcb.inspectedNet || pcb.mode3D || pcb.routing) {
    el.classList.add('hidden');
    return;
  }
  const info = inspectNetMetrics(pcb.components, pcb.traces, pcb.vias, pcb.inspectedNet);
  pcb.inspectedNetInfo = info;
  if (!info) {
    el.classList.add('hidden');
    return;
  }
  const lenText = pcb.unit === 'mm'
    ? `${info.totalLengthMm.toFixed(2)} mm`
    : `${Math.round(info.totalLengthMm / 0.0254)} mil`;
  const widthText = info.minWidthMil != null ? `${info.minWidthMil} mil` : 'Chưa đi dây';
  el.classList.remove('hidden');
  el.innerHTML = `
    <div class="flex items-start justify-between gap-2">
      <div class="space-y-1">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-bold">NET: ${escapeHtml(info.net)}</span>
          <span class="text-slate-200">${info.padCount} Pad • Dài: <strong class="text-white tabular-nums">${lenText}</strong></span>
          <span class="text-slate-300">Cỡ dây: <strong class="text-amber-300 tabular-nums">${widthText}</strong></span>
        </div>
        ${info.widthWarn ? `<div class="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-200 font-sans font-semibold text-[11px]">⚠ ${escapeHtml(info.warningMsg)}</div>` : ''}
      </div>
      <button type="button" id="btn-close-net-inspector" class="shrink-0 min-w-[26px] min-h-[26px] rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold" aria-label="Đóng Net Inspector">&times;</button>
    </div>`;
  el.querySelector('#btn-close-net-inspector')?.addEventListener('click', () => {
    pcb.inspectedNet = null;
    pcb.inspectedNetInfo = null;
    updateNetInspectorHud();
    drawPcb();
  });
}

function updateDrcHintCard() {
  const card = document.getElementById('lab-drc-hint-card');
  if (!card) return;
  const err = pcb.drcErrors[pcb.focusedDrcIdx];
  if (!pcb.drcHintVisible || !err || pcb.mode3D) {
    card.classList.add('hidden');
    return;
  }
  const hint = getDrcFixHint(err);
  card.classList.remove('hidden');
  card.innerHTML = `
    <div class="flex items-start justify-between gap-2">
      <div class="font-mono font-bold text-[11px] text-amber-300 uppercase">Gợi ý sửa • ${escapeHtml(err.type)}</div>
      <button type="button" id="btn-close-drc-hint" class="shrink-0 min-w-[26px] min-h-[26px] rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold" aria-label="Đóng gợi ý">&times;</button>
    </div>
    <p class="text-slate-200 leading-relaxed">${escapeHtml(hint)}</p>`;
  card.querySelector('#btn-close-drc-hint')?.addEventListener('click', () => {
    pcb.drcHintVisible = false;
    updateDrcHintCard();
  });
}

export function focusDrcError(idx, showHint = false) {
  const errObj = pcb.drcErrors[idx];
  if (!errObj) return;
  pcb.focusedDrcIdx = idx;
  pcb.drcHintVisible = !!showHint;
  if (pcb.mode3D) toggle3DMode();
  setLabDrcDrawer(false);
  if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(15);
  setStatusText(`Đang soi lỗi DRC: ${errObj.msg}`);
  panToBoardPoint(errObj.x, errObj.y, Math.max(pcb.zoom || 1, 1.45));
  updateDrcHintCard();
}

export function toggle3DMode() {
  pcb.mode3D = !pcb.mode3D;
  if (pcb.mode3D) {
    pcb.routing = null;
    pcb.drcHintVisible = false;
    completeLabMission('m-3d');
  }
  const lbl = document.getElementById('view-mode-label');
  if (lbl) lbl.textContent = pcb.mode3D ? 'Về 2D' : 'Xem 3D';
  const mob3d = document.getElementById('mob-btn-3d');
  if (mob3d) mob3d.textContent = pcb.mode3D ? '2D' : '3D';
  const flipBtn = document.getElementById('btn-flip-3d');
  if (flipBtn) flipBtn.classList.toggle('hidden', !pcb.mode3D);
  sync3DPresetButtons();
  updateNetInspectorHud();
  updateDrcHintCard();
  updateRouteActionBar();
  drawPcb();
}

export function flip3DBoard() {
  if (!pcb.mode3D) toggle3DMode();
  pcb.flip3D = !pcb.flip3D;
  pcb.preset3D = pcb.flip3D ? 'bottom' : 'top';
  sync3DPresetButtons();
  drawPcb();
  showToast(`Đã lật bo mạch 3D sang mặt ${pcb.flip3D ? 'BOTTOM' : 'TOP'} (V+B)`, 'info');
}

export function runDrcCheck() {
  const lvl = getLevelObj();
  const siReport = analyzeSignalIntegrity(pcb.traces);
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
      <div class="flex items-start justify-between gap-2 p-2 rounded-lg border ${ck.ok ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200' : 'bg-amber-500/10 border-cad-border text-amber-200'}"> <span>${ck.ok ? '[OK]' : '[!]'} ${escapeHtml(ck.label)}</span> <span class="font-mono font-bold shrink-0">${escapeHtml(ck.metric)}</span> </div> `).join('');
  }

  if (siReport.acidTraps.length > 0) { showToast(`Cảnh báo SI: phát hiện ${siReport.acidTraps.length} góc nhọn Acid Trap (< 85°)!`, 'warn'); }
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
        <div class="rounded-lg bg-rose-500/10 border border-rose-500/35 text-rose-200 overflow-hidden">
          <button type="button" data-drc-idx="${idx}" class="drc-item-btn w-full text-left p-2 hover:bg-rose-500/20 transition">
            <div class="font-mono font-bold text-[10px] text-rose-400 flex items-center justify-between gap-1">
              <span>${escapeHtml(er.type)}</span>
              <span class="text-amber-300/90">Soi vị trí ↗</span>
            </div>
            <div class="mt-0.5">${escapeHtml(er.msg)}</div>
          </button>
          <div class="px-2 pb-2 pt-0.5 flex items-center justify-end">
            <button type="button" data-drc-hint-idx="${idx}" class="btn-drc-hint px-2 py-1 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-300 font-mono text-[10px] font-bold transition">Gợi ý cách sửa</button>
          </div>
        </div> `).join('');
      log.querySelectorAll('.drc-item-btn').forEach(b => {
        b.addEventListener('click', () => focusDrcError(Number(b.dataset.drcIdx), false));
      });
      log.querySelectorAll('.btn-drc-hint').forEach(b => {
        b.addEventListener('click', (ev) => {
          ev.stopPropagation();
          focusDrcError(Number(b.dataset.drcHintIdx), true);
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
  const ox = (cw - 640 * scale) / 2 + (pcb.panX || 0);
  const oy = (ch - 420 * scale) / 2 + (pcb.panY || 0);
  return { x: (sx - ox) / scale, y: (sy - oy) / scale };
}

function findHitTarget(bx, by, isTouch = false) {
  const padTol = (pcb.tapRouteMode ? 14 : 5) + (isTouch ? 8 : 0);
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
    updateToolbarActiveStyles();
    showToast(pcb.tapRouteMode ? 'Đã bật Đi dây 2 Chạm (chạm Pad 1 → chạm Pad 2 tự nối 45° siêu mượt cho iPhone!)' : 'Đã tắt chế độ Đi dây 2 Chạm.', 'info');
  });
  sec.querySelector('#btn-lab-fullscreen')?.addEventListener('click', () => toggleLabFullscreen());
  sec.querySelector('#btn-exit-fullscreen-float')?.addEventListener('click', () => toggleLabFullscreen(false));
  sec.querySelector('#mob-tool-select')?.addEventListener('click', () => setLabTool('select'));
  sec.querySelector('#mob-tool-route')?.addEventListener('click', () => setLabTool('route'));
  sec.querySelector('#mob-tap-route')?.addEventListener('click', () => sec.querySelector('#btn-tap-route')?.click());
  sec.querySelector('#mob-rotate')?.addEventListener('click', rotateSelectedComp);
  sec.querySelector('#mob-via')?.addEventListener('click', dropViaAndSwitchLayer);
  sec.querySelector('#mob-undo')?.addEventListener('click', undoLab);
  sec.querySelector('#mob-drc')?.addEventListener('click', () => {
    if (pcb.fullscreen) toggleLabFullscreen(false);
    runDrcCheck();
    setLabDrcDrawer(true);
  });
  sec.querySelector('#btn-open-drc-drawer')?.addEventListener('click', () => setLabDrcDrawer(true));
  sec.querySelector('#btn-close-drc-drawer')?.addEventListener('click', () => setLabDrcDrawer(false));
  sec.querySelector('#lab-inspector-backdrop')?.addEventListener('click', () => setLabDrcDrawer(false));
  sec.querySelector('#mob-btn-3d')?.addEventListener('click', () => {
    toggle3DMode();
    const b3 = document.getElementById('mob-btn-3d');
    if (b3) b3.textContent = pcb.mode3D ? '2D' : '3D';
  });
  sec.querySelector('#mob-btn-flip')?.addEventListener('click', flipSelectedComp);
  sec.querySelector('#mob-btn-measure')?.addEventListener('click', () => setLabTool('measure'));
  sec.querySelector('#btn-toggle-coach-mobile')?.addEventListener('click', (e) => {
    const steps = document.getElementById('lvl1-coach-steps');
    if (!steps) return;
    const isHidden = steps.classList.contains('hidden');
    steps.classList.toggle('hidden', !isHidden);
    steps.classList.toggle('grid', isHidden);
    e.currentTarget.textContent = isHidden ? 'Thu gọn ▴' : '4 bước ▾';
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
    updateNetInspectorHud();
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
  sec.querySelector('#btn-zoom-fit')?.addEventListener('click', () => { pcb.zoom = 1; pcb.panX = 0; pcb.panY = 0; updateZoomText(); drawPcb(); });
  sec.querySelector('#btn-lab-undo')?.addEventListener('click', undoLab);
  sec.querySelector('#btn-lab-redo')?.addEventListener('click', redoLab);
  sec.querySelector('#btn-clear-traces')?.addEventListener('click', () => {
    if (pcb.traces.length || pcb.vias.length) {
      pushUndo();
      pcb.traces = []; pcb.vias = []; pcb.routing = null; pcb.drcErrors = []; pcb.drcStale = true;
      pcb.focusedDrcIdx = -1; pcb.drcHintVisible = false;
      const badge = document.getElementById('drc-status-badge');
      if (badge) { badge.textContent = 'Chưa chạy'; badge.className = 'text-xs font-mono font-bold px-2 py-0.5 rounded bg-cad-bg border border-cad-border text-slate-400'; }
      syncConnectivity(); persistLabDraft(); updateRouteActionBar(); updateNetInspectorHud(); updateDrcHintCard(); drawPcb();
      showToast('Đã xóa toàn bộ dây & Via.', 'info');
    }
  });
  sec.querySelector('#btn-reset-lab')?.addEventListener('click', () => { loadLevel(activeLevelId, false, true); showToast('Đã đặt lại bài Lab & xóa bản nháp.', 'info'); });
  sec.querySelector('#btn-route-via')?.addEventListener('click', dropViaAndSwitchLayer);

  const triggerTextDownload = (filename, content, mime = 'text/plain;charset=utf-8') => {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };

  sec.querySelector('#btn-clear-cross-probe')?.addEventListener('click', () => {
    pcb.crossProbeTarget = null;
    renderLabView();
  });

  sec.querySelector('#btn-export-bom')?.addEventListener('click', () => {
    const lvl = getLevelObj();
    triggerTextDownload(`${lvl.id}-BOM-JLCPCB.csv`, generateBomCsv(pcb.components, lvl.title), 'text/csv;charset=utf-8');
    playFeedback('success', appState.soundEnabled !== false);
    showToast(`Đã xuất BOM chuẩn JLCPCB (${lvl.id}-BOM-JLCPCB.csv)!`, 'success');
  });

  sec.querySelector('#btn-export-cpl')?.addEventListener('click', () => {
    const lvl = getLevelObj();
    triggerTextDownload(`${lvl.id}-CPL-PickAndPlace.csv`, generateCplCsv(pcb.components), 'text/csv;charset=utf-8');
    playFeedback('success', appState.soundEnabled !== false);
    showToast(`Đã xuất tọa độ Pick-and-Place (${lvl.id}-CPL-PickAndPlace.csv)!`, 'success');
  });

  sec.querySelector('#btn-export-gerber')?.addEventListener('click', () => {
    const lvl = getLevelObj();
    const out = generateGerberZip(pcb.components, pcb.traces, pcb.vias, lvl.id);
    const blob = new Blob([out.bytes], { type: 'application/zip' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${lvl.id}-JLCPCB-Gerber-7Layers.zip`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    playFeedback('success', appState.soundEnabled !== false);
    showToast(`Đã xuất trọn bộ Gerber 7 lớp (.zip) chuẩn JLCPCB — ${out.stats.totalTracesCount} dây, ${out.stats.viasCount} via!`, 'success');
  });

  sec.querySelectorAll('.spawn-comp-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      pushUndo();
      const kind = btn.dataset.spawnKind;
      const idx = pcb.components.length + 1;
      const prefixes = { res: 'R', cap: 'C', led: 'D', conn: 'J' };
      const types = { res: 'RES', cap: 'CAP', led: 'LED', conn: 'CONN' };
      const vals = { res: '10k', cap: '100nF', led: 'LED', conn: 'HDR_2P' };
      const id = `${prefixes[kind] || 'U'}${idx}`;
      const cx = 180 + ((idx * 45) % 280);
      const cy = 150 + ((idx * 35) % 140);
      pcb.components.push({
        id, type: types[kind] || 'IC', kind, name: vals[kind] || kind, label: id, val: vals[kind] || kind,
        x: cx, y: cy, w: 38, h: 22, rot: 0, layer: 'top',
        pads: [
          { id: `${id}-1`, dx: -14, dy: 0, net: '5V', label: '1' },
          { id: `${id}-2`, dx: 14, dy: 0, net: 'GND', label: '2' }
        ]
      });
      persistLabDraft();
      syncConnectivity();
      drawPcb();
      playFeedback('snap', appState.soundEnabled !== false);
      showToast(`Đã thêm linh kiện ${id} (${vals[kind]}) vào Sandbox!`, 'info');
    });
  });

  sec.querySelector('#btn-delete-selected-comp')?.addEventListener('click', () => {
    if (!pcb.selectedCompId) {
      showToast('Hãy bấm chọn một linh kiện trên bo mạch trước khi xóa!', 'warn');
      return;
    }
    if (pcb.components.length <= 2) {
      showToast('Cần giữ lại ít nhất 2 linh kiện trong Sandbox.', 'warn');
      return;
    }
    pushUndo();
    const removedId = pcb.selectedCompId;
    pcb.components = pcb.components.filter(c => c.id !== removedId);
    pcb.selectedCompId = null;
    const rd = document.getElementById('selected-comp-readout');
    if (rd) rd.textContent = 'Đang chọn: Chưa chọn';
    pcb.drcStale = true;
    persistLabDraft();
    syncConnectivity();
    drawPcb();
    showToast(`Đã xóa linh kiện ${removedId} khỏi Sandbox.`, 'info');
  });

  sec.querySelector('#btn-route-finish')?.addEventListener('click', finishActiveRoute);
  sec.querySelector('#btn-route-cancel')?.addEventListener('click', () => { pcb.routing = null; updateRouteActionBar(); drawPcb(); });
  sec.querySelector('#btn-3d-top')?.addEventListener('click', () => set3DPreset('top'));
  sec.querySelector('#btn-3d-bottom')?.addEventListener('click', () => set3DPreset('bottom'));
  sec.querySelector('#btn-3d-iso')?.addEventListener('click', () => set3DPreset('iso'));

  // Pointer events on canvas (Phase 2 v8.0: Multi-touch Pinch-to-Zoom, 2-Finger Pan, Wheel Zoom & Touch Loupe)
  if (pcbCanvas) {
    const activePointers = new Map();
    let pinchStartDist = 0;
    let pinchStartZoom = 1;
    let pinchLastMid = null;

    pcbCanvas.addEventListener('wheel', e => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      pcb.zoom = Math.max(0.55, Math.min(3.0, +(pcb.zoom * factor).toFixed(2)));
      updateZoomText();
      drawPcb();
    }, { passive: false });

    pcbCanvas.addEventListener('pointerdown', e => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        pinchStartZoom = pcb.zoom;
        pinchLastMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        pcb.touchLoupe = null;
        pcb.draggingCompId = null;
        return;
      }
      if (e.button === 2) { pcb.routing = null; updateRouteActionBar(); drawPcb(); return; }
      try { pcbCanvas.setPointerCapture?.(e.pointerId); } catch {}
      if (pcb.mode3D) {
        pcb.orbitDragging = true;
        pcb.orbitLast = { x: e.clientX, y: e.clientY };
        return;
      }
      const pt = screenToBoard(e.clientX, e.clientY);
      pcb.mouseBoard = pt;

      if (pcb.tool === 'select') {
        const padTol = PAD_RADIUS + (e.pointerType === 'touch' ? 10 : 5);
        const tappedPad = getAllPads(pcb.components).find(p => Math.hypot(p.x - pt.x, p.y - pt.y) <= padTol);
        if (tappedPad) {
          pcb.inspectedNet = tappedPad.net;
          updateNetInspectorHud();
          const info = pcb.inspectedNetInfo;
          if (info) {
            const lTxt = pcb.unit === 'mm' ? `${info.totalLengthMm.toFixed(2)} mm` : `${Math.round(info.totalLengthMm / 0.0254)} mil`;
            setStatusText(`Net Inspector [${info.net}]: ${info.padCount} Pad • Dài ${lTxt}${info.widthWarn ? ' • ⚠ Dây nguồn < 20 mil!' : ''}`);
          }
        } else {
          pcb.inspectedNet = null;
          pcb.inspectedNetInfo = null;
          updateNetInspectorHud();
        }
        const comp = tappedPad ? pcb.components.find(c => c.id === tappedPad.compId) : findCompAt(pt.x, pt.y);
        if (comp) {
          pcb.selectedCompId = comp.id;
          pcb.draggingCompId = comp.id;
          pcb.dragMoved = false;
          pcb.dragOffset = { x: pt.x - comp.x, y: pt.y - comp.y };
          const rd = document.getElementById('selected-comp-readout');
          if (rd) rd.textContent = `Đang chọn: ${comp.id} (${comp.name || comp.val || ''}) • ${comp.layer.toUpperCase()} • ${comp.rot}°`;
        } else {
          pcb.selectedCompId = null;
          const rd = document.getElementById('selected-comp-readout');
          if (rd) rd.textContent = 'Đang chọn: Chưa chọn';
        }
        drawPcb();
      } else if (pcb.tool === 'route') {
        const hit = findHitTarget(pt.x, pt.y, e.pointerType === 'touch');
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
            if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(18);
            playFeedback(pcb.cachedConn.unroutedPairs.length === 0 ? 'success' : 'snap', appState.soundEnabled !== false);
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
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (activePointers.size === 2 && pinchStartDist > 0) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        pcb.zoom = Math.max(0.55, Math.min(3.0, +(pinchStartZoom * (dist / pinchStartDist)).toFixed(2)));
        if (pinchLastMid) {
          pcb.panX = (pcb.panX || 0) + (mid.x - pinchLastMid.x);
          pcb.panY = (pcb.panY || 0) + (mid.y - pinchLastMid.y);
        }
        pinchLastMid = mid;
        updateZoomText();
        drawPcb();
        return;
      }
      if (e.pointerType === 'touch' && !pcb.mode3D && (pcb.routing || pcb.draggingCompId)) {
        const rect = pcbCanvas.getBoundingClientRect();
        const ptL = screenToBoard(e.clientX, e.clientY);
        pcb.touchLoupe = { active: true, sx: e.clientX - rect.left, sy: e.clientY - rect.top, bx: ptL.x, by: ptL.y };
      } else {
        pcb.touchLoupe = null;
      }
      if (pcb.mode3D && pcb.orbitDragging) {
        const dx = e.clientX - pcb.orbitLast.x;
        const dy = e.clientY - pcb.orbitLast.y;
        pcb.orbitLast = { x: e.clientX, y: e.clientY };
        const sens = e.pointerType === 'touch' ? 0.013 : 0.01;
        pcb.orbitVelYaw = dx * sens;
        pcb.orbitVelPitch = dy * (sens * 0.85);
        pcb.yaw3D += pcb.orbitVelYaw;
        pcb.pitch3D = Math.max(0.15, Math.min(1.55, pcb.pitch3D + pcb.orbitVelPitch));
        pcb.preset3D = '';
        sync3DPresetButtons();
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

    const clearPointer = (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) { pinchStartDist = 0; pinchLastMid = null; }
      pcb.touchLoupe = null;
    };
    pcbCanvas.addEventListener('pointercancel', clearPointer);
    pcbCanvas.addEventListener('pointerup', (e) => {
      clearPointer(e);
      if (pcb.draggingCompId && pcb.dragMoved) persistLabDraft();
      pcb.draggingCompId = null;
      const wasOrbit = pcb.orbitDragging;
      pcb.orbitDragging = false;
      if (wasOrbit && pcb.mode3D && (Math.abs(pcb.orbitVelYaw) > 0.003 || Math.abs(pcb.orbitVelPitch) > 0.003) && typeof requestAnimationFrame === 'function') {
        if (orbitInertiaFrame) cancelAnimationFrame(orbitInertiaFrame);
        const coast = () => {
          if (!pcb.mode3D || pcb.orbitDragging) { orbitInertiaFrame = null; return; }
          pcb.orbitVelYaw *= 0.88;
          pcb.orbitVelPitch *= 0.88;
          pcb.yaw3D += pcb.orbitVelYaw;
          pcb.pitch3D = Math.max(0.15, Math.min(1.55, pcb.pitch3D + pcb.orbitVelPitch));
          drawPcb();
          if (Math.abs(pcb.orbitVelYaw) > 0.0015 || Math.abs(pcb.orbitVelPitch) > 0.0015) {
            orbitInertiaFrame = requestAnimationFrame(coast);
          } else {
            orbitInertiaFrame = null;
          }
        };
        orbitInertiaFrame = requestAnimationFrame(coast);
      }
    });
    pcbCanvas.addEventListener('contextmenu', e => e.preventDefault());
    // Prevent iOS Safari native pinch-zoom / page zoom gestures while routing on canvas
    pcbCanvas.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
    pcbCanvas.addEventListener('gesturechange', e => e.preventDefault(), { passive: false });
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
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  pcbCanvas.width = Math.round(rect.width * dpr);
  pcbCanvas.height = Math.round(rect.height * dpr);
  if (pcbCtx) pcbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}


export function drawPcb() {
  return renderPcbCanvas(pcbCanvas, pcbCtx, pcb, getLevelObj, computeOrthogonal);
}
