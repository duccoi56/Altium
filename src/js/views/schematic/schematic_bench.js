// Submodule: Protocol Visualizer (UART/I2C/SPI) + Bring-up & Scope
import { BRINGUP_STEPS, SCOPE_WAVEFORMS } from '../../data/theory.js';
import { generateProtocolWaveforms } from '../../engine/sandbox_sim.js';
import { escapeHtml, annotateGlossaryHtml } from '../../store.js';

// ==================== TAB 4: PROTOCOL VISUALIZER (UART/I2C/SPI) + BRING-UP & SCOPE ====================
export function renderBenchProtocolWorkspace(state) {
  const { protoKind, protoChar, activeScopeId, scopeShowBad } = state;
  const byteVal = (protoChar && protoChar.length > 0) ? protoChar.charCodeAt(0) : 0x41;
  const wf = generateProtocolWaveforms({ protocol: protoKind, byteVal });
  const totalSteps = wf.tracks[0].levels.length;
  const stepW = Math.floor(540 / totalSteps);
  const svgH = 38 + wf.tracks.length * 46;
  const curScope = SCOPE_WAVEFORMS.find(w => w.id === activeScopeId) || SCOPE_WAVEFORMS[0];

  return `
    <div class="space-y-5"> <!-- Interactive Protocol Visualizer (UART / I2C / SPI) --> <div class="rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4 text-xs"> <div class="flex flex-wrap items-center justify-between gap-3 border-b border-cad-border pb-3"> <div> <span class="text-[10px] font-mono uppercase tracking-wider text-purple-400">Trình Giải mã Xung Giao tiếp Số (Logic Analyzer Simulator)</span> <h3 class="text-base font-bold text-white mt-0.5">${escapeHtml(wf.title)}</h3> </div> <div class="flex flex-wrap items-center gap-2"> ${[['uart', 'UART 8N1'], ['i2c', 'I2C (SDA/SCL)'], ['spi', 'SPI Mode 0']].map(([id, lbl]) => `
              <button type="button" data-proto="${id}" class="proto-kind-btn min-h-[36px] px-3 py-1.5 rounded-lg font-bold border transition ${
                protoKind === id ? 'bg-purple-500 text-white border-purple-400' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
              }">${lbl}</button> `).join('')}
            <div class="flex items-center gap-1.5 bg-cad-bg border border-cad-border rounded-lg px-2 py-1 font-mono"> <label for="proto-char-in" class="text-slate-400">Ký tự:</label> <input id="proto-char-in" type="text" maxlength="1" value="${escapeHtml(protoChar)}" class="w-8 text-center bg-cad-panel border border-cad-border rounded text-amber-300 font-bold" /> <span class="text-sky-300">${wf.hex2} (${wf.bin8})</span> </div> </div> </div> <div class="rounded-xl bg-slate-950 border border-slate-700 p-3 overflow-x-auto"> <svg id="proto-wave-svg" viewBox="0 0 600 ${svgH}" class="w-full min-w-[520px] h-auto select-none"> ${wf.labels.map((lbl, i) => `
              <line x1="${52 + i * stepW}" y1="18" x2="${52 + i * stepW}" y2="${svgH - 8}" stroke="rgba(148,163,184,0.12)" stroke-dasharray="3 3" /> ${lbl ? `<text x="${52 + i * stepW + stepW / 2}" y="13" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#94a3b8">${escapeHtml(lbl)}</text>` : ''}
            `).join('')}
            ${wf.tracks.map((tr, ti) => {
              const yHi = 30 + ti * 46;
              const yLo = yHi + 24;
              let d = '';
              tr.levels.forEach((lv, i) => {
                const x1 = 52 + i * stepW;
                const x2 = x1 + stepW;
                const y = lv ? yHi : yLo;
                d += i === 0 ? `M ${x1} ${y} L ${x2} ${y}` : ` L ${x1} ${y} L ${x2} ${y}`;
              });
              return `
                <text x="44" y="${yHi + 16}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="${tr.color}">${tr.name}</text> <path d="${d}" fill="none" stroke="${tr.color}" stroke-width="2.4" /> `;
            }).join('')}
          </svg> </div> <div class="p-3 rounded-xl bg-purple-500/10 border border-cad-border text-slate-200 leading-relaxed">${annotateGlossaryHtml(wf.note)}</div> </div> <!-- Board Bring-up 6 Steps + Oscilloscope Waveform Lab --> <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs"> <div class="lg:col-span-5 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-3"> <div class="font-mono uppercase text-amber-400 font-bold">Quy trình Board Bring-up 6 bước (Tránh nổ bo)</div> <div class="space-y-2"> ${BRINGUP_STEPS.map(s => `
              <div class="p-3 rounded-xl bg-cad-bg border border-cad-border flex items-start gap-2.5"> <span class="font-mono font-bold text-amber-400 shrink-0">${s.num}</span> <div> <div class="font-bold text-white">${escapeHtml(s.title)}</div> <p class="text-slate-400 mt-0.5 leading-relaxed">${annotateGlossaryHtml(s.desc)}</p> </div> </div> `).join('')}
          </div> </div> <div class="lg:col-span-7 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2"> <div class="font-mono uppercase text-sky-400 font-bold">Phòng Lab Soi Sóng Oscilloscope (Chuẩn vs Lỗi)</div> <div class="flex flex-wrap gap-1.5"> ${SCOPE_WAVEFORMS.map(w => `
                <button type="button" data-scope-id="${w.id}" class="scope-sel-btn min-h-[36px] px-3 py-1.5 rounded-lg font-semibold border ${w.id === curScope.id ? 'bg-sky-500/20 text-sky-300 border-sky-400' : 'bg-cad-bg text-slate-400 border-cad-border'}">${escapeHtml(w.title.split('(')[0].trim())}</button> `).join('')}
            </div> </div> <div class="flex gap-2"> <button type="button" id="scope-bad-btn" class="min-h-[36px] px-3 py-1.5 rounded-lg font-bold border ${scopeShowBad ? 'bg-rose-500 text-white border-rose-400' : 'bg-cad-bg text-slate-300 border-cad-border'}">${escapeHtml(curScope.badLabel)}</button> <button type="button" id="scope-good-btn" class="min-h-[36px] px-3 py-1.5 rounded-lg font-bold border ${!scopeShowBad ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-bg text-slate-300 border-cad-border'}">${escapeHtml(curScope.goodLabel)}</button> </div> <div class="rounded-xl bg-[#04100d] border border-emerald-500/30 p-3"> <svg viewBox="0 0 460 165" class="w-full h-auto"> ${[35, 70, 105, 140].map(y => `<line x1="15" y1="${y}" x2="445" y2="${y}" stroke="rgba(16,185,129,0.14)" />`).join('')}
              ${[60, 120, 180, 240, 300, 360, 420].map(x => `<line x1="${x}" y1="15" x2="${x}" y2="150" stroke="rgba(16,185,129,0.14)" />`).join('')}
              ${curScope.vIhY ? `<line x1="15" y1="${curScope.vIhY}" x2="445" y2="${curScope.vIhY}" stroke="#fbbf24" stroke-dasharray="5 4" stroke-width="1.2" /><text x="440" y="${curScope.vIhY - 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">Ngưỡng V_IH / 3.3V</text>` : ''}
              <path d="${scopeShowBad ? curScope.badPath : curScope.goodPath}" fill="none" stroke="${scopeShowBad ? '#fb7185' : '#34d399'}" stroke-width="2.8" /> </svg> </div> <div class="p-3.5 rounded-xl border ${scopeShowBad ? 'bg-rose-500/10 border-rose-500/35 text-rose-100' : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-100'} space-y-1.5 leading-relaxed"> <div class="font-mono font-bold ${scopeShowBad ? 'text-rose-400' : 'text-emerald-400'}">${scopeShowBad ? 'DẠNG SÓNG LỖI' : 'DẠNG SÓNG CHUẨN'}</div> <p>${annotateGlossaryHtml(scopeShowBad ? curScope.badDesc : curScope.goodDesc)}</p> <p class="text-sky-300 pt-1"><strong>Cách xử lý:</strong> ${annotateGlossaryHtml(curScope.fix)}</p> </div> </div> </div> </div> `;
}

export function bindBenchProtocolEvents(state, renderSchematicView) {
  const sec = document.getElementById('view-schematic');
  if (!sec) return;
  sec.querySelectorAll('.proto-kind-btn').forEach(b => {
    b.addEventListener('click', () => { state.protoKind = b.dataset.proto; renderSchematicView(); });
  });
  sec.querySelector('#proto-char-in')?.addEventListener('input', e => {
    const v = e.target.value;
    if (typeof v === 'string') { state.protoChar = v[0]; renderSchematicView(); }
  });
  sec.querySelectorAll('.scope-sel-btn').forEach(b => {
    b.addEventListener('click', () => { state.activeScopeId = b.dataset.scopeId; renderSchematicView(); });
  });
  sec.querySelector('#scope-bad-btn')?.addEventListener('click', () => { state.scopeShowBad = true; renderSchematicView(); });
  sec.querySelector('#scope-good-btn')?.addEventListener('click', () => { state.scopeShowBad = false; renderSchematicView(); });
}

