// v12.0 Step 1: Technical Vector Diagrams & Visual Defect Atlas (20 Offline Precision CAD SVGs)
// Zero external dependencies, crisp at 3x Retina (iPhone Pro Max), Datasheet/CAD blueprint aesthetic.

import { escapeHtml } from '../store.js';

const GRID_DEFS = `
  <defs>
    <pattern id="td-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e293b" stroke-width="0.7"/>
    </pattern>
    <marker id="td-arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/>
    </marker>
    <marker id="td-arr-amb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b"/>
    </marker>
    <marker id="td-arr-em" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981"/>
    </marker>
    <marker id="td-arr-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e"/>
    </marker>
  </defs>
  <rect width="640" height="230" rx="8" fill="#0b1220"/>
  <rect width="640" height="230" rx="8" fill="url(#td-grid)"/>
`;

let _svgDefSeq = 0;
function wrapSvg(inner) {
  const uid = `td${++_svgDefSeq}`;
  const scopedDefs = GRID_DEFS
    .replaceAll('id="td-grid"', `id="${uid}-grid"`)
    .replaceAll('url(#td-grid)', `url(#${uid}-grid)`)
    .replaceAll('id="td-arr-', `id="${uid}-arr-`);
  const scopedInner = inner
    .replaceAll('url(#td-arr-', `url(#${uid}-arr-`)
    .replaceAll('url(#td-grid)', `url(#${uid}-grid)`);
  return `<svg viewBox="0 0 640 230" class="w-full h-auto block select-none" role="img">${scopedDefs}${scopedInner}</svg>`;
}

export const DIAGRAM_GROUPS = [
  { id: 'all', label: 'Tất cả (20)' },
  { id: 'basics', label: 'Nguyên lý & Linh kiện (7)' },
  { id: 'layout', label: 'PCB ĐÚNG vs SAI (6)' },
  { id: 'defects', label: 'Atlas Lỗi Hàn/SX (4)' },
  { id: 'system', label: 'Hệ thống, Pin & RF (3)' }
];

