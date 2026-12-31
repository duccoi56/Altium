// 5-Track Zero-to-Mastery Electronics & PCB Engineering Roadmap (30 Stages + Onboarding + 5 Capstones + Bench Companion)

export const TRACKS = [
  {
    id: 'track-0',
    num: 'CẤP 0',
    name: 'Phá băng Mất gốc',
    range: 'Tuyệt đối 0 → Hiểu bản chất',
    color: 'teal',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/40',
    desc: 'Không từ viết tắt khó! Làm chủ dòng điện qua mô phỏng LED sáng/cháy, đọc vạch màu R & mã 103/104, nối tiếp vs song song, cắm Breadboard & Logic 0/1.'
  },
  {
    id: 'track-1',
    num: 'CẤP 1',
    name: 'Nền tảng Điện tử',
    range: 'Cơ bản → Level 1',
    color: 'emerald',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    desc: 'Nắm chắc Ohm & KVL/KCL, an toàn & đo DMM, linh kiện R–C–L–Diode–BJT–MOSFET, đọc sơ đồ nguyên lý & Datasheet thực chiến.'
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
    name: 'Nguồn xung, Analog, Pin & Bring-up',
    range: 'Level 2 → Level 3',
    color: 'sky',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
    desc: 'Kỹ sư Phần cứng thực thụ: thiết kế Op-Amp/ADC, nguồn Buck & Hot Loop, quản lý nhiệt θ_JA, mạch Pin Li-ion Power Path và đo kiểm Oscilloscope.'
  },
  {
    id: 'track-4',
    num: 'CẤP 4',
    name: 'PCB 4–6L, SI/PI, DFM & Hệ thống',
    range: 'Level 3 → Mastery',
    color: 'purple',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
    desc: 'Chinh phục bo tốc độ cao & sản phẩm thương mại: Stackup 4–6 lớp, Return Current, trở kháng 50Ω/90Ω, EMC/DFM và tư duy Quỹ công suất & BOM.'
  }
];

