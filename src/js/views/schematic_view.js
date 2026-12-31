// View 2: Circuit Studio — Live Animated Circuit Sandbox (Track 0), 6 Interactive Schematics, 8 Spoiler-Free Bug Hunts & Theory/Datasheet/Scope Hub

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
import {
  simulateDcLed,
  simulateSeriesParallel,
  simulateRcCurve,
  simulatePwmMosfet,
  simulateDividerPullup,
  simulateRcFilterBode,
  generateProtocolWaveforms,
  RESISTOR_COLORS,
  decodeResistorColor4,
  decodeSmdResistor,
  decodeCapCode,
  convertUnit
} from '../engine/sandbox_sim.js';
import { appState, saveState, showToast, escapeHtml, annotateGlossaryHtml, switchView } from '../store.js';
import { renderBenchProtocolWorkspace as renderBenchWorkspaceSub, bindBenchProtocolEvents as bindBenchEventsSub } from './schematic/schematic_bench.js';
import { TECH_DIAGRAMS, DIAGRAM_GROUPS, getTheoryDiagram, renderTechDiagramCard, openDiagramLightbox } from '../components/tech_diagrams.js';


let studioMode = 'sandbox';     // 'sandbox' | 'sheets' | 'theory' | 'bench'
let schSubMode = 'sheets';      // 'sheets' | 'bughunt' (inside studioMode === 'sheets')
let sandboxTab = 'dc_led';      // 'dc_led' | 'series' | 'pwm_mosfet' | 'pullup_div' | 'decoder' | 'rc_bode'
let sbVolt = 5.0;
let sbRes = 330;
let spMode = 'series';
let spR1 = 1000;
let spR2 = 2000;
let rcSimMode = 'charge';
let rcSimR = 10;
let rcSimC = 100;
let pwmDuty = 60;
let pwmFreq = 1000;
let pwmFlyback = true;
let pwmMosType = 'logic';
let dpDividerTested = false;
let dpHasPullup = true;
let dpBtnPressed = false;
let dpR1K = 33;
let dpR2K = 10;
let dpRLoadK = 1000;
let bodeMode = 'lowpass';
let bodeR = 1000;
let bodeCNf = 100;
let bodeFTest = 50000;
let protoKind = 'uart';
let protoChar = 'A';
let colorBand = { b1: 'brown', b2: 'black', mult: 'red', tol: 'gold' };
let smdCodeInput = '103';
let capCodeInput = '104';
let unitGroup = 'cap';
let unitVal = 100;
let unitFrom = 'nF';
let bbSelectedCol = 4;

let activeSheetId = 'ldo_mcu';
let selectedCompId = 'J1';
let activeNet = null;
let activeSchBlock = 'all';
let showSandboxGuide = true;
let classicBg = false;
let showBlocks = true;
let showFlow = true;

let activeBugIdx = 0;
let bugWrongAttempts = {};

let activeTheoryTab = 'basics';
let activeBasicTopic = 'vcc_gnd';
let mosfetGateHigh = false;
let activeDatasheetId = 'ds-ldo';
let activeDatasheetRowIdx = 0;
let activeScopeId = 'wf-i2c';
let scopeShowBad = true;
let activeGlossaryCat = 'all';
let glossaryQuery = '';
let activeMcuGoal = 'all';
let activeAtlasGroup = 'all';

export function initSchematicView() {
  renderSchematicView();
}

export function handleSchematicSubAction(sub) {
  if (!sub) return;
  if (sub === 'mode:sandbox') {
    studioMode = 'sandbox';
    sandboxTab = 'dc_led';
    renderSchematicView();
  } else if (sub.startsWith('sandbox:')) {
    studioMode = 'sandbox';
    sandboxTab = sub.slice(8);
    renderSchematicView();
  } else if (sub === 'mode:bughunt') {
    studioMode = 'sheets';
    schSubMode = 'bughunt';
    renderSchematicView();
  } else if (sub === 'mode:bench') {
    studioMode = 'bench';
    renderSchematicView();
  } else if (sub.startsWith('sheet:')) {
    studioMode = 'sheets';
    schSubMode = 'sheets';
    const sid = sub.slice(6);
    const sheet = SCHEMATIC_SHEETS.find(s => s.id === sid);
    if (sheet) {
      activeSheetId = sheet.id;
      selectedCompId = sheet.defaultComp;
      activeNet = null;
    }
    renderSchematicView();
  } else if (sub.startsWith('theory:')) {
    const t = sub.slice(7);
    if (t === 'bringup') {
      studioMode = 'bench';
    } else {
      studioMode = 'theory';
      activeTheoryTab = t;
    }
    renderSchematicView();
  }
}

export function renderSchematicView() {
  const sec = document.getElementById('view-schematic');
  if (!sec) return;
  const solvedBugsCount = SCH_BUG_HUNTS.filter(b => appState.solvedSchBugs?.[b.id]).length;

  sec.innerHTML = `
    <div class="rounded-xl border border-cad-border bg-cad-panel p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"> <div class="space-y-1 max-w-2xl"> <span class="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-cad-border"> <i data-lucide="git-branch" class="w-3 h-3"></i> Circuit Studio v16.2 • 4 Phân khu
        </span> <h2 class="text-base sm:text-xl font-bold text-white leading-snug">Mạch Sống, Sơ đồ &amp; Kho Lý thuyết</h2> <p class="hidden sm:block text-xs sm:text-sm text-slate-300">Chuyển nhanh giữa 4 không gian độc lập: Mạch Sống, Sơ đồ &amp; Săn lỗi, Lý thuyết &amp; Atlas Hình, và Giao tiếp UART/I2C/SPI + Scope.</p> </div> <div class="grid grid-cols-4 gap-1 sm:flex sm:flex-wrap sm:items-center sm:gap-2 shrink-0"> <button type="button" data-studio-mode="sandbox" class="studio-mode-btn min-h-[40px] px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
          studioMode === 'sandbox' ? 'bg-teal-500 text-slate-950 border-teal-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }"> <i data-lucide="zap" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i> <span class="sm:hidden">Mạch</span><span class="hidden sm:inline">1. Mạch Sống</span>
        </button> <button type="button" data-studio-mode="sheets" class="studio-mode-btn min-h-[40px] px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
          studioMode === 'sheets' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }"> <i data-lucide="file-code-2" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i> <span class="sm:hidden">Sơ đồ</span><span class="hidden sm:inline">2. Sơ đồ &amp; Săn lỗi (${solvedBugsCount}/${SCH_BUG_HUNTS.length})</span>
        </button> <button type="button" data-studio-mode="theory" class="studio-mode-btn min-h-[40px] px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
          studioMode === 'theory' ? 'bg-sky-500 text-slate-950 border-sky-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }"> <i data-lucide="book-open-check" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i> <span class="sm:hidden">Lý thuyết</span><span class="hidden sm:inline">3. Lý thuyết &amp; Atlas</span>
        </button> <button type="button" data-studio-mode="bench" class="studio-mode-btn min-h-[40px] px-1.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
          studioMode === 'bench' ? 'bg-purple-500 text-white border-purple-400' : 'bg-cad-elevated text-slate-300 border-cad-border hover:text-white'
        }"> <i data-lucide="activity" class="w-3.5 h-3.5 sm:w-4 sm:h-4"></i> <span class="sm:hidden">Scope</span><span class="hidden sm:inline">4. Giao tiếp &amp; Scope</span>
        </button> </div> </div> <div id="sch-studio-workspace"> ${studioMode === 'sandbox' ? renderSandboxWorkspace()
        : studioMode === 'sheets' ? renderSchematicsAndBugsContainer(solvedBugsCount)
        : studioMode === 'theory' ? renderTheoryContainer()
        : renderBenchProtocolWorkspace()}
    </div> `;

  bindStudioEvents();
  if (studioMode === 'theory') renderTheoryTabContent();
  if (studioMode === 'bench') bindBenchProtocolEvents();
  if (window.lucide) lucide.createIcons();
}

function renderSchematicsAndBugsContainer(solvedBugsCount) {
  return `
    <div class="space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cad-border bg-cad-panel px-4 py-2.5 text-xs"> <span class="font-mono text-slate-400">Chọn chế độ thực hành Sơ đồ Nguyên lý:</span> <div class="flex flex-wrap gap-2"> <button type="button" data-sch-sub="sheets" class="sch-sub-btn min-h-[38px] px-3 py-1.5 rounded-lg font-bold border transition ${schSubMode === 'sheets' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'}">${SCHEMATIC_SHEETS.length} Sơ đồ Mẫu tương tác</button> <button type="button" data-sch-sub="bughunt" class="sch-sub-btn min-h-[38px] px-3 py-1.5 rounded-lg font-bold border transition ${schSubMode === 'bughunt' ? 'bg-rose-500 text-white border-rose-400' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'}">${SCH_BUG_HUNTS.length} Vụ án Săn lỗi thật (${solvedBugsCount}/${SCH_BUG_HUNTS.length})</button> </div> </div> ${schSubMode === 'sheets' ? renderSheetsWorkspace() : renderBugHuntWorkspace()}
    </div> `;
}

function renderTheoryContainer() {
  return `
    <div id="theory-hub-anchor" class="rounded-xl border border-cad-border bg-cad-panel p-4 sm:p-6 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3"> <div> <div class="text-[11px] font-mono uppercase tracking-wider text-sky-400">Kho Kiến thức Nền tảng &amp; Tra cứu Kỹ sư</div> <h3 class="text-base sm:text-lg font-bold text-white">Điện tử Nền tảng • Datasheet Lab • Từ điển &amp; Chọn MCU</h3> </div> <div class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 w-full lg:w-auto"> ${[
            ['basics', 'Chủ đề Nền tảng (' + BASICS_TOPICS.length + ')'],
            ['atlas', 'Atlas Hình (' + Object.keys(TECH_DIAGRAMS).length + ')'],
            ['datasheet', 'Datasheet Lab'],
            ['math', 'Tính mạch nhanh'],
            ['glossary', 'Từ điển (' + GLOSSARY_TERMS.length + ')'],
            ['mcu', 'Chọn MCU'],
            ['checklist', '5 Bước đọc mạch']
          ].map(([tid, label]) => `
            <button type="button" data-theory="${tid}" class="theory-tab-btn shrink-0 whitespace-nowrap min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              activeTheoryTab === tid ? 'border-cad-border bg-amber-500/20 text-amber-300' : 'border-cad-border bg-cad-elevated text-slate-300 hover:text-white'
            }">${label}</button> `).join('')}
        </div> </div> <div id="theory-content" class="space-y-4"></div> </div> `;
}

// ==================== LIVE ANIMATED CIRCUIT SANDBOX (6 INTERACTIVE LABS) ====================
function renderSandboxWorkspace() {
  return `
    <div class="rounded-xl border border-cad-border bg-cad-panel p-4 sm:p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3"> <div> <span class="text-[10px] font-mono uppercase tracking-wider text-teal-400">Phòng Thí nghiệm Mạch Sống • Trực quan hóa Vật lý</span> <h3 class="text-base font-bold text-white">Tự tay vặn thông số — thấy ngay Dòng điện, Cháy LED, PWM/Flyback, Pull-up &amp; Giải mã thật</h3> </div> <div class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 w-full lg:w-auto"> ${[
            ['dc_led', '1. DC & LED sống'],
            ['series', '2. Nối tiếp & Tụ RC'],
            ['pwm_mosfet', '3. PWM + MOSFET & Flyback'],
            ['pullup_div', '4. Pull-up & Loading Effect'],
            ['decoder', '5. Mã 103/104 & Breadboard'],
            ['rc_bode', '6. Lọc RC & Bode Plot']
          ].map(([id, lbl]) => `
            <button type="button" data-sb-tab="${id}" class="sb-tab-btn shrink-0 whitespace-nowrap min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
              sandboxTab === id ? 'bg-teal-500 text-slate-950 border-teal-400' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
            }">${lbl}</button> `).join('')}
        </div> </div> ${renderSandboxWalkthroughHtml()}<div id="sandbox-body">${renderActiveSandboxTab()}</div> </div> `;
}


function getSandboxWalkthroughSteps() {
  if (sandboxTab === 'dc_led') {
    const sim = simulateDcLed({ vSupply: sbVolt, rOhm: sbRes, ledVf: 2.0, ledMaxMa: 25 });
    return {
      title: 'Dẫn từng bước: Tự hiểu Định luật Ohm & Hạn dòng LED',
      steps: [
        { ok: sbVolt >= 4.5, text: 'Kéo nguồn Pin lên 5.0V (mức USB phổ biến nhất).' },
        { ok: sbRes <= 100 || sim.status === 'burned', text: 'Thử kéo R ≤ 100Ω để thấy dòng > 25mA làm CHÁY LED.' },
        { ok: sim.status === 'optimal', text: 'Tăng R về 220Ω–330Ω để đưa LED về vùng Sáng Tối Ưu (10–15 mA).' },
        { ok: sim.status === 'optimal' && sbVolt >= 4.5, text: 'Chốt quy tắc: R = (V_nguồn − V_f) / I_LED.' }
      ]
    };
  }
  if (sandboxTab === 'pwm_mosfet') {
    return {
      title: 'Dẫn từng bước: Điều khiển tải nặng bằng MOSFET & Flyback',
      steps: [
        { ok: pwmMosType === 'logic', text: 'Chọn Logic-Level MOSFET (AO3400A) để MCU 3.3V mở bão hòa.' },
        { ok: pwmDuty >= 40 && pwmDuty <= 80, text: 'Chỉnh Duty Cycle 50–70% để thấy áp trung bình tỉ lệ thuận Duty.' },
        { ok: !pwmFlyback, text: 'Thử TẮT Diode Flyback để thấy xung áp ngược hàng trăm Volt đánh chết MOSFET.' },
        { ok: pwmFlyback, text: 'Bật lại Diode Flyback để bảo vệ mạch an toàn.' }
      ]
    };
  }
  if (sandboxTab === 'pullup_div') {
    return {
      title: 'Dẫn từng bước: Chống nhiễu thả nổi bằng Pull-up & Loading Effect',
      steps: [
        { ok: dpHasPullup, text: 'Bật trở kéo lên Pull-up (10kΩ) để chân MCU không bị thả nổi (Floating).' },
        { ok: dpBtnPressed, text: 'Bấm nút nhấn để thấy mức áp kéo dứt khoát từ 3.3V xuống 0V (GND).' },
        { ok: dpDividerTested, text: 'Thử chỉnh R1/R2/R_tải (hoặc bấm nút thử lỗi) ở Cầu phân áp để quan sát Loading Effect.' },
        { ok: dpRLoadK >= 100, text: 'Giữ R_tải ≥ 10× R2 để điện áp đo không bị sụt.' }
      ]
    };
  }
  if (sandboxTab === 'rc_bode') {
    return {
      title: 'Dẫn từng bước: Đọc tần số cắt f_c & Đồ thị Bode',
      steps: [
        { ok: bodeMode === 'lowpass', text: 'Chọn mạch Lọc thông thấp (Low-Pass) để chặn nhiễu cao tần.' },
        { ok: bodeR >= 1000 && bodeCNf >= 100, text: 'Đặt R = 1kΩ, C = 100nF → tần số cắt f_c ≈ 1.59 kHz.' },
        { ok: bodeFTest > 10000, text: 'Tăng tần số thử > 10 kHz để thấy tín hiệu nhiễu bị suy hao mạnh (dB âm).' },
        { ok: true, text: 'Ghi nhớ: Tụ lọc càng lớn hoặc R càng lớn thì f_c càng thấp.' }
      ]
    };
  }
  return {
    title: 'Dẫn từng bước: Thực hành Trực quan Vật lý Mạch Sống',
    steps: [
      { ok: true, text: 'Thay đổi các thông số đầu vào bằng thanh trượt bên dưới.' },
      { ok: true, text: 'Quan sát dòng điện, điện áp và trạng thái linh kiện thay đổi tức thì.' },
      { ok: true, text: 'Chạm vào thuật ngữ gạch chấm xanh để xem giải thích nhanh.' },
      { ok: true, text: 'Thử cố tình chọn thông số sai để thấy mạch hỏng mà không tốn linh kiện thật.' }
    ]
  };
}

function renderSandboxWalkthroughHtml() {
  const g = getSandboxWalkthroughSteps();
  const doneCnt = g.steps.filter(s => s.ok).length;
  return `
    <div id="sandbox-walkthrough-bar" class="p-3 rounded-xl bg-teal-500/10 border border-teal-500/35 text-xs space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-mono text-[10px] font-bold uppercase">Guided Walkthrough</span>
          <span class="font-bold text-white">${escapeHtml(g.title)}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="font-mono text-[11px] font-bold text-teal-300">${doneCnt}/${g.steps.length} bước</span>
          <button type="button" id="btn-toggle-sb-guide" class="min-h-[36px] px-2.5 py-1 rounded-lg bg-cad-bg border border-cad-border text-slate-300 hover:text-white font-mono text-[11px]">${showSandboxGuide ? 'Thu gọn ▴' : 'Mở dẫn từng bước ▾'}</button>
        </div>
      </div>
      ${showSandboxGuide ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
          ${g.steps.map((st, idx) => `
            <div class="p-2 rounded-lg border flex items-start gap-2 ${st.ok ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-200' : 'bg-cad-bg/85 border-cad-border text-slate-300'}">
              <span class="w-4 h-4 rounded-full font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${st.ok ? 'bg-emerald-500 text-slate-950' : 'bg-cad-elevated text-amber-300 border border-cad-border'}">${st.ok ? '✓' : idx + 1}</span>
              <span class="leading-snug">${escapeHtml(st.text)}</span>
            </div>`).join('')}
        </div>` : ''}
    </div>`;
}

