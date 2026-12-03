// View 2: Circuit Studio (4 Interactive Schematics + 8 Schematic Bug Hunts) & Foundational Theory / Datasheet / Bring-up / Scope Lab

import { SCHEMATIC_SHEETS, SCH_BUG_HUNTS } from '../data/schematics.js';
import {
  BASICS_TOPICS,
  DATASHEET_LAB,
  BRINGUP_STEPS,
  SCOPE_WAVEFORMS,
  GLOSSARY_TERMS,
  MCU_FAMILIES,
  MCU_PINS_TABLE
} from '../data/theory.js';
import { computeVoltageDivider, computeLedResistor, computeRcFilter, formatOhm } from '../engine/calculators.js';
import { appState, saveState, showToast, escapeHtml } from '../store.js';

let studioMode = 'sheets';      // 'sheets' | 'bughunt'
let activeSheetId = 'ldo_mcu';
let selectedCompId = 'J1';
let activeNet = null;
let classicBg = false;
let showBlocks = true;
let showFlow = true;

let activeBugIdx = 0;
let bugWrongAttempts = {};

let activeTheoryTab = 'basics'; // 'basics' | 'datasheet' | 'bringup' | 'math' | 'glossary' | 'mcu' | 'checklist'
let activeBasicTopic = 'vcc_gnd';
let mosfetGateHigh = false;
let activeDatasheetId = 'ds-ldo';
let activeScopeId = 'wf-i2c';
let scopeShowBad = true;
let activeGlossaryCat = 'all';
let glossaryQuery = '';
let activeMcuGoal = 'all';

export function initSchematicView() {
  renderSchematicView();
}

export function handleSchematicSubAction(sub) {
  if (!sub) return;
  if (sub === 'mode:bughunt') {
    studioMode = 'bughunt';
    renderSchematicView();
  } else if (sub.startsWith('sheet:')) {
    studioMode = 'sheets';
    const sid = sub.slice(6);
    const sheet = SCHEMATIC_SHEETS.find(s => s.id === sid);
    if (sheet) {
      activeSheetId = sheet.id;
      selectedCompId = sheet.defaultComp;
      activeNet = null;
    }
    renderSchematicView();
  } else if (sub.startsWith('theory:')) {
    activeTheoryTab = sub.slice(7);
    renderSchematicView();
    setTimeout(() => document.getElementById('theory-hub-anchor')?.scrollIntoView({ behavior: 'smooth' }), 80);
  }
}

export function renderSchematicView() {
  const sec = document.getElementById('view-schematic');
  if (!sec) return;

  const solvedBugsCount = SCH_BUG_HUNTS.filter(b => appState.solvedSchBugs?.[b.id]).length;

  sec.innerHTML = `
    <!-- Header Banner & Mode Switch -->
    <div class="rounded-2xl border border-cad-border bg-cad-panel p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div class="space-y-1.5 max-w-2xl">
        <span class="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/35">
          <i data-lucide="git-branch" class="w-3.5 h-3.5"></i> Circuit Studio • Đọc Mạch, Săn Lỗi &amp; Thực chiến Bench
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-white">Phòng Học Sơ đồ Nguyên lý &amp; Phân tích Mạch</h2>
        <p class="text-xs sm:text-sm text-slate-300">Khám phá 4 mạch mẫu từ cơ bản đến High-Speed, luyện kỹ năng Senior với 8 vụ án <strong>Săn lỗi mạch (Bug Hunt)</strong>, đọc Datasheet thật và soi dạng sóng Oscilloscope.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <button type="button" data-studio-mode="sheets" class="studio-mode-btn px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
          studioMode === 'sheets' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }">
          <i data-lucide="file-code-2" class="w-4 h-4"></i> 4 Mạch Mẫu
        </button>
        <button type="button" data-studio-mode="bughunt" class="studio-mode-btn px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
          studioMode === 'bughunt' ? 'bg-rose-500 text-white border-rose-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }">
          <i data-lucide="bug" class="w-4 h-4"></i> Săn lỗi Mạch (${solvedBugsCount}/${SCH_BUG_HUNTS.length})
        </button>
      </div>
    </div>

    <!-- Top Studio Workspace -->
    <div id="sch-studio-workspace">
      ${studioMode === 'sheets' ? renderSheetsWorkspace() : renderBugHuntWorkspace()}
    </div>

    <!-- Bottom: Theory, Datasheet Lab, Bring-up/Scope, Calculators & Glossary Hub -->
    <div id="theory-hub-anchor" class="rounded-2xl border border-cad-border bg-cad-panel p-4 sm:p-6 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3">
        <div>
          <div class="text-[11px] font-mono uppercase tracking-wider text-amber-400">Trung tâm Kiến thức &amp; Kỹ năng Bench</div>
          <h3 class="text-base sm:text-lg font-bold text-white">Điện tử Nền tảng • Datasheet Lab • Bring-up &amp; Oscilloscope</h3>
        </div>
        <div class="flex flex-wrap gap-1.5" id="theory-tabs-wrap">
          ${[
            ['basics', '10 Chủ đề Nền tảng'],
            ['datasheet', 'Datasheet Lab'],
            ['bringup', 'Bring-up & Scope'],
            ['math', 'Tính mạch nhanh'],
            ['glossary', 'Từ điển (' + GLOSSARY_TERMS.length + ')'],
            ['mcu', 'Chọn MCU'],
            ['checklist', '5 Bước đọc mạch']
          ].map(([tid, label]) => `
            <button type="button" data-theory="${tid}" class="theory-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              activeTheoryTab === tid
                ? 'border-amber-500/50 bg-amber-500/20 text-amber-300'
                : 'border-cad-border bg-cad-elevated text-slate-300 hover:text-white'
            }">${label}</button>
          `).join('')}
        </div>
      </div>
      <div id="theory-content" class="space-y-4"></div>
    </div>
  `;

  bindStudioTopEvents();
  renderTheoryTabContent();
  if (window.lucide) lucide.createIcons();
}