export const ONBOARDING_QUESTIONS = [
  {
    id: 'ob-1',
    q: 'Bạn đã biết phân biệt mạch nối tiếp vs song song, đọc mã điện trở 103/vạch màu và dùng đồng hồ DMM chưa?',
    options: [
      { label: 'Chưa hề biết gì — mình muốn bắt đầu từ Cấp 0 dễ nhất', score: 0 },
      { label: 'Biết sơ qua cơ bản, muốn hệ thống lại vững chắc từ Cấp 1', score: 1 },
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
    q: 'Bạn đã quen thuộc với khái niệm Hot Loop nguồn Buck, Pin Li-ion Power Path, Return Current trên mặt phẳng GND và trở kháng 90Ω chưa?',
    options: [
      { label: 'Chưa nghe hoặc chưa rõ bản chất', score: 0 },
      { label: 'Biết khái niệm nhưng chưa từng áp dụng bài bản', score: 1 },
      { label: 'Đã làm qua, muốn ôn sâu SI/PI, DFM và Thiết kế Hệ thống', score: 2 }
    ]
  }
];

export const CURRICULUM_STAGES = [
  // ==================== TRACK 0: PHÁ BĂNG MẤT GỐC (ZERO JARGON!) ====================
  {
    id: 'stage-0a', trackId: 'track-0', num: '00A',
    title: 'Điện là gì? Pin, Bóng LED & Thí nghiệm Mạch sống',
    subtitle: 'Trực giác ống nước • Vặn nguồn • Chống cháy LED',
    duration: '10 phút',
    intuition: 'Hãy tưởng tượng mạch điện giống một vòng ống nước kín: Cục Pin là máy bơm tạo áp lực (Volt), lượng nước chảy qua ống là dòng điện (Ampe), còn Điện trở giống chiếc van vặn hẹp ống lại để bóng đèn LED không bị vỡ!',
    summary: 'Bắt đầu hoàn toàn không cần công thức phức tạp: tự tay kéo thanh trượt điện áp và điện trở trong Phòng Thí nghiệm Mạch Sống để tận mắt thấy dòng điện chạy, LED sáng rực và bốc khói khi quá dòng.',
    steps: [
      { id: 's0a-1', text: 'Mở Phòng Thí nghiệm Mạch Sống (nút bên phải) → thử chỉnh nguồn lên 5V và giảm điện trở về 20Ω để xem vì sao bóng LED cháy khi thiếu điện trở cản dòng.', keys: [] },
      { id: 's0a-2', text: 'Chỉnh điện trở lên 330Ω với nguồn 5V → quan sát dòng giảm về ~9 mA (vùng xanh an toàn), LED sáng đẹp và mát mẻ.', keys: [] },
      { id: 's0a-3', text: 'Ghi nhớ 1 mối quan hệ duy nhất cho cả đời học điện: Áp (V) tăng → Dòng (I) tăng; Cản trở (R) tăng → Dòng (I) giảm (I = V / R).', keys: [] }
    ],
    tip: 'Đừng bao giờ cắm thẳng bóng LED nhỏ trực tiếp vào cục pin 5V hay sạc điện thoại không có điện trở hạn dòng — dòng điện vọt lên hàng trăm mA sẽ đốt cháy LED trong chưa đầy 1 giây!',
    actionLink: { label: 'Mở Thí nghiệm Mạch Sống (LED + DMM)', view: 'schematic', sub: 'mode:sandbox' },
    check: {
      q: 'Bạn nối một bóng LED đỏ (áp mở 2V) vào nguồn 5V qua điện trở 300Ω. Dòng điện chạy qua bóng LED bằng bao nhiêu?',
      options: [
        '10 mA — LED sáng ổn định, an toàn lâu dài',
        '50 mA — vượt định mức dòng, dễ cháy LED nhanh',
        '0 mA — điện áp nguồn không đủ ngưỡng mở LED',
        '100 mA — quá tải điện trở hạn dòng 1/4W ngay'
      ],
      answer: 0,
      explain: 'Phần điện áp dư trên điện trở là 5V − 2V = 3V. Dòng điện I = 3V / 300Ω = 0.01A = 10 mA — mức lý tưởng cho LED!'
    }
  },
  {
    id: 'stage-0b', trackId: 'track-0', num: '00B',
    title: 'Đọc mã Linh kiện đời thật & Quy đổi Đơn vị (mA, kΩ, nF)',
    subtitle: 'Vạch màu R • Mã SMD 103/472 • Tụ 104 • Cực tính thật',
    duration: '15 phút',
    intuition: 'Linh kiện thật trên tay không in chữ "10.000 Ôm" mà dùng mật mã siêu gọn: 2 số đầu là giá trị, số thứ 3 là số lượng số 0 gắn thêm phía sau! Ví dụ: 103 = 10 + 000 = 10.000 Ω = 10 kΩ.',
    summary: 'Xóa bỏ ngay trở ngại lớn nhất của người mới khi cầm linh kiện thật: biết đổi đơn vị không bao giờ nhầm, đọc nhanh vạch màu điện trở, mã dán SMD, mã tụ 104 và nhận diện đúng cực âm/dương.',
    steps: [
      { id: 's0b-1', text: 'Nắm thuộc lòng 3 bậc quy đổi hay dùng nhất: 1 A = 1000 mA; 1 kΩ = 1000 Ω; 1 µF = 1000 nF = 1.000.000 pF (nhớ mốc vàng: tụ 104 = 100 nF = 0.1 µF).', keys: [] },
      { id: 's0b-2', text: 'Thực hành trong Bộ Giải mã Linh kiện thật: đọc mã trở SMD (103 = 10kΩ, 472 = 4.7kΩ, 4R7 = 4.7Ω) và vạch màu 4 vòng (Nâu–Đen–Đỏ = 1kΩ).', keys: [] },
      { id: 's0b-3', text: 'Nhận diện cực tính không bao giờ cắm ngược: LED (chân dài +, mép vát phẳng −), Diode (đầu có vạch trắng là cực −), Tụ hóa trụ tròn (dải sọc trắng dấu trừ là chân −).', keys: [] }
    ],
    tip: 'Mẹo nhớ suốt đời: Mọi linh kiện có cực tính (Diode, Tụ hóa, Tụ Tantalum, LED) cứ nhìn thấy "vạch đánh dấu / cạnh vát / chân ngắn" (trừ tụ Tantalum đánh dấu cực dương!) hãy kiểm tra lại Datasheet hoặc ký hiệu trên thân trước khi cấp điện!',
    actionLink: { label: 'Mở Bộ Giải mã Vạch màu, Mã 103/104 & Đổi đơn vị', view: 'schematic', sub: 'sandbox:decoder' },
    check: {
      q: 'Trên thân một tụ gốm màu vàng có in mã "104" và một điện trở dán đen có in mã "472". Giá trị thực của chúng lần lượt là?',
      options: [
        '104 pF và 472 Ω (đọc thẳng số in)',
        '10 µF (10000 nF) và 47 kΩ (47000 Ω)',
        '100 nF (0.1 µF) và 4.7 kΩ (4700 Ω)',
        '1 nF (1000 pF) và 4.7 Ω (4R7 chuẩn)'
      ],
      answer: 2,
      explain: 'Tụ 104 = 10 × 10⁴ pF = 100.000 pF = 100 nF = 0.1 µF. Trở 472 = 47 × 10² Ω = 4700 Ω = 4.7 kΩ.'
    }
  },
  {
    id: 'stage-0c', trackId: 'track-0', num: '00C',
    title: 'Mạch Nối tiếp vs Song song & Làm chủ Bảng cắm Breadboard',
    subtitle: 'Series vs Parallel • Nạp/Xả tụ RC • Cắm thử Breadboard',
    duration: '15 phút',
    intuition: 'Nối tiếp giống 2 đoạn ống nối đuôi nhau (cản trở cộng dồn, nước chảy qua 2 đoạn bằng nhau). Song song giống 2 làn đường mở rộng cạnh nhau (xe đi dễ hơn nên tổng cản trở GIẢM XUỐNG, nhỏ hơn cả làn hẹp nhất!).',
    summary: 'Hiểu bản chất chia áp (nối tiếp) và chia dòng (song song), xem tụ điện nạp/xả từ từ theo thời gian, và biết cách các lỗ đồng ngầm nối nhau bên dưới bảng cắm Breadboard để không cắm chập mạch.',
    steps: [
      { id: 's0c-1', text: 'Thử chuyển qua lại giữa Nối tiếp và Song song trong Phòng Thí nghiệm Mạch Sống: thấy ngay vì sao hai trở 1kΩ nối tiếp thành 2kΩ, còn song song chỉ còn 500Ω.', keys: [] },
      { id: 's0c-2', text: 'Bấm công tắc NẠP / XẢ ở thí nghiệm Tụ RC để cảm nhận vì sao tụ điện giống "bể chứa nước mini" giúp điện áp không nhảy giật cục.', keys: [] },
      { id: 's0c-3', text: 'Chạm vào các lỗ trên sơ đồ Breadboard tương tác để nhớ luật vàng: 5 lỗ cùng cột giữa nối nhau, rãnh hở ở giữa CÁCH LY 2 bên (dùng để đặt IC ngang qua rãnh!).', keys: [] }
    ],
    tip: 'Lỗi số 1 khi người mới cắm Breadboard: Cắm cả 2 chân của 1 con điện trở hoặc LED vào CÙNG 1 cột 5 lỗ → tự nối tắt (short) linh kiện đó luôn! Luôn cắm 2 chân vào 2 cột KHÁC NHAU.',
    actionLink: { label: 'Thử Mô phỏng Nối tiếp/Song song, Tụ RC & Breadboard', view: 'schematic', sub: 'sandbox:series' },
    check: {
      q: 'Khi mắc SONG SONG hai điện trở R1 = 1 kΩ và R2 = 1 kΩ với nhau, điện trở tương đương của cụm này bằng bao nhiêu?',
      options: [
        '2 kΩ (tổng nối tiếp hai điện trở)',
        '1 kΩ (bằng đúng một điện trở nhánh)',
        '0 Ω (ngắn mạch hoàn toàn hai đầu)',
        '500 Ω (bằng một nửa mỗi nhánh 1 kΩ)'
      ],
      answer: 3,
      explain: 'Mắc song song mở thêm đường cho dòng chảy nên điện trở giảm đi: R_tđ = (1000 × 1000) / (1000 + 1000) = 500 Ω.'
    }
  },
  {
    id: 'stage-0d', trackId: 'track-0', num: '00D',
    title: 'Điện áp biến thành Số 0 & 1 (Logic số, Nút nhấn & Pull-up)',
    subtitle: 'Logic 0/1 • Active-Low • Nút nhấn • Vi điều khiển hiểu gì?',
    duration: '15 phút',
    intuition: 'Vi điều khiển (STM32/ESP32) không biết nói tiếng người — nó chỉ đo điện áp ở chân chip: gần 0V nó gọi là số 0 (LOW), gần 3.3V nó gọi là số 1 (HIGH). Nếu bỏ trống chân không nối gì, nó sẽ bị nhiễu nhảy loạn 0–1!',
    summary: 'Mảnh ghép cuối để bước vào thế giới mạch số và vi điều khiển: hiểu cách quy ước mức điện áp thành bit 0/1, cách nối nút nhấn đúng chuẩn dùng điện trở Pull-up và vì sao nhiều chân điều khiển lại tích cực mức thấp (Active-Low).',
    steps: [
      { id: 's0d-1', text: 'Hiểu ngưỡng logic 3.3V: điện áp ≤ 0.8V là mức 0 (LOW), ≥ 2.0V là mức 1 (HIGH); vùng lơ lửng ở giữa dễ gây đọc sai.', keys: [] },
      { id: 's0d-2', text: 'Hiểu mạch nút nhấn chuẩn: gắn 1 điện trở Pull-up (10kΩ lên 3.3V) để lúc nhả nút chân MCU đọc chắc chắn mức 1; khi bấm nút nối xuống GND chân đọc mức 0.', keys: [] },
      { id: 's0d-3', text: 'Làm quen với chữ "n" ở đầu tên chân (vd nRST, nCS): ký hiệu Active-Low nghĩa là kéo xuống 0V thì chức năng đó KÍCH HOẠT.', keys: [] }
    ],
    tip: 'Khi bạn đã hiểu trọn 4 chặng Cấp 0 này, bạn đã vượt qua rào cản tâm lý khó nhất của ngành điện tử! Từ Cấp 1 trở đi, mọi thuật ngữ kỹ thuật có gạch chấm xanh đều có thể chạm vào để xem giải thích ngay tại chỗ.',
    actionLink: { label: 'Thử ngay Nút nhấn Pull-up sống & Nhiễu thả nổi', view: 'schematic', sub: 'sandbox:pullup_div' },
    check: {
      q: 'Một nút nhấn nối chân GPIO của MCU xuống GND và có điện trở Pull-up 10kΩ nối từ chân GPIO đó lên +3.3V. Khi KHÔNG bấm nút, MCU đọc được mức logic nào?',
      options: [
        'Mức 0 (LOW — 0V kéo cứng xuống GND)',
        'Nhảy nhiễu loạn xạ do chân thả nổi',
        'Chập mạch nguồn 3.3V gây sụt áp MCU',
        'Mức 1 (HIGH — 3.3V ổn định qua trở)'
      ],
      answer: 3,
      explain: 'Khi nhả nút, mạch xuống GND hở; điện trở Pull-up 10kΩ nhẹ nhàng kéo điện áp chân GPIO lên +3.3V (HIGH). Khi bấm nút, chân nối xuống GND (LOW) và dòng qua trở chỉ 3.3V/10kΩ = 0.33 mA rất an toàn.'
    }
  },

  // ==================== TRACK 1: NỀN TẢNG ĐIỆN TỬ ====================
  {
    id: 'stage-1', trackId: 'track-1', num: '01',
    title: 'Điện áp, Dòng điện, Công suất & An toàn đo đạc',
    subtitle: 'Ohm • KVL/KCL • An toàn • DMM',
    duration: '25 phút',
    intuition: 'Đo điện áp giống đo độ cao của 2 bậc thang (đặt 2 que song song không cần cắt mạch). Đo dòng điện giống đặt đồng hồ nước vào giữa đường ống (phải cắt hở mạch mắc nối tiếp). Đo thông mạch/Ω là đồng hồ tự phát điện nên BẮT BUỘC ngắt nguồn trước!',
    summary: 'Nền móng vật lý của mọi mạch điện: hiểu bản chất vòng kín VCC→Tải→GND, tính toán bằng Ohm & Kirchhoff và biết cách cầm đồng hồ vạn năng (DMM) đo mạch an toàn không làm nổ cầu chì.',
    steps: [
      { id: 's1-1', text: 'Nắm vững mô hình mạch kín: điện áp là hiệu điện thế (V), dòng điện chảy từ điểm áp cao về GND (0V) và chỉ chảy khi vòng mạch khép kín.', keys: [] },
      { id: 's1-2', text: 'Áp dụng Định luật Ohm (V = I·R), công suất tỏa nhiệt (P = V·I = I²·R) và KVL/KCL để tính dòng qua LED và cầu phân áp.', keys: [] },
      { id: 's1-3', text: 'Thực hành quy tắc đo DMM an toàn: đo áp mắc song song, đo dòng mắc nối tiếp, đo thông mạch/điện trở CHỈ KHI ĐÃ NGẮT NGUỒN.', keys: [] }
    ],
    tip: 'Quy tắc sống còn khi dùng DMM: Không bao giờ để que đo ở thang đo dòng (A/mA) rồi chọc thẳng vào hai cực nguồn pin/adapter — sẽ gây ngắn mạch trực tiếp làm đứt cầu chì DMM!',
    actionLink: { label: 'Học Nền tảng & Thử Cầu phân áp / Pull-up', view: 'schematic', sub: 'sandbox:pullup_div' },
    check: {
      q: 'Trước khi đo điện trở (Ω) hoặc đo thông mạch (Continuity) giữa VCC và GND trên một bo mạch mới hàn, thao tác bắt buộc là gì?',
      options: [
        'Ngắt hoàn toàn nguồn điện và xả hết tụ điện lớn',
        'Cấp nguồn 5V ổn định để đồng hồ đo chính xác hơn',
        'Chuyển que đo đỏ sang lỗ dòng lớn 10A trước khi đo',
        'Nối tắt chân Reset của vi điều khiển xuống đường GND'
      ],
      answer: 0,
      explain: 'Thang đo Ω / thông mạch tự phát một nguồn dòng nhỏ từ pin DMM. Nếu mạch đang có điện sẽ làm sai kết quả hoặc hỏng đồng hồ.'
    }
  },
  {
    id: 'stage-1b', trackId: 'track-1', num: '01B',
    title: 'Sóng, Tần số, PWM & Chuẩn giao tiếp UART / I2C / SPI',
    subtitle: 'DC vs AC • Duty Cycle • UART/I2C/SPI • Level Shifter',
    duration: '30 phút',
    intuition: 'PWM giống việc bật–tắt công tắc đèn 1.000 lần mỗi giây: mắt người không thấy nhấp nháy mà chỉ thấy đèn sáng 50% (Duty Cycle 50%)! Còn UART, I2C, SPI là 3 "ngôn ngữ Morse" bằng xung 0V–3.3V để vi điều khiển nói chuyện với cảm biến.',
    summary: 'Cầu nối không thể thiếu giữa điện một chiều (DC) và thế giới vi điều khiển: hiểu tần số f = 1/T, sóng sin AC (V_peak = √2·V_RMS), điều rộng xung PWM và cách đọc khung bit UART, I2C, SPI cùng mạch Level Shifter.',
    steps: [
      { id: 's1b-1', text: 'Hiểu PWM & Duty Cycle: áp trung bình V_avg = V_nguồn × Duty (%), chu kỳ T = 1/f; nhận diện AC 220V RMS có điện áp đỉnh lên tới ~311V.', keys: [] },
      { id: 's1b-2', text: 'Phân biệt 3 bus kinh điển: UART (2 dây TX/RX đấu chéo, không Clock), I2C (2 dây SDA/SCL Open-Drain cần Pull-up 4.7kΩ), SPI (4 dây Push-Pull siêu nhanh 10–50 MHz).', keys: [] },
      { id: 's1b-3', text: 'Biết dùng Level Shifter (1 N-MOSFET BSS138 + 2 trở Pull-up) khi nối cảm biến I2C 3.3V với mạch 5V để không đánh cháy chân MCU.', keys: [] }
    ],
    tip: 'Trong thực tế debug: UART hay lỗi ngược TX–RX hoặc sai Baudrate; I2C hay lỗi quên trở Pull-up 4.7kΩ hoặc sai địa chỉ 7-bit; SPI hay lỗi chọn sai CPOL/CPHA hoặc quên kéo chân nCS xuống LOW!',
    actionLink: { label: 'Mở Mô phỏng PWM & Xem sóng UART/I2C/SPI', view: 'schematic', sub: 'mode:bench' },
    check: {
      q: 'Một tín hiệu PWM cấp nguồn 12V cho quạt ở tần số 1 kHz với Duty Cycle = 40%. Điện áp trung bình V_avg cấp cho quạt bằng bao nhiêu?',
      options: ['12.0 V', '4.8 V', '6.0 V', '2.4 V'],
      answer: 1,
      explain: 'V_avg = V_supply × Duty = 12V × 40% = 4.8V — giúp điều tốc quạt siêu êm và cực mát cho MOSFET!'
    }
  },
  {
    id: 'stage-2', trackId: 'track-1', num: '02',
    title: 'Linh kiện Thụ động R – C – L & Đặc tính thực tế',
    subtitle: 'Gói SMD • DC Bias • ESR • Lọc RC',
    duration: '30 phút',
    intuition: 'Điện trở R là van cản dòng, Tụ C là bể chứa điện tích (giữ áp không sụt giật cục), còn Cuộn cảm L là bánh đà nặng (chống dòng điện thay đổi đột ngột). Ngoài đời thật, tụ gốm nhỏ rất hay "hụt dung lượng" (DC Bias) nếu ép chạy sát áp tối đa!',
    summary: 'Không chỉ biết ký hiệu R, C, L trên giấy: kỹ sư giỏi biết chọn đúng công suất gói SMD (0603/0805), hiểu hiệu ứng suy giảm dung lượng DC Bias của tụ gốm và vai trò của tụ Bulk vs Decoupling.',
    steps: [
      { id: 's2-1', text: 'Chọn điện trở đúng chuẩn E24 và công suất định mức (0402 = 1/16W, 0603 = 1/10W, 0805 = 1/8W — luôn chừa biên an toàn ≥ 2 lần).', keys: [] },
      { id: 's2-2', text: 'Phân biệt tụ Bulk (10–100µF lọc gợn tần thấp) với tụ Decoupling (100nF gốm X7R dập nhiễu xung cao tần sát chân IC).', keys: [] },
      { id: 's2-3', text: 'Hiểu đặc tính cuộn cảm L (tích từ trường, cản AC) và hạt từ Ferrite Bead (FB) dùng lọc nhiễu cao tần cho nguồn Analog/USB.', keys: [] }
    ],
    tip: 'Cảnh báo tụ gốm MLCC: Một tụ 10µF/6.3V vỏ 0402 loại Y5V khi đặt áp 5V có thể mất tới 70–80% dung lượng thật do hiệu ứng DC Bias! Luôn chọn điện môi X5R/X7R và điện áp định mức V_rated ≥ 2× V_mạch.',
    actionLink: { label: 'Thử Thử thách Chọn Linh kiện SMD & MLCC', view: 'calculators', sub: 'tab:design_labs' },
    check: {
      q: 'Tại sao kỹ sư thường chọn tụ gốm 10µF định mức 16V hoặc 25V (điện môi X5R/X7R) cho đường nguồn chỉ có 5V?',
      options: [
        'Vì tụ gốm định mức 6.3V không phổ biến ngoài thị trường',
        'Để tăng điện trở nối tiếp ESR giúp ổn định vòng hồi tiếp',
        'Để tụ gốm dẫn dòng một chiều DC qua tải tốt hơn khi nóng',
        'Để giảm suy giảm dung lượng do DC Bias và giữ biên an toàn'
      ],
      answer: 3,
      explain: 'Tụ gốm Class II (X5R/X7R) bị giảm điện dung mạnh khi điện áp DC tiến gần V_rated. Chọn V_rated ≥ 2× V_mạch giúp giữ dung lượng thực gần đúng thiết kế.'
    }
  },
  {
    id: 'stage-3', trackId: 'track-1', num: '03',
    title: 'Linh kiện Bán dẫn: Diode, BJT & MOSFET Logic-Level',
    subtitle: 'Schottky • Flyback • BJT • N-MOSFET',
    duration: '35 phút',
    intuition: 'Diode là van 1 chiều, còn MOSFET giống công tắc điện tử siêu nhanh: chân vi điều khiển 3.3V chỉ cần "chạm nhẹ" điện áp vào cực Gate là có thể đóng cắt động cơ 12V nhiều Ampe — nhưng nhớ gắn Diode Flyback để dập cú "giật ngược" của cuộn dây khi ngắt!',
    summary: 'Làm chủ các phần tử đóng cắt và bảo vệ mạch: Diode chỉnh lưu/Schottky/TVS, sự khác biệt giữa BJT (điều khiển dòng) và MOSFET (điều khiển áp), cùng mạch kích tải công suất chuẩn bằng MCU 3.3V.',
    steps: [
      { id: 's3-1', text: 'Phân biệt 4 loại Diode hay dùng nhất: Diode thường (V_f ≈ 0.7V), Schottky (V_f ≈ 0.25V, ít sụt áp), LED (cần R hạn dòng) và TVS (xả tĩnh điện ESD).', keys: [] },
      { id: 's3-2', text: 'Hiểu sự khác biệt: BJT (NPN/PNP) điều khiển bằng dòng cực Base (cần R_B); MOSFET điều khiển bằng áp V_GS (nhanh, tổn hao dẫn nhỏ P = I²·R_DS(on)).', keys: [] },
      { id: 's3-3', text: 'Nắm trọn bộ mạch MCU 3.3V kích tải cảm (Quạt/Relay 12V): N-MOS Logic-Level (V_GS(th) thấp) + R_gate (100Ω) + R_pulldown (10kΩ) + Diode Flyback.', keys: [] }
    ],
    tip: 'Lỗi kinh điển của người mới: Chọn MOSFET công nghiệp như IRF540N (cần V_GS = 10V mới mở bão hòa) rồi kích bằng chân STM32 3.3V → MOSFET mở nửa vời, nội trở cao và nóng rực cháy chip!',
    actionLink: { label: 'Thử Mô phỏng PWM + MOSFET & Công tắc Flyback', view: 'schematic', sub: 'sandbox:pwm_mosfet' },
    check: {
      q: 'Khi dùng GPIO 3.3V của STM32 điều khiển N-MOSFET đóng cắt cuộn dây Relay 12V, linh kiện nào bảo vệ MOSFET khỏi xung áp ngược hàng trăm Volt khi ngắt Relay?',
      options: [
        'Tụ gốm 100nF mắc nối tiếp trực tiếp với cuộn dây Relay',
        'Diode Flyback mắc song song ngược cực cuộn dây Relay',
        'Điện trở hạn dòng 10kΩ mắc nối tiếp đường nguồn 12V',
        'Cầu chì nhiệt tự phục hồi PTC mắc nối tiếp chân Drain'
      ],
      answer: 1,
      explain: 'Khi ngắt dòng qua cuộn cảm L, suất điện động cảm ứng V = L·(dI/dt) vọt lên rất cao. Diode Flyback tạo đường xả dòng khép kín an toàn bảo vệ cực Drain MOSFET.'
    }
  },
  {
    id: 'stage-4', trackId: 'track-1', num: '04',
    title: 'Đọc Sơ đồ Nguyên lý & Kỹ năng đọc Datasheet thực chiến',
    subtitle: '4 Khối chức năng • Cây nguồn • Datasheet',
    duration: '35 phút',
    intuition: 'Đọc sơ đồ hàng trăm linh kiện giống xem bản đồ tàu điện ngầm: đừng nhìn từng ngôi nhà lẻ tẻ — hãy lần theo tuyến lớn nhất trước (Nguồn vào → IC hạ áp → Vi điều khiển → Cảm biến/Cổng ra)! Datasheet dài 100 trang cũng chỉ cần đọc đúng 5 bảng chính.',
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
    intuition: 'Symbol (.SchLib) là bản vẽ logic để người đọc hiểu chức năng, còn Footprint (.PcbLib) là "dấu chân đồng" kích thước thật ngoài đời. Nếu gán sai số chân 1–2–3 giữa Symbol và Footprint thì mạch vẽ đúng 100% nhưng hàn thật lên sẽ chập cháy ngay!',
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
    intuition: 'Vẽ Schematic giống viết code: máy tính không hiểu hình vẽ bằng mắt — nó chỉ đọc danh sách tên dây (Netlist). Dùng nhầm Line thay cho Wire hay gõ lệch 1 dấu gạch ngang là 2 linh kiện bị "đứt liên lạc" hoàn toàn khi sang PCB!',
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
      options: [
        'Đặt lưới vẽ Schematic Grid 100 mil thay vì 50 mil chuẩn',
        'Đặt ký hiệu Power Port +3V3 hướng lên trên thay vì ngang',
        'Dùng Place Line thay Place Wire (P+W) hoặc gõ sai Net Label',
        'Chạy lệnh đánh số linh kiện tự động Annotate (T+A+A) sớm'
      ],
      answer: 2,
      explain: 'Place Line không mang thuộc tính điện, còn Net Label sai khác dù chỉ 1 ký tự (hoặc dấu cách thừa) sẽ tạo ra 2 Net hoàn toàn tách biệt.'
    }
  },
  {
    id: 'stage-7', trackId: 'track-2', num: '07',
    title: 'Đồng bộ ECO, Khung bo & Design Rules Nhà máy',
    subtitle: 'ECO (D+U) • Keep-Out • Design Rules (D+R)',
    duration: '30 phút',
    intuition: 'Design Rules (D+R) giống "luật giao thông" cài sẵn trước khi lái xe: ta báo trước cho Altium biết dây nguồn phải rộng ≥ 25 mil, 2 dây đồng cách nhau tối thiểu 6 mil để xưởng gia công không bị chập mạch. Cài luật xong mới đi dây sẽ nhàn gấp 10 lần!',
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
      options: [
        'Bo mạch PCB chưa chạy lệnh phủ đồng mặt phẳng GND',
        'Chưa bật chế độ xem 3D và gán mô hình STEP cho linh kiện',
        'Độ rộng đường mạch mặc định nhỏ hơn quy tắc thiết kế DRC',
        'Linh kiện chưa gán đúng Footprint khớp thư viện .PcbLib'
      ],
      answer: 3,
      explain: 'ECO cần tìm thấy đúng tên Footprint khai báo trong Properties linh kiện ở các thư viện đã nạp trong Project/Available Libraries.'
    }
  },
  {
    id: 'stage-8', trackId: 'track-2', num: '08',
    title: 'Sắp xếp Linh kiện chiến lược (Placement)',
    subtitle: 'Cross Select • Decoupling • Thạch anh • 3D',
    duration: '40 phút',
    intuition: 'Placement giống quy hoạch mặt bằng nhà trước khi đi ống nước: nếu đặt bếp sát nguồn nước và phòng tắm cạnh hộp kỹ thuật, ống nước sẽ ngắn và thẳng tắp. Tương tự, đặt tụ Decoupling 100nF sát chân VDD (< 5 mm) và thạch anh sát MCU sẽ quyết định 90% thành bại của bo mạch!',
    summary: '"90% chất lượng PCB nằm ở Placement, chỉ 10% nằm ở Routing." Học cách gom nhóm theo khối chức năng, tối ưu đường dòng ngắn nhất và đặt tụ Decoupling + Thạch anh đúng vị trí vàng.',
    steps: [
      { id: 's8-1', text: 'Bật Cross Select Mode (Shift+Ctrl+X) để chọn từng khối trên Schematic và kéo gom nhóm linh kiện tương ứng trên PCB.', keys: ['Shift+Ctrl+X'] },
      { id: 's8-2', text: 'Khóa vị trí cơ khí trước (USB, Jack nguồn, nút nhấn, lỗ ốc ở viền bo), sau đó đặt tụ lọc 100nF sát từng cặp chân VDD/GND của IC (< 5 mm).', keys: ['Space', 'L'] },
      { id: 's8-3', text: 'Đặt thạch anh (Y1) và cặp tụ tải sát chân OSC_IN/OUT của MCU; bật 3D (phím 3) và lật bo (V+B) kiểm tra va chạm cơ khí.', keys: ['3', 'V', 'B'] }
    ],
    tip: 'Trong lúc Placement, hãy quan sát các sợi Ratsnest: xoay linh kiện (Space) sao cho các đường Ratsnest song song nhau và ít bắt chéo nhất có thể — việc đi dây sau đó sẽ cực kỳ nhẹ nhàng.',
    actionLink: { label: 'Thực hành Lab PCB Bài 1 & Bài 2 (MCU/Decoupling)', view: 'lab', sub: 'level:lvl-2' },
    check: {
      q: 'Tại sao tụ lọc nhiễu cao tần 100nF (Decoupling Cap) phải được đặt càng sát chân VDD/GND của vi điều khiển càng tốt?',
      options: [
        'Để dễ đọc ký hiệu chữ in lụa Silkscreen khi kiểm tra bo',
        'Giảm điện cảm ký sinh đường nguồn, cấp xung dòng tức thời',
        'Vì luật DRC mặc định cấm đặt tụ lọc cách IC quá 2 mm',
        'Để truyền nhiệt từ chân nguồn IC sang tụ gốm nhanh hơn'
      ],
      answer: 1,
      explain: 'Mỗi mm dây đồng có khoảng ~0.8–1 nH điện cảm ký sinh. Đường dây dài chặn xung dòng cao tần khiến tụ 100nF mất tác dụng dập nhiễu.'
    }
  },
  {
    id: 'stage-9', trackId: 'track-2', num: '09',
    title: 'Routing 2 Lớp, Polygon Pour GND, DRC & Xuất Gerber',
    subtitle: 'Ctrl+W • Via (*) • T+G+A • T+D+R • Gerber',
    duration: '45 phút',
    intuition: 'Hãy coi lớp Top là đường phố trên mặt đất và lớp Bottom là "sân bay GND nguyên khối" bên dưới: mọi chân GND chỉ cần thả 1 lỗ thang máy (Via) chui thẳng xuống mặt Bottom là nối sạch sẽ toàn mạch, không cần vẽ dây GND ngoằn ngoèo!',
    summary: 'Hoàn thiện kỹ thuật đi dây góc 45°, chuyển lớp bằng Via, phủ đồng mặt phẳng GND liên tục ở mặt đáy, đạt chuẩn 0 lỗi DRC và đóng gói bộ hồ sơ sản xuất gửi xưởng.',
    steps: [
      { id: 's9-1', text: 'Đi dây ưu tiên theo thứ tự: (1) Thạch anh & tín hiệu nhạy → (2) Nguồn bản rộng → (3) Tín hiệu thường; dùng Shift+Space chọn góc 45° và * để thả Via.', keys: ['Ctrl+W', 'Shift+Space', '*'] },
      { id: 's9-2', text: 'Phủ Polygon Pour nối net GND trên lớp Bottom (giữ liền mạch tối đa, ít cắt ngang) và luôn chạy Repour All (T+G+A) sau mỗi lần chỉnh sửa dây.', keys: ['Shift+S', 'T', 'G', 'A'] },
      { id: 's9-3', text: 'Chạy DRC (T+D+R) đạt 0 lỗi, xuất Gerber RS-274X (2:5) + NC Drill + BOM + Pick & Place và soi lại bằng trình xem Gerber độc lập trước khi đặt mạch.', keys: ['T', 'D', 'R'] }
    ],
    tip: 'Với bo 2 lớp, hãy cố gắng giữ lớp Bottom là mặt phẳng GND gần như nguyên vẹn: chỉ chui dây tín hiệu xuống Bottom những đoạn cực ngắn (jumper) để dòng hồi tiếp GND không bị xé lẻ.',
    actionLink: { label: 'Hoàn thành Lab PCB Bài 1 & Checklist Xuất xưởng', view: 'lab', sub: 'level:lvl-1' },
    check: {
      q: 'Bộ hai loại tệp tối thiểu bắt buộc phải có khi gửi đặt gia công bo mạch PCB trần (bare board) tại JLCPCB/PCBWay là gì?',
      options: [
        'Tệp sơ đồ nguyên lý .SchDoc và ảnh chụp phối cảnh 3D',
        'Chỉ cần tệp quản lý dự án .PrjPcb kèm danh sách linh kiện',
        'Gerber Files (đồng/mask/silk/outline) và NC Drill (khoan)',
        'Tệp bảng kê vật tư BOM (.csv) và bản vẽ lắp ráp PDF 2D'
      ],
      answer: 2,
      explain: 'Xưởng gia công mạch trần cần Gerber Files để tạo film quang khắc từng lớp và NC Drill (Excellon) để điều khiển máy khoan CNC.'
    }
  },

  // ==================== TRACK 3: NGUỒN XUNG, ANALOG & BRING-UP ====================
  {
    id: 'stage-10', trackId: 'track-3', num: '10',
    title: 'Thiết kế Mạch Analog, Op-Amp & Đọc ADC chính xác',
    subtitle: 'Op-Amp • Buffer • Lọc Anti-Aliasing • R_th ADC',
    duration: '40 phút',
    intuition: 'Tín hiệu cảm biến rất yếu (chỉ vài mili-Volt) như tiếng thì thầm — Op-Amp là chiếc micro khuếch đại tiếng thì thầm đó lên rõ ràng 0–3.3V để ADC của MCU nghe chuẩn xác, miễn là bạn chọn loại Rail-to-Rail (RRIO) không bị "mất giọng" sát đỉnh nguồn!',
    summary: 'Bước vào thế giới tín hiệu tương tự: hiểu nguyên lý Virtual Short của Op-Amp, thiết kế mạch khuếch đại cảm biến/đo dòng Shunt, mạch lọc chống răng cưa và tránh sụt sai số khi đưa vào ADC.',
    steps: [
      { id: 's10-1', text: 'Nắm 4 cấu hình Op-Amp kinh điển: Voltage Follower (Buffer), Không đảo (Gain = 1 + R2/R1), Đảo (Gain = −R2/R1) và Comparator có trễ Hysteresis chống rung.', keys: [] },
      { id: 's10-2', text: 'Chọn Op-Amp Rail-to-Rail Input/Output (RRIO) khi chạy nguồn đơn 3.3V/5V (vd: MCP6002, TLV9002; lưu ý LMV358 chỉ là Rail-to-Rail Output với ngõ vào tối đa VCC − 1V) thay vì LM358 cũ bị mất ~1.5V ở sát đỉnh dương.', keys: [] },
      { id: 's10-3', text: 'Thiết kế tầng giao tiếp ADC chuẩn: trở kháng nguồn R_th ≤ 10kΩ, mắc tụ lọc RC sát chân ADC và diode Schottky kẹp áp bảo vệ không vượt VDD + 0.3V.', keys: [] }
    ],
    tip: 'Cạm bẫy LM358 chạy nguồn 3.3V: Ngõ ra tối đa của LM358 chỉ đạt khoảng VCC − 1.5V ≈ 1.8V! Nếu cần dải đo 0–3.3V cho ADC, bắt buộc chọn Op-Amp Rail-to-Rail.',
    actionLink: { label: 'Mở Lab Lọc RC & Biểu đồ Bode tương tác', view: 'schematic', sub: 'sandbox:rc_bode' },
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
    intuition: 'LDO hạ 12V xuống 3.3V giống phanh xe liên tục để đi chậm — phần năng lượng dư biến hết thành nhiệt! Còn Buck Converter giống việc đạp–thả ga nhịp nhàng 500.000 lần/giây kết hợp bánh đà (Cuộn cảm L), đạt hiệu suất 90% siêu mát nhưng phải gom sát vòng Hot Loop để không phát sóng nhiễu!',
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
      options: [
        'Dòng đóng cắt dI/dt cực cao dễ gây vọt áp chết IC và EMI',
        'Để tiết kiệm lượng thiếc hàn và diện tích phủ đồng mặt trên',
        'Để hạ điện áp đầu ra V_out xuống sát mức tham chiếu V_ref',
        'Để giảm dòng điện trung bình đi qua cuộn cảm công suất L1'
      ],
      answer: 0,
      explain: 'Từ trường bức xạ tỉ lệ trực tiếp với diện tích vòng lặp dòng cao tần (Loop Area) và tốc độ biến thiên dòng dI/dt.'
    }
  },
  {
    id: 'stage-12', trackId: 'track-3', num: '12',
    title: 'Quản lý Nhiệt (θ_JA), Derating & Mạch Bảo vệ Công nghiệp',
    subtitle: 'T_J = T_A + P·θ_JA • Thermal Via • TVS ESD',
    duration: '35 phút',
    intuition: 'Điện trở nhiệt θ_JA giống độ dày chiếc áo khoác của con chip: mặc áo dày (θ_JA = 90°C/W) mà chạy công suất 2W là chip sốt 200°C chết ngay! Khoan mảng Thermal Via xuống mặt đáy giống mở cửa sổ xả nhiệt ra toàn bộ mặt đồng PCB.',
    summary: 'Thiết kế sản phẩm chạy bền nhiều năm không cháy nổ: biết tính nhiệt độ tiếp giáp bán dẫn T_J, thiết kế mảng Thermal Via tản nhiệt, và trang bị đầy đủ lớp giáp bảo vệ chống ngược cực & ESD.',
    steps: [
      { id: 's12-1', text: 'Tính nhiệt độ bán dẫn T_J = T_A + P_loss × θ_JA cho mọi LDO và MOSFET công suất; giữ T_J thực tế < 100°C (biên an toàn ≥ 25°C dưới T_J(max) 125°C).', keys: [] },
      { id: 's12-2', text: 'Tăng diện tích tản nhiệt bằng Polygon Pour nối mặt trên và mặt dưới qua mảng Thermal Via (lỗ 0.3 mm cách nhau 1.0–1.2 mm) dưới bụng IC nguồn.', keys: [] },
      { id: 's12-3', text: 'Bảo vệ mọi cổng ra bên ngoài: Cầu chì PTC (quá dòng), P-MOSFET hoặc Schottky chống cắm ngược nguồn, và Diode TVS đặt NGAY SÁT cổng USB/Connector (chặn ESD trước khi vào IC).', keys: [] }
    ],
    tip: 'Tính nhẩm nhanh: Một con AMS1117 vỏ SOT-223 (θ_JA ≈ 90°C/W) hạ 12V xuống 3.3V với dòng chỉ 0.2A đã đốt (12 − 3.3) × 0.2 = 1.74W → nóng thêm ~156.6°C → CHÁY NGAY! Hạ áp sâu > 3V và dòng > 150mA hãy luôn dùng Buck.',
    actionLink: { label: 'Mở Máy tính Nhiệt LDO / MOSFET (θ_JA)', view: 'calculators', sub: 'tab:thermal' },
    check: {
      q: 'Một IC ổn áp LDO hạ từ 12V xuống 3.3V cấp dòng 0.15A, có điện trở nhiệt θ_JA = 80 °C/W ở môi trường T_A = 30°C. Nhiệt độ bán dẫn T_J xấp xỉ bao nhiêu?',
      options: [
        '45.0°C (rất mát, không cần tản nhiệt)',
        '72.5°C (nóng nhẹ, trong ngưỡng an toàn)',
        '30.0°C (gần bằng nhiệt độ môi trường)',
        '134.4°C (quá nhiệt vượt ngưỡng 125°C)'
      ],
      answer: 3,
      explain: 'P = (12 − 3.3) × 0.15 = 1.305 W. Độ tăng nhiệt ΔT = 1.305 × 80 = 104.4°C → T_J = 30 + 104.4 = 134.4°C (nguy cơ ngắt nhiệt/cháy IC).'
    }
  },
  {
    id: 'stage-12b', trackId: 'track-3', num: '12B',
    title: 'An toàn Điện lưới 220V AC, Cách ly Optocoupler & Creepage',
    subtitle: '220V AC (311V Peak) • Relay/Opto • Creepage • Air Slot',
    duration: '30 phút',
    intuition: 'Điện lưới 220V AC có điện áp đỉnh lên tới 311V — khi bo mạch bám bụi ẩm, tia lửa điện có thể bò dọc theo bề mặt nhựa FR-4 nhảy sang khu vực MCU 3.3V! Giữ khoảng cách Creepage rộng (≥ 3–6 mm), khoét rãnh trống Air Slot và dùng Optocoupler là "bức tường cứu sinh" cho cả bo lẫn người dùng.',
    summary: 'Kiến thức sống còn khi thiết kế bo IoT đóng cắt thiết bị gia dụng/công nghiệp 220V AC: phân biệt Creepage vs Clearance theo IPC-2221B, cách ly quang bằng Optocoupler, chống phóng tia lửa tiếp điểm Relay (Snubber/MOV) và quy tắc cấm phủ đồng dưới vùng cao áp.',
    steps: [
      { id: 's12b-1', text: 'Phân biệt Creepage (khoảng cách men theo bề mặt FR-4) vs Clearance (khoảng cách đường chim bay qua không khí); giữ cách ly 220V AC ↔ 3.3V tối thiểu ≥ 3.0–6.0 mm.', keys: [] },
      { id: 's12b-2', text: 'Khoét rãnh cắt cách ly (Air Slot rộng 1.5–2.0 mm trên lớp Keep-Out/Milling) giữa chân tiếp điểm 220V AC và chân cuộn dây 5V của Relay; TUYỆT ĐỐI không phủ đồng GND lấn vào vùng 220V.', keys: [] },
      { id: 's12b-3', text: 'Dùng Optocoupler (PC817/EL357) hoặc Relay cách ly hoàn toàn GND giữa vùng lưới điện với MCU; thêm cầu chì ống + Varistor MOV chống sét lan truyền ở ngõ vào L–N.', keys: [] }
    ],
    tip: 'Nguyên tắc an toàn tuyệt đối trên bàn làm việc: KHÔNG BAO GIỜ kẹp đầu mát (GND clip) của Oscilloscope vào mạch nối trực tiếp lưới 220V AC chưa qua biến áp cách ly — kẹp mát nối thẳng dây tiếp địa đất sẽ gây nổ chập ngay lập tức!',
    actionLink: { label: 'Mở Thử thách #5: An toàn Cách ly Bo Relay 220V AC', view: 'calculators', sub: 'design:dc-creepy-220v' },
    check: {
      q: 'Vì sao khi thiết kế PCB có Relay đóng cắt 220V AC, kỹ sư thường khoét 1 rãnh hở xuyên bo (Air Slot) nằm giữa các chân 220V và chân cuộn dây 5V?',
      options: [
        'Để giảm trọng lượng cơ khí cho bo mạch công suất 2 lớp',
        'Để mỏ hàn dễ tiếp cận các chân xuyên lỗ của Relay hơn',
        'Cắt đường bụi ẩm bề mặt FR-4, tăng Creepage chống phóng điện',
        'Để hạ trực tiếp điện áp lưới 220V AC xuống mức logic 5V'
      ],
      answer: 2,
      explain: 'Rãnh Air Slot buộc tia lửa điện phải đi vòng qua không khí thay vì bò dọc mặt nhựa bám ẩm, nâng độ an toàn cách ly lên rất nhiều.'
    }
  },
  {
    id: 'stage-12c', trackId: 'track-3', num: '12C',
    title: 'Cầu H Động cơ, Giao tiếp Công nghiệp (RS-485/CAN) & Bảo vệ ESD/TVS',
    subtitle: 'H-Bridge Dead-Time • RS-485 120Ω • CAN Bus • TVS/PPTC',
    duration: '40 phút',
    intuition: 'Điều khiển động cơ đảo chiều (Cầu H) giống điều khiển 2 van nước nối thông nguồn và đất: nếu bật cả van trên lẫn van dưới cùng lúc sẽ gây chập nguồn nổ MOSFET (Shoot-Through), nên luôn phải có "khoảng nghỉ chết" Dead-Time! Còn dây RS-485/CAN kéo dài hàng trăm mét cần điện trở 120Ω ở 2 đầu như đệm mút chống sóng dội ngược!',
    summary: 'Mảnh ghép quyết định trình độ kỹ sư công nghiệp: lái động cơ công suất bằng Cầu H + IC Gate Driver Bootstrap, kéo cáp truyền thông vi sai RS-485/CAN chống nhiễu nhà xưởng và bảo vệ cổng giao tiếp bằng TVS + PPTC chuẩn IEC 61000-4-2.',
    steps: [
      { id: 's12c-1', text: 'Hiểu nguyên lý Cầu H (H-Bridge) 4 N-MOSFET: dùng IC Gate Driver (như IR2104/DRV8701) có tụ Bootstrap để nâng áp lái nhánh trên (High-Side) và cài Dead-Time (200–500 ns) chống chập xuyên Shoot-Through.', keys: [] },
      { id: 's12c-2', text: 'Thiết kế bus vi sai công nghiệp RS-485 & CAN Bus: gắn điện trở đầu cuối 120 Ω tại ĐÚNG 2 đầu mút đường cáp (khớp trở kháng cáp xoắn đôi), không nối nhánh rẽ dài (Stub) và đặt tụ 100nF sát IC thu phát.', keys: [] },
      { id: 's12c-3', text: 'Chọn TVS Diode bảo vệ ESD/Surge đúng chuẩn: V_RWM phải cao hơn điện áp làm việc tối đa (vd RS-485 dùng TVS bất đối xứng −7V/+12V như SM712), V_clamp thấp hơn ngưỡng chịu của IC và đặt TVS NGAY SÁT đầu nối (Connector) trước mọi thứ khác.', keys: [] }
    ],
    tip: 'Sai lầm cực phổ biến khi dùng TVS chống sét lan truyền: đặt TVS sau IC hoặc chọn TVS 5V gắn vào cổng RS-485 (vốn có dải Common-Mode −7V..+12V) → vừa cắm vào đã kẹp sập cả bus truyền thông! Luôn tra đúng V_RWM và dòng xung đỉnh I_PP.',
    actionLink: { label: 'Mở Thử thách #7: Bảo vệ Cổng RS-485 (SM712 & 120Ω)', view: 'calculators', sub: 'design:dc-rs485-tvs' },
    check: {
      q: 'Trong mạch Cầu H (H-Bridge) lái động cơ DC 24V bằng 4 MOSFET, hiện tượng "Shoot-Through" (chập xuyên nguồn) xảy ra khi nào và cách phòng tránh chuẩn là gì?',
      options: [
        'MOSFET trên và dưới mở đồng thời — cần chèn thời gian Dead-Time',
        'Động cơ quay ở tốc độ quá thấp làm dòng cảm ứng đổi chiều liên tục',
        'Nguồn công suất 24V tụt xuống 12V khiến tụ Bootstrap không nạp đủ',
        'Điện trở đầu cuối 120 Ω gây phản xạ xung PWM về chân kích Gate'
      ],
      answer: 0,
      explain: 'MOSFET cần vài chục nano-giây mới tắt hẳn. Nếu bật con đối diện ngay lập tức sẽ nối tắt 24V thẳng xuống GND gây nổ MOSFET — chèn Dead-Time (bằng phần cứng trên Gate Driver hoặc Timer PWM) giải quyết triệt để.'
    }
  },
  {
    id: 'stage-13', trackId: 'track-3', num: '13',
    title: 'Quy trình Board Bring-up & Đọc sóng Oscilloscope',
    subtitle: 'Bring-up 6 bước • Current Limit • Oscilloscope',
    duration: '35 phút',
    intuition: 'Cấp nguồn lần đầu cho bo mới về giống nổ máy xe mới lắp: đừng bao giờ đạp ga hết cỡ (cắm thẳng nguồn 5A)! Hãy đo chập bằng DMM trước, rồi bật nguồn đặt giới hạn dòng 80 mA (Current Limit) — nếu có chập, nguồn tự bóp dòng lại nên bo không bao giờ bốc khói!',
    summary: 'Bo mạch từ xưởng vừa về tay — kỹ sư chuyên nghiệp KHÔNG BAO GIỜ cắm thẳng nguồn 5V/12V! Học quy trình Bring-up 6 bước tránh khói trắng và cách đọc các dạng sóng lỗi kinh điển trên Oscilloscope.',
    steps: [
      { id: 's13-1', text: 'Bước 1–2 (Chưa cấp điện): Soi kính lúp/mắt thường tìm cầu thiếc & chiều cực Diode/Tụ/IC, rồi dùng DMM đo điện trở các đường nguồn (+12V, +5V, +3V3) xuống GND xem có bị chập (< 10Ω) không.', keys: [] },
      { id: 's13-2', text: 'Bước 3–4 (Cấp nguồn an toàn): Dùng nguồn đa năng đặt giới hạn dòng thấp (Current Limit 50–100mA), bật nguồn quan sát dòng tiêu thụ và đo kiểm lần lượt từng tầng áp.', keys: [] },
      { id: 's13-3', text: 'Bước 5–6 (Soi sóng Oscilloscope): Đặt thang AC Coupling đo Ripple nguồn (< 50mVpp), soi sườn xung I2C/SPI xem có bị bo tròn hay Ringing không, đo xung thạch anh trước khi nạp code.', keys: [] }
    ],
    tip: 'Mẹo đo Ripple nguồn bằng Oscilloscope: Tháo kẹp cá sấu dây mát dài (vốn tạo vòng thu nhiễu lớn) và dùng lò xo tiếp mát ngắn (Ground Spring) chọc thẳng vào tụ ngõ ra để đo được độ gợn sóng thực!',
    actionLink: { label: 'Mở Phòng Lab Sóng Oscilloscope & Checklist Bring-up', view: 'schematic', sub: 'mode:bench' },
    check: {
      q: 'Khi soi bus I2C 400kHz bằng Oscilloscope, bạn thấy cạnh lên (rising edge) bị uốn cong chậm hình vây cá mập và không kịp lên mức 3.3V. Nguyên nhân phổ biến nhất là gì?',
      options: [
        'Điện áp nguồn 3.3V cấp cho bus I2C vượt quá ngưỡng cho phép',
        'Đường dây GND hồi tiếp vẽ quá to làm tăng điện dung ghép lớp',
        'Tần số thạch anh ngoài của vi điều khiển thấp hơn chuẩn 8 MHz',
        'Điện trở Pull-up quá lớn kết hợp điện dung bus tạo τ = R·C dài'
      ],
      answer: 3,
      explain: 'Vì I2C chỉ kéo lên bằng điện trở Pull-up, R càng lớn thì dòng nạp điện dung ký sinh của bus càng nhỏ → cạnh lên chậm. Giảm Pull-up xuống 2.2kΩ–4.7kΩ sẽ làm xung vuông sắc nét trở lại.'
    }
  },
  {
    id: 'stage-14', trackId: 'track-3', num: '14',
    title: 'Gỡ lỗi Phần cứng (Debug), Hàn SMD & Sửa mạch thực chiến',
    subtitle: 'Logic Analyzer • Cô lập lỗi • Hàn SMD • Bodge Wire',
    duration: '30 phút',
    intuition: 'Debug phần cứng giỏi không phải đoán mò mà là "chặt đôi bài toán": kiểm tra lần lượt Nguồn → Reset → Clock → Cổng nạp → Cảm biến. Gắn sẵn vài con trở 0Ω nối giữa các khối giống van khóa nước giúp bạn tháo 1 con là biết ngay khối nào đang chập!',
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
      options: [
        'Thay thử nhiều sợi cáp USB và đổi sang cổng USB khác trên PC',
        'Đo VDD/VDDA/VCAP, kiểm tra nRST HIGH, BOOT0 LOW và dây SWD',
        'Tháo bỏ thạch anh ngoài ngay để ép MCU chạy bằng mạch RC nội',
        'Nâng nguồn cấp chân VDD lên 5V để mạch nạp dễ nhận diện chip'
      ],
      answer: 1,
      explain: 'MCU chỉ phản hồi cổng nạp SWD khi có đủ nguồn VDD/VCAP ổn định, chân nRST không bị kẹt ở 0V và dây SWDIO/SWCLK/GND nối đúng.'
    }
  },
  {
    id: 'stage-14b', trackId: 'track-3', num: '14B',
    title: 'Mạch Pin Li-ion 1S, Sạc TP4056, BMS & Power Path (USB ↔ Pin)',
    subtitle: 'Li-ion 4.2V • TP4056 • DW01A • P-MOSFET Power Path',
    duration: '35 phút',
    intuition: 'Pin Li-ion giống một vận động viên cực khỏe nhưng cực kỳ khó tính: sạc lố 4.25V hay xả tụt dưới 2.8V sẽ phồng cháy. Mạch Power Path giống van chuyển tự động: cắm USB thì USB nuôi mạch và sạc pin riêng, rút USB thì pin gánh tải ngay lập tức không chớp tắt!',
    summary: 'Hơn 80% thiết bị IoT/cầm tay chạy pin Li-ion. Nắm chắc chu trình sạc CC/CV, mạch bảo vệ BMS chống quá xả/chập và cách ghép 1 P-MOSFET + 1 Schottky tạo Power Path chuẩn an toàn.',
    steps: [
      { id: 's14b-1', text: 'Chọn điện trở R_PROG cài dòng sạc chuẩn cho TP4056/MCP73831 (thường ≤ 0.5C của dung lượng pin, vd pin 1000mAh sạc 500mA) và hiểu 2 pha sạc dòng hằng (CC) → áp hằng (CV 4.2V).', keys: [] },
      { id: 's14b-2', text: 'Trang bị mạch bảo vệ BMS (DW01A + FS8205A) cắt pin khi xả kiệt < 2.4V (±0.1V, hồi phục 3.0V), quá áp > 4.28V (±0.05V) hoặc chập tải quá dòng; chọn LDO Dropout thấp (< 0.25V): loại dòng tải khá (AP2112K: 600 mA, Iq ≈ 55 µA) hoặc siêu tiết kiệm dòng tĩnh khi Deep Sleep (XC6206/MCP1700: Iq ≈ 1–2 µA).', keys: [] },
      { id: 's14b-3', text: 'Thiết kế Power Path (1 P-MOSFET kênh P + 1 Diode Schottky + 1 trở Pull-down 100kΩ) để tránh sạc vô tận làm phồng pin khi vừa cắm sạc vừa chạy tải nặng.', keys: [] }
    ],
    tip: 'Đừng bao giờ dùng AMS1117 cho thiết bị chạy pin Li-ion 1S: vừa thiếu Dropout (cần V_in ≥ 4.5V, ngay cả khi pin 1S đầy 4.2V vẫn không đủ!), vừa ngốn dòng tĩnh Iq tới 5 mA (hút cạn pin 2000 mAh chỉ sau 2 tuần dù MCU đang ngủ Deep Sleep!).',
    actionLink: { label: 'Mở Bộ tính Thời lượng Pin Li-ion & Quỹ Công suất', view: 'calculators', sub: 'tab:power_sys' },
    check: {
      q: 'Vai trò cốt lõi của mạch Power Path (P-MOSFET + Diode Schottky) trong thiết bị chạy pin Li-ion có cổng sạc USB là gì?',
      options: [
        'Tăng điện áp pin Li-Ion từ 3.7V lên 12V để nuôi tải công suất',
        'Rút ngắn thời gian nạp đầy pin xuống còn vài phút bằng dòng lớn',
        'Tách pin khỏi tải khi cắm USB để IC sạc ngắt đúng ngưỡng C/10',
        'Thay thế hoàn toàn mạch bảo vệ quá dòng và cầu chì nhiệt PTC'
      ],
      answer: 2,
      explain: 'Không có Power Path, dòng tải gộp chung vào chân BAT khiến IC sạc tưởng pin chưa đầy và cứ ép 4.2V mãi mãi!'
    }
  },

  // ==================== TRACK 4: PCB 4-6 LỚP, SI/PI & EMC/DFM ====================
  {
    id: 'stage-15', trackId: 'track-4', num: '15',
    title: 'Stackup 4–6 Lớp, Return Current & Quy tắc Mặt phẳng Tham chiếu',
    subtitle: 'Sig-GND-PWR-Sig • Prepreg • Return Path',
    duration: '40 phút',
    intuition: 'Hãy tưởng tượng dây tín hiệu cao tần giống chiếc máy bay bay sát mặt đất, còn dòng hồi tiếp (Return Current) là cái bóng chạy dính sát ngay bên dưới nó trên lớp L2 GND! Nếu bạn cắt khe hở trên lớp GND, cái bóng phải chạy vòng rất xa và biến cả bo thành một chiếc ăng-ten phát nhiễu!',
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
      options: [
        'Chạy tập trung ngay dưới dây tín hiệu L1 để giảm điện cảm vòng',
        'Tản đều khắp toàn bộ diện tích mặt phẳng đồng của bo mạch',
        'Chạy vòng men sát mép viền cắt ngoài cùng của bo mạch 4 lớp',
        'Chỉ đi theo đường thẳng ngắn nhất về chân âm của jack nguồn'
      ],
      answer: 0,
      explain: 'Ở tần số cao, trở kháng đường hồi tiếp bị chi phối bởi cảm kháng Z ≈ jωL, nên dòng điện chọn đường ngay dưới dây tín hiệu để diện tích vòng từ trường (và độ tự cảm) nhỏ nhất.'
    }
  },
  {
    id: 'stage-16', trackId: 'track-4', num: '16',
    title: 'Thiết kế High-Speed: Trở kháng 50Ω/90Ω, Diff Pair & Length Tuning',
    subtitle: 'Impedance • USB 90Ω • Length Tuning (T+R)',
    duration: '45 phút',
    intuition: 'Tín hiệu tốc độ cao (USB, HDMI, Wi-Fi) cư xử như sóng nước trong kênh hẹp: nếu lòng kênh đột ngột rộng ra hay hẹp lại (sai trở kháng 50Ω/90Ω), sóng sẽ dội ngược lại làm nhiễu tín hiệu! Còn cặp vi sai D+/D− giống hai vận động viên chạy tiếp sức song song — phải về đích cùng lúc (ΔL nhỏ)!',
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
    id: 'stage-16b', trackId: 'track-4', num: '16B',
    title: 'Thiết kế RF & Anten Không dây (Wi-Fi / BLE / LoRa 2.4 GHz)',
    subtitle: 'Antenna Keepout • 50Ω CPWG • Pi-Matching • Via Fence',
    duration: '40 phút',
    intuition: 'Anten PCB giống chiếc loa phát sóng vô tuyến ra không trung: nếu bạn đổ đồng GND kín dưới bụng anten hoặc đặt cục pin/vỏ kim loại sát bên cạnh, sóng sẽ bị "chụp mũ" dội ngược lại làm tầm phát Wi-Fi tụt từ 50 m xuống còn chưa đầy 2 m!',
    summary: 'Hơn 70% bo IoT thương mại dùng ESP32, nRF52 hoặc LoRa. Nắm trọn 3 quy tắc vàng RF trên PCB: xóa trắng vùng Antenna Keepout mọi lớp, dẫn sóng 50Ω Coplanar Waveguide (CPWG) kèm hàng rào Via và chừa sẵn 3 pad Pi-Matching để cân chỉnh VNA.',
    steps: [
      { id: 's16b-1', text: 'Đặt module/anten PCB 2.4 GHz nhô sát mép hoặc góc bo và thiết lập vùng cấm Antenna Keepout (xóa sạch đồng, dây tín hiệu và mặt phẳng GND trên TẤT CẢ các lớp dưới bụng anten).', keys: [] },
      { id: 's16b-2', text: 'Đi đường truyền RF 50 Ω dạng Coplanar Waveguide (CPWG) ngắn nhất có thể từ chân RF IC ra anten, bọc 2 bên bằng hàng rào Via GND (Via Fence cách nhau ≤ 2 mm).', keys: [] },
      { id: 's16b-3', text: 'Luôn chừa sẵn mạng phối hợp trở kháng 3 phần tử Pi-Matching (C–L–C gói 0402, mặc định gắn 0Ω ở nhánh giữa) để tinh chỉnh suy hao phản xạ S11 < −10 dB khi vào vỏ hộp thật.', keys: [] }
    ],
    tip: 'Sai lầm phổ biến nhất khi dùng module ESP32-WROOM / nRF52: đặt phần anten PCB của module lùi vào giữa bo mạch và phủ kín đồng bên dưới! Hãy luôn cho phần đầu anten nhô ra mép bo hoặc khoét bỏ hoàn toàn nhựa FR-4/đồng bên dưới đúng theo Datasheet hãng.',
    actionLink: { label: 'Thử thách Lab PCB Bài 5: RF Keepout & RS-485 TVS', view: 'lab', sub: 'level:lvl-5' },
    check: {
      q: 'Vì sao kỹ sư RF bắt buộc phải xóa sạch đồng trên TẤT CẢ các lớp PCB (Antenna Keepout) ngay bên dưới vùng anten PCB 2.4 GHz?',
      options: [
        'Để giảm vài gam khối lượng đồng trên các thiết bị IoT cầm tay',
        'Để hạ chi phí gia công lớp đồng phủ tại xưởng sản xuất PCB',
        'Để chữ in lụa Silkscreen hiển thị tương phản rõ nét hơn trên bo',
        'Đồng dưới anten làm lệch cộng hưởng 2.4 GHz và suy giảm tầm sóng'
      ],
      answer: 3,
      explain: 'Mặt phẳng đồng sát anten phản pha sóng bức xạ và thay đổi hằng số điện môi hiệu dụng, làm lệch tần số cộng hưởng và phá hỏng hệ số đứng sóng VSWR.'
    }
  },
  {
    id: 'stage-17', trackId: 'track-4', num: '17',
    title: 'Power Integrity (PDN), Decoupling đa dải tần & Chống nhiễu EMC/EMI',
    subtitle: 'PDN • f_SRF • Via Stitching • EMC',
    duration: '35 phút',
    intuition: 'Tụ lọc giống các bình nước cứu hỏa đặt theo khoảng cách: tụ 10µF là xe bồn đầu ngõ (chứa nhiều nhưng phản ứng chậm), còn tụ 100nF vỏ nhỏ đặt sát chân chip là bình chữa cháy cầm tay dập lửa tức thì! Hàng rào Via Stitching quanh viền bo đóng vai trò lồng Faraday chặn sóng nhiễu lọt ra ngoài.',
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
      options: [
        'Tăng tính thẩm mỹ và độ cứng cơ học khi xem phối cảnh 3D',
        'Giảm trở kháng liên kết lớp GND và chặn bức xạ mép bo (EMI)',
        'Tăng độ dày tổng thể bo mạch lên 2.0 mm để chống cong vênh',
        'Thay thế hoàn toàn hệ thống tụ lọc decoupling 100 nF quanh IC'
      ],
      answer: 1,
      explain: 'Hàng rào Via khâu các mặt phẳng GND lại với nhau như một lồng Faraday phẳng, chặn sóng điện từ rò rỉ ra cạnh FR-4.'
    }
  },
  {
    id: 'stage-17b', trackId: 'track-4', num: '17B',
    title: 'EMC Tiền kiểm định (Pre-Compliance): Common-Mode Choke & Bẫy Ferrite Bead',
    subtitle: 'Common-Mode vs Differential • CMC • Ferrite Saturation • Near-Field Probe',
    duration: '35 phút',
    intuition: 'Nhiễu chạy trên dây cáp có 2 dạng: Nhiễu vi sai (chạy ngược chiều nhau như 2 làn xe) dễ dập bằng tụ X; còn Nhiễu đồng pha Common-Mode (chạy cùng chiều biến cả sợi cáp USB/nguồn thành ăng-ten khổng lồ) chỉ bị chặn đứng bởi Cuộn chặn Common-Mode Choke!',
    summary: 'Kỹ năng chữa cháy thực chiến của Senior khi sản phẩm trượt kiểm định phát xạ CE/FCC: phân biệt nhiễu Common-Mode vs Differential-Mode, chọn Common-Mode Choke, tránh bẫy bão hòa DC của Ferrite Bead và khoanh vùng nhiễu bằng Near-Field Probe.',
    steps: [
      { id: 's17b-1', text: 'Phân biệt Differential-Mode Noise (dập bằng tụ ngang đường nguồn & thu nhỏ Hot Loop) với Common-Mode Noise (chặn bằng Common-Mode Choke ngay sát đầu cáp USB/DC/AC).', keys: [] },
      { id: 's17b-2', text: 'Tránh 2 cái bẫy kinh điển của Ferrite Bead: (1) chọn dòng định mức ≥ 2× dòng tải đỉnh để không bị bão hòa lõi mất sạch trở kháng lọc, và (2) không ghép Ferrite Bead + tụ gốm ESR cực thấp mà quên kiểm tra đỉnh cộng hưởng LC!', keys: [] },
      { id: 's17b-3', text: 'Thực hành tiền kiểm định tại bàn: dùng đầu dò trường gần (Near-Field H-Probe) rà quanh cuộn cảm Buck, thạch anh và cổng cáp để tìm đỉnh tần số phát xạ trước khi mang bo lên phòng Lab kiểm định tốn hàng nghìn USD.', keys: [] }
    ],
    tip: 'Đừng bao giờ nhét Ferrite Bead vào giữa dây GND Analog và Digital một cách tùy tiện — trở kháng cao tần của Ferrite Bead sẽ ép dòng hồi tiếp chạy vòng xa và làm rớt ngay bài test ESD/EMI!',
    actionLink: { label: 'Mở Thử thách #9: Anten Wi-Fi 2.4G & Ferrite Bead', view: 'calculators', sub: 'design:dc-rf-emc' },
    check: {
      q: 'Điều gì xảy ra nếu bạn dùng một hạt lọc Ferrite Bead định mức 300 mA để lọc đường nguồn 3.3V cấp cho ESP32 phát xung đỉnh 400 mA?',
      options: [
        'Khả năng suy giảm nhiễu cao tần của hạt từ tăng lên gấp đôi',
        'Vi điều khiển ESP32 tiêu thụ ít dòng hơn nhờ điện cảm lớn',
        'Lõi từ bão hòa dòng DC làm trở kháng lọc sụt 60–80% và nóng',
        'Tần số cắt của mạch lọc nguồn dịch về 0 Hz gây dao động áp'
      ],
      answer: 2,
      explain: 'Ferrite Bead chỉ giữ được đồ thị trở kháng (vd 600 Ω @ 100 MHz) khi dòng DC nhỏ hơn nhiều so với dòng định mức — luôn chọn I_rated ≥ 2× đến 3× dòng tải đỉnh!'
    }
  },
  {
    id: 'stage-18', trackId: 'track-4', num: '18',
    title: 'DFM / DFA / DFT & Hoàn thiện Hồ sơ Sản xuất Hàng loạt (MP)',
    subtitle: 'DFM • Fiducial • Thermal Relief • PCBA BOM',
    duration: '30 phút',
    intuition: 'Thiết kế cho 1 bo hàn tay rất dễ, nhưng cho dây chuyền máy gắp 10.000 bo cần 3 thứ nhỏ mà cực kỳ đắt giá: 3 dấu ngắm Fiducial để camera máy căn tâm, cầu nhiệt Thermal Relief để linh kiện nhỏ không dựng đứng trong lò hàn, và điểm đo Testpoint để máy test kiểm bo trong 2 giây!',
    summary: 'Sự khác biệt giữa mạch "hàn tay chơi" và sản phẩm thương mại sản xuất 10.000 bo: tối ưu năng suất hàn Reflow (DFA), dễ kiểm thử tự động (DFT), và chuẩn hóa hồ sơ BOM/CPL không lỗi xưởng.',
    steps: [
      { id: 's18-1', text: 'Áp dụng DFA cho lò Reflow: bật Thermal Relief cho pad nối vùng đồng lớn (tránh hiện tượng "bia mộ" Tombstoning ở tụ/trở 0402), đặt tối thiểu 3 dấu Fiducial Mark cho máy gắp SMD.', keys: [] },
      { id: 's18-2', text: 'Áp dụng DFT: bố trí Testpoint (pad trần 1.0 mm ở 1 mặt) cho mọi mức nguồn, SWD/UART và tín hiệu chính để làm bộ đồ gá kiểm tra nhanh (Bed-of-Nails Test Jig).', keys: [] },
      { id: 's18-3', text: 'Chuẩn hóa hồ sơ PCBA hoàn chỉnh: BOM có mã hãng (MPN) + mã kho (LCSC/DigiKey) + cột DNP rõ ràng, file CPL (Pick & Place) đã kiểm tra góc xoay 0° và file PDF Assembly Drawing.', keys: [] }
    ],
    tip: 'Hiện tượng "Tombstoning" (điện trở 0402 dựng đứng một đầu sau lò Reflow) xảy ra khi 1 đầu nối vào mặt phẳng đồng rộng (tản nhiệt nhanh, thiếc chảy muộn) còn đầu kia nối dây mảnh (thiếc chảy sớm kéo đứng linh kiện). Thermal Relief giải quyết triệt để lỗi này!',
    actionLink: { label: 'Mở Checklist Xuất xưởng Pre-Fab Sign-off', view: 'lab', sub: 'mode:prefab' },
    check: {
      q: 'Tại sao khi nối một chân tụ dán 0402/0603 vào mặt phẳng đồng lớn (Polygon Pour), kỹ sư cần bật chế độ kết nối Thermal Relief (chữ thập 4 cầu đồng mỏng)?',
      options: [
        'Tránh mặt phẳng đồng hút nhiệt gây khó hàn hoặc Tombstoning',
        'Tăng điện trở nối tiếp của pad để hạn chế dòng ngắn mạch GND',
        'Giảm tổng số lỗ khoan Via cần gia công trên bo mạch nhiều lớp',
        'Tránh lớp sơn phủ xanh Solder Mask chảy tràn lên bề mặt pad'
      ],
      answer: 0,
      explain: 'Thermal Relief cân bằng tốc độ nóng chảy của thiếc ở 2 đầu pad, vừa giữ liên kết điện tốt vừa đảm bảo mối hàn ngấu đẹp.'
    }
  },
  {
    id: 'stage-19', trackId: 'track-4', num: '19',
    title: 'Tư duy Thiết kế Hệ thống: Sơ đồ khối, Power Budget & BOM',
    subtitle: 'Block Diagram • Quỹ công suất • Vòng đời NRND/EOL',
    duration: '35 phút',
    intuition: 'Kỹ sư mới thường mở Altium lên vẽ ngay từng con điện trở rồi mới tá hỏa thiếu chân MCU hoặc nguồn bị sập khi Wi-Fi phát sóng. Kỹ sư thành thạo luôn vẽ Sơ đồ khối + Bảng Quỹ công suất trên giấy trước 30 phút để thắng ngay từ khâu kiến trúc!',
    summary: 'Quy trình làm việc của Kỹ sư Phần cứng cấp Senior khi nhận 1 bài toán sản phẩm thật: từ yêu cầu chức năng → sơ đồ khối → bảng Quỹ công suất (Power Budget) → phân bổ chân MCU (Pinmux) → chọn mã linh kiện BOM sẵn hàng lâu dài.',
    steps: [
      { id: 's19-1', text: 'Vẽ Sơ đồ khối (Block Diagram) tách rõ 4 lớp: Đầu vào nguồn/Pin → Các nhánh nguồn (5V/3.3V/Analog) → Vi điều khiển & Bộ nhớ → Ngoại vi/Cảm biến/Chấp hành.', keys: [] },
      { id: 's19-2', text: 'Lập Bảng Quỹ Công suất (Power Budget): cộng tổng dòng trung bình và dòng ĐỈNH (Peak) trên từng nhánh áp, chọn IC nguồn & Adapter có biên an toàn ≥ +30–50%.', keys: [] },
      { id: 's19-3', text: 'Kiểm tra chuỗi cung ứng BOM trước khi chốt thiết kế: chỉ chọn linh kiện trạng thái Active (tránh NRND / EOL), ưu tiên dùng chung giá trị chuẩn (100nF, 10µF, 10kΩ, 4.7kΩ) để giảm số cuộn linh kiện đặt PCBA.', keys: [] }
    ],
    tip: 'Mẹo tối ưu chi phí PCBA cực đỉnh: Trên cùng 1 bo mạch, thay vì dùng 6 trị số trở khác nhau (300Ω, 330Ω, 390Ω, 4.7kΩ, 5.1kΩ, 10kΩ), hãy gom về nhóm "Basic Parts" của xưởng (vd 330Ω, 4.7kΩ, 5.1kΩ, 10kΩ) để tiết kiệm hàng chục USD phí nạp cuộn máy gắp!',
    actionLink: { label: 'Lập Bảng Quỹ Công suất & Pin Li-ion ngay', view: 'calculators', sub: 'tab:power_sys' },
    check: {
      q: 'Khi chọn mã IC cho một sản phẩm chuẩn bị sản xuất thương mại lâu dài, trạng thái nào trên DigiKey/Mouser/hãng sản xuất là cảnh báo ĐỎ không nên dùng?',
      options: [
        'Active (In Production — đang sản xuất ổn định)',
        'RoHS Compliant (đạt chuẩn không chì bảo vệ môi trường)',
        'Tape & Reel (đóng gói cuộn băng cho máy gắn chip SMT)',
        'NRND (không khuyến nghị thiết kế mới) hoặc EOL / Obsolete'
      ],
      answer: 3,
      explain: 'NRND/EOL nghĩa là hãng chuẩn bị ngừng sản xuất dòng chip đó — dễ đứt hàng và buộc phải thiết kế lại toàn bộ bo mạch!'
    }
  },
  {
    id: 'stage-19b', trackId: 'track-4', num: '19B',
    title: 'Nguồn Boost/Buck-Boost, Power Sequencing, Inrush & Mô phỏng LTspice',
    subtitle: 'Boost/Buck-Boost • Soft-Start • Supervisor • LTspice (.tran / .ac)',
    duration: '40 phút',
    intuition: 'Bật một bo có nhiều mức nguồn (1.2V Core, 1.8V, 3.3V I/O) giống khởi động động cơ máy bay — phải bật đúng thứ tự (Power Sequencing) và tăng áp êm (Soft-Start) để dòng nạp tụ không đánh sập cổng USB! Trước khi tốn tiền đặt bo, Senior luôn chạy mô phỏng miễn phí trên LTspice để "thử cháy trên máy tính trước".',
    summary: 'Hoàn thiện tư duy Senior Hardware Architect: chọn đúng Buck-Boost khi pin Li-ion cắt ngang mức 3.3V, kiểm soát dòng khởi động Inrush Current bằng Load Switch/Soft-Start, dùng IC Voltage Supervisor chống treo Brown-Out và kiểm chứng mạch bằng LTspice (.tran, .ac Bode, .step Monte Carlo).',
    steps: [
      { id: 's19b-1', text: 'Chọn kiến trúc nguồn nâng cao: dùng Buck-Boost (vd TPS63020) khi điện áp pin Li-ion (3.0–4.2V) dao động băng ngang mức ra 3.3V; lưu ý Boost có RHP Zero nên băng thông hồi tiếp chậm hơn Buck và vòng Hot Loop nằm ở nhánh ngõ ra (Diode/MOSFET ↔ C_out).', keys: [] },
      { id: 's19b-2', text: 'Kiểm soát Power Sequencing & Inrush Current: giới hạn tụ đầu vào cổng USB ≤ 10 µF (tránh sập VBUS khi cắm nóng), nối chân Power Good (PGOOD) tầng trước sang Enable (EN) tầng sau và thêm Voltage Supervisor + External Watchdog cho hệ thống chạy 24/7.', keys: [] },
      { id: 's19b-3', text: 'Quy trình mô phỏng SPICE miễn phí (LTspice / KiCad ngspice): chạy .tran kiểm tra vọt áp khởi động/Flyback, chạy .ac kiểm tra biểu đồ Bode & Phase Margin Op-Amp, chạy .step param kiểm tra sai số Worst-Case trước khi chốt sơ đồ!', keys: [] }
    ],
    tip: 'Quy tắc chuẩn USB 2.0/3.0 hay bị quên nhất: tổng điện dung nối trực tiếp sau VBUS KHÔNG ĐƯỢC vượt quá 10 µF! Nếu mạch bạn cần tụ 100 µF, hãy đặt một IC Load Switch có Soft-Start ở giữa để hạn dòng Inrush Current khi cắm cáp.',
    actionLink: { label: 'Mở Thử thách #10: Tổng hợp Kiến trúc Hệ thống từ Spec', view: 'calculators', sub: 'design:dc-sys-spec' },
    check: {
      q: 'Vì sao tiêu chuẩn USB quy định tổng điện dung nối trực tiếp trên đường VBUS không nên vượt quá 10 µF nếu không có mạch hạn dòng Soft-Start / Load Switch?',
      options: [
        'Vì tụ dung lượng > 10 µF không sản xuất cho mức áp 5V DC',
        'Tụ trống hút dòng nạp Inrush lớn làm sụt áp hoặc ngắt cổng USB',
        'Vì tụ lọc đầu vào quá lớn gây đảo cực tính trên hai dây nguồn',
        'Vì tụ dung lượng lớn làm méo biên độ tín hiệu vi sai D+/D−'
      ],
      answer: 1,
      explain: 'I_inrush = C · dV/dt; tụ 100 µF nạp trực tiếp từ 5V tạo xung dòng hàng chục Ampe gây sụt VBUS và đánh lửa đầu cắm USB — IC Load Switch có Soft-Start mở dòng tăng êm trong vài ms sẽ xử lý gọn gàng.'
    }
  }
];

