// Submodule: 12-Point Real-World Pre-Fab Sign-off Checklist
import { PREFAB_CHECKLIST } from '../../data/roadmap.js';
import { appState, saveState, showToast, escapeHtml } from '../../store.js';

// ==================== V5: REAL-WORLD PRE-FAB SIGN-OFF CHECKLIST ====================
export function renderPrefabChecklistHtml() {
  const doneCnt = PREFAB_CHECKLIST.filter(p => appState.prefabChecks?.[p.id]).length;
  const pct = Math.round((doneCnt / PREFAB_CHECKLIST.length) * 100);
  const groups = [...new Set(PREFAB_CHECKLIST.map(p => p.group))];

  return `
    <div id="prefab-checklist-panel" class="rounded-xl border border-cad-border bg-cad-panel p-5 space-y-5 text-xs"> <div class="flex flex-wrap items-center justify-between gap-3 border-b border-cad-border pb-4"> <div> <span class="text-[10px] font-mono uppercase tracking-wider text-emerald-400">Hồ sơ Nghiệm thu Trước khi Đặt xưởng (JLCPCB / PCBWay)</span> <h3 class="text-base sm:text-lg font-bold text-white mt-0.5">12 Tiêu chí Vàng Pre-Fab Sign-off (${doneCnt}/${PREFAB_CHECKLIST.length} — ${pct}%)</h3> <p class="text-slate-400 mt-0.5">Dùng bảng này kiểm tra chính bo mạch thật của bạn trước khi nén file Gerber gửi nhà máy!</p> </div> <div class="flex flex-wrap items-center gap-2"> <button type="button" id="btn-export-prefab-md" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition"> Tải Báo cáo Review (.md)
          </button> <button type="button" id="btn-reset-prefab" class="px-3 py-2 rounded-xl border border-cad-border bg-cad-bg text-slate-300 hover:text-rose-300 font-semibold transition"> Bỏ tích tất cả
          </button> </div> </div> <div class="w-full h-2 rounded-full bg-cad-bg overflow-hidden"> <div class="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all" style="width:${pct}%"></div> </div> <div class="grid grid-cols-1 md:grid-cols-2 gap-4"> ${groups.map(grp => `
          <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-2.5"> <div class="font-mono font-bold text-amber-400 uppercase text-[11px]">${escapeHtml(grp)}</div> ${PREFAB_CHECKLIST.filter(p => p.group === grp).map(item => {
              const ok = !!appState.prefabChecks?.[item.id];
              return `
                <label class="flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                  ok ? 'bg-emerald-500/10 border-cad-border text-emerald-200' : 'bg-cad-panel border-cad-border text-slate-300 hover:border-slate-500'
                }"> <input type="checkbox" class="prefab-cb mt-0.5 accent-emerald-500 w-4 h-4 shrink-0" data-pf-id="${item.id}" ${ok ? 'checked' : ''} /> <span class="leading-relaxed">${escapeHtml(item.text)}</span> </label> `;
            }).join('')}
          </div> `).join('')}
      </div> </div> `;
}

export function bindPrefabEvents(renderLabView) {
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
