// Submodule: v16.0 Real-World JLCPCB Fab Studio (Estimator + DFM + Gerber/BOM/CPL) & 12-Point Pre-Fab Sign-off
import { PREFAB_CHECKLIST } from '../../data/roadmap.js';
import {
  JLCPCB_BASIC_PARTS,
  GERBER_LAYER_MAP,
  estimateFabOrder,
  buildSampleBomCsv,
  buildSampleCplCsv
} from '../../data/debug_simulator.js';
import { appState, saveState, showToast, escapeHtml } from '../../store.js';

const fabConfig = {
  layers: 2,
  widthMm: 60,
  heightMm: 45,
  qty: 5,
  finish: 'hasl_lf',
  thicknessMm: 1.6,
  maskColor: 'Xanh lá (Chuẩn)',
  smtAssembly: true,
  uniqueExtendedParts: 0
};

function downloadTextFile(filename, content, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}

// ==================== V16.0: JLCPCB REAL-BOARD FAB STUDIO + PRE-FAB CHECKLIST ====================
export function renderPrefabChecklistHtml() {
  const doneCnt = PREFAB_CHECKLIST.filter(p => appState.prefabChecks?.[p.id]).length;
  const pct = Math.round((doneCnt / PREFAB_CHECKLIST.length) * 100);
  const groups = [...new Set(PREFAB_CHECKLIST.map(p => p.group))];
  const est = estimateFabOrder(fabConfig);

  return `
    <div class="space-y-4">
      <!-- v16.0: Real-Board JLCPCB / PCBWay Fab Studio -->
      <div id="jlcpcb-fab-studio" class="rounded-xl border border-sky-500/40 bg-cad-panel p-4 sm:p-5 space-y-4 text-xs">
        <div class="flex flex-wrap items-start justify-between gap-3 border-b border-cad-border pb-3.5">
          <div>
            <span class="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-sky-400">
              <i data-lucide="circuit-board" class="w-3.5 h-3.5"></i> Xưởng Thực hành Đặt Bo Thật (JLCPCB / PCBWay • v16.0)
            </span>
            <h3 class="text-base sm:text-lg font-bold text-white mt-0.5">Ước tính Chi phí Đặt Mạch, Luật DFM &amp; Xuất Bộ File Gerber / BOM / CPL</h3>
            <p class="text-slate-400 mt-0.5">Thực hành chọn cấu hình đặt bo như kỹ sư thật để tránh phí ẩn ($3/mã Extended Part, vượt khung 100×100 mm).</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="btn-fab-dl-bom" class="min-h-[36px] px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold transition inline-flex items-center gap-1.5">
              <i data-lucide="download" class="w-3.5 h-3.5"></i><span>Tải BOM Mẫu (.csv)</span>
            </button>
            <button type="button" id="btn-fab-dl-cpl" class="min-h-[36px] px-3 py-1.5 rounded-xl border border-sky-500/50 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 font-bold transition inline-flex items-center gap-1.5">
              <i data-lucide="file-code-2" class="w-3.5 h-3.5"></i><span>Tải CPL Mẫu (.csv)</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <!-- Interactive Order Configurator -->
          <div class="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <label class="p-2.5 rounded-xl bg-cad-bg border border-cad-border space-y-1">
              <span class="block text-[10px] font-mono text-slate-400 uppercase">Số lớp (Layers)</span>
              <select id="fab-layers" class="w-full min-h-[36px] rounded-lg bg-cad-panel border border-cad-border px-2 text-white font-mono">
                <option value="2" ${fabConfig.layers === 2 ? 'selected' : ''}>2 Lớp (FR-4)</option>
                <option value="4" ${fabConfig.layers === 4 ? 'selected' : ''}>4 Lớp (SIG-GND-PWR-SIG)</option>
              </select>
            </label>
            <label class="p-2.5 rounded-xl bg-cad-bg border border-cad-border space-y-1">
              <span class="block text-[10px] font-mono text-slate-400 uppercase">Rộng (mm)</span>
              <input id="fab-w" type="number" min="15" max="300" value="${fabConfig.widthMm}" class="w-full min-h-[36px] rounded-lg bg-cad-panel border border-cad-border px-2 text-white font-mono tabular-nums" />
            </label>
            <label class="p-2.5 rounded-xl bg-cad-bg border border-cad-border space-y-1">
              <span class="block text-[10px] font-mono text-slate-400 uppercase">Cao (mm)</span>
              <input id="fab-h" type="number" min="15" max="300" value="${fabConfig.heightMm}" class="w-full min-h-[36px] rounded-lg bg-cad-panel border border-cad-border px-2 text-white font-mono tabular-nums" />
            </label>
            <label class="p-2.5 rounded-xl bg-cad-bg border border-cad-border space-y-1">
              <span class="block text-[10px] font-mono text-slate-400 uppercase">Số lượng bo</span>
              <select id="fab-qty" class="w-full min-h-[36px] rounded-lg bg-cad-panel border border-cad-border px-2 text-white font-mono">
                ${[5, 10, 20, 50].map(q => `<option value="${q}" ${fabConfig.qty === q ? 'selected' : ''}>${q} bo</option>`).join('')}
              </select>
            </label>
            <label class="p-2.5 rounded-xl bg-cad-bg border border-cad-border space-y-1">
              <span class="block text-[10px] font-mono text-slate-400 uppercase">Phủ bề mặt</span>
              <select id="fab-finish" class="w-full min-h-[36px] rounded-lg bg-cad-panel border border-cad-border px-2 text-white font-mono">
                <option value="hasl_lf" ${fabConfig.finish === 'hasl_lf' ? 'selected' : ''}>Lead-Free HASL</option>
                <option value="enig" ${fabConfig.finish === 'enig' ? 'selected' : ''}>ENIG (Mạ vàng)</option>
              </select>
            </label>
            <label class="p-2.5 rounded-xl bg-cad-bg border border-cad-border space-y-1">
              <span class="block text-[10px] font-mono text-slate-400 uppercase">Mã Extended Part</span>
              <input id="fab-ext-parts" type="number" min="0" max="20" value="${fabConfig.uniqueExtendedParts}" class="w-full min-h-[36px] rounded-lg bg-cad-panel border border-cad-border px-2 text-white font-mono tabular-nums" />
            </label>
            <label class="col-span-2 sm:col-span-3 flex items-center justify-between gap-2 p-2.5 rounded-xl bg-cad-bg border border-cad-border cursor-pointer">
              <div>
                <span class="font-bold text-white">Hàn linh kiện tự động PCBA (SMT Assembly)</span>
                <span class="block text-[11px] text-slate-400">Xưởng tự hàn SMD theo file BOM + CPL (tính kèm phí Setup $8 + Stencil $1.5 + $3/Extended Part)</span>
              </div>
              <input id="fab-smt" type="checkbox" ${fabConfig.smtAssembly ? 'checked' : ''} class="w-5 h-5 accent-sky-400 shrink-0" />
            </label>
          </div>

          <!-- Live Cost & DFM Summary -->
          <div class="lg:col-span-5 rounded-xl bg-cad-bg border border-cad-border p-3.5 space-y-3">
            <div class="flex items-center justify-between border-b border-cad-border pb-2.5">
              <div>
                <div class="text-[10px] font-mono uppercase text-slate-400">Tổng dự kiến (chưa gồm ship)</div>
                <div id="fab-cost-usd" class="text-xl font-black text-emerald-400 font-mono tabular-nums">\$${est.totalUsd.toFixed(2)}</div>
                <div id="fab-cost-vnd" class="text-[11px] font-mono text-slate-400 tabular-nums">≈ ${est.totalVnd.toLocaleString('vi-VN')} đ</div>
              </div>
              <div class="text-right">
                <div class="text-[10px] font-mono uppercase text-slate-400">Thời gian xưởng</div>
                <div id="fab-leadtime" class="text-sm font-bold text-amber-300 font-mono">${escapeHtml(est.leadDays)}</div>
                <div class="text-[10px] font-mono text-slate-400">PCB: \$${est.pcbUsd} • SMT: \$${est.smtUsd}</div>
              </div>
            </div>
            <div class="space-y-1.5">
              <div class="text-[10px] font-mono uppercase text-sky-400 font-bold">Kiểm tra DFM &amp; Tối ưu chi phí</div>
              ${est.warnings.map(w => `
                <div class="p-2 rounded-lg border text-[11px] leading-relaxed ${est.warnings.length === 1 && w.includes('tối ưu') ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-amber-500/10 border-amber-500/40 text-amber-200'}">
                  ${escapeHtml(w)}
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Gerber Layers + JLCPCB Basic Parts Reference -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
          <div class="p-3 rounded-xl bg-cad-bg border border-cad-border space-y-2">
            <div class="font-mono font-bold text-[11px] text-amber-300 uppercase">7 Tệp Gerber + Drill bắt buộc trong file .ZIP gửi xưởng</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
              ${GERBER_LAYER_MAP.map(g => `
                <div class="flex items-center gap-2 p-1.5 rounded-lg bg-cad-panel border border-cad-border">
                  <span class="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 font-mono font-bold shrink-0">${g.ext}</span>
                  <span class="text-slate-300 truncate">${escapeHtml(g.role)}</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="p-3 rounded-xl bg-cad-bg border border-cad-border space-y-2">
            <div class="font-mono font-bold text-[11px] text-emerald-300 uppercase">6 Mã Linh kiện JLCPCB Basic Parts ($0 phí gá cuộn)</div>
            <div class="space-y-1 text-[11px]">
              ${JLCPCB_BASIC_PARTS.map(p => `
                <div class="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-cad-panel border border-cad-border">
                  <span class="text-slate-200 truncate"><strong class="font-mono text-amber-300">${p.des}</strong> · ${escapeHtml(p.val)}</span>
                  <span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono font-bold shrink-0">${p.lcsc}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- Existing 12-Point Pre-Fab Sign-off Checklist -->
      <div id="prefab-checklist-panel" class="rounded-xl border border-cad-border bg-cad-panel p-5 space-y-5 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-3 border-b border-cad-border pb-4">
          <div>
            <span class="text-[10px] font-mono uppercase tracking-wider text-emerald-400">Hồ sơ Nghiệm thu Trước khi Đặt xưởng (JLCPCB / PCBWay)</span>
            <h3 class="text-base sm:text-lg font-bold text-white mt-0.5">12 Tiêu chí Vàng Pre-Fab Sign-off (${doneCnt}/${PREFAB_CHECKLIST.length} — ${pct}%)</h3>
            <p class="text-slate-400 mt-0.5">Dùng bảng này kiểm tra chính bo mạch thật của bạn trước khi nén file Gerber gửi nhà máy!</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="btn-export-prefab-md" class="min-h-[36px] px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition">
              Tải Báo cáo Review (.md)
            </button>
            <button type="button" id="btn-reset-prefab" class="min-h-[36px] px-3 py-2 rounded-xl border border-cad-border bg-cad-bg text-slate-300 hover:text-rose-300 font-semibold transition">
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
                    ok ? 'bg-emerald-500/10 border-cad-border text-emerald-200' : 'bg-cad-panel border-cad-border text-slate-300 hover:border-slate-500'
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
    </div>
  `;
}

export function bindPrefabEvents(renderLabView) {
  const sec = document.getElementById('view-lab');
  if (!sec) return;

  const syncFab = () => {
    fabConfig.layers = Number(sec.querySelector('#fab-layers')?.value || 2);
    fabConfig.widthMm = Number(sec.querySelector('#fab-w')?.value || 60);
    fabConfig.heightMm = Number(sec.querySelector('#fab-h')?.value || 45);
    fabConfig.qty = Number(sec.querySelector('#fab-qty')?.value || 5);
    fabConfig.finish = sec.querySelector('#fab-finish')?.value || 'hasl_lf';
    fabConfig.uniqueExtendedParts = Number(sec.querySelector('#fab-ext-parts')?.value || 0);
    fabConfig.smtAssembly = !!sec.querySelector('#fab-smt')?.checked;
    renderLabView();
  };

  ['#fab-layers', '#fab-w', '#fab-h', '#fab-qty', '#fab-finish', '#fab-ext-parts', '#fab-smt'].forEach(sel => {
    sec.querySelector(sel)?.addEventListener('change', syncFab);
  });

  sec.querySelector('#btn-fab-dl-bom')?.addEventListener('click', () => {
    downloadTextFile('BOM_JLCPCB_Sample.csv', buildSampleBomCsv());
    showToast('Đã tải file BOM_JLCPCB_Sample.csv (kèm mã LCSC Basic Parts)!', 'success');
  });

  sec.querySelector('#btn-fab-dl-cpl')?.addEventListener('click', () => {
    downloadTextFile('CPL_PickAndPlace_Sample.csv', buildSampleCplCsv());
    showToast('Đã tải file tọa độ gắp linh kiện CPL_PickAndPlace_Sample.csv!', 'success');
  });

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
    downloadTextFile('pcb-prefab-review-checklist.md', lines.join('\n'), 'text/markdown;charset=utf-8');
    showToast('Đã tải file Báo cáo Review (pcb-prefab-review-checklist.md)!', 'success');
  });
}