export const CAPSTONE_PROJECTS = [
  {
    id: 'cap-0',
    trackId: 'track-0',
    badge: 'CAPSTONE 0 • TRACK 0 (NHẬP MÔN)',
    title: 'Bộ mạch Breadboard đầu tay: LED, Nút nhấn & Đọc mã linh kiện',
    spec: 'Vượt qua 100% nỗi sợ điện tử trong 1 buổi tối: tự tay chạy mô phỏng mạch sống không cháy LED, giải mã đúng 5 linh kiện thật và hiểu hoàn toàn cách nối dây trên Breadboard.',
    toolRubric: 'Công cụ thực hành: Đồng hồ vạn năng số (DMM) + Breadboard 830 lỗ. Tiêu chí đạt: đo đúng áp rơi LED (~2V) + áp rơi trở (~3V) = 5V và nút nhấn Pull-up đổi 3.3V ↔ 0V sạch sẽ.',
    checklist: [
      { id: 'c0-1', text: 'Tự tính và chỉnh được mạch 5V + LED sáng an toàn (8–12 mA) trong Phòng Thí nghiệm Mạch Sống.' },
      { id: 'c0-2', text: 'Đọc không cần tra bảng 3 mã kinh điển: trở SMD 103 (10kΩ), 472 (4.7kΩ) và tụ gốm 104 (100nF = 0.1µF).' },
      { id: 'c0-3', text: 'Phân biệt chính xác mắc nối tiếp (chia áp) vs song song (giảm trở) và cách các lỗ Breadboard nối nhau.' },
      { id: 'c0-4', text: 'Hiểu rõ mạch nút nhấn Pull-up: nhả nút = HIGH (3.3V), bấm nút = LOW (0V).' }
    ]
  },
  {
    id: 'cap-1',
    trackId: 'track-1',
    badge: 'CAPSTONE 1 • TRACK 1',
    title: 'Mạch Nguồn LED, Đo áp Pin ADC & MOSFET Quạt 12V',
    spec: 'Thiết kế & tính tay đầy đủ giá trị linh kiện (chuẩn E24), công suất tỏa nhiệt và kiểm chứng bằng DMM/mô phỏng cho mạch đọc điện áp pin 12V vào ADC 3.3V + điều khiển quạt 12V/0.5A bằng GPIO 3.3V.',
    toolRubric: 'Công cụ thực hành: LTspice miễn phí (chạy .tran kiểm tra dòng Gate MOSFET & xung Flyback khi tắt tải cảm) + tự lắp mạch thật trên Breadboard.',
    checklist: [
      { id: 'c1-1', text: 'Tính cầu phân áp 12V → ≤ 3.0V có trở kháng nguồn R_th ≤ 10 kΩ (đạt chuẩn STM32 ADC).' },
      { id: 'c1-2', text: 'Chọn điện trở hạn dòng LED chuẩn E24 và kiểm tra công suất P_R < 50% định mức gói 0603.' },
      { id: 'c1-3', text: 'Chọn N-MOSFET Logic-Level có thông số R_DS(on) cam kết rõ tại V_GS = 2.5V–3.3V (không chỉ nhìn V_GS(th) ≤ 2.0V), thêm R_gate 100Ω, R_pulldown 10kΩ và Diode Flyback 1N5819.' },
      { id: 'c1-4', text: 'Hoàn thành 100% các chặng Track 1 và tự tin giải thích dòng chảy mạch không cần nhìn ghi chú.' }
    ]
  },
  {
    id: 'cap-2',
    trackId: 'track-2',
    badge: 'CAPSTONE 2 • TRACK 2',
    title: 'Bo Phát triển 2 Lớp USB-C → LDO 3.3V → STM32/ESP32',
    spec: 'Tự tạo dự án Altium/KiCad hoàn chỉnh cho bo vi điều khiển 2 lớp kích thước 50×35 mm: cấp nguồn USB-C (2 trở CC 5.1kΩ), cầu chì PTC, ổn áp 3.3V, LED nguồn, nút Reset RC, cổng nạp SWD và header I2C.',
    toolRubric: 'Công cụ thực hành: Altium Designer hoặc KiCad 8/9 thật. Tiêu chí đạt: chạy ERC 0 lỗi, DRC 0 lỗi, xuất Gerber upload kiểm tra 3D Viewer trên JLCPCB/PCBWay và đặt in bo thật đầu tiên!',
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
    title: 'Bo Nguồn xung Buck 12V→5V + Pin Li-ion Power Path + Bring-up',
    spec: 'Thiết kế bo điều khiển tải công suất 2A sử dụng IC Buck (TPS54302/MP1584), khuếch đại trở Shunt 50mΩ bằng Op-Amp Rail-to-Rail vào ADC, tùy chọn Pin Li-ion 1S Power Path và thực hiện đủ quy trình Bring-up 6 bước.',
    toolRubric: 'Công cụ thực hành: LTspice (.ac Bode mạch lọc RC/Op-Amp) + Altium/KiCad thật + Logic Analyzer 24MHz/PulseView. Tiêu chí đạt: đo Ripple < 50 mVpp, nhiệt T_J < 85°C và giải mã sạch gói tin I2C/RS-485.',
    checklist: [
      { id: 'c3-1', text: 'Tính đúng cuộn cảm Buck L (I_sat ≥ 1.3 × I_peak), tụ ngõ vào/ra X7R và trở hồi tiếp FB chuẩn E24.' },
      { id: 'c3-2', text: 'Kiểm tra nhiệt T_J của mọi linh kiện công suất < 100°C và tối ưu diện tích vòng Hot Loop nhỏ gọn.' },
      { id: 'c3-3', text: 'Trang bị đầy đủ bảo vệ chống ngược cực, TVS ESD ở ngõ vào và Power Path nếu dùng pin Li-ion.' },
      { id: 'c3-4', text: 'Thực hiện Bring-up an toàn: đo thông mạch trước cấp điện, đặt Current Limit và đo Ripple ngõ ra < 50mVpp.' }
    ]
  },
  {
    id: 'cap-4',
    trackId: 'track-4',
    badge: 'CAPSTONE 4 • TRACK 4 (SENIOR MASTERY)',
    title: 'Bo 4 Lớp Thương mại (USB 90Ω + RF 2.4G + RS-485 + Power Budget)',
    spec: 'Thiết kế bo sản phẩm hoàn chỉnh 4 lớp theo Stackup JLC04161H-3313: lập Power Budget & Sơ đồ khối từ Spec trước, ESP32/STM32, USB 90Ω + TVS đi thẳng, Anten Keepout + Pi-Matching, RS-485 SM712/120Ω, Fiducial, Testpoint và hồ sơ PCBA tối ưu BOM.',
    toolRubric: 'Công cụ thực hành: Altium/KiCad 4 lớp + LTspice Monte Carlo Worst-Case + Checklist Pre-Fab 12 tiêu chí. Tiêu chí đạt: 100% linh kiện Active có Second-Source, hồ sơ Gerber/BOM/CPL sẵn sàng sản xuất lô 1.000+ bo.',
    checklist: [
      { id: 'c4-1', text: 'Lập hoàn chỉnh Sơ đồ khối + Bảng Quỹ công suất (+30% biên an toàn) và kiểm tra 100% linh kiện Active + Second-Source.' },
      { id: 'c4-2', text: 'Cấu hình Layer Stack Manager (D+K) theo JLC04161H-3313, giữ L2 Solid GND dưới USB 90Ω và xóa đồng Antenna Keepout.' },
      { id: 'c4-3', text: 'Rải Via Stitching quanh viền bo, bật Thermal Relief cho pad dán SMD, kiểm tra Ferrite Bead & Worst-Case ±1%.' },
      { id: 'c4-4', text: 'Hoàn thiện gói sản xuất PCBA (Gerber, Drill, BOM có MPN/LCSC, CPL đã soát góc xoay, Assembly PDF) đạt 12/12 Pre-Fab.' }
    ]
  }
];