function renderActiveSandboxTab() {
  if (sandboxTab === 'dc_led') return renderSandboxDcLed();
  if (sandboxTab === 'series') return renderSandboxSeriesRc();
  if (sandboxTab === 'pwm_mosfet') return renderSandboxPwmMosfet();
  if (sandboxTab === 'pullup_div') return renderSandboxPullupDiv();
  if (sandboxTab === 'rc_bode') return renderSandboxRcBode();
  return renderSandboxDecoder();
}

function renderSandboxDcLed() {
  const sim = simulateDcLed({ vSupply: sbVolt, rOhm: sbRes, ledVf: 2.0, ledMaxMa: 25 });
  const animDur = sim.electronSpeed > 0 ? Math.max(0.25, 3.2 / sim.electronSpeed).toFixed(2) : '0';
  const ledFill = sim.status === 'burned' ? '#450a0a' : sim.status === 'off' ? '#1e293b' : `rgba(52, 211, 153, ${0.25 + sim.brightness * 0.75})`;
  const glowRadius = sim.status === 'burned' || sim.status === 'off' ? 0 : Math.round(14 + sim.brightness * 28);
  const statusCls = sim.status === 'burned' ? 'bg-rose-500/15 border-rose-500/50 text-rose-200' :
                    sim.status === 'optimal' ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-200' :
                    sim.status === 'bright' ? 'bg-amber-500/15 border-cad-border text-amber-200' :
                    'bg-cad-bg border-cad-border text-slate-300';

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"> <!-- Animated SVG Circuit --> <div class="lg:col-span-7 space-y-3"> <div class="rounded-xl bg-slate-950 border border-slate-700 p-3 overflow-hidden"> <svg viewBox="0 0 540 250" class="w-full h-auto select-none"> <!-- Main closed wire loop --> <rect x="90" y="54" width="350" height="142" rx="12" fill="none" stroke="${sim.status === 'burned' ? '#ef4444' : '#334155'}" stroke-width="5" /> ${sim.electronSpeed > 0 ? `
              <rect x="90" y="54" width="350" height="142" rx="12" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="7 19" stroke-linecap="round"
                style="animation: electronFlow ${animDur}s linear infinite;" /> ` : ''}

            <!-- Battery (Left) --> <rect x="64" y="92" width="52" height="68" rx="6" fill="#1e293b" stroke="#f59e0b" stroke-width="2" /> <text x="90" y="118" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">PIN</text> <text x="90" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700" fill="#ffffff">${sim.vSupply.toFixed(1)}V</text> <text x="74" y="84" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#ef4444">+</text> <text x="74" y="176" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#34d399">−</text> <!-- Resistor (Top) --> <rect x="216" y="38" width="96" height="32" rx="5" fill="#1e293b" stroke="#fbbf24" stroke-width="2" /> <text x="264" y="58" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#fde047">R = ${formatOhm(sim.rOhm)}</text> <text x="264" y="28" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#94a3b8">Áp rơi V_R = ${sim.vRes.toFixed(2)}V</text> <!-- LED (Right) with Glow or Burned Smoke --> ${glowRadius > 0 ? `<circle cx="440" cy="125" r="${glowRadius}" fill="rgba(52,211,153,0.32)" />` : ''}
            <circle cx="440" cy="125" r="22" fill="${ledFill}" stroke="${sim.status === 'burned' ? '#ef4444' : '#34d399'}" stroke-width="2.2" /> <polygon points="431,116 449,116 440,134" fill="${sim.status === 'burned' ? '#ef4444' : '#ffffff'}" /> <line x1="431" y1="134" x2="449" y2="134" stroke="${sim.status === 'burned' ? '#ef4444' : '#ffffff'}" stroke-width="2" /> ${sim.status === 'burned' ? `
              <text x="440" y="92" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#fb7185">CHÁY LED!</text> <path d="M 432 98 Q 426 88 435 80 M 446 98 Q 454 88 446 78" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 2" /> ` : `
              <text x="470" y="122" text-anchor="start" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#34d399">LED</text> <text x="470" y="135" text-anchor="start" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">V_f=2V</text> `}

            <!-- Ground reference at bottom --> <text x="264" y="216" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#10b981">GND (0V) — Vòng mạch kín</text> </svg> </div> <div class="p-3 rounded-xl border text-xs leading-relaxed ${statusCls}" id="sb-led-msg">${escapeHtml(sim.msg)}</div> </div> <!-- Controls & Virtual DMM --> <div class="lg:col-span-5 space-y-3.5 text-xs"> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="font-mono uppercase text-amber-400 font-bold text-[11px]">Đồng hồ vạn năng ảo (Virtual DMM)</div> <div class="grid grid-cols-3 gap-2 font-mono text-center"> <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border"> <div class="text-[10px] text-slate-400">Dòng I</div> <div id="sb-dmm-i" class="text-base font-bold ${sim.status === 'burned' ? 'text-rose-400' : 'text-emerald-400'}">${sim.iMa.toFixed(1)} mA</div> </div> <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border"> <div class="text-[10px] text-slate-400">Áp trên R</div> <div class="text-base font-bold text-sky-400">${sim.vRes.toFixed(2)} V</div> </div> <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border"> <div class="text-[10px] text-slate-400">Nhiệt P_R</div> <div class="text-base font-bold text-amber-400">${sim.pResMw.toFixed(0)} mW</div> </div> </div> <div class="space-y-2 pt-1"> <div> <div class="flex justify-between mb-1"><label for="sb-volt" class="text-slate-300">Điện áp nguồn V (Volt)</label><strong class="font-mono text-amber-400">${sbVolt.toFixed(1)} V</strong></div> <input id="sb-volt" type="range" min="1.5" max="12" step="0.5" value="${sbVolt}" class="w-full accent-amber-500" /> </div> <div> <div class="flex justify-between mb-1"><label for="sb-res" class="text-slate-300">Điện trở cản dòng R (Ω)</label><strong class="font-mono text-sky-400">${formatOhm(sbRes)}</strong></div> <input id="sb-res" type="range" min="10" max="2200" step="10" value="${sbRes}" class="w-full accent-sky-500" /> </div> </div> <div class="flex flex-wrap gap-1.5 pt-1"> <button type="button" data-preset-v="5" data-preset-r="20" class="sb-preset-btn min-h-[36px] px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 font-semibold">Thử làm cháy LED (5V / 20Ω)</button> <button type="button" data-preset-v="5" data-preset-r="330" class="sb-preset-btn min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-semibold">Chuẩn 5V / 330Ω</button> <button type="button" data-preset-v="3.3" data-preset-r="150" class="sb-preset-btn min-h-[36px] px-3 py-1.5 rounded-lg bg-sky-500/15 border border-cad-border text-sky-300 font-semibold">MCU 3.3V / 150Ω</button> </div> </div> </div> </div> `;
}