function renderSheetsWorkspace() {
  const sheet = SCHEMATIC_SHEETS.find(s => s.id === activeSheetId) || SCHEMATIC_SHEETS[0];
  if (!sheet.components[selectedCompId]) selectedCompId = sheet.defaultComp;
  const info = sheet.components[selectedCompId];
  const solvedMissions = sheet.missions.filter(m => appState.solvedSchMissions?.[m.id]).length;

  return `
    <div class="space-y-4">
      <!-- 4-Sheet Selector -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        ${SCHEMATIC_SHEETS.map(sh => {
          const act = sh.id === sheet.id;
          return `
            <button type="button" data-sheet-id="${sh.id}" class="sch-sheet-btn text-left p-3 rounded-xl border transition ${
              act ? 'bg-cad-elevated border-amber-500/60 shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
            }">
              <span class="text-[10px] font-mono font-bold text-amber-400">${sh.badge}</span>
              <div class="text-xs font-bold text-white mt-0.5 leading-snug">${escapeHtml(sh.title)}</div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <!-- SVG Canvas -->
        <div class="lg:col-span-8 rounded-2xl border border-cad-border bg-cad-panel overflow-hidden">
          <div class="p-3 border-b border-cad-border bg-cad-elevated/50 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex flex-wrap items-center gap-1.5">
              <span class="font-mono text-slate-400">Alt+Click Net:</span>
              ${sheet.nets.map(n => `
                <button type="button" data-sch-net="${n.id}" class="sch-net-pill px-2 py-1 rounded font-mono border ${n.cls} ${activeNet === n.id ? 'ring-2 ring-sky-400' : ''}">${n.id}</button>
              `).join('')}
              <button type="button" id="sch-clear-net" class="px-2 py-1 rounded font-mono border border-cad-border bg-cad-bg text-slate-400 hover:text-white">Bỏ chọn</button>
            </div>
            <div class="flex items-center gap-2">
              <label class="inline-flex items-center gap-1 cursor-pointer text-slate-300">
                <input type="checkbox" id="sch-toggle-blocks" ${showBlocks ? 'checked' : ''} class="accent-sky-400" />
                <span>Khối</span>
              </label>
              <label class="inline-flex items-center gap-1 cursor-pointer text-slate-300">
                <input type="checkbox" id="sch-toggle-flow" ${showFlow ? 'checked' : ''} class="accent-amber-400" />
                <span>Dòng</span>
              </label>
              <button type="button" id="sch-theme-btn" class="px-2 py-1 rounded border border-cad-border bg-cad-bg text-amber-300 font-mono">${classicBg ? 'Nền: Classic' : 'Nền: Dark'}</button>
            </div>
          </div>
          <div id="sch-sheet-wrap" class="${classicBg ? 'sch-sheet-classic' : 'sch-sheet-dark'} p-3 overflow-x-auto">
            <svg id="sch-svg" viewBox="0 0 820 430" class="w-full h-auto min-w-[600px] select-none" role="img" aria-label="${escapeHtml(sheet.title)}">
              ${sheet.svg}
            </svg>
          </div>
        </div>

        <!-- Component Inspector & Missions -->
        <div class="lg:col-span-4 space-y-4">
          <div class="rounded-2xl border border-cad-border bg-cad-panel p-4 space-y-3" id="sch-inspector">
            ${activeNet && sheet.netInfo[activeNet] ? `
              <div class="p-2.5 rounded-lg bg-sky-500/15 border border-sky-500/40 text-xs text-sky-200 leading-relaxed">
                <strong class="font-mono text-sky-300">[Net: ${activeNet}]</strong> ${escapeHtml(sheet.netInfo[activeNet])}
              </div>
            ` : ''}
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-mono uppercase tracking-wider text-amber-400">${escapeHtml(info.block)}</span>
              <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-cad-bg border border-cad-border text-slate-300">Properties</span>
            </div>
            <h3 class="text-base font-bold text-white leading-snug">${escapeHtml(info.title)}</h3>
            <div class="space-y-2 text-xs">
              <div class="p-3 rounded-xl bg-cad-bg border border-cad-border">
                <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Vai trò trong mạch</div>
                <p class="text-slate-200 leading-relaxed">${escapeHtml(info.role)}</p>
              </div>
              <div class="p-3 rounded-xl bg-cad-bg border border-cad-border">
                <div class="text-[10px] font-semibold uppercase tracking-wider text-sky-400 mb-1">Cơ sở lý thuyết</div>
                <p class="text-slate-300 leading-relaxed">${escapeHtml(info.theory)}</p>
                <div class="mt-2 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono text-[11px] text-emerald-300">${escapeHtml(info.formula)}</div>
              </div>
              <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30">
                <div class="text-[10px] font-semibold uppercase tracking-wider text-rose-400 mb-1">Lỗi thường gặp</div>
                <p class="text-rose-200/90 leading-relaxed">${escapeHtml(info.pitfall)}</p>
              </div>
            </div>
          </div>

          <div class="rounded-2xl border border-cad-border bg-cad-panel p-4 space-y-2.5">
            <div class="flex items-center justify-between">
              <span class="text-xs font-mono uppercase tracking-wider text-emerald-400">Nhiệm vụ truy vết (+25 XP)</span>
              <span class="text-xs font-mono font-bold text-emerald-300">${solvedMissions}/${sheet.missions.length}</span>
            </div>
            <div class="space-y-2 text-xs">
              ${sheet.missions.map(m => {
                const done = !!appState.solvedSchMissions?.[m.id];
                return `
                  <div class="p-2.5 rounded-xl border flex items-start gap-2 ${done ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-cad-bg border-cad-border text-slate-300'}">
                    <span class="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${done ? 'bg-emerald-500 text-slate-950' : 'border border-slate-600 text-slate-500'}">${done ? '✓' : '?'}</span>
                    <span>${escapeHtml(m.text)}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderBugHuntWorkspace() {
  const bug = SCH_BUG_HUNTS[activeBugIdx] || SCH_BUG_HUNTS[0];
  const isSolved = !!appState.solvedSchBugs?.[bug.id];
  const wrongMsg = bugWrongAttempts[bug.id];

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <!-- Left: Bug Case List -->
      <div class="lg:col-span-4 space-y-2">
        <div class="text-xs font-mono uppercase tracking-wider text-rose-400 px-1">8 Vụ án Săn lỗi Mạch (Schematic Review)</div>
        ${SCH_BUG_HUNTS.map((b, i) => {
          const solved = !!appState.solvedSchBugs?.[b.id];
          const act = i === activeBugIdx;
          return `
            <button type="button" data-bug-idx="${i}" class="bug-case-btn w-full text-left p-3 rounded-xl border transition flex items-start gap-2.5 ${
              act ? 'bg-cad-elevated border-rose-500/60 shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
            }">
              <span class="w-6 h-6 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                solved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/15 text-rose-300 border border-rose-500/35'
              }">${solved ? '✓' : i + 1}</span>
              <div class="min-w-0">
                <div class="text-xs font-bold text-white leading-snug">${escapeHtml(b.title)}</div>
                <div class="text-[10px] font-mono text-slate-400 mt-0.5">${b.track}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Right: Interactive Bug Hunt SVG -->
      <div class="lg:col-span-8 rounded-2xl border border-cad-border bg-cad-panel p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3">
          <div>
            <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/35">${bug.track} • PHÂN TÍCH LỖI THỰC TẾ</span>
            <h3 class="text-base sm:text-lg font-bold text-white mt-1">${escapeHtml(bug.title)}</h3>
          </div>
          ${isSolved ? '<span class="text-xs font-mono font-bold text-emerald-400 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40">✓ Đã bắt đúng lỗi (+45 XP)</span>' : ''}
        </div>
        <p class="text-xs sm:text-sm text-amber-100 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">${escapeHtml(bug.prompt)}</p>

        <div class="rounded-xl border border-cad-border bg-slate-950 p-3 overflow-x-auto">
          <svg viewBox="0 0 560 250" class="w-full h-auto min-w-[440px] select-none">
            <rect x="6" y="6" width="548" height="238" rx="8" fill="#0b1220" stroke="#334155" stroke-width="1.5" />
            <!-- Connecting schematic wires between zones -->
            <line x1="130" y1="130" x2="430" y2="130" stroke="#475569" stroke-width="2.5" stroke-dasharray="6 4" />
            <text x="280" y="34" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#94a3b8">NHẤP TRỰC TIẾP VÀO KHỐI CHỨA LỖI KỸ THUẬT</text>
            ${bug.zones.map(z => {
              const isTrueBug = z.id === bug.bugTarget;
              const highlightSolved = isSolved && isTrueBug;
              const strokeCol = highlightSolved ? '#10b981' : '#38bdf8';
              const fillCol = highlightSolved ? 'rgba(16,185,129,0.2)' : 'rgba(30,41,59,0.92)';
              const lines = z.sub.split('\n');
              return `
                <g class="bug-zone-g cursor-pointer" data-zone-id="${z.id}">
                  <rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="8" fill="${fillCol}" stroke="${strokeCol}" stroke-width="${highlightSolved ? '2.8' : '1.8'}" />
                  <text x="${z.x + z.w / 2}" y="${z.y + 24}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="${highlightSolved ? '#34d399' : '#fde047'}">${escapeHtml(z.label)}</text>
                  ${lines.map((ln, li) => `
                    <text x="${z.x + z.w / 2}" y="${z.y + 44 + li * 13}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#cbd5e1">${escapeHtml(ln)}</text>
                  `).join('')}
                </g>
              `;
            }).join('')}
          </svg>
        </div>

        ${wrongMsg && !isSolved ? `
          <div class="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200">
            <strong>Chưa đúng thủ phạm:</strong> ${escapeHtml(wrongMsg)}
          </div>
        ` : ''}

        ${isSolved ? `
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35">
              <div class="font-mono font-bold text-rose-400 mb-1">1. CHẨN ĐOÁN LỖI</div>
              <p class="text-slate-200 leading-relaxed">${escapeHtml(bug.diagnosis)}</p>
            </div>
            <div class="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/35">
              <div class="font-mono font-bold text-amber-400 mb-1">2. HẬU QUẢ VẬT LÝ</div>
              <p class="text-slate-200 leading-relaxed">${escapeHtml(bug.consequence)}</p>
            </div>
            <div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35">
              <div class="font-mono font-bold text-emerald-400 mb-1">3. CÁCH SỬA CHUẨN</div>
              <p class="text-slate-200 leading-relaxed">${escapeHtml(bug.fix)}</p>
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function bindStudioTopEvents() {
  const sec = document.getElementById('view-schematic');
  if (!sec) return;

  sec.querySelectorAll('.studio-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      studioMode = btn.dataset.studioMode;
      renderSchematicView();
    });
  });

  sec.querySelectorAll('.sch-sheet-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const sh = SCHEMATIC_SHEETS.find(s => s.id === btn.dataset.sheetId);
      if (!sh) return;
      activeSheetId = sh.id;
      selectedCompId = sh.defaultComp;
      activeNet = null;
      renderSchematicView();
    });
  });

  // Apply SVG layer visibility & highlight states
  const svg = sec.querySelector('#sch-svg');
  if (svg) {
    const blocks = svg.querySelector('#sch-blocks-layer');
    const flow = svg.querySelector('#sch-flow-layer');
    if (blocks) blocks.style.display = showBlocks ? '' : 'none';
    if (flow) flow.style.display = showFlow ? '' : 'none';

    svg.querySelectorAll('.sch-comp').forEach(g => {
      g.classList.toggle('selected', g.dataset.comp === selectedCompId);
      g.addEventListener('click', e => {
        e.stopPropagation();
        const cid = g.dataset.comp;
        const sheet = SCHEMATIC_SHEETS.find(s => s.id === activeSheetId) || SCHEMATIC_SHEETS[0];
        if (!sheet.components[cid]) return;
        selectedCompId = cid;
        if (!appState.solvedSchMissions) appState.solvedSchMissions = {};
        sheet.missions.forEach(m => {
          if (m.targetComps.includes(cid) && !appState.solvedSchMissions[m.id]) {
            appState.solvedSchMissions[m.id] = true;
            saveState();
            showToast(`Truy vết chính xác ${cid}! (+25 XP)`, 'success');
          }
        });
        renderSchematicView();
      });
    });

    svg.querySelectorAll('.sch-net').forEach(g => {
      g.classList.toggle('highlighted', !!activeNet && g.dataset.net === activeNet);
      g.addEventListener('click', e => {
        e.stopPropagation();
        activeNet = activeNet === g.dataset.net ? null : g.dataset.net;
        renderSchematicView();
      });
    });
  }

  sec.querySelectorAll('.sch-net-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      activeNet = activeNet === btn.dataset.schNet ? null : btn.dataset.schNet;
      renderSchematicView();
    });
  });

  sec.querySelector('#sch-clear-net')?.addEventListener('click', () => {
    activeNet = null;
    renderSchematicView();
  });
  sec.querySelector('#sch-toggle-blocks')?.addEventListener('change', e => {
    showBlocks = e.target.checked;
    const el = sec.querySelector('#sch-blocks-layer');
    if (el) el.style.display = showBlocks ? '' : 'none';
  });
  sec.querySelector('#sch-toggle-flow')?.addEventListener('change', e => {
    showFlow = e.target.checked;
    const el = sec.querySelector('#sch-flow-layer');
    if (el) el.style.display = showFlow ? '' : 'none';
  });
  sec.querySelector('#sch-theme-btn')?.addEventListener('click', () => {
    classicBg = !classicBg;
    renderSchematicView();
  });

  // Bug Hunt events
  sec.querySelectorAll('.bug-case-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeBugIdx = Number(btn.dataset.bugIdx);
      renderSchematicView();
    });
  });

  sec.querySelectorAll('.bug-zone-g').forEach(g => {
    g.addEventListener('click', () => {
      const bug = SCH_BUG_HUNTS[activeBugIdx];
      if (!bug) return;
      if (g.dataset.zoneId === bug.bugTarget) {
        const first = !appState.solvedSchBugs?.[bug.id];
        if (!appState.solvedSchBugs) appState.solvedSchBugs = {};
        appState.solvedSchBugs[bug.id] = true;
        delete bugWrongAttempts[bug.id];
        saveState();
        if (first) showToast(`Bắt trúng lỗi kỹ thuật! ${bug.title} (+45 XP)`, 'success');
        renderSchematicView();
      } else {
        bugWrongAttempts[bug.id] = 'Khối này đã được thiết kế đúng chuẩn! Hãy đọc kỹ triệu chứng và soi lại khu vực còn lại.';
        showToast('Khối này vẫn bình thường — hãy kiểm tra khối khác!', 'warn');
        renderSchematicView();
      }
    });
  });

  // Theory tabs
  sec.querySelectorAll('.theory-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTheoryTab = btn.dataset.theory;
      sec.querySelectorAll('.theory-tab-btn').forEach(b => {
        const act = b.dataset.theory === activeTheoryTab;
        b.className = `theory-tab-btn px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
          act ? 'border-amber-500/50 bg-amber-500/20 text-amber-300' : 'border-cad-border bg-cad-elevated text-slate-300 hover:text-white'
        }`;
      });
      renderTheoryTabContent();
    });
  });
}

function renderTheoryTabContent() {
  const container = document.getElementById('theory-content');
  if (!container) return;

  if (activeTheoryTab === 'basics') {
    const cur = BASICS_TOPICS.find(t => t.id === activeBasicTopic) || BASICS_TOPICS[0];
    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-2">
          ${BASICS_TOPICS.map(t => {
            const sel = t.id === cur.id;
            return `
              <button type="button" data-basic-id="${t.id}" class="basic-topic-btn text-left p-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
                sel ? 'bg-cad-elevated border-amber-500/60 text-white shadow' : 'bg-cad-bg border-cad-border text-slate-300 hover:border-slate-500'
              }">
                <div class="min-w-0">
                  <div class="text-xs font-bold truncate">${escapeHtml(t.name)}</div>
                  <div class="text-[10px] font-mono text-slate-400 truncate">${escapeHtml(t.unit)}</div>
                </div>
                <span class="hidden sm:inline-block shrink-0 text-[9px] font-mono px-1.5 py-0.5 rounded border ${t.badgeColor}">${t.badge}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="lg:col-span-8 space-y-4">
          <div class="p-4 sm:p-5 rounded-xl bg-cad-bg border border-cad-border space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3">
              <div>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded border ${cur.badgeColor}">${cur.badge}</span>
                <h4 class="text-lg font-bold text-white mt-1">${escapeHtml(cur.name)}</h4>
              </div>
              <span class="text-xs font-mono text-slate-400 bg-cad-panel px-2.5 py-1 rounded-lg border border-cad-border">${escapeHtml(cur.unit)}</span>
            </div>
            <div class="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-amber-100 leading-relaxed">
              <strong class="text-amber-300">Trực giác:</strong> ${escapeHtml(cur.analogy)}
            </div>
            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed"><strong class="text-white">Bản chất kỹ thuật:</strong> ${escapeHtml(cur.physics)}</p>
            <ul class="space-y-1.5 text-xs sm:text-sm text-slate-300">
              ${cur.uses.map(u => `<li class="flex items-start gap-2"><span class="text-emerald-400 font-bold">•</span><span>${escapeHtml(u)}</span></li>`).join('')}
            </ul>
            <div class="p-2.5 rounded-lg bg-cad-panel border border-slate-700 font-mono text-xs text-emerald-300">${escapeHtml(cur.formula)}</div>
          </div>

          <!-- Interactive MCU + MOSFET 12V Fan Simulator -->
          <div class="p-4 rounded-xl bg-cad-bg border border-emerald-500/35 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-[11px] font-mono uppercase text-emerald-400">Mô phỏng phối hợp: MCU 3.3V kích MOSFET Quạt 12V</div>
                <p class="text-xs text-slate-400 mt-0.5">Nhấn nút đổi mức logic GPIO xem dòng chảy qua R_gate, N-MOSFET và Quạt 12V.</p>
              </div>
              <button type="button" id="toggle-mosfet-btn" class="px-3.5 py-2 rounded-lg text-xs font-mono font-bold transition border ${
                mosfetGateHigh ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-elevated text-slate-200 border-cad-border'
              }">${mosfetGateHigh ? 'GPIO = 3.3V (BẬT)' : 'GPIO = 0V (TẮT)'}</button>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-[11px]">
              <div class="p-2 rounded-lg border ${mosfetGateHigh ? 'border-sky-400 bg-sky-500/15' : 'border-cad-border bg-cad-panel'}">
                <div class="text-sky-300 font-bold">STM32 GPIO</div>
                <div class="text-[10px] mt-0.5">${mosfetGateHigh ? '3.3V HIGH' : '0V LOW'}</div>
              </div>
              <div class="p-2 rounded-lg border ${mosfetGateHigh ? 'border-amber-400 bg-amber-500/15' : 'border-cad-border bg-cad-panel'}">
                <div class="text-amber-300 font-bold">R_G 100Ω + 10k</div>
                <div class="text-[10px] mt-0.5">Hạn dòng &amp; Kéo tắt</div>
              </div>
              <div class="p-2 rounded-lg border ${mosfetGateHigh ? 'border-emerald-400 bg-emerald-500/20' : 'border-cad-border bg-cad-panel'}">
                <div class="text-white font-bold">AO3400A (N-MOS)</div>
                <div class="text-[10px] mt-0.5 ${mosfetGateHigh ? 'text-emerald-300 font-bold' : 'text-rose-300'}">${mosfetGateHigh ? 'DẪN BÃO HÒA' : 'NGẮT (Hở)'}</div>
              </div>
              <div class="p-2 rounded-lg border ${mosfetGateHigh ? 'border-emerald-400 bg-emerald-500/15' : 'border-cad-border bg-cad-panel'}">
                <div class="text-white font-bold">Quạt 12V + D_FB</div>
                <div class="text-[10px] mt-0.5 ${mosfetGateHigh ? 'text-emerald-300 font-bold' : 'text-slate-400'}">${mosfetGateHigh ? 'QUAY (0.5A)' : 'DỪNG (0A)'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    container.querySelectorAll('.basic-topic-btn').forEach(btn => {
      btn.addEventListener('click', () => { activeBasicTopic = btn.dataset.basicId; renderTheoryTabContent(); });
    });
    container.querySelector('#toggle-mosfet-btn')?.addEventListener('click', () => {
      mosfetGateHigh = !mosfetGateHigh;
      renderTheoryTabContent();
    });
  } else if (activeTheoryTab === 'datasheet') {
    const ds = DATASHEET_LAB.find(d => d.id === activeDatasheetId) || DATASHEET_LAB[0];
    container.innerHTML = `
      <div class="flex flex-wrap gap-2">
        ${DATASHEET_LAB.map(d => `
          <button type="button" data-ds-id="${d.id}" class="ds-sel-btn px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
            d.id === ds.id ? 'bg-sky-500/20 border-sky-400 text-sky-200' : 'bg-cad-bg border-cad-border text-slate-300 hover:text-white'
          }">${escapeHtml(d.part)}</button>
        `).join('')}
      </div>
      <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="text-[10px] font-mono text-amber-400 uppercase">${escapeHtml(ds.category)}</span>
            <h4 class="text-base font-bold text-white">${escapeHtml(ds.part)}</h4>
          </div>
          <span class="text-xs text-slate-400">${escapeHtml(ds.summary)}</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${ds.rows.map(r => {
            const cls = r.level === 'danger' ? 'border-rose-500/40 bg-rose-500/10' : r.level === 'warn' ? 'border-amber-500/40 bg-amber-500/10' : 'border-emerald-500/40 bg-emerald-500/10';
            const badge = r.level === 'danger' ? 'text-rose-300' : r.level === 'warn' ? 'text-amber-300' : 'text-emerald-300';
            return `
              <div class="p-3.5 rounded-xl border ${cls} space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-bold text-white">${escapeHtml(r.key)}</span>
                  <span class="font-mono text-xs font-bold ${badge}">${escapeHtml(r.val)}</span>
                </div>
                <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(r.note)}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    container.querySelectorAll('.ds-sel-btn').forEach(b => {
      b.addEventListener('click', () => { activeDatasheetId = b.dataset.dsId; renderTheoryTabContent(); });
    });
  } else if (activeTheoryTab === 'bringup') {
    const wf = SCOPE_WAVEFORMS.find(w => w.id === activeScopeId) || SCOPE_WAVEFORMS[0];
    container.innerHTML = `
      <!-- Interactive Oscilloscope Waveform Lab -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-7 p-4 rounded-xl bg-cad-bg border border-sky-500/35 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-mono uppercase tracking-wider text-sky-400">Phòng Lab Dạng sóng Oscilloscope</div>
            <div class="flex items-center gap-1.5">
              <button type="button" id="scope-good-btn" class="px-2.5 py-1 rounded-lg text-xs font-bold border ${!scopeShowBad ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">${escapeHtml(wf.goodLabel)}</button>
              <button type="button" id="scope-bad-btn" class="px-2.5 py-1 rounded-lg text-xs font-bold border ${scopeShowBad ? 'bg-rose-500 text-white border-rose-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">${escapeHtml(wf.badLabel)}</button>
            </div>
          </div>
          <div class="flex flex-wrap gap-1.5">
            ${SCOPE_WAVEFORMS.map(w => `
              <button type="button" data-wf-id="${w.id}" class="wf-sel-btn px-2.5 py-1 rounded-lg text-[11px] font-medium border ${
                w.id === wf.id ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-cad-panel border-cad-border text-slate-400 hover:text-white'
              }">${escapeHtml(w.title)}</button>
            `).join('')}
          </div>
          <div class="rounded-xl bg-slate-950 border border-slate-700 p-2 overflow-hidden">
            <svg viewBox="0 0 460 165" class="w-full h-auto select-none">
              <defs><pattern id="scope-graticule" width="40" height="30" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 30" fill="none" stroke="rgba(56,189,248,0.14)" stroke-width="1"/></pattern></defs>
              <rect x="0" y="0" width="460" height="165" fill="url(#scope-graticule)" />
              <line x1="0" y1="84" x2="460" y2="84" stroke="rgba(148,163,184,0.28)" stroke-dasharray="4 4" />
              ${wf.vIhY ? `<line x1="10" y1="${wf.vIhY}" x2="450" y2="${wf.vIhY}" stroke="rgba(250,204,21,0.45)" stroke-dasharray="5 3" /><text x="446" y="${wf.vIhY - 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#fde047">V_IH / Ngưỡng</text>` : ''}
              <path d="${scopeShowBad ? wf.badPath : wf.goodPath}" fill="none" stroke="${scopeShowBad ? '#fb7185' : '#34d399'}" stroke-width="2.6" stroke-linejoin="round" />
              <text x="12" y="16" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="${scopeShowBad ? '#fb7185' : '#34d399'}">CH1 • ${scopeShowBad ? 'DẠNG SÓNG LỖI' : 'DẠNG SÓNG CHUẨN'}</text>
            </svg>
          </div>
          <div class="p-3 rounded-lg text-xs leading-relaxed ${scopeShowBad ? 'bg-rose-500/10 border border-rose-500/30 text-rose-100' : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-100'}">
            <strong>Phân tích:</strong> ${escapeHtml(scopeShowBad ? wf.badDesc : wf.goodDesc)}
            <div class="mt-1.5 text-amber-300"><strong>Cách khắc phục:</strong> ${escapeHtml(wf.fix)}</div>
          </div>
        </div>

        <!-- 6-Step Safe Board Bring-up -->
        <div class="lg:col-span-5 p-4 rounded-xl bg-cad-bg border border-cad-border space-y-2.5">
          <div class="text-xs font-mono uppercase tracking-wider text-emerald-400">Quy trình Board Bring-up 6 Bước (Chống khói trắng)</div>
          <div class="space-y-2">
            ${BRINGUP_STEPS.map(s => `
              <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border flex items-start gap-2.5 text-xs">
                <span class="font-mono font-bold text-amber-400 shrink-0">${s.num}</span>
                <div>
                  <div class="font-bold text-white">${escapeHtml(s.title)}</div>
                  <p class="text-slate-400 mt-0.5 leading-relaxed">${escapeHtml(s.desc)}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
    container.querySelector('#scope-good-btn')?.addEventListener('click', () => { scopeShowBad = false; renderTheoryTabContent(); });
    container.querySelector('#scope-bad-btn')?.addEventListener('click', () => { scopeShowBad = true; renderTheoryTabContent(); });
    container.querySelectorAll('.wf-sel-btn').forEach(b => {
      b.addEventListener('click', () => { activeScopeId = b.dataset.wfId; renderTheoryTabContent(); });
    });
  } else if (activeTheoryTab === 'math') {
    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
        <!-- Voltage Divider -->
        <div class="p-4 rounded-xl bg-cad-bg border border-sky-500/35 space-y-2.5">
          <div class="font-mono uppercase text-sky-400 font-bold">1. Cầu phân áp &amp; Trở kháng ADC</div>
          <div class="grid grid-cols-3 gap-2">
            <div><label for="vd-vin" class="text-slate-400 block mb-1">V_in (V)</label><input id="vd-vin" type="number" step="0.1" value="12" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div>
            <div><label for="vd-r1" class="text-slate-400 block mb-1">R1 (kΩ)</label><input id="vd-r1" type="number" step="0.5" value="30" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div>
            <div><label for="vd-r2" class="text-slate-400 block mb-1">R2 (kΩ)</label><input id="vd-r2" type="number" step="0.5" value="10" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div>
          </div>
          <div id="vd-out-box" class="p-2.5 rounded-lg bg-cad-panel border border-cad-border font-mono space-y-1"></div>
        </div>
        <!-- LED Resistor -->
        <div class="p-4 rounded-xl bg-cad-bg border border-emerald-500/35 space-y-2.5">
          <div class="font-mono uppercase text-emerald-400 font-bold">2. Điện trở hạn dòng LED (E24)</div>
          <div class="grid grid-cols-3 gap-2">
            <div><label for="led-vcc" class="text-slate-400 block mb-1">V_CC (V)</label><input id="led-vcc" type="number" step="0.1" value="3.3" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div>
            <div><label for="led-vf" class="text-slate-400 block mb-1">V_f (V)</label><input id="led-vf" type="number" step="0.1" value="2.0" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div>
            <div><label for="led-ma" class="text-slate-400 block mb-1">I (mA)</label><input id="led-ma" type="number" step="1" value="5" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div>
          </div>
          <div id="led-out-box" class="p-2.5 rounded-lg bg-cad-panel border border-cad-border font-mono space-y-1"></div>
        </div>
        <!-- RC Filter -->
        <div class="p-4 rounded-xl bg-cad-bg border border-purple-500/35 space-y-2.5">
          <div class="font-mono uppercase text-purple-400 font-bold">3. Mạch lọc RC &amp; Trễ Reset</div>
          <div class="grid grid-cols-2 gap-2">
            <div><label for="rc-r" class="text-slate-400 block mb-1">R (kΩ)</label><input id="rc-r" type="number" step="0.5" value="10" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div>
            <div><label for="rc-c" class="text-slate-400 block mb-1">C (nF)</label><input id="rc-c" type="number" step="10" value="100" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div>
          </div>
          <div id="rc-out-box" class="p-2.5 rounded-lg bg-cad-panel border border-cad-border font-mono space-y-1"></div>
        </div>
      </div>
    `;
    const runMath = () => {
      const vd = computeVoltageDivider({
        vin: document.getElementById('vd-vin')?.value,
        r1K: document.getElementById('vd-r1')?.value,
        r2K: document.getElementById('vd-r2')?.value
      });
      const vdEl = document.getElementById('vd-out-box');
      if (vdEl) {
        const warn = vd.vout > 3.3 ? '<span class="text-rose-400">Vượt 3.3V — nguy hiểm cho ADC!</span>' :
                     vd.rthK > 10 ? '<span class="text-amber-300">R_th > 10kΩ — thêm tụ 10nF vào ADC!</span>' :
                     '<span class="text-emerald-400">Đạt chuẩn STM32 ADC 3.3V</span>';
        vdEl.innerHTML = `<div class="text-emerald-300 font-bold">V_out = ${vd.vout.toFixed(2)} V • R_th = ${vd.rthK.toFixed(2)} kΩ</div><div class="text-slate-400">I = ${vd.currMa.toFixed(2)} mA • P = ${vd.pMw.toFixed(1)} mW</div><div>${warn}</div>`;
      }
      const led = computeLedResistor({
        vcc: document.getElementById('led-vcc')?.value,
        vf: document.getElementById('led-vf')?.value,
        mA: document.getElementById('led-ma')?.value
      });
      const ledEl = document.getElementById('led-out-box');
      if (ledEl) {
        ledEl.innerHTML = led.valid
          ? `<div class="text-emerald-300 font-bold">R tính = ${Math.round(led.rCalc)} Ω → E24: <span class="text-amber-300">${formatOhm(led.rStd)}</span></div><div class="text-slate-400">I thực ≈ ${led.iActualMa.toFixed(2)} mA • P ≈ ${led.pMw.toFixed(1)} mW</div>`
          : `<div class="text-rose-400">${led.error}</div>`;
      }
      const rc = computeRcFilter({
        rK: document.getElementById('rc-r')?.value,
        cNf: document.getElementById('rc-c')?.value
      });
      const rcEl = document.getElementById('rc-out-box');
      if (rcEl) {
        const fcTxt = rc.fcHz >= 1000 ? `${(rc.fcHz / 1000).toFixed(2)} kHz` : `${rc.fcHz.toFixed(1)} Hz`;
        rcEl.innerHTML = `<div class="text-purple-300 font-bold">τ = ${rc.tauMs.toFixed(2)} ms • t(90%) = ${rc.t90Ms.toFixed(2)} ms</div><div class="text-sky-300">Tần số cắt f_c (−3dB) = ${fcTxt}</div>`;
      }
    };
    ['vd-vin', 'vd-r1', 'vd-r2', 'led-vcc', 'led-vf', 'led-ma', 'rc-r', 'rc-c'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', runMath);
    });
    runMath();
  } else if (activeTheoryTab === 'glossary') {
    const cats = [
      ['all', `Tất cả (${GLOSSARY_TERMS.length})`],
      ['basic', 'Điện & Đo lường'],
      ['analog', 'Analog & Nguồn'],
      ['comm', 'Giao tiếp MCU'],
      ['altium', 'SMD & Altium'],
      ['highspeed', 'SI/PI & Debug']
    ];
    container.innerHTML = `
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="flex flex-wrap gap-1.5" id="glossary-cat-wrap">
          ${cats.map(([cid, clabel]) => `
            <button type="button" data-gcat="${cid}" class="glossary-cat-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
              activeGlossaryCat === cid ? 'bg-sky-500/20 text-sky-300 border-sky-500/50' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
            }">${clabel}</button>
          `).join('')}
        </div>
        <div class="relative w-full md:w-72">
          <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
          <input id="glossary-search-input" type="text" value="${escapeHtml(glossaryQuery)}" placeholder="Tra: Hot Loop, θ_JA, CC1, Kelvin..." class="w-full pl-9 pr-3 py-1.5 rounded-lg bg-cad-bg border border-cad-border text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400" />
        </div>
      </div>
      <div id="glossary-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"></div>
    `;
    renderGlossaryGrid();
    // IME-safe input listener (never recreates input DOM)
    document.getElementById('glossary-search-input')?.addEventListener('input', e => {
      glossaryQuery = e.target.value;
      renderGlossaryGrid();
    });
    container.querySelectorAll('.glossary-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeGlossaryCat = btn.dataset.gcat;
        container.querySelectorAll('.glossary-cat-btn').forEach(b => {
          const act = b.dataset.gcat === activeGlossaryCat;
          b.className = `glossary-cat-btn px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
            act ? 'bg-sky-500/20 text-sky-300 border-sky-500/50' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
          }`;
        });
        renderGlossaryGrid();
      });
    });
  } else if (activeTheoryTab === 'mcu') {
    const goals = [['all', 'Tất cả'], ['beginner', 'Nhập môn'], ['iot', 'IoT Wi-Fi'], ['industrial', 'Công nghiệp'], ['lowpower', 'Siêu tiết kiệm pin']];
    const list = MCU_FAMILIES.filter(m => activeMcuGoal === 'all' || m.goal === activeMcuGoal);
    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h4 class="text-sm font-bold text-white">So sánh 5 họ Vi điều khiển (MCU) phổ biến nhất</h4>
        <div class="flex flex-wrap gap-1.5">
          ${goals.map(([gid, lbl]) => `
            <button type="button" data-mcugoal="${gid}" class="mcu-goal-btn px-2.5 py-1 rounded-lg text-xs font-medium border ${
              activeMcuGoal === gid ? 'bg-amber-500/20 text-amber-300 border-amber-500/50' : 'bg-cad-bg text-slate-300 border-cad-border'
            }">${lbl}</button>
          `).join('')}
        </div>
      </div>
      <div class="overflow-x-auto rounded-xl border border-cad-border">
        <table class="w-full text-left text-xs border-collapse">
          <thead class="bg-cad-elevated text-slate-300 uppercase font-mono">
            <tr><th class="py-2.5 px-3">Họ MCU</th><th class="py-2.5 px-3">Áp</th><th class="py-2.5 px-3">PCB</th><th class="py-2.5 px-3">Điểm mạnh</th></tr>
          </thead>
          <tbody class="divide-y divide-cad-border bg-cad-bg text-slate-300">
            ${list.map(m => `
              <tr>
                <td class="py-2.5 px-3 font-semibold text-white whitespace-nowrap">${escapeHtml(m.name)}</td>
                <td class="py-2.5 px-3 font-mono text-amber-300 whitespace-nowrap">${escapeHtml(m.volt)}</td>
                <td class="py-2.5 px-3 whitespace-nowrap"><span class="px-2 py-0.5 rounded bg-cad-panel border border-cad-border font-mono text-emerald-300">${escapeHtml(m.pcbLevel)}</span></td>
                <td class="py-2.5 px-3 leading-relaxed">${escapeHtml(m.strength)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        ${MCU_PINS_TABLE.map(([g, p, d]) => `
          <div class="p-3 rounded-xl bg-cad-bg border border-cad-border space-y-1">
            <div class="flex items-center justify-between gap-2"><span class="text-xs font-bold text-white">${g}</span><span class="text-[11px] font-mono text-sky-400">${p}</span></div>
            <p class="text-xs text-slate-400 leading-relaxed">${d}</p>
          </div>
        `).join('')}
      </div>
    `;
    container.querySelectorAll('.mcu-goal-btn').forEach(b => {
      b.addEventListener('click', () => { activeMcuGoal = b.dataset.mcugoal; renderTheoryTabContent(); });
    });
  } else {
    container.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
        <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-amber-400 font-bold">BƯỚC 1</div><div class="font-semibold text-white">Title Block &amp; Khối</div><p class="text-slate-400">Xem Rev, trang Top Sheet và chia mạch thành 4 khối chức năng.</p></div>
        <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-rose-400 font-bold">BƯỚC 2</div><div class="font-semibold text-white">Vẽ Cây nguồn</div><p class="text-slate-400">Lần từ cổng vào qua cầu chì, Buck/LDO tới mọi nhánh 5V/3.3V và tính công suất nhiệt.</p></div>
        <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-sky-400 font-bold">BƯỚC 3</div><div class="font-semibold text-white">Soi IC trung tâm</div><p class="text-slate-400">Kiểm tra 4 yếu tố sống còn: Nguồn + 100nF, Clock/Thạch anh, nRST và BOOT.</p></div>
        <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-purple-400 font-bold">BƯỚC 4</div><div class="font-semibold text-white">Truy vết Bus</div><p class="text-slate-400">Kiểm tra chéo UART (TX↔RX), Pull-up I2C, CC 5.1kΩ USB-C và khớp mức áp logic.</p></div>
        <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-emerald-400 font-bold">BƯỚC 5</div><div class="font-semibold text-white">Bảo vệ &amp; DNP</div><p class="text-slate-400">Soát chống ngược cực, TVS ESD, Diode Flyback, No ERC và linh kiện DNP.</p></div>
      </div>
    `;
  }
  if (window.lucide) lucide.createIcons();
}

function renderGlossaryGrid() {
  const grid = document.getElementById('glossary-grid');
  if (!grid) return;
  const q = glossaryQuery.trim().toLowerCase();
  const filtered = GLOSSARY_TERMS.filter(item => {
    const catOk = activeGlossaryCat === 'all' || item.cat === activeGlossaryCat;
    const qOk = !q || item.term.toLowerCase().includes(q) || item.short.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q);
    return catOk && qOk;
  });
  grid.innerHTML = filtered.length ? filtered.map(item => `
    <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border hover:border-sky-500/40 transition space-y-1">
      <div class="flex items-center justify-between gap-2">
        <span class="font-mono font-bold text-xs sm:text-sm text-amber-400">${escapeHtml(item.term)}</span>
        <span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cad-panel border border-cad-border text-slate-400">${escapeHtml(item.cat.toUpperCase())}</span>
      </div>
      <div class="text-xs font-semibold text-sky-300">${escapeHtml(item.short)}</div>
      <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(item.desc)}</p>
    </div>
  `).join('') : `<div class="col-span-full py-8 text-center text-sm text-slate-400">Không tìm thấy thuật ngữ phù hợp với "${escapeHtml(glossaryQuery)}".</div>`;
}