// Real-World At-Home Bench Companion (~300k VND Starter Kit + 6 Hands-on Experiments)
export const BENCH_COMPANION = {
  kitTitle: 'Bộ Đồ nghề Tự học tại nhà (~300.000đ — Đủ từ Cấp 0 đến Cấp 3)',
  kitItems: [
    { name: 'Đồng hồ vạn năng số (DMM)', cost: '~120k', note: 'Có thang đo V DC, Ω, Thông mạch (bíp) và đo Diode (vd XL830L / ANENG AN8002).' },
    { name: 'Breadboard 830 lỗ + Dây cắm đực-đực', cost: '~45k', note: 'Cắm thử mọi mạch LED, cầu phân áp, nút nhấn, MOSFET không cần hàn.' },
    { name: 'Túi linh kiện cơ bản (R, C, LED, Nút, 1N5819, AO3400/2N2222)', cost: '~65k', note: 'Chọn combo điện trở (100Ω, 330Ω, 1k, 4.7k, 10k), tụ 104 & 10µF, LED.' },
    { name: 'Bo STM32F103 BluePill hoặc ESP32 + cáp USB', cost: '~75k', note: 'Thực hành cấp nguồn, đo mức logic 0/1, đọc ADC và giao tiếp I2C thật.' },
    { name: 'Nâng cấp Cấp 2–3: Mỏ hàn + Flux + Logic Analyzer 8 kênh', cost: '~250k', note: 'Logic Analyzer 24MHz (~130k) bắt gói I2C/SPI/UART cực đã bằng phần mềm PulseView miễn phí!' }
  ],
  labs: [
    { id: 'bl-1', track: 'Cấp 0', title: 'Đo áp Pin & Cắm mạch LED 330Ω trên Breadboard', desc: 'Dùng DMM đo điện áp 5V USB, đo áp rơi trên LED (~2V) và trên điện trở (~3V) → thấy tận mắt KVL (2V + 3V = 5V)!' },
    { id: 'bl-2', track: 'Cấp 0–1', title: 'Thực hành Mạch Cầu phân áp & Nút nhấn Pull-up', desc: 'Cắm 2 trở 10kΩ nối tiếp vào 5V, đo điểm giữa đúng 2.5V. Cắm nút nhấn Pull-up 10kΩ xem DMM nhảy từ 3.3V xuống 0.0V khi bấm.' },
    { id: 'bl-3', track: 'Cấp 1', title: 'Lắp mạch MOSFET kích tải 12V (hoặc LED công suất)', desc: 'Chạm dây điều khiển chân Gate sang 3.3V rồi về 0V (nhớ gắn trở Pull-down 10kΩ), đo sụt áp cực nhỏ giữa D–S khi dẫn.' },
    { id: 'bl-4', track: 'Cấp 2', title: 'Đặt gia công bo PCB 2 lớp đầu tay (5 bo chỉ ~$2–$5)', desc: 'Xuất Gerber từ Altium/KiCad, tải lên JLCPCB/PCBWay xem bản preview, đặt bo về và tự tay hàn hoàn thiện + kiểm tra thông mạch.' },
    { id: 'bl-5', track: 'Cấp 3', title: 'Soi gói tin I2C/UART bằng Logic Analyzer & PulseView', desc: 'Nối 3 dây SDA, SCL, GND vào Logic Analyzer, xem từng byte địa chỉ cảm biến và thử đổi trở Pull-up xem thay đổi.' },
    { id: 'bl-6', track: 'Cấp 3–4', title: 'Thực hành Board Bring-up 6 bước trên bo mạch tự thiết kế', desc: 'Đo Ω nguồn-GND trước → cấp nguồn giới hạn dòng → kiểm tra nhiệt → đo kiểm áp & nạp firmware Blink chạy thành công!' }
  ]
};