function renderSandboxSeriesRc() {
  const sp = simulateSeriesParallel({ mode: spMode, vSupply: 12, r1Ohm: spR1, r2Ohm: spR2 });
  const rc = simulateRcCurve({ rK: rcSimR, cUf: rcSimC, vSupply: 5, mode: rcSimMode });
  const pathD = rc.points.map((pt, i) => {
    const x = 36 + (pt.tauMultiple / 5) * 350;
    const y = 132 - (pt.vc / 5) * 100;
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  const tau1X = 36 + (1 / 5) * 350;
  const tau1Y = 132 - (rc.vAt1Tau / 5) * 100;

  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs"> <!-- Series vs Parallel Live Comparator --> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="flex flex-wrap items-center justify-between gap-2"> <div class="font-mono uppercase text-amber-400 font-bold">Mạch Nối tiếp vs Song song (Nguồn 12V)</div> <div class="flex gap-1.5"> <button type="button" data-sp-mode="series" class="sp-mode-btn min-h-[36px] px-3 py-1.5 rounded-lg font-bold border ${spMode === 'series' ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">Nối tiếp</button> <button type="button" data-sp-mode="parallel" class="sp-mode-btn min-h-[36px] px-3 py-1.5 rounded-lg font-bold border ${spMode === 'parallel' ? 'bg-sky-500 text-slate-950 border-sky-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">Song song</button> </div> </div> <div class="grid grid-cols-2 gap-2.5"> <div><label class="text-slate-400 block mb-1">R1 (Ω)</label><input id="sp-r1" type="number" step="100" min="100" value="${spR1}" class="w-full px-2.5 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> <div><label class="text-slate-400 block mb-1">R2 (Ω)</label><input id="sp-r2" type="number" step="100" min="100" value="${spR2}" class="w-full px-2.5 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> </div> <div class="grid grid-cols-3 gap-2 font-mono text-center"> <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">R tương đương</div><strong class="text-amber-400 text-sm">${formatOhm(sp.rEq)}</strong></div> <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Dòng tổng I</div><strong class="text-emerald-400 text-sm">${sp.iTotalMa.toFixed(1)} mA</strong></div> <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Áp V1 / V2</div><strong class="text-sky-400 text-sm">${sp.v1.toFixed(1)}V / ${sp.v2.toFixed(1)}V</strong></div> </div> <div class="p-2.5 rounded-lg bg-teal-500/10 border border-cad-border text-teal-100 leading-relaxed">${escapeHtml(sp.rule)}</div> </div> <!-- Interactive RC Charge / Discharge Curve --> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="flex flex-wrap items-center justify-between gap-2"> <div class="font-mono uppercase text-purple-400 font-bold">Đồ thị Nạp / Xả Tụ điện RC (τ = R × C)</div> <div class="flex gap-1.5"> <button type="button" data-rc-mode="charge" class="rc-mode-btn min-h-[36px] px-3 py-1.5 rounded-lg font-bold border ${rcSimMode === 'charge' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">NẠP (0→5V)</button> <button type="button" data-rc-mode="discharge" class="rc-mode-btn min-h-[36px] px-3 py-1.5 rounded-lg font-bold border ${rcSimMode === 'discharge' ? 'bg-rose-500 text-white border-rose-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">XẢ (5→0V)</button> </div> </div> <div class="grid grid-cols-2 gap-2.5"> <div><label class="text-slate-400 block mb-1">R (kΩ)</label><input id="rc-sim-r" type="number" step="1" min="1" value="${rcSimR}" class="w-full px-2.5 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> <div><label class="text-slate-400 block mb-1">C (µF)</label><input id="rc-sim-c" type="number" step="10" min="1" value="${rcSimC}" class="w-full px-2.5 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> </div> <div class="rounded-lg bg-slate-950 border border-slate-700 p-2"> <svg viewBox="0 0 410 155" class="w-full h-auto select-none"> <line x1="36" y1="22" x2="36" y2="132" stroke="#475569" stroke-width="1.5" /> <line x1="36" y1="132" x2="392" y2="132" stroke="#475569" stroke-width="1.5" /> <line x1="36" y1="32" x2="392" y2="32" stroke="rgba(148,163,184,0.2)" stroke-dasharray="4 3" /> <text x="28" y="36" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#94a3b8">5V</text> <text x="28" y="135" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#94a3b8">0V</text> <path d="${pathD}" fill="none" stroke="${rcSimMode === 'charge' ? '#34d399' : '#fb7185'}" stroke-width="2.6" /> <circle cx="${tau1X.toFixed(1)}" cy="${tau1Y.toFixed(1)}" r="4" fill="#fbbf24" /> <text x="${(tau1X + 8).toFixed(1)}" y="${(tau1Y - 4).toFixed(1)}" font-family="JetBrains Mono, monospace" font-size="9" fill="#fde047">1τ = ${rc.tauSec.toFixed(2)}s (${rc.vAt1Tau.toFixed(2)}V)</text> <text x="386" y="147" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#94a3b8">5τ = ${(rc.tauSec * 5).toFixed(2)}s (≈100%)</text> </svg> </div> </div> </div> `;
}

function renderSandboxPwmMosfet() {
  const sim = simulatePwmMosfet({ vSupply: 12, dutyPct: pwmDuty, freqHz: pwmFreq, hasFlyback: pwmFlyback, mosfetType: pwmMosType });
  // Build 3 cycles of PWM square wave SVG path
  const cycW = 110;
  let d = 'M 36 112';
  for (let c = 0; c < 3; c++) {
    const x0 = 36 + c * cycW;
    const onW = (sim.duty / 100) * cycW;
    if (sim.duty === 0) {
      d += ` L ${x0 + cycW} 112`;
    } else if (sim.duty === 100) {
      d += c === 0 ? ` L ${x0} 34 L ${x0 + cycW} 34` : ` L ${x0 + cycW} 34`;
    } else {
      d += ` L ${x0} 34 L ${(x0 + onW).toFixed(1)} 34 L ${(x0 + onW).toFixed(1)} 112 L ${x0 + cycW} 112`;
    }
  }
  const avgY = 112 - (sim.duty / 100) * 78;
  const alertCls = sim.status === 'ok' ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-200'
    : sim.status === 'off' ? 'bg-cad-bg border-cad-border text-slate-300'
    : 'bg-rose-500/15 border-rose-500/50 text-rose-200';

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs items-start"> <div class="lg:col-span-7 space-y-3"> <div class="rounded-xl bg-slate-950 border border-slate-700 p-3 space-y-2"> <div class="flex items-center justify-between font-mono text-[10px]"> <span class="text-sky-400 font-bold">SÓNG PWM ĐIỀU KHIỂN GATE (3.3V) • T = ${sim.periodMs.toFixed(2)} ms</span> <span class="text-amber-300">V_avg = ${sim.vAvg.toFixed(1)}V • Đỉnh Drain = ${sim.vSpike.toFixed(0)}V</span> </div> <svg viewBox="0 0 400 140" class="w-full h-auto select-none"> <line x1="36" y1="22" x2="36" y2="116" stroke="#475569" stroke-width="1.5" /> <line x1="36" y1="112" x2="380" y2="112" stroke="#475569" stroke-width="1.5" /> <text x="28" y="38" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#38bdf8">3.3V</text> <text x="28" y="115" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#94a3b8">0V</text> <line x1="36" y1="${avgY.toFixed(1)}" x2="372" y2="${avgY.toFixed(1)}" stroke="#fbbf24" stroke-width="1.4" stroke-dasharray="5 4" /> <path d="${d}" fill="none" stroke="${sim.status === 'ok' || sim.status === 'off' ? '#34d399' : '#fb7185'}" stroke-width="2.6" /> ${(!sim.hasFlyback && sim.duty > 0 && sim.duty < 100) ? `
              <path d="M ${(36 + (sim.duty / 100) * cycW).toFixed(1)} 34 L ${(36 + (sim.duty / 100) * cycW + 5).toFixed(1)} 8 L ${(36 + (sim.duty / 100) * cycW + 10).toFixed(1)} 34" fill="none" stroke="#ef4444" stroke-width="2.5" /> <text x="${(36 + (sim.duty / 100) * cycW + 16).toFixed(1)}" y="18" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fb7185">GAI ÁP +${sim.vSpike.toFixed(0)}V!</text> ` : ''}
            <text x="372" y="132" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#fbbf24">Duty ${sim.duty}% → Tốc độ quạt ≈ ${sim.duty}%</text> </svg> </div> <div id="pwm-sim-msg" class="p-3 rounded-xl border leading-relaxed ${alertCls}">${escapeHtml(sim.msg)}</div> </div> <div class="lg:col-span-5 p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3.5"> <div class="font-mono uppercase text-amber-400 font-bold text-[11px]">Bảng điều khiển Quạt 12V / 1A (PWM)</div> <div> <div class="flex justify-between mb-1"><label for="pwm-duty-in" class="text-slate-300">Duty Cycle (% thời gian BẬT)</label><strong class="font-mono text-amber-400">${pwmDuty}%</strong></div> <input id="pwm-duty-in" type="range" min="0" max="100" step="5" value="${pwmDuty}" class="w-full accent-amber-500" /> </div> <div class="grid grid-cols-2 gap-2"> <button type="button" id="btn-pwm-flyback" class="p-2.5 rounded-xl border font-bold text-center transition ${pwmFlyback ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300' : 'bg-rose-500/20 border-rose-500/50 text-rose-300'}"> Diode Flyback: ${pwmFlyback ? 'ĐANG LẮP ' : 'ĐÃ THÁO '}
          </button> <button type="button" id="btn-pwm-mos" class="p-2.5 rounded-xl border font-bold text-center transition ${pwmMosType === 'logic' ? 'bg-sky-500/15 border-cad-border text-sky-300' : 'bg-rose-500/20 border-rose-500/50 text-rose-300'}"> ${pwmMosType === 'logic' ? 'AO3400A (Logic 3.3V)' : 'IRF540N (Cần 10V )'}
          </button> </div> <div class="grid grid-cols-3 gap-2 font-mono text-center"> <div class="p-2 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Áp TB</div><strong class="text-amber-400">${sim.vAvg.toFixed(1)}V</strong></div> <div class="p-2 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Nhiệt Q1</div><strong class="${sim.pMosW > 0.5 ? 'text-rose-400' : 'text-emerald-400'}">${sim.pMosW >= 1 ? sim.pMosW.toFixed(2) + 'W' : Math.round(sim.pMosW * 1000) + 'mW'}</strong></div> <div class="p-2 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Đỉnh Drain</div><strong class="${sim.vSpike > sim.vDsMax ? 'text-rose-400' : 'text-sky-400'}">${sim.vSpike.toFixed(0)}V</strong></div> </div> </div> </div> `;
}

function renderSandboxPullupDiv() {
  const pu = simulateDividerPullup({ mode: 'pullup', vcc: 3.3, btnPressed: dpBtnPressed, hasPullup: dpHasPullup });
  const dv = simulateDividerPullup({ mode: 'divider', vcc: 12, r1K: dpR1K, r2K: dpR2K, rLoadK: dpRLoadK });
  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs"> <!-- Interactive Pull-up & Floating Noise Simulator --> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="flex flex-wrap items-center justify-between gap-2"> <div class="font-mono uppercase text-teal-400 font-bold">1. Nút nhấn Pull-up &amp; Nhiễu Thả nổi (3.3V)</div> <span id="pu-logic-badge" class="font-mono font-bold px-2.5 py-1 rounded-lg border ${
            pu.status === 'floating' ? 'bg-rose-500/20 border-rose-500/50 text-rose-300' :
            pu.status === 'high' ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300' :
            'bg-sky-500/15 border-cad-border text-sky-300'
          }">${escapeHtml(pu.logic)}</span> </div> <div class="grid grid-cols-2 gap-2.5"> <button type="button" id="btn-dp-pullup" class="p-2.5 rounded-xl border font-bold transition ${dpHasPullup ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300' : 'bg-rose-500/20 border-rose-500/50 text-rose-300'}"> Trở Pull-up 10kΩ: ${dpHasPullup ? 'CÓ ' : 'KHÔNG '}
          </button> <button type="button" id="btn-dp-press" class="p-2.5 rounded-xl border font-bold transition ${dpBtnPressed ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-panel text-slate-200 border-cad-border'}"> Nút nhấn: ${dpBtnPressed ? 'ĐANG NHẤN (0V)' : 'ĐANG NHẢ'}
          </button> </div> <div id="pu-sim-msg" class="p-3 rounded-xl border leading-relaxed ${pu.status === 'floating' ? 'bg-rose-500/15 border-rose-500/45 text-rose-200' : 'bg-cad-panel border-cad-border text-slate-200'}">${escapeHtml(pu.msg)}</div> </div> <!-- Interactive Voltage Divider Loading Effect Simulator --> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="font-mono uppercase text-amber-400 font-bold">2. Cầu phân áp 12V &amp; Hiệu ứng Sụt áp Tải (Loading Effect)</div> <div class="grid grid-cols-3 gap-2"> <div><label class="text-slate-400 block mb-1">R1 (kΩ)</label><input id="dp-r1" type="number" min="1" step="1" value="${dpR1K}" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> <div><label class="text-slate-400 block mb-1">R2 (kΩ)</label><input id="dp-r2" type="number" min="1" step="1" value="${dpR2K}" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> <div><label class="text-slate-400 block mb-1">Tải R_load (kΩ)</label><input id="dp-rl" type="number" min="1" step="10" value="${dpRLoadK}" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> </div> <div class="grid grid-cols-3 gap-2 font-mono text-center"> <div class="p-2 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Áp không tải</div><strong class="text-slate-300">${dv.vIdeal.toFixed(2)}V</strong></div> <div class="p-2 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Áp thực có tải</div><strong class="text-amber-400">${dv.vLoaded.toFixed(2)}V</strong></div> <div class="p-2 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">R_th ADC</div><strong class="${dv.rThK > 10 ? 'text-rose-400' : 'text-emerald-400'}">${dv.rThK.toFixed(1)}kΩ</strong></div> </div> <div class="flex flex-wrap gap-1.5"> <button type="button" data-dp-preset="bad" class="dp-preset-btn min-h-[36px] px-3 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 font-semibold">Thử lỗi R lớn (300k/100k, tải 100k)</button> <button type="button" data-dp-preset="good" class="dp-preset-btn min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-semibold">Chuẩn ADC (33k/10k, tải 1MΩ)</button> </div> <div class="p-2.5 rounded-lg border leading-relaxed ${dv.status === 'warn' ? 'bg-amber-500/15 border-cad-border text-amber-100' : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'}">${escapeHtml(dv.msg)}</div> </div> </div> `;
}

// ==================== V6: INTERACTIVE RC FILTER & BODE PLOT LAB ====================
function renderSandboxRcBode() {
  const sim = simulateRcFilterBode({ rOhm: bodeR, cNf: bodeCNf, mode: bodeMode, fTestHz: bodeFTest });
  const xOfF = (f) => {
    const lf = Math.log10(Math.max(sim.fMin, Math.min(sim.fMax, f)));
    const frac = (lf - Math.log10(sim.fMin)) / (Math.log10(sim.fMax) - Math.log10(sim.fMin));
    return 54 + frac * 468;
  };
  const yMag = (db) => {
    const clamped = Math.max(-60, Math.min(0, db));
    return 26 + ((-clamped) / 60) * 116; // 0dB -> 26, -60dB -> 142
  };
  const yPhase = (deg) => {
    // Lowpass: 0..-90, Highpass: +90..0 -> map [-90..+90] to [224..166]
    const clamped = Math.max(-90, Math.min(90, deg));
    return 195 - (clamped / 90) * 26;
  };

  const magPath = sim.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOfF(p.freq).toFixed(1)} ${yMag(p.db).toFixed(1)}`).join(' ');
  const phasePath = sim.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOfF(p.freq).toFixed(1)} ${yPhase(p.phaseDeg).toFixed(1)}`).join(' ');
  const fcX = xOfF(sim.fc);
  const fTestX = xOfF(sim.fTestHz);
  const fTestY = yMag(sim.atTest.db);
  const fcLabel = sim.fc >= 1000 ? `${(sim.fc / 1000).toFixed(2)} kHz` : `${sim.fc.toFixed(1)} Hz`;
  const fTestLabel = sim.fTestHz >= 1000 ? `${(sim.fTestHz / 1000).toFixed(1)} kHz` : `${sim.fTestHz} Hz`;
  const logTestVal = Math.log10(Math.max(10, Math.min(1e6, bodeFTest))).toFixed(2);

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs"> <!-- Live Bode Plot SVG (Magnitude dB + Phase deg) --> <div class="lg:col-span-7 space-y-3"> <div class="rounded-xl bg-slate-950 border border-slate-700 p-3 overflow-hidden"> <svg id="bode-plot-svg" viewBox="0 0 550 248" class="w-full h-auto select-none"> <!-- Decade vertical grid lines (10Hz..1MHz) --> ${[10, 100, 1000, 10000, 100000, 1000000].map(f => {
              const x = xOfF(f);
              const lbl = f >= 1e6 ? '1M' : f >= 1e3 ? `${f / 1000}k` : `${f}`;
              return `
                <line x1="${x.toFixed(1)}" y1="22" x2="${x.toFixed(1)}" y2="226" stroke="rgba(148,163,184,0.14)" stroke-dasharray="3 3" /> <text x="${x.toFixed(1)}" y="241" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">${lbl}Hz</text> `;
            }).join('')}

            <!-- Magnitude horizontal grid lines (0, -20, -40, -60 dB) --> ${[0, -20, -40, -60].map(db => {
              const y = yMag(db);
              return `
                <line x1="54" y1="${y.toFixed(1)}" x2="522" y2="${y.toFixed(1)}" stroke="rgba(148,163,184,0.14)" /> <text x="48" y="${(y + 3).toFixed(1)}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">${db}dB</text> `;
            }).join('')}

            <!-- -3dB reference line --> <line x1="54" y1="${yMag(-3).toFixed(1)}" x2="522" y2="${yMag(-3).toFixed(1)}" stroke="rgba(250,204,21,0.35)" stroke-dasharray="4 4" /> <!-- Divider between Magnitude & Phase --> <line x1="54" y1="154" x2="522" y2="154" stroke="rgba(148,163,184,0.3)" /> <text x="48" y="172" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#c084fc">+90°</text> <text x="48" y="198" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#94a3b8">0°</text> <text x="48" y="224" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#c084fc">-90°</text> <line x1="54" y1="195" x2="522" y2="195" stroke="rgba(148,163,184,0.16)" stroke-dasharray="2 3" /> <!-- Cut-off f_c vertical marker --> ${sim.fc >= sim.fMin && sim.fc <= sim.fMax ? `
              <line x1="${fcX.toFixed(1)}" y1="22" x2="${fcX.toFixed(1)}" y2="226" stroke="#facc15" stroke-width="1.4" stroke-dasharray="4 3" /> <circle cx="${fcX.toFixed(1)}" cy="${yMag(-3).toFixed(1)}" r="4" fill="#facc15" /> <text x="${Math.min(445, fcX + 6).toFixed(1)}" y="36" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#fde047">f_c = ${fcLabel} (−3dB)</text> ` : ''}

            <!-- Bode Magnitude & Phase Curves --> <path d="${magPath}" fill="none" stroke="#38bdf8" stroke-width="2.6" /> <path d="${phasePath}" fill="none" stroke="#c084fc" stroke-width="2.2" /> <!-- Test frequency marker --> <line x1="${fTestX.toFixed(1)}" y1="22" x2="${fTestX.toFixed(1)}" y2="150" stroke="#34d399" stroke-width="1.3" stroke-dasharray="3 2" /> <circle cx="${fTestX.toFixed(1)}" cy="${fTestY.toFixed(1)}" r="4.5" fill="#34d399" stroke="#022c22" stroke-width="1.5" /> <text x="58" y="14" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#38bdf8">BIÊN ĐỘ |H(jω)| (dB)</text> <text x="522" y="14" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#c084fc">PHA ∠H (°) • −20 dB/dec</text> </svg> </div> <div id="bode-verdict" class="p-3 rounded-xl border leading-relaxed ${sim.status === 'warn' ? 'bg-amber-500/15 border-cad-border text-amber-100' : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-100'}">${escapeHtml(sim.verdict)}</div> </div> <!-- Interactive Controls & Presets --> <div class="lg:col-span-5 p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3.5"> <div class="flex items-center justify-between gap-2"> <span class="font-mono uppercase text-sky-400 font-bold">Thiết kế Mạch lọc RC Bậc 1</span> <div class="flex gap-1.5"> <button type="button" data-bode-mode="lowpass" class="bode-mode-btn min-h-[36px] px-3 py-1.5 rounded-lg font-bold border ${bodeMode === 'lowpass' ? 'bg-sky-500 text-slate-950 border-sky-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">Low-Pass</button> <button type="button" data-bode-mode="highpass" class="bode-mode-btn min-h-[36px] px-3 py-1.5 rounded-lg font-bold border ${bodeMode === 'highpass' ? 'bg-purple-500 text-white border-purple-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">High-Pass</button> </div> </div> <div class="grid grid-cols-2 gap-2.5"> <div> <label for="bode-r-in" class="text-slate-400 block mb-1">Điện trở R (Ω)</label> <input id="bode-r-in" type="number" min="10" step="100" value="${bodeR}" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-panel border border-cad-border font-mono text-white" /> </div> <div> <label for="bode-c-in" class="text-slate-400 block mb-1">Tụ điện C (nF)</label> <input id="bode-c-in" type="number" min="1" step="10" value="${bodeCNf}" class="w-full px-2.5 py-1.5 rounded-lg bg-cad-panel border border-cad-border font-mono text-white" /> </div> </div> <div class="space-y-1"> <div class="flex justify-between font-mono"> <label for="bode-ftest-slider" class="text-slate-300">Tần số tín hiệu thử (f_test)</label> <strong class="text-emerald-400">${fTestLabel}</strong> </div> <input id="bode-ftest-slider" type="range" min="1" max="6" step="0.05" value="${logTestVal}" class="w-full accent-emerald-400" /> <div class="flex justify-between text-[10px] font-mono text-slate-500"><span>10 Hz</span><span>1 kHz</span><span>100 kHz</span><span>1 MHz</span></div> </div> <div class="grid grid-cols-3 gap-2 text-center font-mono"> <div class="p-2 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Tần số cắt f_c</div><strong id="bode-fc-out" class="text-amber-300">${fcLabel}</strong></div> <div class="p-2 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Suy hao @ f_test</div><strong id="bode-db-out" class="text-sky-300">${sim.atTest.db.toFixed(1)} dB</strong></div> <div class="p-2 rounded-lg bg-cad-panel border border-cad-border"><div class="text-[10px] text-slate-400">Lệch pha</div><strong class="text-purple-300">${sim.atTest.phaseDeg.toFixed(0)}°</strong></div> </div> <div class="space-y-1.5 pt-1"> <div class="text-[10px] font-mono uppercase text-slate-400">Mẫu thiết kế kỹ sư thực chiến:</div> <div class="flex flex-wrap gap-1.5"> <button type="button" data-bode-preset="adc" class="bode-preset-btn min-h-[36px] px-3 py-1.5 rounded-lg bg-sky-500/15 border border-cad-border text-sky-300 font-semibold">Lọc ADC (1kΩ / 100nF)</button> <button type="button" data-bode-preset="pwm" class="bode-preset-btn min-h-[36px] px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-semibold">Lọc PWM→DC (10kΩ / 100nF)</button> <button type="button" data-bode-preset="audio" class="bode-preset-btn min-h-[36px] px-3 py-1.5 rounded-lg bg-purple-500/15 border border-cad-border text-purple-300 font-semibold">Chặn DC Audio (10kΩ / 1µF HPF)</button> </div> </div> </div> </div> `;
}

