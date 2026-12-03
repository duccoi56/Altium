// Foundational Electronics Theory, Datasheet Mini-Lab, Board Bring-up, Oscilloscope Waveforms, Stackup & Glossary

export const BASICS_TOPICS = [
  {
    id: 'vcc_gnd',
    badge: 'NGUỒN',
    badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    name: 'VCC & GND (Vòng kín)',
    unit: 'Volt (V) • Điểm mốc 0V',
    analogy: 'VCC giống "bồn nước trên cao" tạo áp suất đẩy dòng điện; GND giống "ống thoát nước" mức 0V đưa dòng quay về nguồn.',
    physics: 'VCC (hoặc VDD cho chip CMOS, VBUS cho USB, VIN cho nguồn tổng) mang điện áp dương (+3.3V, +5V, +12V). GND (Ground) là điểm mốc tham chiếu 0V chung của toàn mạch. Dòng điện chỉ chạy được khi có vòng khép kín từ VCC qua tải về GND.',
    uses: [
      'Mọi IC, cảm biến, vi điều khiển đều phải có đủ chân nguồn (VCC/VDD) và chân đất (GND) mới hoạt động.',
      'Khi nối 2 bo mạch với nhau (vd STM32 giao tiếp cảm biến ngoài), bắt buộc phải nối chung dây GND (Common Ground) để hai bên hiểu chung mức điện áp 0V.'
    ],
    formula: 'V_tải = V_VCC − V_GND  |  KCL: ∑I_vào = ∑I_ra  |  KVL: ∑V_vòng = 0'
  },
  {
    id: 'safety_dmm',
    badge: 'ĐO LƯỜNG',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    name: 'An toàn điện & Dùng DMM',
    unit: 'V / A / Ω / Thông mạch',
    analogy: 'Đồng hồ vạn năng (DMM) là "ống nghe bác sĩ" của kỹ sư điện tử — luôn kiểm tra mạch chết (không điện) trước khi cho tim đập (cấp nguồn).',
    physics: 'Đo điện áp (V) đặt 2 que SONG SONG với tải (nội trở DMM ≈ 10 MΩ). Đo dòng điện (A) phải cắt mạch mắc NỐI TIẾP. Đo điện trở (Ω) và Thông mạch (Continuity) CHỈ ĐO KHI ĐÃ NGẮT NGUỒN vì DMM tự bơm dòng thử.',
    uses: [
      'Trước khi cắm nguồn bo mới hàn: vặn thang thông mạch/Ω đo cặp chân VCC–GND để chắc chắn không chập mạch (< 10Ω là báo động đỏ!).',
      'Với nguồn > 36V DC hoặc điện lưới AC 220V: tuyệt đối dùng nguồn cách ly, không thao tác 1 mình và giữ 1 tay cách xa mạch khi đo.'
    ],
    formula: 'Đo Áp: Song song  |  Đo Dòng: Nối tiếp  |  Đo Ω / Thông mạch: NGẮT NGUỒN!'
  },
  {
    id: 'resistor',
    badge: 'THỤ ĐỘNG',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    name: 'R — Điện trở (Resistor)',
    unit: 'Ôm (Ω, kΩ, MΩ)',
    analogy: 'Giống đoạn ống nước bị thu hẹp để hãm bớt lưu lượng chảy và giảm áp suất phía sau.',
    physics: 'Cản trở dòng điện theo định luật Ohm (V = I × R). Năng lượng bị cản hóa thành nhiệt (P = I² × R), nên cần chọn đúng kích thước gói SMD (0402 = 1/16W, 0603 = 1/10W, 0805 = 1/8W, 1206 = 1/4W) với biên an toàn ≥ 2 lần.',
    uses: [
      'Hạn dòng bảo vệ LED: ngăn dòng quá lớn làm cháy tiếp giáp bán dẫn.',
      'Cầu phân áp đo áp pin vào chân ADC (nhớ kiểm tra trở kháng Thevenin R_th = R1 ∥ R2 ≤ 10 kΩ).',
      'Kéo lên / kéo xuống (Pull-up / Pull-down): giữ mức logic 1 hoặc 0 ổn định cho nút nhấn, Reset, Gate MOSFET và bus I2C.'
    ],
    formula: 'V = I × R  |  P = V × I = I² × R  |  R_LED = (V_CC − V_f) / I_f'
  },
  {
    id: 'capacitor',
    badge: 'THỤ ĐỘNG',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    name: 'C — Tụ điện (Capacitor)',
    unit: 'Farad (pF, nF, µF)',
    analogy: 'Giống bể tích nước mini đặt sát vòi: khi tải hút dòng đột ngột, bể xả nước bù ngay lập tức giữ áp suất không tụt.',
    physics: 'Tích và phóng điện tích theo I = C × (dV/dt), chống lại sự thay đổi đột ngột của điện áp. Tụ chặn dòng DC nhưng dẫn dòng AC/nhiễu cao tần xuống GND. Lưu ý hiệu ứng DC Bias làm tụ gốm giảm dung lượng nếu chọn V_rated quá sát áp chạy.',
    uses: [
      'Tụ Bulk (10µF–470µF): làm phẳng gợn áp tần thấp sau bộ ổn áp/nguồn xung.',
      'Tụ Decoupling / Bypass (100nF gốm X7R): đặt sát chân VDD/GND của IC (< 5 mm) để dập nhiễu xung đóng cắt cao tần.',
      'Ghép với R tạo mạch trễ Reset (τ = R·C) hoặc bộ lọc thông thấp chống nhiễu cảm biến (f_c = 1 / 2πRC).'
    ],
    formula: 'I = C·(dV/dt)  |  Z_C = 1/(2πfC)  |  Chọn X5R/X7R & V_rated ≥ 2×V_mạch'
  },
  {
    id: 'inductor',
    badge: 'THỤ ĐỘNG',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    name: 'L — Cuộn cảm & Ferrite Bead',
    unit: 'Henry (µH, mH)',
    analogy: 'Giống bánh đà nặng trên trục quay: khó làm nó quay nhanh ngay, nhưng khi đang quay thì chống lại việc dừng đột ngột.',
    physics: 'Tích năng lượng trong từ trường theo V = L × (dI/dt), chống lại sự thay đổi đột ngột của dòng điện. Dòng DC đi qua dễ dàng nhưng nhiễu tần số cao bị cản mạnh (Z_L = 2πfL). Khi chọn cuộn cảm nguồn Buck phải chú ý dòng bão hòa I_sat ≥ 1.3 × I_peak.',
    uses: [
      'Trái tim của nguồn xung hạ áp (Buck) và tăng áp (Boost) hiệu suất 85–95%.',
      'Hạt từ Ferrite Bead (FB) lọc nhiễu cao tần tách biệt nguồn Analog (VDDA) khỏi nguồn Digital ồn ào.',
      'Mọi tải có cuộn dây (Relay, Động cơ, Van từ) đều có tính cảm kháng L → bắt buộc gắn Diode Flyback.'
    ],
    formula: 'V = L·(dI/dt)  |  Z_L = 2πfL  |  Chọn I_sat ≥ 1.3 × I_peak'
  },
  {
    id: 'diode',
    badge: 'BÁN DẪN',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    name: 'Diode (Thường, Schottky, TVS)',
    unit: 'Áp rơi thuận V_f (0.2V – 2.2V)',
    analogy: 'Giống chiếc van một chiều trong đường ống: dòng chỉ chảy xuôi từ Anode (+) sang Cathode (−), khóa cứng chiều ngược.',
    physics: 'Tiếp giáp bán dẫn P–N chỉ dẫn khi V_A − V_K > V_f (Diode Silic ≈ 0.7V, Schottky ≈ 0.2–0.3V, LED ≈ 1.8–3.2V). Vạch trắng trên thân là cực Cathode (−). Diode TVS dẫn cực nhanh (picosecond) khi có xung tĩnh điện hàng nghìn Volt.',
    uses: [
      'Schottky chống cắm ngược nguồn hoặc gộp 2 nguồn (Power OR-ing) ít sụt áp.',
      'Diode Flyback mắc song song ngược chiều cuộn dây Relay/quạt để xả dòng cảm ứng bảo vệ MOSFET.',
      'Diode TVS đặt ngay sát cổng USB/Connector để xả tia tĩnh điện ESD xuống GND trước khi vào chip.'
    ],
    formula: 'Chiều dẫn: Anode (+) → Cathode (−)  |  P_diode = V_f × I_load'
  },
  {
    id: 'bjt',
    badge: 'BÁN DẪN',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    name: 'BJT (NPN / PNP) vs MOSFET',
    unit: '3 chân: Base (B) • Collector (C) • Emitter (E)',
    analogy: 'BJT giống van khuếch đại bằng lưu lượng (bơm 1 mA vào B mở được 100 mA qua C–E); còn MOSFET mở hoàn toàn bằng áp suất (V_GS) hầu như không tốn dòng.',
    physics: 'BJT NPN (vd 2N2222, S8050, BC547) dẫn khi dòng I_B chạy qua tiếp giáp B–E (V_BE ≈ 0.7V) nên BẮT BUỘC có điện trở hạn dòng cực Base (R_B). Khi đóng cắt bão hòa, V_CE(sat) ≈ 0.2V. Thường dùng cho tải nhỏ (< 200mA), dịch mức áp đơn giản hoặc khuếch đại tương tự.',
    uses: [
      'Đóng cắt LED/Buzzer/Relay nhỏ tiết kiệm chi phí (R_B thường 1kΩ–4.7kΩ).',
      'Khi tải dòng lớn (> 0.5A) hoặc đóng cắt tốc độ cao (PWM/Buck), nên chuyển sang MOSFET để có nội trở R_DS(on) cực thấp và ít tỏa nhiệt hơn BJT.'
    ],
    formula: 'I_C = β × I_B (vùng tuyến tính)  |  Bão hòa: chọn I_B ≈ I_C / 10'
  },
  {
    id: 'mosfet',
    badge: 'BÁN DẪN',
    badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    name: 'MOSFET Logic-Level (Ký hiệu Q)',
    unit: '3 chân: Gate (G) • Drain (D) • Source (S)',
    analogy: 'Công tắc điện tử siêu nhanh điều khiển bằng điện áp đặt vào chân Gate — chỉ cần chạm mức 3.3V là khóa mở thông toang dòng nhiều Ampe từ D xuống S.',
    physics: 'N-MOSFET dẫn mạnh khi V_GS vượt xa ngưỡng mở V_GS(th). Khi kích từ MCU 3.3V, PHẢI tra bảng R_DS(on) tại V_GS = 2.5V hoặc 3.3V (Logic-Level như AO3400, IRLML2502) thay vì chỉ nhìn V_GS(th). Tổn hao dẫn P = I_D² × R_DS(on).',
    uses: [
      'Đóng cắt quạt 12V, động cơ DC, dải LED công suất lớn và mạch điều tốc PWM / Cầu H.',
      'Chống cắm ngược nguồn không sụt áp bằng P-MOSFET ở nhánh dương.',
      'Luôn có R_gate (100Ω hạn dòng xung nạp tụ cổng) và R_pulldown (10kΩ giữ MOSFET tắt chắc khi MCU reset).'
    ],
    formula: 'N-MOS mở bão hòa khi V_GS ≥ V_GS(on)  |  P_on = I_D² × R_DS(on)'
  },
  {
    id: 'opamp',
    badge: 'ANALOG',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    name: 'Op-Amp — Khuếch đại Thuật toán',
    unit: 'V+ (Không đảo) • V− (Đảo) • V_out',
    analogy: 'Giống bộ điều khiển tự động cực nhạy luôn cố gắng chỉnh ngõ ra V_out sao cho điện áp 2 chân vào V+ và V− bằng nhau tuyệt đối (khi có hồi tiếp âm).',
    physics: 'Với quy tắc vàng hồi tiếp âm (Virtual Short: V+ ≈ V− và dòng vào 2 chân ≈ 0), Op-Amp cho phép khuếch đại tín hiệu yếu vài mV (cảm biến lực, trở Shunt đo dòng), làm mạch đệm Buffer cách ly trở kháng, lọc tích cực hoặc so sánh ngưỡng có trễ (Hysteresis).',
    uses: [
      'Khuếch đại áp rơi nhỏ trên trở Shunt (vd 50mΩ) lên dải 0–3.3V để ADC vi điều khiển đo dòng chính xác.',
      'Mạch đệm Voltage Follower (Gain = 1) cách ly cảm biến trở kháng cao trước khi đưa vào ADC.',
      'Khi dùng nguồn đơn 3.3V/5V, ưu tiên chọn Op-Amp Rail-to-Rail (RRIO) như MCP6002, LMV358.'
    ],
    formula: 'Không đảo: G = 1 + R2/R1  |  Đảo: G = −R2/R1  |  Buffer: V_out = V_in'
  },
  {
    id: 'ic',
    badge: 'VI MẠCH',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    name: 'IC & Phương pháp đọc hộp đen',
    unit: 'MCU • LDO • Buck • Giao tiếp',
    analogy: 'Giống một "nhà máy thu nhỏ" đóng gói sẵn hàng triệu transistor — bạn chỉ cần đọc đúng 3 nhóm cửa vào/ra theo Datasheet.',
    physics: 'Khi đọc bất kỳ IC nào trên sơ đồ nguyên lý, luôn quét theo 3 bước: (1) Nguồn & Tụ lọc sát chân (VDD/VSS + 100nF), (2) Điều kiện sống (EN, nRST, Clock/Crystal, BOOT), (3) Giao tiếp & Chức năng (I2C/SPI/UART/ADC/PWM/SW/FB).',
    uses: [
      'IC Nguồn: LDO (sạch nhiễu, dòng nhỏ, chênh áp thấp) vs Buck/Boost (hiệu suất 90%, dòng lớn).',
      'Vi điều khiển (MCU): STM32, ESP32, RP2040 — bộ não chạy firmware.',
      'IC Chức năng: Chuyển USB-UART (CH340/CP2102), TVS Array (USBLC6), Driver động cơ.'
    ],
    formula: 'Quy tắc đọc IC: 1) Nguồn & 100nF → 2) EN/Reset/Clock → 3) Tín hiệu IN/OUT'
  }
];