export const TECH_DIAGRAMS = {
  // ==================== NHÓM A: NGUYÊN LÝ & LINH KIỆN (7) ====================
  ohm_circuit: {
    id: 'ohm_circuit',
    group: 'basics',
    title: 'Vòng kín Định luật Ohm & Cách mắc Đồng hồ đo DMM',
    subtitle: 'Đo Áp mắc Song song (V) • Đo Dòng cắt dây mắc Nối tiếp (A)',
    takeaway: 'Dòng điện I chỉ chảy khi vòng kín từ VCC về GND. R hạn dòng LED: R = (5V − 2V) / 0.015A = 200 Ω (chọn 220 Ω).',
    svg: wrapSvg(`
      <!-- Left: Closed loop circuit -->
      <rect x="20" y="20" width="360" height="190" rx="6" fill="#0f172a" stroke="#334155" stroke-width="1.2"/>
      <text x="34" y="39" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">MẠCH VÒNG KÍN CƠ BẢN (5V → 220Ω → LED)</text>
      <!-- Battery 5V -->
      <line x1="65" y1="68" x2="65" y2="105" stroke="#ef4444" stroke-width="2.5"/>
      <line x1="49" y1="105" x2="81" y2="105" stroke="#ef4444" stroke-width="3"/>
      <line x1="56" y1="117" x2="74" y2="117" stroke="#94a3b8" stroke-width="2.5"/>
      <line x1="65" y1="117" x2="65" y2="178" stroke="#10b981" stroke-width="2.5"/>
      <text x="34" y="114" fill="#ef4444" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">5V</text>
      <!-- Top wire + Current arrow -->
      <line x1="65" y1="68" x2="150" y2="68" stroke="#ef4444" stroke-width="2.5"/>
      <line x1="88" y1="58" x2="132" y2="58" stroke="#f59e0b" stroke-width="1.8" marker-end="url(#td-arr-amb)"/>
      <text x="86" y="53" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="700">I = 13.6 mA</text>
      <!-- Resistor 220R -->
      <rect x="150" y="57" width="76" height="22" rx="3" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="188" y="72" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">R = 220Ω</text>
      <text x="188" y="95" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="9">V_R = 3.0V</text>
      <!-- Wire to LED -->
      <line x1="226" y1="68" x2="315" y2="68" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="315" y1="68" x2="315" y2="104" stroke="#38bdf8" stroke-width="2.5"/>
      <!-- LED symbol -->
      <polygon points="301,104 329,104 315,128" fill="#10b981" fill-opacity="0.35" stroke="#10b981" stroke-width="2"/>
      <line x1="301" y1="128" x2="329" y2="128" stroke="#10b981" stroke-width="2.5"/>
      <line x1="333" y1="108" x2="348" y2="98" stroke="#34d399" stroke-width="1.5" marker-end="url(#td-arr-em)"/>
      <line x1="336" y1="118" x2="351" y2="108" stroke="#34d399" stroke-width="1.5" marker-end="url(#td-arr-em)"/>
      <text x="275" y="121" text-anchor="end" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">Vf = 2.0V</text>
      <!-- Return GND -->
      <line x1="315" y1="128" x2="315" y2="178" stroke="#10b981" stroke-width="2.5"/>
      <line x1="65" y1="178" x2="315" y2="178" stroke="#10b981" stroke-width="2.5"/>
      <line x1="220" y1="188" x2="160" y2="188" stroke="#10b981" stroke-width="1.6" marker-end="url(#td-arr-em)"/>
      <text x="190" y="201" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="9.5">Dòng hồi tiếp về GND (0V)</text>

      <!-- Right: DMM Rules -->
      <rect x="398" y="20" width="222" height="90" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.3"/>
      <text x="412" y="40" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">ĐO ÁP (VOLT) — SONG SONG</text>
      <circle cx="445" cy="75" r="18" fill="#1e293b" stroke="#34d399" stroke-width="2"/>
      <text x="445" y="79" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700">V</text>
      <text x="476" y="66" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="9.5">Chạm 2 que song song</text>
      <text x="476" y="81" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="9">Nội trở 10 MΩ (An toàn)</text>
      <text x="476" y="96" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9">Đen = GND, Đỏ = Điểm đo</text>

      <rect x="398" y="120" width="222" height="90" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.3"/>
      <text x="412" y="140" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">ĐO DÒNG (AMP) — NỐI TIẾP</text>
      <circle cx="445" cy="175" r="18" fill="#1e293b" stroke="#fb7185" stroke-width="2"/>
      <text x="445" y="179" text-anchor="middle" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700">A</text>
      <text x="476" y="166" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="9.5">Cắt dây mắc nối tiếp</text>
      <text x="476" y="181" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9">CẤM chọc song song nguồn</text>
      <text x="476" y="196" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="9">(Gây ngắn mạch nổ cầu chì)</text>
    `)
  },

  smd_codes: {
    id: 'smd_codes',
    group: 'basics',
    title: 'Giải mã Điện trở SMD (3 số, 4 số, EIA-96) & Cực tính Linh kiện',
    subtitle: 'Nhận diện nhanh giá trị thực tế trên bo mạch mà không nhầm cực',
    takeaway: 'Cẩn thận bẫy cực tính: vạch màu trên Tụ Tantalum là cực DƯƠNG (+), ngược lại vạch trên Diode/Tụ hóa SMD là cực ÂM (−).',
    svg: wrapSvg(`
      <!-- 3 SMD Resistors -->
      <text x="24" y="30" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">1. ĐIỆN TRỞ SMD (0603 / 0805)</text>
      <!-- 3-digit -->
      <rect x="24" y="42" width="184" height="72" rx="6" fill="#0f172a" stroke="#334155"/>
      <rect x="44" y="54" width="16" height="32" fill="#cbd5e1"/><rect x="128" y="54" width="16" height="32" fill="#cbd5e1"/>
      <rect x="60" y="54" width="68" height="32" fill="#1e293b" stroke="#475569"/>
      <text x="94" y="75" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono,monospace" font-size="14" font-weight="700">103</text>
      <text x="116" y="103" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="10">3 số: 10 × 10³ = 10 kΩ</text>

      <!-- 4-digit -->
      <rect x="224" y="42" width="190" height="72" rx="6" fill="#0f172a" stroke="#334155"/>
      <rect x="244" y="54" width="16" height="32" fill="#cbd5e1"/><rect x="336" y="54" width="16" height="32" fill="#cbd5e1"/>
      <rect x="260" y="54" width="76" height="32" fill="#1e293b" stroke="#475569"/>
      <text x="298" y="75" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono,monospace" font-size="14" font-weight="700">4991</text>
      <text x="319" y="103" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="10">4 số 1%: 499 × 10¹ = 4.99kΩ</text>

      <!-- EIA-96 -->
      <rect x="430" y="42" width="186" height="72" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="1.2"/>
      <rect x="454" y="54" width="16" height="32" fill="#cbd5e1"/><rect x="538" y="54" width="16" height="32" fill="#cbd5e1"/>
      <rect x="470" y="54" width="68" height="32" fill="#1e293b" stroke="#38bdf8"/>
      <text x="504" y="75" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="14" font-weight="700">01C</text>
      <text x="523" y="103" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="10">EIA-96: 01(100)×C(100)=10kΩ</text>

      <!-- Polarity traps -->
      <text x="24" y="138" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">2. BẪY CỰC TÍNH PHỔ BIẾN TRÊN PCB</text>
      <!-- Diode -->
      <rect x="24" y="148" width="184" height="66" rx="6" fill="#0f172a" stroke="#334155"/>
      <rect x="52" y="160" width="84" height="24" rx="2" fill="#1e293b" stroke="#64748b"/>
      <rect x="118" y="160" width="10" height="24" fill="#cbd5e1"/>
      <text x="44" y="176" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="10">+</text>
      <text x="144" y="176" fill="#f43f5e" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">K(−)</text>
      <text x="116" y="202" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="9.5">Diode: Vạch trắng = Cathode (−)</text>

      <!-- Tantalum -->
      <rect x="224" y="148" width="190" height="66" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.2"/>
      <rect x="256" y="160" width="84" height="24" rx="2" fill="#ca8a04" stroke="#facc15"/>
      <rect x="262" y="160" width="12" height="24" fill="#78350f"/>
      <text x="246" y="176" fill="#10b981" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">+</text>
      <text x="350" y="176" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="10">−</text>
      <text x="319" y="202" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">Tantalum: Vạch nâu = DƯƠNG (+)</text>

      <!-- Electrolytic -->
      <rect x="430" y="148" width="186" height="66" rx="6" fill="#0f172a" stroke="#334155"/>
      <circle cx="508" cy="172" r="14" fill="#cbd5e1" stroke="#64748b"/>
      <path d="M 508 158 A 14 14 0 0 1 508 186 Z" fill="#1e293b"/>
      <text x="482" y="176" fill="#10b981" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">+</text>
      <text x="530" y="176" fill="#f43f5e" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">−</text>
      <text x="523" y="202" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="9.5">Tụ hóa nhôm: Nửa đen = ÂM (−)</text>
    `)
  },

  pullup_logic: {
    id: 'pullup_logic',
    group: 'basics',
    title: 'Nút nhấn Logic: Điện trở Pull-up Chuẩn vs Chân thả nổi (Floating)',
    subtitle: 'Vì sao không bao giờ được để chân GPIO đầu vào lơ lửng',
    takeaway: 'Luôn gắn R_pullup = 10 kΩ lên 3.3V (hoặc bật Pull-up nội) + tụ 100 nF chống dội cơ khí (Debounce) để mức 0/1 dứt khoát.',
    svg: wrapSvg(`
      <!-- Left: WRONG Floating -->
      <rect x="18" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.4"/>
      <text x="32" y="38" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[SAI] CHÂN THẢ NỔI (FLOATING)</text>
      <rect x="210" y="64" width="84" height="72" rx="4" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
      <text x="252" y="96" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">MCU</text>
      <text x="252" y="114" text-anchor="middle" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="9.5">GPIO_IN</text>
      <line x1="120" y1="100" x2="210" y2="100" stroke="#fb7185" stroke-width="2" stroke-dasharray="5,3"/>
      <!-- Open switch to GND -->
      <circle cx="120" cy="100" r="3.5" fill="#fb7185"/>
      <line x1="120" y1="100" x2="96" y2="128" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="120" cy="140" r="3.5" fill="#94a3b8"/>
      <line x1="120" y1="140" x2="120" y2="164" stroke="#10b981" stroke-width="2"/>
      <line x1="108" y1="164" x2="132" y2="164" stroke="#10b981" stroke-width="2"/>
      <text x="120" y="179" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="9">GND</text>
      <!-- Noise squiggle -->
      <path d="M 134 78 L 142 68 L 150 84 L 158 70 L 166 86 L 174 72 L 182 82" fill="none" stroke="#f59e0b" stroke-width="1.6"/>
      <text x="160" y="62" text-anchor="middle" fill="#fbbf24" font-family="JetBrains Mono,monospace" font-size="9">Nhiễu 50Hz nhảy 0/1 loạn!</text>
      <text x="32" y="198" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">Thả nút → dây thành ăng-ten bắt nhiễu</text>

      <!-- Right: RIGHT Pull-up + Debounce -->
      <rect x="330" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.4"/>
      <text x="344" y="38" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[ĐÚNG] PULL-UP 10kΩ + TỤ 100nF</text>
      <!-- 3.3V -->
      <text x="412" y="57" text-anchor="middle" fill="#ef4444" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">+3.3V</text>
      <line x1="412" y1="62" x2="412" y2="74" stroke="#ef4444" stroke-width="2"/>
      <rect x="401" y="74" width="22" height="32" rx="2" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8"/>
      <text x="394" y="94" text-anchor="end" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9.5">10kΩ</text>
      <line x1="412" y1="106" x2="412" y2="122" stroke="#38bdf8" stroke-width="2"/>
      <!-- Node to MCU -->
      <circle cx="412" cy="122" r="3.5" fill="#38bdf8"/>
      <line x1="412" y1="122" x2="520" y2="122" stroke="#38bdf8" stroke-width="2"/>
      <rect x="520" y="88" width="84" height="68" rx="4" fill="#1e293b" stroke="#10b981" stroke-width="1.5"/>
      <text x="562" y="118" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">MCU</text>
      <text x="562" y="136" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="9.5">HIGH=1 / LOW=0</text>
      <!-- Switch + Cap to GND -->
      <line x1="412" y1="122" x2="412" y2="136" stroke="#38bdf8" stroke-width="2"/>
      <line x1="412" y1="136" x2="394" y2="156" stroke="#cbd5e1" stroke-width="2"/>
      <line x1="412" y1="160" x2="412" y2="176" stroke="#10b981" stroke-width="2"/>
      <!-- 100nF debounce -->
      <line x1="468" y1="122" x2="468" y2="146" stroke="#38bdf8" stroke-width="1.8"/>
      <line x1="458" y1="146" x2="478" y2="146" stroke="#38bdf8" stroke-width="2.2"/>
      <line x1="458" y1="154" x2="478" y2="154" stroke="#38bdf8" stroke-width="2.2"/>
      <line x1="468" y1="154" x2="468" y2="176" stroke="#10b981" stroke-width="1.8"/>
      <text x="484" y="154" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="9">100nF</text>
      <line x1="398" y1="176" x2="482" y2="176" stroke="#10b981" stroke-width="2"/>
      <text x="440" y="191" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="9">GND (Ổn định 100%)</text>
      <text x="344" y="204" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">Thả = 3.3V (1) • Nhấn = 0V (0)</text>
    `)
  },

  mosfet_switch: {
    id: 'mosfet_switch',
    group: 'basics',
    title: 'Mạch kích MOSFET N-Channel Logic-Level & Diode Flyback',
    subtitle: 'Bộ 3 bảo vệ bắt buộc: R_gate (33Ω) + R_pulldown (100kΩ) + Diode xả xung ngược',
    takeaway: 'Thiếu Diode Flyback khi ngắt tải cảm (quạt/rơ-le/động cơ), xung áp ngược L·di/dt vọt lên hàng trăm Volt đánh thủng ngay MOSFET.',
    svg: wrapSvg(`
      <rect x="20" y="18" width="600" height="194" rx="6" fill="#0f172a" stroke="#334155" stroke-width="1.2"/>
      <!-- MCU -->
      <rect x="40" y="100" width="88" height="62" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>
      <text x="84" y="128" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">MCU 3.3V</text>
      <text x="84" y="146" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="9.5">PWM / GPIO</text>
      <!-- R_gate -->
      <line x1="128" y1="131" x2="162" y2="131" stroke="#38bdf8" stroke-width="2"/>
      <rect x="162" y="121" width="54" height="20" rx="2" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8"/>
      <text x="189" y="135" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="700">33 Ω</text>
      <text x="189" y="114" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">R_gate chống rung</text>
      <!-- R_pulldown -->
      <line x1="216" y1="131" x2="292" y2="131" stroke="#38bdf8" stroke-width="2"/>
      <circle cx="244" cy="131" r="3" fill="#38bdf8"/>
      <line x1="244" y1="131" x2="244" y2="148" stroke="#38bdf8" stroke-width="1.8"/>
      <rect x="234" y="148" width="20" height="32" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.4"/>
      <text x="228" y="168" text-anchor="end" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="8.5">100kΩ</text>
      <line x1="244" y1="180" x2="244" y2="194" stroke="#10b981" stroke-width="2"/>
      <!-- N-MOSFET box -->
      <rect x="292" y="102" width="110" height="62" rx="6" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
      <text x="347" y="124" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">N-MOSFET</text>
      <text x="347" y="140" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="9.5">AO3400A / IRLZ44</text>
      <text x="347" y="155" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">V_GS(th) &lt; 1.5V</text>
      <text x="284" y="125" text-anchor="end" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="9">G</text>
      <text x="357" y="96" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="9">D (Drain)</text>
      <text x="357" y="177" fill="#10b981" font-family="JetBrains Mono,monospace" font-size="9">S → GND</text>
      <line x1="347" y1="164" x2="347" y2="194" stroke="#10b981" stroke-width="2.5"/>
      <line x1="226" y1="194" x2="372" y2="194" stroke="#10b981" stroke-width="2.5"/>
      <!-- +12V & Inductive Load -->
      <text x="347" y="34" text-anchor="middle" fill="#ef4444" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">+12V POWER</text>
      <line x1="347" y1="40" x2="347" y2="52" stroke="#ef4444" stroke-width="2.5"/>
      <rect x="304" y="52" width="86" height="32" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8"/>
      <text x="347" y="72" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">TẢI CẢM (L)</text>
      <line x1="347" y1="84" x2="347" y2="102" stroke="#f59e0b" stroke-width="2.5"/>
      <!-- Flyback Diode parallel to load -->
      <line x1="390" y1="46" x2="462" y2="46" stroke="#ef4444" stroke-width="2"/>
      <line x1="390" y1="92" x2="462" y2="92" stroke="#f59e0b" stroke-width="2"/>
      <line x1="462" y1="46" x2="462" y2="92" stroke="#f43f5e" stroke-width="2"/>
      <polygon points="450,76 474,76 462,58" fill="#f43f5e" fill-opacity="0.35" stroke="#f43f5e" stroke-width="2"/>
      <line x1="450" y1="58" x2="474" y2="58" stroke="#f43f5e" stroke-width="2.5"/>
      <text x="484" y="64" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">Diode Flyback</text>
      <text x="484" y="79" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="9">(SS34 / 1N5819)</text>
      <text x="484" y="94" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">Xả xung ngược L·di/dt</text>
      <text x="484" y="130" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9">R_pulldown 100k giữ</text>
      <text x="484" y="144" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9">MOSFET TẮT khi MCU</text>
      <text x="484" y="158" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9">đang Reset / Boot!</text>
    `)
  },

  packages_pinout: {
    id: 'packages_pinout',
    group: 'basics',
    title: 'Kiểu vỏ SMD Thực tế: SOT-23 • SOT-223 • QFN Thermal Pad • USB-C 16P',
    subtitle: 'Quy ước đếm chân ngược chiều kim đồng hồ từ chấm Pin 1',
    takeaway: 'Luôn kiểm tra Pin 1 (chấm tròn/vát mép) và đối chiếu mặt phẳng Top View trong Datasheet trước khi gán Footprint IPC-7351.',
    svg: wrapSvg(`
      <!-- 1. SOT-23 -->
      <rect x="16" y="18" width="144" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <text x="88" y="38" text-anchor="middle" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">SOT-23 (MOSFET)</text>
      <rect x="52" y="84" width="72" height="44" rx="3" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6"/>
      <rect x="78" y="64" width="20" height="20" fill="#f59e0b"/>
      <rect x="58" y="128" width="18" height="20" fill="#f59e0b"/>
      <rect x="100" y="128" width="18" height="20" fill="#f59e0b"/>
      <text x="88" y="58" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9">3: D</text>
      <text x="67" y="162" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="9">1: G</text>
      <text x="109" y="162" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="9">2: S</text>
      <text x="88" y="196" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">AO3400 / BSS138</text>

      <!-- 2. SOT-223 -->
      <rect x="170" y="18" width="146" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <text x="243" y="38" text-anchor="middle" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">SOT-223 (AMS1117)</text>
      <rect x="200" y="86" width="86" height="46" rx="3" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6"/>
      <rect x="216" y="62" width="54" height="24" fill="#f59e0b"/>
      <rect x="206" y="132" width="14" height="20" fill="#f59e0b"/>
      <rect x="236" y="132" width="14" height="20" fill="#f59e0b"/>
      <rect x="266" y="132" width="14" height="20" fill="#f59e0b"/>
      <text x="243" y="56" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9">TAB = VOUT (2)</text>
      <text x="213" y="166" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="8.5">1:GND</text>
      <text x="243" y="166" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="8.5">2:OUT</text>
      <text x="273" y="166" text-anchor="middle" fill="#ef4444" font-family="JetBrains Mono,monospace" font-size="8.5">3:IN</text>
      <text x="243" y="196" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="8.5">Tab không phải GND!</text>

      <!-- 3. QFN + Thermal Pad -->
      <rect x="326" y="18" width="146" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <text x="399" y="38" text-anchor="middle" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">QFN + EXPOSED PAD</text>
      <rect x="357" y="66" width="84" height="84" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6"/>
      <circle cx="367" cy="76" r="3" fill="#38bdf8"/>
      <rect x="377" y="86" width="44" height="44" rx="2" fill="#b45309" stroke="#f59e0b"/>
      <circle cx="389" cy="98" r="3.2" fill="#0b1220" stroke="#fde047" stroke-width="1.2"/>
      <circle cx="409" cy="98" r="3.2" fill="#0b1220" stroke="#fde047" stroke-width="1.2"/>
      <circle cx="389" cy="118" r="3.2" fill="#0b1220" stroke="#fde047" stroke-width="1.2"/>
      <circle cx="409" cy="118" r="3.2" fill="#0b1220" stroke="#fde047" stroke-width="1.2"/>
      <text x="399" y="170" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9">Thermal Via 0.3mm</text>
      <text x="399" y="184" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">Paste 50-65% (Window)</text>
      <text x="399" y="198" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="8.5">Chấm xanh = Pin 1</text>

      <!-- 4. USB-C 16P -->
      <rect x="482" y="18" width="142" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <text x="553" y="38" text-anchor="middle" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">USB-C 16-PIN (5V)</text>
      <rect x="504" y="64" width="98" height="58" rx="6" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.8"/>
      <rect x="514" y="122" width="12" height="14" fill="#ef4444"/>
      <rect x="532" y="122" width="12" height="14" fill="#38bdf8"/>
      <rect x="550" y="122" width="12" height="14" fill="#f59e0b"/>
      <rect x="568" y="122" width="12" height="14" fill="#10b981"/>
      <text x="553" y="96" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="9.5">TYPE-C RECEPTACLE</text>
      <text x="553" y="156" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9">CC1 &amp; CC2: 2× 5.1kΩ</text>
      <text x="553" y="172" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="9">D+ / D−: 90Ω Diff Pair</text>
      <text x="553" y="196" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="8.5">Không nối chung CC1-CC2!</text>
    `)
  },

  // ==================== NHÓM B: PCB LAYOUT ĐÚNG vs SAI (6) ====================
  decoupling_compare: {
    id: 'decoupling_compare',
    group: 'layout',
    title: 'Đặt Tụ lọc Decoupling 100nF: Xa chân VDD (SAI) vs Sát chân VDD (ĐÚNG)',
    subtitle: 'Điện cảm ký sinh dây nguồn (~1 nH/mm) phá hỏng khả năng lọc xung cao tần',
    takeaway: 'Luôn đi dây nguồn: Nguồn → Pad tụ 100nF → Chân VDD của IC (khoảng cách < 3 mm), Via GND đặt ngay sát pad âm của tụ.',
    svg: wrapSvg(`
      <!-- SAI -->
      <rect x="18" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.4"/>
      <text x="32" y="38" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[SAI] TỤ XA IC (L ≈ 35 nH)</text>
      <rect x="40" y="70" width="76" height="86" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6"/>
      <text x="78" y="116" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">STM32</text>
      <circle cx="116" cy="92" r="5" fill="#ef4444"/><text x="106" y="95" text-anchor="end" fill="#fca5a5" font-family="JetBrains Mono,monospace" font-size="8">VDD</text>
      <circle cx="116" cy="134" r="5" fill="#10b981"/><text x="106" y="137" text-anchor="end" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="8">GND</text>
      <!-- Long trace loop -->
      <path d="M 116 92 L 252 92 L 252 104" fill="none" stroke="#ef4444" stroke-width="3"/>
      <path d="M 116 134 L 252 134 L 252 124" fill="none" stroke="#10b981" stroke-width="3"/>
      <rect x="236" y="102" width="32" height="22" rx="2" fill="#92400e" stroke="#f59e0b" stroke-width="1.6"/>
      <text x="252" y="117" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700">100n</text>
      <!-- Red hatched loop area -->
      <rect x="126" y="96" width="118" height="34" fill="#f43f5e" fill-opacity="0.18" stroke="#f43f5e" stroke-dasharray="4,3"/>
      <text x="185" y="116" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">Vòng cảm L lớn!</text>
      <text x="32" y="198" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">Dây dài 35mm → sụt áp treo MCU khi bật PWM</text>

      <!-- DUNG -->
      <rect x="330" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.4"/>
      <text x="344" y="38" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[ĐÚNG] SÁT CHÂN (&lt; 3mm) + VIA</text>
      <rect x="352" y="70" width="76" height="86" rx="4" fill="#1e293b" stroke="#10b981" stroke-width="1.6"/>
      <text x="390" y="116" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">STM32</text>
      <circle cx="428" cy="92" r="5" fill="#ef4444"/>
      <circle cx="428" cy="134" r="5" fill="#10b981"/>
      <!-- Short direct path -->
      <line x1="428" y1="92" x2="466" y2="92" stroke="#ef4444" stroke-width="3.5"/>
      <line x1="428" y1="134" x2="466" y2="134" stroke="#10b981" stroke-width="3.5"/>
      <rect x="454" y="96" width="24" height="34" rx="2" fill="#92400e" stroke="#f59e0b" stroke-width="1.8"/>
      <text x="466" y="116" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="8" font-weight="700">100n</text>
      <!-- Via straight to L2 GND -->
      <line x1="466" y1="134" x2="496" y2="134" stroke="#10b981" stroke-width="3"/>
      <circle cx="496" cy="134" r="6" fill="#eab308"/><circle cx="496" cy="134" r="2.5" fill="#0b1220"/>
      <text x="510" y="138" fill="#fde047" font-family="JetBrains Mono,monospace" font-size="9">Via → L2 GND</text>
      <!-- Incoming 3V3 enters cap first -->
      <line x1="466" y1="92" x2="554" y2="92" stroke="#ef4444" stroke-width="3" marker-start="url(#td-arr-amb)"/>
      <text x="524" y="83" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono,monospace" font-size="9">+3.3V qua tụ trước</text>
      <text x="344" y="198" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">Diện tích vòng cảm cực tiểu → Nguồn sạch</text>
    `)
  },

  buck_hotloop: {
    id: 'buck_hotloop',
    group: 'layout',
    title: 'Nguồn xung Buck: Tối ưu Hot Loop (di/dt cao) & Tách dây Feedback',
    subtitle: '80% lỗi nhiễu EMI nguồn xung đến từ vòng CIN → IC Buck → GND quá rộng',
    takeaway: 'Gom cực gọn vòng đỏ Hot Loop (CIN + IC + SW). Dây hồi tiếp FB (trở kháng cao) phải lấy mẫu tại đầu ra COUT và đi tránh xa nút SW & cuộn cảm L1.',
    svg: wrapSvg(`
      <rect x="20" y="18" width="600" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <!-- Hot loop highlight box -->
      <rect x="44" y="42" width="246" height="132" rx="8" fill="#f43f5e" fill-opacity="0.12" stroke="#f43f5e" stroke-width="1.8" stroke-dasharray="6,4"/>
      <text x="56" y="60" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">HOT LOOP (di/dt CAO — THU CỰC NHỎ!)</text>
      <!-- CIN -->
      <rect x="64" y="84" width="44" height="58" rx="3" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="86" y="110" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">C_IN</text>
      <text x="86" y="125" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">10µF</text>
      <!-- Buck IC -->
      <rect x="158" y="78" width="96" height="72" rx="4" fill="#1e293b" stroke="#f43f5e" stroke-width="2"/>
      <text x="206" y="110" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">BUCK IC</text>
      <text x="206" y="127" text-anchor="middle" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="9">VIN • SW • GND</text>
      <line x1="108" y1="96" x2="158" y2="96" stroke="#ef4444" stroke-width="4"/>
      <line x1="108" y1="134" x2="158" y2="134" stroke="#10b981" stroke-width="4"/>

      <!-- SW Node (short copper island) -->
      <rect x="254" y="96" width="56" height="18" rx="2" fill="#f59e0b" fill-opacity="0.3" stroke="#f59e0b" stroke-width="1.8"/>
      <text x="282" y="109" text-anchor="middle" fill="#fde047" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">SW</text>

      <!-- Inductor L1 -->
      <rect x="310" y="80" width="76" height="52" rx="6" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
      <text x="348" y="104" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">L1 (10µH)</text>
      <text x="348" y="120" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">I_sat &gt; 1.3×I_pk</text>

      <!-- COUT -->
      <line x1="386" y1="104" x2="438" y2="104" stroke="#34d399" stroke-width="4"/>
      <rect x="438" y="82" width="54" height="58" rx="3" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
      <text x="465" y="108" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">C_OUT</text>
      <text x="465" y="124" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">22µF×2</text>
      <line x1="492" y1="104" x2="588" y2="104" stroke="#34d399" stroke-width="4" marker-end="url(#td-arr-em)"/>
      <text x="548" y="94" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">+5V OUT</text>

      <!-- Feedback route safely away from SW/L1 -->
      <path d="M 526 104 L 526 192 L 206 192 L 206 150" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="5,3" marker-end="url(#td-arr-sky)"/>
      <text x="380" y="186" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="700">Dây Feedback (FB) lấy sau C_OUT, đi vòng tránh xa SW &amp; L1</text>
    `)
  },

  return_current_split: {
    id: 'return_current_split',
    group: 'layout',
    title: 'Dòng hồi tiếp Cao tần (Return Current) & Bẫy cắt khe Split Plane',
    subtitle: 'Tần số > 100 kHz: dòng hồi tiếp chạy theo đường trở kháng thấp nhất (ngay dưới dây tín hiệu)',
    takeaway: 'Không bao giờ đi dây tín hiệu tốc độ cao (USB, SPI, Clock) băng ngang khe cắt trên mặt phẳng tham chiếu L2 GND.',
    svg: wrapSvg(`
      <!-- Left: GOOD Solid Plane -->
      <rect x="18" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.4"/>
      <text x="32" y="38" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[ĐÚNG] L2 GND LIỀN MẠCH</text>
      <rect x="34" y="62" width="260" height="114" rx="4" fill="#064e3b" fill-opacity="0.45" stroke="#10b981"/>
      <text x="44" y="80" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9">L2: SOLID GND PLANE</text>
      <!-- Signal trace L1 -->
      <line x1="48" y1="114" x2="278" y2="114" stroke="#ef4444" stroke-width="4" marker-end="url(#td-arr-amb)"/>
      <text x="164" y="104" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono,monospace" font-size="9.5">L1 Signal (Đi tới →)</text>
      <!-- Return current right underneath -->
      <line x1="276" y1="126" x2="50" y2="126" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6,3" marker-end="url(#td-arr-sky)"/>
      <text x="164" y="144" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="9.5">L2 Return Current (← Chạy ngay dưới)</text>
      <text x="32" y="198" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">Vòng từ trường khép kín cực nhỏ → EMI thấp</text>

      <!-- Right: BAD Split Plane -->
      <rect x="330" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.4"/>
      <text x="344" y="38" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[SAI] CẮT KHE L2 (SPLIT PLANE)</text>
      <rect x="346" y="62" width="114" height="114" rx="3" fill="#064e3b" fill-opacity="0.4" stroke="#10b981"/>
      <rect x="492" y="62" width="114" height="114" rx="3" fill="#064e3b" fill-opacity="0.4" stroke="#10b981"/>
      <!-- Split slot -->
      <rect x="462" y="62" width="28" height="100" fill="#0b1220" stroke="#f97316" stroke-dasharray="4,3"/>
      <text x="476" y="57" text-anchor="middle" fill="#fb923c" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700">KHE CẮT</text>
      <!-- Signal trace crosses slot -->
      <line x1="360" y1="104" x2="592" y2="104" stroke="#ef4444" stroke-width="4"/>
      <!-- Return current forced around detour -->
      <path d="M 590 116 L 502 116 L 502 168 L 452 168 L 452 116 L 362 116" fill="none" stroke="#f43f5e" stroke-width="2.5" stroke-dasharray="5,3" marker-end="url(#td-arr-rose)"/>
      <text x="476" y="142" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">ĂNG-TEN EMI!</text>
      <text x="344" y="198" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">Dòng hồi tiếp chạy vòng → Trượt chứng chỉ EMC</text>
    `)
  },

  microstrip_mask: {
    id: 'microstrip_mask',
    group: 'layout',
    title: 'Mặt cắt Microstrip 50Ω & Hiệu ứng Phủ xanh Solder Mask',
    subtitle: 'Lớp sơn phủ xanh (εr ≈ 3.5 (3.3–3.8)) kéo điện trường làm giảm trở kháng thực ~2–4 Ω',
    takeaway: 'Khi tính bề rộng dây 50Ω/90Ω trên lớp ngoài (Top/Bottom), luôn trừ hao ảnh hưởng Solder Mask và bám sát bảng Stackup 4 lớp của nhà máy.',
    svg: wrapSvg(`
      <rect x="20" y="18" width="600" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <text x="36" y="39" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">MẶT CẮT NGANG MICROSTRIP CÓ PHỦ SOLDER MASK (JLC04161H-7628)</text>
      <!-- Air -->
      <text x="320" y="60" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="9.5">Không khí (εr = 1.0)</text>
      <!-- Solder Mask contour -->
      <path d="M 70 104 L 246 104 L 256 76 L 384 76 L 394 104 L 570 104 L 570 114 L 70 114 Z" fill="#10b981" fill-opacity="0.32" stroke="#10b981" stroke-width="1.5"/>
      <text x="610" y="96" text-anchor="end" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="9.5">Solder Mask (εr ≈ 3.5)</text>
      <!-- Copper Trace -->
      <rect x="264" y="88" width="112" height="26" fill="#f59e0b" stroke="#fde047" stroke-width="1.4"/>
      <text x="320" y="105" text-anchor="middle" fill="#0f172a" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">W (Copper T=35µm)</text>
      <!-- Dielectric FR-4 -->
      <rect x="70" y="114" width="500" height="58" fill="#1e293b" stroke="#64748b"/>
      <text x="155" y="146" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="10">Prepreg FR-4 (H = 0.21mm, εr = 4.6)</text>
      <!-- E-field curves -->
      <path d="M 278 114 Q 278 144 256 172" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="3,2"/>
      <path d="M 320 114 L 320 172" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="3,2"/>
      <path d="M 362 114 Q 362 144 384 172" fill="none" stroke="#38bdf8" stroke-width="1.4" stroke-dasharray="3,2"/>
      <!-- L2 GND Plane -->
      <rect x="70" y="172" width="500" height="16" fill="#b45309" stroke="#f59e0b"/>
      <text x="320" y="184" text-anchor="middle" fill="#fef3c7" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="700">L2: REFERENCE GND PLANE (LIỀN MẠCH)</text>
      <text x="320" y="204" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="9.5">Đường sức điện trường tập trung giữa dây W và L2 GND → Z0 = 50Ω (±10%)</text>
    `)
  },

  thermal_via_qfn: {
    id: 'thermal_via_qfn',
    group: 'layout',
    title: 'Tản nhiệt IC Công suất QFN: Mảng Thermal Via dẫn nhiệt xuống GND',
    subtitle: 'FR-4 cách nhiệt (0.3 W/m·K) vs Đồng dẫn nhiệt gấp 1300 lần (390 W/m·K)',
    takeaway: 'Đặt mảng 3×3 hoặc 4×4 Thermal Via (lỗ khoan 0.3 mm, bước 1.0 mm) ngay dưới Exposed Pad nối xuống mặt phẳng GND giúp giảm nhiệt độ Tj từ 15–35°C.',
    svg: wrapSvg(`
      <!-- Left: BAD -->
      <rect x="18" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.4"/>
      <text x="32" y="38" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[SAI] 0 THERMAL VIA (QUÁ NHIỆT)</text>
      <rect x="94" y="54" width="140" height="36" rx="3" fill="#1e293b" stroke="#94a3b8"/>
      <text x="164" y="76" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">QFN IC (Tj = 135°C!)</text>
      <rect x="114" y="90" width="100" height="10" fill="#f43f5e"/>
      <rect x="36" y="100" width="256" height="62" fill="#1e293b" stroke="#475569"/>
      <text x="164" y="135" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="10">FR-4 kẹt nhiệt (0.3 W/m·K)</text>
      <rect x="36" y="162" width="256" height="12" fill="#065f46" stroke="#10b981"/>
      <text x="32" y="198" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">Nhiệt không thoát xuống Bottom → Thermal Shutdown</text>

      <!-- Right: GOOD -->
      <rect x="330" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.4"/>
      <text x="344" y="38" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[ĐÚNG] MẢNG THERMAL VIA 0.3mm</text>
      <rect x="406" y="54" width="140" height="36" rx="3" fill="#1e293b" stroke="#10b981"/>
      <text x="476" y="76" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">QFN IC (Tj = 78°C OK)</text>
      <rect x="426" y="90" width="100" height="10" fill="#f59e0b"/>
      <rect x="348" y="100" width="256" height="62" fill="#1e293b" stroke="#475569"/>
      <!-- 4 Thermal Vias copper barrels -->
      <rect x="438" y="100" width="10" height="62" fill="#f59e0b"/><rect x="441" y="100" width="4" height="62" fill="#0b1220"/>
      <rect x="462" y="100" width="10" height="62" fill="#f59e0b"/><rect x="465" y="100" width="4" height="62" fill="#0b1220"/>
      <rect x="486" y="100" width="10" height="62" fill="#f59e0b"/><rect x="489" y="100" width="4" height="62" fill="#0b1220"/>
      <rect x="510" y="100" width="10" height="62" fill="#f59e0b"/><rect x="513" y="100" width="4" height="62" fill="#0b1220"/>
      <!-- Bottom copper heatsink -->
      <rect x="348" y="162" width="256" height="12" fill="#f59e0b"/>
      <text x="476" y="171" text-anchor="middle" fill="#0f172a" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700">BOTTOM GND COPPER POUR TẢN NHIỆT</text>
      <text x="344" y="198" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">Dẫn nhiệt thẳng qua ống đồng Via xuống mặt đáy</text>
    `)
  },

  creepage_220v: {
    id: 'creepage_220v',
    group: 'layout',
    title: 'An toàn Điện lưới 220V AC: Clearance vs Creepage & Khe phay Air Slot',
    subtitle: 'Chuẩn IEC 62368-1 / IPC-2221 cho vùng cách ly sơ cấp (HV) — thứ cấp (LV)',
    takeaway: 'Phay một rãnh không khí (Air Slot rộng ≥ 1.5–2 mm) ngay dưới bụng Optocoupler giúp cắt đứt đường bò bụi ẩm bề mặt FR-4.',
    svg: wrapSvg(`
      <rect x="20" y="18" width="600" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <!-- HV Zone -->
      <rect x="36" y="42" width="206" height="148" rx="6" fill="#f43f5e" fill-opacity="0.12" stroke="#f43f5e" stroke-dasharray="5,3"/>
      <text x="139" y="60" text-anchor="middle" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">SƠ CẤP 220V AC (NGUY HIỂM)</text>
      <rect x="130" y="116" width="90" height="16" fill="#ef4444"/>
      <text x="175" y="128" text-anchor="middle" fill="#fff" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">HV COPPER</text>

      <!-- LV Zone -->
      <rect x="398" y="42" width="206" height="148" rx="6" fill="#10b981" fill-opacity="0.12" stroke="#10b981" stroke-dasharray="5,3"/>
      <text x="501" y="60" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">THỨ CẤP 3.3V/5V (AN TOÀN)</text>
      <rect x="420" y="116" width="90" height="16" fill="#10b981"/>
      <text x="465" y="128" text-anchor="middle" fill="#0f172a" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">LV COPPER</text>

      <!-- Optocoupler bridging -->
      <rect x="252" y="72" width="136" height="36" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8"/>
      <text x="320" y="94" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">OPTOCOUPLER (PC817)</text>
      <!-- FR-4 Board with Air Slot -->
      <rect x="120" y="132" width="180" height="30" fill="#334155"/>
      <rect x="340" y="132" width="180" height="30" fill="#334155"/>
      <!-- Air slot -->
      <rect x="300" y="130" width="40" height="34" fill="#0b1220" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="4,2"/>
      <text x="320" y="150" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="8.5" font-weight="700">AIR SLOT</text>
      <!-- Clearance arrow -->
      <line x1="224" y1="122" x2="416" y2="122" stroke="#38bdf8" stroke-width="1.6" marker-start="url(#td-arr-sky)" marker-end="url(#td-arr-sky)"/>
      <text x="320" y="118" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="8.5">Clearance (Không khí ≥ 4–6mm)</text>
      <!-- Creepage path -->
      <path d="M 224 134 L 298 134 L 298 164 L 342 164 L 342 134 L 416 134" fill="none" stroke="#f59e0b" stroke-width="1.8"/>
      <text x="320" y="182" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9">Creepage (Đường bò mặt FR-4 ≥ 6–8mm — Khe phay tăng gấp đôi)</text>
    `)
  },

  // ==================== NHÓM C: ATLAS LỖI HÀN & SẢN XUẤT (4) ====================
  defect_tombstone: {
    id: 'defect_tombstone',
    group: 'defects',
    title: 'Lỗi Hàn #1: Tombstoning (Bia mộ SMD) & Cầu nối Thermal Relief',
    subtitle: 'Vì sao tụ/trở 0402–0603 bị dựng đứng 1 đầu khi qua lò hàn Reflow',
    takeaway: 'Luôn bật Thermal Relief (4 nan hoa nhỏ) khi nối pad linh kiện nhỏ vào mặt phẳng đồng GND/VCC lớn để 2 đầu pad chảy thiếc cùng lúc.',
    svg: wrapSvg(`
      <!-- SAI: Tombstone -->
      <rect x="18" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.4"/>
      <text x="32" y="38" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[SAI] NỐI ĐỒNG ĐẶC → BIA MỘ</text>
      <!-- Big copper pour on right -->
      <rect x="176" y="70" width="114" height="90" rx="4" fill="#b45309" fill-opacity="0.45" stroke="#f59e0b"/>
      <text x="233" y="152" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="8.5">Mảng đồng hút nhiệt!</text>
      <!-- Left small pad -->
      <rect x="86" y="102" width="32" height="28" rx="2" fill="#f59e0b"/>
      <rect x="186" y="102" width="32" height="28" rx="2" fill="#f59e0b"/>
      <!-- Standing resistor -->
      <rect x="92" y="54" width="20" height="54" rx="2" fill="#1e293b" stroke="#cbd5e1" stroke-width="2" transform="rotate(-12 102 102)"/>
      <text x="72" y="76" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9">Chảy trước</text>
      <text x="72" y="88" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9">→ kéo dựng!</text>
      <text x="32" y="198" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">2 đầu nóng lệch nhau → sức căng thiếc kéo dựng</text>

      <!-- DUNG: Thermal Relief -->
      <rect x="330" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.4"/>
      <text x="344" y="38" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[ĐÚNG] DÙNG THERMAL RELIEF</text>
      <!-- Copper pour with clearance cutout -->
      <rect x="486" y="70" width="116" height="90" rx="4" fill="#b45309" fill-opacity="0.45" stroke="#10b981"/>
      <rect x="498" y="92" width="48" height="48" rx="3" fill="#0f172a"/>
      <!-- 4 spokes -->
      <line x1="522" y1="92" x2="522" y2="140" stroke="#f59e0b" stroke-width="4"/>
      <line x1="498" y1="116" x2="546" y2="116" stroke="#f59e0b" stroke-width="4"/>
      <!-- Balanced pads & flat resistor -->
      <rect x="404" y="102" width="32" height="28" rx="2" fill="#f59e0b"/>
      <rect x="506" y="102" width="32" height="28" rx="2" fill="#f59e0b"/>
      <rect x="424" y="106" width="94" height="20" rx="2" fill="#1e293b" stroke="#34d399" stroke-width="2"/>
      <text x="471" y="120" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="700">0603 PHẲNG</text>
      <text x="344" y="198" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">4 nan hoa giữ nhiệt cân bằng → Mối hàn đẹp</text>
    `)
  },

  defect_via_in_pad: {
    id: 'defect_via_in_pad',
    group: 'defects',
    title: 'Lỗi Hàn #2: Via-in-Pad Hút thiếc vs Fanout Dog-Bone chuẩn',
    subtitle: 'Trừ khi đặt nhà máy bịt lỗ đồng (VIPPO — rất đắt), không đặt Via hở ngay trên Pad SMD',
    takeaway: 'Luôn kéo 1 đoạn dây ngắn (Dog-bone) ra ngoài pad rồi mới thả Via, giữ cầu phủ xanh Solder Mask Dam giữa pad và lỗ Via.',
    svg: wrapSvg(`
      <!-- SAI -->
      <rect x="18" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.4"/>
      <text x="32" y="38" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[SAI] VIA HỞ NGAY TRÊN PAD</text>
      <rect x="108" y="76" width="110" height="44" rx="4" fill="#f59e0b" fill-opacity="0.8"/>
      <circle cx="163" cy="98" r="11" fill="#0b1220" stroke="#fde047" stroke-width="2.5"/>
      <line x1="163" y1="112" x2="163" y2="156" stroke="#f43f5e" stroke-width="2.5" marker-end="url(#td-arr-rose)"/>
      <text x="163" y="174" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">Thiếc chảy tụt xuống lỗ Via!</text>
      <text x="32" y="198" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">Chân IC thiếu thiếc, tạo bọt khí (Void) &amp; hở mạch</text>

      <!-- DUNG -->
      <rect x="330" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.4"/>
      <text x="344" y="38" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[ĐÚNG] FANOUT DOG-BONE</text>
      <rect x="372" y="78" width="84" height="40" rx="4" fill="#f59e0b"/>
      <text x="414" y="102" text-anchor="middle" fill="#0f172a" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">SMD PAD</text>
      <!-- Short neck + Solder mask dam -->
      <line x1="456" y1="98" x2="526" y2="98" stroke="#f59e0b" stroke-width="8"/>
      <rect x="478" y="84" width="18" height="28" fill="#10b981" fill-opacity="0.7" stroke="#34d399"/>
      <text x="487" y="75" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="8">Mask Dam</text>
      <!-- Via outside pad -->
      <circle cx="534" cy="98" r="11" fill="#eab308"/><circle cx="534" cy="98" r="5" fill="#0b1220"/>
      <text x="534" y="126" text-anchor="middle" fill="#fde047" font-family="JetBrains Mono,monospace" font-size="9">Via tách rời</text>
      <text x="344" y="198" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">Lớp sơn xanh chặn thiếc trôi → Mối hàn chắc chắn</text>
    `)
  },

  defect_acid_trap: {
    id: 'defect_acid_trap',
    group: 'defects',
    title: 'Lỗi SX #3: Góc nhọn Acid Trap (< 90°, DRC báo < 85°) vs Bẻ góc 45° chuẩn Altium',
    subtitle: 'Tránh bẻ góc nhọn dưới 90° (DRC AltiumLab đặt ngưỡng thực dụng < 85°)',
    takeaway: 'Góc nhọn giữ lại dung dịch ăn mòn (etchant) trong bể khắc hóa chất khiến đồng bị ăn sâu và đứt mạch theo thời gian. Luôn bẻ góc 45° hoặc chữ T 90°.',
    svg: wrapSvg(`
      <!-- SAI -->
      <rect x="18" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.4"/>
      <text x="32" y="38" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[SAI] GÓC NHỌN ACID TRAP (&lt; 85°)</text>
      <path d="M 52 146 L 196 146 L 94 78" fill="none" stroke="#ef4444" stroke-width="10" stroke-linecap="round" stroke-linejoin="miter"/>
      <circle cx="170" cy="136" r="14" fill="#f43f5e" fill-opacity="0.3" stroke="#fde047" stroke-width="1.8" stroke-dasharray="3,2"/>
      <text x="206" y="106" fill="#fde047" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="700">Bẫy hóa chất</text>
      <text x="206" y="120" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9">Góc ~34° ăn mòn</text>
      <text x="32" y="198" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">Nguy cơ đứt mạch ẩn sau vài tháng vận hành</text>

      <!-- DUNG -->
      <rect x="330" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.4"/>
      <text x="344" y="38" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[ĐÚNG] BẺ GÓC 45° MƯỢT (SHIFT+SPACE)</text>
      <path d="M 364 148 L 444 148 L 494 98 L 584 98" fill="none" stroke="#10b981" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="470" y="138" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">135° (Bẻ 45°)</text>
      <text x="344" y="198" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">Khắc hóa chất sạch, trở kháng đều &amp; thẩm mỹ CAD</text>
    `)
  },

  defect_diff_skew: {
    id: 'defect_diff_skew',
    group: 'defects',
    title: 'Cặp Vi sai USB 90Ω: Lệch pha (Skew) vs Cân bằng chiều dài Accordion',
    subtitle: 'Giữ ΔL ≤ 1.5–2 mm cho USB Full/High-Speed để 2 tín hiệu D+/D− cắt nhau đúng tâm',
    takeaway: 'Luôn đi 2 dây D+/D− song song sát nhau với khoảng cách S không đổi, và dùng công cụ Interactive Diff Pair Length Tuning (T+R) bù chiều dài đoạn ngắn.',
    svg: wrapSvg(`
      <!-- SAI -->
      <rect x="18" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#f43f5e" stroke-width="1.4"/>
      <text x="32" y="38" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[SAI] LỆCH CHIỀU DÀI (SKEW LỚN)</text>
      <path d="M 40 94 L 284 94" fill="none" stroke="#38bdf8" stroke-width="3.5"/>
      <path d="M 40 120 L 106 120 L 136 160 L 210 160 L 240 120 L 284 120" fill="none" stroke="#f43f5e" stroke-width="3.5"/>
      <text x="164" y="84" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="9">D+ (Ngắn)</text>
      <text x="174" y="176" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9">D− (Đi vòng xa → Lệch pha ΔL)</text>
      <text x="32" y="198" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="9.5">Méo mắt tín hiệu → Rớt thiết bị USB ngẫu nhiên</text>

      <!-- DUNG -->
      <rect x="330" y="18" width="292" height="194" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.4"/>
      <text x="344" y="38" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">[ĐÚNG] SONG SONG + ACCORDION</text>
      <path d="M 352 104 L 424 104 Q 434 78 444 104 Q 454 78 464 104 L 598 104" fill="none" stroke="#38bdf8" stroke-width="3.5"/>
      <path d="M 352 122 L 598 122" fill="none" stroke="#10b981" stroke-width="3.5"/>
      <text x="444" y="72" text-anchor="middle" fill="#fde047" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">Bù pha (ΔL &lt; 0.5mm)</text>
      <text x="476" y="148" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9">Khoảng cách S đều nhau (Z_diff = 90Ω)</text>
      <text x="344" y="198" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">Triệt tiêu nhiễu chung, truyền dữ liệu ổn định</text>
    `)
  },

  // ==================== NHÓM D: HỆ THỐNG, PIN & RF (3) ====================
  liion_powerpath: {
    id: 'liion_powerpath',
    group: 'system',
    title: 'Mạch Pin Li-ion 1S: Sạc TP4056 + P-MOSFET Power Path (USB ↔ Pin)',
    subtitle: 'Tự động nuôi tải trực tiếp từ USB khi cắm sạc, không làm sai dòng ngắt C/10 của TP4056',
    takeaway: 'Khi cắm USB 5V: Diode Schottky dẫn nuôi tải & kéo Gate P-MOS lên 5V (ngắt đường xả pin). Khi rút USB: R 100k kéo Gate về 0V, P-MOS dẫn ngay nối Pin nuôi tải.',
    svg: wrapSvg(`
      <rect x="20" y="18" width="600" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <!-- USB 5V -->
      <rect x="38" y="48" width="90" height="44" rx="4" fill="#1e293b" stroke="#ef4444" stroke-width="1.8"/>
      <text x="83" y="68" text-anchor="middle" fill="#fca5a5" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">USB 5V</text>
      <text x="83" y="83" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">VBUS IN</text>
      <!-- Schottky D1 -->
      <line x1="128" y1="64" x2="290" y2="64" stroke="#ef4444" stroke-width="2.5"/>
      <polygon points="290,52 290,76 312,64" fill="#f59e0b" stroke="#fde047" stroke-width="1.6"/>
      <line x1="312" y1="52" x2="312" y2="76" stroke="#fde047" stroke-width="2.5"/>
      <text x="301" y="45" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9">D1 (SS34)</text>
      <line x1="312" y1="64" x2="480" y2="64" stroke="#34d399" stroke-width="2.8" marker-end="url(#td-arr-em)"/>
      <!-- Load / LDO 3.3V -->
      <rect x="484" y="42" width="116" height="58" rx="4" fill="#1e293b" stroke="#10b981" stroke-width="1.8"/>
      <text x="542" y="67" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">SYSTEM LOAD</text>
      <text x="542" y="84" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">LDO 3.3V → MCU</text>

      <!-- TP4056 Charger -->
      <line x1="162" y1="64" x2="162" y2="124" stroke="#ef4444" stroke-width="2"/>
      <rect x="116" y="124" width="96" height="46" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/>
      <text x="164" y="146" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">TP4056</text>
      <text x="164" y="161" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">Sạc 4.2V (1A)</text>

      <!-- Li-ion Battery + BMS -->
      <line x1="212" y1="147" x2="256" y2="147" stroke="#38bdf8" stroke-width="2.2"/>
      <rect x="256" y="124" width="92" height="46" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8"/>
      <text x="302" y="145" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">PIN 1S + BMS</text>
      <text x="302" y="160" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">DW01A (2.4–4.28V)</text>

      <!-- P-MOSFET Power Path -->
      <line x1="348" y1="147" x2="386" y2="147" stroke="#f59e0b" stroke-width="2.5"/>
      <rect x="386" y="122" width="92" height="48" rx="5" fill="#1e293b" stroke="#c084fc" stroke-width="1.8"/>
      <text x="432" y="144" text-anchor="middle" fill="#e9d5ff" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">P-MOSFET</text>
      <text x="432" y="159" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="8.5">AO3401 (D ← Pin | S → Tải)</text>
      <text x="394" y="136" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="8">D</text>
      <text x="466" y="136" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="8">S</text>
      <text x="432" y="131" text-anchor="middle" fill="#d8b4fe" font-family="JetBrains Mono,monospace" font-size="8">G</text>
      <path d="M 478 147 L 542 147 L 542 100" fill="none" stroke="#34d399" stroke-width="2.5"/>
      <!-- Gate control from USB + R 100k pulldown to GND -->
      <path d="M 224 64 L 224 102 L 432 102 L 432 122" fill="none" stroke="#c084fc" stroke-width="1.6" stroke-dasharray="4,3"/>
      <line x1="256" y1="102" x2="256" y2="112" stroke="#c084fc" stroke-width="1.5"/>
      <rect x="242" y="112" width="28" height="10" rx="2" fill="#1e293b" stroke="#c084fc" stroke-width="1.2"/>
      <line x1="256" y1="122" x2="256" y2="132" stroke="#c084fc" stroke-width="1.4"/>
      <line x1="248" y1="132" x2="264" y2="132" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="251" y1="136" x2="261" y2="136" stroke="#94a3b8" stroke-width="1.3"/>
      <line x1="254" y1="140" x2="258" y2="140" stroke="#94a3b8" stroke-width="1.2"/>
      <text x="275" y="120" fill="#d8b4fe" font-family="JetBrains Mono,monospace" font-size="7.5">R 100k → GND</text>
      <text x="348" y="96" text-anchor="middle" fill="#d8b4fe" font-family="JetBrains Mono,monospace" font-size="8.5">Gate nối USB + R 100k kéo GND</text>
      <text x="320" y="198" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="9.5">Cắm USB: Ngắt Pin sạc sạch • Rút USB: Pin nối tải tức thì không sập nguồn</text>
    `)
  },

  rf_pi_matching: {
    id: 'rf_pi_matching',
    group: 'system',
    title: 'Layout RF 2.4 GHz (Wi-Fi/BLE): CPWG 50Ω + Via Fence + Pi-Matching + Anten',
    subtitle: 'Mọi sai lệch trở kháng hoặc lấn đồng vùng Anten đều làm giảm tầm phát 50–80%',
    takeaway: 'Luôn chừa sẵn 3 pad mạng Pi-Matching (C-L-C), bao bọc đường RF 50Ω bằng hàng Via Fence GND, và CẤM tuyệt đối đồng/linh kiện dưới vùng Anten.',
    svg: wrapSvg(`
      <rect x="20" y="18" width="600" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <!-- GND Pour left 2/3 -->
      <rect x="34" y="38" width="406" height="148" rx="4" fill="#064e3b" fill-opacity="0.35" stroke="#10b981"/>
      <!-- RF IC -->
      <rect x="48" y="76" width="84" height="72" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>
      <text x="90" y="108" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">ESP32/nRF</text>
      <text x="90" y="125" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="9">RF_OUT 50Ω</text>
      <!-- 50 Ohm CPWG Trace -->
      <line x1="132" y1="112" x2="440" y2="112" stroke="#c084fc" stroke-width="6"/>
      <text x="206" y="96" text-anchor="middle" fill="#e9d5ff" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">50Ω CPWG</text>
      <!-- Via Fence top & bottom -->
      ${[160, 186, 212, 238, 368, 394, 420].map(x => `
        <circle cx="${x}" cy="84" r="4" fill="#eab308"/><circle cx="${x}" cy="84" r="1.6" fill="#0b1220"/>
        <circle cx="${x}" cy="140" r="4" fill="#eab308"/><circle cx="${x}" cy="140" r="1.6" fill="#0b1220"/>
      `).join('')}
      <text x="206" y="158" text-anchor="middle" fill="#fde047" font-family="JetBrains Mono,monospace" font-size="8.5">Hàng rào Via Fence GND (≤ λ/20)</text>
      <!-- Pi-Matching Network -->
      <rect x="262" y="98" width="86" height="28" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.6"/>
      <text x="305" y="116" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="700">Pi-Match (0402)</text>
      <!-- Antenna Keep-out zone -->
      <rect x="444" y="38" width="160" height="148" rx="4" fill="#f43f5e" fill-opacity="0.1" stroke="#f43f5e" stroke-width="1.6" stroke-dasharray="5,3"/>
      <text x="524" y="56" text-anchor="middle" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">KEEP-OUT: CẤM ĐỒNG!</text>
      <!-- PCB Meander Antenna -->
      <path d="M 444 112 L 472 112 L 472 78 L 502 78 L 502 146 L 534 146 L 534 78 L 566 78 L 566 132" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-linejoin="miter"/>
      <text x="524" y="172" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9">Anten PCB 2.4 GHz</text>
      <text x="320" y="202" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="9.5">Đặt Anten sát mép bo, cắt toàn bộ đồng ở mọi lớp phía dưới vùng Keep-out</text>
    `)
  },

  emc_cmc_filter: {
    id: 'emc_cmc_filter',
    group: 'system',
    title: 'Tiền kiểm định EMC: Bảo vệ ESD (TVS) & Cuộn cảm Common-Mode Choke',
    subtitle: 'Thứ tự vàng ở cổng vào: Connector → TVS xả xung → Common-Mode Choke → IC',
    takeaway: 'TVS phải đặt NGAY SÁT cổng nối trước khi dây đi vào mạch. Cuộn cảm CMC cho tín hiệu vi sai (ngược chiều) đi qua dễ dàng nhưng triệt tiêu mạnh nhiễu đồng pha (cùng chiều).',
    svg: wrapSvg(`
      <rect x="20" y="18" width="600" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <!-- Connector -->
      <rect x="36" y="64" width="76" height="84" rx="4" fill="#1e293b" stroke="#cbd5e1" stroke-width="1.8"/>
      <text x="74" y="102" text-anchor="middle" fill="#f8fafc" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">CỔNG VÀO</text>
      <text x="74" y="118" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">USB / RS485</text>

      <!-- Two signal lines -->
      <line x1="112" y1="88" x2="500" y2="88" stroke="#38bdf8" stroke-width="2.8"/>
      <line x1="112" y1="124" x2="500" y2="124" stroke="#10b981" stroke-width="2.8"/>

      <!-- TVS Array right next to connector -->
      <rect x="148" y="72" width="66" height="68" rx="4" fill="#1e293b" stroke="#f43f5e" stroke-width="1.8"/>
      <text x="181" y="102" text-anchor="middle" fill="#fb7185" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">TVS ESD</text>
      <text x="181" y="118" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="8.5">±15kV</text>
      <line x1="181" y1="140" x2="181" y2="174" stroke="#10b981" stroke-width="2.2" marker-end="url(#td-arr-em)"/>
      <text x="181" y="188" text-anchor="middle" fill="#34d399" font-family="JetBrains Mono,monospace" font-size="8.5">Xả thẳng GND</text>

      <!-- Common-Mode Choke -->
      <rect x="266" y="64" width="134" height="84" rx="6" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="333" y="84" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">COMMON-MODE</text>
      <text x="333" y="99" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">CHOKE (CMC)</text>
      <line x1="286" y1="112" x2="380" y2="112" stroke="#94a3b8" stroke-width="2"/>
      <line x1="286" y1="117" x2="380" y2="117" stroke="#94a3b8" stroke-width="2"/>
      <text x="333" y="136" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="8.5">Chặn nhiễu cùng chiều</text>

      <!-- Protected IC -->
      <rect x="500" y="64" width="98" height="84" rx="4" fill="#1e293b" stroke="#10b981" stroke-width="1.8"/>
      <text x="549" y="102" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">MCU / PHY</text>
      <text x="549" y="118" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">Tín hiệu sạch</text>

      <!-- Flow labels -->
      <text x="320" y="42" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="9.5">1. TVS kẹp áp xung ESD sát cổng  →  2. CMC lọc nhiễu bức xạ EMI  →  3. Vào IC</text>
      <text x="320" y="202" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="9">Lưu ý: Không nối Ferrite Bead vào đường nguồn có xung dòng lớn (dễ gây ringing LC)</text>
    `)
  },
  serial_protocols: {
    id: 'serial_protocols',
    group: 'basics',
    title: 'Giao tiếp Nối tiếp Nhúng: UART (TX/RX) • I2C (Open-Drain + Pull-up) • SPI (4 dây)',
    subtitle: 'So sánh cấu trúc dây vật lý, điện trở kéo lên và tốc độ truyền dữ liệu giữa 3 chuẩn phổ biến nhất',
    takeaway: 'UART không cần clock nhưng phải khớp Baudrate (TX nối chéo RX); I2C dùng 2 dây Open-Drain bắt buộc có điện trở Pull-up 4.7kΩ; SPI đẩy-kéo tốc độ cao (10–40 MHz) cần thêm chân CS chọn từng chip.',
    svg: wrapSvg(`
      <rect x="18" y="16" width="194" height="196" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="115" y="36" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">UART (Bất đồng bộ)</text>
      <rect x="30" y="56" width="52" height="54" rx="4" fill="#1e293b" stroke="#38bdf8"/>
      <text x="56" y="79" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">MCU A</text>
      <text x="56" y="96" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8">TX / RX</text>
      <rect x="148" y="56" width="52" height="54" rx="4" fill="#1e293b" stroke="#38bdf8"/>
      <text x="174" y="79" text-anchor="middle" fill="#e2e8f0" font-family="JetBrains Mono,monospace" font-size="9" font-weight="700">MCU B</text>
      <text x="174" y="96" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8">RX / TX</text>
      <line x1="82" y1="70" x2="146" y2="92" stroke="#38bdf8" stroke-width="2" marker-end="url(#td-arr-sky)"/>
      <line x1="148" y1="70" x2="84" y2="92" stroke="#f59e0b" stroke-width="2" marker-end="url(#td-arr-amb)"/>
      <text x="115" y="136" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="8.5">2 dây + GND chung</text>
      <text x="115" y="154" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8">Nối chéo TX ↔ RX</text>
      <text x="115" y="172" text-anchor="middle" fill="#38bdf8" font-family="JetBrains Mono,monospace" font-size="8.5">115.2 kbps – 2 Mbps</text>

      <rect x="223" y="16" width="194" height="196" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="1.5"/>
      <text x="320" y="36" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">I2C (Bus 2 dây)</text>
      <text x="320" y="54" text-anchor="middle" fill="#f87171" font-family="JetBrains Mono,monospace" font-size="8.5">+3.3V → R_pullup (4.7kΩ)</text>
      <line x1="292" y1="58" x2="292" y2="63" stroke="#ef4444" stroke-width="1.6"/>
      <rect x="287" y="63" width="10" height="14" rx="2" fill="#1e293b" stroke="#ef4444" stroke-width="1.2"/>
      <line x1="292" y1="77" x2="292" y2="84" stroke="#ef4444" stroke-width="1.6"/>
      <line x1="348" y1="58" x2="348" y2="68" stroke="#ef4444" stroke-width="1.6"/>
      <rect x="343" y="68" width="10" height="14" rx="2" fill="#1e293b" stroke="#ef4444" stroke-width="1.2"/>
      <line x1="348" y1="82" x2="348" y2="104" stroke="#ef4444" stroke-width="1.6"/>
      <line x1="242" y1="84" x2="398" y2="84" stroke="#10b981" stroke-width="2.2"/>
      <text x="258" y="79" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="8.5">SDA</text>
      <line x1="242" y1="104" x2="398" y2="104" stroke="#f59e0b" stroke-width="2.2"/>
      <text x="258" y="99" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="8.5">SCL</text>
      <text x="320" y="136" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="8.5">Open-Drain nhiều Slave</text>
      <text x="320" y="154" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8">Địa chỉ 7-bit (0x08–0x77)</text>
      <text x="320" y="172" text-anchor="middle" fill="#10b981" font-family="JetBrains Mono,monospace" font-size="8.5">100 kHz / 400 kHz</text>

      <rect x="428" y="16" width="194" height="196" rx="6" fill="#0f172a" stroke="#f59e0b" stroke-width="1.5"/>
      <text x="525" y="36" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="11" font-weight="700">SPI (Push-Pull 4 dây)</text>
      <line x1="448" y1="64" x2="600" y2="64" stroke="#f59e0b" stroke-width="2" marker-end="url(#td-arr-amb)"/>
      <text x="525" y="59" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="8">SCLK (Clock)</text>
      <line x1="448" y1="84" x2="600" y2="84" stroke="#38bdf8" stroke-width="2" marker-end="url(#td-arr-sky)"/>
      <text x="525" y="79" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="8">MOSI (Master → Slave)</text>
      <line x1="600" y1="104" x2="448" y2="104" stroke="#10b981" stroke-width="2" marker-end="url(#td-arr-em)"/>
      <text x="525" y="99" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="8">MISO (Slave → Master)</text>
      <line x1="448" y1="122" x2="600" y2="122" stroke="#f43f5e" stroke-width="1.8" stroke-dasharray="4,2"/>
      <text x="525" y="117" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="8">CS (Active Low)</text>
      <text x="525" y="154" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="8.5">Song công toàn phần</text>
      <text x="525" y="172" text-anchor="middle" fill="#f59e0b" font-family="JetBrains Mono,monospace" font-size="8.5">10 – 40+ MHz</text>
    `)
  },

  opamp_rc_adc: {
    id: 'opamp_rc_adc',
    group: 'basics',
    title: 'Chuỗi Tín hiệu Analog: Cảm biến → Khuếch đại Op-Amp → Lọc RC Anti-Aliasing → ADC',
    subtitle: 'Khuếch đại không đảo G = 1 + R2/R1 kết hợp lọc thông thấp f_c = 1/(2πRC) trước chân ADC MCU',
    takeaway: 'Luôn kiểm tra biên độ ngõ ra V_out ≤ V_max của Op-Amp (LM358 chỉ đạt Vcc − 1.5V, muốn sát 3.3V phải dùng Rail-to-Rail như MCP6001) và đặt tụ lọc C sát chân ADC để cấp dòng nạp tụ mẫu S&H.',
    svg: wrapSvg(`
      <rect x="20" y="18" width="600" height="194" rx="6" fill="#0f172a" stroke="#334155"/>
      <!-- Sensor -->
      <rect x="36" y="72" width="90" height="54" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>
      <text x="81" y="96" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="10" font-weight="700">CẢM BIẾN</text>
      <text x="81" y="112" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">V_in (mV)</text>
      <line x1="126" y1="92" x2="188" y2="92" stroke="#38bdf8" stroke-width="2.2" marker-end="url(#td-arr-sky)"/>

      <!-- Op-Amp triangle -->
      <polygon points="190,62 190,138 268,100" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
      <text x="200" y="95" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700">+</text>
      <text x="200" y="118" fill="#fda4af" font-family="JetBrains Mono,monospace" font-size="12" font-weight="700">−</text>
      <text x="229" y="54" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="9.5" font-weight="700">Op-Amp (R2R)</text>
      <!-- Feedback divider: R2 (V_out -> V-) and R1 (V- -> GND) -->
      <path d="M 268 100 L 292 100 L 292 154 L 176 154 L 176 114 L 190 114" fill="none" stroke="#f59e0b" stroke-width="1.6"/>
      <rect x="214" y="146" width="46" height="16" rx="3" fill="#0f172a" stroke="#f59e0b"/>
      <text x="237" y="157" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="8">R2</text>
      <!-- R1 from V- node to GND -->
      <circle cx="176" cy="154" r="2.6" fill="#f59e0b"/>
      <line x1="176" y1="154" x2="176" y2="165" stroke="#f59e0b" stroke-width="1.6"/>
      <rect x="163" y="165" width="26" height="14" rx="2" fill="#0f172a" stroke="#f59e0b"/>
      <text x="176" y="175" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono,monospace" font-size="7.5">R1</text>
      <line x1="176" y1="179" x2="176" y2="188" stroke="#94a3b8" stroke-width="1.4"/>
      <line x1="166" y1="188" x2="186" y2="188" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="170" y1="192" x2="182" y2="192" stroke="#94a3b8" stroke-width="1.3"/>
      <line x1="174" y1="196" x2="178" y2="196" stroke="#94a3b8" stroke-width="1.2"/>
      <text x="242" y="182" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8.5">G = 1 + R2/R1</text>

      <!-- RC Anti-Aliasing Filter -->
      <line x1="292" y1="100" x2="342" y2="100" stroke="#10b981" stroke-width="2.2"/>
      <rect x="342" y="91" width="52" height="18" rx="3" fill="#1e293b" stroke="#10b981" stroke-width="1.6"/>
      <text x="368" y="103" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="8.5">R_f 1kΩ</text>
      <line x1="394" y1="100" x2="474" y2="100" stroke="#10b981" stroke-width="2.2" marker-end="url(#td-arr-em)"/>
      <line x1="428" y1="100" x2="428" y2="132" stroke="#10b981" stroke-width="2"/>
      <line x1="414" y1="132" x2="442" y2="132" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="414" y1="140" x2="442" y2="140" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="428" y1="140" x2="428" y2="162" stroke="#94a3b8" stroke-width="1.8"/>
      <text x="428" y="176" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono,monospace" font-size="8.5">C_f 100nF → GND</text>
      <text x="410" y="76" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono,monospace" font-size="8.5">f_c = 1/(2πRC) ≈ 1.6 kHz</text>

      <!-- MCU ADC -->
      <rect x="478" y="68" width="122" height="66" rx="5" fill="#1e293b" stroke="#c084fc" stroke-width="1.8"/>
      <text x="539" y="92" text-anchor="middle" fill="#e9d5ff" font-family="JetBrains Mono,monospace" font-size="10.5" font-weight="700">MCU ADC 12-bit</text>
      <text x="539" y="109" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono,monospace" font-size="8.5">0–3.3V (0.8 mV/LSB)</text>
      <text x="539" y="124" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono,monospace" font-size="8">VREF ổn định</text>
    `)
  }
};

