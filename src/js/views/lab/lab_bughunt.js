// Submodule: PCB Review Bug Hunt Canvas & Diagnostics
import { PCB_BUG_HUNTS } from '../../data/lab_levels.js';
import { appState, saveState, showToast, escapeHtml } from '../../store.js';

export function renderPcbBugHuntHtml(activePcbBugIdx) {
  const bug = PCB_BUG_HUNTS[activePcbBugIdx] || PCB_BUG_HUNTS[0];
  const isSolved = !!appState.solvedPcbBugs?.[bug.id];

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start"> <div class="lg:col-span-4 space-y-2"> <div class="text-xs font-mono uppercase tracking-wider text-rose-400 px-1">5 Bài Duyệt Layout (PCB Bug Hunt)</div> <div id="pcb-bughunt-strip" class="flex flex-nowrap overflow-x-auto snap-x no-scrollbar gap-2 pb-1 lg:flex-col lg:overflow-visible lg:pb-0"> ${PCB_BUG_HUNTS.map((b, i) => {
          const solved = !!appState.solvedPcbBugs?.[b.id];
          const act = i === activePcbBugIdx;
          return `
            <button type="button" data-pbug-idx="${i}" class="pbug-case-btn min-w-[205px] shrink-0 snap-start lg:min-w-0 lg:w-full min-h-[48px] text-left p-2.5 sm:p-3 rounded-xl border transition flex items-start gap-2.5 ${
              act ? 'bg-cad-elevated border-rose-500/70 ring-1 ring-rose-500/30 shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
            }"> <span class="w-6 h-6 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                solved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/15 text-rose-300 border border-rose-500/35'
              }">${solved ? 'OK' : i + 1}</span> <div class="min-w-0"> <div class="text-xs font-bold text-white leading-snug line-clamp-2 lg:line-clamp-none">${escapeHtml(b.title)}</div> <div class="text-[10px] font-mono text-slate-400 mt-0.5">${b.level}</div> </div> </button> `;
        }).join('')}
      </div> </div> <div class="lg:col-span-8 rounded-xl border border-cad-border bg-cad-panel p-3.5 sm:p-5 space-y-3 sm:space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3"> <div> <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/35">${bug.level} • SENIOR PCB REVIEW</span> <h3 class="text-base sm:text-lg font-bold text-white mt-1">${escapeHtml(bug.title)}</h3> </div> ${isSolved ? '<span class="text-xs font-mono font-bold text-emerald-400 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40"> Đã bắt đúng lỗi (+45 XP)</span>' : ''}
        </div> <p class="text-xs sm:text-sm text-amber-100 bg-amber-500/10 border border-cad-border rounded-xl p-3">${escapeHtml(bug.prompt)}</p> <div class="rounded-xl border border-cad-border bg-[#090d14] overflow-hidden"> <canvas id="pcb-bug-canvas" class="block w-full h-[270px] sm:h-[360px] cursor-crosshair"></canvas> </div> ${isSolved ? `
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"> <div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35"> <div class="font-mono font-bold text-rose-400 mb-1">1. LỖI LAYOUT PHÁT HIỆN</div> <p class="text-slate-200 leading-relaxed">${escapeHtml(bug.cause)}</p> </div> <div class="p-3.5 rounded-xl bg-amber-500/10 border border-cad-border"> <div class="font-mono font-bold text-amber-400 mb-1">2. HẬU QUẢ THỰC TẾ</div> <p class="text-slate-200 leading-relaxed">${escapeHtml(bug.impact)}</p> </div> <div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35"> <div class="font-mono font-bold text-emerald-400 mb-1">3. CÁCH SỬA CHUẨN</div> <p class="text-slate-200 leading-relaxed">${escapeHtml(bug.fix)}</p> </div> </div> ` : '<div class="text-xs text-slate-400 font-mono">Mẹo: Quan sát kỹ khoảng cách tụ, độ rộng dây, mặt phẳng L2 GND và vị trí Via rồi nhấp thẳng vào điểm gây lỗi trên bo mạch.</div>'}
      </div> </div> `;
}


// ==================== PCB REVIEW BUG HUNT CANVAS ====================
export function bindPcbBugHuntEvents(getActiveBugIdx, setActiveBugIdx, renderLabView) {
  const sec = document.getElementById('view-lab');
  if (!sec) return;
  sec.querySelectorAll('.pbug-case-btn').forEach(btn => {
    btn.addEventListener('click', () => { setActiveBugIdx(Number(btn.dataset.pbugIdx)); renderLabView(); });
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

    const bug = PCB_BUG_HUNTS[getActiveBugIdx()];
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

export function drawPcbBugCanvas(activePcbBugIdx) {
  const canvas = document.getElementById('pcb-bug-canvas');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width < 10) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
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

  const bug = PCB_BUG_HUNTS[activePcbBugIdx] || PCB_BUG_HUNTS[0];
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

