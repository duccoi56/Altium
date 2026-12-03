// 4-Track Zero-to-Mastery Electronics & PCB Engineering Roadmap (18 Stages + Onboarding + 4 Capstones)

export const TRACKS = [
  {
    id: 'track-1',
    num: 'CẤP 1',
    name: 'Nền tảng Điện tử',
    range: 'Zero → Level 1',
    color: 'emerald',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    desc: 'Dành cho người bắt đầu từ con số 0: nắm chắc dòng điện, Ohm/Kirchhoff, an toàn & đo DMM, linh kiện R–C–L–Diode–BJT–MOSFET, đọc sơ đồ & Datasheet.'
  },
  {
    id: 'track-2',
    num: 'CẤP 2',
    name: 'Thiết kế & Altium 2 Lớp',
    range: 'Level 1 → Level 2',
    color: 'amber',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    desc: 'Quy trình Altium chuẩn công nghiệp: tạo Symbol/Footprint IPC-7351, vẽ Schematic sạch, đồng bộ ECO, Placement, Routing 2 lớp, DRC & xuất Gerber.'
  },
  {
    id: 'track-3',
    num: 'CẤP 3',
    name: 'Nguồn xung, Analog & Bring-up',
    range: 'Level 2 → Level 3',
    color: 'sky',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
    desc: 'Bước nhảy lên Kỹ sư Phần cứng thực thụ: thiết kế Op-Amp/ADC, nguồn Buck/Boost & Hot Loop, quản lý nhiệt θ_JA, bảo vệ ESD và đo kiểm bằng Oscilloscope.'
  },
  {
    id: 'track-4',
    num: 'CẤP 4',
    name: 'PCB 4–6 Lớp, SI/PI & DFM',
    range: 'Level 3 → Mastery',
    color: 'purple',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
    desc: 'Chinh phục bo mạch tốc độ cao: Stackup 4–6 lớp, Return Current, trở kháng 50Ω/90Ω, cặp vi sai USB, PDN/EMC và hồ sơ sản xuất hàng loạt PCBA.'
  }
];

export const ONBOARDING_QUESTIONS = [
  {
    id: 'ob-1',
    q: 'Bạn đã nắm vững định luật Ohm (V = I·R), cầu phân áp và cách dùng Đồng hồ vạn năng (DMM) đo thông mạch chưa?',
    options: [
      { label: 'Chưa, mình bắt đầu từ con số 0', score: 0 },
      { label: 'Biết sơ qua lý thuyết nhưng chưa tự tin đọc mạch', score: 1 },
      { label: 'Nắm rất chắc và đã từng lắp/đo mạch thực tế', score: 2 }
    ]
  },
  {
    id: 'ob-2',
    q: 'Khi nhìn một sơ đồ có STM32, tụ 100nF, điện trở Pull-up I2C và MOSFET đóng cắt quạt 12V, bạn có giải thích được vai trò từng linh kiện không?',
    options: [
      { label: 'Chưa, thấy ký hiệu rất rối', score: 0 },
      { label: 'Đọc được phần lớn linh kiện cơ bản', score: 1 },
      { label: 'Đọc thành thạo và tự tra được Datasheet để chọn mã linh kiện', score: 2 }
    ]
  },
  {
    id: 'ob-3',
    q: 'Bạn đã từng tự vẽ sơ đồ, đi dây PCB 2 lớp trên Altium/KiCad và xuất Gerber đặt xưởng chưa?',
    options: [
      { label: 'Chưa từng làm bo mạch nào', score: 0 },
      { label: 'Đã từng làm 1–2 bo 2 lớp đơn giản', score: 1 },
      { label: 'Đã làm nhiều bo 2 lớp, nay muốn lên nguồn xung, Analog & 4 lớp', score: 2 }
    ]
  },
  {
    id: 'ob-4',
    q: 'Bạn đã quen thuộc với khái niệm Hot Loop nguồn Buck, Return Current trên mặt phẳng GND và trở kháng vi sai 90Ω chưa?',
    options: [
      { label: 'Chưa nghe hoặc chưa rõ bản chất', score: 0 },
      { label: 'Biết khái niệm nhưng chưa từng áp dụng bài bản', score: 1 },
      { label: 'Đã làm qua, muốn ôn sâu SI/PI, EMC và DFM/PCBA', score: 2 }
    ]
  }
];