// Map every Roadmap Stage (00A -> 19B) to its most relevant technical diagram
export const STAGE_DIAGRAM_MAP = {
  '00A': 'ohm_circuit',
  '00B': 'smd_codes',
  '00C': 'ohm_circuit',
  '00D': 'pullup_logic',
  '01':  'ohm_circuit',
  '01B': 'serial_protocols',
  '02':  'smd_codes',
  '03':  'mosfet_switch',
  '04':  'packages_pinout',
  '05':  'packages_pinout',
  '06':  'pullup_logic',
  '07':  'defect_acid_trap',
  '08':  'decoupling_compare',
  '09':  'defect_acid_trap',
  '10':  'opamp_rc_adc',
  '11':  'buck_hotloop',
  '12':  'thermal_via_qfn',
  '12B': 'creepage_220v',
  '12C': 'emc_cmc_filter',
  '13':  'ohm_circuit',
  '14':  'defect_tombstone',
  '14B': 'liion_powerpath',
  '15':  'microstrip_mask',
  '16':  'defect_diff_skew',
  '16B': 'rf_pi_matching',
  '17':  'decoupling_compare',
  '17B': 'emc_cmc_filter',
  '18':  'defect_via_in_pad',
  '19':  'liion_powerpath',
  '19B': 'buck_hotloop'
};