export const DATASHEET_LAB = [
  {
    id: 'ds-ldo',
    part: 'AMS1117-3.3 (LDO SOT-223)',
    category: 'IC Nguồn tuyến tính',
    summary: 'Học cách tránh cháy LDO bằng cách đọc đúng Dropout Voltage và Điện trở nhiệt θ_JA.',
    rows: [
      { key: 'Absolute Max Input Voltage', val: '15 V', level: 'danger', note: 'Ngưỡng phá hủy chip! Không bao giờ cấp sát 15V (nguồn 12V có thể vọt lên 14.5V khi khởi động).' },
      { key: 'Dropout Voltage (I = 800mA)', val: '1.1 V (typ) / 1.3 V (max)', level: 'warn', note: 'Để ra ổn định 3.3V, V_in bắt buộc ≥ 3.3 + 1.3 = 4.6V. Không dùng AMS1117 với pin Li-ion 3.7V!' },
      { key: 'Thermal Resistance θ_JA (SOT-223)', val: '≈ 90 °C/W (pad tiêu chuẩn)', level: 'danger', note: 'Mỗi 1 Watt đốt nhiệt làm chip nóng thêm 90°C! Nếu hạ 12V→3.3V ở 0.2A (P=1.74W) → T_J > 180°C → CHÁY!' },
      { key: 'Output Capacitor Stability', val: '22 µF Tantalum / 10–22µF MLCC', level: 'ok', note: 'AMS1117 đời cũ nhạy với tụ quá thấp ESR; tụ gốm 10–22µF kèm 100nF hoặc LDO đời mới (AP2112K) ổn định hơn.' }
    ]
  },
  {
    id: 'ds-mosfet',
    part: 'AO3400A (N-MOSFET SOT-23)',
    category: 'Đóng cắt Logic-Level 3.3V',
    summary: 'Sai lầm số 1 khi chọn MOSFET là chỉ nhìn V_GS(th) mà quên soi bảng R_DS(on) tại 2.5V/3.3V.',
    rows: [
      { key: 'V_DS (Max Drain-Source)', val: '30 V', level: 'ok', note: 'Dùng tốt cho tải 5V, 12V, 24V (luôn chừa biên an toàn ≥ 1.5× điện áp nguồn tải).' },
      { key: 'V_GS(th) (Gate Threshold)', val: '0.65V – 1.45V (tại I_D = 250µA)', level: 'warn', note: 'Cẩn thận! V_GS(th) chỉ là ngưỡng BẮT ĐẦU hé mở (0.25 mA), KHÔNG phải ngưỡng mở bão hòa dòng lớn!' },
      { key: 'R_DS(on) @ V_GS = 2.5V', val: '≤ 52 mΩ (I_D = 4A)', level: 'ok', note: 'Thông số VÀNG xác nhận AO3400A mở bão hòa hoàn toàn ngay ở mức GPIO 3.3V của STM32/ESP32!' },
      { key: 'Pinout SOT-23 (Chân 1-2-3)', val: '1: Gate • 2: Source • 3: Drain', level: 'danger', note: 'Cực kỳ dễ đảo nhầm chân 1-2-3 khi tạo thư viện Altium! Luôn đối chiếu trang Package Outline cuối Datasheet.' }
    ]
  },
  {
    id: 'ds-mlcc',
    part: 'Tụ gốm MLCC (0603 X7R vs Y5V)',
    category: 'Linh kiện Thụ động thực tế',
    summary: 'Tại sao hai tụ cùng ghi "10µF" nhưng một tụ lọc sạch nguồn còn tụ kia khiến MCU treo liên tục?',
    rows: [
      { key: 'C0G / NP0 (Class I)', val: 'Sai số ±5%, 0% DC Bias', level: 'ok', note: 'Siêu ổn định theo nhiệt độ và điện áp — BẮT BUỘC dùng cho tụ tải Thạch anh (12pF–22pF) và mạch lọc chính xác.' },
      { key: 'X7R / X5R (Class II)', val: '−55°C..+125°C, DC Bias trung bình', level: 'ok', note: 'Chuẩn công nghiệp cho tụ Decoupling 100nF và tụ nguồn 10µF; chọn V_rated ≥ 2× V_mạch (vd 16V/25V cho đường 5V).' },
      { key: 'Y5V / Z5U (Rẻ tiền)', val: 'Mất tới 80% dung lượng khi có áp DC!', level: 'danger', note: 'TRÁNH DÙNG trong mạch nguồn/lọc ổn định: ở 5V tụ 10µF Y5V có thể chỉ còn 2µF thực tế.' },
      { key: 'Kích thước vỏ vs ESL', val: '0402/0603 có ESL thấp hơn 1206', level: 'warn', note: 'Tụ Decoupling 100nF chọn vỏ nhỏ (0603/0402) để tần số tự cộng hưởng f_SRF cao, dập nhiễu xung nhanh tốt hơn.' }
    ]
  },
  {
    id: 'ds-ipc7351',
    part: 'Chuẩn Footprint IPC-7351 (QFN / SOIC)',
    category: 'Thiết kế Thư viện .PcbLib',
    summary: '4 điểm kỹ sư bắt buộc soi ở trang Mechanical Drawing của Datasheet trước khi xuất Gerber.',
    rows: [
      { key: 'Pitch (Bước chân IC)', val: 'SOIC: 1.27mm • LQFP: 0.5mm • QFN: 0.4–0.5mm', level: 'warn', note: 'Lệch pitch 0.05 mm trên IC 64 chân sẽ cộng dồn lệch toàn bộ hàng chân cuối — luôn dùng đơn vị mm theo Datasheet.' },
      { key: 'Exposed Thermal Pad (QFN)', val: 'Paste Mask chia ô 50–70% + Thermal Via', level: 'danger', note: 'Nếu đổ 100% kem thiếc ở bụng QFN, thiếc chảy sẽ đẩy nổi IC lên làm hở các chân viền! Phải chia lưới cửa sổ Paste.' },
      { key: 'Pin 1 Dot & Polarity Silk', val: 'Chấm tròn ngoài thân IC, không đè Pad', level: 'ok', note: 'Đặt dấu Pin 1 nhìn thấy được NGAY CẢ SAU KHI ĐÃ HÀN IC lên bo để phục vụ kiểm tra QC/AOI.' },
      { key: 'Courtyard (Mechanical 15)', val: 'Bao ngoài Pad + 0.25 mm biên an toàn', level: 'ok', note: 'Giúp DRC phát hiện sớm va chạm linh kiện trước khi đặt xưởng PCBA.' }
    ]
  }
];

