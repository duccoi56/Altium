// Multi-Level PCB Lab Definitions (5 Progressive Levels + Sandbox) + 5 Interactive PCB Review Bug Hunts

export const LAB_MISSIONS = [
  { id: 'm-rotate', text: 'Chọn một linh kiện và xoay 90° bằng phím Space (hoặc nút Xoay)' },
  { id: 'm-single', text: 'Bật chế độ xem 1 lớp Single Layer Mode (Shift+S)' },
  { id: 'm-route', text: 'Đi dây (Ctrl+W) nối hoàn chỉnh ít nhất 2 Net (Ratsnest biến mất)' },
  { id: 'm-3d', text: 'Chuyển sang chế độ xem 3D & thử lật bo (V+B) để kiểm tra' },
  { id: 'm-drc', text: 'Hoàn thành 1 màn Lab đạt 0 lỗi DRC & Điểm kỹ thuật ≥ 85/100' }
];

export const LAB_LEVELS = [
  {
    id: 'lvl-1',
    num: 'BÀI 1',
    track: 'Track 2 • Cơ bản',
    title: 'Mạch Nguồn LDO & LED (2 Lớp)',
    desc: 'Làm quen kéo thả linh kiện, xoay (Space), đi dây 2 lớp bằng Via (*) và đạt 0 lỗi DRC. Mẹo: Chọn dây rộng ≥ 20 mil cho +5V/+3V3.',
    is4Layer: false,
    defaultGndPour: false,
    planeSplitSlot: null,
    createComponents: () => [
      {
        id: 'J1', name: 'USB-5V', type: 'CONN', x: 120, y: 210, w: 48, h: 80, rot: 0, layer: 'top',
        pads: [
          { id: 'J1-1', num: '1', dx: 16, dy: -20, net: '+5V' },
          { id: 'J1-2', num: '2', dx: 16, dy: 20, net: 'GND' }
        ]
      },
      {
        id: 'U1', name: 'AMS1117', type: 'IC', x: 280, y: 150, w: 76, h: 64, rot: 0, layer: 'top',
        pads: [
          { id: 'U1-1', num: 'GND', dx: -30, dy: 16, net: 'GND' },
          { id: 'U1-2', num: 'OUT', dx: 0, dy: 16, net: '+3V3' },
          { id: 'U1-3', num: 'IN', dx: 30, dy: 16, net: '+5V' }
        ]
      },
      {
        id: 'R1', name: '330Ω', type: 'RES', x: 420, y: 150, w: 60, h: 28, rot: 0, layer: 'top',
        pads: [
          { id: 'R1-1', num: '1', dx: -22, dy: 0, net: '+3V3' },
          { id: 'R1-2', num: '2', dx: 22, dy: 0, net: 'LED_A' }
        ]
      },
      {
        id: 'LED1', name: 'PWR LED', type: 'LED', x: 500, y: 270, w: 46, h: 46, rot: 0, layer: 'top',
        pads: [
          { id: 'LED1-1', num: 'A', dx: -16, dy: 0, net: 'LED_A' },
          { id: 'LED1-2', num: 'K', dx: 16, dy: 0, net: 'GND' }
        ]
      },
      {
        id: 'C1', name: '100nF', type: 'CAP', x: 280, y: 290, w: 56, h: 32, rot: 0, layer: 'top',
        pads: [
          { id: 'C1-1', num: '+', dx: -20, dy: 0, net: '+3V3' },
          { id: 'C1-2', num: '-', dx: 20, dy: 0, net: 'GND' }
        ]
      }
    ]
  },
  {
    id: 'lvl-2',
    num: 'BÀI 2',
    track: 'Track 2–3 • Trung cấp',
    title: 'MCU, Thạch anh & Tụ Decoupling (Polygon GND)',
    desc: 'Thử thách Placement thực tế: kéo tụ lọc C1 (100nF) lại SÁT chân VDD của MCU (≤ 9 mm), đặt Thạch anh Y1 thật gần OSC_IN/OUT (tổng dây ≤ 28 mm) và bật Phủ đồng GND (T+G+A)!',
    is4Layer: false,
    defaultGndPour: false,
    planeSplitSlot: null,
    createComponents: () => [
      {
        id: 'U1', name: 'STM32', type: 'IC', x: 300, y: 200, w: 92, h: 92, rot: 0, layer: 'top',
        pads: [
          { id: 'U1-VDD', num: 'VDD', dx: -36, dy: -26, net: '+3V3' },
          { id: 'U1-GND', num: 'GND', dx: -36, dy: 26, net: 'GND' },
          { id: 'U1-OI', num: 'OI', dx: 36, dy: -20, net: 'OSC_IN' },
          { id: 'U1-OO', num: 'OO', dx: 36, dy: 20, net: 'OSC_OUT' }
        ]
      },
      {
        id: 'C1', name: '100nF DEC', type: 'CAP', x: 130, y: 110, w: 54, h: 30, rot: 0, layer: 'top',
        pads: [
          { id: 'C1-1', num: '1', dx: -18, dy: 0, net: '+3V3' },
          { id: 'C1-2', num: '2', dx: 18, dy: 0, net: 'GND' }
        ]
      },
      {
        id: 'Y1', name: '8MHz XTAL', type: 'XTAL', x: 510, y: 310, w: 58, h: 36, rot: 0, layer: 'top',
        pads: [
          { id: 'Y1-1', num: '1', dx: -20, dy: 0, net: 'OSC_IN' },
          { id: 'Y1-2', num: '2', dx: 20, dy: 0, net: 'OSC_OUT' }
        ]
      },
      {
        id: 'J1', name: 'PWR 3V3', type: 'CONN', x: 120, y: 290, w: 46, h: 68, rot: 0, layer: 'top',
        pads: [
          { id: 'J1-1', num: '3V3', dx: 14, dy: -16, net: '+3V3' },
          { id: 'J1-2', num: 'GND', dx: 14, dy: 16, net: 'GND' }
        ]
      }
    ]
  },
  {
    id: 'lvl-3',
    num: 'BÀI 3',
    track: 'Track 3 • Nguồn xung',
    title: 'Nguồn Buck 12V→5V & Tối ưu Hot Loop',
    desc: 'Kéo gom CIN, U1 (Buck IC) và L1 thật sát nhau để thu nhỏ diện tích vòng dòng nóng Hot Loop (≤ 650 mm²), đi dây công suất (+12V/SW/+5V) ≥ 25 mil và đi dây hồi tiếp FB tránh xa nút SW!',
    is4Layer: false,
    defaultGndPour: true,
    planeSplitSlot: null,
    createComponents: () => [
      {
        id: 'J1', name: '12V IN', type: 'CONN', x: 105, y: 200, w: 46, h: 72, rot: 0, layer: 'top',
        pads: [
          { id: 'J1-1', num: '12V', dx: 14, dy: -18, net: '+12V' },
          { id: 'J1-2', num: 'GND', dx: 14, dy: 18, net: 'GND' }
        ]
      },
      {
        id: 'CIN', name: '22µF IN', type: 'CAP', x: 150, y: 72, w: 56, h: 34, rot: 0, layer: 'top',
        pads: [
          { id: 'CIN-1', num: '+', dx: -18, dy: 0, net: '+12V' },
          { id: 'CIN-2', num: '-', dx: 18, dy: 0, net: 'GND' }
        ]
      },
      {
        id: 'U1', name: 'BUCK IC', type: 'IC', x: 300, y: 200, w: 78, h: 68, rot: 0, layer: 'top',
        pads: [
          { id: 'U1-VIN', num: 'VIN', dx: -28, dy: -18, net: '+12V' },
          { id: 'U1-GND', num: 'GND', dx: -28, dy: 18, net: 'GND' },
          { id: 'U1-SW',  num: 'SW',  dx: 28,  dy: -18, net: 'SW' },
          { id: 'U1-FB',  num: 'FB',  dx: 28,  dy: 18,  net: 'FB' }
        ]
      },
      {
        id: 'L1', name: '10µH 3A', type: 'IND', x: 510, y: 82, w: 66, h: 52, rot: 0, layer: 'top',
        pads: [
          { id: 'L1-1', num: '1', dx: -22, dy: 0, net: 'SW' },
          { id: 'L1-2', num: '2', dx: 22, dy: 0, net: '+5V' }
        ]
      },
      {
        id: 'COUT', name: '47µF OUT', type: 'CAP', x: 510, y: 260, w: 58, h: 34, rot: 0, layer: 'top',
        pads: [
          { id: 'COUT-1', num: '+', dx: -18, dy: 0, net: '+5V' },
          { id: 'COUT-2', num: '-', dx: 18, dy: 0, net: 'GND' }
        ]
      },
      {
        id: 'RFB', name: 'FB DIV', type: 'RES', x: 400, y: 315, w: 60, h: 28, rot: 0, layer: 'top',
        pads: [
          { id: 'RFB-1', num: 'FB', dx: -20, dy: 0, net: 'FB' },
          { id: 'RFB-2', num: '5V', dx: 20, dy: 0, net: '+5V' }
        ]
      }
    ]
  },
  {
    id: 'lvl-4',
    num: 'BÀI 4',
    track: 'Track 4 • High-Speed 4L',
    title: 'USB Diff Pair 90Ω & Mặt phẳng L2 GND (4 Lớp)',
    desc: 'Đi cặp dây vi sai USB_DP và USB_DM từ cổng USB qua Diode TVS D1 tới MCU: giữ lệch chiều dài ΔL ≤ 1.8 mm và TUYỆT ĐỐI tránh khe cắt màu cam trên mặt phẳng L2 GND!',
    is4Layer: true,
    defaultGndPour: true,
    planeSplitSlot: { x1: 320, y1: 145, x2: 320, y2: 340, label: 'KHE CẮT L2 GND (CẤM ĐI DÂY USB QUA!)' },
    createComponents: () => [
      {
        id: 'J1', name: 'USB-C', type: 'CONN', tht: false, x: 115, y: 210, w: 54, h: 88, rot: 0, layer: 'top',
        pads: [
          { id: 'J1-DP', num: 'D+', dx: 18, dy: -16, net: 'USB_DP' },
          { id: 'J1-DM', num: 'D-', dx: 18, dy: 16,  net: 'USB_DM' }
        ]
      },
      {
        id: 'D1', name: 'TVS ESD', type: 'TVS', x: 220, y: 210, w: 48, h: 60, rot: 0, layer: 'top',
        pads: [
          { id: 'D1-DP', num: 'D+', dx: 0, dy: -16, net: 'USB_DP' },
          { id: 'D1-DM', num: 'D-', dx: 0, dy: 16,  net: 'USB_DM' }
        ]
      },
      {
        id: 'U1', name: 'STM32 HS', type: 'IC', x: 485, y: 210, w: 90, h: 96, rot: 0, layer: 'top',
        pads: [
          { id: 'U1-DP', num: 'D+', dx: -34, dy: -16, net: 'USB_DP' },
          { id: 'U1-DM', num: 'D-', dx: -34, dy: 16,  net: 'USB_DM' }
        ]
      }
    ]
  },
  {
    id: 'lvl-5',
    num: 'BÀI 5',
    track: 'Track 4 • RF & Công nghiệp',
    title: 'RF Anten Keepout 2.4 GHz & Cổng RS-485 + TVS',
    desc: 'Đi dây đường RF_50 (50 Ω) ngắn nhất ra Anten (tránh vùng Keepout cấm đi dây/phủ đồng khác!) và đặt Diode TVS SM712 NGAY SÁT đầu nối RS-485 trước khi vào chip thu phát U2!',
    is4Layer: true,
    defaultGndPour: true,
    planeSplitSlot: { x1: 455, y1: 84, x2: 455, y2: 195, keepoutRect: { x: 455, y: 84, w: 120, h: 111 }, label: 'ANTENNA KEEPOUT (CẤM DÂY RS-485/ĐỒNG!)', subLabel: '(CẤM DÂY RS-485!)' },
    createComponents: () => [
      {
        id: 'J1', name: 'RS-485', type: 'CONN', x: 110, y: 270, w: 54, h: 80, rot: 0, layer: 'top',
        pads: [
          { id: 'J1-A', num: 'A+', dx: 18, dy: -14, net: 'RS485_A' },
          { id: 'J1-B', num: 'B-', dx: 18, dy: 14,  net: 'RS485_B' }
        ]
      },
      {
        id: 'D1', name: 'SM712 TVS', type: 'TVS', x: 265, y: 315, w: 48, h: 58, rot: 0, layer: 'top',
        pads: [
          { id: 'D1-A', num: 'A+', dx: 0, dy: -14, net: 'RS485_A' },
          { id: 'D1-B', num: 'B-', dx: 0, dy: 14,  net: 'RS485_B' },
          { id: 'D1-GND', num: 'GND', dx: 14, dy: 0, net: 'GND' }
        ]
      },
      {
        id: 'U2', name: 'MAX485', type: 'IC', x: 430, y: 270, w: 80, h: 76, rot: 0, layer: 'top',
        pads: [
          { id: 'U2-A', num: 'A+', dx: -30, dy: -14, net: 'RS485_A' },
          { id: 'U2-B', num: 'B-', dx: -30, dy: 14,  net: 'RS485_B' }
        ]
      },
      {
        id: 'U1', name: 'ESP32 RF', type: 'IC', x: 250, y: 125, w: 86, h: 74, rot: 0, layer: 'top',
        pads: [
          { id: 'U1-RF', num: 'RF', dx: 34, dy: 0, net: 'RF_50' }
        ]
      },
      {
        id: 'ANT1', name: 'ANT 2.4G', type: 'ANT', x: 525, y: 125, w: 56, h: 64, rot: 0, layer: 'top',
        pads: [
          { id: 'ANT-1', num: '50Ω', dx: -18, dy: 0, net: 'RF_50' }
        ]
      }
    ]
  },
  {
    id: 'lvl-sandbox',
    num: 'BÀI 6',
    track: 'Free Sandbox Pro',
    title: 'Màn 6 (Sandbox): Tự do Thiết kế, Thêm Linh kiện & Xuất Gerber/BOM',
    desc: 'Phòng Lab mở tự do: thêm điện trở/tụ/LED/Header, tự đi dây Top/Bottom, thả Via, kiểm tra Acid Trap/DRC và xuất trọn bộ file sản xuất JLCPCB (BOM, CPL, Gerber, Drill).',
    is4Layer: false,
    defaultGndPour: false,
    createComponents: () => [
      { id: 'J1', type: 'CONN', kind: 'conn', name: '5V_HDR', label: 'PWR_IN', val: '5V_HDR', x: 130, y: 210, w: 36, h: 48, rot: 0, layer: 'top',
        pads: [{ id: 'J1-1', dx: 0, dy: -12, net: '5V', label: '5V' }, { id: 'J1-2', dx: 0, dy: 12, net: 'GND', label: 'GND' }] },
      { id: 'R1', type: 'RES', kind: 'res', name: '330Ω', label: 'R1', val: '330R', x: 260, y: 170, w: 38, h: 20, rot: 0, layer: 'top',
        pads: [{ id: 'R1-1', dx: -14, dy: 0, net: '5V', label: '1' }, { id: 'R1-2', dx: 14, dy: 0, net: 'LED_A', label: '2' }] },
      { id: 'D1', type: 'LED', kind: 'led', name: 'LED_GRN', label: 'D1', val: 'LED_GRN', x: 390, y: 210, w: 36, h: 22, rot: 0, layer: 'top',
        pads: [{ id: 'D1-1', dx: -12, dy: 0, net: 'LED_A', label: 'A' }, { id: 'D1-2', dx: 12, dy: 0, net: 'GND', label: 'K' }] }
    ]
  }
];