export const CURRICULUM_STAGES = [
  // ==================== TRACK 1: NỀN TẢNG ĐIỆN TỬ ====================
  {
    id: 'stage-1', trackId: 'track-1', num: '01',
    title: 'Điện áp, Dòng điện, Công suất & An toàn đo đạc',
    subtitle: 'Ohm • KVL/KCL • An toàn • DMM',
    duration: '25 phút',
    summary: 'Nền móng vật lý của mọi mạch điện: hiểu bản chất vòng kín VCC→Tải→GND, tính toán bằng Ohm & Kirchhoff và biết cách cầm đồng hồ vạn năng (DMM) đo mạch an toàn không làm nổ cầu chì.',
    steps: [
      { id: 's1-1', text: 'Nắm vững mô hình mạch kín: điện áp là hiệu điện thế (V), dòng điện chảy từ điểm áp cao về GND (0V) và chỉ chảy khi vòng mạch khép kín.', keys: [] },
      { id: 's1-2', text: 'Áp dụng Định luật Ohm (V = I·R), công suất tỏa nhiệt (P = V·I = I²·R) và KVL/KCL để tính dòng qua LED và cầu phân áp.', keys: [] },
      { id: 's1-3', text: 'Thực hành quy tắc đo DMM an toàn: đo áp mắc song song, đo dòng mắc nối tiếp, đo thông mạch/điện trở CHỈ KHI ĐÃ NGẮT NGUỒN.', keys: [] }
    ],
    tip: 'Quy tắc sống còn khi dùng DMM: Không bao giờ để que đo ở thang đo dòng (A/mA) rồi chọc thẳng vào hai cực nguồn pin/adapter — sẽ gây ngắn mạch trực tiếp làm đứt cầu chì DMM!',
    actionLink: { label: 'Học Nền tảng & Máy tính Phân áp', view: 'schematic', sub: 'theory:basics' },
    check: {
      q: 'Trước khi đo điện trở (Ω) hoặc đo thông mạch (Continuity) giữa VCC và GND trên một bo mạch mới hàn, thao tác bắt buộc là gì?',
      options: ['Cấp nguồn 5V vào mạch để đo chính xác hơn', 'Ngắt hoàn toàn nguồn điện và xả hết tụ điện lớn trên bo', 'Chuyển que đỏ sang lỗ 10A', 'Nối tắt chân Reset xuống GND'],
      answer: 1,
      explain: 'Thang đo Ω / thông mạch tự phát một nguồn dòng nhỏ từ pin DMM. Nếu mạch đang có điện sẽ làm sai kết quả hoặc hỏng đồng hồ.'
    }
  },
  {
    id: 'stage-2', trackId: 'track-1', num: '02',
    title: 'Linh kiện Thụ động R – C – L & Đặc tính thực tế',
    subtitle: 'Gói SMD • DC Bias • ESR • Lọc RC',
    duration: '30 phút',
    summary: 'Không chỉ biết ký hiệu R, C, L trên giấy: kỹ sư giỏi biết chọn đúng công suất gói SMD (0603/0805), hiểu hiệu ứng suy giảm dung lượng DC Bias của tụ gốm và vai trò của tụ Bulk vs Decoupling.',
    steps: [
      { id: 's2-1', text: 'Chọn điện trở đúng chuẩn E24 và công suất định mức (0402 = 1/16W, 0603 = 1/10W, 0805 = 1/8W — luôn chừa biên an toàn ≥ 2 lần).', keys: [] },
      { id: 's2-2', text: 'Phân biệt tụ Bulk (10–100µF lọc gợn tần thấp) với tụ Decoupling (100nF gốm X7R dập nhiễu xung cao tần sát chân IC).', keys: [] },
      { id: 's2-3', text: 'Hiểu đặc tính cuộn cảm L (tích từ trường, cản AC) và hạt từ Ferrite Bead (FB) dùng lọc nhiễu cao tần cho nguồn Analog/USB.', keys: [] }
    ],
    tip: 'Cảnh báo tụ gốm MLCC: Một tụ 10µF/6.3V vỏ 0402 loại Y5V khi đặt áp 5V có thể mất tới 70–80% dung lượng thật do hiệu ứng DC Bias! Luôn chọn điện môi X5R/X7R và điện áp định mức V_rated ≥ 2× V_mạch.',
    actionLink: { label: 'Thử Bộ tính LED E24 & Mạch lọc RC', view: 'schematic', sub: 'theory:math' },
    check: {
      q: 'Tại sao kỹ sư thường chọn tụ gốm 10µF định mức 16V hoặc 25V (điện môi X5R/X7R) cho đường nguồn chỉ có 5V?',
      options: ['Vì tụ 6.3V không bán trên thị trường', 'Để giảm suy giảm dung lượng do hiệu ứng DC Bias và đảm bảo độ bền biên an toàn điện áp', 'Để tăng điện trở nối tiếp ESR', 'Để tụ dẫn dòng DC tốt hơn'],
      answer: 1,
      explain: 'Tụ gốm Class II (X5R/X7R) bị giảm điện dung mạnh khi điện áp DC tiến gần V_rated. Chọn V_rated ≥ 2× V_mạch giúp giữ dung lượng thực gần đúng thiết kế.'
    }
  },
  {
    id: 'stage-3', trackId: 'track-1', num: '03',
    title: 'Linh kiện Bán dẫn: Diode, BJT & MOSFET Logic-Level',
    subtitle: 'Schottky • Flyback • BJT • N-MOSFET',
    duration: '35 phút',
    summary: 'Làm chủ các phần tử đóng cắt và bảo vệ mạch: Diode chỉnh lưu/Schottky/TVS, sự khác biệt giữa BJT (điều khiển dòng) và MOSFET (điều khiển áp), cùng mạch kích tải công suất chuẩn bằng MCU 3.3V.',
    steps: [
      { id: 's3-1', text: 'Phân biệt 4 loại Diode hay dùng nhất: Diode thường (V_f ≈ 0.7V), Schottky (V_f ≈ 0.25V, ít sụt áp), LED (cần R hạn dòng) và TVS (xả tĩnh điện ESD).', keys: [] },
      { id: 's3-2', text: 'Hiểu sự khác biệt: BJT (NPN/PNP) điều khiển bằng dòng cực Base (cần R_B); MOSFET điều khiển bằng áp V_GS (nhanh, tổn hao dẫn nhỏ P = I²·R_DS(on)).', keys: [] },
      { id: 's3-3', text: 'Nắm trọn bộ mạch MCU 3.3V kích tải cảm (Quạt/Relay 12V): N-MOS Logic-Level (V_GS(th) thấp) + R_gate (100Ω) + R_pulldown (10kΩ) + Diode Flyback.', keys: [] }
    ],
    tip: 'Lỗi kinh điển của người mới: Chọn MOSFET công nghiệp như IRF540N (cần V_GS = 10V mới mở bão hòa) rồi kích bằng chân STM32 3.3V → MOSFET mở nửa vời, nội trở cao và nóng rực cháy chip!',
    actionLink: { label: 'Mô phỏng Mạch MCU + MOSFET Quạt 12V', view: 'schematic', sub: 'theory:basics' },
    check: {
      q: 'Khi dùng GPIO 3.3V của STM32 điều khiển N-MOSFET đóng cắt cuộn dây Relay 12V, linh kiện nào bảo vệ MOSFET khỏi xung áp ngược hàng trăm Volt khi ngắt Relay?',
      options: ['Tụ 100nF mắc nối tiếp cuộn dây', 'Diode Flyback mắc song song ngược chiều với cuộn dây Relay', 'Điện trở 10kΩ mắc nối tiếp nguồn 12V', 'Cầu chì nhiệt PTC'],
      answer: 1,
      explain: 'Khi ngắt dòng qua cuộn cảm L, suất điện động cảm ứng V = L·(dI/dt) vọt lên rất cao. Diode Flyback tạo đường xả dòng khép kín an toàn bảo vệ cực Drain MOSFET.'
    }
  },
  {
    id: 'stage-4', trackId: 'track-1', num: '04',
    title: 'Đọc Sơ đồ Nguyên lý & Kỹ năng đọc Datasheet thực chiến',
    subtitle: '4 Khối chức năng • Cây nguồn • Datasheet',
    duration: '35 phút',
    summary: 'Phá tan nỗi sợ sơ đồ hàng trăm linh kiện bằng phương pháp chia 4 khối chức năng, lần theo cây nguồn, và học cách trích xuất đúng 5 bảng quan trọng nhất trong một Datasheet dài 100 trang.',
    steps: [
      { id: 's4-1', text: 'Đọc mọi sơ đồ theo 5 bước chuẩn: Title Block → Cây nguồn (Power Tree) → IC trung tâm (Nguồn/Clock/Reset/Boot) → Bus giao tiếp → Khối bảo vệ.', keys: ['Alt+Click'] },
      { id: 's4-2', text: 'Phân biệt chính xác Junction (có chấm tròn = nối điện) vs Crossover (không chấm = bắt chéo) và quy tắc tách Net qua linh kiện nối tiếp (F1, R1).', keys: [] },
      { id: 's4-3', text: 'Thực hành soi Datasheet thật: Absolute Maximum Ratings, Recommended Operating Conditions, Pinout, Thermal Resistance (θ_JA) và Typical Application Circuit.', keys: [] }
    ],
    tip: 'Không bao giờ thiết kế mạch chạm sát bảng "Absolute Maximum Ratings" — đó là giới hạn phá hủy linh kiện! Luôn thiết kế nằm gọn trong bảng "Recommended Operating Conditions".',
    actionLink: { label: 'Mở Studio Đọc Nguyên lý & Datasheet Lab', view: 'schematic', sub: 'sheet:ldo_mcu' },
    check: {
      q: 'Trong Datasheet của một IC, bảng thông số nào quy định giới hạn tuyệt đối mà vượt quá là chip có thể hỏng vĩnh viễn (KHÔNG dùng làm điều kiện chạy thường xuyên)?',
      options: ['Typical Application Circuit', 'Absolute Maximum Ratings', 'Ordering Information', 'Package Mechanical Data'],
      answer: 1,
      explain: 'Absolute Maximum Ratings là ngưỡng chịu đựng stress tối đa; chạy liên tục gần ngưỡng này sẽ giảm tuổi thọ hoặc phá hủy IC.'
    }
  },

  // ==================== TRACK 2: THIẾT KẾ MẠCH & ALTIUM 2 LỚP ====================
  {
    id: 'stage-5', trackId: 'track-2', num: '05',
    title: 'Khởi tạo Project Altium & Tạo Thư viện chuẩn IPC-7351',
    subtitle: '.PrjPcb • .SchLib • .PcbLib • 3D STEP',
    duration: '30 phút',
    summary: 'Mọi dự án Altium chuẩn bắt đầu từ .PrjPcb đồng bộ cùng bộ thư viện tự kiểm chứng (Symbol + Footprint + 3D STEP) tuân thủ đúng kích thước chân hàn Datasheet để không bị lệch chân khi bo về.',
    steps: [
      { id: 's5-1', text: 'Tạo PCB Project (.PrjPcb) và gắn đầy đủ .SchDoc, .PcbDoc vào cùng thư mục dự án (không vẽ file .SchDoc rời bên ngoài Project).', keys: ['Ctrl+S'] },
      { id: 's5-2', text: 'Kiểm tra ánh xạ 1–1 giữa Pin Designator trên Symbol với Pad Designator trên Footprint (lỗi hay gặp nhất: đảo chân 1-2-3 của MOSFET/Diode/LED!).', keys: ['F11'] },
      { id: 's5-3', text: 'Thiết lập Footprint chuẩn IPC-7351: đủ Courtyard (lớp giữ khoảng trống), dấu chấm Pin 1 trên Silkscreen rõ ràng không đè lên Pad, và gắn 3D STEP model.', keys: [] }
    ],
    tip: 'Kinh nghiệm xương máu: Trước khi đặt xưởng, hãy in file PCB tỉ lệ 1:1 ra giấy A4 và đặt linh kiện thật (đặc biệt là Jack USB, IC QFN, Connector) lên kiểm tra vừa khít chân!',
    actionLink: { label: 'Soi Footprint & Pinout trong Datasheet Lab', view: 'schematic', sub: 'theory:datasheet' },
    check: {
      q: 'Tệp nào đóng vai trò liên kết Schematic, PCB và thư viện để Altium biên dịch Netlist và đồng bộ ECO?',
      options: ['.PcbDoc', '.PrjPcb', '.SchLib', '.Gerber'],
      answer: 1,
      explain: 'Tệp .PrjPcb (PCB Project) quản lý cấu trúc dự án, chạy biên dịch ERC/Netlist và đồng bộ ECO hai chiều giữa Schematic và PCB.'
    }
  },
  {
    id: 'stage-6', trackId: 'track-2', num: '06',
    title: 'Vẽ Sơ đồ Nguyên lý chuẩn & Kiểm tra ERC',
    subtitle: 'Place Wire (P+W) • Net Label • Annotate • ERC',
    duration: '35 phút',
    summary: 'Thiết kế Schematic sạch, rõ dòng chảy Trái → Phải, sử dụng đúng Wire/Power Port/Net Label, đặt tên Net có hệ thống và dọn sạch 100% lỗi ERC trước khi sang PCB.',
    steps: [
      { id: 's6-1', text: 'Dùng Place → Wire (P+W) để nối điện — tuyệt đối không dùng Place Line vì Line chỉ là nét đồ họa không tạo Netlist.', keys: ['P', 'W'] },
      { id: 's6-2', text: 'Tách biệt Net trước/sau linh kiện nối tiếp (VBUS_5V → F1 → +5V), đánh dấu No ERC (X đỏ) cho chân cố ý bỏ trống và đánh số tự động (T+A+A).', keys: ['T', 'A', 'A'] },
      { id: 's6-3', text: 'Chạy Validate PCB Project để bắt lỗi ERC: chân thả nổi (Floating Input), 2 ngõ ra chập nhau, hay Net chỉ có 1 chân do gõ sai chính tả tên Net.', keys: ['Alt+Click'] }
    ],
    tip: 'Một lỗi gõ sai 1 ký tự như "I2C_SDA" ở MCU và "I2C-SDA" ở cảm biến sẽ khiến 2 chân không nối nhau trên PCB! Hãy luôn dùng Alt+Click soi sáng toàn bộ Net để kiểm tra.',
    actionLink: { label: 'Thử thách Săn lỗi Schematic (Bug Hunt)', view: 'schematic', sub: 'mode:bughunt' },
    check: {
      q: 'Sai lầm phổ biến nhất khiến mạch nhìn trên hình như đã nối dây nhưng sang PCB lại mất hoàn toàn kết nối là gì?',
      options: ['Dùng Place Line thay vì Place Wire (P+W) hoặc gõ lệch chính tả Net Label', 'Dùng lưới grid 100 mil', 'Đặt Power Port +3V3 hướng lên trên', 'Chạy Annotate T+A+A'],
      answer: 0,
      explain: 'Place Line không mang thuộc tính điện, còn Net Label sai khác dù chỉ 1 ký tự (hoặc dấu cách thừa) sẽ tạo ra 2 Net hoàn toàn tách biệt.'
    }
  },
  {
    id: 'stage-7', trackId: 'track-2', num: '07',
    title: 'Đồng bộ ECO, Khung bo & Design Rules Nhà máy',
    subtitle: 'ECO (D+U) • Keep-Out • Design Rules (D+R)',
    duration: '30 phút',
    summary: 'Chuyển Netlist sang PCB không lỗi qua hộp thoại ECO, định hình kích thước cơ khí bo mạch và thiết lập bộ quy tắc nhà máy (Clearance, Width, Via) ngay trước khi đi dây.',
    steps: [
      { id: 's7-1', text: 'Từ Schematic chạy Design → Update PCB (D+U): luôn bấm Validate Changes kiểm tra dấu tích xanh toàn bộ trước khi bấm Execute Changes.', keys: ['D', 'U'] },
      { id: 's7-2', text: 'Định nghĩa Board Shape theo kích thước vỏ hộp, đặt gốc tọa độ Origin (E+O+S) ở góc dưới trái bo và chuyển đổi linh hoạt mm ↔ mil bằng phím Q.', keys: ['Q', 'E', 'O', 'S'] },
      { id: 's7-3', text: 'Mở Design → Rules (D+R) cài đặt theo năng lực xưởng (JLCPCB/PCBWay chuẩn: Min Clearance 6 mil, Signal 6–10 mil, Power 20–40 mil, Via 0.3/0.6 mm).', keys: ['D', 'R'] }
    ],
    tip: 'Cài đặt Net Class trong Schematic/PCB (vd: lớp "Power" cho +5V/+3V3/GND) rồi gán riêng quy tắc Width ≥ 25 mil cho lớp Power — Altium sẽ tự động đổi độ rộng dây khi bạn bấm vào pad nguồn!',
    actionLink: { label: 'Xem Bảng Design Rules & Máy tính IPC-2221', view: 'calculators', sub: 'tab:ipc' },
    check: {
      q: 'Trong hộp thoại ECO (Design → Update PCB), nếu bước Validate Changes báo dấu X đỏ "Footprint Not Found", nguyên nhân là gì?',
      options: ['Bo mạch chưa phủ đồng GND', 'Linh kiện trên Schematic chưa được gán tên Footprint khớp với thư viện .PcbLib đang mở', 'Chưa bật chế độ 3D', 'Độ rộng dây quá nhỏ'],
      answer: 1,
      explain: 'ECO cần tìm thấy đúng tên Footprint khai báo trong Properties linh kiện ở các thư viện đã nạp trong Project/Available Libraries.'
    }
  },
  {
    id: 'stage-8', trackId: 'track-2', num: '08',
    title: 'Sắp xếp Linh kiện chiến lược (Placement)',
    subtitle: 'Cross Select • Decoupling • Thạch anh • 3D',
    duration: '40 phút',
    summary: '"90% chất lượng PCB nằm ở Placement, chỉ 10% nằm ở Routing." Học cách gom nhóm theo khối chức năng, tối ưu đường dòng ngắn nhất và đặt tụ Decoupling + Thạch anh đúng vị trí vàng.',
    steps: [
      { id: 's8-1', text: 'Bật Cross Select Mode (Shift+Ctrl+X) để chọn từng khối trên Schematic và kéo gom nhóm linh kiện tương ứng trên PCB.', keys: ['Shift+Ctrl+X'] },
      { id: 's8-2', text: 'Khóa vị trí cơ khí trước (USB, Jack nguồn, nút nhấn, lỗ ốc ở viền bo), sau đó đặt tụ lọc 100nF sát từng cặp chân VDD/GND của IC (< 5 mm).', keys: ['Space', 'L'] },
      { id: 's8-3', text: 'Đặt thạch anh (Y1) và cặp tụ tải sát chân OSC_IN/OUT của MCU; bật 3D (Ctrl+Alt+3) và lật bo (V+B) kiểm tra va chạm cơ khí.', keys: ['Ctrl+Alt+3', 'V', 'B'] }
    ],
    tip: 'Trong lúc Placement, hãy quan sát các sợi Ratsnest: xoay linh kiện (Space) sao cho các đường Ratsnest song song nhau và ít bắt chéo nhất có thể — việc đi dây sau đó sẽ cực kỳ nhẹ nhàng.',
    actionLink: { label: 'Thực hành Lab PCB Bài 1 & Bài 2 (MCU/Decoupling)', view: 'lab', sub: 'level:lvl-2' },
    check: {
      q: 'Tại sao tụ lọc nhiễu cao tần 100nF (Decoupling Cap) phải được đặt càng sát chân VDD/GND của vi điều khiển càng tốt?',
      options: ['Để dễ đọc chữ in lụa hơn', 'Để giảm tối đa điện cảm ký sinh (parasitic inductance) của đoạn dây nguồn và cấp xung dòng tức thời cho IC', 'Vì DRC bắt buộc khoảng cách < 2 mm', 'Để tăng nhiệt độ cho IC'],
      answer: 1,
      explain: 'Mỗi mm dây đồng có khoảng ~0.8–1 nH điện cảm ký sinh. Đường dây dài chặn xung dòng cao tần khiến tụ 100nF mất tác dụng dập nhiễu.'
    }
  },
  {
    id: 'stage-9', trackId: 'track-2', num: '09',
    title: 'Routing 2 Lớp, Polygon Pour GND, DRC & Xuất Gerber',
    subtitle: 'Ctrl+W • Via (*) • T+G+A • T+D+R • Gerber',
    duration: '45 phút',
    summary: 'Hoàn thiện kỹ thuật đi dây góc 45°, chuyển lớp bằng Via, phủ đồng mặt phẳng GND liên tục ở mặt đáy, đạt chuẩn 0 lỗi DRC và đóng gói bộ hồ sơ sản xuất gửi xưởng.',
    steps: [
      { id: 's9-1', text: 'Đi dây ưu tiên theo thứ tự: (1) Thạch anh & tín hiệu nhạy → (2) Nguồn bản rộng → (3) Tín hiệu thường; dùng Shift+Space chọn góc 45° và * để thả Via.', keys: ['Ctrl+W', 'Shift+Space', '*'] },
      { id: 's9-2', text: 'Phủ Polygon Pour nối net GND trên lớp Bottom (giữ liền mạch tối đa, ít cắt ngang) và luôn chạy Repour All (T+G+A) sau mỗi lần chỉnh sửa dây.', keys: ['Shift+S', 'T', 'G', 'A'] },
      { id: 's9-3', text: 'Chạy DRC (T+D+R) đạt 0 lỗi, xuất Gerber RS-274X (2:5) + NC Drill + BOM + Pick & Place và soi lại bằng trình xem Gerber độc lập trước khi đặt mạch.', keys: ['T', 'D', 'R'] }
    ],
    tip: 'Với bo 2 lớp, hãy cố gắng giữ lớp Bottom là mặt phẳng GND gần như nguyên vẹn: chỉ chui dây tín hiệu xuống Bottom những đoạn cực ngắn (jumper) để dòng hồi tiếp GND không bị xé lẻ.',
    actionLink: { label: 'Hoàn thành Lab PCB Bài 1 & Đạt 0 Lỗi DRC', view: 'lab', sub: 'level:lvl-1' },
    check: {
      q: 'Bộ hai loại tệp tối thiểu bắt buộc phải có khi gửi đặt gia công bo mạch PCB trần (bare board) tại JLCPCB/PCBWay là gì?',
      options: ['File .SchDoc và ảnh chụp 3D', 'Gerber Files (các lớp đồng/mask/silk/outline) và NC Drill Files (lỗ khoan)', 'Chỉ cần file .PrjPcb', 'File BOM và file PDF'],
      answer: 1,
      explain: 'Xưởng gia công mạch trần cần Gerber Files để tạo film quang khắc từng lớp và NC Drill (Excellon) để điều khiển máy khoan CNC.'
    }
  },

  // ==================== TRACK 3: NGUỒN XUNG, ANALOG & BRING-UP ====================
  {
    id: 'stage-10', trackId: 'track-3', num: '10',
    title: 'Thiết kế Mạch Analog, Op-Amp & Đọc ADC chính xác',
    subtitle: 'Op-Amp • Buffer • Lọc Anti-Aliasing • R_th ADC',
    duration: '40 phút',
    summary: 'Bước vào thế giới tín hiệu tương tự: hiểu nguyên lý Virtual Short của Op-Amp, thiết kế mạch khuếch đại cảm biến/đo dòng Shunt, mạch lọc chống răng cưa và tránh sụt sai số khi đưa vào ADC.',
    steps: [
      { id: 's10-1', text: 'Nắm 4 cấu hình Op-Amp kinh điển: Voltage Follower (Buffer), Không đảo (Gain = 1 + R2/R1), Đảo (Gain = −R2/R1) và Comparator có trễ Hysteresis chống rung.', keys: [] },
      { id: 's10-2', text: 'Chọn Op-Amp Rail-to-Rail Input/Output (RRIO) khi chạy nguồn đơn 3.3V/5V (vd: MCP6002, LMV358) thay vì LM358 cũ bị mất ~1.5V ở sát đỉnh dương.', keys: [] },
      { id: 's10-3', text: 'Thiết kế tầng giao tiếp ADC chuẩn: trở kháng nguồn R_th ≤ 10kΩ, mắc tụ lọc RC sát chân ADC và diode Schottky kẹp áp bảo vệ không vượt VDD + 0.3V.', keys: [] }
    ],
    tip: 'Cạm bẫy LM358 chạy nguồn 3.3V: Ngõ ra tối đa của LM358 chỉ đạt khoảng VCC − 1.5V ≈ 1.8V! Nếu cần dải đo 0–3.3V cho ADC, bắt buộc chọn Op-Amp Rail-to-Rail.',
    actionLink: { label: 'Xem Sơ đồ Op-Amp+ADC & Dùng Bộ tính Op-Amp', view: 'schematic', sub: 'sheet:opamp_adc' },
    check: {
      q: 'Một mạch khuếch đại Op-Amp không đảo dùng R1 = 10 kΩ (nối GND) và R2 = 90 kΩ (hồi tiếp). Nếu điện áp vào V_in = 0.2V, điện áp ra V_out lý tưởng là bao nhiêu?',
      options: ['1.8 V', '2.0 V', '0.9 V', '−1.8 V'],
      answer: 1,
      explain: 'Mạch không đảo có độ lợi G = 1 + R2/R1 = 1 + 90/10 = 10 lần. Vậy V_out = 0.2V × 10 = 2.0V.'
    }
  },
  {
    id: 'stage-11', trackId: 'track-3', num: '11',
    title: 'Thiết kế Nguồn xung Buck/Boost & Tối ưu Hot Loop',
    subtitle: 'SMPS • Chọn L & I_sat • Hot Loop • Feedback',
    duration: '45 phút',
    summary: 'Khi dòng tải lớn hoặc chênh áp cao (12V→3.3V/5V), LDO sẽ quá nhiệt và lãng phí năng lượng. Học cách tính chọn cuộn cảm Buck, tụ ngõ ra ESR thấp và layout vòng dòng chuyển mạch nóng (Hot Loop).',
    steps: [
      { id: 's11-1', text: 'Tính thông số Buck: Duty D = V_out/V_in, chọn cuộn cảm L theo độ gợn dòng 25–35% và luôn chọn dòng bão hòa I_sat ≥ 1.3 × I_peak.', keys: [] },
      { id: 's11-2', text: 'Xác định và thu nhỏ tối đa "Hot Loop" (vòng dòng xung di/dt cực cao: C_in → MOSFET cao/thấp trong IC Buck → GND tụ C_in) bằng dây đồng dày ngắn gọn.', keys: [] },
      { id: 's11-3', text: 'Đi dây hồi tiếp Feedback (FB) đi vòng tránh xa nút chuyển mạch SW và bụng cuộn cảm L1; lấy điểm đo áp ngay sau tụ lọc ngõ ra C_out.', keys: [] }
    ],
    tip: 'Nút SW (giữa chân IC Buck và cuộn cảm L1) dao động vuông 0V↔12V ở 500kHz–2MHz — nó là một ăng-ten phát nhiễu cực mạnh! Hãy giữ diện tích đồng nút SW càng nhỏ gọn nhưng đủ tải dòng.',
    actionLink: { label: 'Thử thách Lab PCB Bài 3: Tối ưu Hot Loop Nguồn Buck', view: 'lab', sub: 'level:lvl-3' },
    check: {
      q: 'Trong mạch nguồn xung hạ áp (Buck Converter), tại sao vòng dòng đầu vào "Hot Loop" (C_in ↔ IC Buck) cần có diện tích nhỏ nhất có thể?',
      options: ['Để tiết kiệm thiếc hàn', 'Vì dòng điện trong vòng này đóng cắt vuông góc với tốc độ dI/dt cực cao, vòng lớn sẽ tạo điện cảm ký sinh gây vọt áp chết IC và phát xạ nhiễu EMI mạnh', 'Để giảm điện áp đầu ra V_out', 'Để cuộn cảm L1 nguội hơn'],
      answer: 1,
      explain: 'Từ trường bức xạ tỉ lệ trực tiếp với diện tích vòng lặp dòng cao tần (Loop Area) và tốc độ biến thiên dòng dI/dt.'
    }
  },
  {
    id: 'stage-12', trackId: 'track-3', num: '12',
    title: 'Quản lý Nhiệt (θ_JA), Derating & Mạch Bảo vệ Công nghiệp',
    subtitle: 'T_J = T_A + P·θ_JA • Thermal Via • TVS ESD',
    duration: '35 phút',
    summary: 'Thiết kế sản phẩm chạy bền nhiều năm không cháy nổ: biết tính nhiệt độ tiếp giáp bán dẫn T_J, thiết kế mảng Thermal Via tản nhiệt, và trang bị đầy đủ lớp giáp bảo vệ chống ngược cực & ESD.',
    steps: [
      { id: 's12-1', text: 'Tính nhiệt độ bán dẫn T_J = T_A + P_loss × θ_JA cho mọi LDO và MOSFET công suất; giữ T_J thực tế < 100°C (biên an toàn ≥ 25°C dưới T_J(max) 125°C).', keys: [] },
      { id: 's12-2', text: 'Tăng diện tích tản nhiệt bằng Polygon Pour nối mặt trên và mặt dưới qua mảng Thermal Via (lỗ 0.3 mm cách nhau 1.0–1.2 mm) dưới bụng IC nguồn.', keys: [] },
      { id: 's12-3', text: 'Bảo vệ mọi cổng ra bên ngoài: Cầu chì PTC (quá dòng), P-MOSFET hoặc Schottky chống cắm ngược nguồn, và Diode TVS đặt NGAY SÁT cổng USB/Connector (chặn ESD trước khi vào IC).', keys: [] }
    ],
    tip: 'Tính nhẩm nhanh: Một con AMS1117 vỏ SOT-223 (θ_JA ≈ 90°C/W) hạ 12V xuống 3.3V với dòng chỉ 0.2A đã đốt (12 − 3.3) × 0.2 = 1.74W → nóng thêm 156°C → CHÁY NGAY! Hạ áp sâu > 3V và dòng > 150mA hãy luôn dùng Buck.',
    actionLink: { label: 'Mở Máy tính Nhiệt LDO / MOSFET (θ_JA)', view: 'calculators', sub: 'tab:thermal' },
    check: {
      q: 'Một IC ổn áp LDO hạ từ 12V xuống 3.3V cấp dòng 0.15A, có điện trở nhiệt θ_JA = 80 °C/W ở môi trường T_A = 30°C. Nhiệt độ bán dẫn T_J xấp xỉ bao nhiêu?',
      options: ['45°C (rất mát)', '72°C (bình thường)', '134.4°C (QUÁ NHIỆT vượt ngưỡng 125°C!)', '30°C'],
      answer: 2,
      explain: 'P = (12 − 3.3) × 0.15 = 1.305 W. Độ tăng nhiệt ΔT = 1.305 × 80 = 104.4°C → T_J = 30 + 104.4 = 134.4°C (nguy cơ ngắt nhiệt/cháy IC).'
    }
  },
  {
    id: 'stage-13', trackId: 'track-3', num: '13',
    title: 'Quy trình Board Bring-up & Đọc sóng Oscilloscope',
    subtitle: 'Bring-up 6 bước • Current Limit • Oscilloscope',
    duration: '35 phút',
    summary: 'Bo mạch từ xưởng vừa về tay — kỹ sư chuyên nghiệp KHÔNG BAO GIỜ cắm thẳng nguồn 5V/12V! Học quy trình Bring-up 6 bước tránh khói trắng và cách đọc các dạng sóng lỗi kinh điển trên Oscilloscope.',
    steps: [
      { id: 's13-1', text: 'Bước 1–2 (Chưa cấp điện): Soi kính lúp/mắt thường tìm cầu thiếc & chiều cực Diode/Tụ/IC, rồi dùng DMM đo điện trở các đường nguồn (+12V, +5V, +3V3) xuống GND xem có bị chập (< 10Ω) không.', keys: [] },
      { id: 's13-2', text: 'Bước 3–4 (Cấp nguồn an toàn): Dùng nguồn đa năng đặt giới hạn dòng thấp (Current Limit 50–100mA), bật nguồn quan sát dòng tiêu thụ và đo kiểm lần lượt từng tầng áp.', keys: [] },
      { id: 's13-3', text: 'Bước 5–6 (Soi sóng Oscilloscope): Đặt thang AC Coupling đo Ripple nguồn (< 50mVpp), soi sườn xung I2C/SPI xem có bị bo tròn hay Ringing không, đo xung thạch anh trước khi nạp code.', keys: [] }
    ],
    tip: 'Mẹo đo Ripple nguồn bằng Oscilloscope: Tháo kẹp cá sấu dây mát dài (vốn tạo vòng thu nhiễu lớn) và dùng lò xo tiếp mát ngắn (Ground Spring) chọc thẳng vào tụ ngõ ra để đo được độ gợn sóng thực!',
    actionLink: { label: 'Mở Phòng Lab Sóng Oscilloscope & Checklist Bring-up', view: 'schematic', sub: 'theory:bringup' },
    check: {
      q: 'Khi soi bus I2C 400kHz bằng Oscilloscope, bạn thấy cạnh lên (rising edge) bị uốn cong chậm hình vây cá mập và không kịp lên mức 3.3V. Nguyên nhân phổ biến nhất là gì?',
      options: ['Điện trở kéo lên Pull-up quá lớn (vd 47kΩ–100kΩ) kết hợp điện dung dây bus tạo hằng số thời gian τ = R·C quá dài', 'Nguồn 3.3V quá cao', 'Dây GND quá to', 'Tần số thạch anh quá thấp'],
      answer: 0,
      explain: 'Vì I2C chỉ kéo lên bằng điện trở Pull-up, R càng lớn thì dòng nạp điện dung ký sinh của bus càng nhỏ → cạnh lên chậm. Giảm Pull-up xuống 2.2kΩ–4.7kΩ sẽ làm xung vuông sắc nét trở lại.'
    }
  },
  {
    id: 'stage-14', trackId: 'track-3', num: '14',
    title: 'Gỡ lỗi Phần cứng (Debug), Hàn SMD & Sửa mạch thực chiến',
    subtitle: 'Logic Analyzer • Cô lập lỗi • Hàn SMD • Bodge Wire',
    duration: '30 phút',
    summary: 'Học tư duy cô lập lỗi theo phương pháp chia đôi (Binary Search Debugging), giải mã giao thức bằng Logic Analyzer giá rẻ và kỹ thuật sửa bo mẫu (cắt mạch, câu dây đồng mảnh) để cứu dự án nhanh nhất.',
    steps: [
      { id: 's14-1', text: 'Cô lập lỗi hệ thống: Kiểm tra theo thứ tự Nguồn → Reset → Clock → Cổng nạp SWD/UART → Ngoại vi; khi chập nguồn, tháo dần cuộn cảm/trở 0Ω nối khối để tìm nhánh chập.', keys: [] },
      { id: 's14-2', text: 'Dùng Logic Analyzer (như Saleae/PulseView) bắt gói tin I2C (soi ACK/NACK, sai địa chỉ 7-bit), SPI (soi sai chế độ CPOL/CPHA) và UART (sai Baudrate hoặc ngược TX/RX).', keys: [] },
      { id: 's14-3', text: 'Kỹ thuật hàn tay & cứu mạch (Rev A): Dùng nhựa thông Flux tốt để kéo chân IC SOIC/LQFP không dính cầu thiếc; thiết kế sẵn trở 0Ω nối tiếp các bus quan trọng để dễ cắt mạch debug.', keys: [] }
    ],
    tip: 'Mẹo thiết kế cực hay cho bản mạch thử nghiệm (Rev 1): Hãy đặt sẵn Testpoint (TP) ở các đường nguồn, Reset, TX/RX, SDA/SCL và 1 chân móc GND — lúc debug bằng Oscilloscope bạn sẽ tiết kiệm hàng giờ đồng hồ!',
    actionLink: { label: 'Luyện Săn lỗi Schematic & PCB Review', view: 'lab', sub: 'mode:bughunt' },
    check: {
      q: 'Khi nạp code STM32 qua ST-Link báo lỗi "No Target Connected", thứ tự kiểm tra phần cứng nào hợp lý nhất?',
      options: ['Thay cáp USB máy tính 10 lần', 'Đo điện áp VDD/VDDA (3.3V) & chân VCAP → kiểm tra mức áp chân nRST (phải ở HIGH 3.3V) & BOOT0 (LOW) → kiểm tra thông mạch SWDIO/SWCLK/GND', 'Tháo bỏ thạch anh ngoài ngay lập tức', 'Đổi sang nguồn 5V cho STM32'],
      answer: 1,
      explain: 'MCU chỉ phản hồi cổng nạp SWD khi có đủ nguồn VDD/VCAP ổn định, chân nRST không bị kẹt ở 0V và dây SWDIO/SWCLK/GND nối đúng.'
    }
  },

  // ==================== TRACK 4: PCB 4-6 LỚP, SI/PI & EMC/DFM ====================
  {
    id: 'stage-15', trackId: 'track-4', num: '15',
    title: 'Stackup 4–6 Lớp, Return Current & Quy tắc Mặt phẳng Tham chiếu',
    subtitle: 'Sig-GND-PWR-Sig • Prepreg • Return Path',
    duration: '40 phút',
    summary: 'Hiểu sâu điện từ trường trên PCB nhiều lớp: dòng tín hiệu cao tần KHÔNG quay về qua đường ngắn nhất theo hình học mà chạy ngay bên dưới đường dây trên mặt phẳng tham chiếu (đường có điện cảm nhỏ nhất).',
    steps: [
      { id: 's15-1', text: 'Hiểu 2 cấu trúc Stackup 4 lớp chuẩn: Sig–GND–PWR–Sig (phổ thông) và Sig+PWR–GND–GND–Sig+PWR (tối ưu SI/EMI khi cả L1 và L4 đều đi tín hiệu tốc độ cao).', keys: ['D', 'K'] },
      { id: 's15-2', text: 'TUYỆT ĐỐI không đi dây tốc độ cao (USB, SPI, Clock, Ethernet) băng ngang khe cắt (Split Plane) trên mặt phẳng tham chiếu ngay sát nó.', keys: [] },
      { id: 's15-3', text: 'Khi một tín hiệu tốc độ cao chuyển lớp qua Via (vd L1→L4), đặt ngay 1–2 Via nối GND (Return Path Stitching Via) sát cạnh Via tín hiệu để dòng hồi tiếp nhảy tầng ngắn nhất.', keys: [] }
    ],
    tip: 'Chọn Prepreg 3313 (mỏng 0.10 mm) thay vì 7628 (0.21 mm) trên mạch 4 lớp giúp ghép chặt tín hiệu L1 với L2 GND, giảm nhiễu xuyên âm (Crosstalk) gấp ~4 lần và thu nhỏ bề rộng dây 50Ω dễ nối vào chân IC nhỏ!',
    actionLink: { label: 'Khám phá Stackup 7628 vs 3313 & Lab 4 Lớp', view: 'calculators', sub: 'tab:stackup' },
    check: {
      q: 'Ở tần số cao (> 1 MHz), dòng hồi tiếp (Return Current) của một đường tín hiệu trên lớp Top (L1) sẽ chạy theo đường nào trên mặt phẳng GND (L2)?',
      options: ['Tản đều khắp toàn bộ diện tích bo mạch', 'Tập trung chạy sát ngay phía dưới đường dây tín hiệu L1 để tối thiểu hóa điện cảm vòng lặp', 'Chạy men theo viền ngoài của bo mạch', 'Chỉ đi qua chân âm của jack nguồn'],
      answer: 1,
      explain: 'Ở tần số cao, trở kháng đường hồi tiếp bị chi phối bởi cảm kháng Z ≈ jωL, nên dòng điện chọn đường ngay dưới dây tín hiệu để diện tích vòng từ trường (và độ tự cảm) nhỏ nhất.'
    }
  },
  {
    id: 'stage-16', trackId: 'track-4', num: '16',
    title: 'Thiết kế High-Speed: Trở kháng 50Ω/90Ω, Diff Pair & Length Tuning',
    subtitle: 'Impedance • USB 90Ω • Length Tuning (T+R)',
    duration: '45 phút',
    summary: 'Làm chủ kỹ thuật truyền dẫn tốc độ cao: tính toán bề rộng dây kiểm soát trở kháng theo Stackup nhà máy, đi cặp vi sai (Differential Pair) chuẩn và cân bằng độ dài chống lệch pha (Skew).',
    steps: [
      { id: 's16-1', text: 'Tính đúng cặp (W, S) cho dây đơn cực 50Ω (RF/Wi-Fi/Clock) và cặp vi sai 90Ω (USB) / 100Ω (Ethernet/HDMI) dựa theo đúng chiều dày Prepreg và Er của xưởng.', keys: [] },
      { id: 's16-2', text: 'Đi cặp vi sai USB D+/D− song song đều khoảng cách, đặt Diode TVS ESD thẳng hàng trên đường đi (flow-through routing) không tạo nhánh cụt (Stub).', keys: ['Ctrl+W'] },
      { id: 's16-3', text: 'Dùng Interactive Length Tuning (T+R) uốn lượn (Meander) ngay sát vị trí phát sinh lệch chiều dài để giữ độ lệch ΔL trong ngưỡng quy chuẩn của giao thức.', keys: ['T', 'R'] }
    ],
    tip: 'Với tín hiệu tốc độ cao, tránh tạo nhánh rẽ chữ T dài (Stub) tới điểm test hay TVS, vì tín hiệu phản xạ ngược từ đầu cụt sẽ làm méo dạng mắt tín hiệu (Eye Diagram).',
    actionLink: { label: 'Thử thách Lab PCB Bài 4: USB Diff Pair & L2 Plane', view: 'lab', sub: 'level:lvl-4' },
    check: {
      q: 'Trở kháng vi sai (Differential Impedance) tiêu chuẩn của cặp dây dữ liệu USB 2.0 (D+ / D−) là bao nhiêu?',
      options: ['50 Ω', '75 Ω', '90 Ω', '120 Ω'],
      answer: 2,
      explain: 'Chuẩn USB quy định trở kháng vi sai 90Ω ± 10% (trong khi RF/Anten đơn cực thường là 50Ω, Ethernet/HDMI là 100Ω và RS-485/CAN là 120Ω).'
    }
  },
  {
    id: 'stage-17', trackId: 'track-4', num: '17',
    title: 'Power Integrity (PDN), Decoupling đa dải tần & Chống nhiễu EMC/EMI',
    subtitle: 'PDN • f_SRF • Via Stitching • EMC',
    duration: '35 phút',
    summary: 'Hiểu tại sao bo mạch hoạt động trên bàn làm việc nhưng lại treo khi gặp máy hàn/tĩnh điện hoặc trượt kiểm định bức xạ EMI. Xây dựng mạng cấp nguồn PDN sạch nhiễu và rào chắn EMC bài bản.',
    steps: [
      { id: 's17-1', text: 'Hiểu tần số tự cộng hưởng f_SRF của tụ: tụ 10µF lọc tần thấp, 100nF (0402/0603) lọc dải trung (vài chục MHz), 1nF–10nF lọc hài tần cao; không ghép bừa nhiều trị số gây anti-resonance.', keys: [] },
      { id: 's17-2', text: 'Phân vùng (Partitioning) sạch giữa khối Công suất/Buck, khối Digital tốc độ cao và khối Analog nhạy cảm thay vì cắt nát mặt phẳng GND (dùng 1 Solid GND chung thông minh).', keys: [] },
      { id: 's17-3', text: 'Rải Via Stitching (hàng rào Via nối GND) dọc viền bo cách nhau ≤ λ/20 (thực tế thường 3–5 mm) để triệt tiêu bức xạ cạnh bo mạch (Edge Radiation).', keys: [] }
    ],
    tip: 'Sai lầm phổ biến nhất về Analog/Digital GND: Cắt đôi hoàn toàn AGND và DGND rồi lỡ đi 1 dây SPI băng qua khe cắt → biến cả bo mạch thành ăng-ten phát nhiễu! Phân vùng linh kiện tốt trên 1 mặt phẳng GND liền mạch gần như luôn tốt hơn cắt khe.',
    actionLink: { label: 'Thử Bộ tính Trở kháng Microstrip 50Ω / 90Ω', view: 'calculators', sub: 'tab:impedance' },
    check: {
      q: 'Mục đích chính của hàng rào Via nối GND rải đều dọc theo chu vi mép bo mạch 4 lớp (Via Stitching / Ground Fence) là gì?',
      options: ['Làm đẹp bo mạch khi soi 3D', 'Giảm trở kháng kết nối giữa các lớp GND và triệt tiêu bức xạ điện từ thoát ra ở mép bo (Edge Radiation)', 'Tăng độ dày bo mạch lên 2.0 mm', 'Thay thế hoàn toàn tụ lọc nguồn'],
      answer: 1,
      explain: 'Hàng rào Via khâu các mặt phẳng GND lại với nhau như một lồng Faraday phẳng, chặn sóng điện từ rò rỉ ra cạnh FR-4.'
    }
  },
  {
    id: 'stage-18', trackId: 'track-4', num: '18',
    title: 'DFM / DFA / DFT & Hoàn thiện Hồ sơ Sản xuất Hàng loạt (MP)',
    subtitle: 'DFM • Fiducial • Thermal Relief • PCBA BOM',
    duration: '30 phút',
    summary: 'Sự khác biệt giữa mạch "hàn tay chơi" và sản phẩm thương mại sản xuất 10.000 bo: tối ưu năng suất hàn Reflow (DFA), dễ kiểm thử tự động (DFT), và chuẩn hóa hồ sơ BOM/CPL không lỗi xưởng.',
    steps: [
      { id: 's18-1', text: 'Áp dụng DFA cho lò Reflow: bật Thermal Relief cho pad nối vùng đồng lớn (tránh hiện tượng "bia mộ" Tombstoning ở tụ/trở 0402), đặt tối thiểu 3 dấu Fiducial Mark cho máy gắp SMD.', keys: [] },
      { id: 's18-2', text: 'Áp dụng DFT: bố trí Testpoint (pad trần 1.0 mm ở 1 mặt) cho mọi mức nguồn, SWD/UART và tín hiệu chính để làm bộ đồ gá kiểm tra nhanh (Bed-of-Nails Test Jig).', keys: [] },
      { id: 's18-3', text: 'Chuẩn hóa hồ sơ PCBA hoàn chỉnh: BOM có mã hãng (MPN) + mã kho (LCSC/DigiKey) + cột DNP rõ ràng, file CPL (Pick & Place) đã kiểm tra góc xoay 0° và file PDF Assembly Drawing.', keys: [] }
    ],
    tip: 'Hiện tượng "Tombstoning" (điện trở 0402 dựng đứng một đầu sau lò Reflow) xảy ra khi 1 đầu nối vào mặt phẳng đồng rộng (tản nhiệt nhanh, thiếc chảy muộn) còn đầu kia nối dây mảnh (thiếc chảy sớm kéo đứng linh kiện). Thermal Relief giải quyết triệt để lỗi này!',
    actionLink: { label: 'Làm Bài Thi Năng lực & Xem Radar 6 Trục', view: 'quiz', sub: 'mode:radar' },
    check: {
      q: 'Tại sao khi nối một chân tụ dán 0402/0603 vào mặt phẳng đồng lớn (Polygon Pour), kỹ sư cần bật chế độ kết nối Thermal Relief (chữ thập 4 cầu đồng mỏng)?',
      options: ['Để tăng điện trở mạch lên nhiều lần', 'Để tránh mặt phẳng đồng hút nhiệt quá nhanh gây khó hàn tay hoặc hiện tượng dựng đứng linh kiện (Tombstoning) trong lò Reflow', 'Để giảm số lượng lỗ Via', 'Để làm mờ lớp Silkscreen'],
      answer: 1,
      explain: 'Thermal Relief cân bằng tốc độ nóng chảy của thiếc ở 2 đầu pad, vừa giữ liên kết điện tốt vừa đảm bảo mối hàn ngấu đẹp.'
    }
  }
];