export const BRINGUP_STEPS = [
  { num: '01', title: 'Kiểm tra thị giác (Visual Inspection)', desc: 'Dùng kính lúp/camera soi toàn bộ chân IC, tụ, diode trước khi chạm tới dây nguồn: tìm cầu thiếc, chân hàn hở, tụ hóa/diode/LED gắn ngược chiều, sai dấu Pin 1.' },
  { num: '02', title: 'Đo thông mạch / Điện trở nguồn (NGẮT ĐIỆN)', desc: 'Dùng DMM đo điện trở giữa mọi nhánh nguồn (+12V, +5V, +3V3) với GND. Nếu điện trở < 10–20Ω hoặc kêu bíp thông mạch liên tục → ĐANG CHẬP MẠCH, TUYỆT ĐỐI KHÔNG CẤP ĐIỆN!' },
  { num: '03', title: 'Cấp nguồn có Giới hạn dòng (Current Limit)', desc: 'Dùng bộ nguồn đa năng đặt điện áp chuẩn và giới hạn dòng thấp (50–100 mA cho bo MCU trống). Nếu vừa bật nguồn đã nhảy sang chế độ CC (Constant Current) → ngắt ngay và dò điểm nóng.' },
  { num: '04', title: 'Đo kiểm Cây nguồn & Nhiệt độ', desc: 'Đo từng đường nguồn theo thứ tự từ đầu vào tới đầu ra (VBUS → +5V → +3V3 → VREF). Kiểm tra không có IC nào nóng bất thường bằng đầu ngón tay hoặc camera nhiệt.' },
  { num: '05', title: 'Soi Oscilloscope (Ripple, Reset & Clock)', desc: 'Đo Ripple nguồn bằng đầu mát ngắn (< 50 mVpp), kiểm tra chân nRST ở mức HIGH (3.3V), chân BOOT0 ở mức LOW và đo xung thạch anh (nếu đã nạp code bật HSE).' },
  { num: '06', title: 'Nạp Firmware Test cơ bản (Blink → Bus)', desc: 'Kết nối ST-Link/USB-UART nạp chương trình chớp LED trước, sau đó mới quét địa chỉ I2C (I2C Scanner), test UART/SPI và kiểm tra tải công suất tăng dần.' }
];