export const PCB_BUG_HUNTS = [
  {
    id: 'pbug-1',
    title: 'Lỗi #1: Tụ lọc Decoupling "lạc trôi"',
    level: 'Track 2',
    prompt: 'Một bo mạch STM32 hay bị treo ngẫu nhiên khi bật PWM. Hãy quan sát layout và NHẤP VÀO vùng gây lỗi mất tác dụng lọc nhiễu nguồn!',
    hotspot: { x: 490, y: 300, r: 52 },
    cause: 'Tụ Decoupling 100nF (C2) bị đặt cách chân VDD/GND của STM32 tới gần 4 cm!',
    impact: 'Đoạn dây nguồn dài ~40 mm tạo điện cảm ký sinh ~35 nH, biến tụ 100nF thành vô dụng ở tần số xung nhịp hàng chục MHz → sụt áp đột ngột làm treo MCU.',
    fix: 'Kéo C2 đặt ngay sát cặp chân VDD/GND của STM32 (< 3–5 mm) với 2 lỗ Via nối thẳng xuống mặt phẳng GND.',
    renderHint: 'decoupling'
  },
  {
    id: 'pbug-2',
    title: 'Lỗi #2: Cắt khe GND dưới cặp dây USB tốc độ cao',
    level: 'Track 4',
    prompt: 'Bo mạch 4 lớp bị lỗi rớt kết nối USB và trượt bài kiểm định nhiễu phát xạ EMI. Hãy NHẤP VÀO vị trí vi phạm đường hồi tiếp (Return Path)!',
    hotspot: { x: 320, y: 210, r: 50 },
    cause: 'Cặp dây vi sai USB D+/D− đi băng ngang qua khe cắt (Split Plane) trên mặt phẳng L2 GND!',
    impact: 'Dòng hồi tiếp cao tần bị chặn và ép chạy vòng quanh khe cắt, tạo vòng ăng-ten khổng lồ phát xạ EMI và làm gián đoạn trở kháng 90Ω.',
    fix: 'Nối liền mặt phẳng L2 GND (không cắt khe) hoặc đi cặp dây USB hoàn toàn trong vùng GND liền mạch.',
    renderHint: 'splitplane'
  },
  {
    id: 'pbug-3',
    title: 'Lỗi #3: Dây nguồn 2.5A đi bản quá mảnh (6 mil)',
    level: 'Track 2',
    prompt: 'Mạch nguồn cấp dòng 2.5A cho động cơ bị sụt áp nặng và cháy đen lớp sơn xanh trên PCB. Hãy NHẤP VÀO đoạn mạch đang quá tải dòng!',
    hotspot: { x: 300, y: 155, r: 52 },
    cause: 'Đường nguồn công suất +12V tải 2.5A lại dùng bề rộng mặc định 6 mil (0.15 mm)!',
    impact: 'Theo IPC-2221 (1 oz đồng, ΔT = 20°C), dòng 2.5A cần tối thiểu ~30–40 mil (0.8–1.0 mm). Dây 6 mil sẽ nóng trên 120°C, bong đồng và đứt mạch như cầu chì.',
    fix: 'Dùng Bộ tính IPC-2221 tăng bề rộng dây nguồn lên ≥ 40 mil hoặc phủ vùng đồng Polygon Pour cho nhánh nguồn công suất.',
    renderHint: 'thintrace'
  },
  {
    id: 'pbug-4',
    title: 'Lỗi #4: Thạch anh 8MHz bị dây Switching chạy ngang qua',
    level: 'Track 3',
    prompt: 'Vi điều khiển không thể khởi động được bộ dao động thạch anh ngoài (HSE Timeout). Hãy NHẤP VÀO khu vực bị can nhiễu nghiêm trọng!',
    hotspot: { x: 465, y: 185, r: 54 },
    cause: 'Thạch anh Y1 đặt quá xa MCU và bị dây chuyển mạch SW (500 kHz, 12V) của mạch Buck chạy cắt ngang ngay sát bên dưới!',
    impact: 'Mạch thạch anh có trở kháng rất cao, cực nhạy với ghép điện dung/từ trường từ dây SW → dập tắt dao động hoặc gây lệch tần số USB/UART.',
    fix: 'Đặt Y1 + C1/C2 ngay sát chân OSC_IN/OUT (< 8 mm), giữ vùng cấm đi dây khác bên dưới thạch anh và bao quanh bằng vùng GND sạch.',
    renderHint: 'xtalnoise'
  },
  {
    id: 'pbug-5',
    title: 'Lỗi #5: IC nguồn công suất thiếu Thermal Via tản nhiệt',
    level: 'Track 3',
    prompt: 'IC ổn áp/nguồn QFN vừa chạy tải 1 phút đã tự ngắt bảo vệ quá nhiệt (Thermal Shutdown). Hãy NHẤP VÀO lỗi thiết kế tản nhiệt dưới bụng IC!',
    hotspot: { x: 310, y: 215, r: 52 },
    cause: 'Exposed Pad dưới bụng IC chỉ có 1 mảng đồng nhỏ mặt Top, không có mảng Thermal Via dẫn nhiệt xuống mặt phẳng GND mặt Bottom!',
    impact: 'FR-4 dẫn nhiệt cực kém (~0.3 W/m·K so với đồng 390 W/m·K). Thiếu mảng Thermal Via khiến θ_JA tăng vọt gấp đôi, đẩy nhiệt độ bán dẫn vượt 125°C.',
    fix: 'Đặt mảng 3×3 hoặc 4×4 Thermal Via (lỗ 0.3 mm, bước 1.0 mm) nối thẳng Exposed Pad xuống mặt phẳng đồng GND lớp trong và mặt Bottom.',
    renderHint: 'thermalvia'
  }
];
