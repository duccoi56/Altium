// View 4: Altium Shortcuts (20 Basic + 12 Advanced) & Interactive Multi-Key Sequence Drill

import { SHORTCUTS_DATA } from '../data/shortcuts.js';
import { appState, saveState, showToast, escapeHtml } from '../store.js';
import { playFeedback } from '../feedback.js';

let activeTier = 'all'; // 'all' | 'basic' | 'advanced'
let touchMode = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
let activeCat = 'all';
let searchQuery = '';
let drillTarget = null;
let drillLocked = false;
let keySeqBuffer = [];
let keySeqTimer = null;

export function normalizeKeyEvent(e) {
  const parts = [];
  if (e.ctrlKey || e.metaKey) parts.push('ctrl');
  if (e.shiftKey) parts.push('shift');
  if (e.altKey) parts.push('alt');

  let k = (e.key || '').toLowerCase();
  const code = e.code || '';
  if (k === 'control' || k === 'shift' || k === 'alt' || k === 'meta') return '';
  if (code === 'Space' || k === ' ') k = 'space';
  else if (code === 'NumpadMultiply' || k === '*' || (e.shiftKey && code === 'Digit8')) {
    return '*';
  } else if (code === 'PageDown' || k === 'pagedown') k = 'pagedown';
  else if (/^Digit([0-9])$/.test(code)) k = code.slice(5);
  else if (/^Key([A-Z])$/.test(code)) k = code.slice(3).toLowerCase();
  else if (/^F([0-9]+)$/.test(code)) k = code.toLowerCase();

  parts.push(k);
  return parts.join('+');
}

export function initShortcutsView() {
  pickNextDrill();
  renderShortcutsView();
}

function getPool() {
  return SHORTCUTS_DATA.filter(s => activeTier === 'all' || s.tier === activeTier);
}

function pickNextDrill() {
  const pool = getPool().filter(s => s.norm !== 'alt+click');
  drillTarget = pool[Math.floor(Math.random() * pool.length)] || SHORTCUTS_DATA[0];
  drillLocked = false;
  keySeqBuffer = [];
}