export const SCOPE_WAVEFORMS = [
  {
    id: 'wf-i2c',
    title: 'Bus I2C (SCL / SDA @ 400 kHz)',
    goodLabel: 'Chuẩn (Pull-up 4.7kΩ)',
    badLabel: 'Lỗi (Pull-up 100kΩ quá lớn)',
    goodDesc: 'Cạnh lên dốc sắc nét (t_r < 300 ns), đạt vững mức 3.3V trước khi MCU lấy mẫu dữ liệu — truyền thông ổn định 100%.',
    badDesc: 'Cạnh lên bị uốn cong chậm kiểu "vây cá mập" do τ = R_pullup × C_bus quá lớn → điện áp chưa kịp vượt ngưỡng V_IH → lỗi NACK/treo bus!',
    fix: 'Giảm trở Pull-up xuống 2.2kΩ–4.7kΩ (hoặc giảm chiều dài dây/điện dung bus).',
    goodPath: 'M 20 130 L 60 130 L 66 36 L 130 36 L 134 130 L 195 130 L 201 36 L 265 36 L 269 130 L 330 130 L 336 36 L 395 36 L 399 130 L 440 130',
    badPath:  'M 20 130 L 60 130 Q 82 68 130 56 L 134 130 L 195 130 Q 217 68 265 56 L 269 130 L 330 130 Q 352 68 395 56 L 399 130 L 440 130',
    vIhY: 50
  },
  {
    id: 'wf-ripple',
    title: 'Độ gợn sóng Nguồn Buck (AC Coupling)',
    goodLabel: 'Chuẩn (< 25 mVpp)',
    badLabel: 'Lỗi (Hot Loop lớn / thiếu tụ gốm)',
    goodDesc: 'Sóng tam giác êm dịu biên độ nhỏ (< 25 mVpp), không có gai nhiễu cao tần → MCU và ADC hoạt động siêu chính xác.',
    badDesc: 'Xuất hiện gai xung nhọn (Switching Spikes > 200 mVpp) tại mỗi chu kỳ đóng cắt do vòng Hot Loop lớn hoặc chỉ dùng tụ hóa ESR cao → gây nhiễu ADC & reset ngẫu nhiên!',
    fix: 'Thu gọn vòng C_in ↔ U_BUCK ↔ L1, bổ sung tụ gốm 10µF + 100nF X7R song song tụ ngõ ra, đo bằng lò xo mát ngắn.',
    goodPath: 'M 20 84 Q 55 76 90 84 T 160 84 T 230 84 T 300 84 T 370 84 T 440 84',
    badPath:  'M 20 88 L 78 76 L 84 26 L 90 128 L 96 74 L 154 92 L 160 28 L 166 130 L 172 78 L 230 92 L 236 25 L 242 128 L 248 76 L 306 90 L 312 28 L 318 128 L 324 76 L 382 90 L 388 26 L 394 128 L 400 76 L 440 86',
    vIhY: null
  },
  {
    id: 'wf-ringing',
    title: 'Tín hiệu tốc độ cao SPI / Clock (Overshoot & Ringing)',
    goodLabel: 'Chuẩn (GND liền + R_series 33Ω)',
    badLabel: 'Lỗi (Cắt khe GND / Phản xạ trở kháng)',
    goodDesc: 'Xung vuông sạch sẽ, vọt áp cực nhỏ (< 5%), bám phẳng mức 3.3V và 0V nhờ đường Return Path liền mạch và phối hợp trở kháng tốt.',
    badDesc: 'Vọt áp Overshoot lên tới 4.6V và dao động tắt dần (Ringing) do dây dài không có mặt phẳng GND liền bên dưới → vượt ngưỡng bảo vệ chân IO và phát xạ EMI mạnh!',
    fix: 'Giữ mặt phẳng L2 GND liền mạch dưới đường Clock/SPI và nối tiếp 1 điện trở dập dao động 22Ω–47Ω ngay sát chân phát (Source Termination).',
    goodPath: 'M 20 128 L 80 128 L 88 42 L 235 42 L 243 128 L 360 128 L 368 42 L 440 42',
    badPath:  'M 20 128 L 80 128 L 86 16 L 95 66 L 105 28 L 116 52 L 128 38 L 142 44 L 235 42 L 241 154 L 250 108 L 260 140 L 272 120 L 285 132 L 360 128 L 366 18 L 376 64 L 388 30 L 402 48 L 440 42',
    vIhY: 42
  },
  {
    id: 'wf-bounce',
    title: 'Nút nhấn cơ học (Contact Bounce vs RC Debounce)',
    goodLabel: 'Chuẩn (Lọc RC 10kΩ + 100nF)',
    badLabel: 'Lỗi (Chưa chống dội phím)',
    goodDesc: 'Điện áp xả mượt một lần duy nhất xuống 0V trong ~1 ms → ngắt ngoài (EXTI) của MCU đếm đúng 1 lần bấm.',
    badDesc: 'Lá đồng cơ học nảy bật hàng chục lần trong 5–10 ms tạo chuỗi xung 0–1 hỗn loạn → bấm 1 cái nhưng MCU tưởng bấm 6 cái!',
    fix: 'Gắn mạch lọc RC (10kΩ + 100nF) ngay nút nhấn kết hợp Schmitt Trigger / phần mềm chống dội 20 ms.',
    goodPath: 'M 20 38 L 110 38 Q 145 42 175 128 L 440 128',
    badPath:  'M 20 38 L 110 38 L 114 128 L 122 44 L 128 128 L 138 56 L 144 128 L 154 78 L 160 128 L 172 98 L 178 128 L 440 128',
    vIhY: 82
  }
];