// Map BASICS_TOPICS (16 topics) to their technical diagram
export const THEORY_DIAGRAM_MAP = {
  vcc_gnd:    'ohm_circuit',
  safety_dmm: 'ohm_circuit',
  resistor:   'smd_codes',
  capacitor:  'decoupling_compare',
  inductor:   'buck_hotloop',
  diode:      'smd_codes',
  bjt:        'mosfet_switch',
  mosfet:     'mosfet_switch',
  opamp:          'opamp_rc_adc',
  ic:             'packages_pinout',
  grounding:      'return_current_split',
  esd_protection: 'emc_cmc_filter',
  liion_bms:      'liion_powerpath',
  adc_signal:     'opamp_rc_adc',
  power_comm:     'mosfet_switch',
  dfm_dfa:        'defect_tombstone'
};

export function getStageDiagram(stageNum) {
  const key = STAGE_DIAGRAM_MAP[String(stageNum || '').trim()];
  return key ? TECH_DIAGRAMS[key] : null;
}

export function getTheoryDiagram(topicId) {
  const key = THEORY_DIAGRAM_MAP[topicId];
  return key ? TECH_DIAGRAMS[key] : null;
}

/**
 * Renders a compact, Datasheet-style technical figure card for embedding in Roadmap / Theory views.
 */