function renderSandboxDecoder() {
  const colRes = decodeResistorColor4(colorBand);
  const smdRes = decodeSmdResistor(smdCodeInput);
  const capRes = decodeCapCode(capCodeInput);
  const uRes = convertUnit({ value: unitVal, fromUnit: unitFrom, group: unitGroup });
  const cHex = id => RESISTOR_COLORS.find(c => c.id === id)?.hex || '#78350f';

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs"> <!-- 4-Band Resistor Color Picker --> <div class="lg:col-span-6 p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="font-mono uppercase text-amber-400 font-bold">1. Đọc Vạch màu Điện trở cắm (4 Vạch)</div> <div class="rounded-lg bg-slate-950 border border-slate-700 p-2.5 flex items-center justify-center"> <svg viewBox="0 0 320 74" class="w-full max-w-[300px] h-auto"> <line x1="16" y1="37" x2="304" y2="37" stroke="#94a3b8" stroke-width="4" /> <rect x="68" y="16" width="184" height="42" rx="14" fill="#d6b482" stroke="#92400e" stroke-width="2" /> <rect x="96" y="16" width="16" height="42" fill="${cHex(colorBand.b1)}" /> <rect x="130" y="16" width="16" height="42" fill="${cHex(colorBand.b2)}" /> <rect x="164" y="16" width="16" height="42" fill="${cHex(colorBand.mult)}" /> <rect x="214" y="16" width="14" height="42" fill="${cHex(colorBand.tol)}" /> </svg> </div> <div class="grid grid-cols-4 gap-1.5"> ${[
            ['b1', 'Vạch 1', RESISTOR_COLORS.filter(c => c.digit !== null && c.digit > 0)],
            ['b2', 'Vạch 2', RESISTOR_COLORS.filter(c => c.digit !== null)],
            ['mult', 'Nhân 10ⁿ', RESISTOR_COLORS.filter(c => c.mult !== null)],
            ['tol', 'Sai số', RESISTOR_COLORS.filter(c => c.tol !== null)]
          ].map(([key, lbl, opts]) => `
            <div> <label class="text-[10px] text-slate-400 block mb-1">${lbl}</label> <select data-band="${key}" class="res-band-sel w-full px-1.5 py-1 rounded bg-cad-panel border border-cad-border text-[11px] text-white"> ${opts.map(o => `<option value="${o.id}" ${colorBand[key] === o.id ? 'selected' : ''}>${o.name}</option>`).join('')}
              </select> </div> `).join('')}
        </div> <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border font-mono text-center"> Giá trị: <strong class="text-base text-amber-400">${formatOhm(colRes.ohms)} ±${colRes.tolPct}%</strong> </div> </div> <!-- SMD Resistor, Ceramic Cap & Unit Converter --> <div class="lg:col-span-6 p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="font-mono uppercase text-sky-400 font-bold">2. Giải mã Trở SMD (103/4R7), Tụ (104) &amp; Đổi đơn vị</div> <div class="grid grid-cols-2 gap-2.5"> <div class="space-y-1.5"> <label for="dec-smd-in" class="text-slate-400 block">Mã điện trở dán SMD</label> <input id="dec-smd-in" type="text" value="${escapeHtml(smdCodeInput)}" placeholder="103, 472, 4R7" class="w-full px-2.5 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white uppercase" /> <div id="dec-smd-out" class="p-2 rounded bg-cad-panel border border-cad-border font-mono text-[11px]"> ${smdRes.valid ? `<strong class="text-emerald-400">${formatOhm(smdRes.ohms)}</strong><div class="text-slate-400 mt-0.5">${escapeHtml(smdRes.explain)}</div>` : `<span class="text-rose-400">${escapeHtml(smdRes.error)}</span>`}
            </div> </div> <div class="space-y-1.5"> <label for="dec-cap-in" class="text-slate-400 block">Mã tụ gốm 3 số</label> <input id="dec-cap-in" type="text" value="${escapeHtml(capCodeInput)}" placeholder="104, 105, 220" class="w-full px-2.5 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /> <div id="dec-cap-out" class="p-2 rounded bg-cad-panel border border-cad-border font-mono text-[11px]"> ${capRes.valid ? `<strong class="text-sky-400">${capRes.nf >= 1000 ? (capRes.uf).toFixed(2) + ' µF' : capRes.nf + ' nF'} (${capRes.uf} µF)</strong><div class="text-slate-400 mt-0.5">${escapeHtml(capRes.explain)}</div>` : `<span class="text-rose-400">${escapeHtml(capRes.error)}</span>`}
            </div> </div> </div> <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border space-y-2"> <div class="flex flex-wrap items-center justify-between gap-1.5"> <span class="font-bold text-slate-300">Đổi đơn vị siêu nhanh:</span> <div class="flex gap-1"> ${[['cap', 'Tụ (pF/nF/µF)'], ['curr', 'Dòng (µA/mA/A)'], ['res', 'Trở (Ω/kΩ/MΩ)']].map(([g, l]) => `
                <button type="button" data-ug="${g}" class="u-grp-btn min-h-[36px] px-2.5 py-1.5 rounded-lg border text-xs font-bold ${unitGroup === g ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-bg text-slate-400 border-cad-border'}">${l}</button> `).join('')}
            </div> </div> <div class="flex items-center gap-2 font-mono"> <input id="u-val-in" type="number" step="any" value="${unitVal}" class="w-24 px-2 py-1 rounded bg-cad-bg border border-cad-border text-white" /> <select id="u-from-sel" class="px-2 py-1 rounded bg-cad-bg border border-cad-border text-amber-300"> ${(unitGroup === 'cap' ? ['pF', 'nF', 'uF'] : unitGroup === 'curr' ? ['uA', 'mA', 'A'] : ['mOhm', 'Ohm', 'kOhm', 'MOhm']).map(u => `<option value="${u}" ${unitFrom === u ? 'selected' : ''}>${u}</option>`).join('')}
            </select> <div class="text-[11px] text-emerald-300 flex-1 truncate"> ${Object.entries(uRes).map(([k, v]) => `${Number(v.toPrecision(4))} ${k}`).join(' = ')}
            </div> </div> </div> </div> <!-- Interactive Breadboard Connectivity Explorer --> <div class="lg:col-span-12 p-4 rounded-xl bg-cad-bg border border-emerald-500/35 space-y-3"> <div class="flex flex-wrap items-center justify-between gap-2"> <div> <div class="font-mono uppercase text-emerald-400 font-bold">3. Sơ đồ Nối ngầm Bảng cắm Breadboard (Nhấp 1 lỗ để soi mạch đồng bên dưới!)</div> <p class="text-slate-400">2 thanh trên/dưới nối chạy NGANG (làm đường nguồn +5V / GND). Vùng giữa nối DỌC theo từng cột 5 lỗ và bị NGẮT ĐÔI bởi rãnh giữa!</p> </div> <span class="font-mono text-amber-300 text-[11px]">Đang soi cột: <strong>#${bbSelectedCol + 1}</strong></span> </div> <div class="rounded-xl bg-slate-950 border border-slate-700 p-3 overflow-x-auto"> <svg viewBox="0 0 640 164" class="w-full h-auto min-w-[480px] select-none"> <rect x="8" y="6" width="624" height="152" rx="10" fill="#1e293b" stroke="#475569" stroke-width="1.5" /> <!-- Top Power Rail (+) --> <line x1="28" y1="22" x2="612" y2="22" stroke="#ef4444" stroke-width="2" /> <text x="16" y="25" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#ef4444">+</text> <!-- Bottom GND Rail (-) --> <line x1="28" y1="142" x2="612" y2="142" stroke="#3b82f6" stroke-width="2" /> <text x="16" y="145" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#60a5fa">−</text> <!-- Center IC Trench --> <rect x="24" y="76" width="592" height="12" rx="3" fill="#090d14" stroke="#334155" pointer-events="none" /> <text x="320" y="85" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#94a3b8" pointer-events="none">RÃNH CÁCH LY GIỮA (ĐẶT IC NGANG QUA ĐÂY)</text> <!-- 16 Interactive Columns (Top 3 holes + Bottom 3 holes) --> ${Array.from({ length: 16 }, (_, col) => {
              const cx = 46 + col * 36;
              const isSel = col === bbSelectedCol;
              return `
                <g class="bb-col-g cursor-pointer" data-bb-col="${col}"> <rect x="${cx - 12}" y="32" width="24" height="100" fill="transparent" /> <rect x="${cx - 10}" y="34" width="20" height="38" rx="4" fill="${isSel ? 'rgba(16,185,129,0.35)' : 'transparent'}" stroke="${isSel ? '#34d399' : 'transparent'}" stroke-width="1.5" /> <rect x="${cx - 10}" y="92" width="20" height="38" rx="4" fill="transparent" /> ${[42, 53, 64].map(cy => `<circle cx="${cx}" cy="${cy}" r="3.2" fill="${isSel ? '#34d399' : '#0f172a'}" stroke="#64748b" />`).join('')}
                  ${[100, 111, 122].map(cy => `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#0f172a" stroke="#64748b" />`).join('')}
                </g> `;
            }).join('')}
          </svg> </div> </div> </div> `;
}