export const GLOSSARY_TERMS = [
  // Basic & Measurement
  { term: 'DC / AC', cat: 'basic', short: 'Dòng một chiều vs Xoay chiều', desc: 'DC giữ nguyên cực tính (pin, USB 5V). AC đổi chiều liên tục (điện lưới hoặc tín hiệu/nhiễu cao tần).' },
  { term: 'CMOS / VDD / VSS', cat: 'basic', short: 'Chân nguồn IC số', desc: 'Trên chip CMOS hiện đại, VDD là chân nguồn dương (tương đương VCC) và VSS là chân đất 0V (tương đương GND).' },
  { term: 'KVL / KCL', cat: 'basic', short: 'Định luật Kirchhoff áp & dòng', desc: 'KVL: tổng điện áp quanh 1 vòng kín bằng 0. KCL: tổng dòng đi vào một nút bằng tổng dòng đi ra khỏi nút đó.' },
  { term: 'DMM & Continuity', cat: 'basic', short: 'Đồng hồ vạn năng & đo thông mạch', desc: 'Công cụ số 1 khi kiểm tra mạch; luôn ngắt điện hoàn toàn trước khi đo thông mạch (Ω) giữa VCC và GND.' },
  { term: 'MCU / SoC', cat: 'basic', short: 'Vi điều khiển & Hệ thống trên chip', desc: 'MCU tích hợp CPU + Flash/RAM + ngoại vi (STM32); SoC tích hợp thêm Wi-Fi/BLE hoặc nhân ứng dụng (ESP32).' },
  { term: 'GPIO / Hi-Z', cat: 'basic', short: 'Chân vào/ra & Trở kháng cao', desc: 'GPIO cấu hình làm Input/Output. Trạng thái Hi-Z (thả nổi/trở kháng cao) xảy ra khi MCU mới reset — cần trở Pull-up/down.' },
  { term: 'Active-Low (nRST)', cat: 'basic', short: 'Tích cực mức thấp', desc: 'Chân kích hoạt khi kéo xuống 0V (GND), thường ký hiệu chữ "n" ở đầu hoặc gạch ngang phía trên.' },
  { term: 'Open-Drain', cat: 'basic', short: 'Ngõ ra cực máng hở', desc: 'Chỉ có MOSFET kéo dây xuống GND (0V), không tự đẩy lên 3.3V nên bắt buộc có điện trở kéo lên (Pull-up) như ở bus I2C.' },
  { term: 'V_IL / V_IH', cat: 'basic', short: 'Ngưỡng nhận diện logic 0 và 1', desc: 'V_IL là áp tối đa chip hiểu là mức 0; V_IH là áp tối thiểu chip hiểu là mức 1. Vùng giữa không xác định.' },
  { term: 'EN / CLK / NC', cat: 'basic', short: 'Enable, Clock & No Connect', desc: 'EN bật/tắt IC; CLK nhận xung đồng hồ; NC là chân cố ý bỏ trống (gắn X đỏ No ERC trong Altium).' },
  { term: 'Absolute Max Ratings', cat: 'basic', short: 'Ngưỡng phá hủy tuyệt đối', desc: 'Bảng trong Datasheet chỉ mức áp/nhiệt tối đa chip chịu được trước khi hỏng — KHÔNG dùng làm thông số thiết kế chạy thường.' },
  { term: 'Derating', cat: 'basic', short: 'Hệ số giảm tải an toàn', desc: 'Quy tắc luôn chạy linh kiện dưới mức định mức (vd tụ V_rated ≥ 2×V, công suất trở < 50%, T_J < T_J(max) − 25°C).' },

  // Analog & Power
  { term: 'LDO vs Buck / Boost', cat: 'analog', short: 'Ổn áp tuyến tính vs Nguồn xung', desc: 'LDO siêu sạch nhiễu nhưng đốt áp dư thành nhiệt; Buck (hạ áp) & Boost (tăng áp) đóng cắt cuộn cảm đạt hiệu suất 85–95%.' },
  { term: 'Hot Loop (Buck)', cat: 'analog', short: 'Vòng dòng chuyển mạch nóng', desc: 'Vòng dòng xung dI/dt cực cao giữa C_in và khóa bán dẫn IC Buck — bắt buộc layout nhỏ gọn nhất để tránh EMI & vọt áp.' },
  { term: 'θ_JA (Theta JA)', cat: 'analog', short: 'Điện trở nhiệt tiếp giáp–môi trường', desc: 'Đơn vị °C/W cho biết chip nóng thêm bao nhiêu độ cho mỗi Watt tổn hao: T_J = T_A + P_loss × θ_JA.' },
  { term: 'Op-Amp (RRIO)', cat: 'analog', short: 'Khuếch đại thuật toán Rail-to-Rail', desc: 'IC khuếch đại tín hiệu yếu; loại RRIO cho phép ngõ vào/ra chạy sát từ 0V đến sát VCC trên mạch nguồn đơn 3.3V.' },
  { term: 'Comparator & Hysteresis', cat: 'analog', short: 'Mạch so sánh ngưỡng có trễ', desc: 'So sánh điện áp với 2 ngưỡng bật/tắt lệch nhau nhẹ (Hysteresis) để chống nhấp nháy ngõ ra khi tín hiệu có nhiễu.' },
  { term: 'Shunt & Kelvin Sense', cat: 'analog', short: 'Trở đo dòng & lấy mẫu 4 dây', desc: 'Đo dòng qua áp rơi trên trở rất nhỏ (10–100mΩ); đi 2 dây cảm biến riêng từ đúng 2 đầu pad trở (Kelvin) tránh sai số dây đồng.' },
  { term: 'ADC / DAC / VREF', cat: 'analog', short: 'Tương tự ↔ Số & Áp chuẩn', desc: 'ADC đổi áp liên tục thành số; R_th mạch phân áp vào ADC nên ≤ 10kΩ để tụ lấy mẫu trong MCU nạp kịp.' },
  { term: 'PWM & H-Bridge', cat: 'analog', short: 'Điều rộng xung & Cầu H 4 MOSFET', desc: 'PWM chỉnh tỉ lệ bật/tắt (Duty Cycle) điều tốc/độ sáng; Cầu H 4 MOSFET giúp đảo chiều và phanh động cơ DC.' },
  { term: 'BJT (NPN / PNP)', cat: 'analog', short: 'Transistor lưỡng cực', desc: 'Điều khiển bằng dòng cực Base (cần R_B); dùng tốt cho đóng cắt tải nhỏ (< 200 mA) hoặc tầng khuếch đại tương tự.' },
  { term: 'V_GS, V_th, R_DS(on)', cat: 'analog', short: 'Thông số vàng chọn MOSFET', desc: 'Với MCU 3.3V, phải kiểm tra R_DS(on) được cam kết ở V_GS = 2.5V/3.3V (Logic-Level), không chỉ nhìn V_GS(th).' },
  { term: 'I_sat (Saturation Current)', cat: 'analog', short: 'Dòng bão hòa cuộn cảm', desc: 'Ngưỡng dòng mà lõi từ cuộn cảm mất tính cảm kháng → dòng vọt lên cháy IC Buck! Luôn chọn I_sat ≥ 1.3 × I_peak.' },
  { term: 'DC Bias / ESR / ESL', cat: 'analog', short: 'Đặc tính ký sinh của tụ điện', desc: 'DC Bias làm tụ gốm giảm điện dung khi có áp; ESR là nội trở nối tiếp gây nóng & ripple; ESL là độ tự cảm ký sinh.' },
  { term: 'Dropout & Ripple', cat: 'analog', short: 'Áp rơi tối thiểu & Gợn sóng nguồn', desc: 'Dropout là mức (V_in − V_out) tối thiểu để LDO ổn áp; Ripple là độ gợn AC còn sót trên nguồn DC (mVpp).' },
  { term: 'TVS & Flyback Diode', cat: 'analog', short: 'Chống tĩnh điện & Dập xung ngược', desc: 'TVS kẹp tia tĩnh điện ESD ở cổng ngoài; Flyback xả dòng cảm ứng V = L·dI/dt cho Relay/động cơ.' },
  { term: 'PTC / Polyfuse', cat: 'analog', short: 'Cầu chì tự phục hồi', desc: 'Tự tăng điện trở ngắt mạch khi quá dòng và tự hồi phục khi nguội sau khi ngắt nguồn.' },

  // MCU & Communication
  { term: 'UART (TX / RX)', cat: 'comm', short: 'Truyền thông nối tiếp bất đồng bộ', desc: 'TX nối chéo vào RX thiết bị kia; không có dây Clock nên 2 bên phải cài đúng chung Baudrate (vd 115200).' },
  { term: 'I2C (SDA / SCL)', cat: 'comm', short: 'Bus 2 dây Open-Drain', desc: 'Nối nhiều cảm biến song song theo địa chỉ 7-bit; bắt buộc có trở Pull-up 2.2kΩ–4.7kΩ nối lên +3V3.' },
  { term: 'SPI (MOSI/MISO/SCK/CS)', cat: 'comm', short: 'Bus 4 dây tốc độ cao', desc: 'Full-duplex hàng chục MHz cho màn hình, Flash, SD; mỗi Slave cần 1 chân chọn chip CS riêng.' },
  { term: 'SWD / JTAG', cat: 'comm', short: 'Cổng nạp firmware & Debug', desc: 'SWDIO + SWCLK (+ GND + nRST) giúp nạp và gỡ lỗi từng dòng lệnh cho STM32/ARM qua ST-Link/J-Link.' },
  { term: 'USB-C CC1 / CC2 (5.1kΩ)', cat: 'comm', short: 'Trở cấu hình nhận nguồn USB-C', desc: 'Cổng USB-C phía thiết bị (Sink) BẮT BUỘC nối riêng 2 điện trở 5.1kΩ từ CC1 và CC2 xuống GND để sạc PD/C-to-C cấp 5V!' },
  { term: 'USB D+ / D− (90Ω)', cat: 'comm', short: 'Cặp dây vi sai dữ liệu USB', desc: 'Đi song song thành cặp vi sai 90Ω, cân bằng chiều dài và đặt Diode TVS ESD đi thẳng ngay sát cổng USB.' },
  { term: 'Crystal (Y) & C_load', cat: 'comm', short: 'Thạch anh & Tụ tải C1/C2', desc: 'Tạo xung nhịp chính xác cho MCU/USB; chọn tụ C0G/NP0 theo công thức C1 = C2 = 2(C_L − C_stray), đặt sát chân OSC.' },
  { term: 'CAN / RS-485 (120Ω)', cat: 'comm', short: 'Bus công nghiệp vi sai chống nhiễu', desc: 'Truyền xa hàng trăm mét trong môi trường nhiễu nặng; cần điện trở đầu cuối 120Ω ở 2 đầu đường dây.' },

  // SMD, Altium & Manufacturing
  { term: '0402 / 0603 / 0805 / 1206', cat: 'altium', short: 'Mã kích thước linh kiện dán SMD', desc: 'Quy ước theo % inch (0603 ≈ 1.6×0.8 mm). 0603/0805 dễ hàn tay; 0402 mật độ cao và ESL thấp cho mạch nhỏ.' },
  { term: 'SOT-23 / SOIC / LQFP / QFN', cat: 'altium', short: 'Kiểu đóng gói vỏ bán dẫn', desc: 'SOT-23 cho diode/MOSFET; SOIC/LQFP có chân cánh chim dễ hàn; QFN chân nằm dưới bụng cần khò nhiệt & Paste chia ô.' },
  { term: 'IPC-7351 & Courtyard', cat: 'altium', short: 'Chuẩn kích thước Footprint & Vùng đệm', desc: 'Tiêu chuẩn tính kích thước Pad và khung giữ khoảng trống Courtyard giúp tránh va chạm linh kiện khi sản xuất.' },
  { term: 'Symbol / Footprint / 3D STEP', cat: 'altium', short: 'Bộ 3 định nghĩa linh kiện Altium', desc: 'Symbol vẽ nguyên lý; Footprint là hình dạng chân đồng PCB; 3D STEP kiểm tra va chạm cơ khí vỏ hộp.' },
  { term: 'Net / Netlist / ECO', cat: 'altium', short: 'Kết nối & Đồng bộ Sch → PCB', desc: 'ECO (Engineering Change Order, D+U) đẩy danh sách linh kiện và dây nối từ Schematic sang PCB sau khi Validate.' },
  { term: 'ERC vs DRC', cat: 'altium', short: 'Kiểm lỗi Nguyên lý vs Lỗi vật lý PCB', desc: 'ERC bắt lỗi logic điện trên Schematic; DRC (T+D+R) bắt lỗi chạm đồng, hở mạch, vi phạm Keep-Out trên PCB.' },
  { term: 'Pad / Via / Ratsnest', cat: 'altium', short: 'Điểm hàn, Lỗ xuyên lớp & Dây gợi ý', desc: 'Pad hàn chân linh kiện; Via mạ đồng xuyên lớp; Ratsnest là sợi chỉ MST báo các chân cùng Net chưa nối.' },
  { term: 'FR-4 / Soldermask / Silkscreen', cat: 'altium', short: 'Vật liệu & Các lớp bề mặt PCB', desc: 'FR-4 là lõi sợi thủy tinh; Soldermask là lớp sơn xanh chống oxi hóa/chập thiếc; Silkscreen là chữ in lụa ký hiệu.' },
  { term: 'Thermal Relief & Tombstoning', cat: 'altium', short: 'Cầu tản nhiệt & Lỗi dựng đứng linh kiện', desc: 'Thermal Relief ngăn mặt đồng lớn hút nhiệt làm thiếc chảy lệch giữa 2 đầu tụ/trở 0402 khiến linh kiện dựng đứng trong lò Reflow.' },
  { term: 'DFM / DFA / DFT', cat: 'altium', short: 'Thiết kế cho Gia công / Lắp ráp / Kiểm thử', desc: 'DFM tối ưu cho xưởng PCB trần; DFA tối ưu máy gắp hàn Reflow (Fiducial, hướng IC); DFT thêm Testpoint cho Test Jig.' },
  { term: 'Fiducial Mark & Testpoint', cat: 'altium', short: 'Dấu định vị quang học & Điểm đo', desc: '3 dấu tròn đồng trần (Fiducial) giúp camera máy gắp SMD căn tọa độ chính xác; Testpoint (TP) giúp đo kiểm dễ dàng.' },
  { term: 'Gerber / NC Drill / BOM / CPL', cat: 'altium', short: 'Bộ hồ sơ sản xuất PCB & PCBA', desc: 'Gerber + NC Drill để làm mạch trần; BOM (MPN/LCSC) + CPL (Pick & Place) để xưởng hàn tự động linh kiện dán.' },

  // High-Speed, SI/PI, EMC & Bench Debug
  { term: 'Return Current (Dòng hồi tiếp)', cat: 'highspeed', short: 'Đường về của tín hiệu cao tần', desc: 'Ở tần số > 1 MHz, dòng về chạy sát ngay bên dưới dây tín hiệu trên mặt phẳng tham chiếu (điện cảm nhỏ nhất).' },
  { term: 'Controlled Impedance (50Ω/90Ω)', cat: 'highspeed', short: 'Trở kháng đặc tính đường truyền', desc: 'Phụ thuộc bề rộng W, chiều dày điện môi H và hằng số Er — giúp triệt tiêu phản xạ sóng trên dây tốc độ cao.' },
  { term: 'Prepreg & Core (4–6 Lớp)', cat: 'highspeed', short: 'Các lớp cách điện trong Stackup', desc: 'Core là lõi cứng ở giữa; Prepreg là lớp nhựa mỏng ép dính L1–L2 (vd 7628 dày 0.21 mm, 3313 mỏng 0.10 mm).' },
  { term: 'Crosstalk & 3W Rule', cat: 'highspeed', short: 'Nhiễu xuyên âm & Quy tắc 3W', desc: 'Tín hiệu biến thiên nhanh cảm ứng sang dây bên cạnh; giữ khoảng cách tâm–tâm ≥ 3× bề rộng dây (3W) giúp giảm mạnh nhiễu.' },
  { term: 'Length Tuning & Skew', cat: 'highspeed', short: 'Cân bằng độ dài & Lệch pha', desc: 'Uốn lượn Meander (T+R) để các dây trong cặp vi sai hoặc bus song song tới đích cùng lúc.' },
  { term: 'PDN & f_SRF', cat: 'highspeed', short: 'Mạng cấp nguồn & Tần số tự cộng hưởng', desc: 'Mỗi tụ lọc hiệu quả nhất quanh f_SRF = 1/(2π√(L·C)); vượt quá f_SRF tụ trở thành cuộn cảm do ESL.' },
  { term: 'EMI / EMC & Via Stitching', cat: 'highspeed', short: 'Nhiễu điện từ & Hàng rào Via GND', desc: 'Via Stitching rải quanh mép bo khâu các lớp GND lại thành lồng Faraday chặn bức xạ EMI thoát ra cạnh bo.' },
  { term: 'Board Bring-up & Current Limit', cat: 'highspeed', short: 'Quy trình cấp nguồn bo mới an toàn', desc: 'Đo thông mạch trước → cấp nguồn giới hạn dòng thấp → đo từng mức áp & nhiệt → soi Oscilloscope → nạp firmware.' },
  { term: 'Oscilloscope & Ground Spring', cat: 'highspeed', short: 'Dao động ký & Lò xo mát ngắn', desc: 'Dùng lò xo tiếp mát ngắn thay kẹp cá sấu dài khi đo Ripple nguồn hoặc xung cao tần để không thu nhiễu giả.' },
  { term: 'Logic Analyzer', cat: 'highspeed', short: 'Máy phân tích giao thức số', desc: 'Bắt và tự giải mã gói tin I2C, SPI, UART theo thời gian thực để tìm nhanh lỗi firmware/phần cứng.' },
  { term: 'Creepage & Clearance', cat: 'highspeed', short: 'Khoảng cách bề mặt & Không khí (Áp cao)', desc: 'Clearance là khoảng ngắn nhất qua không khí; Creepage là khoảng dọc bề mặt FR-4 — cực quan trọng ở mạch AC 220V.' }
];