// ==================== V7: 3-PACE ADAPTIVE SELF-STUDY PLANS (12W / 6M / 12M SENIOR) ====================
export const STUDY_PLAN_12W = [
  { weeks: 'Tuần 1–2', trackId: 'track-0', badge: 'Cấp 0', title: 'Phá băng Mất gốc & Thực hành Breadboard', goal: 'Hoàn thành Chặng 00A–00D, chơi hết Mạch Sống cơ bản, giải mã 103/104/vạch màu và cắm 2 mạch thật đầu tay.' },
  { weeks: 'Tuần 3–4', trackId: 'track-1', badge: 'Cấp 1', title: 'Vững Điện tử, PWM, Giao tiếp & Đọc Datasheet', goal: 'Hoàn thành Chặng 01, 01B, 02–04; vượt qua Thử thách #1, #2 và đọc hiểu Mạch Mẫu #1 (LDO + STM32).' },
  { weeks: 'Tuần 5–6', trackId: 'track-2', badge: 'Cấp 2', title: 'Làm chủ Altium / KiCad & PCB 2 Lớp (Bo đầu tay)', goal: 'Hoàn thành Chặng 05–09; đạt ≥ 85 điểm Lab Bài 1 & 2; thuộc 20 phím tắt và đặt in bo 2 lớp đầu tiên.' },
  { weeks: 'Tuần 7–8', trackId: 'track-3', badge: 'Cấp 3 (Phần 1)', title: 'Analog Bode, Buck, 220V AC & RS-485/H-Bridge', goal: 'Hoàn thành Chặng 10–12C; chạy Lab Lọc RC Bode; vượt qua Lab Bài 3 (Hot Loop) và Thử thách #3–#7.' },
  { weeks: 'Tuần 9–10', trackId: 'track-3', badge: 'Cấp 3 (Phần 2)', title: 'Pin Li-ion Power Path, Bring-up & Debug Thực chiến', goal: 'Hoàn thành Chặng 13–14B; phá đảo 8/8 Săn lỗi Sơ đồ + 5/5 Duyệt lỗi PCB; ôn sạch hàng đợi SRS.' },
  { weeks: 'Tuần 11–12', trackId: 'track-4', badge: 'Cấp 4 (Senior)', title: 'PCB 4L High-Speed, RF 2.4G, EMC, Worst-Case & Hệ thống', goal: 'Hoàn thành Chặng 15–19B, Lab Bài 4 & 5 (USB 90Ω + RF Keepout), Thử thách #8–#10 và 12/12 Pre-Fab!' }
];