export function renderTechDiagramCard(diagram, { compact = false } = {}) {
  if (!diagram) return '';
  return `
    <figure class="rounded-xl border border-cad-border bg-cad-bg overflow-hidden">
      <div class="px-3.5 py-2 border-b border-cad-border bg-cad-panel/70 flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0">
          <div class="text-[10px] font-mono uppercase tracking-wider text-sky-400">Bản vẽ Kỹ thuật • Technical Blueprint</div>
          <figcaption class="text-xs sm:text-sm font-bold text-white truncate">${escapeHtml(diagram.title)}</figcaption>
        </div>
        <button type="button" data-zoom-diagram="${diagram.id}" class="btn-zoom-diagram min-h-[36px] px-3 py-1.5 rounded-lg border border-cad-border bg-cad-bg hover:border-sky-400 text-xs font-mono text-slate-300 hover:text-white shrink-0 transition">
          Phóng to
        </button>
      </div>
      <div class="p-2 sm:p-3 bg-[#080d17]">
        ${diagram.svg}
      </div>
      ${compact ? '' : `
      <div class="px-3.5 py-2.5 border-t border-cad-border bg-cad-panel/40 text-xs text-slate-300 leading-relaxed">
        <strong class="text-amber-300 font-mono text-[11px] uppercase mr-1">Điểm cốt lõi:</strong>${escapeHtml(diagram.takeaway)}
      </div>`}
    </figure>
  `;
}