export const MCU_FAMILIES = [
  { name: 'ATmega (vd: ATmega328P)', volt: '5V / 3.3V', goal: 'beginner', pcbLevel: 'Rất dễ', strength: 'Kiến trúc 8-bit đơn giản (Arduino Uno), dễ hàn DIP/TQFP, cộng đồng nhập môn cực lớn.', apps: 'Học lập trình cơ bản, mạch đơn giản ít ngoại vi.' },
  { name: 'ESP32 (Espressif)', volt: '3.3V', goal: 'iot', pcbLevel: 'Dễ (dạng Module)', strength: 'Tích hợp Wi-Fi & Bluetooth giá rẻ; dùng Module ESP32-WROOM/S3 đã có sẵn ăng-ten & chứng nhận RF.', apps: 'Nhà thông minh (IoT), giám sát không dây, sản phẩm kết nối app.' },
  { name: 'STM32 (ARM Cortex-M)', volt: '3.3V', goal: 'industrial', pcbLevel: 'Trung bình', strength: 'Chuẩn công nghiệp, cực ổn định, ngoại vi mạnh (ADC 12-16bit, CAN, USB, PWM nâng cao), STM32CubeMX.', apps: 'Robot, điều khiển động cơ, thiết bị công nghiệp & thương mại.' },
  { name: 'RP2040 / RP2350 (Raspberry Pi)', volt: '3.3V', goal: 'beginner', pcbLevel: 'Trung bình', strength: 'Có khối PIO tạo giao tiếp tùy biến, tài liệu hướng dẫn vẽ PCB mẫu (Hardware Design Guide) chuẩn mực nhất cho người học.', apps: 'Thiết bị USB, bàn phím cơ, học thiết kế mạch 2–4 lớp có Flash QSPI.' },
  { name: 'nRF52 / nRF53 (Nordic)', volt: '1.8V – 3.3V', goal: 'lowpower', pcbLevel: 'Trung bình – Khó', strength: 'Siêu tiết kiệm pin (chạy pin cúc áo nhiều tháng), hàng đầu về Bluetooth Low Energy (BLE).', apps: 'Thiết bị đeo tay, cảm biến không dây chạy pin, chuột/bàn phím BLE.' }
];

