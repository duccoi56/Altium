// View 5: Hardware Engineering Workbench (IPC-2221, Via, Thermal LDO/MOSFET, Op-Amp, Buck, Microstrip 50/90Ω, Crystal & 4L Stackup)

import { STACKUP_PRESETS, FAB_TIERS } from '../data/theory.js';
import {
  computeIpc2221,
  computeViaCurrent,
  computeThermal,
  computeOpAmp,
  computeBuckConverter,
  computeMicrostripImpedance,
  computeCrystalLoadCaps,
  formatOhm
} from '../engine/calculators.js';
import { computeBatteryRuntime, computePowerBudget, DESIGN_CHALLENGES, evaluateDesignChallenge } from '../engine/sandbox_sim.js';
import { appState, saveState, showToast, escapeHtml } from '../store.js';

let activeCalcTab = 'ipc'; // 'ipc' | 'thermal' | 'analog' | 'impedance' | 'power_sys' | 'design_labs' | 'stackup'
let activeStackPreset = '7628';
let activeStackLayerId = 'l1';
let activeFabTier = 'standard';
let thermalMode = 'ldo';
let opAmpTopo = 'noninv';
let activeDesignId = 'dc-adc-div';
let designDraftInputs = {};
let designResults = {};
let showWorkedExample = {};
let powerBudgetLoads = [
  { id: 'pb-mcu', name: 'STM32 / ESP32 (Wi-Fi)', railV: 3.3, avgMa: 80, peakMa: 400, enabled: true },
  { id: 'pb-sens', name: 'Cảm biến I2C/SPI (BME280/IMU)', railV: 3.3, avgMa: 15, peakMa: 30, enabled: true },
  { id: 'pb-lcd', name: 'Màn hình OLED / LCD', railV: 3.3, avgMa: 45, peakMa: 90, enabled: true },
  { id: 'pb-led', name: 'LED trạng thái & Nút nhấn', railV: 3.3, avgMa: 12, peakMa: 20, enabled: true },
  { id: 'pb-fan', name: 'Quạt / Relay / Servo 5V', railV: 5.0, avgMa: 200, peakMa: 500, enabled: false }
];

export function initCalcView() {
  renderCalcView();
}

export function handleCalcSubAction(sub) {
  if (!sub) return;
  if (sub.startsWith('tab:')) {
    activeCalcTab = sub.slice(4);
    renderCalcView();
  } else if (sub.startsWith('design:')) {
    activeCalcTab = 'design_labs';
    const targetId = sub.slice(7);
    if (DESIGN_CHALLENGES.some(c => c.id === targetId)) activeDesignId = targetId;
    renderCalcView();
  }
}


function preserveActiveInput(renderFn) {
  const active = document.activeElement;
  const activeId = active && active.id ? active.id : null;
  const selStart = active && typeof active.selectionStart === 'number' ? active.selectionStart : null;
  const selEnd = active && typeof active.selectionEnd === 'number' ? active.selectionEnd : null;
  renderFn();
  if (activeId) {
    const next = document.getElementById(activeId);
    if (next && typeof next.focus === 'function') {
      next.focus({ preventScroll: true });
      if (selStart !== null && typeof next.setSelectionRange === 'function') {
        try { next.setSelectionRange(selStart, selEnd); } catch {}
      }
    }
  }
}