export const STUDY_PLANS = {
  bootcamp_12w: {
    id: 'bootcamp_12w',
    label: 'Cấp tốc 12 Tuần',
    effort: '2–3 giờ/ngày (Toàn thời gian / Đã có nền)',
    desc: 'Tốc độ Bootcamp tập trung cao độ, đi trọn 30 chặng + 10 Thử thách + 5 Lab PCB trong 3 tháng.',
    phases: STUDY_PLAN_12W
  },
  standard_6m: {
    id: 'standard_6m',
    label: 'Chuẩn 6 Tháng (Khuyên dùng)',
    effort: '45–60 phút/ngày (Mất gốc / Sinh viên / Đi làm)',
    desc: 'Nhịp học bền vững cho người bắt đầu từ số 0, có thời gian tiêu hóa kiến thức, ôn SRS và tự đặt 2 bo PCB thật.',
    phases: [
      { weeks: 'Tháng 1', trackId: 'track-0', badge: 'Cấp 0', title: 'Phá băng Mất gốc & Bộ đồ nghề 300k', goal: 'Xong Chặng 00A–00D, làm chủ DMM & Breadboard, cắm thành công mạch LED, Cầu phân áp và Nút nhấn Pull-up thật.' },
      { weeks: 'Tháng 2', trackId: 'track-1', badge: 'Cấp 1', title: 'Điện tử nền tảng, MOSFET, PWM & Datasheet', goal: 'Xong Chặng 01–04, Thử thách #1–#2, đọc trọn Mạch Mẫu #1–#2 và chạy mô phỏng LTspice đầu tay.' },
      { weeks: 'Tháng 3', trackId: 'track-2', badge: 'Cấp 2 (Bo thật #1)', title: 'Altium / KiCad 2 Lớp & Đặt bo PCB đầu tay', goal: 'Xong Chặng 05–09, Lab Bài 1–2, 8/8 Săn lỗi Sơ đồ, tự vẽ & đặt in bo STM32/ESP32 2 lớp trên JLCPCB.' },
      { weeks: 'Tháng 4', trackId: 'track-3', badge: 'Cấp 3A', title: 'Analog Bode, Nguồn Buck, 220V AC & Công nghiệp', goal: 'Xong Chặng 10–12C, Lab Bài 3, Thử thách #3–#7, nắm chắc lọc RC Bode, Hot Loop, Creepage và RS-485.' },
      { weeks: 'Tháng 5', trackId: 'track-3', badge: 'Cấp 3B (Bo thật #2)', title: 'Pin Li-ion Power Path, Bring-up & Debug', goal: 'Xong Chặng 13–14B, tự đặt & hàn bo nguồn Buck/Li-ion thật, thực hành Bring-up 6 bước + Logic Analyzer.' },
      { weeks: 'Tháng 6', trackId: 'track-4', badge: 'Cấp 4', title: 'PCB 4 Lớp, RF 2.4G, EMC & Xuất xưởng PCBA', goal: 'Xong Chặng 15–19B, Lab Bài 4–5, Thử thách #8–#10, đạt ≥ 85% trên cả 6 trục Radar & 12/12 Pre-Fab.' }
    ]
  },
  senior_12m: {
    id: 'senior_12m',
    label: 'Chuyên sâu Senior 12 Tháng',
    effort: '1 giờ/ngày + 3 Dự án Phần cứng Thật (Rev A → Rev B)',
    desc: 'Lộ trình rèn năng lực Senior thực chiến: kết hợp toàn bộ kiến thức từ nền tảng đến chuyên sâu với 3 vòng lặp thiết kế – đặt bo – đo đạc – sửa lỗi thương mại.',
    phases: [
      { weeks: 'Quý 1 (Tháng 1–3)', trackId: 'track-1', badge: 'Nền tảng + Bo 2L', title: 'Từ Mất gốc → Tự đặt & Hàn sống Bo 2 Lớp #1', goal: 'Hoàn thành Track 0–2 (bật chế độ Kỷ luật mở cấp), vượt qua Lab 1–2 và hàn sống bo STM32/ESP32 đầu tiên.' },
      { weeks: 'Quý 2 (Tháng 4–6)', trackId: 'track-3', badge: 'Analog + Power + Bo #2', title: 'Nguồn xung Buck, Pin Li-ion, Analog & Debug', goal: 'Hoàn thành Track 3, mô phỏng LTspice (.tran/.ac), đặt bo Buck + Li-ion + RS-485 thật và tự đo Ripple/I2C/RS-485.' },
      { weeks: 'Quý 3 (Tháng 7–9)', trackId: 'track-4', badge: '4L High-Speed + RF', title: 'Thiết kế Bo 4 Lớp Thương mại (USB 90Ω + RF 2.4G)', goal: 'Hoàn thành Chặng 15–17B, Lab 4–5, Thử thách #8–#9; đặt bo 4 lớp thật theo Stackup JLC-3313 & tự test tầm sóng RF.' },
      { weeks: 'Quý 4 (Tháng 10–12)', trackId: 'track-4', badge: 'Senior Mastery (Rev B)', title: 'Tối ưu EMC, Second-Source BOM & Sản xuất Lô nhỏ', goal: 'Hoàn thành Chặng 18–19B, Thử thách #10, sửa bản Rev A → Rev B, đặt PCBA lắp máy 10–50 bo & hoàn thiện hồ sơ MP.' }
    ]
  }
};

