// v16.0: Real-World JLCPCB Fab Estimator + Live Bench Debug Interview Simulator Data

export const JLCPCB_BASIC_PARTS = [
  { des: 'R1, R2', val: '10k Ω 1% 0603', footprint: 'R_0603', lcsc: 'C25804', tier: 'Basic ($0)' },
  { des: 'C1, C2, C3', val: '100nF 50V X7R 0603', footprint: 'C_0603', lcsc: 'C14663', tier: 'Basic ($0)' },
  { des: 'C4', val: '10µF 25V X5R 0805', footprint: 'C_0805', lcsc: 'C15850', tier: 'Basic ($0)' },
  { des: 'U1', val: 'AMS1117-3.3 SOT-223', footprint: 'SOT-223', lcsc: 'C6186', tier: 'Basic ($0)' },
  { des: 'Q1', val: 'AO3400A N-MOSFET 30V', footprint: 'SOT-23', lcsc: 'C20917', tier: 'Basic ($0)' },
  { des: 'D1', val: 'SS34 Schottky 40V 3A', footprint: 'SMA', lcsc: 'C8678', tier: 'Basic ($0)' }
];

export const GERBER_LAYER_MAP = [
  { ext: '.GTL', role: 'Top Copper (Lớp đồng mặt trên)', required: true },
  { ext: '.GBL', role: 'Bottom Copper (Lớp đồng mặt dưới)', required: true },
  { ext: '.GTS', role: 'Top Soldermask (Lớp phủ xanh mở pad trên)', required: true },
  { ext: '.GBS', role: 'Bottom Soldermask (Lớp phủ xanh mở pad dưới)', required: true },
  { ext: '.GTO', role: 'Top Silkscreen (Chữ in linh kiện mặt trên)', required: true },
  { ext: '.GKO', role: 'Board Outline / Keep-Out (Đường cắt viền bo)', required: true },
  { ext: '.DRL', role: 'Excellon NC Drill (Tọa độ khoan lỗ & Via)', required: true }
];

/**
 * Deterministic JLCPCB/PCBWay cost, lead-time & DFM estimator for beginners.
 */
export function estimateFabOrder({
  layers = 2,
  widthMm = 60,
  heightMm = 45,
  qty = 5,
  finish = 'hasl_lf',
  thicknessMm = 1.6,
  smtAssembly = false,
  uniqueExtendedParts = 0
} = {}) {
  const lyr = Number(layers) === 4 ? 4 : 2;
  const thick = Number(thicknessMm) || 1.6;
  const w = Math.max(15, Math.min(400, Number(widthMm) || 60));
  const h = Math.max(15, Math.min(400, Number(heightMm) || 45));
  const n = Math.max(5, Number(qty) || 5);
  const extCnt = Math.max(0, Math.min(30, Number(uniqueExtendedParts) || 0));
  const areaCm2 = (w * h) / 100;
  const isPromoSize = w <= 100 && h <= 100;

  let pcbUsd = 0;
  if (lyr === 2) {
    pcbUsd = isPromoSize && n === 5 ? 2.0 : 4.0 + areaCm2 * 0.015 * n;
  } else {
    pcbUsd = isPromoSize && n === 5 ? 7.0 : 18.0 + areaCm2 * 0.032 * n;
  }

  if (finish === 'enig') pcbUsd += 14.0;
  else if (finish === 'hasl_lf') pcbUsd += isPromoSize && n === 5 ? 1.5 : 3.0;

  if (Math.abs(thick - 1.6) > 1e-6) pcbUsd += 4.5;

  let smtUsd = 0;
  if (smtAssembly) {
    const setupFee = 8.0;
    const stencilFee = 1.5;
    const extendedFee = extCnt * 3.0;
    const partsAndSolder = n * 2.2;
    smtUsd = setupFee + stencilFee + extendedFee + partsAndSolder;
  }

  const totalUsd = Number((pcbUsd + smtUsd).toFixed(2));
  const totalVnd = Math.round(totalUsd * 25500);
  const leadDays = smtAssembly ? (lyr === 4 ? '5–7 ngày' : '4–6 ngày') : (lyr === 4 ? '3–4 ngày' : '2–3 ngày');

  const warnings = [];
  if (!isPromoSize) {
    warnings.push(`Kích thước ${w}×${h} mm vượt khung ưu đãi 100×100 mm — giá PCB tăng mạnh so với mức promo.`);
  }
  if (smtAssembly && extCnt > 0) {
    warnings.push(`Có ${extCnt} mã Extended Parts (+$${(extCnt * 3).toFixed(0)} phí gá cuộn). Hãy ưu tiên đổi sang JLCPCB Basic Parts ($0) nếu có thể.`);
  }
  if (lyr === 4 && finish === 'hasl_lf') {
    warnings.push('Bo 4 lớp có IC chân mịn (QFN/BGA) nên cân nhắc bề mặt ENIG (mạ vàng phẳng) để tránh cầu thiếc.');
  }
  const isOptimal = warnings.length === 0;
  if (isOptimal) {
    warnings.push('Cấu hình tối ưu chi phí & DFM chuẩn xưởng: sẵn sàng xuất Gerber + BOM + CPL!');
  }

  return {
    pcbUsd: Number(pcbUsd.toFixed(2)),
    smtUsd: Number(smtUsd.toFixed(2)),
    totalUsd,
    totalVnd,
    leadDays,
    areaCm2: Number(areaCm2.toFixed(1)),
    isPromoSize,
    isOptimal,
    warnings
  };
}