function renderSheetsWorkspace() {
  const sheet = SCHEMATIC_SHEETS.find(s => s.id === activeSheetId) || SCHEMATIC_SHEETS[0];
  if (!sheet.components[selectedCompId]) selectedCompId = sheet.defaultComp;
  const info = sheet.components[selectedCompId];
  const solvedMissions = sheet.missions.filter(m => appState.solvedSchMissions?.[m.id]).length;

  return `
    <div class="space-y-4"> <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"> ${SCHEMATIC_SHEETS.map(sh => {
          const act = sh.id === sheet.id;
          return `
            <button type="button" data-sheet-id="${sh.id}" class="sch-sheet-btn text-left p-3 rounded-xl border transition ${
              act ? 'bg-cad-elevated border-cad-border shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
            }"> <span class="text-[10px] font-mono font-bold text-amber-400">${sh.badge}</span> <div class="text-xs font-bold text-white mt-0.5 leading-snug">${escapeHtml(sh.title)}</div> </button> `;
        }).join('')}
      </div> <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"> <div class="lg:col-span-8 rounded-xl border border-cad-border bg-cad-panel overflow-hidden"> <div class="p-3 border-b border-cad-border bg-cad-elevated/50 flex flex-wrap items-center justify-between gap-2 text-xs"> <div class="flex flex-wrap items-center gap-1.5"> <span class="font-mono text-slate-400">Alt+Click Net:</span> ${sheet.nets.map(n => `
                <button type="button" data-sch-net="${n.id}" class="sch-net-pill min-h-[36px] px-2.5 py-1.5 rounded-lg font-mono border ${n.cls} ${activeNet === n.id ? 'ring-2 ring-sky-400' : ''}">${n.id}</button> `).join('')}
              <button type="button" id="sch-clear-net" class="min-h-[36px] px-2.5 py-1.5 rounded-lg font-mono border border-cad-border bg-cad-bg text-slate-400 hover:text-white">Bỏ chọn</button> </div> <div class="flex items-center gap-2"> <label class="inline-flex items-center gap-1 cursor-pointer text-slate-300"><input type="checkbox" id="sch-toggle-blocks" ${showBlocks ? 'checked' : ''} class="accent-sky-400" /><span>Khối</span></label> <label class="inline-flex items-center gap-1 cursor-pointer text-slate-300"><input type="checkbox" id="sch-toggle-flow" ${showFlow ? 'checked' : ''} class="accent-amber-400" /><span>Dòng</span></label> <button type="button" id="sch-theme-btn" class="min-h-[36px] px-2.5 py-1.5 rounded-lg border border-cad-border bg-cad-bg text-amber-300 font-mono">${classicBg ? 'Nền: Classic' : 'Nền: Dark'}</button> </div> </div> <!-- v16.1: Block-by-Block Schematic Reader for Beginners -->
      ${(() => {
        const blockNames = Array.from(new Set(Object.values(sheet.components || {}).map(c => c.block).filter(Boolean)));
        if (activeSchBlock !== 'all' && !blockNames.includes(activeSchBlock)) activeSchBlock = 'all';
        return `
          <div id="sch-block-filter-bar" class="px-3 py-2 border-b border-cad-border bg-cad-bg/70 flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 text-[11px]">
            <span class="font-mono text-sky-400 font-bold shrink-0">Đọc theo khối:</span>
            <button type="button" data-sch-block="all" class="sch-block-btn shrink-0 min-h-[36px] px-2.5 py-1 rounded-lg border font-semibold transition ${activeSchBlock === 'all' ? 'bg-sky-500 text-slate-950 border-sky-400' : 'bg-cad-panel border-cad-border text-slate-300 hover:text-white'}">Tất cả khối</button>
            ${blockNames.map((bn, idx) => `
              <button type="button" data-sch-block="${escapeHtml(bn)}" class="sch-block-btn shrink-0 min-h-[36px] px-2.5 py-1 rounded-lg border font-semibold transition ${activeSchBlock === bn ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-cad-panel border-cad-border text-slate-300 hover:text-white'}">${idx + 1}. ${escapeHtml(bn)}</button>
            `).join('')}
          </div>`;
      })()}
      <div id="sch-sheet-wrap"  class="${classicBg ? 'sch-sheet-classic' : 'sch-sheet-dark'} p-3 overflow-x-auto"> <svg id="sch-svg" viewBox="0 0 820 430" class="w-full h-auto min-w-[600px] select-none" role="img" aria-label="${escapeHtml(sheet.title)}">${sheet.svg}</svg> </div> </div> <div class="lg:col-span-4 space-y-4"> <div class="rounded-xl border border-cad-border bg-cad-panel p-4 space-y-3" id="sch-inspector"> ${activeNet && sheet.netInfo[activeNet] ? `
              <div class="p-2.5 rounded-lg bg-sky-500/15 border border-cad-border text-xs text-sky-200 leading-relaxed"> <strong class="font-mono text-sky-300">[Net: ${activeNet}]</strong> ${annotateGlossaryHtml(sheet.netInfo[activeNet])}
              </div> ` : ''}
            <div class="flex items-center justify-between gap-2"> <span class="text-[11px] font-mono uppercase tracking-wider text-amber-400">${escapeHtml(info.block)}</span> <span class="text-[10px] font-mono px-2 py-0.5 rounded bg-cad-bg border border-cad-border text-slate-300">Properties</span> </div> <h3 class="text-base font-bold text-white leading-snug">${escapeHtml(info.title)}</h3> <div class="space-y-2 text-xs"> <div class="p-3 rounded-xl bg-cad-bg border border-cad-border"> <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">Vai trò trong mạch</div> <p class="text-slate-200 leading-relaxed">${annotateGlossaryHtml(info.role)}</p> </div> <div class="p-3 rounded-xl bg-cad-bg border border-cad-border"> <div class="text-[10px] font-semibold uppercase tracking-wider text-sky-400 mb-1">Cơ sở lý thuyết</div> <p class="text-slate-300 leading-relaxed">${annotateGlossaryHtml(info.theory)}</p> <div class="mt-2 px-2.5 py-1.5 rounded bg-slate-900 border border-slate-700 font-mono text-[11px] text-emerald-300">${escapeHtml(info.formula)}</div> </div> <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30"> <div class="text-[10px] font-semibold uppercase tracking-wider text-rose-400 mb-1">Lỗi thường gặp</div> <p class="text-rose-200/90 leading-relaxed">${annotateGlossaryHtml(info.pitfall)}</p> </div> </div> </div> <div class="rounded-xl border border-cad-border bg-cad-panel p-4 space-y-2.5"> <div class="flex items-center justify-between"> <span class="text-xs font-mono uppercase tracking-wider text-emerald-400">Nhiệm vụ truy vết (+25 XP)</span> <span class="text-xs font-mono font-bold text-emerald-300">${solvedMissions}/${sheet.missions.length}</span> </div> <div class="space-y-2 text-xs"> ${sheet.missions.map(m => {
                const done = !!appState.solvedSchMissions?.[m.id];
                return `
                  <div class="p-2.5 rounded-xl border flex items-start gap-2 ${done ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-cad-bg border-cad-border text-slate-300'}"> <span class="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${done ? 'bg-emerald-500 text-slate-950' : 'border border-slate-600 text-slate-500'}">${done ? '' : '?'}</span> <span>${escapeHtml(m.text)}</span> </div> `;
              }).join('')}
            </div> </div> </div> </div> </div> `;
}