export const MCU_PINS_TABLE = [
  ['UART', 'TX, RX', 'Truyền/nhận nối tiếp 2 dây (đấu chéo TX ↔ RX); thường qua CH340/CP2102 nối PC.'],
  ['I2C', 'SDA, SCL', 'Bus 2 dây nối nhiều cảm biến song song theo địa chỉ; bắt buộc có trở Pull-up 2.2k–4.7kΩ.'],
  ['SPI', 'MOSI, MISO, SCK, CS', 'Bus 4 dây tốc độ cao cho màn hình, thẻ SD, Flash (Master gửi MOSI, Slave trả MISO).'],
  ['Nạp & Debug', 'SWDIO, SWCLK (JTAG)', 'Nạp firmware và gỡ lỗi từng dòng lệnh cho chip ARM (STM32) qua ST-Link / J-Link.'],
  ['Clock & Boot', 'OSC_IN/OUT, BOOT0, nRST', 'OSC nối thạch anh (Y) + 2 tụ C0G; BOOT0 chọn chế độ nạp; nRST khởi động lại chip.'],
  ['Analog & USB', 'ADC, VREF, D+/D−, CC1/CC2', 'ADC đọc áp tương tự (R_th ≤ 10kΩ), D+/D− vi sai 90Ω, CC1/CC2 nối 5.1kΩ cho USB-C.']
];