/**
 * Opens an accessible fullscreen lightbox modal for any technical diagram (works great on iPhone Pro Max).
 */
export function openDiagramLightbox(diagramId) {
  const d = TECH_DIAGRAMS[diagramId];
  if (!d) return;
  let modal = document.getElementById('tech-diagram-lightbox');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'tech-diagram-lightbox';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.className = 'fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-xl border border-cad-border bg-cad-panel shadow-2xl">
      <div class="px-4 py-3 border-b border-cad-border flex items-start justify-between gap-3">
        <div>
          <div class="text-[10px] font-mono uppercase tracking-wider text-sky-400">Atlas Bản vẽ Kỹ thuật • AltiumLab v16.2</div>
          <h3 class="text-sm sm:text-base font-bold text-white mt-0.5">${escapeHtml(d.title)}</h3>
          <p class="text-xs text-slate-400 mt-0.5">${escapeHtml(d.subtitle)}</p>
        </div>
        <button type="button" id="btn-close-diagram-lightbox" aria-label="Đóng bản vẽ" class="min-h-[38px] min-w-[38px] px-3 py-1.5 rounded-lg bg-cad-elevated text-slate-300 hover:text-white font-mono text-base flex items-center justify-center">&times;</button>
      </div>
      <div class="p-3 sm:p-5 bg-[#080d17]">
        ${d.svg}
      </div>
      <div class="px-4 py-3 border-t border-cad-border bg-cad-bg text-xs sm:text-sm text-slate-200 leading-relaxed">
        <strong class="text-amber-300 font-mono text-xs uppercase mr-1">Ghi nhớ kỹ sư:</strong>${escapeHtml(d.takeaway)}
      </div>
    </div>
  `;
  modal.classList.remove('hidden');
  document.getElementById('btn-close-diagram-lightbox')?.addEventListener('click', () => modal.classList.add('hidden'));
}