export function buildSampleBomCsv() {
  const header = 'Comment,Designator,Footprint,Quantity,LCSC Part #';
  const rows = JLCPCB_BASIC_PARTS.map(p => {
    const qty = String(p.des || '').split(',').map(s => s.trim()).filter(Boolean).length || 1;
    return `"${p.val}","${p.des}","${p.footprint}",${qty},"${p.lcsc}"`;
  });
  return [header, ...rows].join('\n');
}

export function buildSampleCplCsv() {
  return [
    'Designator,Mid X,Mid Y,Layer,Rotation',
    'U1,24.50mm,18.20mm,Top,0',
    'C1,19.80mm,18.20mm,Top,90',
    'C2,29.10mm,18.20mm,Top,90',
    'C3,29.10mm,23.50mm,Top,90',
    'C4,15.20mm,18.20mm,Top,90',
    'R1,35.00mm,12.40mm,Top,0',
    'R2,35.00mm,16.80mm,Top,0',
    'Q1,42.60mm,24.00mm,Top,180',
    'D1,48.20mm,24.00mm,Top,270'
  ].join('\n');
}

export const DEBUG_BENCH_CASES = [
  {
    id: 'dbg-1',
    code: 'CASE-01',
    title: 'ESP32 cắm USB-C nóng ran AMS1117 & tự Reset liên tục',
    difficulty: 'Junior',
    symptom: 'Bo ESP32-WROOM mới hàn cấp nguồn 5V qua USB-C. Đèn nguồn nhấp nháy, Serial báo "Brownout detector was triggered", IC ổn áp AMS1117-3.3 sờ vào bỏng tay sau 15 giây.',
    instruments: {
      vom: 'Đo V_in = 4.95V, V_out = 3.28V lúc nghỉ, nhưng tụt xuống 2.65V khi Wi-Fi bật. Đo thông mạch 3V3-GND không chập (1.8 kΩ).',
      psu: 'Cấp nguồn bàn 5.0V (CC 600 mA): dòng nghỉ 65 mA, khi ESP32 phát Wi-Fi dòng vọt lên 420 mA (chưa chạm ngưỡng CC).',
      scope: 'Đặt trigger 2.9V trên đường 3V3: thấy xung sụt áp sâu -900 mV (chạm ~2.38V) kéo dài 2.5 ms mỗi khi RF TX phát gói tin. Tụ đầu ra đo thực tế chỉ có 100nF (thiếu tụ lớn 22µF/47µF)!',
      thermal: 'Camera nhiệt: AMS1117 đạt 92°C vì không có vùng đồng tản nhiệt (Thermal Pad + Via) dưới tab SOT-223, P = (4.95–5.0V − 3.3V) × 0.35A (dòng trung bình khi phát) ≈ 0.58–0.60W (đỉnh 420 mA ≈ 0.71W).'
    },
    question: 'Nguyên nhân gốc rễ nào gây ra đồng thời hiện tượng Brownout Reset và AMS1117 quá nhiệt?',
    options: [
      'Cặp dây USB D+/D− không cân bằng trở kháng 90 Ω khiến mạch nạp liên tục gửi xung reset giả vào chân EN khi phát Wi-Fi.',
      'Thiếu tụ Bulk 22–47µF gần chân 3V3 ESP32 để gánh xung dòng RF 400 mA, đồng thời thiếu vùng đồng tản nhiệt dưới tab AMS1117.',
      'Tụ tải thạch anh 40 MHz chọn sai điện môi X7R thay vì C0G làm PLL mất khóa và kéo dòng tiêu thụ lõi CPU tăng vọt.',
      'Mạch RC khởi động ở chân EN (10 kΩ + 100 nF) nạp quá chậm khiến bộ giám sát nguồn nội kích hoạt reset liên tục.'
    ],
    answer: 1,
    explanation: 'Khi ESP32 phát xung Wi-Fi, dòng tải nhảy đột ngột từ 65 mA lên > 400 mA trong vài trăm micro-giây. Nếu chỉ có 100nF mà thiếu tụ Bulk 22–47µF đặt sát chân 3V3, đường áp sụt dưới ngưỡng Brownout mặc định (~2.43V) làm MCU reset vòng lặp. Đồng thời LDO tuyến tính tản công suất P = (V_in − V_out) × I cần vùng đồng rộng + mảng Via nhiệt dưới tab SOT-223.'
  },
  {
    id: 'dbg-2',
    code: 'CASE-02',
    title: 'Mạch nạp ST-Link báo "No Target Connected" với STM32F103 mới hàn',
    difficulty: 'Junior',
    symptom: 'Bo STM32F103C8T6 mới lấy từ xưởng về. Cắm ST-Link V2 vào cổng SWD (SWDIO, SWCLK, GND, 3V3) nhưng STM32CubeProgrammer báo không thấy chip.',
    instruments: {
      vom: 'Đo VDD = 3.30V, VDDA = 0.00V (!). Chân NRST = 3.29V, BOOT0 = 0.00V. SWDIO & SWCLK không chập GND.',
      psu: 'Dòng tiêu thụ toàn bo chỉ 2.1 mA (quá thấp so với mức ~12–18 mA khi lõi STM32 chạy bình thường).',
      scope: 'SWCLK có xung vuông 1.8 MHz từ ST-Link đẩy sang, nhưng SWDIO đứng im ở mức cao — chip không phản hồi ACK.',
      thermal: 'Chip STM32 mát lạnh (27°C), không có điểm nóng bất thường.'
    },
    question: 'Kết quả đo VOM đã chỉ ra lỗi thiết kế kinh điển nào trên STM32?',
    options: [
      'Chân VDDA (cấp cho bộ Reset POR/PDR & PLL nội) bị bỏ trống hoặc chưa nối lên 3.3V qua hạt Ferrite Bead.',
      'Chân BOOT0 đang nối xuống 0V thay vì kéo lên 3.3V khiến bộ nạp nội chặn toàn bộ giao tiếp gỡ lỗi SWD từ ST-Link.',
      'Tần số xung nạp SWCLK 1.8 MHz thấp hơn ngưỡng tối thiểu của lõi Cortex-M3 khi chưa bật thạch anh ngoài 8 MHz.',
      'Chân NRST đang ở mức cao 3.29V nhưng thiếu điện trở kéo xuống 10 kΩ để ST-Link chủ động kích hoạt chế độ nạp.'
    ],
    answer: 0,
    explanation: 'Trên họ STM32, chân VDDA không chỉ cấp cho ADC mà còn cấp nguồn cho mạch Power-On Reset (POR) và vòng khóa pha PLL nội. Nếu quên nối VDDA lên 3.3V (hoặc quên hàn hạt Ferrite Bead nối VDD–VDDA), lõi chip sẽ nằm im trong trạng thái Reset mãi mãi dù VDD vẫn đủ 3.3V!'
  },
  {
    id: 'dbg-3',
    code: 'CASE-03',
    title: 'MOSFET AO3400A đóng tải motor 12V 2A bị nóng bốc khói',
    difficulty: 'Mid-level',
    symptom: 'Mạch dùng N-MOSFET AO3400A (30V, 5.7A, R_DS(on) = 28 mΩ) đóng cắt động cơ DC 12V dòng 2A bằng chân PWM 3.3V từ ESP32. Chạy được 20 giây thì MOSFET nóng rực và chết chập D-S.',
    instruments: {
      vom: 'Đo chân Gate khi PWM bật 100%: V_GS = 1.65V (!). Điện trở Gate R_g = 10 kΩ nối tiếp từ GPIO, và có trở Pull-down 10 kΩ xuống GND.',
      psu: 'Dòng tải 12V giữ ổn định ở 2.0A, không bị kẹt trục động cơ.',
      scope: 'Sóng tại Drain có gai điện áp vọt lên +48V mỗi khi MOSFET tắt (chưa có Diode Flyback song song motor), đồng thời sườn lên Gate cực chậm (~40 µs).',
      thermal: 'Thân SOT-23 của AO3400A vọt lên 135°C trong 15 giây!'
    },
    question: 'Cặp lỗi thiết kế nào đã "giết chết" con AO3400A trong ca này?',
    options: [
      'Vỏ SOT-23 của AO3400A chỉ chịu được dòng xung tối đa 1A nên dù mở bão hòa hoàn toàn ở 3.3V vẫn quá tải dòng với motor 2A.',
      'Tần số PWM đóng cắt quá thấp khiến dòng cảm ứng trong cuộn dây động cơ bị gián đoạn và đốt nóng kênh dẫn D–S của MOSFET.',
      'Trở Gate 10 kΩ và Pull-down 10 kΩ chia đôi V_GS còn 1.65V làm MOSFET mở lửng quá nhiệt, kèm thiếu Diode Flyback dập xung 48V.',
      'Động cơ DC 12V có cảm kháng lớn bắt buộc phải đóng cắt bằng P-MOSFET ở nhánh thấp để triệt tiêu điện áp ngược trên Drain.'
    ],
    answer: 2,
    explanation: 'Hai lỗi chí mạng cùng lúc: (1) Đặt R_gate = 10 kΩ ngang với R_pulldown = 10 kΩ vô tình tạo cầu phân áp khiến V_GS tụt còn 1.65V — MOSFET rơi vào vùng tuyến tính (R_DS tăng vọt hàng Ohm) và chuyển mạch siêu chậm; đúng chuẩn phải dùng R_gate = 22–100 Ω và R_pulldown = 100 kΩ đặt phía trước R_gate. (2) Thiếu Diode Flyback (như SS34) song song tải cảm khiến xung áp ngược +48V đánh thủng kênh D-S (V_DS max = 30V).'
  },
  {
    id: 'dbg-4',
    code: 'CASE-04',
    title: 'Bus I2C (400 kHz) đọc cảm biến BME280 lúc được lúc treo cứng',
    difficulty: 'Mid-level',
    symptom: 'Bo mạch đọc cảm biến nhiệt ẩm BME280 qua I2C Fast Mode (400 kHz) dài 25 cm dây cáp. Ở chế độ 100 kHz chạy tạm, nhưng lên 400 kHz thì MCU báo NACK và treo bus.',
    instruments: {
      vom: 'Khi bus nghỉ: SDA = 3.30V, SCL = 3.30V. Điện trở Pull-up đo được trên bo là 47 kΩ (!).',
      psu: 'Nguồn 3.3V ổn định, dòng tiêu thụ 18 mA không sụt áp.',
      scope: 'Dạng sóng SCL/SDA không còn hình vuông mà cong vồng như răng cưa (Rise Time t_r ≈ 1.8 µs, vượt xa giới hạn 300 ns của chuẩn I2C Fast Mode 400 kHz!).',
      thermal: 'Toàn mạch mát bình thường (30°C).'
    },
    question: 'Cách xử lý đúng chuẩn kỹ sư phần cứng để sóng I2C vuông sắc nét ở 400 kHz là gì?',
    options: [
      'Gỡ bỏ điện trở Pull-up ngoài và bật trở kéo nội của MCU (~50 kΩ) để giảm tải dòng chìm cho chân Open-Drain của BME280.',
      'Nâng nguồn cấp cảm biến BME280 từ 3.3V lên 5V nhằm tăng biên độ logic HIGH và rút ngắn thời gian chuyển trạng thái bit.',
      'Gắn thêm cặp tụ 100 nF từ đường SDA và SCL xuống GND gần cảm biến để lọc sạch nhiễu phản xạ trên đoạn cáp dài 25 cm.',
      'Giảm trở Pull-up từ 47 kΩ xuống 2.2 kΩ – 4.7 kΩ để giảm hằng số τ = R_p × C_bus và đưa Rise Time về dưới 300 ns.'
    ],
    answer: 3,
    explanation: 'I2C dùng ngõ ra Open-Drain nên cạnh lên (0 → 1) hoàn toàn phụ thuộc vào dòng nạp qua điện trở kéo lên R_p vào điện dung ký sinh của đường dây C_bus. Với R_p = 47 kΩ quá lớn, hằng số thời gian nạp RC bị kéo dài làm xung bị "cụt đầu" trước khi kịp đạt mức logic HIGH. Giảm R_p xuống 2.2 kΩ – 4.7 kΩ giúp kéo cạnh lên nhanh và dứt khoát.'
  },
  {
    id: 'dbg-5',
    code: 'CASE-05',
    title: 'Kênh ADC đọc cảm biến nhiệt NTC nhảy loạn xạ ±15% khi bật Wi-Fi / PWM',
    difficulty: 'Senior',
    symptom: 'Mạch đo nhiệt độ dùng cầu phân áp NTC 100 kΩ (ở 25°C) + R_ref 100 kΩ đưa thẳng vào chân ADC của MCU. Khi tắt tải PWM và Wi-Fi thì số đo rất êm, nhưng vừa bật tải là giá trị ADC nhảy lên xuống ±15%.',
    instruments: {
      vom: 'Đồng hồ VOM đo trung bình chân ADC vẫn giữ 1.65V (do VOM lấy trung bình chậm nên không thấy gai nhiễu!).',
      psu: 'Dòng tải nguồn 5V có xung 500 mA theo nhịp PWM 20 kHz.',
      scope: 'Đo trực tiếp tại chân ADC với GND probe ngắn: thấy gai nhiễu cao tần ±180 mV đồng bộ đúng nhịp PWM, đồng thời GND gần cảm biến nhảy +95 mV so với GND tại chân MCU (Ground Bounce!).',
      thermal: 'Không có linh kiện nào nóng.'
    },
    question: 'Giải pháp tổng thể nào khắc phục triệt để nhiễu ADC này trên cả Sơ đồ lẫn PCB?',
    options: [
      'Tăng điện trở cầu phân áp NTC từ 100 kΩ lên 1 MΩ để giảm dòng rò trên dây cảm biến và hạn chế tự phát nhiệt của NTC.',
      'Hạ trở kháng cầu xuống ~10 kΩ kèm tụ 100 nF sát chân ADC và tách đường hồi GND cảm biến khỏi luồng dòng tải PWM.',
      'Cắt đôi hoàn toàn mặt phẳng GND bên dưới thân MCU thành 2 vùng độc lập không nối cầu để cách ly tuyệt đối nhiễu chuyển mạch.',
      'Gỡ bỏ tụ lọc 100 nF ở chân VREF và tăng tốc độ lấy mẫu ADC lên mức tối đa để giảm thời gian phơi nhiễu mỗi chu kỳ đo.'
    ],
    answer: 1,
    explanation: 'Trở kháng nguồn 100 kΩ quá cao khiến chân ADC trở thành "ăng-ten" bắt nhiễu EMI và không đủ dòng nạp cho tụ Sample-and-Hold nội của MCU. Đồng thời dòng hồi PWM lớn chạy chung đoạn dây GND với cảm biến tạo sụt áp Ground Bounce (ΔV = I × R_trace + L·dI/dt). Giảm trở kháng cầu về ~10 kΩ, đặt tụ lọc RC sát chân ADC và tách luồng dòng hồi công suất khỏi vùng Analog sẽ làm số đo đứng yên như đá.'
  }
];