export function renderShortcutsView() {
  const sec = document.getElementById('view-shortcuts');
  if (!sec) return;
  if (!drillTarget) pickNextDrill();

  const shuffleFY = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pool = getPool();
  const distractors = shuffleFY(pool.filter(s => s.keys !== drillTarget.keys)).slice(0, 3);
  const choices = shuffleFY([drillTarget, ...distractors]);

  sec.innerHTML = `
    <div class="rounded-xl border border-cad-border bg-cad-panel p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"> <div class="space-y-1"> <span class="inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-cad-border"> <i data-lucide="keyboard" class="w-3.5 h-3.5"></i> 32 Phím tắt Altium (20 Cơ bản + 12 Kỹ sư Nâng cao)
        </span> <h2 class="text-xl font-bold text-white">Luyện Phản xạ Phím tắt (${appState.edaMode === 'kicad' ? 'KiCad 8/9' : appState.edaMode === 'altium' ? 'Altium Designer' : 'Altium ↔ KiCad 8/9'})</h2> </div> <div class="flex flex-wrap items-center gap-1.5"> ${[['all', 'Tất cả (32)'], ['basic', 'Cơ bản (20)'], ['advanced', 'Nâng cao (12)']].map(([id, lbl]) => `
          <button type="button" data-sc-tier="${id}" class="sc-tier-btn px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
            activeTier === id ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
          }">${lbl}</button> `).join('')}
      </div> </div> <!-- Interactive Drill Card --> <div class="rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2"> <div class="flex flex-wrap items-center gap-2"><span class="text-xs font-mono uppercase tracking-wider text-amber-400">${touchMode ? "Chế độ Chạm / Flashcard (iPhone &amp; iPad)" : "Chế độ Luyện phản xạ (Bàn phím &amp; Chạm)"}</span><button type="button" id="btn-toggle-sc-touch" class="px-2.5 py-1 rounded-lg border border-cad-border bg-sky-500/15 text-sky-300 text-[11px] font-semibold flex items-center gap-1 transition"><i data-lucide="smartphone" class="w-3.5 h-3.5"></i> ${touchMode ? "Đổi sang Bàn phím" : "Chế độ Chạm Mobile"}</button></div> <div class="flex items-center gap-3 text-xs font-mono"> <span class="text-emerald-400">Chuỗi: <strong id="drill-streak">${appState.drillStreak}</strong></span> <span class="text-amber-400">Kỷ lục: <strong id="drill-best">${appState.drillBest}</strong></span> </div> </div> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-2"> <div class="flex items-center gap-2"> <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-cad-border">${drillTarget.cat}</span> <span class="text-[10px] font-mono px-2 py-0.5 rounded ${drillTarget.tier === 'advanced' ? 'bg-purple-500/15 text-purple-300 border border-cad-border' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'}">${drillTarget.tier === 'advanced' ? 'NÂNG CAO' : 'CƠ BẢN'}</span> </div> <div class="text-base sm:text-lg font-bold text-white">${escapeHtml(drillTarget.desc)}</div> <div id="drill-feedback" class="text-xs text-slate-400 font-mono">Bấm phím tắt trực tiếp trên bàn phím (vd: P rồi W, T rồi D rồi R) hoặc chọn đáp án bên dưới:</div> </div> <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5" id="drill-choices"> ${choices.map(ch => `
          <button type="button" data-choice-keys="${escapeHtml(ch.keys)}" class="drill-choice-btn min-h-[48px] p-3 rounded-xl border border-cad-border bg-cad-bg hover:border-amber-400 text-center transition"> <span class="kbd-key text-sm">${escapeHtml(ch.keys)}</span> </button> `).join('')}
      </div> </div> <!-- Searchable Reference Table --> <div class="rounded-xl border border-cad-border bg-cad-panel p-4 sm:p-5 space-y-3"> <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"> <div class="flex flex-wrap gap-1.5"> ${['all', 'Schematic', 'PCB', 'Routing', 'General'].map(c => `
            <button type="button" data-sc-cat="${c}" class="sc-cat-btn px-2.5 py-1 rounded-lg text-xs font-semibold border ${
              activeCat === c ? 'bg-sky-500/20 text-sky-300 border-sky-400' : 'bg-cad-bg text-slate-300 border-cad-border'
            }">${c === 'all' ? 'Tất cả nhóm' : c}</button> `).join('')}
        </div> <input id="shortcut-search-input" type="text" value="${escapeHtml(searchQuery)}" placeholder="Tìm lệnh: Length Tuning, DRC, Stackup..." class="w-full sm:w-64 px-3 py-1.5 rounded-lg bg-cad-bg border border-cad-border text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400" /> </div> <div id="shortcut-table-wrap" class="overflow-x-auto rounded-xl border border-cad-border"></div> </div> `;

  bindShortcutsEvents();
  renderShortcutTable();
  if (window.lucide) lucide.createIcons();
}

function submitDrillAnswer(matched, pressedLabel = '') {
  if (drillLocked) return;
  const fb = document.getElementById('drill-feedback');
  if (matched) {
    drillLocked = true;
    appState.drillStreak++;
    appState.drillCorrect++;
    appState.drillTotal++;
    if (appState.drillStreak > appState.drillBest) appState.drillBest = appState.drillStreak;
    saveState();
    if (fb) {
      fb.className = 'text-xs font-mono text-emerald-400 font-bold';
      fb.textContent = ` Chính xác (${drillTarget.keys})! ${drillTarget.tip}`;
    }
    setTimeout(() => { if (appState.activeView !== 'shortcuts') return; pickNextDrill(); renderShortcutsView(); }, 700);
  } else {
    appState.drillStreak = 0;
    playFeedback('error', appState.soundEnabled !== false);
    appState.drillTotal++;
    saveState();
    if (fb) {
      fb.className = 'text-xs font-mono text-rose-400';
      fb.textContent = `Chưa đúng${pressedLabel ? ` (vừa bấm: ${pressedLabel})` : ''} — đáp án đúng là ${drillTarget.keys}. Thử lại!`;
    }
    const sEl = document.getElementById('drill-streak');
    if (sEl) sEl.textContent = '0';
  }
}

export function handleShortcutsKeydown(e) {
  if (appState.activeView !== 'shortcuts' || drillLocked || !drillTarget) return;
  const tag = (e.target?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

  const norm = normalizeKeyEvent(e);
  if (!norm) return;
  const targetNorm = drillTarget.norm;

  // Direct single chord match (e.g. ctrl+w, shift+space, *, f11)
  if (norm === targetNorm) {
    e.preventDefault();
    submitDrillAnswer(true);
    return;
  }

  // Multi-key sequence support (p+w, t+d+r, v+b, d+k, t+r, t+g+m, e+o+s, ...)
  if (!norm.includes('ctrl+') && !norm.includes('alt+') && !norm.includes('shift+') && norm.length === 1) {
    keySeqBuffer.push(norm);
    clearTimeout(keySeqTimer);
    keySeqTimer = setTimeout(() => { keySeqBuffer = []; }, 1600);
    const seqStr = keySeqBuffer.join('+');
    if (seqStr === targetNorm) {
      e.preventDefault();
      keySeqBuffer = [];
      submitDrillAnswer(true);
      return;
    }
    if (targetNorm.startsWith(seqStr + '+')) {
      e.preventDefault();
      const fb = document.getElementById('drill-feedback');
      if (fb) {
        fb.className = 'text-xs font-mono text-sky-300';
        fb.textContent = `Đang nhập chuỗi: ${keySeqBuffer.join(' → ').toUpperCase()} ...`;
      }
      return;
    }
    keySeqBuffer = [];
  }
  submitDrillAnswer(false, norm.toUpperCase());
}

function bindShortcutsEvents() {
  const sec = document.getElementById('view-shortcuts');
  if (!sec) return;
  sec.querySelector('#btn-toggle-sc-touch')?.addEventListener('click', () => { touchMode = !touchMode; renderShortcutsView(); });
  sec.querySelectorAll('.sc-tier-btn').forEach(b => {
    b.addEventListener('click', () => { activeTier = b.dataset.scTier; pickNextDrill(); renderShortcutsView(); });
  });
  sec.querySelectorAll('.sc-cat-btn').forEach(b => {
    b.addEventListener('click', () => { activeCat = b.dataset.scCat; renderShortcutsView(); });
  });
  sec.querySelectorAll('.drill-choice-btn').forEach(b => {
    b.addEventListener('click', () => submitDrillAnswer(b.dataset.choiceKeys === drillTarget.keys, b.dataset.choiceKeys));
  });
  sec.querySelector('#shortcut-search-input')?.addEventListener('input', e => {
    searchQuery = e.target.value;
    renderShortcutTable();
  });
}

function renderShortcutTable() {
  const wrap = document.getElementById('shortcut-table-wrap');
  if (!wrap) return;
  const q = searchQuery.trim().toLowerCase();
  const list = getPool().filter(s => {
    const catOk = activeCat === 'all' || s.cat === activeCat;
    const qOk = !q || s.keys.toLowerCase().includes(q) || (s.kicad || '').toLowerCase().includes(q) || s.desc.toLowerCase().includes(q) || s.tip.toLowerCase().includes(q);
    return catOk && qOk;
  });

  if (!list.length) {
    wrap.innerHTML = `<div class="p-6 text-center text-xs text-slate-400">Không tìm thấy phím tắt phù hợp với "${escapeHtml(searchQuery)}".</div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="w-full text-left text-xs border-collapse"> <thead class="bg-cad-elevated text-slate-300 font-mono uppercase"> <tr><th class="py-2.5 px-3">Altium</th><th class="py-2.5 px-3">Tương đương KiCad</th><th class="py-2.5 px-3">Cấp</th><th class="py-2.5 px-3">Chức năng</th><th class="py-2.5 px-3 hidden lg:table-cell">Mẹo kỹ sư</th></tr> </thead> <tbody class="divide-y divide-cad-border bg-cad-bg text-slate-300"> ${list.map(s => `
          <tr class="hover:bg-cad-elevated/40"> <td class="py-2.5 px-3 whitespace-nowrap"><kbd class="kbd-key">${escapeHtml(s.keys)}</kbd></td> <td class="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-sky-300">${escapeHtml(s.kicad || '—')}</td> <td class="py-2.5 px-3 whitespace-nowrap"><span class="text-[10px] font-mono px-1.5 py-0.5 rounded border ${s.tier === 'advanced' ? 'border-cad-border bg-purple-500/15 text-purple-300' : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'}">${s.tier === 'advanced' ? 'PRO' : 'BASIC'}</span></td> <td class="py-2.5 px-3 font-medium text-white">${escapeHtml(s.desc)}</td> <td class="py-2.5 px-3 text-slate-400 hidden lg:table-cell">${escapeHtml(s.tip)}</td> </tr> `).join('')}
      </tbody> </table> `;
}