export const CAPSTONE_PROJECTS = [
  {
    id: 'cap-1',
    trackId: 'track-1',
    badge: 'CAPSTONE 1 • TRACK 1',
    title: 'Mạch Nguồn LED, Đo áp Pin ADC & MOSFET Quạt 12V',
    spec: 'Thiết kế & tính tay đầy đủ giá trị linh kiện (chuẩn E24), công suất tỏa nhiệt và kiểm chứng bằng DMM/mô phỏng cho mạch đọc điện áp pin 12V vào ADC 3.3V + điều khiển quạt 12V/0.5A bằng GPIO 3.3V.',
    checklist: [
      { id: 'c1-1', text: 'Tính cầu phân áp 12V → ≤ 3.0V có trở kháng nguồn R_th ≤ 10 kΩ (đạt chuẩn STM32 ADC).' },
      { id: 'c1-2', text: 'Chọn điện trở hạn dòng LED chuẩn E24 và kiểm tra công suất P_R < 50% định mức gói 0603.' },
      { id: 'c1-3', text: 'Chọn N-MOSFET Logic-Level (V_GS(th) ≤ 2.0V), thêm R_gate 100Ω, R_pulldown 10kΩ và Diode Flyback 1N5819.' },
      { id: 'c1-4', text: 'Hoàn thành 100% các chặng Track 1 và tự tin giải thích dòng chảy mạch không cần nhìn ghi chú.' }
    ]
  },
  {
    id: 'cap-2',
    trackId: 'track-2',
    badge: 'CAPSTONE 2 • TRACK 2',
    title: 'Bo Phát triển 2 Lớp USB-C → LDO 3.3V → STM32/ESP32',
    spec: 'Tự tạo dự án Altium hoàn chỉnh cho bo vi điều khiển 2 lớp kích thước 50×35 mm: cấp nguồn USB-C (2 trở CC 5.1kΩ), cầu chì PTC, ổn áp 3.3V, LED nguồn, nút Reset RC, cổng nạp SWD và header I2C.',
    checklist: [
      { id: 'c2-1', text: 'Tự kiểm tra 100% Footprint theo Datasheet (đặc biệt chân USB-C, LDO SOT-223 và dấu Pin 1).' },
      { id: 'c2-2', text: 'Chạy ERC 0 lỗi trên Schematic; tách đúng Net VBUS_5V / +5V / +3V3; đặt đủ tụ Decoupling 100nF sát VDD.' },
      { id: 'c2-3', text: 'Hoàn thiện Routing 2 lớp có Polygon Pour GND liền mạch mặt Bottom và đạt 0 lỗi DRC (T+D+R).' },
      { id: 'c2-4', text: 'Xuất đủ bộ Gerber RS-274X + NC Drill + BOM và kiểm tra trực quan qua trình xem Gerber.' }
    ]
  },
  {
    id: 'cap-3',
    trackId: 'track-3',
    badge: 'CAPSTONE 3 • TRACK 3',
    title: 'Bo Nguồn xung Buck 12V→5V + Op-Amp Đo dòng + Bring-up',
    spec: 'Thiết kế bo điều khiển tải công suất 2A sử dụng IC Buck (vd TPS54302/MP1584), khuếch đại điện áp trở Shunt 50mΩ bằng Op-Amp Rail-to-Rail vào ADC và thực hiện đủ quy trình Bring-up 6 bước.',
    checklist: [
      { id: 'c3-1', text: 'Tính đúng cuộn cảm Buck L (I_sat ≥ 1.3 × I_peak), tụ ngõ vào/ra X7R và trở hồi tiếp FB chuẩn E24.' },
      { id: 'c3-2', text: 'Kiểm tra nhiệt T_J của mọi linh kiện công suất < 100°C và tối ưu diện tích vòng Hot Loop nhỏ gọn.' },
      { id: 'c3-3', text: 'Trang bị đầy đủ bảo vệ chống ngược cực, TVS ESD ở ngõ vào và Testpoint tại 12V/5V/3V3/SW/FB/GND.' },
      { id: 'c3-4', text: 'Thực hiện Bring-up an toàn: đo thông mạch trước cấp điện, đặt Current Limit và đo Ripple ngõ ra < 50mVpp.' }
    ]
  },
  {
    id: 'cap-4',
    trackId: 'track-4',
    badge: 'CAPSTONE 4 • TRACK 4 (MASTERY)',
    title: 'Bo 4 Lớp High-Speed (USB 90Ω + QSPI + Analog cách ly)',
    spec: 'Thiết kế bo sản phẩm thương mại 4 lớp theo Stackup JLC04161H-3313: STM32/RP2040, USB 90Ω có TVS đi thẳng, Flash QSPI, cảm biến Analog chính xác, đầy đủ Fiducial, Testpoint và hồ sơ PCBA.',
    checklist: [
      { id: 'c4-1', text: 'Cấu hình đúng Layer Stack Manager (D+K) theo JLC04161H-3313 và tính đúng bề rộng cặp vi sai 90Ω.' },
      { id: 'c4-2', text: 'Giữ L2 Solid GND nguyên vẹn tuyệt đối bên dưới USB D+/D−, QSPI và Thạch anh; cân bằng chiều dài (T+R).' },
      { id: 'c4-3', text: 'Rải Via Stitching quanh viền bo, bật Thermal Relief cho pad dán SMD và phân vùng Analog/Digital sạch sẽ.' },
      { id: 'c4-4', text: 'Hoàn thiện gói sản xuất PCBA (Gerber, Drill, BOM có MPN/LCSC, CPL đã soát góc xoay, Assembly PDF).' }
    ]
  }
];