function renderBugHuntWorkspace() {
  const bug = SCH_BUG_HUNTS[activeBugIdx] || SCH_BUG_HUNTS[0];
  const isSolved = !!appState.solvedSchBugs?.[bug.id];
  const wrongMsg = bugWrongAttempts[bug.id];

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"> <div class="lg:col-span-4 space-y-2"> <div class="text-xs font-mono uppercase tracking-wider text-rose-400 px-1">8 Vụ án Săn lỗi Mạch (Sơ đồ thật không gợi ý!)</div> ${SCH_BUG_HUNTS.map((b, i) => {
          const solved = !!appState.solvedSchBugs?.[b.id];
          const act = i === activeBugIdx;
          return `
            <button type="button" data-bug-idx="${i}" class="bug-case-btn w-full text-left p-3 rounded-xl border transition flex items-start gap-2.5 ${
              act ? 'bg-cad-elevated border-rose-500/60 shadow' : 'bg-cad-panel border-cad-border hover:border-slate-500'
            }"> <span class="w-6 h-6 rounded-lg font-mono text-[11px] font-bold flex items-center justify-center shrink-0 ${
                solved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/15 text-rose-300 border border-rose-500/35'
              }">${solved ? '' : i + 1}</span> <div class="min-w-0"> <div class="text-xs font-bold text-white leading-snug">${escapeHtml(b.title)}</div> <div class="text-[10px] font-mono text-slate-400 mt-0.5">${b.track}</div> </div> </button> `;
        }).join('')}
      </div> <div class="lg:col-span-8 rounded-xl border border-cad-border bg-cad-panel p-5 space-y-4"> <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3"> <div> <span class="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/35">${bug.track} • PHÂN TÍCH SƠ ĐỒ THẬT</span> <h3 class="text-base sm:text-lg font-bold text-white mt-1">${escapeHtml(bug.title)}</h3> </div> ${isSolved ? '<span class="text-xs font-mono font-bold text-emerald-400 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40"> Đã bắt đúng lỗi (+45 XP)</span>' : ''}
        </div> <p class="text-xs sm:text-sm text-amber-100 bg-amber-500/10 border border-cad-border rounded-xl p-3">${escapeHtml(bug.prompt)}</p> <div class="rounded-xl border border-cad-border bg-slate-950 p-3 overflow-x-auto"> <svg id="bughunt-svg" viewBox="0 0 560 226" class="w-full h-auto min-w-[440px] select-none ${isSolved ? 'bughunt-solved' : ''}"> <rect x="6" y="6" width="548" height="214" rx="8" fill="#0b1220" stroke="#334155" stroke-width="1.5" /> <text x="280" y="30" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#94a3b8">SOI KỸ KÝ HIỆU, TÊN CHÂN &amp; THÔNG SỐ — NHẤP VÀO KHỐI CHỨA LỖI</text> ${bug.diagramSvg}
          </svg> </div> ${wrongMsg && !isSolved ? `
          <div class="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200"> <strong>Chưa đúng thủ phạm:</strong> ${escapeHtml(wrongMsg)}
          </div> ` : ''}

        ${isSolved ? `
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"> <div class="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35"> <div class="font-mono font-bold text-rose-400 mb-1">1. CHẨN ĐOÁN LỖI</div> <p class="text-slate-200 leading-relaxed">${annotateGlossaryHtml(bug.diagnosis)}</p> </div> <div class="p-3.5 rounded-xl bg-amber-500/10 border border-cad-border"> <div class="font-mono font-bold text-amber-400 mb-1">2. HẬU QUẢ VẬT LÝ</div> <p class="text-slate-200 leading-relaxed">${annotateGlossaryHtml(bug.consequence)}</p> </div> <div class="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35"> <div class="font-mono font-bold text-emerald-400 mb-1">3. CÁCH SỬA CHUẨN</div> <p class="text-slate-200 leading-relaxed">${annotateGlossaryHtml(bug.fix)}</p> </div> </div> ` : ''}
      </div> </div> `;
}

function bindStudioEvents() {
  const sec = document.getElementById('view-schematic');
  if (!sec) return;

  sec.querySelectorAll('.studio-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => { studioMode = btn.dataset.studioMode; renderSchematicView(); });
  });
  sec.querySelectorAll('.sch-sub-btn').forEach(btn => {
    btn.addEventListener('click', () => { schSubMode = btn.dataset.schSub; renderSchematicView(); });
  });

  // Sandbox events
  sec.querySelectorAll('.sb-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => { sandboxTab = btn.dataset.sbTab; renderSchematicView(); });
  });
  bindSandboxBodyEvents(sec);

  // Schematic Sheet events
  sec.querySelectorAll('.sch-sheet-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const sh = SCHEMATIC_SHEETS.find(s => s.id === btn.dataset.sheetId);
      if (!sh) return;
      activeSheetId = sh.id; selectedCompId = sh.defaultComp; activeNet = null; activeSchBlock = 'all';
      renderSchematicView();
    });
  });

  const svg = sec.querySelector('#sch-svg');
  if (svg) {
    const blocks = svg.querySelector('#sch-blocks-layer');
    const flow = svg.querySelector('#sch-flow-layer');
    if (blocks) blocks.style.display = showBlocks ? '' : 'none';
    if (flow) flow.style.display = showFlow ? '' : 'none';

    const curSheet = SCHEMATIC_SHEETS.find(s => s.id === activeSheetId) || SCHEMATIC_SHEETS[0];
    svg.querySelectorAll('.sch-comp').forEach(g => {
      const compData = curSheet.components?.[g.dataset.comp];
      const inBlock = activeSchBlock === 'all' || (compData && compData.block === activeSchBlock);
      g.style.opacity = inBlock ? '1' : '0.16';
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
    btn.addEventListener('click', () => { activeNet = activeNet === btn.dataset.schNet ? null : btn.dataset.schNet; renderSchematicView(); });
  });
  sec.querySelector('#sch-clear-net')?.addEventListener('click', () => { activeNet = null; renderSchematicView(); });
  sec.querySelector('#sch-toggle-blocks')?.addEventListener('change', e => { showBlocks = e.target.checked; const el = sec.querySelector('#sch-blocks-layer'); if (el) el.style.display = showBlocks ? '' : 'none'; });
  sec.querySelector('#sch-toggle-flow')?.addEventListener('change', e => { showFlow = e.target.checked; const el = sec.querySelector('#sch-flow-layer'); if (el) el.style.display = showFlow ? '' : 'none'; });
  sec.querySelector('#sch-theme-btn')?.addEventListener('click', () => { classicBg = !classicBg; renderSchematicView(); });
  sec.querySelector('#btn-toggle-sb-guide')?.addEventListener('click', () => { showSandboxGuide = !showSandboxGuide; renderSchematicView(); });
  sec.querySelectorAll('.sch-block-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeSchBlock = btn.dataset.schBlock || 'all';
      if (activeSchBlock !== 'all') {
        const sh = SCHEMATIC_SHEETS.find(s => s.id === activeSheetId) || SCHEMATIC_SHEETS[0];
        const firstCid = Object.keys(sh.components || {}).find(cid => sh.components[cid]?.block === activeSchBlock);
        if (firstCid) selectedCompId = firstCid;
      }
      renderSchematicView();
    });
  });

  // Bug Hunt events
  sec.querySelectorAll('.bug-case-btn').forEach(btn => {
    btn.addEventListener('click', () => { activeBugIdx = Number(btn.dataset.bugIdx); renderSchematicView(); });
  });
  const bhSvg = sec.querySelector('#bughunt-svg');
  if (bhSvg) {
    const bug = SCH_BUG_HUNTS[activeBugIdx];
    const isSolved = !!appState.solvedSchBugs?.[bug?.id];
    bhSvg.querySelectorAll('.bug-zone-g').forEach(g => {
      if (isSolved && g.dataset.zoneId === bug.bugTarget) {
        const outerRect = g.querySelector('rect');
        if (outerRect) { outerRect.setAttribute('stroke', '#10b981'); outerRect.setAttribute('stroke-width', '3'); outerRect.setAttribute('fill', 'rgba(16,185,129,0.16)'); }
      }
      g.addEventListener('click', () => {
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
          bugWrongAttempts[bug.id] = 'Khối này hoạt động đúng chuẩn! Hãy soi kỹ lại ký hiệu chân, tên Net hoặc thông số linh kiện của các khối còn lại.';
          showToast('Khối này vẫn chuẩn — hãy soi kỹ khối khác!', 'warn');
          renderSchematicView();
        }
      });
    });
  }

  // Theory Hub tabs
  sec.querySelectorAll('.theory-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTheoryTab = btn.dataset.theory;
      sec.querySelectorAll('.theory-tab-btn').forEach(b => {
        const act = b.dataset.theory === activeTheoryTab;
        b.className = `theory-tab-btn shrink-0 whitespace-nowrap min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
          act ? 'border-cad-border bg-amber-500/20 text-amber-300' : 'border-cad-border bg-cad-elevated text-slate-300 hover:text-white'
        }`;
      });
      renderTheoryTabContent();
    });
  });
}

function bindSandboxBodyEvents(root) {
  if (!root) return;
  root.querySelector('#sb-volt')?.addEventListener('input', e => { sbVolt = parseFloat(e.target.value); updateSandboxBody(); });
  root.querySelector('#sb-res')?.addEventListener('input', e => { sbRes = parseFloat(e.target.value); updateSandboxBody(); });
  root.querySelectorAll('.sb-preset-btn').forEach(b => {
    b.addEventListener('click', () => { sbVolt = parseFloat(b.dataset.presetV); sbRes = parseFloat(b.dataset.presetR); updateSandboxBody(); });
  });
  root.querySelectorAll('.sp-mode-btn').forEach(b => {
    b.addEventListener('click', () => { spMode = b.dataset.spMode; updateSandboxBody(); });
  });
  root.querySelector('#sp-r1')?.addEventListener('input', e => { spR1 = Math.max(10, parseFloat(e.target.value) || 1000); updateSandboxBody(); });
  root.querySelector('#sp-r2')?.addEventListener('input', e => { spR2 = Math.max(10, parseFloat(e.target.value) || 2000); updateSandboxBody(); });
  root.querySelectorAll('.rc-mode-btn').forEach(b => {
    b.addEventListener('click', () => { rcSimMode = b.dataset.rcMode; updateSandboxBody(); });
  });
  root.querySelector('#rc-sim-r')?.addEventListener('input', e => { rcSimR = Math.max(1, parseFloat(e.target.value) || 10); updateSandboxBody(); });
  root.querySelector('#rc-sim-c')?.addEventListener('input', e => { rcSimC = Math.max(1, parseFloat(e.target.value) || 100); updateSandboxBody(); });
  // PWM + MOSFET + Flyback events
  root.querySelector('#pwm-duty-in')?.addEventListener('input', e => { pwmDuty = Number(e.target.value); updateSandboxBody(); });
  root.querySelector('#btn-pwm-flyback')?.addEventListener('click', () => { pwmFlyback = !pwmFlyback; updateSandboxBody(); });
  root.querySelector('#btn-pwm-mos')?.addEventListener('click', () => { pwmMosType = pwmMosType === 'logic' ? 'standard' : 'logic'; updateSandboxBody(); });
  // Pull-up & Divider Loading events
  root.querySelector('#btn-dp-pullup')?.addEventListener('click', () => { dpHasPullup = !dpHasPullup; updateSandboxBody(); });
  root.querySelector('#btn-dp-press')?.addEventListener('click', () => { dpBtnPressed = !dpBtnPressed; updateSandboxBody(); });
  root.querySelector('#dp-r1')?.addEventListener('input', e => { dpDividerTested = true; dpR1K = Math.max(1, parseFloat(e.target.value) || 33); updateSandboxBody(); });
  root.querySelector('#dp-r2')?.addEventListener('input', e => { dpDividerTested = true; dpR2K = Math.max(1, parseFloat(e.target.value) || 10); updateSandboxBody(); });
  root.querySelector('#dp-rl')?.addEventListener('input', e => { dpDividerTested = true; dpRLoadK = Math.max(1, parseFloat(e.target.value) || 1000); updateSandboxBody(); });
  root.querySelectorAll('.dp-preset-btn').forEach(b => {
    b.addEventListener('click', () => {
      dpDividerTested = true;
      if (b.dataset.dpPreset === 'bad') { dpR1K = 300; dpR2K = 100; dpRLoadK = 100; }
      else { dpR1K = 33; dpR2K = 10; dpRLoadK = 1000; }
      updateSandboxBody();
    });
  });
  // V6: RC Filter & Bode Plot events
  root.querySelectorAll('.bode-mode-btn').forEach(b => {
    b.addEventListener('click', () => { bodeMode = b.dataset.bodeMode; updateSandboxBody(); });
  });
  root.querySelector('#bode-r-in')?.addEventListener('input', e => { bodeR = Math.max(10, parseFloat(e.target.value) || 1000); updateSandboxBody(); });
  root.querySelector('#bode-c-in')?.addEventListener('input', e => { bodeCNf = Math.max(0.1, parseFloat(e.target.value) || 100); updateSandboxBody(); });
  root.querySelector('#bode-ftest-slider')?.addEventListener('input', e => {
    bodeFTest = Math.round(Math.pow(10, parseFloat(e.target.value) || 3));
    updateSandboxBody();
  });
  root.querySelectorAll('.bode-preset-btn').forEach(b => {
    b.addEventListener('click', () => {
      const p = b.dataset.bodePreset;
      if (p === 'adc') { bodeMode = 'lowpass'; bodeR = 1000; bodeCNf = 100; bodeFTest = 50000; }
      else if (p === 'pwm') { bodeMode = 'lowpass'; bodeR = 10000; bodeCNf = 100; bodeFTest = 10000; }
      else if (p === 'audio') { bodeMode = 'highpass'; bodeR = 10000; bodeCNf = 1000; bodeFTest = 1000; }
      updateSandboxBody();
    });
  });

  root.querySelectorAll('.res-band-sel').forEach(sel => {
    sel.addEventListener('change', e => { colorBand[sel.dataset.band] = e.target.value; updateSandboxBody(); });
  });
  root.querySelector('#dec-smd-in')?.addEventListener('input', e => {
    smdCodeInput = e.target.value;
    const smdRes = decodeSmdResistor(smdCodeInput);
    const out = document.getElementById('dec-smd-out');
    if (out) out.innerHTML = smdRes.valid ? `<strong class="text-emerald-400">${formatOhm(smdRes.ohms)}</strong><div class="text-slate-400 mt-0.5">${escapeHtml(smdRes.explain)}</div>` : `<span class="text-rose-400">${escapeHtml(smdRes.error)}</span>`;
  });
  root.querySelector('#dec-cap-in')?.addEventListener('input', e => {
    capCodeInput = e.target.value;
    const capRes = decodeCapCode(capCodeInput);
    const out = document.getElementById('dec-cap-out');
    if (out) out.innerHTML = capRes.valid ? `<strong class="text-sky-400">${capRes.nf >= 1000 ? capRes.uf.toFixed(2) + ' µF' : capRes.nf + ' nF'} (${capRes.uf} µF)</strong><div class="text-slate-400 mt-0.5">${escapeHtml(capRes.explain)}</div>` : `<span class="text-rose-400">${escapeHtml(capRes.error)}</span>`;
  });
  root.querySelectorAll('.u-grp-btn').forEach(b => {
    b.addEventListener('click', () => {
      unitGroup = b.dataset.ug;
      unitFrom = unitGroup === 'cap' ? 'nF' : unitGroup === 'curr' ? 'mA' : 'kOhm';
      updateSandboxBody();
    });
  });
  root.querySelector('#u-val-in')?.addEventListener('input', e => { unitVal = parseFloat(e.target.value) || 0; updateSandboxBody(); });
  root.querySelector('#u-from-sel')?.addEventListener('change', e => { unitFrom = e.target.value; updateSandboxBody(); });
  root.querySelectorAll('.bb-col-g').forEach(g => {
    g.addEventListener('click', () => { bbSelectedCol = Number(g.dataset.bbCol); updateSandboxBody(); });
  });

}

function updateSandboxBody() {
  const guide = document.getElementById('sandbox-walkthrough-bar');
  if (guide) {
    guide.outerHTML = renderSandboxWalkthroughHtml();
    document.getElementById('btn-toggle-sb-guide')?.addEventListener('click', () => {
      showSandboxGuide = !showSandboxGuide;
      updateSandboxBody();
    });
  }
  const wrap = document.getElementById('sandbox-body');
  if (!wrap) return;
  wrap.innerHTML = renderActiveSandboxTab();
  bindSandboxBodyEvents(wrap);
}


const benchState = {
  get protoKind() { return protoKind; }, set protoKind(v) { protoKind = v; },
  get protoChar() { return protoChar; }, set protoChar(v) { protoChar = v; },
  get activeScopeId() { return activeScopeId; }, set activeScopeId(v) { activeScopeId = v; },
  get scopeShowBad() { return scopeShowBad; }, set scopeShowBad(v) { scopeShowBad = v; }
};
function renderBenchProtocolWorkspace() { return renderBenchWorkspaceSub(benchState); }
function bindBenchProtocolEvents() { return bindBenchEventsSub(benchState, renderSchematicView); }

function renderTheoryTabContent() {
  const container = document.getElementById('theory-content');
  if (!container) return;

  if (activeTheoryTab === 'basics') {
    const cur = BASICS_TOPICS.find(t => t.id === activeBasicTopic) || BASICS_TOPICS[0];
    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4"> <div class="lg:col-span-4 flex overflow-x-auto snap-x no-scrollbar gap-1.5 pb-1 lg:grid lg:grid-cols-1 lg:overflow-visible lg:pb-0"> ${BASICS_TOPICS.map(t => {
            const sel = t.id === cur.id;
            return `
              <button type="button" data-basic-id="${t.id}" class="basic-topic-btn min-w-[148px] shrink-0 snap-start lg:min-w-0 text-left p-2 sm:p-2.5 rounded-xl border transition flex items-center justify-between gap-2 ${
                sel ? 'bg-cad-elevated border-cad-border text-white shadow' : 'bg-cad-bg border-cad-border text-slate-300 hover:border-slate-500'
              }"> <div class="min-w-0"> <div class="text-xs font-bold truncate">${escapeHtml(t.name)}</div> <div class="text-[10px] font-mono text-slate-400 truncate">${escapeHtml(t.unit)}</div> </div> <span class="hidden sm:inline-block shrink-0 text-[9px] font-mono px-1.5 py-0.5 rounded border ${t.badgeColor}">${t.badge}</span> </button> `;
          }).join('')}
        </div> <div class="lg:col-span-8 space-y-4"> <div class="p-4 sm:p-5 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3"> <div> <span class="text-[10px] font-mono px-2 py-0.5 rounded border ${cur.badgeColor}">${cur.badge}</span> <h4 class="text-lg font-bold text-white mt-1">${escapeHtml(cur.name)}</h4> </div> <span class="text-xs font-mono text-slate-400 bg-cad-panel px-2.5 py-1 rounded-lg border border-cad-border">${escapeHtml(cur.unit)}</span> </div> <div class="p-3 rounded-lg bg-amber-500/10 border border-cad-border text-xs sm:text-sm text-amber-100 leading-relaxed"> <strong class="text-amber-300">Trực giác:</strong> ${annotateGlossaryHtml(cur.analogy)}
            </div> <p class="text-xs sm:text-sm text-slate-300 leading-relaxed"><strong class="text-white">Bản chất kỹ thuật:</strong> ${annotateGlossaryHtml(cur.physics)}</p> <ul class="space-y-1.5 text-xs sm:text-sm text-slate-300"> ${cur.uses.map(u => `<li class="flex items-start gap-2"><span class="text-emerald-400 font-bold">•</span><span>${annotateGlossaryHtml(u)}</span></li>`).join('')}
            </ul> <div class="p-2.5 rounded-lg bg-cad-panel border border-slate-700 font-mono text-xs text-emerald-300">${escapeHtml(cur.formula)}</div> </div> ${renderTechDiagramCard(getTheoryDiagram(cur.id))} <div class="p-4 rounded-xl bg-cad-bg border border-emerald-500/35 space-y-3"> <div class="flex flex-wrap items-center justify-between gap-2"> <div> <div class="text-[11px] font-mono uppercase text-emerald-400">Mô phỏng phối hợp: MCU 3.3V kích MOSFET Quạt 12V</div> <p class="text-xs text-slate-400 mt-0.5">Nhấn nút đổi mức logic GPIO xem dòng chảy qua R_gate, N-MOSFET và Quạt 12V.</p> </div> <button type="button" id="toggle-mosfet-btn" class="px-3.5 py-2 rounded-lg text-xs font-mono font-bold transition border ${
                mosfetGateHigh ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-elevated text-slate-200 border-cad-border'
              }">${mosfetGateHigh ? 'GPIO = 3.3V (BẬT)' : 'GPIO = 0V (TẮT)'}</button> </div> <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-[11px]"> <div class="p-2 rounded-lg border ${mosfetGateHigh ? 'border-sky-400 bg-sky-500/15' : 'border-cad-border bg-cad-panel'}"><div class="text-sky-300 font-bold">STM32 GPIO</div><div class="text-[10px] mt-0.5">${mosfetGateHigh ? '3.3V HIGH' : '0V LOW'}</div></div> <div class="p-2 rounded-lg border ${mosfetGateHigh ? 'border-amber-400 bg-amber-500/15' : 'border-cad-border bg-cad-panel'}"><div class="text-amber-300 font-bold">R_G 100Ω + 10k</div><div class="text-[10px] mt-0.5">Hạn dòng &amp; Kéo tắt</div></div> <div class="p-2 rounded-lg border ${mosfetGateHigh ? 'border-emerald-400 bg-emerald-500/20' : 'border-cad-border bg-cad-panel'}"><div class="text-white font-bold">AO3400A (N-MOS)</div><div class="text-[10px] mt-0.5 ${mosfetGateHigh ? 'text-emerald-300 font-bold' : 'text-rose-300'}">${mosfetGateHigh ? 'DẪN BÃO HÒA' : 'NGẮT (Hở)'}</div></div> <div class="p-2 rounded-lg border ${mosfetGateHigh ? 'border-emerald-400 bg-emerald-500/15' : 'border-cad-border bg-cad-panel'}"><div class="text-white font-bold">Quạt 12V + D_FB</div><div class="text-[10px] mt-0.5 ${mosfetGateHigh ? 'text-emerald-300 font-bold' : 'text-slate-400'}">${mosfetGateHigh ? 'QUAY (0.5A)' : 'DỪNG (0A)'}</div></div> </div> </div> </div> </div> `;
    container.querySelectorAll('.basic-topic-btn').forEach(btn => {
      btn.addEventListener('click', () => { activeBasicTopic = btn.dataset.basicId; renderTheoryTabContent(); });
    });
    container.querySelector('#toggle-mosfet-btn')?.addEventListener('click', () => { mosfetGateHigh = !mosfetGateHigh; renderTheoryTabContent(); });
    container.querySelectorAll('.btn-zoom-diagram').forEach(btn => {
      btn.addEventListener('click', () => openDiagramLightbox(btn.dataset.zoomDiagram));
    });
  } else if (activeTheoryTab === 'atlas') {
    const allDiagrams = Object.values(TECH_DIAGRAMS);
    const list = activeAtlasGroup === 'all' ? allDiagrams : allDiagrams.filter(d => d.group === activeAtlasGroup);
    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 class="text-sm sm:text-base font-bold text-white">Atlas Bản vẽ Kỹ thuật &amp; Lỗi Sản xuất (${list.length}/${allDiagrams.length} sơ đồ vector)</h4>
          <p class="text-xs text-slate-400 mt-0.5">Toàn bộ sơ đồ vẽ chuẩn CAD/Datasheet sắc nét trên mọi màn hình Retina — chạm "Phóng to" để xem toàn màn hình.</p>
        </div>
        <div class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 w-full sm:w-auto">
          ${DIAGRAM_GROUPS.map(g => `
            <button type="button" data-atlas-group="${g.id}" class="atlas-group-btn shrink-0 whitespace-nowrap min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              activeAtlasGroup === g.id ? 'bg-sky-500/20 text-sky-300 border-sky-400/50' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'
            }">${escapeHtml(g.label)}</button>
          `).join('')}
        </div>
      </div>
      <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
        ${list.map(d => renderTechDiagramCard(d)).join('')}
      </div>
    `;
    container.querySelectorAll('.atlas-group-btn').forEach(b => {
      b.addEventListener('click', () => {
        activeAtlasGroup = b.dataset.atlasGroup;
        renderTheoryTabContent();
      });
    });
    container.querySelectorAll('.btn-zoom-diagram').forEach(btn => {
      btn.addEventListener('click', () => openDiagramLightbox(btn.dataset.zoomDiagram));
    });
  } else if (activeTheoryTab === 'datasheet') {
    const ds = DATASHEET_LAB.find(d => d.id === activeDatasheetId) || DATASHEET_LAB[0];
    if (activeDatasheetRowIdx >= ds.rows.length) activeDatasheetRowIdx = 0;
    const activeRow = ds.rows[activeDatasheetRowIdx] || ds.rows[0];
    const lvlBadgeText = activeRow.level === 'danger' ? 'NGUY HIỂM / ABSOLUTE MAX' : activeRow.level === 'warn' ? 'BẪY THIẾT KẾ CẦN CHÚ Ý' : 'CHUẨN KỸ SƯ THỰC CHIẾN';
    const lvlBadgeCls = activeRow.level === 'danger'
      ? 'bg-rose-500/20 text-rose-300 border-rose-500/45'
      : activeRow.level === 'warn'
        ? 'bg-amber-500/20 text-amber-300 border-amber-400/45'
        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/45';

    container.innerHTML = `
      <div class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5"> ${DATASHEET_LAB.map(d => `
          <button type="button" data-ds-id="${d.id}" class="ds-sel-btn shrink-0 whitespace-nowrap min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
            d.id === ds.id ? 'bg-sky-500/20 border-sky-400 text-sky-200' : 'bg-cad-bg border-cad-border text-slate-300 hover:text-white'
          }">${escapeHtml(d.part)}</button> `).join('')}
      </div>
      <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-cad-border pb-3">
          <div>
            <span class="text-[10px] font-mono text-amber-400 uppercase">Datasheet Interactive Annotator • ${escapeHtml(ds.category)}</span>
            <h4 class="text-base font-bold text-white mt-0.5">${escapeHtml(ds.part)}</h4>
          </div>
          <span class="text-xs text-slate-400 max-w-md">${escapeHtml(ds.summary)}</span>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <!-- Interactive Parameter Table -->
          <div id="ds-interactive-table" class="lg:col-span-7 space-y-2">
            <div class="text-[11px] font-mono uppercase tracking-wider text-sky-400">Chạm vào từng thông số để soi ý nghĩa thực chiến:</div>
            <div class="rounded-xl border border-cad-border overflow-hidden divide-y divide-cad-border">
              ${ds.rows.map((r, idx) => {
                const isSel = idx === activeDatasheetRowIdx;
                const badge = r.level === 'danger' ? 'text-rose-300' : r.level === 'warn' ? 'text-amber-300' : 'text-emerald-300';
                return `
                  <button type="button" data-ds-row="${idx}" class="ds-param-cell w-full min-h-[48px] text-left px-3.5 py-2.5 flex items-center justify-between gap-3 transition ${
                    isSel ? 'bg-amber-500/15 ring-1 ring-inset ring-amber-400/60' : 'bg-cad-panel hover:bg-cad-elevated'
                  }">
                    <div class="min-w-0">
                      <div class="flex items-center gap-2">
                        ${r.symbol ? `<span class="px-1.5 py-0.5 rounded bg-cad-bg border border-cad-border font-mono text-[10px] font-bold text-sky-300 shrink-0">${escapeHtml(r.symbol)}</span>` : ''}
                        <span class="text-xs font-bold text-white truncate">${escapeHtml(r.key)}</span>
                      </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <span class="font-mono text-xs font-bold ${badge} tabular-nums text-right">${escapeHtml(r.val)}</span>
                      <span class="text-slate-500 text-xs">${isSel ? '●' : '›'}</span>
                    </div>
                  </button>`;
              }).join('')}
            </div>
          </div>
          <!-- Live Practical Meaning Annotator + Jump to Tab 4 Calculator -->
          <div id="ds-annotator-panel" class="lg:col-span-5 p-4 rounded-xl bg-cad-panel border border-amber-400/45 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="px-2 py-0.5 rounded-full border font-mono text-[10px] font-bold ${lvlBadgeCls}">${lvlBadgeText}</span>
              ${activeRow.symbol ? `<span class="font-mono text-xs font-bold text-sky-300">${escapeHtml(activeRow.symbol)}</span>` : ''}
            </div>
            <div>
              <div class="text-xs font-bold text-white">${escapeHtml(activeRow.key)}</div>
              <div class="font-mono text-sm font-bold text-amber-300 mt-0.5">${escapeHtml(activeRow.val)}</div>
            </div>
            <p class="text-xs text-slate-200 leading-relaxed">${annotateGlossaryHtml(activeRow.note)}</p>
            ${activeRow.practical ? `
              <div class="p-3 rounded-lg bg-sky-500/10 border border-sky-400/35 text-xs text-sky-100 leading-relaxed">
                <strong class="text-sky-300">Áp dụng thực chiến PCB:</strong> ${annotateGlossaryHtml(activeRow.practical)}
              </div>` : ''}
            ${activeRow.calcSub ? `
              <button type="button" id="btn-ds-jump-calc" data-calc-sub="${escapeHtml(activeRow.calcSub)}" class="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition">
                <i data-lucide="calculator" class="w-4 h-4"></i>
                <span>Mở máy tính ${escapeHtml(activeRow.calcLabel || 'Tab 4')} →</span>
              </button>` : ''}
          </div>
        </div>
      </div> `;
    container.querySelectorAll('.ds-sel-btn').forEach(b => b.addEventListener('click', () => {
      activeDatasheetId = b.dataset.dsId;
      activeDatasheetRowIdx = 0;
      renderTheoryTabContent();
      if (window.lucide) lucide.createIcons();
    }));
    container.querySelectorAll('.ds-param-cell').forEach(b => b.addEventListener('click', () => {
      activeDatasheetRowIdx = Number(b.dataset.dsRow) || 0;
      renderTheoryTabContent();
      if (window.lucide) lucide.createIcons();
    }));
    container.querySelector('#btn-ds-jump-calc')?.addEventListener('click', (e) => {
      const sub = e.currentTarget.dataset.calcSub;
      switchView('calculators', sub || 'tab:thermal');
    });
  } else if (activeTheoryTab === 'bringup') {
    const wf = SCOPE_WAVEFORMS.find(w => w.id === activeScopeId) || SCOPE_WAVEFORMS[0];
    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4"> <div class="lg:col-span-7 p-4 rounded-xl bg-cad-bg border border-cad-border space-y-3"> <div class="flex flex-wrap items-center justify-between gap-2"> <div class="text-xs font-mono uppercase tracking-wider text-sky-400">Phòng Lab Dạng sóng Oscilloscope</div> <div class="flex items-center gap-1.5"> <button type="button" id="scope-good-btn" class="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold border ${!scopeShowBad ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">${escapeHtml(wf.goodLabel)}</button> <button type="button" id="scope-bad-btn" class="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold border ${scopeShowBad ? 'bg-rose-500 text-white border-rose-400' : 'bg-cad-panel text-slate-300 border-cad-border'}">${escapeHtml(wf.badLabel)}</button> </div> </div> <div class="flex flex-wrap gap-1.5"> ${SCOPE_WAVEFORMS.map(w => `
              <button type="button" data-wf-id="${w.id}" class="wf-sel-btn min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border ${
                w.id === wf.id ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-cad-panel border-cad-border text-slate-400 hover:text-white'
              }">${escapeHtml(w.title)}</button> `).join('')}
          </div> <div class="rounded-xl bg-slate-950 border border-slate-700 p-2 overflow-hidden"> <svg viewBox="0 0 460 165" class="w-full h-auto select-none"> <defs><pattern id="scope-graticule" width="40" height="30" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 30" fill="none" stroke="rgba(56,189,248,0.14)" stroke-width="1"/></pattern></defs> <rect x="0" y="0" width="460" height="165" fill="url(#scope-graticule)" /> <line x1="0" y1="84" x2="460" y2="84" stroke="rgba(148,163,184,0.28)" stroke-dasharray="4 4" /> ${wf.vIhY ? `<line x1="10" y1="${wf.vIhY}" x2="450" y2="${wf.vIhY}" stroke="rgba(250,204,21,0.45)" stroke-dasharray="5 3" /><text x="446" y="${wf.vIhY - 4}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" fill="#fde047">V_IH / Ngưỡng</text>` : ''}
              <path d="${scopeShowBad ? wf.badPath : wf.goodPath}" fill="none" stroke="${scopeShowBad ? '#fb7185' : '#34d399'}" stroke-width="2.6" stroke-linejoin="round" /> <text x="12" y="16" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="${scopeShowBad ? '#fb7185' : '#34d399'}">CH1 • ${scopeShowBad ? 'DẠNG SÓNG LỖI' : 'DẠNG SÓNG CHUẨN'}</text> </svg> </div> <div class="p-3 rounded-lg text-xs leading-relaxed ${scopeShowBad ? 'bg-rose-500/10 border border-rose-500/30 text-rose-100' : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-100'}"> <strong>Phân tích:</strong> ${annotateGlossaryHtml(scopeShowBad ? wf.badDesc : wf.goodDesc)}
            <div class="mt-1.5 text-amber-300"><strong>Cách khắc phục:</strong> ${annotateGlossaryHtml(wf.fix)}</div> </div> </div> <div class="lg:col-span-5 p-4 rounded-xl bg-cad-bg border border-cad-border space-y-2.5"> <div class="text-xs font-mono uppercase tracking-wider text-emerald-400">Quy trình Board Bring-up 6 Bước</div> <div class="space-y-2"> ${BRINGUP_STEPS.map(s => `
              <div class="p-2.5 rounded-lg bg-cad-panel border border-cad-border flex items-start gap-2.5 text-xs"> <span class="font-mono font-bold text-amber-400 shrink-0">${s.num}</span> <div><div class="font-bold text-white">${escapeHtml(s.title)}</div><p class="text-slate-400 mt-0.5 leading-relaxed">${annotateGlossaryHtml(s.desc)}</p></div> </div> `).join('')}
          </div> </div> </div> `;
    container.querySelector('#scope-good-btn')?.addEventListener('click', () => { scopeShowBad = false; renderTheoryTabContent(); });
    container.querySelector('#scope-bad-btn')?.addEventListener('click', () => { scopeShowBad = true; renderTheoryTabContent(); });
    container.querySelectorAll('.wf-sel-btn').forEach(b => b.addEventListener('click', () => { activeScopeId = b.dataset.wfId; renderTheoryTabContent(); }));
  } else if (activeTheoryTab === 'math') {
    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs"> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-2.5"> <div class="font-mono uppercase text-sky-400 font-bold">1. Cầu phân áp &amp; Trở kháng ADC</div> <div class="grid grid-cols-3 gap-2"> <div><label for="vd-vin" class="text-slate-400 block mb-1">V_in (V)</label><input id="vd-vin" type="number" step="0.1" value="12" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> <div><label for="vd-r1" class="text-slate-400 block mb-1">R1 (kΩ)</label><input id="vd-r1" type="number" step="0.5" value="30" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> <div><label for="vd-r2" class="text-slate-400 block mb-1">R2 (kΩ)</label><input id="vd-r2" type="number" step="0.5" value="10" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> </div> <div id="vd-out-box" class="p-2.5 rounded-lg bg-cad-panel border border-cad-border font-mono space-y-1"></div> </div> <div class="p-4 rounded-xl bg-cad-bg border border-emerald-500/35 space-y-2.5"> <div class="font-mono uppercase text-emerald-400 font-bold">2. Điện trở hạn dòng LED (E24)</div> <div class="grid grid-cols-3 gap-2"> <div><label for="led-vcc" class="text-slate-400 block mb-1">V_CC (V)</label><input id="led-vcc" type="number" step="0.1" value="3.3" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> <div><label for="led-vf" class="text-slate-400 block mb-1">V_f (V)</label><input id="led-vf" type="number" step="0.1" value="2.0" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> <div><label for="led-ma" class="text-slate-400 block mb-1">I (mA)</label><input id="led-ma" type="number" step="1" value="5" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> </div> <div id="led-out-box" class="p-2.5 rounded-lg bg-cad-panel border border-cad-border font-mono space-y-1"></div> </div> <div class="p-4 rounded-xl bg-cad-bg border border-cad-border space-y-2.5"> <div class="font-mono uppercase text-purple-400 font-bold">3. Mạch lọc RC &amp; Trễ Reset</div> <div class="grid grid-cols-2 gap-2"> <div><label for="rc-r" class="text-slate-400 block mb-1">R (kΩ)</label><input id="rc-r" type="number" step="0.5" value="10" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> <div><label for="rc-c" class="text-slate-400 block mb-1">C (nF)</label><input id="rc-c" type="number" step="10" value="100" class="w-full px-2 py-1.5 rounded bg-cad-panel border border-cad-border font-mono text-white" /></div> </div> <div id="rc-out-box" class="p-2.5 rounded-lg bg-cad-panel border border-cad-border font-mono space-y-1"></div> </div> </div> `;
    const runMath = () => {
      const vd = computeVoltageDivider({ vin: document.getElementById('vd-vin')?.value, r1K: document.getElementById('vd-r1')?.value, r2K: document.getElementById('vd-r2')?.value });
      const vdEl = document.getElementById('vd-out-box');
      if (vdEl) {
        const warn = vd.vout > 3.3 ? '<span class="text-rose-400">Vượt 3.3V — nguy hiểm ADC!</span>' : vd.rthK > 10 ? '<span class="text-amber-300">R_th > 10kΩ — thêm tụ 10nF!</span>' : '<span class="text-emerald-400">Đạt chuẩn STM32 ADC 3.3V</span>';
        vdEl.innerHTML = `<div class="text-emerald-300 font-bold">V_out = ${vd.vout.toFixed(2)} V • R_th = ${vd.rthK.toFixed(2)} kΩ</div><div class="text-slate-400">I = ${vd.currMa.toFixed(2)} mA • P = ${vd.pMw.toFixed(1)} mW</div><div>${warn}</div>`;
      }
      const led = computeLedResistor({ vcc: document.getElementById('led-vcc')?.value, vf: document.getElementById('led-vf')?.value, mA: document.getElementById('led-ma')?.value });
      const ledEl = document.getElementById('led-out-box');
      if (ledEl) ledEl.innerHTML = led.valid ? `<div class="text-emerald-300 font-bold">R tính = ${Math.round(led.rCalc)} Ω → E24: <span class="text-amber-300">${formatOhm(led.rStd)}</span></div><div class="text-slate-400">I thực ≈ ${led.iActualMa.toFixed(2)} mA • P ≈ ${led.pMw.toFixed(1)} mW</div>` : `<div class="text-rose-400">${led.error}</div>`;
      const rc = computeRcFilter({ rK: document.getElementById('rc-r')?.value, cNf: document.getElementById('rc-c')?.value });
      const rcEl = document.getElementById('rc-out-box');
      if (rcEl) rcEl.innerHTML = `<div class="text-purple-300 font-bold">τ = ${rc.tauMs.toFixed(2)} ms • t(90%) = ${rc.t90Ms.toFixed(2)} ms</div><div class="text-sky-300">f_c (−3dB) = ${rc.fcHz >= 1000 ? (rc.fcHz / 1000).toFixed(2) + ' kHz' : rc.fcHz.toFixed(1) + ' Hz'}</div>`;
    };
    ['vd-vin', 'vd-r1', 'vd-r2', 'led-vcc', 'led-vf', 'led-ma', 'rc-r', 'rc-c'].forEach(id => document.getElementById(id)?.addEventListener('input', runMath));
    runMath();
  } else if (activeTheoryTab === 'glossary') {
    const cats = [['all', `Tất cả (${GLOSSARY_TERMS.length})`], ['basic', 'Điện & Đo lường'], ['analog', 'Analog & Nguồn'], ['comm', 'Giao tiếp MCU'], ['altium', 'SMD & Altium'], ['highspeed', 'SI/PI & Debug']];
    container.innerHTML = `
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3"> <div class="flex flex-wrap gap-1.5"> ${cats.map(([cid, clabel]) => `<button type="button" data-gcat="${cid}" class="glossary-cat-btn min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${activeGlossaryCat === cid ? 'bg-sky-500/20 text-sky-300 border-cad-border' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'}">${clabel}</button>`).join('')}
        </div> <div class="relative w-full md:w-72"> <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i> <input id="glossary-search-input" type="text" value="${escapeHtml(glossaryQuery)}" placeholder="Tra: Hot Loop, θ_JA, CC1, Kelvin..." class="w-full pl-9 pr-3 py-1.5 rounded-lg bg-cad-bg border border-cad-border text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400" /> </div> </div> <div id="glossary-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"></div> `;
    renderGlossaryGrid();
    document.getElementById('glossary-search-input')?.addEventListener('input', e => { glossaryQuery = e.target.value; renderGlossaryGrid(); });
    container.querySelectorAll('.glossary-cat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeGlossaryCat = btn.dataset.gcat;
        container.querySelectorAll('.glossary-cat-btn').forEach(b => {
          const act = b.dataset.gcat === activeGlossaryCat;
          b.className = `glossary-cat-btn min-h-[36px] px-3 py-1.5.5 rounded-lg text-xs font-semibold border transition ${act ? 'bg-sky-500/20 text-sky-300 border-cad-border' : 'bg-cad-bg text-slate-300 border-cad-border hover:text-white'}`;
        });
        renderGlossaryGrid();
      });
    });
  } else if (activeTheoryTab === 'mcu') {
    const goals = [['all', 'Tất cả'], ['beginner', 'Nhập môn'], ['iot', 'IoT Wi-Fi'], ['industrial', 'Công nghiệp'], ['lowpower', 'Pin siêu lâu']];
    const list = MCU_FAMILIES.filter(m => activeMcuGoal === 'all' || m.goal === activeMcuGoal);
    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2"> <h4 class="text-sm font-bold text-white">So sánh 5 họ Vi điều khiển (MCU) phổ biến nhất</h4> <div class="flex flex-wrap gap-1.5">${goals.map(([gid, lbl]) => `<button type="button" data-mcugoal="${gid}" class="mcu-goal-btn min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border ${activeMcuGoal === gid ? 'bg-amber-500/20 text-amber-300 border-cad-border' : 'bg-cad-bg text-slate-300 border-cad-border'}">${lbl}</button>`).join('')}</div> </div> <div class="overflow-x-auto rounded-xl border border-cad-border"> <table class="w-full text-left text-xs border-collapse"> <thead class="bg-cad-elevated text-slate-300 uppercase font-mono"><tr><th class="py-2.5 px-3">Họ MCU</th><th class="py-2.5 px-3">Áp</th><th class="py-2.5 px-3">PCB</th><th class="py-2.5 px-3">Điểm mạnh</th></tr></thead> <tbody class="divide-y divide-cad-border bg-cad-bg text-slate-300"> ${list.map(m => `<tr><td class="py-2.5 px-3 font-semibold text-white whitespace-nowrap">${escapeHtml(m.name)}</td><td class="py-2.5 px-3 font-mono text-amber-300 whitespace-nowrap">${escapeHtml(m.volt)}</td><td class="py-2.5 px-3 whitespace-nowrap"><span class="px-2 py-0.5 rounded bg-cad-panel border border-cad-border font-mono text-emerald-300">${escapeHtml(m.pcbLevel)}</span></td><td class="py-2.5 px-3 leading-relaxed">${escapeHtml(m.strength)}</td></tr>`).join('')}
          </tbody> </table> </div> <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">${MCU_PINS_TABLE.map(([g, p, d]) => `<div class="p-3 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="flex items-center justify-between gap-2"><span class="text-xs font-bold text-white">${g}</span><span class="text-[11px] font-mono text-sky-400">${p}</span></div><p class="text-xs text-slate-400 leading-relaxed">${d}</p></div>`).join('')}</div> `;
    container.querySelectorAll('.mcu-goal-btn').forEach(b => b.addEventListener('click', () => { activeMcuGoal = b.dataset.mcugoal; renderTheoryTabContent(); }));
  } else {
    container.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs"> <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-amber-400 font-bold">BƯỚC 1</div><div class="font-semibold text-white">Title Block &amp; Khối</div><p class="text-slate-400">Xem Rev, trang Top Sheet và chia mạch thành 4 khối chức năng.</p></div> <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-rose-400 font-bold">BƯỚC 2</div><div class="font-semibold text-white">Vẽ Cây nguồn</div><p class="text-slate-400">Lần từ cổng vào qua cầu chì, Buck/LDO tới mọi nhánh 5V/3.3V và tính công suất nhiệt.</p></div> <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-sky-400 font-bold">BƯỚC 3</div><div class="font-semibold text-white">Soi IC trung tâm</div><p class="text-slate-400">Kiểm tra 4 yếu tố sống còn: Nguồn + 100nF, Clock/Thạch anh, nRST và BOOT.</p></div> <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-purple-400 font-bold">BƯỚC 4</div><div class="font-semibold text-white">Truy vết Bus</div><p class="text-slate-400">Kiểm tra chéo UART (TX↔RX), Pull-up I2C, CC 5.1kΩ USB-C và khớp mức áp logic.</p></div> <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border space-y-1"><div class="font-mono text-emerald-400 font-bold">BƯỚC 5</div><div class="font-semibold text-white">Bảo vệ &amp; DNP</div><p class="text-slate-400">Soát chống ngược cực, TVS ESD, Diode Flyback, No ERC và linh kiện DNP.</p></div> </div> `;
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
    <div class="p-3.5 rounded-xl bg-cad-bg border border-cad-border hover:border-sky-400 transition space-y-1"> <div class="flex items-center justify-between gap-2"><span class="font-mono font-bold text-xs sm:text-sm text-amber-400">${escapeHtml(item.term)}</span><span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cad-panel border border-cad-border text-slate-400">${escapeHtml(item.cat.toUpperCase())}</span></div> <div class="text-xs font-semibold text-sky-300">${escapeHtml(item.short)}</div> <p class="text-xs text-slate-300 leading-relaxed">${escapeHtml(item.desc)}</p> </div> `).join('') : `<div class="col-span-full py-8 text-center text-sm text-slate-400">Không tìm thấy thuật ngữ phù hợp với "${escapeHtml(glossaryQuery)}".</div>`;
}
