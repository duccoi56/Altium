// 6 Interactive Schematic Sheets (Track 1 -> Track 4) + 8 Interactive Schematic Bug Hunt Challenges

export const SCHEMATIC_SHEETS = [
  {
    id: 'ldo_mcu',
    badge: 'TRACK 1–2',
    title: 'Mạch 1: Nguồn LDO 3.3V & MCU STM32 + I2C',
    subtitle: 'POWER_AND_MCU_CORE.SchDoc',
    defaultComp: 'J1',
    nets: [
      { id: 'VBUS_5V', cls: 'border-pink-500/40 bg-pink-500/15 text-pink-300' },
      { id: '+5V', cls: 'border-red-500/40 bg-red-500/15 text-red-300' },
      { id: '+3V3', cls: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
      { id: 'GND', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
      { id: 'nRST', cls: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
      { id: 'I2C_SDA', cls: 'border-purple-500/40 bg-purple-500/15 text-purple-300' },
      { id: 'I2C_SCL', cls: 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300' },
      { id: 'LED_A', cls: 'border-teal-500/40 bg-teal-500/15 text-teal-300' }
    ],
    netInfo: {
      'VBUS_5V': 'Net VBUS_5V (Trước cầu chì F1): Đường nguồn thô từ chân 1 cổng USB J1 đi vào đầu vào cầu chì F1. Hai đầu linh kiện nối tiếp BẮT BUỘC phải là 2 Net riêng biệt!',
      '+5V': 'Net +5V (Sau cầu chì F1): Đường nguồn 5V đã qua bảo vệ quá dòng F1 → nạp tụ lọc C1 → cấp vào chân IN của IC ổn áp U1.',
      '+3V3': 'Net +3V3: Nguồn chính sau ổn áp U1 (chân OUT) → qua tụ lọc cao tần C2 → cấp cho LED báo nguồn R1, điện trở kéo lên R2/R3/R4 và chân VDD của MCU U2.',
      'GND': 'Net GND: Mạng tham chiếu 0V toàn mạch, gom dòng hồi tiếp từ tất cả các khối về một điểm chung.',
      'nRST': 'Net nRST (Active-Low): Tín hiệu Reset trễ RC tạo bởi R2–C3, nối vào chân nRST của vi điều khiển U2.',
      'I2C_SDA': 'Net I2C_SDA: Dữ liệu nối tiếp 2 chiều kiểu Open-Drain, kéo lên +3V3 qua R3 (4.7kΩ). Dây cắt qua dây R4 không có chấm Junction = chỉ bắt chéo!',
      'I2C_SCL': 'Net I2C_SCL: Xung nhịp đồng bộ I2C kiểu Open-Drain, kéo lên +3V3 qua R4 (4.7kΩ) và nối vào chân SCL của STM32.',
      'LED_A': 'Net LED_A (Anode LED1): Nằm sau R1 (330Ω) nên là Net độc lập với +3V3; điện áp tại đây ≈ 2.0V.'
    },
    missions: [
      { id: 'sm-1', targetComps: ['R3', 'R4'], text: 'Nhấp vào một điện trở kéo lên (R3 hoặc R4) bắt buộc cho bus I2C Open-Drain.' },
      { id: 'sm-2', targetComps: ['RST_BLK'], text: 'Nhấp vào cụm linh kiện tạo trễ khởi động (τ = R × C) cho chân nRST.' },
      { id: 'sm-3', targetComps: ['C2'], text: 'Nhấp vào tụ lọc nhiễu cao tần 100nF (Decoupling) ngay ngõ ra +3V3.' }
    ],
    components: {
      J1: { block: 'KHỐI 1: NGÕ VÀO & BẢO VỆ', title: 'J1 — Đầu nối nguồn USB-5V', role: 'Cung cấp nguồn DC +5V và tham chiếu đất GND từ bên ngoài vào bo mạch.', theory: 'Ngõ vào luôn đặt ở mép TRÁI trang Schematic. Chân 1 vào nhánh nguồn dương, chân 2 xuống bus GND.', formula: 'V_in = 5.0V DC • I_max ≤ 500 mA (USB 2.0)', pitfall: 'Không đặt nhầm tên Net +5V lên cả 2 đầu cầu chì F1, nếu không Altium sẽ nối tắt bỏ qua cầu chì!' },
      F1: { block: 'KHỐI 1: NGÕ VÀO & BẢO VỆ', title: 'F1 — Cầu chì tự phục hồi (PTC 500mA)', role: 'Tự tăng điện trở ngắt dòng khi mạch phía sau bị chập, bảo vệ cổng USB máy tính.', theory: 'Khi dòng vượt I_trip, polymer bên trong nóng lên và giãn nở làm điện trở tăng vọt hàng nghìn lần.', formula: 'I_hold = 500 mA • Tách 2 Net: VBUS_5V → F1 → +5V', pitfall: 'Gán chung 1 Net Label ở 2 đầu F1 sẽ làm vô hiệu hóa bảo vệ.' },
      C1: { block: 'KHỐI 2: ỔN ÁP LDO & LỌC NGUỒN', title: 'C1 — Tụ lọc nguồn đầu vào (Bulk 10µF)', role: 'Dự trữ năng lượng và làm phẳng sụt áp đột ngột trước chân IN của IC ổn áp.', theory: 'Chống biến thiên điện áp theo I = C·(dV/dt). Cần chọn X5R/X7R và V_rated ≥ 16V để tránh suy giảm DC Bias.', formula: 'V_rated ≥ 2 × 5V → Chọn ≥ 16V X7R', pitfall: 'Chọn tụ 6.3V vỏ 0402 Y5V khiến dung lượng thật tụt mất 70%.' },
      U1: { block: 'KHỐI 2: ỔN ÁP LDO & LỌC NGUỒN', title: 'U1 — IC Ổn áp tuyến tính AMS1117-3.3', role: 'Hạ áp ổn định từ +5V xuống +3.3V siêu sạch nhiễu cho STM32.', theory: 'LDO đốt phần áp dư thành nhiệt: P = (V_in − V_out) × I_load. Chỉ hiệu quả khi V_in gần V_out (5V→3.3V).', formula: 'P_loss = (5 − 3.3) × 0.2A = 0.34 W (Mát)', pitfall: 'Cấp 12V vào AMS1117 ở dòng 0.3A đốt 2.6W → quá nhiệt cháy chip ngay!' },
      C2: { block: 'KHỐI 2: ỔN ÁP LDO & LỌC NGUỒN', title: 'C2 — Tụ lọc nhiễu cao tần (Decoupling 100nF)', role: 'Dập nhiễu xung cao tần và ổn định vòng hồi tiếp ngõ ra +3V3.', theory: 'Tụ gốm 100nF vỏ nhỏ có độ tự cảm ký sinh ESL rất thấp nên dẫn nhiễu MHz xuống GND cực hiệu quả.', formula: 'Z_C = 1 / (2πfC) • Đặt sát chân IC < 5 mm', pitfall: 'Đặt tụ 100nF xa chân IC làm tăng điện cảm đường đồng và mất tác dụng lọc.' },
      LED_BLK: { block: 'KHỐI 3: CHỈ THỊ & RESET', title: 'R1 (330Ω) + LED1 — Chỉ thị nguồn 3.3V', role: 'Báo trạng thái nguồn +3V3 đã hoạt động ổn định khi cấp điện.', theory: 'LED có đặc tuyến phi tuyến nên BẮT BUỘC mắc nối tiếp điện trở hạn dòng R1.', formula: 'I_LED = (3.3 − 2.0) / 330Ω ≈ 3.9 mA', pitfall: 'Nối thẳng LED vào +3V3 không có R1 sẽ làm cháy LED tức thì.' },
      RST_BLK: { block: 'KHỐI 3: CHỈ THỊ & RESET', title: 'R2 (10kΩ) + C3 (100nF) — Mạch trễ Reset RC', role: 'Giữ chân nRST ở mức 0V vài mili-giây lúc mới cấp điện để nguồn ổn định rồi mới kéo lên 3.3V cho MCU chạy.', theory: 'Tụ C3 nạp qua R2 theo đường cong mũ với hằng số thời gian τ = R × C.', formula: 'τ = 10kΩ × 100nF = 1.0 ms • t(90%) ≈ 2.3 ms', pitfall: 'Quên R2 kéo lên hoặc nối tắt C3 khiến MCU treo vĩnh viễn ở trạng thái Reset.' },
      R3: { block: 'KHỐI 4: MCU & BUS I2C', title: 'R3 (4.7kΩ) — Điện trở kéo lên I2C_SDA', role: 'Đưa đường dữ liệu I2C_SDA lên mức logic HIGH (+3V3) khi không có chip nào kéo xuống.', theory: 'Chân I2C là kiểu Open-Drain chỉ kéo xuống 0V. Chú ý dây SDA đi ngang dây R4 không có chấm Junction = chỉ bắt chéo.', formula: 'R_pullup = 2.2kΩ – 4.7kΩ (100–400 kHz)', pitfall: 'Quên Pull-up hoặc dùng trở quá lớn (100kΩ) làm xung I2C bị cong và treo bus.' },
      R4: { block: 'KHỐI 4: MCU & BUS I2C', title: 'R4 (4.7kΩ) — Điện trở kéo lên I2C_SCL', role: 'Kéo đường xung nhịp đồng bộ I2C_SCL lên mức +3V3 chuẩn Open-Drain.', theory: 'Cả 2 dây SDA và SCL đều cần trở kéo lên riêng để tạo cạnh lên sắc nét.', formula: 't_r ≈ 0.847 × R_pullup × C_bus', pitfall: 'Chỉ gắn Pull-up cho SDA mà quên SCL khiến xung Clock chết cứng ở 0V.' },
      U2: { block: 'KHỐI 4: MCU & BUS I2C', title: 'U2 — Vi điều khiển trung tâm STM32 (3.3V)', role: 'Bộ não thực thi firmware và điều khiển ngoại vi qua bus I2C.', theory: 'Luôn kiểm tra 4 yếu tố sống còn của MCU: Nguồn VDD/VSS + 100nF, Reset (nRST), Clock và Boot. Dấu X đỏ chân NC là No ERC.', formula: 'VDD = 3.3V • Logic HIGH ≥ 2.0V', pitfall: 'Đưa tín hiệu 5V vào chân không chịu 5V (non-FT) có thể hỏng cổng GPIO.' }
    },
    svg: `
      <defs>
        <pattern id="sch-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="rgba(148,163,184,0.22)" /></pattern>
        <marker id="flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" /></marker>
      </defs>
      <rect x="6" y="6" width="808" height="418" rx="4" fill="url(#sch-grid)" stroke="#475569" stroke-width="1.5" />
      <rect x="12" y="12" width="796" height="406" fill="none" stroke="#334155" stroke-width="1" />
      <g id="sch-blocks-layer" pointer-events="none">
        <rect x="22" y="26" width="158" height="260" rx="8" fill="rgba(239,68,68,0.06)" stroke="rgba(239,68,68,0.38)" stroke-dasharray="5 4" />
        <text x="32" y="44" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#f87171">1. NGÕ VÀO &amp; BẢO VỆ</text>
        <rect x="190" y="26" width="250" height="260" rx="8" fill="rgba(234,179,8,0.06)" stroke="rgba(234,179,8,0.38)" stroke-dasharray="5 4" />
        <text x="200" y="44" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#facc15">2. ỔN ÁP LDO &amp; LỌC NGUỒN</text>
        <rect x="450" y="26" width="136" height="260" rx="8" fill="rgba(16,185,129,0.06)" stroke="rgba(16,185,129,0.38)" stroke-dasharray="5 4" />
        <text x="460" y="44" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#34d399">3. CHỈ THỊ &amp; RESET</text>
        <rect x="596" y="26" width="204" height="260" rx="8" fill="rgba(56,189,248,0.06)" stroke="rgba(56,189,248,0.38)" stroke-dasharray="5 4" />
        <text x="606" y="44" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#38bdf8">4. MCU &amp; BUS I2C</text>
      </g>
      <g id="sch-flow-layer" opacity="0.85" pointer-events="none">
        <line x1="148" y1="72" x2="212" y2="72" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#flow-arrow)" />
        <text x="180" y="65" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#fbbf24">5V IN</text>
        <line x1="378" y1="72" x2="446" y2="72" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#flow-arrow)" />
        <text x="412" y="65" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#fbbf24">3.3V</text>
        <line x1="560" y1="72" x2="612" y2="72" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#flow-arrow)" />
        <text x="586" y="65" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">CTRL</text>
      </g>
      <g class="sch-net" data-net="VBUS_5V" stroke="#f472b6" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="92,130 116,130" /><polyline points="92,130 116,130" />
      </g>
      <g class="sch-net" data-net="+5V" stroke="#ef4444" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="164,130 250,130" /><line class="net-hit" x1="216" y1="96" x2="216" y2="184" />
        <polyline points="164,130 250,130" /><line x1="216" y1="96" x2="216" y2="184" />
        <circle class="net-junc" cx="216" cy="130" r="3.2" fill="#ef4444" />
      </g>
      <g class="sch-net" data-net="+3V3" stroke="#f59e0b" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="354,130 486,130 486,148" /><line class="net-hit" x1="398" y1="96" x2="398" y2="184" />
        <line class="net-hit" x1="548" y1="96" x2="548" y2="122" /><line class="net-hit" x1="628" y1="96" x2="628" y2="112" />
        <line class="net-hit" x1="664" y1="96" x2="664" y2="112" /><line class="net-hit" x1="734" y1="96" x2="734" y2="126" />
        <polyline points="354,130 486,130 486,148" /><line x1="398" y1="96" x2="398" y2="184" />
        <circle class="net-junc" cx="398" cy="130" r="3.2" fill="#f59e0b" />
        <line x1="548" y1="96" x2="548" y2="122" /><line x1="628" y1="96" x2="628" y2="112" />
        <line x1="664" y1="96" x2="664" y2="112" /><line x1="734" y1="96" x2="734" y2="126" />
      </g>
      <g class="sch-net" data-net="LED_A" stroke="#34d399" stroke-width="2.2" fill="none">
        <line class="net-hit" x1="486" y1="186" x2="486" y2="208" /><line x1="486" y1="186" x2="486" y2="208" />
      </g>
      <g class="sch-net" data-net="nRST" stroke="#38bdf8" stroke-width="2.2" fill="none">
        <line class="net-hit" x1="548" y1="160" x2="548" y2="208" /><polyline class="net-hit" points="548,184 696,184" />
        <line x1="548" y1="160" x2="548" y2="208" /><polyline points="548,184 696,184" />
        <circle class="net-junc" cx="548" cy="184" r="3.2" fill="#38bdf8" />
      </g>
      <g class="sch-net" data-net="I2C_SDA" stroke="#c084fc" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="628,150 628,212 696,212" /><line class="net-hit" x1="604" y1="212" x2="628" y2="212" />
        <polyline points="628,150 628,212 696,212" /><line x1="604" y1="212" x2="628" y2="212" />
        <circle class="net-junc" cx="628" cy="212" r="3.2" fill="#c084fc" /><polygon points="598,212 605,208 605,216" fill="#c084fc" stroke="none" />
      </g>
      <g class="sch-net" data-net="I2C_SCL" stroke="#818cf8" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="664,150 664,232 696,232" /><line class="net-hit" x1="604" y1="232" x2="664" y2="232" />
        <polyline points="664,150 664,232 696,232" /><line x1="604" y1="232" x2="664" y2="232" />
        <circle class="net-junc" cx="664" cy="232" r="3.2" fill="#818cf8" /><polygon points="598,232 605,228 605,236" fill="#818cf8" stroke="none" />
      </g>
      <g class="sch-net" data-net="GND" stroke="#10b981" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="92,180 120,180 120,256 734,256" />
        <polyline points="92,180 120,180 120,256" />
        <line x1="216" y1="194" x2="216" y2="256" /><line x1="302" y1="184" x2="302" y2="256" />
        <line x1="398" y1="194" x2="398" y2="256" /><line x1="486" y1="226" x2="486" y2="256" />
        <line x1="548" y1="218" x2="548" y2="256" /><line x1="734" y1="246" x2="734" y2="256" />
        <line x1="120" y1="256" x2="734" y2="256" />
        <circle class="net-junc" cx="216" cy="256" r="3" fill="#10b981" /><circle class="net-junc" cx="302" cy="256" r="3" fill="#10b981" />
        <circle class="net-junc" cx="398" cy="256" r="3" fill="#10b981" /><circle class="net-junc" cx="486" cy="256" r="3" fill="#10b981" />
        <circle class="net-junc" cx="548" cy="256" r="3" fill="#10b981" />
        <line x1="416" y1="256" x2="416" y2="270" /><line x1="404" y1="270" x2="428" y2="270" />
        <line x1="408" y1="275" x2="424" y2="275" /><line x1="412" y1="280" x2="420" y2="280" />
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" pointer-events="none">
        <text x="104" y="123" text-anchor="middle" fill="#f472b6" font-size="8">VBUS</text>
        <line x1="206" y1="96" x2="226" y2="96" stroke="#ef4444" stroke-width="2.5" /><text x="216" y="90" text-anchor="middle" fill="#ef4444">+5V</text>
        <line x1="388" y1="96" x2="408" y2="96" stroke="#f59e0b" stroke-width="2.5" /><text x="398" y="90" text-anchor="middle" fill="#f59e0b">+3V3</text>
        <line x1="538" y1="96" x2="558" y2="96" stroke="#f59e0b" stroke-width="2.5" /><text x="548" y="90" text-anchor="middle" fill="#f59e0b">+3V3</text>
        <line x1="618" y1="96" x2="638" y2="96" stroke="#f59e0b" stroke-width="2.5" /><text x="628" y="90" text-anchor="middle" fill="#f59e0b">+3V3</text>
        <line x1="654" y1="96" x2="674" y2="96" stroke="#f59e0b" stroke-width="2.5" /><text x="664" y="90" text-anchor="middle" fill="#f59e0b">+3V3</text>
        <line x1="724" y1="96" x2="744" y2="96" stroke="#f59e0b" stroke-width="2.5" /><text x="734" y="90" text-anchor="middle" fill="#f59e0b">+3V3</text>
        <text x="590" y="179" text-anchor="middle" fill="#38bdf8">nRST</text><line x1="577" y1="168" x2="603" y2="168" stroke="#38bdf8" stroke-width="1.2" />
        <text x="608" y="205" text-anchor="start" fill="#c084fc" font-size="8.5">SDA</text><text x="608" y="227" text-anchor="start" fill="#818cf8" font-size="8.5">SCL</text>
      </g>
      <g class="sch-comp selected" data-comp="J1">
        <rect class="comp-hit" x="40" y="106" width="52" height="96" rx="3" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6" />
        <text x="66" y="99" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#fde047">J1</text>
        <text x="66" y="152" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" fill="#e2e8f0">USB</text>
        <text x="66" y="165" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#94a3b8">5V IN</text>
        <text x="86" y="133" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#f472b6">1</text>
        <text x="86" y="183" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#34d399">2</text>
      </g>
      <g class="sch-comp" data-comp="F1">
        <rect class="comp-hit" x="116" y="118" width="48" height="24" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6" />
        <path d="M 122 130 Q 131 121 140 130 T 158 130" fill="none" stroke="#f87171" stroke-width="1.6" />
        <text x="140" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#fde047">F1</text>
        <text x="140" y="154" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#94a3b8">500mA</text>
      </g>
      <g class="sch-comp" data-comp="C1">
        <rect class="comp-hit" x="198" y="174" width="36" height="32" fill="transparent" stroke="transparent" />
        <line class="comp-outline" x1="204" y1="184" x2="228" y2="184" stroke="#e2e8f0" stroke-width="2.4" />
        <line class="comp-outline" x1="204" y1="194" x2="228" y2="194" stroke="#e2e8f0" stroke-width="2.4" />
        <text x="234" y="186" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">C1</text>
        <text x="234" y="198" font-family="JetBrains Mono, monospace" font-size="9" fill="#94a3b8">10µF</text>
      </g>
      <g class="sch-comp" data-comp="U1">
        <rect class="comp-hit" x="250" y="106" width="104" height="78" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8" />
        <text x="302" y="99" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#fde047">U1</text>
        <text x="302" y="142" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#ffffff">AMS1117</text>
        <text x="302" y="156" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#fbbf24">LDO 3.3V</text>
        <text x="256" y="133" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#f87171">IN</text>
        <text x="348" y="133" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">OUT</text>
        <text x="302" y="178" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#34d399">GND</text>
      </g>
      <g class="sch-comp" data-comp="C2">
        <rect class="comp-hit" x="380" y="174" width="36" height="32" fill="transparent" stroke="transparent" />
        <line class="comp-outline" x1="386" y1="184" x2="410" y2="184" stroke="#e2e8f0" stroke-width="2.4" />
        <line class="comp-outline" x1="386" y1="194" x2="410" y2="194" stroke="#e2e8f0" stroke-width="2.4" />
        <text x="415" y="186" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">C2</text>
        <text x="415" y="198" font-family="JetBrains Mono, monospace" font-size="9" fill="#94a3b8">100nF</text>
      </g>
      <g class="sch-comp" data-comp="LED_BLK">
        <rect x="470" y="144" width="58" height="88" fill="transparent" stroke="none" />
        <rect class="comp-hit" x="476" y="148" width="20" height="38" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6" />
        <text x="501" y="164" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fde047">R1</text>
        <text x="501" y="176" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">330Ω</text>
        <polygon class="comp-outline" points="477,208 495,208 486,226" fill="#10b981" stroke="#34d399" stroke-width="1.5" />
        <line x1="477" y1="226" x2="495" y2="226" stroke="#34d399" stroke-width="2" />
        <text x="501" y="218" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#34d399">LED1</text>
      </g>
      <g class="sch-comp" data-comp="RST_BLK">
        <rect x="532" y="118" width="56" height="114" fill="transparent" stroke="none" />
        <rect class="comp-hit" x="538" y="122" width="20" height="38" rx="2" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6" />
        <text x="562" y="138" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fde047">R2</text>
        <text x="562" y="150" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">10kΩ</text>
        <line class="comp-outline" x1="536" y1="208" x2="560" y2="208" stroke="#38bdf8" stroke-width="2.4" />
        <line class="comp-outline" x1="536" y1="218" x2="560" y2="218" stroke="#38bdf8" stroke-width="2.4" />
        <text x="563" y="214" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fde047">C3</text>
        <text x="563" y="226" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">100nF</text>
      </g>
      <g class="sch-comp" data-comp="R3">
        <rect x="598" y="108" width="42" height="46" fill="transparent" stroke="none" />
        <rect class="comp-hit" x="618" y="112" width="20" height="38" rx="2" fill="#1e293b" stroke="#c084fc" stroke-width="1.6" />
        <text x="614" y="128" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#fde047">R3</text>
        <text x="614" y="140" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="7.5" fill="#94a3b8">4.7k</text>
      </g>
      <g class="sch-comp" data-comp="R4">
        <rect x="652" y="108" width="42" height="46" fill="transparent" stroke="none" />
        <rect class="comp-hit" x="654" y="112" width="20" height="38" rx="2" fill="#1e293b" stroke="#818cf8" stroke-width="1.6" />
        <text x="676" y="128" text-anchor="start" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#fde047">R4</text>
        <text x="676" y="140" text-anchor="start" font-family="JetBrains Mono, monospace" font-size="7.5" fill="#94a3b8">4.7k</text>
      </g>
      <g class="sch-comp" data-comp="U2">
        <rect class="comp-hit" x="696" y="126" width="90" height="120" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />
        <text x="762" y="119" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#fde047">U2</text>
        <text x="744" y="159" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#ffffff">STM32</text>
        <text x="744" y="172" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#38bdf8">MCU 3.3V</text>
        <text x="734" y="140" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">VDD</text>
        <text x="734" y="239" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#34d399">VSS</text>
        <text x="701" y="187" font-family="JetBrains Mono, monospace" font-size="8" fill="#38bdf8">nRST</text>
        <text x="701" y="215" font-family="JetBrains Mono, monospace" font-size="8" fill="#c084fc">SDA</text>
        <text x="701" y="235" font-family="JetBrains Mono, monospace" font-size="8" fill="#818cf8">SCL</text>
        <line x1="786" y1="184" x2="796" y2="184" stroke="#94a3b8" stroke-width="1.5" />
        <path d="M 792 180 L 800 188 M 800 180 L 792 188" stroke="#ef4444" stroke-width="2" />
        <text x="781" y="187" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#94a3b8">NC</text>
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="8" fill="#94a3b8" pointer-events="none">
        <rect x="22" y="302" width="462" height="102" rx="4" fill="rgba(15,23,42,0.55)" stroke="#334155" />
        <text x="34" y="320" font-size="8.5" font-weight="700" fill="#e2e8f0">CHÚ THÍCH KỸ THUẬT (ENGINEERING NOTES):</text>
        <text x="34" y="338">1. Nhấp linh kiện (J1, F1, U1, C1/C2, R1/LED1, R2/C3, R3/R4, U2) để đọc phân tích.</text>
        <text x="34" y="354">2. Hai đầu cầu chì F1 tách thành 2 Net (VBUS_5V &amp; +5V) chuẩn biên dịch Altium.</text>
        <text x="34" y="370">3. Chữ X đỏ chân NC của U2 là "No ERC". Nhấp I2C_SDA / I2C_SCL để xem bắt chéo.</text>
        <text x="34" y="388" fill="#fbbf24">Mẹo: Chấm tròn = Junction (nối điện). Không chấm (SDA cắt SCL) = chỉ bắt chéo!</text>
        <rect x="498" y="302" width="302" height="102" rx="4" fill="rgba(15,23,42,0.75)" stroke="#475569" />
        <line x1="498" y1="332" x2="800" y2="332" stroke="#334155" /><line x1="498" y1="366" x2="800" y2="366" stroke="#334155" />
        <line x1="650" y1="366" x2="650" y2="404" stroke="#334155" />
        <text x="510" y="321" font-size="10" font-weight="700" fill="#facc15">TITLE: POWER_AND_MCU_CORE.SchDoc</text>
        <text x="510" y="352" font-size="8.5" fill="#cbd5e1">DESIGNER: ALTIUMLAB ACADEMY • REV: 3.0</text>
        <text x="510" y="388" font-size="8.5">SIZE: A4 (ISO)</text><text x="662" y="388" font-size="8.5" fill="#38bdf8">SHEET 1 OF 6</text>
      </g>
    `
  },
  {
    id: 'opamp_adc',
    badge: 'TRACK 2–3',
    title: 'Mạch 2: Đo dòng Shunt + Op-Amp RRIO & Lọc ADC',
    subtitle: 'ANALOG_CURRENT_SENSE.SchDoc',
    defaultComp: 'R_SHUNT',
    nets: [
      { id: 'I_SENSE', cls: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
      { id: 'OA_OUT', cls: 'border-purple-500/40 bg-purple-500/15 text-purple-300' },
      { id: 'ADC_IN', cls: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
      { id: 'GND', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' }
    ],
    netInfo: {
      'I_SENSE': 'Net I_SENSE (0–150 mV): Điện áp nhỏ tỉ lệ với dòng tải qua trở Shunt 50mΩ (V = I × 0.05Ω), đi bằng kỹ thuật Kelvin Sense vào chân V+ của Op-Amp.',
      'OA_OUT': 'Net OA_OUT (0–3.0 V): Tín hiệu đã khuếch đại 20 lần bởi Op-Amp Rail-to-Rail MCP6002.',
      'ADC_IN': 'Net ADC_IN: Đã đi qua lọc thông thấp Anti-Aliasing RC và diode Schottky kẹp áp bảo vệ an toàn cho chân ADC STM32.',
      'GND': 'Net GND: Tham chiếu Analog sạch (AGND), nối sao tại điểm đầu âm của trở Shunt.'
    },
    missions: [
      { id: 'sm-oa1', targetComps: ['U_OA'], text: 'Nhấp vào IC khuếch đại thuật toán Op-Amp Rail-to-Rail (MCP6002).' },
      { id: 'sm-oa2', targetComps: ['RC_FILT'], text: 'Nhấp vào tầng lọc thông thấp Anti-Aliasing RC trước chân ADC.' },
      { id: 'sm-oa3', targetComps: ['D_CL'], text: 'Nhấp vào diode Schottky kẹp áp bảo vệ chân ADC khỏi vọt áp > 3.3V.' }
    ],
    components: {
      R_SHUNT: { block: 'KHỐI 1: CẢM BIẾN DÒNG SHUNT', title: 'R_SHUNT (50 mΩ, 1W) — Điện trở đo dòng', role: 'Chuyển dòng tải (0–3A) thành tín hiệu áp nhỏ (0–150 mV) theo định luật Ohm.', theory: 'Với dòng 3A: V = 3A × 0.05Ω = 150 mV, công suất P = 3² × 0.05 = 0.45W (chọn trở 1W, 1% sai số). Phải lấy dây đo ngay sát 2 pad (Kelvin Sense).', formula: 'V_shunt = I_load × 0.05Ω • P = I² × R_shunt', pitfall: 'Đặt trở Shunt quá lớn (vd 1Ω) sẽ gây sụt áp 3V và đốt nóng 9W!' },
      U_OA: { block: 'KHỐI 2: KHUẾCH ĐẠI OP-AMP', title: 'U1 — Op-Amp Rail-to-Rail MCP6002 (3.3V)', role: 'Khuếch đại tín hiệu yếu 0–150 mV lên 0–3.0 V khớp dải đo 12-bit của ADC.', theory: 'Cấu hình Không đảo với R1=1kΩ, R2=19.1kΩ E96 (hoặc 18kΩ E24 → G = 19×) cho độ lợi G = 1 + R2/R1 ≈ 20 lần. Phải chọn loại RRIO để ra được sát 0V và 3.3V.', formula: 'G = 1 + (R2 / R1) = 20×  |  V_out = 20 × V_shunt', pitfall: 'Dùng LM358 đời cũ ở nguồn 3.3V sẽ bị bão hòa ở ~1.8V, mất gần nửa dải đo!' },
      FB_NET: { block: 'KHỐI 2: KHUẾCH ĐẠI OP-AMP', title: 'R1 (1kΩ) & R2 (19.1kΩ) — Mạng hồi tiếp Gain', role: 'Thiết lập chính xác hệ số khuếch đại 20 lần và giữ ổn định vòng hồi tiếp âm.', theory: 'Chọn điện trở sai số 1% (hoặc 0.1%) dòng phim kim loại mỏng để hạn chế trôi theo nhiệt độ.', formula: 'R2 = R1 × (G − 1) = 1kΩ × 19 = 19 kΩ', pitfall: 'Dùng giá trị quá lớn (vd 1MΩ/19MΩ) sẽ thu nhiễu và sai lệch do dòng bias chân vào.' },
      RC_FILT: { block: 'KHỐI 3: LỌC & BẢO VỆ ADC', title: 'R_F (1kΩ) + C_F (100nF) — Lọc thông thấp RC', role: 'Lọc bỏ nhiễu PWM cao tần (f_c ≈ 1.59 kHz) và cấp điện tích tức thời cho tụ lấy mẫu ADC bên trong MCU.', theory: 'R_F = 1kΩ đảm bảo trở kháng nguồn vào ADC rất thấp (≤ 10kΩ) đồng thời hạn dòng khi có quá áp.', formula: 'f_c = 1 / (2π × 1kΩ × 100nF) ≈ 1.59 kHz', pitfall: 'Bỏ qua tụ C_F khiến kết quả đọc ADC nhảy loạn khi có tải PWM.' },
      D_CL: { block: 'KHỐI 3: LỌC & BẢO VỆ ADC', title: 'D1 — Diode Schottky Kẹp áp (BAT54S)', role: 'Xả dòng quá áp lên +3V3 nếu ngõ ra Op-Amp hoặc nhiễu vọt vượt quá 3.6V.', theory: 'Diode Schottky có V_f ≈ 0.25V mở trước diode bảo vệ nội của MCU (0.6V), gánh toàn bộ dòng xung quá áp.', formula: 'V_ADC(max) ≤ 3.3V + 0.25V = 3.55V (An toàn)', pitfall: 'Quên R_F nối tiếp trước diode kẹp áp sẽ làm ngắn mạch Op-Amp khi diode dẫn.' },
      U_MCU: { block: 'KHỐI 4: SỐ HÓA ADC', title: 'U2 — Chân ADC1 (12-bit) STM32', role: 'Chuyển điện áp tương tự 0–3.0V thành giá trị số 0–3723 để tính dòng thực tế.', theory: 'Độ phân giải 12-bit trên VREF = 3.3V là 3.3 / 4096 ≈ 0.806 mV/LSB (mã số 0..4095, tương ứng ~0.8 mA dòng tải!).', formula: 'I_đo = (ADC_val / 4096) × 3.3V / (20 × 0.05Ω)', pitfall: 'Không lọc sạch nguồn VDDA bằng Ferrite Bead khiến 3–4 bit cuối ADC bị nhiễu.' }
    },
    svg: `
      <defs><pattern id="sch-grid2" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="rgba(148,163,184,0.22)" /></pattern></defs>
      <rect x="6" y="6" width="808" height="418" rx="4" fill="url(#sch-grid2)" stroke="#475569" stroke-width="1.5" />
      <g id="sch-blocks-layer" pointer-events="none">
        <rect x="24" y="28" width="164" height="256" rx="8" fill="rgba(245,158,11,0.06)" stroke="rgba(245,158,11,0.38)" stroke-dasharray="5 4" />
        <text x="34" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fbbf24">1. SHUNT ĐO DÒNG</text>
        <rect x="200" y="28" width="246" height="256" rx="8" fill="rgba(192,132,252,0.06)" stroke="rgba(192,132,252,0.38)" stroke-dasharray="5 4" />
        <text x="210" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#c084fc">2. OP-AMP GAIN 20×</text>
        <rect x="458" y="28" width="184" height="256" rx="8" fill="rgba(16,185,129,0.06)" stroke="rgba(16,185,129,0.38)" stroke-dasharray="5 4" />
        <text x="468" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#34d399">3. LỌC RC &amp; KẸP ÁP</text>
        <rect x="654" y="28" width="142" height="256" rx="8" fill="rgba(56,189,248,0.06)" stroke="rgba(56,189,248,0.38)" stroke-dasharray="5 4" />
        <text x="664" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#38bdf8">4. MCU ADC</text>
      </g>
      <g class="sch-net" data-net="I_SENSE" stroke="#f59e0b" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="124,132 252,132" /><polyline points="124,132 252,132" />
      </g>
      <g class="sch-net" data-net="OA_OUT" stroke="#c084fc" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="348,150 480,150" /><polyline class="net-hit" points="396,150 396,216 334,216" />
        <polyline points="348,150 480,150" /><polyline points="396,150 396,216 334,216" />
        <polyline points="282,216 232,216 232,168 252,168" />
        <circle class="net-junc" cx="396" cy="150" r="3.2" fill="#c084fc" />
        <circle class="net-junc" cx="232" cy="216" r="3.2" fill="#c084fc" />
      </g>
      <g class="sch-net" data-net="ADC_IN" stroke="#38bdf8" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="526,150 676,150" /><line class="net-hit" x1="560" y1="150" x2="560" y2="196" />
        <line class="net-hit" x1="606" y1="112" x2="606" y2="150" />
        <polyline points="526,150 676,150" /><line x1="560" y1="150" x2="560" y2="196" /><line x1="606" y1="112" x2="606" y2="150" />
        <circle class="net-junc" cx="560" cy="150" r="3.2" fill="#38bdf8" /><circle class="net-junc" cx="606" cy="150" r="3.2" fill="#38bdf8" />
      </g>
      <g class="sch-net" data-net="GND" stroke="#10b981" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="104,256 728,256" />
        <line x1="104" y1="176" x2="104" y2="256" /><line x1="232" y1="248" x2="232" y2="256" />
        <line x1="560" y1="208" x2="560" y2="256" /><line x1="728" y1="220" x2="728" y2="256" />
        <line x1="104" y1="256" x2="728" y2="256" />
        <circle class="net-junc" cx="232" cy="256" r="3" fill="#10b981" /><circle class="net-junc" cx="560" cy="256" r="3" fill="#10b981" />
        <line x1="416" y1="256" x2="416" y2="270" /><line x1="404" y1="270" x2="428" y2="270" /><line x1="408" y1="275" x2="424" y2="275" />
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" pointer-events="none">
        <line x1="596" y1="90" x2="616" y2="90" stroke="#f59e0b" stroke-width="2.5" /><text x="606" y="83" text-anchor="middle" fill="#f59e0b">+3V3</text>
        <text x="188" y="124" text-anchor="middle" fill="#fbbf24">0–150mV</text>
        <text x="424" y="142" text-anchor="middle" fill="#c084fc">0–3.0V</text>
        <text x="640" y="142" text-anchor="middle" fill="#38bdf8">ADC_IN</text>
      </g>
      <g class="sch-comp selected" data-comp="R_SHUNT">
        <rect x="64" y="84" width="84" height="102" fill="transparent" />
        <line x1="104" y1="92" x2="104" y2="128" stroke="#f59e0b" stroke-width="2.2" />
        <rect class="comp-hit" x="92" y="128" width="24" height="48" rx="3" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8" />
        <text x="104" y="84" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#fbbf24">I_LOAD (0–3A)</text>
        <text x="58" y="150" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fde047">R_SH</text>
        <text x="54" y="164" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">50mΩ</text>
        <circle cx="104" cy="132" r="3" fill="#f59e0b" /><line x1="104" y1="132" x2="124" y2="132" stroke="#f59e0b" stroke-width="2" />
      </g>
      <g class="sch-comp" data-comp="U_OA">
        <polygon class="comp-outline" points="252,108 252,192 348,150" fill="#1e293b" stroke="#c084fc" stroke-width="2" />
        <rect class="comp-hit" x="250" y="106" width="100" height="88" fill="transparent" stroke="transparent" />
        <text x="260" y="137" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#34d399">+</text>
        <text x="260" y="172" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#f87171">−</text>
        <text x="294" y="148" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#ffffff">MCP6002</text>
        <text x="294" y="161" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#c084fc">RRIO 3.3V</text>
        <text x="300" y="100" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">U1</text>
      </g>
      <g class="sch-comp" data-comp="FB_NET">
        <rect x="214" y="200" width="134" height="54" fill="transparent" />
        <rect class="comp-hit" x="282" y="206" width="52" height="20" rx="2" fill="#1e293b" stroke="#c084fc" stroke-width="1.6" />
        <text x="308" y="201" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#fde047">R2 19.1kΩ</text>
        <rect x="222" y="220" width="20" height="28" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6" />
        <text x="218" y="238" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#fde047">R1 1k</text>
      </g>
      <g class="sch-comp" data-comp="RC_FILT">
        <rect x="474" y="132" width="106" height="90" fill="transparent" />
        <rect class="comp-hit" x="480" y="140" width="46" height="20" rx="2" fill="#1e293b" stroke="#34d399" stroke-width="1.6" />
        <text x="503" y="134" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#fde047">R_F 1kΩ</text>
        <line class="comp-outline" x1="548" y1="196" x2="572" y2="196" stroke="#34d399" stroke-width="2.4" />
        <line class="comp-outline" x1="548" y1="208" x2="572" y2="208" stroke="#34d399" stroke-width="2.4" />
        <text x="577" y="200" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#fde047">C_F</text>
        <text x="577" y="212" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">100nF</text>
      </g>
      <g class="sch-comp" data-comp="D_CL">
        <rect class="comp-hit" x="590" y="92" width="38" height="44" fill="transparent" stroke="transparent" />
        <line x1="606" y1="90" x2="606" y2="100" stroke="#f59e0b" stroke-width="2" />
        <polygon class="comp-outline" points="597,118 615,118 606,100" fill="#fbbf24" stroke="#f59e0b" stroke-width="1.4" />
        <line x1="597" y1="100" x2="615" y2="100" stroke="#f59e0b" stroke-width="2" />
        <text x="622" y="114" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#fde047">D1</text>
      </g>
      <g class="sch-comp" data-comp="U_MCU">
        <rect class="comp-hit" x="676" y="116" width="104" height="104" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />
        <text x="728" y="109" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="700" fill="#fde047">U2</text>
        <text x="728" y="158" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#ffffff">STM32</text>
        <text x="728" y="173" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#38bdf8">12-bit ADC</text>
        <text x="682" y="153" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#38bdf8">PA0</text>
        <text x="728" y="213" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#34d399">VSSA</text>
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8" pointer-events="none">
        <rect x="24" y="302" width="460" height="100" rx="4" fill="rgba(15,23,42,0.55)" stroke="#334155" />
        <text x="36" y="322" font-weight="700" fill="#e2e8f0">CHUỖI TÍN HIỆU TƯƠNG TỰ CHUẨN (ANALOG FRONT-END):</text>
        <text x="36" y="342">• Dòng 0–3A qua trở Shunt 50mΩ → tạo áp 0–150 mV (Kelvin Sense).</text>
        <text x="36" y="360">• Op-Amp RRIO (MCP6002) khuếch đại 20× lên 0–3.0V khớp dải ADC.</text>
        <text x="36" y="378" fill="#34d399">• Lọc RC (1.59 kHz) + Diode Schottky kẹp áp bảo vệ an toàn tuyệt đối cho MCU.</text>
        <rect x="498" y="302" width="298" height="100" rx="4" fill="rgba(15,23,42,0.75)" stroke="#475569" />
        <text x="510" y="328" font-size="10" font-weight="700" fill="#c084fc">TITLE: ANALOG_CURRENT_SENSE.SchDoc</text>
        <text x="510" y="356" fill="#cbd5e1">TRACK 3 • OP-AMP + ADC FRONT-END</text>
        <text x="510" y="384" fill="#38bdf8">SHEET 2 OF 6</text>
      </g>
    `
  },
  {
    id: 'buck_pwm',
    badge: 'TRACK 3',
    title: 'Mạch 3: Nguồn xung Buck 12V→5V & MOSFET PWM Quạt',
    subtitle: 'BUCK_SMPS_AND_PWM.SchDoc',
    defaultComp: 'U_BUCK',
    nets: [
      { id: '+12V', cls: 'border-red-500/40 bg-red-500/15 text-red-300' },
      { id: 'SW_NODE', cls: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
      { id: '+5V_OUT', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
      { id: 'FB_NODE', cls: 'border-purple-500/40 bg-purple-500/15 text-purple-300' },
      { id: 'PWM_G', cls: 'border-sky-500/40 bg-sky-500/15 text-sky-300' }
    ],
    netInfo: {
      '+12V': 'Net +12V: Nguồn đầu vào công suất cấp cho tụ C_IN (tạo vòng Hot Loop sát U_BUCK) và nuôi quạt 12V.',
      'SW_NODE': 'Net SW_NODE (Nút chuyển mạch 500 kHz): Dao động 0V↔12V cực nhanh! Trên PCB phải vẽ vùng đồng ngắn, dày và đặt xa dây FB.',
      '+5V_OUT': 'Net +5V_OUT: Nguồn 5V / 2A hiệu suất >90% sau lọc L1–C_OUT.',
      'FB_NODE': 'Net FB_NODE (V_ref = 0.8V): Đường hồi tiếp áp nhạy nhiễu cao — luôn đi vòng xa cuộn cảm L1 và nút SW.',
      'PWM_G': 'Net PWM_G: Tín hiệu PWM 3.3V từ MCU qua R_G (100Ω) điều khiển tốc độ quạt qua Logic-Level N-MOSFET Q1.'
    },
    missions: [
      { id: 'sm-bk1', targetComps: ['L1'], text: 'Nhấp vào cuộn cảm tích năng lượng chính L1 (10µH) của bộ nguồn Buck.' },
      { id: 'sm-bk2', targetComps: ['FB_DIV'], text: 'Nhấp vào cầu phân áp hồi tiếp FB quy định điện áp ra +5V.' },
      { id: 'sm-bk3', targetComps: ['Q1_FAN'], text: 'Nhấp vào khối MOSFET Q1 + Diode Flyback điều khiển quạt 12V.' }
    ],
    components: {
      C_IN: { block: 'KHỐI 1: HOT LOOP ĐẦU VÀO', title: 'C_IN (22µF X7R 25V) — Tụ đầu vào Hot Loop', role: 'Cung cấp dòng xung dI/dt cực cao cho MOSFET trên của IC Buck.', theory: 'Đặt sát chân VIN và GND của IC Buck nhất có thể (< 3 mm) để thu nhỏ diện tích vòng dòng nóng Hot Loop.', formula: 'V_rated ≥ 25V (cho nguồn 12V) • X7R ESR thấp', pitfall: 'Đặt C_IN xa IC Buck gây vọt áp phá hủy IC và nhiễu EMI nặng.' },
      U_BUCK: { block: 'KHỐI 1: IC NGUỒN XUNG BUCK', title: 'U1 — IC Buck Hạ áp (MP1584EN, 500kHz, V_ref=0.8V)', role: 'Hạ áp 12V → 5V / 2A với hiệu suất ~92% (chỉ nóng nhẹ ~0.87W thay vì 14W như LDO!).', theory: 'Đóng cắt MOSFET nội với Duty D = V_out / V_in ≈ 41.7% để điều khiển dòng qua L1.', formula: 'D = 5V / 12V = 41.7% • η ≈ 92%', pitfall: 'Quên tụ Bootstrap (100nF giữa BOOT–SW) làm MOSFET trên không mở được.' },
      L1: { block: 'KHỐI 2: LỌC CÔNG SUẤT BUCK', title: 'L1 (10µH, I_sat ≥ 3.5A) — Cuộn cảm Buck', role: 'Tích từ trường khi MOSFET đóng và xả dòng nuôi tải khi MOSFET ngắt.', theory: 'Chọn lõi kín (Shielded Inductor) để giảm bức xạ từ trường và đảm bảo I_sat ≥ 1.3 × I_peak.', formula: 'L = V_out(1−D) / (f_sw × ΔI_L) ≈ 9.7 µH → 10 µH', pitfall: 'Chọn cuộn cảm có I_sat quá nhỏ sẽ bị bão hòa lõi, làm dòng vọt lên nổ IC!' },
      FB_DIV: { block: 'KHỐI 2: HỒI TIẾP ĐIỆN ÁP', title: 'R_FB1 (52.3kΩ) & R_FB2 (10kΩ) — Cầu hồi tiếp FB', role: 'Chia áp +5V về đúng điện áp chuẩn V_ref = 0.8V đưa vào chân FB để IC ổn áp.', theory: 'V_out = V_ref × (1 + R_FB1 / R_FB2) = 0.8 × (1 + 5.23) ≈ 4.98V.', formula: 'V_out = 0.8V × (1 + 52.3k / 10k) ≈ 5.0V', pitfall: 'Đi dây FB băng ngang dưới bụng cuộn cảm L1 gây dao động áp ngõ ra.' },
      Q1_FAN: { block: 'KHỐI 3: TẢI CÔNG SUẤT PWM', title: 'Q1 (AO3400A) + D_FB — Driver Quạt 12V PWM', role: 'Dùng chân PWM 3.3V đóng cắt quạt 12V êm ái, có R_pd 10kΩ và Diode Flyback.', theory: 'Diode Flyback (1N5819) mắc song song ngược chiều quạt xả xung cảm ứng V = L·dI/dt khi Q1 khóa.', formula: 'P_Q1 = I² × R_DS(on) = 0.5² × 0.05Ω = 12.5 mW', pitfall: 'Quên Diode Flyback sẽ đánh thủng cực Drain của MOSFET ngay lần tắt quạt đầu tiên!' }
    },
    svg: `
      <defs><pattern id="sch-grid3" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="rgba(148,163,184,0.22)" /></pattern></defs>
      <rect x="6" y="6" width="808" height="418" rx="4" fill="url(#sch-grid3)" stroke="#475569" stroke-width="1.5" />
      <g id="sch-blocks-layer" pointer-events="none">
        <rect x="24" y="28" width="280" height="252" rx="8" fill="rgba(239,68,68,0.07)" stroke="rgba(239,68,68,0.45)" stroke-dasharray="5 4" />
        <text x="34" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#f87171">1. BUCK HOT LOOP (C_IN ↔ U1)</text>
        <rect x="316" y="28" width="244" height="252" rx="8" fill="rgba(16,185,129,0.06)" stroke="rgba(16,185,129,0.4)" stroke-dasharray="5 4" />
        <text x="326" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#34d399">2. LỌC L1–C_OUT &amp; HỒI TIẾP FB</text>
        <rect x="572" y="28" width="224" height="252" rx="8" fill="rgba(56,189,248,0.06)" stroke="rgba(56,189,248,0.4)" stroke-dasharray="5 4" />
        <text x="582" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#38bdf8">3. MOSFET PWM + FLYBACK</text>
      </g>
      <g class="sch-net" data-net="+12V" stroke="#ef4444" stroke-width="2.4" fill="none">
        <polyline class="net-hit" points="48,128 192,128" /><polyline points="48,128 192,128" />
        <line x1="126" y1="128" x2="126" y2="178" /><circle class="net-junc" cx="126" cy="128" r="3.2" fill="#ef4444" />
        <line x1="716" y1="88" x2="716" y2="112" />
      </g>
      <g class="sch-net" data-net="SW_NODE" stroke="#f59e0b" stroke-width="2.6" fill="none">
        <polyline class="net-hit" points="288,128 350,128" /><polyline points="288,128 350,128" />
      </g>
      <g class="sch-net" data-net="+5V_OUT" stroke="#10b981" stroke-width="2.4" fill="none">
        <polyline class="net-hit" points="426,128 548,128" /><polyline points="426,128 548,128" />
        <line x1="464" y1="128" x2="464" y2="178" /><line x1="518" y1="128" x2="518" y2="152" />
        <circle class="net-junc" cx="464" cy="128" r="3.2" fill="#10b981" /><circle class="net-junc" cx="518" cy="128" r="3.2" fill="#10b981" />
      </g>
      <g class="sch-net" data-net="FB_NODE" stroke="#c084fc" stroke-width="2" fill="none">
        <polyline class="net-hit" points="518,194 518,202 332,202 332,168 288,168" />
        <polyline points="518,194 518,202 332,202 332,168 288,168" />
        <circle class="net-junc" cx="518" cy="202" r="3.2" fill="#c084fc" />
      </g>
      <g class="sch-net" data-net="PWM_G" stroke="#38bdf8" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="592,206 680,206" /><polyline points="592,206 680,206" />
      </g>
      <g stroke="#10b981" stroke-width="2" fill="none" pointer-events="none">
        <line x1="126" y1="190" x2="126" y2="256" /><line x1="240" y1="186" x2="240" y2="256" />
        <line x1="464" y1="190" x2="464" y2="256" /><line x1="518" y1="240" x2="518" y2="256" />
        <line x1="716" y1="226" x2="716" y2="256" /><line x1="126" y1="256" x2="716" y2="256" />
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" pointer-events="none">
        <text x="58" y="118" fill="#ef4444">+12V IN</text><text x="318" y="118" text-anchor="middle" fill="#fbbf24">SW (500kHz)</text>
        <text x="536" y="118" text-anchor="end" fill="#34d399">+5V / 2A</text><text x="406" y="216" text-anchor="middle" fill="#c084fc">FB (0.8V)</text>
        <line x1="704" y1="88" x2="728" y2="88" stroke="#ef4444" stroke-width="2.5" /><text x="716" y="82" text-anchor="middle" fill="#ef4444">+12V</text>
        <text x="600" y="198" fill="#38bdf8">PWM 3.3V</text>
      </g>
      <g class="sch-comp" data-comp="C_IN">
        <rect class="comp-hit" x="106" y="168" width="44" height="32" fill="transparent" stroke="transparent" />
        <line class="comp-outline" x1="112" y1="178" x2="140" y2="178" stroke="#e2e8f0" stroke-width="2.5" />
        <line class="comp-outline" x1="112" y1="190" x2="140" y2="190" stroke="#e2e8f0" stroke-width="2.5" />
        <text x="145" y="182" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fde047">C_IN</text>
        <text x="145" y="195" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">22µF</text>
      </g>
      <g class="sch-comp selected" data-comp="U_BUCK">
        <rect class="comp-hit" x="192" y="106" width="96" height="80" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8" />
        <text x="240" y="99" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#fde047">U1</text>
        <text x="240" y="142" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#ffffff">MP1584EN</text>
        <text x="240" y="156" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">BUCK 3A</text>
        <text x="198" y="131" font-family="JetBrains Mono, monospace" font-size="8" fill="#f87171">VIN</text>
        <text x="282" y="131" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24">SW</text>
        <text x="282" y="171" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#c084fc">FB</text>
        <text x="240" y="180" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#34d399">GND</text>
      </g>
      <g class="sch-comp" data-comp="L1">
        <rect class="comp-hit" x="348" y="108" width="80" height="40" fill="transparent" stroke="transparent" />
        <path class="comp-outline" d="M 350 128 Q 359 108 369 128 Q 379 108 388 128 Q 398 108 407 128 Q 417 108 426 128" fill="none" stroke="#34d399" stroke-width="2.4" />
        <text x="388" y="103" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">L1 (10µH)</text>
        <text x="388" y="146" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">I_sat 3.5A</text>
      </g>
      <g class="sch-comp" data-comp="FB_DIV">
        <rect x="498" y="148" width="58" height="96" fill="transparent" />
        <rect class="comp-hit" x="508" y="152" width="20" height="40" rx="2" fill="#1e293b" stroke="#c084fc" stroke-width="1.6" />
        <text x="532" y="174" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#fde047">52.3k</text>
        <rect x="508" y="208" width="20" height="32" rx="2" fill="#1e293b" stroke="#c084fc" stroke-width="1.6" />
        <text x="532" y="226" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#fde047">10k</text>
      </g>
      <g class="sch-comp" data-comp="Q1_FAN">
        <rect x="650" y="106" width="134" height="132" fill="transparent" />
        <rect class="comp-hit" x="688" y="112" width="56" height="44" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6" />
        <text x="716" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#ffffff">FAN 12V</text>
        <polygon points="756,144 772,144 764,124" fill="#fbbf24" stroke="#f59e0b" stroke-width="1.3" />
        <line x1="756" y1="124" x2="772" y2="124" stroke="#f59e0b" stroke-width="2" />
        <polyline points="744,120 764,120 764,148 744,148" fill="none" stroke="#f59e0b" stroke-width="1.4" />
        <text x="764" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24">D_FB</text>
        <line x1="716" y1="156" x2="716" y2="184" stroke="#38bdf8" stroke-width="2" />
        <rect x="680" y="184" width="72" height="42" rx="4" fill="#1e293b" stroke="#34d399" stroke-width="1.8" />
        <text x="716" y="203" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#34d399">Q1 N-MOS</text>
        <text x="716" y="216" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#94a3b8">AO3400A</text>
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8" pointer-events="none">
        <rect x="24" y="302" width="460" height="100" rx="4" fill="rgba(15,23,42,0.55)" stroke="#334155" />
        <text x="36" y="322" font-weight="700" fill="#e2e8f0">NGUYÊN TẮC VÀNG THIẾT KẾ NGUỒN BUCK &amp; TẢI CẢM:</text>
        <text x="36" y="342">• Giữ vòng Hot Loop (C_IN ↔ U1) nhỏ nhất &amp; dây SW dày ngắn để triệt EMI.</text>
        <text x="36" y="360">• Đường FB nhạy cảm luôn đi vòng xa nút SW và bụng cuộn cảm L1.</text>
        <text x="36" y="378" fill="#fbbf24">• Mọi tải cảm (Quạt, Relay) BẮT BUỘC có Diode Flyback D_FB song song ngược.</text>
        <rect x="498" y="302" width="298" height="100" rx="4" fill="rgba(15,23,42,0.75)" stroke="#475569" />
        <text x="510" y="328" font-size="10" font-weight="700" fill="#fbbf24">TITLE: BUCK_SMPS_AND_PWM.SchDoc</text>
        <text x="510" y="356" fill="#cbd5e1">TRACK 3 • 12V→5V BUCK &amp; MOSFET PWM</text>
        <text x="510" y="384" fill="#38bdf8">SHEET 3 OF 6</text>
      </g>
    `
  },
  {
    id: 'usbc_hs',
    badge: 'TRACK 4',
    title: 'Mạch 4: USB-C (CC 5.1kΩ) + TVS ESD 90Ω & Thạch anh',
    subtitle: 'USBC_HIGHSPEED_4L.SchDoc',
    defaultComp: 'R_CC',
    nets: [
      { id: 'USB_DP', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
      { id: 'USB_DM', cls: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
      { id: 'CC_LINE', cls: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
      { id: 'OSC_NET', cls: 'border-purple-500/40 bg-purple-500/15 text-purple-300' }
    ],
    netInfo: {
      'USB_DP': 'Net USB_DP (D+): Đi song song cùng USB_DM thành cặp vi sai 90Ω chạy xuyên thẳng qua chân TVS D1 (flow-through), không cắt mặt phẳng L2 GND.',
      'USB_DM': 'Net USB_DM (D−): Cân bằng chiều dài với USB_DP bằng Length Tuning (T+R).',
      'CC_LINE': 'Net CC1 & CC2: MỖI chân CC1 và CC2 nối qua 1 điện trở 5.1kΩ ĐỘC LẬP xuống GND để bộ sạc USB-C PD nhận diện thiết bị và cấp 5V.',
      'OSC_NET': 'Net OSC_IN / OSC_OUT: Đường thạch anh 8 MHz trở kháng cao, đặt sát chân MCU với cặp tụ tải C0G/NP0 18pF.'
    },
    missions: [
      { id: 'sm-hs1', targetComps: ['R_CC'], text: 'Nhấp vào cặp điện trở 5.1kΩ (CC1/CC2) bắt buộc để cổng USB-C cấp nguồn 5V.' },
      { id: 'sm-hs2', targetComps: ['D_TVS'], text: 'Nhấp vào IC bảo vệ tĩnh điện TVS ESD (USBLC6) trên đường USB D+/D−.' },
      { id: 'sm-hs3', targetComps: ['XTAL_BLK'], text: 'Nhấp vào khối Thạch anh 8MHz + 2 tụ tải C0G/NP0 cấp nhịp cho USB.' }
    ],
    components: {
      J_USBC: { block: 'KHỐI 1: CỔNG USB-C 16-PIN', title: 'J1 — Cổng USB Type-C (Sink 5V)', role: 'Cấp nguồn VBUS và truyền dữ liệu vi sai USB 2.0 (D+/D−).', theory: 'Khác với Micro-USB, cổng USB-C thông minh chỉ bật nguồn 5V từ cáp C-to-C khi phát hiện 2 trở 5.1kΩ ở CC1 và CC2.', formula: 'Z_diff(D+/D−) = 90 Ω ± 10%', pitfall: 'Nối chung CC1 và CC2 vào cùng 1 điện trở 5.1kΩ sẽ lỗi với cáp USB-C có chip e-Marker!' },
      R_CC: { block: 'KHỐI 1: CẤU HÌNH USB-C', title: 'R_CC1 & R_CC2 — Hai trở 5.1kΩ độc lập xuống GND', role: 'Báo hiệu cho bộ sạc/Laptop biết bo mạch là thiết bị nhận nguồn (UFP / Sink 5V).', theory: 'Mỗi chân CC1 và CC2 PHẢI dùng 1 điện trở 5.1kΩ (1% hoặc 5%) riêng nối xuống GND.', formula: 'CC1 → 5.1kΩ → GND  |  CC2 → 5.1kΩ → GND', pitfall: 'Quên 2 điện trở này: cắm cáp USB-A→C thì chạy, nhưng cắm cáp C→C từ MacBook/Sạc PD sẽ TẮT NGÓM (0V)!' },
      D_TVS: { block: 'KHỐI 2: BẢO VỆ ESD HIGH-SPEED', title: 'D1 — IC TVS ESD Siêu thấp điện dung (USBLC6-2SC6)', role: 'Xả tia tĩnh điện ±15kV từ tay người cắm cáp xuống GND trong vòng < 1 ns.', theory: 'Điện dung ký sinh cực nhỏ (~1–3 pF) để không làm méo sóng USB. Layout đi dây thẳng xuyên qua IC (không tạo nhánh cụt Stub).', formula: 'C_line ≈ 1.8 pF • Đặt ngay sát cổng USB-C', pitfall: 'Đặt TVS sau MCU hoặc tạo nhánh rẽ dài làm tia ESD đánh vào chip trước.' },
      U_MCU: { block: 'KHỐI 3: MCU USB 2.0 FULL-SPEED', title: 'U2 — STM32 / RP2040 (USB 2.0 FS)', role: 'Xử lý giao tiếp USB 2.0 Full-Speed (12 Mbps) và hệ thống trên bo 4 lớp có mặt phẳng L2 Solid GND.', theory: 'Đường USB chạy trên L1 ngay phía trên mặt phẳng L2 GND (Prepreg 3313) đảm bảo Return Path liền mạch.', formula: 'Prepreg 3313 (0.10mm): W ≈ 0.17mm, S = 0.15mm (chưa mask; ~0.14–0.15mm khi đã bù Solder Mask)', pitfall: 'Cắt khe mặt phẳng L2 GND dưới D+/D− làm rớt kết nối USB và trượt EMI.' },
      XTAL_BLK: { block: 'KHỐI 4: THẠCH ANH XUNG NHỊP', title: 'Y1 (8 MHz) + C1/C2 (18pF C0G) — Bộ tạo nhịp', role: 'Tạo xung nhịp sai số < 50 ppm bắt buộc cho chuẩn giao tiếp USB.', theory: 'Tính tụ tải từ Datasheet thạch anh (C_L = 12pF, C_stray ≈ 3pF): C1 = C2 = 2×(12−3) = 18 pF (loại C0G/NP0).', formula: 'C1 = C2 = 2 × (C_L − C_stray) = 18 pF (C0G)', pitfall: 'Dùng tụ X7R/Y5V thay vì C0G hoặc đặt thạch anh xa MCU khiến USB không nhận.' }
    },
    svg: `
      <defs><pattern id="sch-grid4" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="rgba(148,163,184,0.22)" /></pattern></defs>
      <rect x="6" y="6" width="808" height="418" rx="4" fill="url(#sch-grid4)" stroke="#475569" stroke-width="1.5" />
      <g id="sch-blocks-layer" pointer-events="none">
        <rect x="24" y="28" width="212" height="252" rx="8" fill="rgba(245,158,11,0.06)" stroke="rgba(245,158,11,0.4)" stroke-dasharray="5 4" />
        <text x="34" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fbbf24">1. USB-C &amp; CC 5.1kΩ</text>
        <rect x="248" y="28" width="166" height="252" rx="8" fill="rgba(16,185,129,0.06)" stroke="rgba(16,185,129,0.4)" stroke-dasharray="5 4" />
        <text x="258" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#34d399">2. TVS ESD 90Ω</text>
        <rect x="426" y="28" width="176" height="252" rx="8" fill="rgba(56,189,248,0.06)" stroke="rgba(56,189,248,0.4)" stroke-dasharray="5 4" />
        <text x="436" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#38bdf8">3. STM32 USB HS</text>
        <rect x="614" y="28" width="182" height="252" rx="8" fill="rgba(192,132,252,0.06)" stroke="rgba(192,132,252,0.4)" stroke-dasharray="5 4" />
        <text x="624" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#c084fc">4. THẠCH ANH C0G</text>
      </g>
      <g class="sch-net" data-net="USB_DP" stroke="#34d399" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="104,126 462,126" /><polyline points="104,126 462,126" />
      </g>
      <g class="sch-net" data-net="USB_DM" stroke="#38bdf8" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="104,154 462,154" /><polyline points="104,154 462,154" />
      </g>
      <g class="sch-net" data-net="CC_LINE" stroke="#f59e0b" stroke-width="2" fill="none">
        <polyline class="net-hit" points="104,190 158,190 158,204" /><polyline class="net-hit" points="104,214 202,214 202,204" />
        <polyline points="104,190 158,190 158,204" /><polyline points="104,214 202,214 202,204" />
      </g>
      <g class="sch-net" data-net="OSC_NET" stroke="#c084fc" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="566,136 672,136" /><polyline class="net-hit" points="566,184 672,184" />
        <polyline points="566,136 672,136" /><polyline points="566,184 672,184" />
        <line x1="640" y1="136" x2="640" y2="210" /><line x1="712" y1="184" x2="712" y2="210" />
        <circle class="net-junc" cx="640" cy="136" r="3" fill="#c084fc" /><circle class="net-junc" cx="712" cy="184" r="3" fill="#c084fc" />
      </g>
      <g stroke="#10b981" stroke-width="2" fill="none" pointer-events="none">
        <line x1="158" y1="242" x2="158" y2="262" /><line x1="202" y1="242" x2="202" y2="262" />
        <line x1="330" y1="180" x2="330" y2="262" /><line x1="640" y1="222" x2="640" y2="262" /><line x1="712" y1="222" x2="712" y2="262" />
        <line x1="158" y1="262" x2="712" y2="262" />
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" pointer-events="none">
        <text x="190" y="118" fill="#34d399">USB_DP (90Ω)</text><text x="190" y="168" fill="#38bdf8">USB_DM (90Ω)</text>
        <text x="604" y="128" fill="#c084fc">OSC_IN</text><text x="604" y="198" fill="#c084fc">OSC_OUT</text>
      </g>
      <g class="sch-comp" data-comp="J_USBC">
        <rect class="comp-hit" x="40" y="102" width="64" height="130" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.8" />
        <text x="72" y="95" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#fde047">J1</text>
        <text x="72" y="144" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#ffffff">USB-C</text>
        <text x="98" y="129" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#34d399">D+</text>
        <text x="98" y="157" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#38bdf8">D−</text>
        <text x="98" y="193" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24">CC1</text>
        <text x="98" y="217" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24">CC2</text>
      </g>
      <g class="sch-comp selected" data-comp="R_CC">
        <rect x="142" y="194" width="76" height="58" fill="transparent" />
        <rect class="comp-hit" x="148" y="204" width="20" height="38" rx="2" fill="#1e293b" stroke="#f59e0b" stroke-width="1.6" />
        <rect x="192" y="204" width="20" height="38" rx="2" fill="#1e293b" stroke="#f59e0b" stroke-width="1.6" />
        <text x="180" y="198" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#fde047">2 × 5.1kΩ</text>
      </g>
      <g class="sch-comp" data-comp="D_TVS">
        <rect class="comp-hit" x="284" y="106" width="92" height="74" rx="4" fill="#1e293b" stroke="#34d399" stroke-width="1.8" />
        <text x="330" y="99" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#fde047">D1</text>
        <text x="330" y="140" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#ffffff">USBLC6</text>
        <text x="330" y="155" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#34d399">TVS ±15kV</text>
      </g>
      <g class="sch-comp" data-comp="U_MCU">
        <rect class="comp-hit" x="462" y="104" width="104" height="114" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />
        <text x="514" y="97" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#fde047">U2</text>
        <text x="514" y="156" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#ffffff">STM32</text>
        <text x="514" y="170" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#38bdf8">USB 2.0 FS (12M)</text>
        <text x="468" y="129" font-family="JetBrains Mono, monospace" font-size="8" fill="#34d399">D+</text>
        <text x="468" y="157" font-family="JetBrains Mono, monospace" font-size="8" fill="#38bdf8">D−</text>
      </g>
      <g class="sch-comp" data-comp="XTAL_BLK">
        <rect x="626" y="116" width="140" height="122" fill="transparent" />
        <rect class="comp-hit" x="672" y="128" width="56" height="64" rx="4" fill="#1e293b" stroke="#c084fc" stroke-width="1.8" />
        <text x="700" y="120" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">Y1 (8MHz)</text>
        <text x="700" y="164" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#ffffff">XTAL</text>
        <line x1="628" y1="210" x2="652" y2="210" stroke="#c084fc" stroke-width="2.4" /><line x1="628" y1="222" x2="652" y2="222" stroke="#c084fc" stroke-width="2.4" />
        <line x1="700" y1="210" x2="724" y2="210" stroke="#c084fc" stroke-width="2.4" /><line x1="700" y1="222" x2="724" y2="222" stroke="#c084fc" stroke-width="2.4" />
        <text x="676" y="238" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fde047">C1, C2 = 18pF C0G</text>
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8" pointer-events="none">
        <rect x="24" y="302" width="460" height="100" rx="4" fill="rgba(15,23,42,0.55)" stroke="#334155" />
        <text x="36" y="322" font-weight="700" fill="#e2e8f0">CHUẨN HIGH-SPEED USB-C &amp; CLOCK 4 LỚP:</text>
        <text x="36" y="342">• 2 trở 5.1kΩ ĐỘC LẬP trên CC1 &amp; CC2 để nhận 5V từ mọi cáp USB-C PD.</text>
        <text x="36" y="360">• D+/D− 90Ω chạy xuyên thẳng qua TVS D1 trên mặt phẳng L2 Solid GND.</text>
        <text x="36" y="378" fill="#c084fc">• Thạch anh Y1 dùng tụ C0G/NP0 tính theo C1 = C2 = 2(C_L − C_stray).</text>
        <rect x="498" y="302" width="298" height="100" rx="4" fill="rgba(15,23,42,0.75)" stroke="#475569" />
        <text x="510" y="328" font-size="10" font-weight="700" fill="#38bdf8">TITLE: USBC_HIGHSPEED_4L.SchDoc</text>
        <text x="510" y="356" fill="#cbd5e1">TRACK 4 • USB-C 90Ω &amp; CRYSTAL</text>
        <text x="510" y="384" fill="#38bdf8">SHEET 4 OF 6</text>
      </g>
    `
  },
  {
    id: 'liion_pp',
    badge: 'TRACK 3',
    title: 'Mạch 5: Sạc Pin Li-ion 1S (TP4056) + Power Path & BMS',
    subtitle: 'LIION_POWER_PATH.SchDoc',
    defaultComp: 'Q_PP',
    nets: [
      { id: 'VBUS_5V', cls: 'border-red-500/40 bg-red-500/15 text-red-300' },
      { id: 'VBAT_1S', cls: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
      { id: 'VSYS', cls: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' },
      { id: '+3V3_LP', cls: 'border-sky-500/40 bg-sky-500/15 text-sky-300' }
    ],
    netInfo: {
      'VBUS_5V': 'Net VBUS_5V: Khi cắm USB, 5V đi qua Diode Schottky D1 cấp thẳng VSYS, đồng thời kéo Gate P-MOSFET Q1 lên 5V để NGẮT pin khỏi tải!',
      'VBAT_1S': 'Net VBAT_1S (3.0V–4.2V): Cực dương pin Li-ion sau bảo vệ BMS DW01A, chỉ nối vào tải khi rút cáp USB.',
      'VSYS': 'Net VSYS (3.0V–4.7V): Đường nguồn hệ thống không gián đoạn, tự động chuyển mượt giữa USB và Pin Li-ion.',
      '+3V3_LP': 'Net +3V3_LP: Đầu ra LDO Low-Iq (XC6206: Iq ~1 µA / AP2112K: Iq ~55 µA) nuôi MCU chạy nhiều tháng ở chế độ Deep Sleep.'
    },
    missions: [
      { id: 'sm-pp1', targetComps: ['Q_PP'], text: 'Nhấp vào P-MOSFET chuyển mạch Power Path Q1 (AO3401A) để xem cách ngắt pin khi cắm USB.' },
      { id: 'sm-pp2', targetComps: ['U_CHG'], text: 'Nhấp vào IC sạc TP4056 & trở R_PROG cài dòng sạc 500 mA.' },
      { id: 'sm-pp3', targetComps: ['U_LDO'], text: 'Nhấp vào LDO Low-Iq (AP2112K) thay thế AMS1117 cho thiết bị chạy pin.' }
    ],
    components: {
      U_CHG: { block: 'KHỐI 1: SẠC CC/CV LI-ION', title: 'U1 — IC Sạc TP4056 + R_PROG (2.4kΩ)', role: 'Sạc pin Li-ion 1S theo 2 giai đoạn CC (500 mA) → CV (4.20V ±1%) và tự ngắt khi dòng tụt < C/10.', theory: 'Nhờ mạch Power Path tách tải ra khỏi chân BAT, TP4056 đo đúng dòng sạc thực của pin mà không bị dòng tải MCU đánh lừa.', formula: 'I_chg = 1200 V / R_PROG (Ω) = 1200 / 2400 Ω = 0.5 A = 500 mA', pitfall: 'Không có Power Path mà vừa cắm USB vừa chạy tải > 100 mA sẽ làm TP4056 ép 4.2V mãi mãi gây phồng pin!' },
      Q_PP: { block: 'KHỐI 2: POWER PATH TỰ ĐỘNG', title: 'Q1 (AO3401A P-MOSFET) + D1 (SS34) + R_PD (100kΩ)', role: 'Van chuyển nguồn tự động USB ↔ Pin trong < 1 µs không làm sập reset vi điều khiển.', theory: 'Cắm USB (5V): V_G = 5V ≥ V_S ⇒ Q1 KHÓA (tách pin), USB đi qua D1 nuôi VSYS. Rút USB: R_PD kéo V_G = 0V ⇒ V_GS = −3.7V ⇒ Q1 DẪN nối pin ra VSYS!', formula: 'R_DS(on) ≈ 50 mΩ → tổn hao pin chỉ 15 mV @ 300 mA', pitfall: 'Lắp ngược cực Drain–Source của P-MOSFET khiến Body Diode dẫn ngược áp 5V thẳng vào pin Li-ion cực kỳ nguy hiểm!' },
      BMS: { block: 'KHỐI 2: BẢO VỆ PIN BMS', title: 'DW01A + FS8205A — Mạch bảo vệ Pin 1S', role: 'Cắt mạch tức thì khi pin tụt < 2.4V (±0.1V, hồi phục 3.0V — quá xả), vượt > 4.28V (±0.05V — quá áp) hoặc chập tải quá dòng.', theory: 'Ngắt ở phía cực âm B− bằng cặp N-MOSFET đấu lưng chừng (Back-to-Back) chống cả dòng sạc lẫn dòng xả quá mức.', formula: 'V_OD ≈ 2.4V (hồi phục 3.0V) • V_OC ≈ 4.28V', pitfall: 'Để pin Li-ion xả kiệt xuống dưới 2.0V sẽ phá hủy cấu trúc hóa học bên trong cell pin.' },
      U_LDO: { block: 'KHỐI 3: ỔN ÁP SIÊU TIẾT KIỆM', title: 'U2 — LDO Low-Iq (AP2112K-3.3, Iq = 55µA / XC6206 1µA)', role: 'Hạ áp từ VSYS (3.5–4.7V) xuống +3.3V với điện áp rơi Dropout cực nhỏ (< 0.25V).', theory: 'Dòng tĩnh siêu nhỏ giúp thiết bị IoT ở chế độ ngủ Deep Sleep chạy bền 6–12 tháng trên 1 cục pin 18650.', formula: 'V_dropout ≈ 0.2V @ 300 mA', pitfall: 'Dùng AMS1117 (Dropout 1.2V, Iq 5 mA) sẽ sập nguồn ngay khi pin còn 80% và cạn sạch pin sau 2 tuần dù MCU ngủ!' }
    },
    svg: `
      <defs><pattern id="sch-grid5" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="rgba(148,163,184,0.22)" /></pattern></defs>
      <rect x="6" y="6" width="808" height="418" rx="4" fill="url(#sch-grid5)" stroke="#475569" stroke-width="1.5" />
      <g id="sch-blocks-layer" pointer-events="none">
        <rect x="24" y="28" width="240" height="252" rx="8" fill="rgba(239,68,68,0.06)" stroke="rgba(239,68,68,0.4)" stroke-dasharray="5 4" />
        <text x="34" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#f87171">1. USB 5V &amp; SẠC TP4056</text>
        <rect x="276" y="28" width="270" height="252" rx="8" fill="rgba(245,158,11,0.07)" stroke="rgba(245,158,11,0.45)" stroke-dasharray="5 4" />
        <text x="286" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fbbf24">2. P-MOSFET POWER PATH &amp; BMS</text>
        <rect x="558" y="28" width="238" height="252" rx="8" fill="rgba(16,185,129,0.06)" stroke="rgba(16,185,129,0.4)" stroke-dasharray="5 4" />
        <text x="568" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#34d399">3. LDO LOW-IQ → +3V3_LP</text>
      </g>
      <g class="sch-net" data-net="VBUS_5V" stroke="#ef4444" stroke-width="2.4" fill="none">
        <polyline class="net-hit" points="48,110 382,110" /><polyline points="48,110 382,110" />
        <line x1="150" y1="110" x2="150" y2="150" /><circle class="net-junc" cx="150" cy="110" r="3.2" fill="#ef4444" />
        <line x1="330" y1="110" x2="330" y2="164" /><circle class="net-junc" cx="330" cy="110" r="3.2" fill="#ef4444" />
      </g>
      <g class="sch-net" data-net="VBAT_1S" stroke="#f59e0b" stroke-width="2.4" fill="none">
        <polyline class="net-hit" points="210,192 316,192" /><polyline points="210,192 316,192" />
        <line x1="254" y1="192" x2="254" y2="232" /><circle class="net-junc" cx="254" cy="192" r="3.2" fill="#f59e0b" />
      </g>
      <g class="sch-net" data-net="VSYS" stroke="#10b981" stroke-width="2.4" fill="none">
        <polyline class="net-hit" points="444,110 510,110 510,152 602,152" /><polyline points="444,110 510,110 510,152 602,152" />
        <polyline points="404,192 510,192 510,152" /><circle class="net-junc" cx="510" cy="152" r="3.4" fill="#10b981" />
      </g>
      <g class="sch-net" data-net="+3V3_LP" stroke="#38bdf8" stroke-width="2.4" fill="none">
        <polyline class="net-hit" points="706,152 778,152" /><polyline points="706,152 778,152" />
      </g>
      <g class="sch-comp" data-comp="U_CHG">
        <rect class="comp-hit" x="92" y="150" width="118" height="74" rx="4" fill="#1e293b" stroke="#f87171" stroke-width="1.8" />
        <text x="151" y="143" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">U1 • TP4056</text>
        <text x="151" y="184" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#ffffff">CC/CV 4.2V</text>
        <text x="151" y="200" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#fca5a5">R_PROG = 2.4kΩ</text>
      </g>
      <g class="sch-comp selected" data-comp="Q_PP">
        <rect class="comp-hit" x="316" y="158" width="88" height="66" rx="4" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8" />
        <text x="360" y="186" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#ffffff">AO3401A</text>
        <text x="360" y="202" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#fde047">P-MOSFET + D1</text>
        <rect x="382" y="96" width="62" height="28" rx="4" fill="#1e293b" stroke="#fbbf24" stroke-width="1.5" />
        <text x="413" y="114" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#fde047">D1 SS34</text>
      </g>
      <g class="sch-comp" data-comp="BMS">
        <rect class="comp-hit" x="286" y="232" width="160" height="36" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.6" />
        <text x="366" y="254" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#fde047">Li-ion 1S + BMS DW01A</text>
      </g>
      <g class="sch-comp" data-comp="U_LDO">
        <rect class="comp-hit" x="602" y="114" width="104" height="78" rx="4" fill="#1e293b" stroke="#34d399" stroke-width="1.8" />
        <text x="654" y="106" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">U2</text>
        <text x="654" y="150" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#ffffff">AP2112K</text>
        <text x="654" y="166" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#34d399">Low-Iq 3.3V</text>
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8" pointer-events="none">
        <rect x="24" y="302" width="460" height="100" rx="4" fill="rgba(15,23,42,0.55)" stroke="#334155" />
        <text x="36" y="322" font-weight="700" fill="#e2e8f0">NGUYÊN LÝ POWER PATH CHUẨN IOT PIN LI-ION:</text>
        <text x="36" y="342">• Cắm USB 5V → D1 nuôi trực tiếp tải VSYS, Q1 khóa cách ly pin giúp TP4056 ngắt sạc đúng điểm C/10.</text>
        <text x="36" y="360">• Rút USB → R_PD 100kΩ kéo Gate Q1 về 0V, Q1 mở tức thì nối Pin sang VSYS không reset MCU.</text>
        <text x="36" y="378" fill="#34d399">• Kết hợp LDO Low-Iq giúp mạch Deep Sleep chạy bền 6–12 tháng!</text>
        <rect x="498" y="302" width="298" height="100" rx="4" fill="rgba(15,23,42,0.75)" stroke="#475569" />
        <text x="510" y="328" font-size="10" font-weight="700" fill="#fbbf24">TITLE: LIION_POWER_PATH.SchDoc</text>
        <text x="510" y="356" fill="#cbd5e1">TRACK 3 • TP4056 + POWER PATH</text>
        <text x="510" y="384" fill="#38bdf8">SHEET 5 OF 6</text>
      </g>
    `
  },
  {
    id: 'rs485_rf',
    badge: 'TRACK 4 (SENIOR)',
    title: 'Mạch 6: RS-485 Công nghiệp (SM712/120Ω) & RF 2.4G (Pi-Matching)',
    subtitle: 'INDUSTRIAL_RS485_RF.SchDoc',
    defaultComp: 'D_SM712',
    nets: [
      { id: 'RS485_AB', cls: 'border-amber-500/40 bg-amber-500/15 text-amber-300' },
      { id: 'UART_MCU', cls: 'border-sky-500/40 bg-sky-500/15 text-sky-300' },
      { id: 'RF_50', cls: 'border-purple-500/40 bg-purple-500/15 text-purple-300' }
    ],
    netInfo: {
      'RS485_AB': 'Cặp dây vi sai công nghiệp A/B (120 Ω): Đi thẳng từ Terminal J1 → PPTC hạn xung → TVS SM712 → Trở đầu cuối 120 Ω → MAX485.',
      'UART_MCU': 'Net TX/RX/DE từ ESP32-C3 điều khiển chiều truyền/nhận Half-Duplex của bộ thu phát RS-485.',
      'RF_50': 'Đường truyền sóng RF 2.4 GHz trở kháng 50 Ω (CPWG) đi qua mạng Pi-Matching (C1–L1–C2) thẳng ra Anten PCB Keepout!'
    },
    missions: [
      { id: 'sm-rf1', targetComps: ['D_SM712'], text: 'Nhấp vào Diode TVS bất đối xứng SM712 (−7V/+12V) đặt ngay cửa ngõ RS-485.' },
      { id: 'sm-rf2', targetComps: ['PI_NET'], text: 'Nhấp vào mạng phối hợp trở kháng Pi-Matching (C–L–C) trên nhánh RF 50 Ω.' },
      { id: 'sm-rf3', targetComps: ['ANT_2G4'], text: 'Nhấp vào Anten PCB 2.4 GHz với vùng cấm phủ đồng Keepout.' }
    ],
    components: {
      J_485: { block: 'KHỐI 1: CỔNG RS-485 CÔNG NGHIỆP', title: 'J1 — Domino RS-485 + 2× PPTC (10Ω)', role: 'Tiếp nhận cáp xoắn đôi 300 m, mắc nối tiếp PPTC/trở chống xung hạn dòng sét lan truyền trước TVS.', theory: 'PPTC phối hợp cùng TVS SM712 tạo tầng bảo vệ Surge/ESD chuẩn IEC 61000-4-2/4-5.', formula: 'Z_diff cáp xoắn đôi = 120 Ω', pitfall: 'Không có PPTC/trở hạn dòng nối tiếp có thể làm chập cháy TVS khi gặp sét lan truyền năng lượng cao.' },
      D_SM712: { block: 'KHỐI 1: BẢO VỆ ESD & TERMINATION', title: 'D1 (SM712 TVS −7V/+12V) + R_T (120Ω)', role: 'Kẹp xung tĩnh điện ±15kV ngay sát cổng J1 và triệt phản xạ sóng cuối đường cáp bằng R_T = 120Ω.', theory: 'SM712 được thiết kế riêng với ngưỡng bất đối xứng −7V/+12V khớp hoàn hảo chuẩn Common-Mode của RS-485.', formula: 'V_RWM = −7V / +12V • R_term = 120 Ω', pitfall: 'Chọn nhầm TVS 5V sẽ kẹp cụt tín hiệu RS-485 ở dải điện áp dương +7V..+12V!' },
      U_485: { block: 'KHỐI 2: THU PHÁT & MCU RF', title: 'U1 (MAX485 / SN65HVD72) + ESP32-C3', role: 'Chuyển đổi UART 3.3V sang tín hiệu vi sai A/B bền nhiễu nhà xưởng và kết nối Wi-Fi/BLE 2.4 GHz.', theory: 'Luôn gắn tụ Decoupling 100nF sát VCC và dùng Ferrite Bead ≥ 1000 mA lọc nhánh nguồn 3.3V cho phần RF.', formula: 'I_FB(rated) ≥ 2 × I_peak (400 mA) ⇒ ≥ 1000 mA', pitfall: 'Dùng Ferrite Bead 300 mA cho ESP32 sẽ bão hòa lõi từ ngay khi Wi-Fi phát gói tin!' },
      PI_NET: { block: 'KHỐI 3: PHỐI HỢP TRỞ KHÁNG RF', title: 'Mạng Pi-Matching (C1 – L1 – C2, gói 0402)', role: 'Cân chỉnh trở kháng đường truyền 50 Ω giữa chân RF của chip và Anten khi lắp vào vỏ nhựa thật.', theory: 'Mặc định gắn L1 = 0 Ω và để trống C1, C2 (DNP); khi đo bằng máy VNA sẽ tinh chỉnh trị số pF/nH để S11 < −10 dB.', formula: 'Z_0 = 50 Ω (CPWG + Via Fence ≤ 2 mm)', pitfall: 'Dùng gói 0805/1206 quá lớn trên đường 2.4 GHz tạo điện dung ký sinh lớn làm lệch trở kháng!' },
      ANT_2G4: { block: 'KHỐI 3: ANTEN PCB KEEPOUT', title: 'ANT1 — Anten PCB Meander 2.4 GHz', role: 'Bức xạ sóng vô tuyến Wi-Fi / BLE ra không gian tự do.', theory: 'Đặt sát mép bo và xóa TRẮNG đồng trên toàn bộ 4 lớp bên dưới bụng anten (Antenna Keepout).', formula: 'λ/4 @ 2.45 GHz ≈ 30.6 mm (trong không khí)', pitfall: 'Đổ đồng GND hoặc đi dây nguồn chạy dưới anten sẽ "giết chết" sóng Wi-Fi còn < 2 mét!' }
    },
    svg: `
      <defs><pattern id="sch-grid6" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="rgba(148,163,184,0.22)" /></pattern></defs>
      <rect x="6" y="6" width="808" height="418" rx="4" fill="url(#sch-grid6)" stroke="#475569" stroke-width="1.5" />
      <g id="sch-blocks-layer" pointer-events="none">
        <rect x="24" y="28" width="266" height="252" rx="8" fill="rgba(245,158,11,0.07)" stroke="rgba(245,158,11,0.45)" stroke-dasharray="5 4" />
        <text x="34" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fbbf24">1. RS-485 + PPTC + SM712 + 120Ω</text>
        <rect x="302" y="28" width="218" height="252" rx="8" fill="rgba(56,189,248,0.06)" stroke="rgba(56,189,248,0.4)" stroke-dasharray="5 4" />
        <text x="312" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#38bdf8">2. MAX485 &amp; ESP32 RF</text>
        <rect x="532" y="28" width="264" height="252" rx="8" fill="rgba(192,132,252,0.07)" stroke="rgba(192,132,252,0.45)" stroke-dasharray="5 4" />
        <text x="542" y="46" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#c084fc">3. 50Ω PI-MATCH &amp; KEEPOUT</text>
      </g>
      <g class="sch-net" data-net="RS485_AB" stroke="#fbbf24" stroke-width="2.4" fill="none">
        <polyline class="net-hit" points="104,132 324,132" /><polyline points="104,132 324,132" />
        <polyline class="net-hit" points="104,176 324,176" /><polyline points="104,176 324,176" />
      </g>
      <g class="sch-net" data-net="UART_MCU" stroke="#38bdf8" stroke-width="2.2" fill="none">
        <polyline class="net-hit" points="400,154 430,154" /><polyline points="400,154 430,154" />
      </g>
      <g class="sch-net" data-net="RF_50" stroke="#c084fc" stroke-width="2.6" fill="none">
        <polyline class="net-hit" points="508,154 686,154" /><polyline points="508,154 686,154" />
      </g>
      <g class="sch-comp" data-comp="J_485">
        <rect class="comp-hit" x="40" y="106" width="64" height="96" rx="4" fill="#1e293b" stroke="#fbbf24" stroke-width="1.8" />
        <text x="72" y="99" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">J1 + PPTC</text>
        <text x="72" y="150" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#ffffff">RS-485</text>
        <text x="72" y="168" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24">A+ / B−</text>
      </g>
      <g class="sch-comp selected" data-comp="D_SM712">
        <rect class="comp-hit" x="156" y="104" width="112" height="100" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8" />
        <text x="212" y="96" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">D1 • SM712</text>
        <text x="212" y="146" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#ffffff">TVS −7V/+12V</text>
        <text x="212" y="166" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#34d399">+ R_T = 120 Ω</text>
      </g>
      <g class="sch-comp" data-comp="U_485">
        <rect class="comp-hit" x="324" y="110" width="76" height="88" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />
        <text x="362" y="150" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#ffffff">MAX485</text>
        <text x="362" y="166" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#38bdf8">3.3V</text>
        <rect x="430" y="106" width="78" height="96" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />
        <text x="469" y="150" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#ffffff">ESP32</text>
        <text x="469" y="166" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#c084fc">RF 2.4G</text>
      </g>
      <g class="sch-comp" data-comp="PI_NET">
        <rect class="comp-hit" x="556" y="116" width="100" height="76" rx="4" fill="#1e293b" stroke="#c084fc" stroke-width="1.8" />
        <text x="606" y="108" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fde047">Pi-Matching</text>
        <text x="606" y="150" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#ffffff">C1 – L1 – C2</text>
        <text x="606" y="166" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#c084fc">50Ω CPWG</text>
      </g>
      <g class="sch-comp" data-comp="ANT_2G4">
        <rect class="comp-hit" x="686" y="100" width="94" height="110" rx="4" fill="rgba(192,132,252,0.12)" stroke="#f43f5e" stroke-width="1.8" stroke-dasharray="4 3" />
        <text x="733" y="92" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fb7185">ANT KEEPOUT</text>
        <path d="M 704 154 L 716 154 L 716 124 L 732 124 L 732 176 L 748 176 L 748 124 L 764 124 L 764 154" fill="none" stroke="#fde047" stroke-width="2.4" />
        <text x="733" y="198" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#fda4af">NO COPPER!</text>
      </g>
      <g font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8" pointer-events="none">
        <rect x="24" y="302" width="460" height="100" rx="4" fill="rgba(15,23,42,0.55)" stroke="#334155" />
        <text x="36" y="322" font-weight="700" fill="#e2e8f0">CHUẨN CÔNG NGHIỆP RS-485 &amp; RF 2.4 GHZ:</text>
        <text x="36" y="342">• RS-485: Đặt PPTC + TVS SM712 ngay sát domino J1 và gắn 120 Ω ở 2 đầu cáp.</text>
        <text x="36" y="360">• RF 2.4 GHz: Đi 50 Ω CPWG ngắn nhất qua 3 pad Pi-Matching 0402.</text>
        <text x="36" y="378" fill="#fb7185">• Xóa trắng đồng mọi lớp dưới vùng Anten Keepout để giữ trọn tầm phát!</text>
        <rect x="498" y="302" width="298" height="100" rx="4" fill="rgba(15,23,42,0.75)" stroke="#475569" />
        <text x="510" y="328" font-size="10" font-weight="700" fill="#c084fc">TITLE: INDUSTRIAL_RS485_RF.SchDoc</text>
        <text x="510" y="356" fill="#cbd5e1">TRACK 4 • RS-485 + RF 2.4 GHZ</text>
        <text x="510" y="384" fill="#38bdf8">SHEET 6 OF 6</text>
      </g>
    `
  }
];

// 8 Interactive Schematic Bug Hunt Challenges — Real Spoiler-Free Circuit Diagrams!
export const SCH_BUG_HUNTS = [
  {
    id: 'sbug-1',
    track: 'Cấp 1–2',
    title: 'Vụ án #1: Cắm cáp USB-C ↔ C vào sạc PD bo mạch tắt ngóm (0V)',
    prompt: 'Bo mạch dùng cổng USB-C cắm cáp USB-A→C thì chạy bình thường, nhưng cắm cáp C-to-C vào MacBook/sạc PD lại đo VBUS = 0V. Hãy soi kỹ sơ đồ và NHẤP VÀO vùng chứa lỗi!',
    bugTarget: 'bug',
    diagnosis: 'Hai chân cấu hình CC1 và CC2 của cổng USB-C J1 bị bỏ trống không nối gì!',
    consequence: 'Bộ nguồn USB-C PD không nhận thấy điện trở Rd = 5.1kΩ của thiết bị nhận nguồn (Sink) nên chủ động khóa VBUS ở 0V.',
    fix: 'Nối 2 điện trở 5.1kΩ ĐỘC LẬP: CC1 → 5.1kΩ → GND và CC2 → 5.1kΩ → GND.',
    diagramSvg: `
      <line x1="125" y1="84" x2="368" y2="84" stroke="#ef4444" stroke-width="2.2" />
      <line x1="230" y1="84" x2="230" y2="112" stroke="#ef4444" stroke-width="2" />
      <circle cx="230" cy="84" r="3" fill="#ef4444" />
      <line x1="230" y1="124" x2="230" y2="196" stroke="#10b981" stroke-width="2" />
      <line x1="125" y1="176" x2="155" y2="176" stroke="#10b981" stroke-width="2" />
      <line x1="155" y1="176" x2="155" y2="196" stroke="#10b981" stroke-width="2" />
      <line x1="428" y1="156" x2="428" y2="196" stroke="#10b981" stroke-width="2" />
      <line x1="155" y1="196" x2="428" y2="196" stroke="#10b981" stroke-width="2" />
      <text x="190" y="76" font-family="JetBrains Mono, monospace" font-size="9" fill="#f87171">VBUS 5V</text>
      <text x="515" y="88" font-family="JetBrains Mono, monospace" font-size="9" fill="#fbbf24">+3V3</text>
      <line x1="488" y1="96" x2="528" y2="96" stroke="#f59e0b" stroke-width="2.2" />
      <!-- Zone: J1 USB-C + CC1/CC2 (BUG) -->
      <g class="bug-zone-g cursor-pointer" data-zone-id="bug">
        <rect x="34" y="54" width="142" height="148" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <rect x="50" y="68" width="75" height="120" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.8" />
        <text x="58" y="106" text-anchor="start" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fde047">J1</text>
        <text x="58" y="120" text-anchor="start" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#e2e8f0">USB-C</text>
        <text x="119" y="88" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#f87171">VBUS</text>
        <text x="119" y="126" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">CC1</text>
        <line x1="125" y1="122" x2="148" y2="122" stroke="#94a3b8" stroke-width="1.6" />
        <path d="M 145 118 L 153 126 M 153 118 L 145 126" stroke="#ef4444" stroke-width="1.8" />
        <text x="119" y="150" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">CC2</text>
        <line x1="125" y1="146" x2="148" y2="146" stroke="#94a3b8" stroke-width="1.6" />
        <path d="M 145 142 L 153 150 M 153 142 L 145 150" stroke="#ef4444" stroke-width="1.8" />
        <text x="119" y="179" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#34d399">GND</text>
      </g>
      <!-- Zone: C1 10uF (OK) -->
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok1">
        <rect x="196" y="96" width="114" height="74" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <line x1="216" y1="112" x2="244" y2="112" stroke="#e2e8f0" stroke-width="2.5" />
        <line x1="216" y1="124" x2="244" y2="124" stroke="#e2e8f0" stroke-width="2.5" />
        <text x="252" y="118" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fde047">C1</text>
        <text x="252" y="132" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">10µF 16V</text>
      </g>
      <!-- Zone: U1 LDO (OK) -->
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok2">
        <rect x="352" y="54" width="152" height="114" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <rect x="368" y="68" width="120" height="88" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8" />
        <text x="428" y="106" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#ffffff">U1 AP2112K</text>
        <text x="428" y="122" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">LDO 3.3V / 0.6A</text>
        <text x="374" y="88" font-family="JetBrains Mono, monospace" font-size="8" fill="#f87171">IN</text>
        <text x="482" y="100" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24">OUT</text>
        <text x="428" y="150" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#34d399">GND</text>
      </g>
    `
  },
  {
    id: 'sbug-2',
    track: 'Cấp 1–2',
    title: 'Vụ án #2: Cầu chì F1 bị nối tắt trên PCB, không bao giờ ngắt',
    prompt: 'Sơ đồ đã đặt cầu chì tự phục hồi F1 500mA, nhưng khi đẩy sang Altium PCB lại thấy 2 chân F1 có dây đồng chập thẳng nhau. Soi kỹ ký hiệu và tên Net trên sơ đồ!',
    bugTarget: 'bug',
    diagnosis: 'Cả hai phía trái và phải của cầu chì F1 đều bị gán chung tên Net Label "+5V"!',
    consequence: 'Trình biên dịch Netlist coi 2 chân F1 là cùng 1 nút điện → nối tắt bỏ qua hoàn toàn cầu chì F1.',
    fix: 'Đổi tên đầu vào F1 thành VBUS_5V và giữ +5V cho đầu ra sau F1.',
    diagramSvg: `
      <line x1="115" y1="112" x2="210" y2="112" stroke="#ef4444" stroke-width="2.2" />
      <line x1="290" y1="112" x2="430" y2="112" stroke="#ef4444" stroke-width="2.2" />
      <line x1="430" y1="112" x2="430" y2="132" stroke="#ef4444" stroke-width="2" />
      <line x1="430" y1="144" x2="430" y2="190" stroke="#10b981" stroke-width="2" />
      <line x1="115" y1="168" x2="145" y2="168" stroke="#10b981" stroke-width="2" />
      <line x1="145" y1="168" x2="145" y2="190" stroke="#10b981" stroke-width="2" />
      <line x1="145" y1="190" x2="430" y2="190" stroke="#10b981" stroke-width="2" />
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok1">
        <rect x="34" y="72" width="98" height="114" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <rect x="48" y="88" width="67" height="90" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.8" />
        <text x="81" y="132" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">J1 USB</text>
        <text x="81" y="148" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">5V IN</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="bug">
        <rect x="152" y="64" width="206" height="106" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <text x="182" y="102" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#f87171">+5V</text>
        <text x="322" y="102" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#f87171">+5V</text>
        <rect x="210" y="96" width="80" height="32" rx="4" fill="#1e293b" stroke="#f87171" stroke-width="1.8" />
        <path d="M 220 112 Q 235 98 250 112 T 280 112" fill="none" stroke="#f87171" stroke-width="2" />
        <text x="250" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">F1 (PTC 500mA)</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok2">
        <rect x="382" y="76" width="136" height="104" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <line x1="414" y1="132" x2="446" y2="132" stroke="#e2e8f0" stroke-width="2.5" />
        <line x1="414" y1="144" x2="446" y2="144" stroke="#e2e8f0" stroke-width="2.5" />
        <text x="454" y="138" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#fde047">C1</text>
        <text x="454" y="152" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">10µF 16V</text>
      </g>
    `
  },
  {
    id: 'sbug-3',
    track: 'Cấp 2',
    title: 'Vụ án #3: Bus I2C không tìm thấy cảm biến, SDA & SCL kẹt 0V',
    prompt: 'STM32 giao tiếp cảm biến BME280 qua I2C nhưng lệnh I2C Scanner không thấy phản hồi nào, đo hai chân SDA/SCL luôn ở ~0V. Nhấp vào khu vực có lỗi thiết kế!',
    bugTarget: 'bug',
    diagnosis: 'Hai dây I2C_SDA và I2C_SCL nối thẳng từ STM32 sang BME280 mà hoàn toàn thiếu 2 điện trở kéo lên Pull-up (4.7kΩ lên +3V3)!',
    consequence: 'Ngõ ra Open-Drain chỉ kéo xuống 0V chứ không tự đẩy lên 3.3V được → tín hiệu chết cứng mức LOW.',
    fix: 'Bổ sung R_SDA = 4.7kΩ và R_SCL = 4.7kΩ nối lên nguồn +3V3.',
    diagramSvg: `
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok1">
        <rect x="34" y="58" width="138" height="142" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <rect x="48" y="76" width="110" height="108" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />
        <text x="103" y="122" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#ffffff">U1 STM32</text>
        <text x="103" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#38bdf8">VDD 3.3V + 100nF</text>
        <text x="152" y="112" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#c084fc">PB7/SDA</text>
        <text x="152" y="152" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#818cf8">PB6/SCL</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="bug">
        <rect x="184" y="76" width="190" height="106" rx="8" fill="rgba(30,41,59,0.45)" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3" />
        <line x1="158" y1="108" x2="400" y2="108" stroke="#c084fc" stroke-width="2.4" />
        <line x1="158" y1="148" x2="400" y2="148" stroke="#818cf8" stroke-width="2.4" />
        <text x="279" y="100" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#c084fc">I2C_SDA</text>
        <text x="279" y="140" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#818cf8">I2C_SCL</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok2">
        <rect x="386" y="58" width="140" height="142" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <rect x="400" y="76" width="112" height="108" rx="4" fill="#1e293b" stroke="#34d399" stroke-width="1.8" />
        <text x="456" y="122" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#ffffff">U2 BME280</text>
        <text x="456" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#34d399">VDD 3.3V • 0x76</text>
        <text x="406" y="112" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#c084fc">SDA</text>
        <text x="406" y="152" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#818cf8">SCL</text>
      </g>
    `
  },
  {
    id: 'sbug-4',
    track: 'Cấp 2',
    title: 'Vụ án #4: Terminal 115200 bps im lìm, không nhận được byte UART nào',
    prompt: 'STM32 gửi chuỗi "Hello" liên tục qua UART1 sang IC USB-UART CH340G nhưng máy tính không nhận được bất kỳ ký tự nào. Soi kỹ sơ đồ dây nối!',
    bugTarget: 'bug',
    diagnosis: 'Chân TXD của CH340G bị nối thẳng vào PA9_TX của STM32, và RXD nối thẳng vào PA10_RX!',
    consequence: 'Hai chân phát TX đụng nhau xung đột ngõ ra, còn hai chân nhận RX đều chờ nhau trong im lặng.',
    fix: 'Đấu chéo UART chuẩn: CH340_TXD → STM32_RX và CH340_RXD → STM32_TX (kèm GND chung).',
    diagramSvg: `
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok1">
        <rect x="34" y="60" width="138" height="140" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <rect x="48" y="76" width="110" height="108" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8" />
        <text x="103" y="122" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#ffffff">U1 CH340G</text>
        <text x="103" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">3.3V USB-UART</text>
        <text x="152" y="106" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#38bdf8">TXD</text>
        <text x="152" y="146" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#34d399">RXD</text>
        <text x="152" y="174" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8" fill="#94a3b8">GND</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="bug">
        <rect x="184" y="76" width="190" height="110" rx="8" fill="rgba(30,41,59,0.45)" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3" />
        <line x1="158" y1="102" x2="400" y2="102" stroke="#38bdf8" stroke-width="2.4" />
        <line x1="158" y1="142" x2="400" y2="142" stroke="#34d399" stroke-width="2.4" />
        <line x1="158" y1="170" x2="400" y2="170" stroke="#94a3b8" stroke-width="1.8" />
        <text x="279" y="95" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#38bdf8">UART_TX</text>
        <text x="279" y="135" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="#34d399">UART_RX</text>
        <text x="279" y="164" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">GND</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok2">
        <rect x="386" y="60" width="140" height="140" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <rect x="400" y="76" width="112" height="108" rx="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8" />
        <text x="456" y="122" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" font-weight="700" fill="#ffffff">U2 STM32</text>
        <text x="456" y="138" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#38bdf8">115200 8N1</text>
        <text x="406" y="106" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#38bdf8">PA9_TX</text>
        <text x="406" y="146" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#34d399">PA10_RX</text>
        <text x="406" y="174" font-family="JetBrains Mono, monospace" font-size="8" fill="#94a3b8">GND</text>
      </g>
    `
  },
  {
    id: 'sbug-5',
    track: 'Cấp 3',
    title: 'Vụ án #5: Quạt 12V quay yếu còn MOSFET nóng bỏng tay sau 10 giây',
    prompt: 'Dùng chân GPIO 3.3V kích MOSFET đóng cắt quạt 12V/1A. Mạch có đủ R_gate, R_pulldown và Diode Flyback, nhưng Q1 lại quá nhiệt. Hãy tìm nguyên nhân trong sơ đồ!',
    bugTarget: 'bug',
    diagnosis: 'Chọn nhầm MOSFET công nghiệp IRF540N (yêu cầu V_GS = 10V mới mở bão hòa) để kích trực tiếp bằng chân MCU 3.3V!',
    consequence: 'Ở V_GS = 3.3V, IRF540N nằm ở vùng tuyến tính với nội trở R_DS lớn hàng chục Ω → đốt nhiệt P = I²R làm cháy Q1.',
    fix: 'Thay bằng Logic-Level MOSFET có R_DS(on) cam kết tại V_GS = 2.5V–3.3V (như AO3400A, IRLML2502, SI2302).',
    diagramSvg: `
      <line x1="168" y1="138" x2="225" y2="138" stroke="#38bdf8" stroke-width="2.2" />
      <line x1="335" y1="138" x2="392" y2="138" stroke="#f59e0b" stroke-width="2.2" />
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok1">
        <rect x="30" y="72" width="142" height="126" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <text x="101" y="96" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#38bdf8">GPIO 3.3V</text>
        <rect x="64" y="128" width="44" height="18" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6" />
        <text x="86" y="122" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fde047">R_G 100Ω</text>
        <rect x="122" y="148" width="18" height="32" rx="2" fill="#1e293b" stroke="#94a3b8" stroke-width="1.6" />
        <text x="146" y="168" font-family="JetBrains Mono, monospace" font-size="8" fill="#cbd5e1">10k</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="bug">
        <rect x="196" y="68" width="164" height="134" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <circle cx="278" cy="130" r="34" fill="#1e293b" stroke="#fde047" stroke-width="1.8" />
        <text x="278" y="126" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#ffffff">Q1 IRF540N</text>
        <text x="278" y="142" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24">N-MOS 100V/33A</text>
        <text x="278" y="186" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">V_GS(on) = 10V</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok2">
        <rect x="384" y="68" width="146" height="134" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <rect x="404" y="114" width="58" height="44" rx="4" fill="#1e293b" stroke="#34d399" stroke-width="1.6" />
        <text x="433" y="140" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#ffffff">FAN 12V</text>
        <polygon points="482,146 498,146 490,126" fill="#fbbf24" stroke="#f59e0b" />
        <line x1="482" y1="126" x2="498" y2="126" stroke="#f59e0b" stroke-width="2" />
        <text x="490" y="116" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#fbbf24">1N5819</text>
      </g>
    `
  },
  {
    id: 'sbug-6',
    track: 'Cấp 3',
    title: 'Vụ án #6: Bo ESP32 chạy nguồn 12V vừa bật 5 giây đã bốc khói ở khối nguồn',
    prompt: 'Bo mạch nhận Adapter 12V cấp nuôi ESP32 hút dòng đỉnh 400 mA. Các tụ lọc và bảo vệ đầu vào đều đúng áp 25V, nhưng khói trắng vẫn bốc lên. Nhấp vào linh kiện quá tải!',
    bugTarget: 'bug',
    diagnosis: 'LDO AMS1117 vỏ SOT-223 hạ áp quá sâu (12V → 3.3V) ở dòng 0.4A đốt P = (12 − 3.3) × 0.4 = 3.48W → T_J > 330°C!',
    consequence: 'Vỏ SOT-223 (θ_JA ≈ 90°C/W) chỉ chịu an toàn ~0.9W. Hạ áp sâu dòng cao bằng LDO chắc chắn ngắt nhiệt/cháy IC.',
    fix: 'Dùng nguồn xung hạ áp Buck Converter (12V → 3.3V) đạt hiệu suất > 90% (chỉ nóng nhẹ ~0.15W).',
    diagramSvg: `
      <line x1="158" y1="128" x2="210" y2="128" stroke="#ef4444" stroke-width="2.4" />
      <line x1="350" y1="128" x2="404" y2="128" stroke="#f59e0b" stroke-width="2.4" />
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok1">
        <rect x="30" y="72" width="132" height="118" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <text x="96" y="106" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#f87171">J1: 12V DC</text>
        <text x="96" y="128" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#cbd5e1">PTC 1A + C1 22µF</text>
        <text x="96" y="146" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">V_rated = 25V</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="bug">
        <rect x="192" y="66" width="176" height="128" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <rect x="210" y="88" width="140" height="84" rx="4" fill="#1e293b" stroke="#f59e0b" stroke-width="1.8" />
        <text x="280" y="118" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#ffffff">U1 AMS1117-3.3</text>
        <text x="280" y="135" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#fbbf24">SOT-223 (θ_JA 90°C/W)</text>
        <text x="280" y="154" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#cbd5e1">12V IN → 3.3V OUT</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok2">
        <rect x="394" y="72" width="136" height="118" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <text x="462" y="112" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#38bdf8">U2 ESP32</text>
        <text x="462" y="132" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#cbd5e1">3.3V • I_peak 400mA</text>
        <text x="462" y="150" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">C2 10µF + 100nF</text>
      </g>
    `
  },
  {
    id: 'sbug-7',
    track: 'Cấp 3',
    title: 'Vụ án #7: Ngõ ra mạch khuếch đại bị cắt bằng ở 1.8V dù cấp 3.3V',
    prompt: 'Mạch khuếch đại cảm biến Gain = 10× chạy nguồn đơn +3.3V/GND. Khi tín hiệu vào là 0.25V (kỳ vọng ra 2.5V), đo thực tế V_out luôn kẹt ở 1.80V. Nhấp vào thủ phạm!',
    bugTarget: 'bug',
    diagnosis: 'Dùng Op-Amp LM358 (KHÔNG phải Rail-to-Rail) ở nguồn đơn 3.3V!',
    consequence: 'Ngõ ra tối đa của LM358 chỉ đạt VCC − 1.5V ≈ 1.8V, làm cắt đỉnh toàn bộ tín hiệu từ 1.8V–3.3V.',
    fix: 'Đổi sang Op-Amp Rail-to-Rail Input/Output (RRIO) như MCP6002 hoặc TLV9002 (LMV358 chỉ là Rail-to-Rail Output — ngõ vào tối đa VCC − 1V).',
    diagramSvg: `
      <line x1="158" y1="128" x2="228" y2="128" stroke="#f59e0b" stroke-width="2" />
      <line x1="336" y1="128" x2="404" y2="128" stroke="#c084fc" stroke-width="2.2" />
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok1">
        <rect x="30" y="74" width="134" height="114" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <text x="97" y="114" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#fbbf24">Cảm biến 0–0.3V</text>
        <text x="97" y="134" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#cbd5e1">R1=10k • R2=90k</text>
        <text x="97" y="152" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">Gain = 10× (1%)</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="bug">
        <rect x="194" y="66" width="168" height="128" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <polygon points="228,88 228,168 336,128" fill="#1e293b" stroke="#c084fc" stroke-width="2" />
        <text x="270" y="126" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#ffffff">LM358</text>
        <text x="270" y="142" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#c084fc">V+ = 3.3V, V− = 0V</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok2">
        <rect x="394" y="74" width="136" height="114" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <text x="462" y="114" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" font-weight="700" fill="#38bdf8">RC → STM32 ADC</text>
        <text x="462" y="134" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#cbd5e1">1kΩ + 100nF</text>
        <text x="462" y="152" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">VREF = 3.3V</text>
      </g>
    `
  },
  {
    id: 'sbug-8',
    track: 'Cấp 3–4',
    title: 'Vụ án #8: Ngắt PWM vài lần là MOSFET AO3400A chết chập D–S',
    prompt: 'Quạt 12V chạy rất mát với Logic-Level MOSFET AO3400A (V_DS max = 30V), nhưng cứ tắt quạt vài lần là MOSFET hỏng vĩnh viễn. Nhấp vào vùng thiếu bảo vệ!',
    bugTarget: 'bug',
    diagnosis: 'Cuộn dây quạt 12V hoàn toàn thiếu Diode Flyback mắc song song ngược chiều!',
    consequence: 'Mỗi lần Q1 ngắt dòng đột ngột, xung áp ngược V = L·(dI/dt) vọt lên > 60–100V đánh thủng ngưỡng 30V của AO3400A.',
    fix: 'Gắn Diode Schottky 1N5819 (Cathode lên +12V, Anode nối Drain Q1) ngay sát jack quạt 12V.',
    diagramSvg: `
      <line x1="168" y1="138" x2="220" y2="138" stroke="#38bdf8" stroke-width="2" />
      <line x1="336" y1="138" x2="404" y2="138" stroke="#ef4444" stroke-width="2" />
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok1">
        <rect x="30" y="74" width="140" height="118" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <text x="100" y="114" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#38bdf8">PWM 3.3V</text>
        <text x="100" y="134" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#cbd5e1">R_G 100Ω</text>
        <text x="100" y="152" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" fill="#94a3b8">R_pd 10kΩ → GND</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="ok2">
        <rect x="196" y="74" width="154" height="118" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <circle cx="273" cy="132" r="32" fill="#1e293b" stroke="#34d399" stroke-width="1.8" />
        <text x="273" y="128" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#ffffff">AO3400A</text>
        <text x="273" y="144" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#34d399">30V • Logic 2.5V</text>
      </g>
      <g class="bug-zone-g cursor-pointer" data-zone-id="bug">
        <rect x="378" y="68" width="152" height="130" rx="8" fill="rgba(30,41,59,0.55)" stroke="#475569" stroke-width="1.5" />
        <text x="454" y="88" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#f87171">+12V DC</text>
        <line x1="454" y1="94" x2="454" y2="112" stroke="#ef4444" stroke-width="2" />
        <path d="M 426 124 Q 435 110 444 124 Q 454 110 463 124 Q 473 110 482 124" fill="none" stroke="#38bdf8" stroke-width="2.4" />
        <rect x="412" y="110" width="84" height="46" rx="4" fill="none" stroke="#38bdf8" stroke-dasharray="3 3" />
        <text x="454" y="146" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#ffffff">FAN COIL (L)</text>
        <line x1="454" y1="156" x2="454" y2="180" stroke="#f59e0b" stroke-width="2" />
        <text x="454" y="192" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="#94a3b8">→ Drain Q1</text>
      </g>
    `
  }
];