export const STACKUP_PRESETS = {
  '7628': {
    label: 'JLC04161H-7628 (Tiêu chuẩn 1.60 mm)',
    totalMm: '1.60 mm',
    hMm: 0.210,
    er: 4.6,
    tMm: 0.035,
    layers: [
      { id: 'l1', name: 'L1 — Top Layer (Signal + Linh kiện)', thick: '0.035 mm (1 oz)', thickMm: 0.035, color: 'bg-red-500/80 border-red-400', role: 'Đặt linh kiện chính và đi các đường tín hiệu tốc độ cao (USB, SPI, Clock).', altiumTip: 'Với Prepreg 7628 (H = 0.21 mm, Er = 4.6), dây đơn 50Ω rộng ~0.35 mm (13.8 mil) trên lớp Top.' },
      { id: 'p1', name: 'Prepreg 7628 (Chất điện môi Er ≈ 4.6)', thick: '0.210 mm', thickMm: 0.210, color: 'bg-amber-900/70 border-amber-700', role: 'Lớp nhựa sợi thủy tinh chuẩn giá rẻ ngăn cách L1 và L2, ghép chặt tín hiệu L1 với mặt phẳng GND.', altiumTip: 'Nhập H = 0.21 mm và Er = 4.6 trong Layer Stack Manager (D+K) để tính Impedance.' },
      { id: 'l2', name: 'L2 — Internal Plane 1 (Solid GND)', thick: '0.0175 mm (0.5 oz)', thickMm: 0.0175, color: 'bg-emerald-600/80 border-emerald-400', role: 'Mặt phẳng đất liên tục chắn nhiễu EMI và làm đường hồi tiếp (Return Path) ngắn nhất cho L1.', altiumTip: 'Tuyệt đối không cắt khe trên L2 bên dưới đường USB, SPI hay Clock!' },
      { id: 'core', name: 'Core FR-4 (Lõi cứng chịu lực)', thick: '1.065 mm', thickMm: 1.065, color: 'bg-emerald-950 border-emerald-800', role: 'Tạo độ cứng cơ học chuẩn 1.60 mm và cách ly L2 (GND) với L3 (Power).', altiumTip: 'Tổng đồng + điện môi = 1.59 mm (+ ~0.01–0.02 mm Soldermask 2 mặt = 1.60 mm).' },
      { id: 'l3', name: 'L3 — Internal Plane 2 (Power 3V3 / 5V)', thick: '0.0175 mm (0.5 oz)', thickMm: 0.0175, color: 'bg-orange-500/80 border-orange-400', role: 'Phân phối nguồn trở kháng thấp tới mọi IC; có thể chia vùng cho 3V3 và 5V.', altiumTip: 'Tránh đi tín hiệu tốc độ cao trên L4 băng ngang khe chia vùng nguồn trên L3.' },
      { id: 'p2', name: 'Prepreg 7628 (Đối xứng)', thick: '0.210 mm', thickMm: 0.210, color: 'bg-amber-900/70 border-amber-700', role: 'Cách điện đối xứng giữa L3 và L4, chống cong vênh bo mạch khi qua lò Reflow.', altiumTip: 'Luôn giữ độ dày Prepreg trên và dưới giống nhau.' },
      { id: 'l4', name: 'L4 — Bottom Layer (Signal phụ / Testpoint)', thick: '0.035 mm (1 oz)', thickMm: 0.035, color: 'bg-blue-500/80 border-blue-400', role: 'Đi tín hiệu tốc độ thấp, linh kiện phụ hoặc mảng Testpoint đo kiểm DFT.', altiumTip: 'Đặt Via Stitching nối GND quanh viền bo để giảm bức xạ EMI.' }
    ]
  },
  '3313': {
    label: 'JLC04161H-3313 (High-Speed Impedance 1.60 mm)',
    totalMm: '1.60 mm',
    hMm: 0.100,
    er: 4.05,
    tMm: 0.035,
    layers: [
      { id: 'l1', name: 'L1 — Top Layer (High-Speed Signal)', thick: '0.035 mm (1 oz)', thickMm: 0.035, color: 'bg-red-500/80 border-red-400', role: 'Tối ưu cho USB 90Ω, RF 50Ω, QSPI với đường dây mảnh gọn hơn nhiều so với 7628.', altiumTip: 'Với Prepreg 3313 (H = 0.10 mm, Er = 4.05), dây 50Ω chỉ rộng ~0.16 mm (6.3 mil) — rất dễ đi vào chân QFN/BGA!' },
      { id: 'p1', name: 'Prepreg 3313 (Mỏng, Er ≈ 4.05)', thick: '0.100 mm', thickMm: 0.100, color: 'bg-amber-900/70 border-amber-700', role: 'Khoảng cách L1–L2 chỉ 0.10 mm giúp giảm Crosstalk gấp ~4 lần so với lớp dày.', altiumTip: 'Lựa chọn số 1 khi thiết kế USB High-Speed, Wi-Fi/BLE 50Ω hoặc STM32/RP2040 mật độ cao.' },
      { id: 'l2', name: 'L2 — Internal Plane 1 (Solid GND)', thick: '0.0175 mm (0.5 oz)', thickMm: 0.0175, color: 'bg-emerald-600/80 border-emerald-400', role: 'Mặt phẳng tham chiếu GND liền mạch tuyệt đối cho toàn bộ tín hiệu trên L1.', altiumTip: 'Giữ nguyên vẹn 100% bên dưới cặp dây vi sai USB và mạch thạch anh.' },
      { id: 'core', name: 'Core FR-4 (Lõi chịu lực dày)', thick: '1.285 mm', thickMm: 1.285, color: 'bg-emerald-950 border-emerald-800', role: 'Lõi FR-4 dày bù phần Prepreg mỏng, giữ tổng độ dày bo đúng 1.60 mm.', altiumTip: 'Vì L2 và L3 cách xa nhau, đặt tụ Decoupling thật sát IC và cặp Via GND–Power gần nhau.' },
      { id: 'l3', name: 'L3 — Internal Plane 2 (Power / Solid GND)', thick: '0.0175 mm (0.5 oz)', thickMm: 0.0175, color: 'bg-orange-500/80 border-orange-400', role: 'Cấp nguồn hoặc làm mặt phẳng GND thứ 2 (cấu trúc Sig+PWR / GND / GND / Sig+PWR cực sạch EMI).', altiumTip: 'Nếu đi tín hiệu tốc độ cao cả 2 mặt, hãy đặt L3 cũng là GND và đi dây nguồn bản rộng ở L1/L4.' },
      { id: 'p2', name: 'Prepreg 3313 (Đối xứng)', thick: '0.100 mm', thickMm: 0.100, color: 'bg-amber-900/70 border-amber-700', role: 'Đối xứng cơ học và điện môi cho mặt đáy L4.', altiumTip: 'Trở kháng 50Ω/90Ω trên L4 giống hệt L1.' },
      { id: 'l4', name: 'L4 — Bottom Layer (Signal / Linh kiện)', thick: '0.035 mm (1 oz)', thickMm: 0.035, color: 'bg-blue-500/80 border-blue-400', role: 'Đi tín hiệu tốc độ cao mặt dưới kèm Return Via khi chuyển lớp từ L1.', altiumTip: 'Khi chuyển lớp L1→L4 cho tín hiệu nhanh, đặt thêm 1–2 Via GND ngay cạnh Via tín hiệu.' }
    ]
  }
};

export const FAB_TIERS = {
  diy: {
    title: 'Tự làm thủ công / Mạch đơn giản',
    rules: [
      ['Min Clearance (Khoảng cách đồng)', '10 mil (0.254 mm)'],
      ['Min Track Width (Độ rộng dây)', '10 mil (0.254 mm)'],
      ['Power Track Width (Dây nguồn)', '25–40 mil (0.63–1.0 mm)'],
      ['Via Hole / Diameter', '0.5 mm / 1.0 mm'],
      ['Silkscreen Width / Height', '6 mil / 40 mil']
    ]
  },
  standard: {
    title: 'Nhà máy chuẩn (JLCPCB / PCBWay 2–4 lớp)',
    rules: [
      ['Min Clearance (Khoảng cách đồng)', '6 mil (0.152 mm)'],
      ['Min Track Width (Độ rộng dây)', '6 mil (0.152 mm)'],
      ['Power Track Width (Dây nguồn)', '20–35 mil (0.50–0.90 mm)'],
      ['Via Hole / Diameter', '0.3 mm / 0.6 mm'],
      ['Silkscreen to SolderMask', '≥ 5 mil (0.127 mm)']
    ]
  },
  advanced: {
    title: 'Mạch mật độ cao / BGA / High-Speed (4–6 lớp)',
    rules: [
      ['Min Clearance (Khoảng cách đồng)', '4 mil (0.102 mm)'],
      ['Min Track Width (Độ rộng dây)', '4 mil (0.102 mm)'],
      ['Differential Pair (USB 90Ω)', 'Theo Stackup Impedance (3313/7628)'],
      ['Via Hole / Diameter', '0.2 mm / 0.45 mm'],
      ['Board Edge to Copper', '≥ 0.3 mm (12 mil)']
    ]
  }
};