// ==================== V5-V7: REAL-WORLD PRE-FAB SIGN-OFF CHECKLIST (12 POINTS) ====================
export const PREFAB_CHECKLIST = [
  { id: 'pf-1', group: 'Schematic & ERC', text: 'Đã chạy Validate/ERC đạt 0 lỗi; không có chân Input thả nổi, không trùng tên Net khác khối.' },
  { id: 'pf-2', group: 'Schematic & ERC', text: 'Đã kiểm tra cực tính 100% linh kiện (USB-C CC 5.1kΩ, Diode, LED, Tụ hóa, Pinout chân 1-2-3 MOSFET/LDO).' },
  { id: 'pf-3', group: 'Schematic & ERC', text: 'Tụ gốm nguồn chọn đúng điện môi X5R/X7R với V_rated ≥ 2× V_mạch (chống DC Bias); LDO/MOSFET đã tính nhiệt T_J < 100°C.' },
  { id: 'pf-4', group: 'Footprint & 3D', text: 'Đã kiểm tra 100% Footprint theo Datasheet (đặc biệt USB, IC QFN/LQFP, Connector) & in tỉ lệ 1:1 ra giấy A4 ướm thử.' },
  { id: 'pf-5', group: 'Footprint & 3D', text: 'Đã soi 3D (phím 3 & V+B): không va chạm cơ khí với vỏ hộp, lỗ bắt ốc, đầu cắm USB không bị tụ cao chắn.' },
  { id: 'pf-6', group: 'Footprint & 3D', text: 'Đã chia lưới cửa sổ Paste Mask (50–70%) cho Exposed Thermal Pad của IC QFN và đặt đủ mảng Thermal Via.' },
  { id: 'pf-7', group: 'Routing & SI/PI', text: 'Tụ Decoupling 100nF đặt sát chân VDD/GND (< 5 mm); Thạch anh đặt sát OSC_IN/OUT không có dây nguồn xung cắt ngang.' },
  { id: 'pf-8', group: 'Routing & SI/PI', text: 'Dây nguồn công suất đạt chuẩn bề rộng IPC-2221; vòng Hot Loop nguồn Buck thu gọn tối đa; mặt phẳng GND liền mạch.' },
  { id: 'pf-9', group: 'Routing & SI/PI', text: 'Không có dây High-Speed (USB/SPI/Clock) chạy cắt ngang khe L2 GND; cặp vi sai đã kiểm tra trở kháng, RF Antenna Keepout sạch đồng.' },
  { id: 'pf-10', group: 'DFM / PCBA', text: 'Đã bật Thermal Relief cho pad SMD nối vùng đồng lớn; đã chạy Repour All (T+G+A) và DRC (T+D+R) đạt 0 lỗi.' },
  { id: 'pf-11', group: 'DFM / PCBA', text: 'Đã kiểm tra Silkscreen (không in chữ đè lên Pad hàn), có dấu chấm Pin 1 rõ ràng và 3 dấu Fiducial nếu đặt hàn PCBA.' },
  { id: 'pf-12', group: 'Hồ sơ Xuất xưởng', text: 'Đã mở kiểm tra trực quan file Gerber RS-274X + NC Drill + BOM (Active + Second-Source) + CPL trên trình xem Gerber độc lập.' }
];