export function renderCalcView() {
  const sec = document.getElementById('view-calculators');
  if (!sec) return;
  const solvedDesignCnt = DESIGN_CHALLENGES.filter(c => appState.solvedDesignChallenges?.[c.id]).length;

  sec.innerHTML = `
    <div class="rounded-xl border border-cad-border bg-cad-panel p-3 sm:p-5 space-y-2.5 sm:space-y-3"> <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-1.5"> <div class="space-y-0.5 sm:space-y-1"> <span class="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/35"> <i data-lucide="calculator" class="w-3.5 h-3.5"></i> Engineering Workbench • 10 Công cụ + ${DESIGN_CHALLENGES.length} Thử thách Thiết kế Tự chấm
          </span> <h2 class="text-base sm:text-xl font-bold text-white">Công cụ Tính toán &amp; Thiết kế Mạch</h2> </div> </div> <div id="calc-tab-strip" class="flex flex-nowrap overflow-x-auto snap-x no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 sm:pb-0"> ${[
          ['ipc', 'IPC-2221 & Via'],
          ['thermal', 'Nhiệt LDO/MOS'],
          ['analog', 'Op-Amp & Buck'],
          ['impedance', '50/90Ω & XTAL'],
          ['power_sys', 'Pin & Hệ thống'],
          ['design_labs', `Thử thách (${solvedDesignCnt}/${DESIGN_CHALLENGES.length})`],
          ['stackup', 'Stackup 4L']
        ].map(([id, lbl]) => `
          <button type="button" data-calc-tab="${id}" class="calc-tab-btn shrink-0 snap-start min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
            activeCalcTab === id ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
          }">${lbl}</button> `).join('')}
      </div> </div> <div id="calc-body" class="space-y-5"></div> `;

  sec.querySelectorAll('.calc-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCalcTab = btn.dataset.calcTab;
      renderCalcView();
    });
  });

  renderCalcBody();
  if (window.lucide) lucide.createIcons();
}

function renderCalcBody() {
  const body = document.getElementById('calc-body');
  if (!body) return;

  if (activeCalcTab === 'ipc') {
    body.innerHTML = `
      <div id="calc-sticky-result" class="lg:hidden sticky top-[57px] z-30 -mx-1 px-3 py-2 rounded-xl bg-cad-panel/95 backdrop-blur border border-amber-500/40 shadow-lg grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
        <div><div class="text-[9px] uppercase text-slate-400">Rộng dây</div><div id="sticky-ipc-width" class="text-xs font-bold text-amber-400">—</div></div>
        <div class="border-x border-cad-border"><div class="text-[9px] uppercase text-slate-400">Sụt áp</div><div id="sticky-ipc-vdrop" class="text-xs font-bold text-sky-400">—</div></div>
        <div><div class="text-[9px] uppercase text-slate-400">Tổn hao</div><div id="sticky-ipc-power" class="text-xs font-bold text-rose-400">—</div></div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5"> <!-- IPC-2221 Trace Width --> <div class="lg:col-span-7 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div> <div class="text-xs font-mono uppercase text-amber-400">IPC-2221A • Bù điện trở suất nhiệt ρ(T)</div> <h3 class="text-base font-bold text-white">Tính Độ rộng Đường mạch Đồng, Sụt áp &amp; Tổn hao I²R</h3> </div> <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"> <div class="space-y-1.5"> <div class="flex justify-between"><label for="calc-current" class="text-slate-300">Dòng điện I (A)</label><input id="calc-current-num" type="number" step="0.1" min="0.1" max="30" value="2.0" class="w-20 px-2 py-0.5 rounded bg-cad-bg border border-cad-border font-mono text-amber-400 text-right" /></div> <input id="calc-current" type="range" min="0.1" max="30" step="0.1" value="2.0" class="w-full accent-amber-500" /> </div> <div class="space-y-1.5"> <div class="flex justify-between"><label for="calc-temp" class="text-slate-300">Độ tăng nhiệt ΔT (°C)</label><input id="calc-temp-num" type="number" step="1" min="1" max="60" value="10" class="w-20 px-2 py-0.5 rounded bg-cad-bg border border-cad-border font-mono text-sky-400 text-right" /></div> <input id="calc-temp" type="range" min="1" max="60" step="1" value="10" class="w-full accent-sky-500" /> </div> <div> <label for="calc-oz" class="text-slate-400 block mb-1">Độ dày đồng (oz)</label> <select id="calc-oz" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white"> <option value="0.5">0.5 oz (17.5 µm — Lớp trong)</option> <option value="1" selected>1 oz (35 µm — Tiêu chuẩn)</option> <option value="2">2 oz (70 µm — Công suất)</option> <option value="3">3 oz (105 µm — Tải nặng)</option> </select> </div> <div> <label for="calc-layer" class="text-slate-400 block mb-1">Vị trí lớp đồng</label> <select id="calc-layer" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white"> <option value="external" selected>Lớp ngoài (Top / Bottom)</option> <option value="internal">Lớp trong (Internal Layer)</option> </select> </div> <div> <label for="calc-length" class="text-slate-400 block mb-1">Chiều dài dây (mm)</label> <input id="calc-length" type="number" min="1" max="1000" value="50" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /> </div> <div> <label for="calc-tamb" class="text-slate-400 block mb-1">Nhiệt độ môi trường T<sub>amb</sub> (°C)</label> <input id="calc-tamb" type="number" min="-20" max="85" value="25" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /> </div> </div> <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5"> <div class="p-3 rounded-xl bg-cad-bg border border-cad-border"><div class="text-[10px] text-slate-400">Độ rộng (mm)</div><div id="res-width-mm" class="text-lg font-mono font-bold text-amber-400">—</div><div id="res-width-mil" class="text-[11px] font-mono text-slate-400">—</div></div> <div class="p-3 rounded-xl bg-cad-bg border border-cad-border"><div id="res-vdrop-label" class="text-[10px] text-slate-400">Sụt áp / 50mm</div><div id="res-vdrop" class="text-lg font-mono font-bold text-sky-400">—</div><div id="res-ohm" class="text-[11px] font-mono text-slate-400">—</div></div> <div class="p-3 rounded-xl bg-cad-bg border border-cad-border"><div class="text-[10px] text-slate-400">Tổn hao I²R</div><div id="res-power" class="text-lg font-mono font-bold text-rose-400">—</div><div id="res-top" class="text-[11px] font-mono text-slate-400">—</div></div> <div class="p-3 rounded-xl bg-cad-bg border border-cad-border"><div class="text-[10px] text-slate-400">Tiết diện</div><div id="res-area" class="text-lg font-mono font-bold text-emerald-400">—</div><div class="text-[11px] font-mono text-slate-400">mil²</div></div> </div> <p class="text-[11px] text-slate-400 leading-relaxed"> <strong>Lưu ý kỹ thuật:</strong> Điện trở đồng được bù theo nhiệt độ vận hành T = T<sub>amb</sub> + ΔT. Với mạch 4+ lớp có mặt phẳng GND liền kề (tản nhiệt tốt hơn), chuẩn IPC-2152 thường cho phép thu hẹp hơn IPC-2221 khoảng 15–30% — dùng IPC-2221 luôn đảm bảo biên an toàn cao.
          </p> </div> <!-- Via Current Capacity --> <div class="lg:col-span-5 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div> <div class="text-xs font-mono uppercase text-sky-400">Lỗ xuyên lớp (Plated Through-Hole Via)</div> <h3 class="text-base font-bold text-white">Tính Dòng chịu tải &amp; Điện trở 1 Lỗ Via</h3> </div> <div class="grid grid-cols-3 gap-2.5 text-xs"> <div><label for="via-drill" class="text-slate-400 block mb-1">Lỗ khoan (mm)</label><input id="via-drill" type="number" step="0.05" min="0.15" max="1.2" value="0.30" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="via-plate" class="text-slate-400 block mb-1">Mạ đồng (µm)</label><input id="via-plate" type="number" step="5" min="15" max="50" value="25" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="via-dt" class="text-slate-400 block mb-1">ΔT (°C)</label><input id="via-dt" type="number" step="5" min="5" max="40" value="10" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> </div> <div id="via-res-box" class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-2 text-xs font-mono"></div> <div class="p-3 rounded-xl bg-amber-500/10 border border-cad-border text-xs text-amber-100 leading-relaxed"> <strong class="text-amber-300">Mẹo thực chiến:</strong> Công thức lý thuyết IPC-2221 cho 1 lỗ Via 0.3/0.6 mm (mạ 25µm) ~1.9A ở ΔT=10°C, nhưng thực tế xưởng nên derate còn <strong>~1.0–1.2A/via</strong> (do sai số mạ thành lỗ). Với dòng 3A–5A, luôn đặt <strong>mảng 3–5 lỗ Via song song</strong>!
          </div> </div> </div> `;
    const runIpc = (src) => {
      const iS = document.getElementById('calc-current'), iN = document.getElementById('calc-current-num');
      const dS = document.getElementById('calc-temp'), dN = document.getElementById('calc-temp-num');
      if (src === 'calc-current-num') iS.value = Math.min(30, Math.max(0.1, Number(iN.value) || 0.1));
      else if (src === 'calc-current') iN.value = Number(iS.value).toFixed(1);
      if (src === 'calc-temp-num') dS.value = Math.min(60, Math.max(1, Number(dN.value) || 10));
      else if (src === 'calc-temp') dN.value = String(dS.value);

      const res = computeIpc2221({
        I: iN.value, dT: dN.value,
        oz: document.getElementById('calc-oz').value,
        layer: document.getElementById('calc-layer').value,
        lengthMm: document.getElementById('calc-length').value,
        tAmb: document.getElementById('calc-tamb').value
      });
      document.getElementById('res-width-mm').textContent = `${res.widthMm.toFixed(2)} mm`;
      document.getElementById('res-width-mil').textContent = `${res.widthMil.toFixed(1)} mil`;
      document.getElementById('res-vdrop-label').textContent = `Sụt áp / ${Math.round(res.lengthMm)}mm`;
      document.getElementById('res-vdrop').textContent = `${res.vDrop.toFixed(3)} V`;
      document.getElementById('res-ohm').textContent = `R ≈ ${res.resistanceOhm < 1 ? (res.resistanceOhm * 1000).toFixed(1) + ' mΩ' : res.resistanceOhm.toFixed(2) + ' Ω'}`;
      document.getElementById('res-power').textContent = res.powerLossW < 1 ? `${(res.powerLossW * 1000).toFixed(0)} mW` : `${res.powerLossW.toFixed(2)} W`;
      document.getElementById('res-top').textContent = `T_op = ${Math.round(res.tOp)}°C`;
      document.getElementById('res-area').textContent = `${res.areaMil2.toFixed(1)}`;
      const sw = document.getElementById('sticky-ipc-width');
      const sv = document.getElementById('sticky-ipc-vdrop');
      const sp = document.getElementById('sticky-ipc-power');
      if (sw) sw.textContent = `${res.widthMm.toFixed(2)}mm (${res.widthMil.toFixed(0)}mil)`;
      if (sv) sv.textContent = `${res.vDrop.toFixed(3)} V`;
      if (sp) sp.textContent = res.powerLossW < 1 ? `${(res.powerLossW * 1000).toFixed(0)} mW` : `${res.powerLossW.toFixed(2)} W`;
    };
    const runVia = () => {
      const r = computeViaCurrent({
        drillMm: document.getElementById('via-drill').value,
        platingUm: document.getElementById('via-plate').value,
        dT: document.getElementById('via-dt').value
      });
      const el = document.getElementById('via-res-box');
      if (el) el.innerHTML = `
        <div class="flex justify-between"><span class="text-slate-400">Dòng tối đa / 1 Via:</span><strong class="text-emerald-400 text-base">${r.maxAmp.toFixed(2)} A</strong></div> <div class="flex justify-between"><span class="text-slate-400">Điện trở ống đồng (1.6mm):</span><strong class="text-sky-300">${(r.resistanceOhm * 1000).toFixed(2)} mΩ</strong></div> <div class="flex justify-between"><span class="text-slate-400">Tiết diện mạ đồng:</span><span class="text-slate-200">${r.areaMil2.toFixed(1)} mil²</span></div> `;
    };
    ['calc-current', 'calc-current-num', 'calc-temp', 'calc-temp-num', 'calc-oz', 'calc-layer', 'calc-length', 'calc-tamb'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', () => runIpc(id));
      document.getElementById(id)?.addEventListener('change', () => runIpc(id));
    });
    ['via-drill', 'via-plate', 'via-dt'].forEach(id => document.getElementById(id)?.addEventListener('input', runVia));
    runIpc(); runVia();
  } else if (activeCalcTab === 'thermal') {
    body.innerHTML = `
      <div id="calc-sticky-result" class="lg:hidden sticky top-[57px] z-30 -mx-1 px-3 py-2 rounded-xl bg-cad-panel/95 backdrop-blur border border-rose-500/40 shadow-lg grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
        <div><div class="text-[9px] uppercase text-slate-400">Nhiệt T_J</div><div id="sticky-th-tj" class="text-xs font-bold text-emerald-400">—</div></div>
        <div class="border-x border-cad-border"><div class="text-[9px] uppercase text-slate-400">Công suất</div><div id="sticky-th-ploss" class="text-xs font-bold text-white">—</div></div>
        <div><div class="text-[9px] uppercase text-slate-400">Trạng thái</div><div id="sticky-th-status" class="text-xs font-bold text-amber-300">—</div></div>
      </div>
      <div class="rounded-xl border border-cad-border bg-cad-panel p-4 sm:p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-3"> <div> <div class="text-xs font-mono uppercase text-rose-400">Quản lý Nhiệt Bán dẫn • T<sub>J</sub> = T<sub>A</sub> + P<sub>loss</sub> × θ<sub>JA</sub></div> <h3 class="text-base font-bold text-white">Tính Nhiệt độ Tiếp giáp LDO &amp; MOSFET (Tránh cháy IC)</h3> </div> <div class="flex gap-1.5"> <button type="button" data-th-mode="ldo" class="th-mode-btn px-3 py-1.5 rounded-lg text-xs font-bold border ${thermalMode === 'ldo' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-bg text-slate-300 border-cad-border'}">Ổn áp LDO</button> <button type="button" data-th-mode="mosfet" class="th-mode-btn px-3 py-1.5 rounded-lg text-xs font-bold border ${thermalMode === 'mosfet' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-bg text-slate-300 border-cad-border'}">MOSFET đóng cắt</button> </div> </div> <div class="grid grid-cols-1 lg:grid-cols-12 gap-5"> <div class="lg:col-span-6 grid grid-cols-2 gap-3 text-xs"> ${thermalMode === 'ldo' ? `
              <div><label for="th-vin" class="text-slate-400 block mb-1">V_in (V)</label><input id="th-vin" type="number" step="0.5" value="12" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="th-vout" class="text-slate-400 block mb-1">V_out (V)</label><input id="th-vout" type="number" step="0.1" value="3.3" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> ` : `
              <div><label for="th-rds" class="text-slate-400 block mb-1">R_DS(on) (mΩ)</label><input id="th-rds" type="number" step="5" value="50" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="th-duty" class="text-slate-400 block mb-1">Duty Cycle (%)</label><input id="th-duty" type="number" step="5" min="0" max="100" value="100" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> `}
            <div><label for="th-iload" class="text-slate-400 block mb-1">Dòng tải I (A)</label><input id="th-iload" type="number" step="0.05" value="${thermalMode === 'ldo' ? '0.20' : '3.0'}" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="th-tamb" class="text-slate-400 block mb-1">Môi trường T_A (°C)</label><input id="th-tamb" type="number" step="5" value="25" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div class="col-span-2"> <label for="th-pkg" class="text-slate-400 block mb-1">Chọn vỏ đóng gói (θ_JA tiêu chuẩn PCB 2 lớp)</label> <select id="th-pkg" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white"> <option value="220">SOT-23 (nhỏ — θ_JA ≈ 220 °C/W)</option> <option value="150">SOIC-8 (θ_JA ≈ 150 °C/W)</option> <option value="90" selected>SOT-223 (AMS1117 — θ_JA ≈ 90 °C/W)</option> <option value="55">TO-252 / DPAK + Thermal Via (θ_JA ≈ 55 °C/W)</option> <option value="38">QFN + Mảng 3×3 Thermal Via + 2oz (θ_JA ≈ 38 °C/W)</option> </select> </div> </div> <div class="lg:col-span-6 p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3" id="thermal-out"></div> </div> </div> `;
    body.querySelectorAll('.th-mode-btn').forEach(b => b.addEventListener('click', () => { thermalMode = b.dataset.thMode; renderCalcBody(); }));
    const runTh = () => {
      const r = computeThermal({
        mode: thermalMode,
        vin: document.getElementById('th-vin')?.value,
        vout: document.getElementById('th-vout')?.value,
        rdsOnMohm: document.getElementById('th-rds')?.value,
        duty: document.getElementById('th-duty')?.value,
        iLoad: document.getElementById('th-iload')?.value,
        tAmb: document.getElementById('th-tamb')?.value,
        thetaJa: document.getElementById('th-pkg')?.value
      });
      const out = document.getElementById('thermal-out');
      if (!out) return;
      const barPct = Math.min(100, Math.round((r.tJ / 160) * 100));
      const badgeCls = r.status === 'danger' ? 'bg-rose-500/20 text-rose-300 border-rose-500/50' : r.status === 'warn' ? 'bg-amber-500/20 text-amber-300 border-cad-border' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50';
      const advice = r.warning
        ? r.warning
        : r.status === 'danger'
        ? (thermalMode === 'ldo' ? 'QUÁ NHIỆT (>125°C) — CHÁY LDO! Bắt buộc chuyển sang nguồn xung Buck Converter hoặc tăng vùng đồng tản nhiệt.' : 'QUÁ NHIỆT (>125°C)! Chọn MOSFET có R_DS(on) nhỏ hơn hoặc dùng vỏ TO-252 / DFN có mảng Thermal Via.')
        : r.status === 'warn'
        ? 'Cận ngưỡng nhiệt (100–125°C) — nên phủ thêm vùng đồng + Thermal Via để tăng tuổi thọ linh kiện.'
        : 'An toàn nhiệt (T_J < 100°C, đạt biên Derating ≥ 25°C).';
      out.innerHTML = `
        <div class="flex items-center justify-between gap-2"> <span class="text-xs text-slate-400">Nhiệt độ bán dẫn dự tính (T<sub>J</sub>)</span> <span class="text-xs font-mono font-bold px-2.5 py-0.5 rounded border ${badgeCls}">${r.warning ? 'CẢNH BÁO ÁP' : r.status === 'danger' ? 'NGUY HIỂM' : r.status === 'warn' ? 'NÓNG' : 'AN TOÀN'}</span> </div> <div class="text-3xl font-mono font-bold ${r.status === 'danger' ? 'text-rose-400' : r.status === 'warn' ? 'text-amber-400' : 'text-emerald-400'}">${r.tJ.toFixed(1)} °C</div> <div class="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden"> <div class="h-full transition-all ${r.status === 'danger' ? 'bg-rose-500' : r.status === 'warn' ? 'bg-amber-400' : 'bg-emerald-400'}" style="width:${barPct}%"></div> </div> <div class="grid grid-cols-3 gap-2 text-xs font-mono pt-1"> <div class="p-2 rounded bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Công suất đốt</div><strong class="text-white">${r.pLossW.toFixed(2)} W</strong></div> <div class="p-2 rounded bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Tăng nhiệt ΔT</div><strong class="text-amber-300">+${r.deltaT.toFixed(1)}°C</strong></div> <div class="p-2 rounded bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">${thermalMode === 'ldo' ? 'Hiệu suất' : 'P_max an toàn'}</div><strong class="text-sky-300">${thermalMode === 'ldo' ? r.efficiencyPct.toFixed(0) + '%' : r.maxSafePowerW.toFixed(2) + ' W'}</strong></div> </div> <div class="text-xs leading-relaxed ${r.status === 'danger' ? 'text-rose-300 font-semibold' : 'text-slate-300'}">${advice}</div> `;
      const stj = document.getElementById('sticky-th-tj');
      const spl = document.getElementById('sticky-th-ploss');
      const sst = document.getElementById('sticky-th-status');
      if (stj) { stj.textContent = `${r.tJ.toFixed(1)}°C`; stj.className = `text-xs font-bold ${r.status === 'danger' ? 'text-rose-400' : r.status === 'warn' ? 'text-amber-400' : 'text-emerald-400'}`; }
      if (spl) spl.textContent = `${r.pLossW.toFixed(2)} W`;
      if (sst) { sst.textContent = r.status === 'danger' ? 'NGUY HIỂM' : r.status === 'warn' ? 'NÓNG' : 'AN TOÀN'; sst.className = `text-xs font-bold ${r.status === 'danger' ? 'text-rose-400' : r.status === 'warn' ? 'text-amber-300' : 'text-emerald-400'}`; }
    };
    ['th-vin', 'th-vout', 'th-rds', 'th-duty', 'th-iload', 'th-tamb', 'th-pkg'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', runTh);
      document.getElementById(id)?.addEventListener('change', runTh);
    });
    runTh();
  } else if (activeCalcTab === 'analog') {
    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5"> <!-- Op-Amp Designer --> <div class="rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div> <div class="text-xs font-mono uppercase text-purple-400">Thiết kế Mạch Khuếch đại Analog (Chuẩn E24)</div> <h3 class="text-base font-bold text-white">Tính Điện trở Hồi tiếp Op-Amp</h3> </div> <div class="flex flex-wrap gap-1.5 text-xs"> ${[['noninv', 'Không đảo (1+R2/R1)'], ['inv', 'Đảo (−R2/R1)'], ['diff', 'Vi sai (R2/R1)']].map(([id, lbl]) => `
              <button type="button" data-oa-topo="${id}" class="oa-topo-btn px-2.5 py-1 rounded-lg font-semibold border ${opAmpTopo === id ? 'bg-purple-500/20 text-purple-300 border-purple-400' : 'bg-cad-bg text-slate-300 border-cad-border'}">${lbl}</button> `).join('')}
          </div> <div class="grid grid-cols-3 gap-2.5 text-xs"> <div><label for="oa-gain" class="text-slate-400 block mb-1">Gain mục tiêu</label><input id="oa-gain" type="number" step="0.1" min="0.1" value="20" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="oa-r1" class="text-slate-400 block mb-1">R1 chọn (kΩ)</label><input id="oa-r1" type="number" step="0.5" min="0.5" value="1" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="oa-vin" class="text-slate-400 block mb-1">V_in thử (mV)</label><input id="oa-vin" type="number" step="10" value="150" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> </div> <div id="oa-out-box" class="p-4 rounded-xl bg-cad-bg border border-cad-border text-xs font-mono space-y-1.5"></div> </div> <!-- Buck Converter Preliminary Designer --> <div class="rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div> <div class="text-xs font-mono uppercase text-emerald-400">Nguồn xung Hạ áp (Synchronous Buck SMPS)</div> <h3 class="text-base font-bold text-white">Tính Cuộn cảm L, Dòng đỉnh I<sub>sat</sub> &amp; Cầu hồi tiếp FB</h3> </div> <div class="grid grid-cols-3 gap-2.5 text-xs"> <div><label for="bk-vin" class="text-slate-400 block mb-1">V_in (V)</label><input id="bk-vin" type="number" step="0.5" value="12" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bk-vout" class="text-slate-400 block mb-1">V_out (V)</label><input id="bk-vout" type="number" step="0.1" value="5.0" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bk-iout" class="text-slate-400 block mb-1">I_out (A)</label><input id="bk-iout" type="number" step="0.2" value="2.0" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bk-fsw" class="text-slate-400 block mb-1">Tần số f_sw (kHz)</label><input id="bk-fsw" type="number" step="50" value="500" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bk-rip" class="text-slate-400 block mb-1">Ripple ΔI/I</label><input id="bk-rip" type="number" step="0.05" min="0.15" max="0.5" value="0.30" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bk-vref" class="text-slate-400 block mb-1">V_ref IC (V)</label><input id="bk-vref" type="number" step="0.05" value="0.80" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bk-esr" class="text-slate-400 block mb-1">ESR tụ (mΩ)</label><input id="bk-esr" type="number" step="5" min="1" value="30" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bk-lfix" class="text-slate-400 block mb-1">L cố định (µH)</label><input id="bk-lfix" type="number" step="1" min="0" placeholder="Tự chọn" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> </div> <div id="bk-out-box" class="p-4 rounded-xl bg-cad-bg border border-emerald-500/35 text-xs font-mono space-y-1.5"></div> </div> </div> `;
    const runAnalog = () => {
      const oa = computeOpAmp({
        topo: opAmpTopo,
        targetGain: document.getElementById('oa-gain').value,
        r1K: document.getElementById('oa-r1').value,
        vInMv: document.getElementById('oa-vin').value
      });
      const oaEl = document.getElementById('oa-out-box');
      if (oaEl) oaEl.innerHTML = `
        <div class="flex justify-between"><span class="text-slate-400">R2 lý thuyết → Chuẩn E24:</span><strong class="text-amber-300">${formatOhm(oa.r2CalcOhm)} → ${formatOhm(oa.r2StdOhm)}</strong></div> <div class="flex justify-between"><span class="text-slate-400">Gain thực tế (sai số):</span><strong class="text-purple-300">${oa.actualGain.toFixed(2)}× (${oa.errPct >= 0 ? '+' : ''}${oa.errPct.toFixed(1)}%)</strong></div> <div class="flex justify-between"><span class="text-slate-400">V_out dự tính:</span><strong class="text-emerald-400">${oa.vOutV.toFixed(2)} V</strong></div>${oa.warning ? `<div class="mt-2 p-2 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-200 text-[11px] font-sans leading-snug">${escapeHtml(oa.warning)}</div>` : ''} `;

      const lFixVal = Number(document.getElementById('bk-lfix')?.value);
      const bk = computeBuckConverter({
        vin: document.getElementById('bk-vin').value,
        vout: document.getElementById('bk-vout').value,
        iOut: document.getElementById('bk-iout').value,
        fSwKhz: document.getElementById('bk-fsw').value,
        rippleRatio: document.getElementById('bk-rip').value,
        vRef: document.getElementById('bk-vref').value,
        esrMohm: document.getElementById('bk-esr')?.value,
        lFixedUh: lFixVal > 0 ? lFixVal : null
      });
      const bkEl = document.getElementById('bk-out-box');
      if (bkEl) {
        bkEl.innerHTML = bk.valid ? `
          <div class="flex justify-between"><span class="text-slate-400">Chế độ &amp; Duty Cycle (D):</span><strong class="${bk.mode === 'DCM' ? 'text-amber-300' : 'text-sky-300'}">${bk.mode} • ${(bk.duty * 100).toFixed(1)}%</strong></div> <div class="flex justify-between"><span class="text-slate-400">Cuộn cảm L tối thiểu → Chọn:</span><strong class="text-emerald-400">${bk.lMinUh.toFixed(1)} µH → ${bk.lStdUh} µH</strong></div> <div class="flex justify-between"><span class="text-slate-400">Dòng đỉnh I_peak → Chọn I_sat:</span><strong class="text-amber-300">${bk.iPeak.toFixed(2)} A → ≥ ${bk.iSatRec.toFixed(2)} A</strong></div> <div class="flex justify-between"><span class="text-slate-400">Tụ lọc ngõ ra C_out (X7R):</span><span class="text-slate-200">≥ ${bk.cOutUsedUf} µF (tối thiểu ${bk.cOutMinUf.toFixed(1)} µF)</span></div> <div class="flex justify-between"><span class="text-slate-400">Gợn áp V_ripple (Cap + ESR):</span><strong class="text-sky-300">${bk.vRippleTotalMv.toFixed(1)} mV (${bk.vRippleCapMv.toFixed(1)} + ${bk.vRippleEsrMv.toFixed(1)})</strong></div> <div class="flex justify-between"><span class="text-slate-400">Cầu FB (R_FB2 = 10 kΩ):</span><strong class="text-purple-300">R_FB1 = ${formatOhm(bk.rFb1StdOhm)} (V_out ≈ ${bk.vOutActual.toFixed(2)}V)</strong></div> ${bk.dcmWarning ? `<div class="pt-1.5 text-[11px] text-amber-300 border-t border-cad-border">${escapeHtml(bk.dcmWarning)}</div>` : ''} ` : `<div class="text-rose-400">${escapeHtml(bk.error)}</div>`;
      }
    };
    body.querySelectorAll('.oa-topo-btn').forEach(b => b.addEventListener('click', () => {
      opAmpTopo = b.dataset.oaTopo;
      body.querySelectorAll('.oa-topo-btn').forEach(btn => {
        const active = btn.dataset.oaTopo === opAmpTopo;
        btn.className = `oa-topo-btn px-2.5 py-1 rounded-lg font-semibold border ${active ? 'bg-purple-500/20 text-purple-300 border-purple-400' : 'bg-cad-bg text-slate-300 border-cad-border'}`;
      });
      runAnalog();
    }));
    ['oa-gain', 'oa-r1', 'oa-vin', 'bk-vin', 'bk-vout', 'bk-iout', 'bk-fsw', 'bk-rip', 'bk-vref', 'bk-esr', 'bk-lfix'].forEach(id => {
      document.getElementById(id)?.addEventListener('input', runAnalog);
    });
    runAnalog();
  } else if (activeCalcTab === 'impedance') {
    const preset = STACKUP_PRESETS[activeStackPreset];
    body.innerHTML = `
      <div id="calc-sticky-result" class="lg:hidden sticky top-[57px] z-30 -mx-1 px-3 py-2 rounded-xl bg-cad-panel/95 backdrop-blur border border-sky-500/40 shadow-lg grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
        <div><div class="text-[9px] uppercase text-slate-400">Dây 50Ω</div><div id="sticky-imp-w50" class="text-xs font-bold text-amber-400">—</div></div>
        <div class="border-x border-cad-border"><div class="text-[9px] uppercase text-slate-400">USB 90Ω</div><div id="sticky-imp-w90" class="text-xs font-bold text-emerald-400">—</div></div>
        <div><div class="text-[9px] uppercase text-slate-400">Tụ XTAL</div><div id="sticky-imp-xtal" class="text-xs font-bold text-purple-300">—</div></div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5"> <!-- Microstrip 50/90 Ohm Impedance Solver --> <div class="lg:col-span-7 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2"> <div> <div class="text-xs font-mono uppercase text-sky-400">Hammerstad–Jensen Microstrip &amp; Edge-Coupled Diff Pair</div> <h3 class="text-base font-bold text-white">Tính Bề rộng Trở kháng 50Ω &amp; Cặp Vi sai USB 90Ω</h3> </div> <div class="flex gap-1.5"> ${Object.entries(STACKUP_PRESETS).map(([k, p]) => `
                <button type="button" data-imp-preset="${k}" class="imp-preset-btn px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${activeStackPreset === k ? 'bg-sky-500/20 text-sky-300 border-sky-400' : 'bg-cad-bg text-slate-300 border-cad-border'}">${k}</button> `).join('')}
            </div> </div> <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs"> <div><label for="imp-h" class="text-slate-400 block mb-1">Prepreg H (mm)</label><input id="imp-h" type="number" step="0.01" value="${preset.hMm}" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="imp-er" class="text-slate-400 block mb-1">Hằng số Er</label><input id="imp-er" type="number" step="0.05" value="${preset.er}" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="imp-z0" class="text-slate-400 block mb-1">Z0 đơn cực (Ω)</label><input id="imp-z0" type="number" step="5" value="50" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="imp-s" class="text-slate-400 block mb-1">Khe S Diff (mm)</label><input id="imp-s" type="number" step="0.01" value="0.15" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="imp-zdiff" class="text-slate-400 block mb-1">Z_diff mục tiêu (Ω)</label><select id="imp-zdiff" class="w-full px-2 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white"><option value="90" selected>90 Ω (USB)</option><option value="100">100 Ω (ETH/HDMI/PCIe)</option><option value="120">120 Ω (RS-485/CAN)</option></select></div> </div> <div id="imp-out-box" class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono"></div> </div> <!-- Crystal Load Cap Calculator --> <div class="lg:col-span-5 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div> <div class="text-xs font-mono uppercase text-purple-400">Bộ tạo xung nhịp MCU • C1 = C2 = 2(C<sub>L</sub> − C<sub>stray</sub>)</div> <h3 class="text-base font-bold text-white">Tính Tụ tải Thạch anh (Loại C0G / NP0)</h3> </div> <div class="grid grid-cols-2 gap-3 text-xs"> <div><label for="xtal-cl" class="text-slate-400 block mb-1">C_L Datasheet (pF)</label><input id="xtal-cl" type="number" step="1" value="12" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="xtal-cs" class="text-slate-400 block mb-1">C_stray bo mạch (pF)</label><input id="xtal-cs" type="number" step="0.5" value="3.5" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> </div> <div id="xtal-out-box" class="p-4 rounded-xl bg-cad-bg border border-cad-border text-xs font-mono space-y-1.5"></div> <p class="text-[11px] text-slate-400 leading-relaxed">Bắt buộc chọn tụ điện môi <strong>C0G / NP0 (±5%)</strong> để tần số thạch anh không bị trôi theo nhiệt độ (sai số USB phải &lt; 500 ppm).</p> </div> </div> `;
    const runImp = () => {
      const zDiffTarget = Number(document.getElementById('imp-zdiff')?.value) || 90;
      const r = computeMicrostripImpedance({
        hMm: document.getElementById('imp-h').value,
        er: document.getElementById('imp-er').value,
        targetZ0: document.getElementById('imp-z0').value,
        spacingMm: document.getElementById('imp-s').value,
        targetZdiff: zDiffTarget
      });
      const el = document.getElementById('imp-out-box');
      if (el) el.innerHTML = `
        <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"> <div class="text-slate-400">Dây đơn cực ${escapeHtml(document.getElementById('imp-z0').value)}Ω (RF / Clock):</div> <div class="text-lg font-bold text-amber-400">W = ${r.wSingleMm.toFixed(3)} mm (${r.wSingleMil.toFixed(1)} mil)</div> <div class="text-[11px] text-slate-400">Er hiệu dụng ≈ ${r.erEff.toFixed(2)} • Phủ sơn: <strong class="text-sky-300">${r.z0WithMask.toFixed(1)} Ω</strong> (−${r.maskDropOhm.toFixed(1)} Ω)</div> </div> <div class="p-3.5 rounded-xl bg-cad-bg border border-emerald-500/40 space-y-1"> <div class="text-slate-400">Cặp vi sai ${zDiffTarget}Ω (Khe S = ${r.spacingMm.toFixed(2)} mm):</div> <div class="text-lg font-bold text-emerald-400">W = ${r.wDiffMm.toFixed(3)} mm (${r.wDiffMil.toFixed(1)} mil)</div> <div class="text-[11px] text-slate-400">Z_diff kiểm chứng ≈ ${r.zDiffActual.toFixed(1)} Ω</div> </div> `;
      const xt = computeCrystalLoadCaps({
        cLoadPf: document.getElementById('xtal-cl').value,
        cStrayPf: document.getElementById('xtal-cs').value
      });
      const xEl = document.getElementById('xtal-out-box');
      if (xEl) xEl.innerHTML = `
        <div class="flex justify-between"><span class="text-slate-400">Tính lý thuyết C1 = C2:</span><span class="text-white">${xt.cExactPf.toFixed(1)} pF</span></div> <div class="flex justify-between"><span class="text-slate-400">Chọn chuẩn C0G/NP0:</span><strong class="text-amber-300 text-base">${xt.cStdPf} pF (2 tụ)</strong></div> <div class="flex justify-between"><span class="text-slate-400">C_L thực tế đạt được:</span><strong class="text-emerald-400">${xt.actualClPf.toFixed(1)} pF</strong></div> `;
      const sw50 = document.getElementById('sticky-imp-w50');
      const sw90 = document.getElementById('sticky-imp-w90');
      const sxt = document.getElementById('sticky-imp-xtal');
      if (sw50) sw50.textContent = `${r.wSingleMm.toFixed(2)}mm`;
      if (sw90) sw90.textContent = `${r.wDiffMm.toFixed(2)}mm`;
      if (sxt) sxt.textContent = `${xt.cStdPf} pF`;
    };
    body.querySelectorAll('.imp-preset-btn').forEach(b => b.addEventListener('click', () => {
      activeStackPreset = b.dataset.impPreset;
      const p = STACKUP_PRESETS[activeStackPreset];
      if (p) {
        const hEl = document.getElementById('imp-h');
        const erEl = document.getElementById('imp-er');
        if (hEl) hEl.value = p.hMm;
        if (erEl) erEl.value = p.er;
      }
      body.querySelectorAll('.imp-preset-btn').forEach(btn => {
        const act = btn.dataset.impPreset === activeStackPreset;
        btn.className = `imp-preset-btn px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${act ? 'bg-sky-500/20 text-sky-300 border-sky-400' : 'bg-cad-bg text-slate-300 border-cad-border'}`;
      });
      runImp();
    }));
    ['imp-h', 'imp-er', 'imp-z0', 'imp-s', 'imp-zdiff', 'xtal-cl', 'xtal-cs'].forEach(id => document.getElementById(id)?.addEventListener('input', runImp));
    runImp();
  } else if (activeCalcTab === 'power_sys') {
    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs"> <!-- Li-ion Battery Runtime Calculator --> <div class="lg:col-span-5 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div> <div class="text-xs font-mono uppercase text-emerald-400">Pin Li-ion 1S (3.7V) • Active / Deep Sleep</div> <h3 class="text-base font-bold text-white">Tính Thời lượng Pin &amp; Dòng Trung bình</h3> </div> <div class="grid grid-cols-2 gap-3"> <div><label for="bat-cap" class="text-slate-400 block mb-1">Dung lượng (mAh)</label><input id="bat-cap" type="number" step="100" value="2000" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bat-duty" class="text-slate-400 block mb-1">Tỉ lệ Active (%)</label><input id="bat-duty" type="number" step="1" min="0.1" max="100" value="5" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bat-act" class="text-slate-400 block mb-1">Dòng Active (mA)</label><input id="bat-act" type="number" step="5" value="80" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> <div><label for="bat-slp" class="text-slate-400 block mb-1">Dòng Sleep (mA)</label><input id="bat-slp" type="number" step="0.05" value="0.1" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-bg border border-cad-border font-mono text-white" /></div> </div> <div id="bat-out-box" class="p-4 rounded-xl bg-cad-bg border border-emerald-500/35 font-mono space-y-2"></div> <div class="p-3 rounded-xl bg-amber-500/10 border border-cad-border text-amber-100 leading-relaxed"> <strong class="text-amber-300">Lưu ý Power Path:</strong> Khi vừa sạc USB (TP4056) vừa chạy tải, hãy lắp thêm 1 P-MOSFET + 1 Diode Schottky để ngắt pin khỏi tải khi cắm USB — tránh chai/phồng pin!
          </div> </div> <!-- System Engineering Power Budget Builder --> <div class="lg:col-span-7 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div> <div class="text-xs font-mono uppercase text-sky-400">System Engineering • Chọn khối tải trên bo mạch</div> <h3 class="text-base font-bold text-white">Bảng Quỹ Công suất (Power Budget + Biên an toàn 30%)</h3> </div> <div class="space-y-2" id="pb-loads-list"> ${powerBudgetLoads.map((l, idx) => `
              <label class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl border cursor-pointer transition ${l.enabled ? 'bg-sky-500/10 border-cad-border' : 'bg-cad-bg border-cad-border opacity-70'}"> <div class="flex items-center gap-2.5"> <input type="checkbox" class="pb-load-cb accent-sky-400 w-4 h-4" data-pb-idx="${idx}" ${l.enabled ? 'checked' : ''} /> <div> <div class="font-bold text-white">${escapeHtml(l.name)}</div> <div class="text-[11px] font-mono text-slate-400">Nhánh ${l.railV}V • TB ${l.avgMa} mA • Đỉnh ${l.peakMa} mA</div> </div> </div> <span class="font-mono font-bold text-amber-300">${((l.railV * l.peakMa) / 1000).toFixed(2)} W peak</span> </label> `).join('')}
          </div> <div id="pb-summary-box" class="p-4 rounded-xl bg-cad-bg border border-cad-border font-mono space-y-2"></div> </div> </div> `;

    const runPowerSys = () => {
      const bt = computeBatteryRuntime({
        capacityMah: document.getElementById('bat-cap')?.value,
        activeDutyPct: document.getElementById('bat-duty')?.value,
        activeMa: document.getElementById('bat-act')?.value,
        sleepMa: document.getElementById('bat-slp')?.value
      });
      const batEl = document.getElementById('bat-out-box');
      if (batEl) batEl.innerHTML = `
        <div class="flex justify-between"><span class="text-slate-400">Dòng tiêu thụ trung bình:</span><strong class="text-sky-300">${bt.avgMa.toFixed(2)} mA</strong></div> <div class="flex justify-between"><span class="text-slate-400">Thời lượng dự kiến (85%):</span><strong class="text-emerald-400 text-base">${bt.hours >= 48 ? bt.days.toFixed(1) + ' ngày' : bt.hours.toFixed(1) + ' giờ'}</strong></div> <div class="text-[11px] text-slate-400">(= ${Math.round(bt.hours)} giờ hoạt động liên tục)</div> `;

      const activeLoads = powerBudgetLoads.filter(l => l.enabled);
      const pb = computePowerBudget(activeLoads);
      const pbEl = document.getElementById('pb-summary-box');
      if (pbEl) {
        const railRows = Object.entries(pb.byRail).map(([k, r]) => `<div class="flex justify-between"><span class="text-slate-300">Nhánh nguồn ${k}:</span><strong class="text-amber-300">TB ${r.avgMa} mA • Đỉnh ${r.peakMa} mA → Chọn IC ≥ ${Math.ceil((r.peakMa * 1.4) / 100) * 100} mA</strong></div>`
        ).join('') || '<div class="text-slate-400">Hãy chọn ít nhất 1 khối tải phía trên.</div>';
        pbEl.innerHTML = `
          ${railRows}
          <div class="pt-2 border-t border-cad-border flex flex-wrap justify-between gap-2"> <span class="text-slate-400">Tổng công suất đỉnh: <strong class="text-white">${pb.totalPeakW.toFixed(2)} W</strong></span> <span class="text-emerald-400">Khuyến nghị Nguồn vào: <strong>≥ ${pb.recInputW.toFixed(2)} W</strong> (đã bù hiệu suất &amp; +30%)</span> </div> `;
      }
    };
    ['bat-cap', 'bat-duty', 'bat-act', 'bat-slp'].forEach(id => document.getElementById(id)?.addEventListener('input', runPowerSys));
    body.querySelectorAll('.pb-load-cb').forEach(cb => {
      cb.addEventListener('change', () => {
        powerBudgetLoads[Number(cb.dataset.pbIdx)].enabled = cb.checked;
        runPowerSys();
      });
    });
    runPowerSys();
  } else if (activeCalcTab === 'design_labs') {
    const ch = DESIGN_CHALLENGES.find(c => c.id === activeDesignId) || DESIGN_CHALLENGES[0];
    if (!designDraftInputs[ch.id]) {
      designDraftInputs[ch.id] = Object.fromEntries(ch.fields.map(f => [f.id, f.defaultVal]));
    }
    const vals = designDraftInputs[ch.id];
    const res = designResults[ch.id] || null;
    const isSolved = !!appState.solvedDesignChallenges?.[ch.id];

    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start text-xs"> <div class="lg:col-span-4 space-y-2"> <div class="font-mono uppercase text-amber-400 font-bold px-1">${DESIGN_CHALLENGES.length} Bài Thiết kế Tự chấm bằng Vật lý (+40 XP)</div> <div id="design-challenges-strip" class="flex flex-nowrap overflow-x-auto snap-x no-scrollbar gap-2 pb-1 lg:flex-col lg:overflow-visible lg:pb-0"> ${DESIGN_CHALLENGES.map((item, idx) => {
            const done = !!appState.solvedDesignChallenges?.[item.id];
            const act = item.id === ch.id;
            return `
              <button type="button" data-dc-id="${item.id}" class="dc-select-btn min-w-[210px] shrink-0 snap-start lg:min-w-0 lg:w-full min-h-[48px] text-left p-2.5 sm:p-3 rounded-xl border transition flex items-start gap-2.5 ${
                act ? 'bg-cad-elevated border-amber-400/75 ring-1 ring-amber-500/30 shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
              }"> <span class="w-6 h-6 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                  done ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-amber-500/15 text-amber-300 border border-cad-border'
                }">${done ? '✓' : idx + 1}</span> <div class="min-w-0"> <div class="font-bold text-white leading-snug line-clamp-2 lg:line-clamp-none">${escapeHtml(item.title)}</div> <div class="text-[10px] font-mono text-slate-400 mt-0.5">${escapeHtml(item.track)}</div> </div> </button> `;
          }).join('')}
        </div> </div> <div class="lg:col-span-8 rounded-xl border border-cad-border bg-cad-panel p-3.5 sm:p-5 space-y-3.5 sm:space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3"> <div> <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-cad-border">${escapeHtml(ch.track)} • CHẤM ĐIỂM VẬT LÝ</span> <h3 class="text-base sm:text-lg font-bold text-white mt-1">${escapeHtml(ch.title)}</h3> </div> ${isSolved ? '<span class="text-xs font-mono font-bold text-emerald-400 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40"> Đã đạt (+40 XP)</span>' : ''}
          </div> <p class="text-xs sm:text-sm text-sky-100 bg-sky-500/10 border border-cad-border rounded-xl p-3.5 leading-relaxed">${escapeHtml(ch.brief)}</p> <div class="grid grid-cols-1 sm:grid-cols-2 gap-3"> ${ch.fields.map(f => `
              <div class="space-y-1.5"> <label for="dc-f-${f.id}" class="text-slate-300 font-semibold block">${escapeHtml(f.label)}</label> ${f.type === 'select' ? `
                  <select id="dc-f-${f.id}" data-dc-field="${f.id}" class="dc-field-in w-full px-3 py-2 rounded-xl bg-cad-bg border border-cad-border font-mono text-white"> ${f.options.map(o => `<option value="${escapeHtml(o.val)}" ${String(vals[f.id]) === String(o.val) ? 'selected' : ''}>${escapeHtml(o.label)}</option>`).join('')}
                  </select> ` : `
                  <input id="dc-f-${f.id}" data-dc-field="${f.id}" type="number" step="${f.step || 1}" value="${escapeHtml(vals[f.id])}" class="dc-field-in w-full px-3 py-2 rounded-xl bg-cad-bg border border-cad-border font-mono text-white" /> `}
              </div> `).join('')}
          </div> <div class="flex flex-wrap items-center gap-2"> <button type="button" id="btn-grade-design" class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow transition"> <span>Chấm điểm Thiết kế ngay</span> </button> ${ch.workedExample ? `
              <button type="button" id="btn-toggle-worked" class="px-3.5 py-2.5 rounded-xl border border-cad-border bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 font-bold text-xs transition"> ${showWorkedExample[ch.id] ? 'Ẩn lời giải từng bước' : ' Xem lời giải từng bước'}
              </button> ` : ''}
          </div> ${showWorkedExample[ch.id] && ch.workedExample ? `
            <div id="dc-worked-box" class="p-4 rounded-xl bg-sky-500/10 border border-cad-border space-y-2 text-xs"> <div class="font-mono font-bold text-sky-300 uppercase">Bài giải mẫu từng bước (Worked Example — Chuẩn Kỹ sư)</div> <ol class="space-y-1.5 text-slate-200 leading-relaxed"> ${ch.workedExample.map(step => `<li class="flex items-start gap-2"><span class="text-sky-400 font-bold">▸</span><span>${escapeHtml(step)}</span></li>`).join('')}
              </ol> </div> ` : ''}

          ${res ? `
            <div id="dc-grade-result" class="p-4 rounded-xl border space-y-2.5 ${res.pass ? 'bg-emerald-500/10 border-emerald-500/45' : 'bg-rose-500/10 border-rose-500/45'}"> <div class="font-mono font-bold text-sm ${res.pass ? 'text-emerald-400' : 'text-rose-400'}"> ${res.pass ? ' PASS — ĐẠT CHUẨN KỸ SƯ' : ' FAIL — CHƯA ĐẠT RÀNG BUỘC VẬT LÝ'}
              </div> <div class="space-y-1.5"> ${res.checks.map(ck => `
                  <div class="flex items-start gap-2 text-xs ${ck.ok ? 'text-emerald-200' : 'text-rose-200'}"> <span class="font-mono font-bold">${ck.ok ? '[PASS]' : '[FAIL]'}</span> <span>${escapeHtml(ck.label)}</span> </div> `).join('')}
              </div> <p class="text-xs text-slate-200 pt-1 border-t border-cad-border leading-relaxed">${escapeHtml(res.summary)}</p> </div> ` : '<div class="text-slate-400 font-mono text-[11px]">Hãy chọn giá trị linh kiện phía trên rồi bấm "Chấm điểm Thiết kế ngay" để động cơ vật lý kiểm tra dòng, áp, nhiệt và biên an toàn!</div>'}
        </div> </div> `;

    body.querySelectorAll('.dc-select-btn').forEach(b => {
      b.addEventListener('click', () => { activeDesignId = b.dataset.dcId; renderCalcBody(); });
    });
    body.querySelectorAll('.dc-field-in').forEach(el => {
      const sync = () => { designDraftInputs[ch.id][el.dataset.dcField] = el.value; };
      el.addEventListener('input', sync);
      el.addEventListener('change', sync);
    });
    body.querySelector('#btn-toggle-worked')?.addEventListener('click', () => {
      showWorkedExample[ch.id] = !showWorkedExample[ch.id];
      renderCalcBody();
    });
    body.querySelector('#btn-grade-design')?.addEventListener('click', () => {
      const graded = evaluateDesignChallenge(ch.id, designDraftInputs[ch.id]);
      designResults[ch.id] = graded;
      if (graded.pass) {
        const first = !appState.solvedDesignChallenges?.[ch.id];
        if (!appState.solvedDesignChallenges) appState.solvedDesignChallenges = {};
        appState.solvedDesignChallenges[ch.id] = true;
        saveState();
        if (first) showToast(`Hoàn thành ${ch.title}! (+40 XP)`, 'success');
        renderCalcView();
      } else {
        showToast('Chưa đạt đủ tiêu chí vật lý — hãy xem chi tiết lỗi và điều chỉnh linh kiện!', 'warn');
        renderCalcBody();
      }
    });
  } else {
    const preset = STACKUP_PRESETS[activeStackPreset];
    const selLayer = preset.layers.find(l => l.id === activeStackLayerId) || preset.layers[0];
    const tier = FAB_TIERS[activeFabTier];
    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5"> <div class="lg:col-span-7 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2"> <div> <div class="text-xs font-mono uppercase text-emerald-400">Cấu trúc Xếp lớp 4 Lớp thực tế (${preset.totalMm})</div> <h3 class="text-base font-bold text-white">${escapeHtml(preset.label)}</h3> </div> <div class="flex gap-1.5"> ${Object.entries(STACKUP_PRESETS).map(([k]) => `
                <button type="button" data-st-preset="${k}" class="st-preset-btn px-2.5 py-1 rounded-lg text-xs font-mono font-bold border ${activeStackPreset === k ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-bg text-slate-300 border-cad-border'}">JLC-${k}</button> `).join('')}
            </div> </div> <div class="space-y-1.5"> ${preset.layers.map(l => `
              <button type="button" data-st-layer="${l.id}" class="stack-layer-btn w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition ${l.color} ${l.id === selLayer.id ? 'ring-2 ring-amber-300 scale-[1.01]' : 'opacity-85 hover:opacity-100'}"> <span class="text-xs font-bold text-white">${escapeHtml(l.name)}</span> <span class="text-[11px] font-mono text-white/90 shrink-0">${escapeHtml(l.thick)}</span> </button> `).join('')}
          </div> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border text-xs space-y-1.5"> <div class="font-bold text-amber-400">${escapeHtml(selLayer.name)} (${escapeHtml(selLayer.thick)})</div> <p class="text-slate-200 leading-relaxed"><strong>Vai trò:</strong> ${escapeHtml(selLayer.role)}</p> <p class="text-sky-300 leading-relaxed"><strong>Mẹo Altium (D+K):</strong> ${escapeHtml(selLayer.altiumTip)}</p> </div> </div> <div class="lg:col-span-5 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div class="text-xs font-mono uppercase text-amber-400">Năng lực Gia công Xưởng (Design Rules D+R)</div> <div class="flex flex-wrap gap-1.5"> ${[['diy', 'DIY'], ['standard', 'JLCPCB Chuẩn'], ['advanced', 'High-Speed 4–6L']].map(([k, l]) => `
              <button type="button" data-fab-tier="${k}" class="fab-tier-btn px-2.5 py-1 rounded-lg text-xs font-bold border ${activeFabTier === k ? 'bg-sky-500/20 text-sky-300 border-sky-400' : 'bg-cad-bg text-slate-300 border-cad-border'}">${l}</button> `).join('')}
          </div> <div class="text-sm font-bold text-white">${escapeHtml(tier.title)}</div> <div class="divide-y divide-cad-border rounded-xl border border-cad-border bg-cad-bg text-xs"> ${tier.rules.map(([k, v]) => `
              <div class="p-3 flex items-center justify-between gap-2"> <span class="text-slate-300">${escapeHtml(k)}</span> <span class="font-mono font-bold text-amber-300 text-right">${escapeHtml(v)}</span> </div> `).join('')}
          </div> </div> </div> `;
    body.querySelectorAll('.st-preset-btn').forEach(b => b.addEventListener('click', () => { activeStackPreset = b.dataset.stPreset; renderCalcBody(); }));
    body.querySelectorAll('.stack-layer-btn').forEach(b => b.addEventListener('click', () => { activeStackLayerId = b.dataset.stLayer; renderCalcBody(); }));
    body.querySelectorAll('.fab-tier-btn').forEach(b => b.addEventListener('click', () => { activeFabTier = b.dataset.fabTier; renderCalcBody(); }));
  }
}
