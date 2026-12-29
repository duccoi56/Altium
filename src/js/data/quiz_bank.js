// AltiumLab v12.0 — 7-Axis Competency Assessment Bank (150 Tiered Questions, Balanced A/B/C/D)

export const QUIZ_AXES = [
  {
    "id": "all",
    "label": "Tất cả chuyên đề"
  },
  {
    "id": "basics",
    "label": "Điện tử nền tảng"
  },
  {
    "id": "schematic_ds",
    "label": "Đọc mạch & Datasheet"
  },
  {
    "id": "pcb_2l",
    "label": "Altium & PCB 2 lớp"
  },
  {
    "id": "analog_power",
    "label": "Analog & Nguồn Buck"
  },
  {
    "id": "bringup_debug",
    "label": "Bring-up & Debug"
  },
  {
    "id": "si_pi_4l",
    "label": "SI/PI, 4 lớp & DFM"
  }
];

export const QUIZ_QUESTIONS = [
  {
    "id": "q-b1",
    "track": "track-1",
    "axis": "basics",
    "bloom": "remember",
    "q": "Trước khi dùng Đồng hồ vạn năng (DMM) đo thông mạch hoặc điện trở (Ω) giữa VCC và GND trên bo mạch mới hàn, yêu cầu bắt buộc là gì?",
    "options": [
      "Ngắt hoàn toàn nguồn điện và xả tụ lớn trên mạch",
      "Cấp nguồn 5V để đo chính xác hơn",
      "Cắm que đỏ vào lỗ 10A",
      "Bật nguồn lên mức dòng tối đa"
    ],
    "answer": 0,
    "explain": "Thang đo Ω / thông mạch tự bơm dòng thử từ pin đồng hồ; đo khi mạch đang có điện sẽ sai lệch hoặc làm hỏng DMM."
  },
  {
    "id": "q-b2",
    "track": "track-1",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Mạch báo nguồn dùng nguồn +5V, LED đỏ có áp rơi thuận V_f = 2.0V, muốn dòng qua LED khoảng 10 mA. Giá trị điện trở hạn dòng chuẩn E24 phù hợp nhất là?",
    "options": [
      "30 Ω",
      "300 Ω (hoặc 330 Ω)",
      "3.3 kΩ",
      "10 kΩ"
    ],
    "answer": 1,
    "explain": "R = (V_CC − V_f) / I = (5.0 − 2.0) / 0.01A = 300 Ω (chọn 300Ω hoặc 330Ω chuẩn E24 đều rất an toàn)."
  },
  {
    "id": "q-b3",
    "track": "track-1",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Cầu phân áp đo áp pin 12V vào ADC 3.3V dùng R1 = 30 kΩ (trên) và R2 = 10 kΩ (dưới). Điện áp V_out và trở kháng Thevenin R_th tại nút ADC lần lượt là?",
    "options": [
      "V_out = 3.0V, R_th = 40 kΩ",
      "V_out = 4.0V, R_th = 40 kΩ",
      "V_out = 3.0V, R_th = 7.5 kΩ",
      "V_out = 9.0V, R_th = 7.5 kΩ"
    ],
    "answer": 2,
    "explain": "V_out = 12 × 10/(30+10) = 3.0V (≤ 3.3V an toàn). R_th = (30×10)/(30+10) = 7.5 kΩ (≤ 10kΩ chuẩn cho STM32 ADC)."
  },
  {
    "id": "q-b4",
    "track": "track-1",
    "axis": "basics",
    "bloom": "analyze",
    "q": "Một điện trở dán 0603 (định mức 1/10W = 100 mW) phải gánh dòng 50 mA và điện áp rơi trên nó là 4V. Điều gì sẽ xảy ra?",
    "options": [
      "Hoạt động mát mẻ bình thường",
      "Dòng điện tự ngắt về 0",
      "Điện trở tự giảm xuống 0Ω",
      "Công suất đốt P = 200 mW gấp đôi định mức 0603 → điện trở quá nhiệt và cháy đen"
    ],
    "answer": 3,
    "explain": "P = V × I = 4V × 0.05A = 0.2W = 200 mW, vượt gấp đôi định mức 100 mW của 0603. Phải nâng lên gói 1206 (250 mW) hoặc 2512 (1W)."
  },
  {
    "id": "q-b5",
    "track": "track-1",
    "axis": "basics",
    "bloom": "remember",
    "q": "Sự khác biệt cơ bản giữa BJT (NPN) và MOSFET kênh N khi dùng làm công tắc đóng cắt là gì?",
    "options": [
      "BJT điều khiển bằng dòng cực Base (cần R_B); MOSFET điều khiển bằng điện áp V_GS (gần như không tốn dòng tĩnh)",
      "MOSFET chỉ dùng cho dòng AC",
      "BJT không bao giờ có áp rơi V_CE",
      "Hai linh kiện hoàn toàn giống nhau"
    ],
    "answer": 0,
    "explain": "BJT cần dòng kích I_B liên tục; MOSFET điều khiển bằng điện trường tại chân Gate nên dòng tĩnh gần như bằng 0 và R_DS(on) rất thấp."
  },
  {
    "id": "q-b6",
    "track": "track-1",
    "axis": "basics",
    "bloom": "analyze",
    "q": "Vì sao khi nối 2 bo mạch riêng nguồn (vd Arduino nối với driver động cơ 12V) lại BẮT BUỘC phải nối chung dây GND (Common Ground)?",
    "options": [
      "Để làm tăng điện áp lên 17V",
      "Để hai bo mạch có chung điểm mốc tham chiếu 0V và khép kín vòng dòng cho tín hiệu điều khiển",
      "Để tiết kiệm dây dẫn",
      "Chỉ cần nối nếu dùng điện AC"
    ],
    "answer": 1,
    "explain": "Điện áp luôn là hiệu điện thế tương đối. Không có GND chung thì bo nhận không xác định được mức 0V/3.3V từ bo phát."
  },
  {
    "id": "q-b7",
    "track": "track-1",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Mạch trễ Reset RC gồm R = 10 kΩ và C = 100 nF có hằng số thời gian τ = R × C và tần số cắt lọc thông thấp f_c xấp xỉ bằng bao nhiêu?",
    "options": [
      "τ = 10 ms, f_c ≈ 16 Hz",
      "τ = 0.1 ms, f_c ≈ 1.59 kHz",
      "τ = 1.0 ms, f_c ≈ 159 Hz",
      "τ = 100 ms, f_c ≈ 1.6 Hz"
    ],
    "answer": 2,
    "explain": "τ = 10×10³ × 100×10⁻⁹ = 10⁻³ s = 1.0 ms. Tần số cắt f_c = 1 / (2π × 10⁻³) ≈ 159.15 Hz."
  },
  {
    "id": "q-b8",
    "track": "track-1",
    "axis": "basics",
    "bloom": "remember",
    "q": "Chân Input của vi điều khiển ở trạng thái \"Floating\" (thả nổi không nối nguồn hay đất) sẽ gây ra hiện tượng gì?",
    "options": [
      "Luôn đọc chắc chắn mức 0",
      "Tự động chuyển sang chế độ I2C",
      "Làm cháy nguồn 3.3V",
      "Thu nhiễu điện từ như ăng-ten khiến MCU đọc nhảy loạn lúc 0 lúc 1"
    ],
    "answer": 3,
    "explain": "Ngõ vào CMOS có trở kháng cực cao nên dễ bị nhiễu tĩnh điện kéo nhảy mức logic. Luôn dùng điện trở Pull-up hoặc Pull-down."
  },
  {
    "id": "q-b9",
    "track": "track-1",
    "axis": "basics",
    "bloom": "analyze",
    "q": "Tại sao tụ gốm 10µF/6.3V loại điện môi Y5V không nên dùng để lọc đường nguồn 5V?",
    "options": [
      "Vì hiệu ứng DC Bias và điện môi Y5V làm dung lượng thực tế suy giảm tới 70–80%",
      "Vì điện áp 5V làm nổ tụ ngay lập tức",
      "Vì tụ gốm không lọc được nhiễu cao tần",
      "Vì tụ Y5V có cực tính âm dương"
    ],
    "answer": 0,
    "explain": "Tụ gốm Class II/III giảm điện dung mạnh khi áp DC sát V_rated. Luôn chọn X5R/X7R có V_rated ≥ 2× V_mạch (≥ 16V cho nguồn 5V)."
  },
  {
    "id": "q-b10",
    "track": "track-1",
    "axis": "basics",
    "bloom": "remember",
    "q": "Khi đo dòng điện tiêu thụ của một mạch LED bằng DMM, ta phải mắc 2 que đo của đồng hồ theo cách nào?",
    "options": [
      "Mắc song song với nguồn pin",
      "Cắt hở một nhánh dây và mắc NỐI TIẾP đồng hồ vào vòng mạch",
      "Chạm 1 que vào GND và 1 que để trống",
      "Chuyển sang thang đo điện trở Ω"
    ],
    "answer": 1,
    "explain": "Ampe kế có nội trở rất nhỏ nên bắt buộc mắc nối tiếp để toàn bộ dòng điện chạy qua nó; mắc song song vào nguồn sẽ gây ngắn mạch!"
  },
  {
    "id": "q-sd1",
    "track": "track-1",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Khi vẽ Schematic trên Altium, thao tác nhanh nhất để làm nổi bật toàn bộ các chân thuộc cùng 1 Net xuyên suốt các trang là gì?",
    "options": [
      "Nhấn Shift + S",
      "Nhấn Ctrl + M",
      "Nhấn Alt + Click lên dây Net đó",
      "Nhấn Space"
    ],
    "answer": 2,
    "explain": "Alt + Click highlight toàn bộ Net đó trên mọi trang Schematic giúp truy vết nguồn/tín hiệu cực nhanh."
  },
  {
    "id": "q-sd2",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Trên sơ đồ nguyên lý Altium, tại sao hai đầu của cầu chì F1 (hoặc điện trở R1) KHÔNG ĐƯỢC gán chung cùng một Net Label?",
    "options": [
      "Vì cầu chì không cần nối Net",
      "Vì Altium không cho gõ chữ giống nhau",
      "Chỉ để sơ đồ đẹp hơn",
      "Vì Altium sẽ biên dịch nối tắt (short) 2 đầu linh kiện với nhau trên PCB, vô hiệu hóa hoàn toàn cầu chì/điện trở"
    ],
    "answer": 3,
    "explain": "Mọi dây mang cùng tên Net Label sẽ được nối điện thành 1 nút duy nhất, bỏ qua hoàn toàn linh kiện nối tiếp nằm giữa chúng."
  },
  {
    "id": "q-sd3",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Vì sao bus I2C (SDA và SCL) bắt buộc phải có điện trở kéo lên (Pull-up 2.2kΩ–4.7kΩ) nối lên +3V3 trên Schematic?",
    "options": [
      "Vì ngõ ra I2C kiểu Open-Drain chỉ tự kéo dây xuống 0V (GND), không tự đẩy lên mức HIGH (+3V3)",
      "Để tăng điện áp lên 5V",
      "Để chống cắm ngược nguồn",
      "Để giới hạn tốc độ xuống 1 Hz"
    ],
    "answer": 0,
    "explain": "Khi không có thiết bị nào kéo xuống GND, điện trở Pull-up nạp đường dây lên mức +3V3."
  },
  {
    "id": "q-sd4",
    "track": "track-1",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Khi chọn N-MOSFET kích trực tiếp từ chân GPIO 3.3V của STM32, thông số NÀO trong Datasheet chứng minh chắc chắn MOSFET sẽ mở bão hòa tốt?",
    "options": [
      "V_GS(th) = 2.0V là đủ chắc chắn",
      "Bảng thông số R_DS(on) được hãng cam kết giá trị thấp (vài chục mΩ) tại chính điều kiện V_GS = 2.5V hoặc 3.3V",
      "Điện áp V_DS = 100V",
      "Tên hãng sản xuất"
    ],
    "answer": 1,
    "explain": "V_GS(th) chỉ là ngưỡng hé mở 250 µA! Phải xem R_DS(on) tại V_GS ≤ 3.3V (Logic-Level MOSFET như AO3400A)."
  },
  {
    "id": "q-sd5",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Một bo mạch dùng cổng USB-C cấp nguồn 5V nhưng khi cắm bằng cáp C-to-C vào củ sạc PD/MacBook lại đo được 0V. Thiếu sót kinh điển trên Schematic là gì?",
    "options": [
      "Chưa gắn LED báo nguồn",
      "Thiếu thạch anh 8 MHz",
      "Quên gắn 2 điện trở 5.1kΩ ĐỘC LẬP từ chân CC1 và CC2 xuống GND",
      "Dùng cầu chì 500mA"
    ],
    "answer": 2,
    "explain": "Cổng nguồn USB-C yêu cầu phát hiện điện trở Rd = 5.1kΩ riêng trên CC1/CC2 mới kích hoạt cấp 5V lên VBUS."
  },
  {
    "id": "q-sd6",
    "track": "track-1",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Trong Datasheet của IC, bảng \"Absolute Maximum Ratings\" có ý nghĩa gì?",
    "options": [
      "Điều kiện hoạt động khuyến nghị lâu dài",
      "Sơ đồ mạch ứng dụng mẫu",
      "Thông số đóng gói thùng hàng",
      "Giới hạn chịu đựng phá hủy tối đa — vượt quá là chip có thể hỏng vĩnh viễn, KHÔNG dùng để thiết kế chạy thường"
    ],
    "answer": 3,
    "explain": "Luôn thiết kế nằm trong vùng \"Recommended Operating Conditions\", cách xa \"Absolute Maximum Ratings\"."
  },
  {
    "id": "q-sd7",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Trên Schematic Altium, hai dây dẫn cắt vuông góc nhau NHƯNG KHÔNG có chấm tròn (Junction) ở giao điểm có nghĩa là gì?",
    "options": [
      "Hai dây độc lập chỉ đi bắt chéo (Crossover), KHÔNG nối điện",
      "Hai dây được nối tắt vào nhau",
      "Lỗi biên dịch ERC nghiêm trọng",
      "Cả hai dây đều là GND"
    ],
    "answer": 0,
    "explain": "Chuẩn đọc sơ đồ hiện đại: chỉ khi có chấm tròn Junction mới kết nối điện."
  },
  {
    "id": "q-sd8",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Khi nối giao tiếp UART giữa STM32 và IC chuyển đổi USB-UART (CH340G), cách nối dây đúng trên Schematic là?",
    "options": [
      "MCU_TX → CH340_TX và MCU_RX → CH340_RX",
      "Đấu chéo: MCU_TX → CH340_RX, MCU_RX → CH340_TX và nối chung GND",
      "Chỉ cần nối 1 dây TX là đủ",
      "Bắt buộc nối thêm điện trở Pull-up 4.7kΩ"
    ],
    "answer": 1,
    "explain": "Chân phát (Transmit) của bên này phải đi vào chân nhận (Receive) của bên kia."
  },
  {
    "id": "q-sd9",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Ký hiệu \"DNP\" (hoặc \"NM\") gắn bên cạnh một điện trở trên sơ đồ nguyên lý có ý nghĩa gì?",
    "options": [
      "Linh kiện bắt buộc hàn tay",
      "Linh kiện công suất siêu cao",
      "Do Not Populate — vẫn có pad trên PCB nhưng KHÔNG hàn linh kiện khi sản xuất (dùng dự phòng debug/cấu hình)",
      "Bị lỗi thư viện Footprint"
    ],
    "answer": 2,
    "explain": "DNP giúp giữ phương án dự phòng phần cứng (vd trở 0Ω chọn nguồn hoặc lọc bổ sung) mà không tốn chi phí hàn ở bản chuẩn."
  },
  {
    "id": "q-sd10",
    "track": "track-1",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Vì sao không nên dùng IC ổn áp AMS1117-3.3 (Dropout tối đa 1.3V) để tạo nguồn 3.3V từ một viên pin Li-ion 1S (điện áp 4.2V → 3.5V)?",
    "options": [
      "Vì AMS1117 chỉ chạy điện AC",
      "Vì dòng pin quá yếu",
      "Vì pin Li-ion không có cực GND",
      "Vì khi pin tụt dưới 3.3 + 1.3 = 4.6V, AMS1117 không đủ Dropout để ổn áp 3.3V nữa — cần chọn LDO Low-Dropout như AP2112K (Dropout ~0.25V)"
    ],
    "answer": 3,
    "explain": "V_in tối thiểu của LDO = V_out + V_dropout. AMS1117 cần V_in ≥ 4.6V nên không dùng được cho pin Li-ion 3.7V."
  },
  {
    "id": "q-p1",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Trong Altium PCB Editor, phím tắt nào giúp bật Single Layer Mode (ẩn/làm mờ các lớp khác để soi rõ lớp đang đi dây)?",
    "options": [
      "Shift + S",
      "Shift + R",
      "Ctrl + W",
      "V + B"
    ],
    "answer": 0,
    "explain": "Shift + S xoay vòng các mức ẩn/mờ lớp không hoạt động, cực kỳ hữu ích khi đi dây 2–4 lớp."
  },
  {
    "id": "q-p2",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Khi đang đi dây bằng Interactive Routing (Ctrl+W) trên Top Layer, nhấn phím nào để tự động thả Via và chuyển sang lớp còn lại?",
    "options": [
      "Phím Q",
      "Phím * (dấu sao)",
      "Phím Space",
      "Phím L"
    ],
    "answer": 1,
    "explain": "Phím * (hoặc Ctrl+Shift+Cuộn chuột) tự động chèn Via và chuyển sang lớp đồng tiếp theo."
  },
  {
    "id": "q-p3",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Sau khi chỉnh sửa vị trí dây đi xuyên qua vùng phủ đồng GND (Polygon Pour), bạn phải chạy tổ hợp phím nào để đổ lại đồng theo Clearance mới?",
    "options": [
      "D + U",
      "T + A + A",
      "T + G + A (Repour All Polygons)",
      "Ctrl + PgDn"
    ],
    "answer": 2,
    "explain": "T + G + A cập nhật lại toàn bộ các vùng Polygon Pour để tránh chạm dây mới sửa."
  },
  {
    "id": "q-p4",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Sự khác biệt cốt lõi giữa lớp Keep-Out Layer và lớp Top Overlay (Silkscreen) trong Altium là gì?",
    "options": [
      "Top Overlay là lỗ khoan Via",
      "Keep-Out là lớp đồng Top; Top Overlay là lớp đồng Bottom",
      "Hai lớp giống hệt nhau",
      "Keep-Out giới hạn vùng cấm đồng/viền cắt; Top Overlay là lớp mực in chữ ký hiệu linh kiện mặt trên"
    ],
    "answer": 3,
    "explain": "Keep-Out ngăn đồng tràn ra mép cắt bo; Top Overlay in ký hiệu R1, U1, dấu chấm Pin 1."
  },
  {
    "id": "q-p5",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "calculate",
    "q": "Độ rộng đường mạch 10 mil tương đương bao nhiêu milimét (mm)?",
    "options": [
      "0.254 mm",
      "0.10 mm",
      "1.00 mm",
      "2.54 mm"
    ],
    "answer": 0,
    "explain": "1 mil = 1/1000 inch = 0.0254 mm → 10 mil = 0.254 mm."
  },
  {
    "id": "q-p6",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "analyze",
    "q": "Tại sao khi thiết kế mạch 2 lớp, kỹ sư thường ưu tiên giữ lớp Bottom làm mặt phẳng GND liên tục nhất có thể thay vì chia 50% dây Top / 50% dây Bottom?",
    "options": [
      "Để bo mạch nhẹ hơn",
      "Để tạo đường hồi tiếp dòng GND trở kháng thấp và ít bị xé lẻ cho toàn bộ tín hiệu đi trên lớp Top",
      "Vì xưởng không làm được dây ở lớp Bottom",
      "Vì Altium không hỗ trợ Via"
    ],
    "answer": 1,
    "explain": "Mặt phẳng GND liền mạch ở mặt Bottom giúp giảm nhiễu vòng lặp và đơn giản hóa việc nối đất cho mọi linh kiện."
  },
  {
    "id": "q-p7",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Lỗi \"Un-Routed Net Constraint\" trong báo cáo DRC (T + D + R) báo hiệu điều gì?",
    "options": [
      "Hai đường đồng bị chập nhau",
      "Dây đồng quá rộng",
      "Vẫn còn ít nhất một kết nối dây (Ratsnest/Airwire) chưa được nối hoàn chỉnh bằng đồng",
      "Thiếu file 3D STEP"
    ],
    "answer": 2,
    "explain": "Un-Routed Net nghĩa là mạch đang bị hở kết nối giữa các chân thuộc cùng Net."
  },
  {
    "id": "q-p8",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "analyze",
    "q": "Khi tạo Footprint cho IC vỏ QFN có Exposed Thermal Pad ở giữa bụng, lỗi thiết kế Paste Mask nào dễ làm IC nổi lệch và hở chân viền khi qua lò Reflow?",
    "options": [
      "Dùng đơn vị mm theo Datasheet",
      "Chia cửa sổ Paste Mask thành lưới ô nhỏ chiếm 50–70% diện tích",
      "Đặt dấu chấm Pin 1 ngoài thân IC",
      "Đổ 100% một ô Paste Mask đặc kín trên toàn bộ Thermal Pad (lượng thiếc quá nhiều sẽ đẩy nổi IC!)"
    ],
    "answer": 3,
    "explain": "Phải chia lưới cửa sổ Paste Mask (window pane) khoảng 50–70% diện tích pad bụng QFN để thiếc không đẩy nổi thân IC."
  },
  {
    "id": "q-p9",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Trong Altium PCB, phím tắt V + B và phím tắt L khác nhau ở điểm nào?",
    "options": [
      "V + B lật toàn bộ góc nhìn bo mạch; phím L lật riêng linh kiện đang cầm từ lớp Top sang Bottom",
      "Cả hai đều xoay linh kiện 90°",
      "Phím L dùng để xuất Gerber",
      "V + B dùng để xóa dây"
    ],
    "answer": 0,
    "explain": "V + B (Flip Board) lật góc nhìn cả bo mạch như cầm trên tay; L đổi lớp đặt linh kiện (Top ↔ Bottom)."
  },
  {
    "id": "q-p10",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "calculate",
    "q": "Theo IPC-2221, khi giữ nguyên dòng điện I và độ tăng nhiệt ΔT, đường mạch đi ở lớp trong (Internal) so với lớp ngoài (External) cần rộng hơn khoảng bao nhiêu lần?",
    "options": [
      "Hẹp hơn một nửa",
      "Rộng hơn khoảng 2 lần (do hệ số k = 0.024 so với 0.048 vì bị FR-4 bọc kín tản nhiệt kém)",
      "Bằng nhau",
      "Rộng hơn 10 lần"
    ],
    "answer": 1,
    "explain": "Lớp đồng bên trong nằm trong nhựa FR-4 không tiếp xúc trực tiếp không khí nên cần tiết diện lớn hơn đáng kể."
  },
  {
    "id": "q-ap1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một LDO hạ áp 12V xuống 3.3V cấp dòng 0.25A, có θ_JA = 80 °C/W ở T_A = 25°C. Nhiệt độ tiếp giáp T_J xấp xỉ bao nhiêu?",
    "options": [
      "45°C",
      "89°C",
      "199°C (QUÁ NHIỆT NGHIÊM TRỌNG!)",
      "25°C"
    ],
    "answer": 2,
    "explain": "P = (12 − 3.3) × 0.25 = 2.175 W → ΔT = 2.175 × 80 = 174°C → T_J = 25 + 174 = 199°C (cháy chip!). Bắt buộc đổi sang Buck."
  },
  {
    "id": "q-ap2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Mạch khuếch đại Op-Amp không đảo dùng R1 = 2 kΩ và R2 = 18 kΩ. Hệ số khuếch đại điện áp (Gain) của mạch bằng bao nhiêu?",
    "options": [
      "9 lần",
      "20 lần",
      "−9 lần",
      "10 lần"
    ],
    "answer": 3,
    "explain": "Mạch không đảo: G = 1 + (R2 / R1) = 1 + (18 / 2) = 10 lần."
  },
  {
    "id": "q-ap3",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Khi chọn Op-Amp chạy nguồn đơn +3.3V/GND để khuếch đại tín hiệu cảm biến vào ADC 0–3.3V, vì sao nên chọn MCP6002 thay vì LM358?",
    "options": [
      "MCP6002 là Op-Amp Rail-to-Rail (RRIO) cho ngõ ra chạy gần sát 0V–3.3V, còn LM358 bị hụt mất ~1.5V ở đỉnh dương",
      "LM358 không chạy được nguồn DC",
      "MCP6002 không cần điện trở hồi tiếp",
      "LM358 chỉ có 1 chân"
    ],
    "answer": 0,
    "explain": "LM358 ở nguồn 3.3V chỉ ra tối đa ~1.8V; MCP6002 đạt sát 3.25V tận dụng trọn vẹn dải 12-bit ADC."
  },
  {
    "id": "q-ap4",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Mạch nguồn Buck lý tưởng hạ từ V_in = 12V xuống V_out = 3.3V ở chế độ dẫn liên tục (CCM) có tỉ số đóng cắt Duty Cycle (D) xấp xỉ bao nhiêu?",
    "options": [
      "12%",
      "27.5%",
      "50%",
      "72.5%"
    ],
    "answer": 1,
    "explain": "Với mạch Buck CCM: D ≈ V_out / V_in = 3.3 / 12 = 0.275 = 27.5%."
  },
  {
    "id": "q-ap5",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Điều gì xảy ra nếu bạn chọn cuộn cảm nguồn Buck có dòng bão hòa I_sat nhỏ hơn dòng đỉnh I_peak của tải?",
    "options": [
      "Hiệu suất tăng lên 99%",
      "Điện áp ngõ ra tăng gấp đôi",
      "Lõi từ bị bão hòa làm độ tự cảm L tụt mạnh về gần 0 → dòng xung vọt lên rất lớn gây quá dòng hoặc nổ IC Buck",
      "Mạch chạy êm hơn"
    ],
    "answer": 2,
    "explain": "Luôn chọn cuộn cảm có I_sat ≥ 1.3 × I_peak (với I_peak = I_out + ΔI_L / 2)."
  },
  {
    "id": "q-ap6",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Trong layout mạch nguồn xung Buck, thành phần nào thuộc \"Hot Loop\" (vòng dòng chuyển mạch nóng) bắt buộc phải đặt sát nhau nhất?",
    "options": [
      "Trở hồi tiếp FB và chân MCU",
      "LED báo nguồn và nút nhấn Reset",
      "Cổng UART và màn hình LCD",
      "Tụ đầu vào C_in ↔ IC Buck (chân VIN & GND)"
    ],
    "answer": 3,
    "explain": "Dòng điện trong vòng C_in ↔ khóa trên/dưới IC Buck có dạng xung vuông dI/dt cực cao → diện tích vòng này quyết định mức phát xạ EMI và gai vọt áp."
  },
  {
    "id": "q-ap7",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Khi layout mạch đo dòng dùng điện trở Shunt 50 mΩ (dòng 3A), tại sao cần đi 2 dây cảm biến từ đúng 2 đầu pad điện trở (Kelvin Sense) vào Op-Amp?",
    "options": [
      "Để loại bỏ sai số điện áp rơi trên đoạn dây đồng tải dòng lớn bên ngoài chân trở Shunt",
      "Để làm dây đồng dày hơn",
      "Để giảm giá trị trở Shunt xuống 5 mΩ",
      "Vì Altium không cho nối trực tiếp"
    ],
    "answer": 0,
    "explain": "Chỉ 10 mΩ điện trở dây đồng nối tiếp cũng gây sai số tới 20% so với trở Shunt 50 mΩ! Kelvin Sense đo thuần áp rơi trên đúng thân điện trở."
  },
  {
    "id": "q-ap8",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "remember",
    "q": "Vai trò của phản hồi dương nhẹ (Hysteresis) trong mạch so sánh ngưỡng điện áp Comparator là gì?",
    "options": [
      "Tăng hệ số khuếch đại lên vô cực",
      "Tạo hai ngưỡng bật/tắt tách biệt nhau nhẹ để chống rung lắc (chattering) ngõ ra khi tín hiệu vào có nhiễu",
      "Giảm điện áp nguồn xuống một nửa",
      "Biến mạch thành nguồn xung"
    ],
    "answer": 1,
    "explain": "Hysteresis (Schmitt Trigger) giúp tín hiệu chuyển trạng thái dứt khoát một lần duy nhất dù đầu vào có nhiễu nhỏ."
  },
  {
    "id": "q-ap9",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Khi dùng N-MOSFET đóng cắt quạt 12V từ GPIO MCU, vai trò kép của trở Pull-down 10kΩ ở chân Gate và Diode Flyback song song quạt là gì?",
    "options": [
      "Hạ áp 12V xuống 3.3V",
      "Tăng tốc độ quạt gấp đôi",
      "Giữ MOSFET tắt chắc khi MCU đang reset (Hi-Z) và xả xung áp ngược V = L·dI/dt bảo vệ MOSFET khi ngắt quạt",
      "Chống dội nút nhấn"
    ],
    "answer": 2,
    "explain": "Thiếu Pull-down quạt có thể tự quay khi khởi động; thiếu Diode Flyback xung áp ngược sẽ đánh thủng cực Drain MOSFET."
  },
  {
    "id": "q-ap10",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Đường đồng dẫn dòng lớn nóng thêm ΔT = 40°C (từ 25°C lên 65°C). Điện trở thực tế của đoạn mạch đồng thay đổi ra sao?",
    "options": [
      "Giảm 15%",
      "Giữ nguyên không đổi",
      "Giảm về 0Ω",
      "Tăng khoảng 15–18% do hệ số nhiệt điện trở dương của đồng (α ≈ 0.00393 /°C)"
    ],
    "answer": 3,
    "explain": "ρ(T) = ρ₂₀[1 + 0.00393(T − 20)]. Nóng lên 65°C làm điện trở đồng tăng ~17.7% so với 20°C!"
  },
  {
    "id": "q-bd1",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Sau khi đo thông mạch xác nhận không chập nguồn, thao tác AN TOÀN NHẤT khi cấp điện lần đầu cho bo mạch mới hàn (Board Bring-up) là gì?",
    "options": [
      "Dùng nguồn đa năng có đặt giới hạn dòng thấp (Current Limit 50–100 mA) và theo dõi dòng tiêu thụ",
      "Cắm thẳng vào nguồn 12V/10A công suất lớn",
      "Chạm tay vào tất cả các chân IC trước",
      "Nạp firmware nặng ngay lập tức"
    ],
    "answer": 0,
    "explain": "Current Limit bảo vệ bo mạch không bốc khói nếu có lỗi hàn ẩn chưa phát hiện ở thang đo Ω."
  },
  {
    "id": "q-bd2",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Khi soi bus I2C 400kHz bằng Oscilloscope thấy cạnh lên cong chậm hình vây cá mập và MCU báo lỗi NACK. Cách xử lý đúng là gì?",
    "options": [
      "Tăng điện trở Pull-up lên 1 MΩ",
      "Giảm giá trị điện trở kéo lên Pull-up (vd từ 47kΩ xuống 2.2kΩ–4.7kΩ) để nạp điện dung bus nhanh hơn",
      "Gỡ bỏ hoàn toàn điện trở Pull-up",
      "Nối thêm tụ 100nF từ SDA xuống GND"
    ],
    "answer": 1,
    "explain": "Hằng số thời gian cạnh lên tỉ lệ thuận với R_pullup × C_bus; giảm R giúp xung dựng đứng sắc nét."
  },
  {
    "id": "q-bd3",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Khi đo độ gợn sóng (Ripple) của nguồn xung Buck bằng Oscilloscope, tại sao cần tháo kẹp cá sấu mát dài và dùng lò xo tiếp mát ngắn (Ground Spring)?",
    "options": [
      "Vì kẹp cá sấu không dẫn điện",
      "Để tăng điện áp DC lên gấp đôi",
      "Vì vòng dây mát dài hoạt động như ăng-ten thu từ trường từ cuộn cảm L1, tạo gai nhiễu giả lớn hơn nhiều so với Ripple thật",
      "Vì Oscilloscope không đo được qua kẹp cá sấu"
    ],
    "answer": 2,
    "explain": "Dây mát dài 10 cm tạo vòng lặp thu nhiễu chuyển mạch rất mạnh; lò xo ngắn tiếp xúc thẳng ngay 2 đầu tụ C_out cho số đo Ripple chính xác."
  },
  {
    "id": "q-bd4",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Bo mạch STM32 vừa hàn xong, nguồn 3.3V chuẩn nhưng ST-Link báo \"No Target Connected\". Bạn đo chân nRST thấy điện áp chỉ có 0.1V. Nguyên nhân có khả năng cao nhất là?",
    "options": [
      "Thạch anh 8 MHz quá nhỏ",
      "Mất kết nối Wi-Fi",
      "Tụ 100nF nguồn bị thiếu",
      "Chân nRST bị chập xuống GND hoặc thiếu/đứt điện trở kéo lên R_reset khiến MCU kẹt vĩnh viễn ở trạng thái Reset"
    ],
    "answer": 3,
    "explain": "nRST là chân tích cực mức thấp (Active-Low). Nếu nRST bị kẹt ở 0.1V, CPU và khối nạp SWD bị giữ ở trạng thái reset không thể phản hồi."
  },
  {
    "id": "q-bd5",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Bạn đo thấy đường nguồn +3V3 trên bo bị chập xuống GND (R ≈ 0.5Ω). Phương pháp cô lập nhanh nhất để tìm linh kiện bị chập là gì?",
    "options": [
      "Tách lần lượt từng khối bằng các trở 0Ω / cuộn cảm nối nhánh (hoặc bơm dòng giới hạn thấp ~0.5A ở 1V rồi dùng cồn isopropyl / camera nhiệt tìm điểm nóng)",
      "Cấp thẳng 12V vào đường 3.3V cho cháy hẳn",
      "Vứt cả bo mạch đi đặt lại ngay",
      "Đổi sang đo thang AC"
    ],
    "answer": 0,
    "explain": "Kỹ thuật cô lập từng nhánh hoặc bơm dòng giới hạn an toàn (≤ 1V) kết hợp camera nhiệt/cồn bay hơi giúp chỉ đích danh tụ/IC chập trong vài phút."
  },
  {
    "id": "q-bd6",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Khi debug giao tiếp I2C, SPI hay UART để giải mã từng byte dữ liệu gửi đi và phát hiện sai địa chỉ / sai Baudrate, thiết bị nào tiện lợi và hiệu quả nhất?",
    "options": [
      "Đồng hồ vạn năng kim",
      "Logic Analyzer (như Saleae / PulseView) có bộ giải mã giao thức (Protocol Decoder)",
      "Mỏ hàn nhiệt",
      "Cầu chì PTC"
    ],
    "answer": 1,
    "explain": "Logic Analyzer bắt đồng thời 8–16 kênh số trong nhiều giây và tự động dịch ra byte hex/ASCII, ACK/NACK cực trực quan."
  },
  {
    "id": "q-bd7",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Một nút nhấn cơ học nối vào chân ngắt ngoài MCU: mỗi lần bấm 1 cái nhưng bộ đếm nhảy tăng thêm 4–6 đơn vị. Nguyên nhân và cách sửa phần cứng là?",
    "options": [
      "MCU chạy quá chậm",
      "Nguồn 3.3V bị thiếu dòng",
      "Hiện tượng dội tiếp điểm (Contact Bounce) — gắn mạch lọc RC (vd 10kΩ + 100nF) kết hợp chống dội phần mềm 15–20 ms",
      "Cần nối nút nhấn lên nguồn 12V"
    ],
    "answer": 2,
    "explain": "Lá đồng cơ học nảy đóng/mở nhiều lần trong vài mili-giây khi ấn xuống."
  },
  {
    "id": "q-bd8",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Khi hàn tay IC chân dán nhỏ (SOIC / LQFP bước chân 0.5 mm) mà bị dính cầu thiếc giữa 2 chân, vật tư nào giúp kéo sạch cầu thiếc hiệu quả nhất?",
    "options": [
      "Cạo mạnh bằng dao rọc giấy",
      "Đổ thêm thật nhiều thiếc vào",
      "Tăng nhiệt độ mỏ hàn lên 500°C",
      "Bôi thêm nhựa thông Flux tốt + dùng đầu mỏ hàn sạch hoặc dây hút thiếc (Solder Wick)"
    ],
    "answer": 3,
    "explain": "Flux phá vỡ lớp oxi hóa và giảm sức căng bề mặt giúp thiếc tự tách đều gọn gàng về từng chân pad."
  },
  {
    "id": "q-bd9",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Khi đặt chế độ AC Coupling trên Oscilloscope để đo đường nguồn +5V DC, màn hình sẽ hiển thị đại lượng nào?",
    "options": [
      "Chặn thành phần 5V DC và phóng đại rõ phần nhiễu gợn sóng AC (Ripple & Noise) tính theo mVpp",
      "Hiển thị mức 5.0V phẳng lì",
      "Đo điện trở của đường nguồn",
      "Đo nhiệt độ của IC"
    ],
    "answer": 0,
    "explain": "AC Coupling chèn tụ nối tiếp ở ngõ vào Scope để lọc bỏ thành phần DC, cho phép zoom xuống thang 10–20 mV/div soi rõ Ripple."
  },
  {
    "id": "q-bd10",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Trên bo mẫu Rev A, kỹ sư thường mắc nối tiếp các điện trở 0Ω ở đường nguồn nhánh (3V3_MCU, 3V3_SENSOR) và bố trí sẵn các điểm Testpoint (TP) để làm gì?",
    "options": [
      "Để tăng trở kháng nguồn",
      "Để dễ dàng cắt cô lập từng khối khi đo dòng riêng lẻ / tìm lỗi chập và móc que đo Oscilloscope nhanh chóng",
      "Để làm bo mạch đắt tiền hơn",
      "Vì Altium yêu cầu bắt buộc"
    ],
    "answer": 1,
    "explain": "Trở 0Ω là \"cầu dao mini\" cực kỳ đắc lực khi Bring-up và đo dòng tiêu thụ chế độ Sleep của từng khối mạch."
  },
  {
    "id": "q-sp1",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi đi cặp dây USB D+/D− trên PCB 4 lớp (Top L1, GND L2), tại sao TUYỆT ĐỐI không cắt rãnh chia đôi mặt phẳng L2 GND bên dưới cặp dây này?",
    "options": [
      "Vì phần mềm không cho vẽ",
      "Vì tốn đồng hơn",
      "Vì dòng hồi tiếp cao tần bị ép đi vòng quanh khe cắt, làm tăng vòng lặp EMI, sai lệch trở kháng 90Ω và méo tín hiệu",
      "Vì làm cong bo mạch"
    ],
    "answer": 2,
    "explain": "Dòng hồi tiếp cao tần luôn tìm đường ngay sát bên dưới dây tín hiệu trên L2. Khe cắt phá hủy đường hồi tiếp đó!"
  },
  {
    "id": "q-sp2",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Trở kháng đặc tính tiêu chuẩn cho dây đơn cực RF/Wi-Fi, cặp vi sai USB 2.0 và cặp vi sai Ethernet/HDMI lần lượt là?",
    "options": [
      "75 Ω • 75 Ω • 75 Ω",
      "100 Ω • 50 Ω • 90 Ω",
      "10 Ω • 20 Ω • 30 Ω",
      "50 Ω • 90 Ω • 100 Ω"
    ],
    "answer": 3,
    "explain": "RF/Clock đơn cực: 50Ω; USB vi sai: 90Ω; Ethernet/HDMI/LVDS vi sai: 100Ω; RS-485/CAN: 120Ω."
  },
  {
    "id": "q-sp3",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "So với Stackup JLC04161H-7628 (Prepreg 0.21 mm), ưu điểm lớn nhất của Stackup JLC04161H-3313 (Prepreg mỏng 0.10 mm) khi thiết kế mạch High-Speed là gì?",
    "options": [
      "Dây kiểm soát trở kháng 50Ω/90Ω mảnh gọn hơn nhiều (~0.16 mm dễ vào chân QFN/BGA) và giảm Crosstalk gấp ~4 lần nhờ ghép chặt với L2 GND",
      "Bo mạch dày gấp đôi (3.2 mm)",
      "Không cần mặt phẳng GND nữa",
      "Chịu dòng cao gấp 10 lần"
    ],
    "answer": 0,
    "explain": "Khoảng cách H giữa lớp tín hiệu và lớp tham chiếu càng nhỏ thì bề rộng W cho 50Ω càng mảnh và trường điện từ càng tập trung ít lan sang dây bên cạnh."
  },
  {
    "id": "q-sp4",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "calculate",
    "q": "Thạch anh 8 MHz có thông số tải Datasheet C_L = 12 pF, điện dung ký sinh bo mạch ước tính C_stray = 4 pF. Giá trị cặp tụ tải C1 = C2 (loại C0G/NP0) nên chọn là?",
    "options": [
      "8 pF",
      "16 pF (chọn 15 pF hoặc 18 pF chuẩn C0G)",
      "100 nF",
      "4 pF"
    ],
    "answer": 1,
    "explain": "C1 = C2 = 2 × (C_L − C_stray) = 2 × (12 − 4) = 16 pF (chọn chuẩn 15 pF hoặc 18 pF điện môi C0G/NP0)."
  },
  {
    "id": "q-sp5",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi một tín hiệu tốc độ cao chuyển từ lớp L1 xuống lớp L4 qua 1 Via (trên bo 4 lớp có L2=GND, L3=GND), kỹ sư cần bổ sung gì ngay sát Via tín hiệu?",
    "options": [
      "Không cần thêm gì cả",
      "Cắt một lỗ rỗng quanh Via",
      "Đặt thêm 1–2 lỗ Via nối GND (Return Path Stitching Via) ngay sát cạnh Via tín hiệu để dòng hồi tiếp chuyển tầng từ L2 sang L3 ngắn nhất",
      "Mắc thêm điện trở 10kΩ"
    ],
    "answer": 2,
    "explain": "Nếu không có Return Via sát cạnh, dòng hồi tiếp buộc phải chạy vòng rất xa qua các tụ nguồn mới sang được mặt phẳng tham chiếu kia."
  },
  {
    "id": "q-sp6",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Trong thiết kế lắp ráp tự động (DFA), mục đích của 3 dấu tròn đồng trần Fiducial Mark đặt trên bo PCB là gì?",
    "options": [
      "Để bắt ốc vít vào vỏ hộp",
      "Để làm đẹp góc bo",
      "Để nối dây GND ra ngoài",
      "Làm mốc quang học giúp camera máy gắp SMD (Pick & Place) căn chỉnh tọa độ và góc lệch bo mạch chính xác tuyệt đối"
    ],
    "answer": 3,
    "explain": "3 dấu Fiducial không thẳng hàng giúp máy gắp tự động bù lệch vị trí X/Y và góc xoay của bo trước khi đặt IC chân mịn."
  },
  {
    "id": "q-sp7",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Hiện tượng \"Tombstoning\" (điện trở/tụ dán 0402 dựng đứng một đầu như bia mộ sau lò Reflow) thường do nguyên nhân layout nào gây ra?",
    "options": [
      "Một đầu pad nối thẳng vào vùng đồng lớn không có Thermal Relief (hút nhiệt nhanh, thiếc chảy chậm hơn đầu kia kéo dựng linh kiện lên)",
      "Đặt 2 điện trở song song nhau",
      "Dùng lớp phủ xanh màu đen",
      "Xuất file Gerber 2:5"
    ],
    "answer": 0,
    "explain": "Bật Thermal Relief (và cân bằng bề rộng dây vào 2 đầu linh kiện 0402/0603) giúp thiếc 2 đầu nóng chảy đồng thời."
  },
  {
    "id": "q-sp8",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Quy tắc \"3W\" trong thiết kế giảm nhiễu xuyên âm (Crosstalk) giữa hai đường tín hiệu tốc độ cao song song nghĩa là gì?",
    "options": [
      "Độ rộng dây tối thiểu 3 mm",
      "Khoảng cách từ tâm đến tâm giữa 2 dây ≥ 3 lần bề rộng dây W (tức khe hở giữa 2 mép dây ≥ 2W)",
      "Công suất đường dây tối đa 3W",
      "Bo mạch phải có 3 lớp"
    ],
    "answer": 1,
    "explain": "Quy tắc 3W giúp giảm khoảng ~70% năng lượng trường điện từ cảm ứng xuyên âm giữa hai đường mạch song song."
  },
  {
    "id": "q-sp9",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi soi tín hiệu SPI 20 MHz trên Oscilloscope thấy vọt áp Overshoot 4.5V và dao động tắt dần (Ringing). Giải pháp phối hợp trở kháng đơn giản và hiệu quả nhất ngay ở đầu phát (Source) là gì?",
    "options": [
      "Tăng nguồn MCU lên 5V",
      "Mắc tụ 10µF từ chân SPI xuống GND",
      "Mắc nối tiếp 1 điện trở dập dao động 22Ω–47Ω ngay sát chân phát (Source Series Termination)",
      "Đổi dây dài hơn gấp đôi"
    ],
    "answer": 2,
    "explain": "Điện trở nối tiếp 22–47Ω cộng với nội trở ngõ ra MCU (~20Ω) khớp xấp xỉ trở kháng đường dây 50Ω, triệt tiêu sóng phản xạ."
  },
  {
    "id": "q-sp10",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Trong thiết kế mạch có điện áp cao (như AC 220V), hai khái niệm Clearance và Creepage khác nhau thế nào?",
    "options": [
      "Clearance là độ dày lớp đồng",
      "Hai khái niệm hoàn toàn giống nhau",
      "Creepage chỉ áp dụng cho mạch 3.3V",
      "Clearance là khoảng cách ngắn nhất qua không khí; Creepage là khoảng cách đo dọc theo bề mặt vật liệu cách điện FR-4"
    ],
    "answer": 3,
    "explain": "Bụi ẩm bám trên bề mặt FR-4 dễ gây phóng điện rò dọc bề mặt hơn trong không khí, nên yêu cầu Creepage thường lớn hơn Clearance (có thể xẻ rãnh Slot cắt FR-4 để tăng Creepage)."
  },
  {
    "id": "q-t0-1",
    "track": "track-0",
    "axis": "basics",
    "bloom": "remember",
    "q": "Trên thân tụ gốm màu vàng có in mã \"104\". Giá trị điện dung của tụ này tương đương bao nhiêu?",
    "options": [
      "100 nF (hay 0.1 µF)",
      "104 pF",
      "10 µF",
      "104 nF"
    ],
    "answer": 0,
    "explain": "104 = 10 × 10⁴ pF = 100.000 pF = 100 nF = 0.1 µF — trị số tụ lọc Decoupling phổ biến nhất mọi thời đại."
  },
  {
    "id": "q-t0-2",
    "track": "track-0",
    "axis": "basics",
    "bloom": "remember",
    "q": "Điện trở dán SMD màu đen có in mã \"472\" và \"4R7\" lần lượt có giá trị bằng bao nhiêu?",
    "options": [
      "472 Ω và 47 Ω",
      "4.7 kΩ và 4.7 Ω",
      "47 kΩ và 4.7 kΩ",
      "4.7 Ω và 470 Ω"
    ],
    "answer": 1,
    "explain": "472 = 47 × 10² = 4700 Ω = 4.7 kΩ. Ký tự \"R\" trong 4R7 đóng vai trò dấu phẩy thập phân → 4.7 Ω."
  },
  {
    "id": "q-t0-3",
    "track": "track-0",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Khi mắc SONG SONG hai điện trở R1 = 1 kΩ và R2 = 1 kΩ, điện trở tương đương của cụm là?",
    "options": [
      "2 kΩ",
      "1 kΩ",
      "500 Ω",
      "250 Ω"
    ],
    "answer": 2,
    "explain": "Mắc song song luôn giảm tổng điện trở: R_tđ = (1000 × 1000) / (1000 + 1000) = 500 Ω."
  },
  {
    "id": "q-t0-4",
    "track": "track-0",
    "axis": "basics",
    "bloom": "remember",
    "q": "Trên bảng cắm thử Breadboard, nếu bạn cắm cả hai chân của một bóng LED vào CÙNG một hàng 5 lỗ ở vùng giữa, điều gì sẽ xảy ra?",
    "options": [
      "LED sáng gấp đôi bình thường",
      "LED tự đổi màu",
      "Breadboard tự biến thành nguồn 5V",
      "Hai chân LED bị thanh đồng bên dưới nối tắt (short) với nhau nên LED không bao giờ sáng"
    ],
    "answer": 3,
    "explain": "5 lỗ cùng một cột ở vùng giữa Breadboard được nối liền nhau bên dưới. Luôn cắm 2 chân linh kiện vào 2 cột khác nhau (hoặc bắc qua rãnh giữa)."
  },
  {
    "id": "q-t0-5",
    "track": "track-0",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Quy đổi đơn vị: dòng điện 0.025 A bằng bao nhiêu mA, và tụ 0.047 µF bằng bao nhiêu nF?",
    "options": [
      "25 mA và 47 nF",
      "2.5 mA và 4.7 nF",
      "250 mA và 470 nF",
      "25 mA và 4.7 nF"
    ],
    "answer": 0,
    "explain": "Nhân 1000 khi đổi xuống 1 bậc: 0.025 A × 1000 = 25 mA; 0.047 µF × 1000 = 47 nF."
  },
  {
    "id": "q-t0-6",
    "track": "track-0",
    "axis": "basics",
    "bloom": "remember",
    "q": "Trong mạch nút nhấn dùng điện trở Pull-up 10kΩ nối lên +3.3V và nút nhấn nối xuống GND, khi NGƯỜI DÙNG NHẤN GIỮ NÚT thì chân MCU đọc mức logic nào?",
    "options": [
      "Mức 1 (HIGH — 3.3V)",
      "Mức 0 (LOW — 0V)",
      "Trạng thái thả nổi không xác định",
      "Điện áp tăng lên 6.6V"
    ],
    "answer": 1,
    "explain": "Nhấn nút nối trực tiếp chân GPIO xuống GND → điện áp tại chân về 0V (LOW)."
  },
  {
    "id": "q-t0-7",
    "track": "track-0",
    "axis": "basics",
    "bloom": "remember",
    "q": "Cách nhận diện cực ÂM (Cathode −) trên một bóng LED 5mm tròn ngoài đời thật là gì?",
    "options": [
      "Chân dài hơn và vành nhựa tròn đều",
      "Cả 2 chân giống nhau không phân biệt cực",
      "Chân ngắn hơn và mép vành nhựa bên đó bị vát phẳng",
      "Đầu có vạch màu vàng"
    ],
    "answer": 2,
    "explain": "LED chân dài là Anode (+), chân ngắn & cạnh vành vát phẳng là Cathode (−)."
  },
  {
    "id": "q-t0-8",
    "track": "track-0",
    "axis": "basics",
    "bloom": "analyze",
    "q": "Trong mạch NỐI TIẾP gồm 2 điện trở R1 = 1 kΩ và R2 = 3 kΩ nối vào nguồn 12V, điện áp rơi trên R1 và R2 lần lượt là bao nhiêu?",
    "options": [
      "R1 = 6V, R2 = 6V",
      "R1 = 12V, R2 = 12V",
      "R1 = 9V, R2 = 3V",
      "R1 = 3V, R2 = 9V"
    ],
    "answer": 3,
    "explain": "Dòng chung I = 12V / (1k + 3k) = 3 mA → V_R1 = 3 mA × 1kΩ = 3V; V_R2 = 3 mA × 3kΩ = 9V (tổng 3 + 9 = 12V đúng KVL!)."
  },
  {
    "id": "q-li1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Vì sao khi thiết kế thiết bị dùng pin Li-ion 1S (4.2V–3.0V) sạc qua TP4056, nếu nối trực tiếp tải nặng song song với pin mà không có mạch Power Path sẽ gây nguy hiểm gì?",
    "options": [
      "TP4056 không bao giờ phát hiện dòng ngắt sạc (C/10 termination) vì dòng tải gộp chung vào pin → sạc liên tục ở 4.2V làm phồng/chai pin Li-ion",
      "Pin sẽ sạc đầy trong 1 giây",
      "Nguồn USB tăng lên 12V",
      "Không có ảnh hưởng gì"
    ],
    "answer": 0,
    "explain": "Mạch Power Path (1 P-MOSFET + 1 Diode Schottky + 1 trở Pull-down) tự động ngắt pin khỏi tải khi cắm USB, giúp USB nuôi thẳng bo còn TP4056 chỉ chuyên tâm sạc đúng chuẩn cho pin."
  },
  {
    "id": "q-li2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một thiết bị IoT chạy pin Li-ion 2000 mAh (hiệu dụng 85% = 1700 mAh) tiêu thụ trung bình 1.7 mA (nhờ chế độ Deep Sleep). Thời lượng chạy pin xấp xỉ bao nhiêu ngày?",
    "options": [
      "Khoảng 4 ngày",
      "Khoảng 41.6 ngày (1000 giờ)",
      "Khoảng 100 giờ",
      "Khoảng 1 năm"
    ],
    "answer": 1,
    "explain": "Thời gian = 1700 mAh / 1.7 mA = 1000 giờ ≈ 41.6 ngày! Tối ưu dòng Sleep (chọn LDO dòng tĩnh Iq thấp ~1–2 µA) quyết định tuổi thọ pin."
  },
  {
    "id": "q-sys1",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi lập Bảng Quỹ Công suất (Power Budget) cho một bo mạch gồm ESP32 (đỉnh 400 mA @ 3.3V) + Màn hình LCD (100 mA @ 3.3V) + Cảm biến (50 mA @ 3.3V), ta nên chọn IC ổn áp 3.3V có dòng định mức tối thiểu bao nhiêu?",
    "options": [
      "500 mA (vừa sát nút)",
      "200 mA là đủ vì ít khi dùng đỉnh",
      "Tối thiểu 800 mA – 1 A (chừa biên an toàn ≥ 30–50% so với tổng dòng đỉnh 550 mA)",
      "10 A"
    ],
    "answer": 2,
    "explain": "Tổng dòng đỉnh = 550 mA; chọn nguồn có biên an toàn +30–50% (≥ 800 mA–1A) giúp tránh sụt áp Brown-Out Reset khi Wi-Fi phát xung đỉnh."
  },
  {
    "id": "q-sys2",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Khi chọn linh kiện lập bảng BOM cho một sản phẩm chuẩn bị sản xuất thương mại, trạng thái vòng đời nào của hãng bán dẫn là tín hiệu \"Báo động đỏ — KHÔNG NÊN DÙNG cho thiết kế mới\"?",
    "options": [
      "Active / In Production",
      "Tape & Reel",
      "RoHS Compliant",
      "NRND (Not Recommended for New Designs) hoặc EOL / Obsolete"
    ],
    "answer": 3,
    "explain": "Linh kiện mang nhãn NRND/EOL sắp ngừng sản xuất và sẽ nhanh chóng cháy hàng hoặc đội giá gấp nhiều lần khi đặt lô hàng thứ hai."
  },
  {
    "id": "q-pwm1",
    "track": "track-1",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Một tín hiệu PWM điều khiển quạt 12V có tần số 1 kHz và Duty Cycle = 25%. Điện áp trung bình cấp cho quạt và chu kỳ T của một xung là bao nhiêu?",
    "options": [
      "V_avg = 3V, T = 1 ms",
      "V_avg = 6V, T = 10 ms",
      "V_avg = 9V, T = 1 ms",
      "V_avg = 12V, T = 0.25 ms"
    ],
    "answer": 0,
    "explain": "V_avg = V_supply × Duty = 12V × 0.25 = 3.0V. Chu kỳ T = 1 / f = 1 / 1000 Hz = 1 ms."
  },
  {
    "id": "q-pwm2",
    "track": "track-1",
    "axis": "basics",
    "bloom": "analyze",
    "q": "Trong mạch điện xoay chiều (AC 220V RMS lưới điện Việt Nam), điện áp đỉnh V_peak của sóng sin thực tế cao khoảng bao nhiêu Volt?",
    "options": [
      "220 V",
      "Khoảng 311 V (220 × √2)",
      "110 V",
      "440 V"
    ],
    "answer": 1,
    "explain": "Với sóng hình sin, V_peak = V_RMS × √2 ≈ 220 × 1.414 ≈ 311V (đỉnh-đỉnh ~622V)! Đó là lý do tụ lọc sơ cấp nguồn xung sau chỉnh lưu cầu phải chịu áp tối thiểu 400V."
  },
  {
    "id": "q-proto1",
    "track": "track-1",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Trong khung truyền chuẩn UART 8N1, trạng thái nhàn rỗi (Idle) của dây TX là mức nào và bit bắt đầu (Start Bit) chuyển sang mức nào?",
    "options": [
      "Idle LOW (0) → Start HIGH (1)",
      "Luôn ở mức 0V",
      "Idle HIGH (1) → Start kéo xuống LOW (0)",
      "Dùng dây Clock riêng"
    ],
    "answer": 2,
    "explain": "UART giữ đường TX ở mức HIGH khi rảnh; khi bắt đầu gửi 1 byte sẽ kéo xuống LOW trong 1 chu kỳ bit (Start Bit), rồi gửi 8 bit dữ liệu (LSB trước) và chốt bằng Stop Bit mức HIGH."
  },
  {
    "id": "q-proto2",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Vì sao bus SPI thường chạy được tốc độ 10–50 MHz trong khi bus I2C chuẩn chỉ chạy 100–400 kHz?",
    "options": [
      "SPI không có dây Clock",
      "SPI không cần dây GND",
      "I2C chỉ chạy điện áp 12V",
      "SPI dùng ngõ ra Push-Pull chủ động đẩy cả mức HIGH và LOW (không phụ thuộc điện trở Pull-up kéo lên chậm như Open-Drain của I2C)"
    ],
    "answer": 3,
    "explain": "Ngõ ra Push-Pull nạp/xả điện dung dây cực nhanh cả hai chiều lên và xuống, giúp SPI đạt tốc độ hàng chục MHz."
  },
  {
    "id": "q-proto3",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Khi nối cảm biến I2C 3.3V với vi điều khiển 5V (hoặc ngược lại), giải pháp phần cứng gọn nhẹ nhất cho giao tiếp hai chiều là gì?",
    "options": [
      "Mạch dịch mức hai chiều dùng 1 N-MOSFET nhỏ (như BSS138/2N7002) + 2 trở Pull-up mỗi bên cho từng dây SDA/SCL",
      "Nối thẳng không cần chuyển mức",
      "Dùng cầu phân áp 2 điện trở cho cả 2 chiều",
      "Mắc nối tiếp 1 tụ 100nF"
    ],
    "answer": 0,
    "explain": "Mạch dịch mức bằng N-MOSFET (Gate nối 3.3V, Source nối bên 3.3V, Drain nối bên 5V) tự động truyền tín hiệu Open-Drain hai chiều chuẩn xác."
  },
  {
    "id": "q-iso1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "remember",
    "q": "Trên PCB điều khiển tải lưới 220V AC (như mạch Relay/Triac), sự khác biệt giữa Creepage và Clearance là gì?",
    "options": [
      "Hai khái niệm giống hệt nhau",
      "Creepage là khoảng cách ngắn nhất chạy men theo BỀ MẶT nhựa FR-4; Clearance là khoảng cách đường chim bay qua KHÔNG KHÍ",
      "Creepage là độ dày lớp đồng",
      "Clearance là kích thước lỗ khoan"
    ],
    "answer": 1,
    "explain": "Bụi ẩm bám trên bề mặt PCB dễ dẫn điện gây phóng hồ quang bề mặt → luôn cần Creepage đủ rộng (≥ 3–6 mm cho 220V AC) và có thể khoét rãnh Air Slot để kéo dài đường Creepage."
  },
  {
    "id": "q-iso2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Linh kiện nào thường dùng để truyền tín hiệu điều khiển hoặc đọc trạng thái từ vùng điện áp cao/nhiễu mạnh (24V PLC, 220V AC) sang STM32 3.3V mà KHÔNG cần nối chung GND?",
    "options": [
      "Điện trở 0Ω",
      "Tụ gốm 100nF",
      "Optocoupler (Cách ly quang, vd PC817 / EL357) hoặc Digital Isolator",
      "Cầu phân áp 2 điện trở"
    ],
    "answer": 2,
    "explain": "Optocoupler truyền tín hiệu bằng tia sáng hồng ngoại bên trong vỏ nhựa kín, cách ly hoàn toàn về điện lên tới 2.5–5 kV giữa 2 vùng mạch."
  },
  {
    "id": "q-iso3",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Trong mạch cầu phân áp đo pin 12V vào ADC 3.3V, nếu dùng cặp điện trở quá lớn (R1 = 3.3 MΩ, R2 = 1 MΩ) thì hiện tượng gì xảy ra khi nối vào chân ADC STM32?",
    "options": [
      "ADC đọc siêu chính xác hơn",
      "Điện áp ra tăng vọt lên 12V",
      "Pin 12V bị chập cháy",
      "Hiệu ứng Loading Effect (nội trở lấy mẫu ADC & dòng rò kéo sụt áp đọc xuống sai số lớn do R_th ≈ 767 kΩ >> 10 kΩ!)"
    ],
    "answer": 3,
    "explain": "Tụ lấy mẫu nội bộ (S&H) của ADC cần dòng nạp nhanh trong vài micro-giây. Nếu R_th > 10 kΩ, tụ ADC nạp không kịp gây sai số lớn (hoặc phải thêm tụ 100nF + Op-Amp Buffer)."
  },
  {
    "id": "q-bode1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Mạch lọc thông thấp RC bậc 1 có R = 1 kΩ và C = 100 nF. Tần số cắt f_c (−3 dB) và độ dốc suy hao sau f_c của mạch là bao nhiêu?",
    "options": [
      "f_c ≈ 1.59 kHz, độ dốc −20 dB/decade (giảm 10 lần biên độ mỗi khi tần số tăng 10 lần)",
      "f_c ≈ 159 Hz, độ dốc −40 dB/decade",
      "f_c ≈ 15.9 kHz, độ dốc −6 dB/decade",
      "f_c ≈ 100 kHz, không lệch pha"
    ],
    "answer": 0,
    "explain": "f_c = 1 / (2π · 1000 · 100×10⁻⁹) ≈ 1591.5 Hz ≈ 1.59 kHz. Mạch lọc bậc 1 có độ dốc −20 dB/decade và tại đúng f_c bị suy hao −3 dB (còn 70.7% biên độ) cùng lệch pha −45°."
  },
  {
    "id": "q-bode2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Khi nối trực tiếp một tụ gốm lớn (vd 100 nF) thẳng vào ngõ ra của Op-Amp cấu hình Buffer (Voltage Follower), rủi ro nghiêm trọng nào thường xảy ra?",
    "options": [
      "Điện áp ngõ ra tăng gấp đôi",
      "Op-Amp tự kích dao động (Oscillation / Ringing) do tụ tải kết hợp trở kháng ngõ ra R_o tạo thêm cực (Pole) làm tụt Phase Margin về gần 0°",
      "Tụ gốm biến thành cuộn cảm ngay ở 0 Hz",
      "Không có ảnh hưởng gì"
    ],
    "answer": 1,
    "explain": "Tải điện dung lớn ăn mòn dự trữ pha (Phase Margin) của vòng hồi tiếp Op-Amp. Giải pháp chuẩn: chèn 1 điện trở cách ly nhỏ R_iso (22Ω–100Ω) nối tiếp ở ngõ ra Op-Amp trước khi tới tụ tải!"
  },
  {
    "id": "q-bode3",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "remember",
    "q": "Tụ ghép nối tiếp (AC Coupling Capacitor) đặt ở đầu vào mạch khuếch đại âm thanh hoặc cảm biến AC đóng vai trò mạch lọc nào?",
    "options": [
      "Mạch lọc thông thấp (Low-Pass) chặn tần cao",
      "Mạch tăng áp Boost",
      "Mạch lọc thông cao (High-Pass) chặn thành phần điện áp một chiều DC (0 Hz) và chỉ cho tín hiệu xoay chiều AC đi qua",
      "Mạch chỉnh lưu cầu"
    ],
    "answer": 2,
    "explain": "Tụ nối tiếp kết hợp với điện trở thiên áp đầu vào tạo thành bộ lọc thông cao RC, giúp chặn hoàn toàn điện áp DC lệch tầng trong khi truyền sạch sóng AC."
  },
  {
    "id": "q-ind1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Trong mạch Cầu H (H-Bridge) dùng 4 N-MOSFET lái động cơ 24V, vì sao 2 MOSFET nhánh trên (High-Side) KHÔNG thể kích trực tiếp bằng nguồn 12V cố định giống nhánh dưới mà cần mạch Bootstrap?",
    "options": [
      "Vì động cơ không dùng PWM",
      "Vì N-MOSFET nhánh trên chạy ngược cực tính",
      "Vì nguồn 24V không có GND",
      "Vì khi N-MOSFET nhánh trên dẫn, chân Source của nó vọt lên gần 24V → chân Gate bắt buộc phải được nâng cao hơn Source (+10V, tức ~34V) nhờ tụ Bootstrap"
    ],
    "answer": 3,
    "explain": "N-MOSFET chỉ dẫn bão hòa khi V_GS ≈ 10V. Lúc nhánh trên dẫn, V_S ≈ 24V nên V_G phải đạt ~34V — tụ Bootstrap trong IC Gate Driver (IR2104/DRV8701) nạp khi nhánh dưới dẫn và \"đội\" áp lên khi nhánh trên mở."
  },
  {
    "id": "q-ind2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "remember",
    "q": "Trong mạch Cầu H điều khiển động cơ bằng PWM, mục đích bắt buộc của \"Dead-Time\" (thời gian chết vài trăm ns) là gì?",
    "options": [
      "Đảm bảo MOSFET trên và dưới cùng một nhánh KHÔNG BAO GIỜ mở trùng thời điểm gây chập xuyên nguồn (Shoot-Through)",
      "Làm giảm tốc độ tối đa của động cơ",
      "Tiết kiệm dung lượng Flash MCU",
      "Giảm chiều rộng dây đồng PCB"
    ],
    "answer": 0,
    "explain": "Nếu 2 MOSFET cùng nhánh mở chồng chéo dù chỉ 100 ns, dòng ngắn mạch hàng chục Ampe chạy thẳng từ V_bus xuống GND sẽ đốt cháy MOSFET tức thì."
  },
  {
    "id": "q-ind3",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Trên đường truyền công nghiệp RS-485 hoặc CAN Bus kéo cáp xoắn đôi dài hàng trăm mét, cần gắn điện trở đầu cuối (Termination Resistor) giá trị bao nhiêu và ở đâu?",
    "options": [
      "10 kΩ gắn ở mọi nút trên mạng",
      "120 Ω gắn tại ĐÚNG 2 đầu mút xa nhất của đường bus (khớp trở kháng đặc tính cáp xoắn đôi 120 Ω)",
      "0 Ω nối tắt A và B ở đầu nguồn",
      "4.7 kΩ kéo lên 5V ở giữa dây"
    ],
    "answer": 1,
    "explain": "Gắn đúng 2 điện trở 120 Ω ở 2 đầu cuối hấp thụ hoàn toàn năng lượng sóng tới, triệt tiêu phản xạ làm méo bit trên cáp dài."
  },
  {
    "id": "q-ind4",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Khi chọn Diode TVS chống ESD/Surge bảo vệ một đường tín hiệu hoạt động bình thường từ 0V đến 5V, thông số điện áp làm việc ngược V_RWM của TVS nên chọn thế nào?",
    "options": [
      "V_RWM = 3.3V để bảo vệ nhạy hơn",
      "V_RWM = 60V cho bền",
      "V_RWM ≥ 5.0V (vd 5.0V–5.5V) để TVS hoàn toàn \"tàng hình\" khi mạch chạy bình thường, và điện áp kẹp V_clamp phải thấp hơn ngưỡng chịu đựng tối đa của chân IC",
      "Không quan trọng V_RWM, chỉ cần chọn kích thước lớn"
    ],
    "answer": 2,
    "explain": "Nếu V_RWM < 5V, TVS sẽ rò dòng và kẹp mất tín hiệu 5V bình thường; còn V_clamp quá cao sẽ khiến chân IC chết trước khi TVS kịp bảo vệ!"
  },
  {
    "id": "q-ind5",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Trên layout PCB, vị trí đặt Diode TVS chống tĩnh điện ESD (IEC 61000-4-2) đúng kỹ thuật nhất nằm ở đâu?",
    "options": [
      "Nối qua một đoạn dây rẽ nhánh (Stub) dài 25 mm cho dễ layout",
      "Đặt cạnh chân nguồn của IC sau khi đã đi qua cả bo mạch",
      "Đặt ở góc xa nhất của bo PCB để tránh nhiễu",
      "Đặt ngay sát chân đầu nối (Connector USB / RS-485) và nối thẳng xuống mặt phẳng GND bằng đường đồng ngắn nhất trước khi dây đi tiếp vào IC"
    ],
    "answer": 3,
    "explain": "Xung ESD tăng cực nhanh (< 1 ns). Đặt TVS ngay cửa ngõ Connector theo kiểu đi thẳng (flow-through) giúp xả xung xuống GND ngay lập tức trước khi từ trường bức xạ lan sang toàn bo mạch."
  },
  {
    "id": "q-wc1",
    "track": "track-4",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Cầu hồi tiếp nguồn Buck có V_ref = 0.8V (±1%) và tỉ lệ R_top/R_bot thiết kế ra danh định 3.30V. Nếu bạn tiết kiệm dùng điện trở dung sai ±5% thay vì ±1%, điều gì xảy ra ở Trường hợp Xấu nhất (Worst-Case)?",
    "options": [
      "Khi R_top lệch +5% còn R_bot lệch −5%, tỉ số R_top/R_bot lệch tới ~+10.5% → V_out vọt lên > 3.60V có thể vượt ngưỡng tối đa 3.6V của STM32/ESP32",
      "Điện áp ra chỉ lệch đúng ±1%",
      "Hai sai số tự triệt tiêu thành 0%",
      "Nguồn Buck tự động chuyển sang 5V"
    ],
    "answer": 0,
    "explain": "Sai số chia nhau ở 2 biên ngược dấu cộng dồn: (1.05 / 0.95) ≈ 1.105 (+10.5%) cộng thêm ±1% của V_ref! Vì vậy cầu hồi tiếp nguồn xung BẮT BUỘC dùng điện trở ±1% (hoặc ±0.5%)."
  },
  {
    "id": "q-wc2",
    "track": "track-4",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Trong mạng CAN Bus, vì sao nhiều nút cùng phát đồng thời vẫn phân xử quyền ưu tiên (Arbitration) mà KHÔNG làm chập cháy bộ thu phát như UART?",
    "options": [
      "Vì CAN Bus chỉ cho phép 1 thiết bị gắn trên dây",
      "Vì trạng thái Dominant (bit 0) áp đảo Recessive (bit 1) theo cơ chế Wired-AND mà không gây ngắn mạch giữa 2 chân kéo mạnh trái chiều",
      "Vì CAN Bus truyền bằng cáp quang",
      "Vì tốc độ CAN Bus luôn nhỏ hơn 100 bps"
    ],
    "answer": 1,
    "explain": "Ở trạng thái Recessive (bit 1), bộ thu phát thả nổi để điện trở 120 Ω giữ V_diff ≈ 0V; ở trạng thái Dominant (bit 0), nút phát kéo CANH lên ~3.5V và CANL xuống ~1.5V — nút nào gửi bit 0 trước sẽ thắng quyền phát."
  },
  {
    "id": "q-t0-9",
    "track": "track-0",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Một pin 9V nối tiếp với một điện trở R = 1 kΩ và 1 LED đỏ (V_f = 2.0V). Dòng điện chạy qua LED xấp xỉ bao nhiêu mA?",
    "options": [
      "9.0 mA",
      "2.0 mA",
      "7.0 mA",
      "11.0 mA"
    ],
    "answer": 2,
    "explain": "Theo định luật Ohm: I = (V_pin − V_f) / R = (9V − 2V) / 1000 Ω = 0.007 A = 7.0 mA (sáng bền an toàn!)."
  },
  {
    "id": "q-t0-10",
    "track": "track-0",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Trên vỏ một con tụ gốm dán ghi mã 3 số \"105\". Dung lượng của tụ này bằng bao nhiêu?",
    "options": [
      "105 pF",
      "100 nF (0.1 µF)",
      "10 µF",
      "1 µF (1000 nF)"
    ],
    "answer": 3,
    "explain": "105 = 10 × 10⁵ pF = 1.000.000 pF = 1000 nF = 1 µF! (Nhớ nhanh: 103 = 10 nF, 104 = 100 nF, 105 = 1 µF)."
  },
  {
    "id": "q-t0-11",
    "track": "track-0",
    "axis": "basics",
    "bloom": "remember",
    "q": "Khi dùng Breadboard 830 lỗ cắm một con điện trở 330 Ω, cách cắm nào dưới đây là SAI (gây nối tắt 2 đầu điện trở)?",
    "options": [
      "Cắm cả 2 chân vào CÙNG 1 cột 5 lỗ (vd lỗ A10 và lỗ E10)",
      "Cắm 2 chân vắt qua rãnh chia ở giữa (hàng E sang hàng F)",
      "Cắm 2 chân vào 2 cột đánh số khác nhau (vd cột 10 và cột 14)",
      "Cắm 1 chân vào thanh nguồn đỏ (+) và 1 chân vào lỗ A10"
    ],
    "answer": 0,
    "explain": "5 lỗ A–E trên cùng 1 cột được nối liền bằng thanh đồng bên dưới — cắm cả 2 chân vào cùng 1 cột sẽ tự nối tắt linh kiện!"
  },
  {
    "id": "q-t0-12",
    "track": "track-0",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Quy đổi đơn vị: dòng điện I = 250 µA tương đương bao nhiêu mA và công suất P khi nguồn là 4V bằng bao nhiêu mW?",
    "options": [
      "2.5 mA và 10 mW",
      "0.25 mA và 1.0 mW",
      "25 mA và 100 mW",
      "0.025 mA và 0.1 mW"
    ],
    "answer": 1,
    "explain": "1 mA = 1000 µA ⇒ 250 µA = 0.25 mA. Công suất P = V × I = 4V × 0.25 mA = 1.0 mW."
  },
  {
    "id": "q-pcb2-1",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "calculate",
    "q": "Trên bo mạch 2 lớp đồng 1 oz (35 µm), theo chuẩn IPC-2221 với độ tăng nhiệt cho phép ΔT = 10°C, đường nguồn 1.0 A ở lớp ngoài cần bề rộng tối thiểu khoảng bao nhiêu?",
    "options": [
      "6 mil (0.15 mm)",
      "100 mil (2.54 mm)",
      "12–15 mil (~0.35 mm)",
      "2 mil (0.05 mm)"
    ],
    "answer": 2,
    "explain": "Dòng 1A lớp ngoài 1 oz ΔT=10°C cần ~12 mil (~0.3 mm); thực tế kỹ sư thường lấy dư lên 20–25 mil (0.5–0.6 mm) để giảm sụt áp."
  },
  {
    "id": "q-pcb2-2",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Trong Altium/KiCad, vì sao đường dây mạch in luôn nên bẻ góc 45° (Mitered) thay vì bẻ góc vuông 90° sắc nhọn?",
    "options": [
      "Chỉ để cho đẹp mắt",
      "Vì xưởng PCB không thể in góc 90°",
      "Vì góc 45° làm tăng dòng điện gấp đôi",
      "Giảm chiều dài dây, giảm hiện tượng ăn mòn acid tạo bẫy góc nhọn (Acid Trap) và giảm thay đổi điện dung cục bộ ở tần số cao"
    ],
    "answer": 3,
    "explain": "Bẻ góc 45° vừa gọn, đẹp, tối ưu quá trình ăn mòn đồng (etching) vừa hạn chế gián đoạn trở kháng ở góc cua."
  },
  {
    "id": "q-pcb2-3",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "analyze",
    "q": "Sau khi chỉnh sửa di chuyển dây trên PCB có phủ đồng Polygon Pour GND, thao tác nào BẮT BUỘC phải làm trước khi chạy DRC và xuất Gerber?",
    "options": [
      "Đổ lại toàn bộ vùng đồng (Repour All Polygons — phím T+G+A trong Altium / phím B trong KiCad)",
      "Xóa toàn bộ lớp Silkscreen",
      "Đổi sang chế độ 3D rồi tắt máy",
      "Tắt luật Clearance"
    ],
    "answer": 0,
    "explain": "Nếu không Repour Polygon sau khi di dây, vùng đồng cũ vẫn đè lên dây mới gây hàng loạt lỗi chập Short-Circuit trên bo thật!"
  },
  {
    "id": "q-pcb2-4",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Khoảng cách an toàn tối thiểu từ đường đồng/Via tới mép cắt cơ khí (Board Edge Keep-Out) trên đa số xưởng PCB (như JLCPCB) là bao nhiêu?",
    "options": [
      "0.01 mm",
      "≥ 0.3 mm (thực tế kỹ sư thường giữ ≥ 0.5 mm cho an toàn dao phay V-Cut/Router)",
      "5.0 mm",
      "Không cần giữ khoảng cách"
    ],
    "answer": 1,
    "explain": "Dao phay cắt bo (Routing/V-Cut) có dung sai cơ khí ±0.15–0.2 mm; giữ đồng cách mép ≥ 0.3–0.5 mm tránh dao phay cắt đứt hoặc làm lộ đồng chạm vỏ."
  },
  {
    "id": "q-rf1",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Trên bo ESP32-C3 dùng anten PCB 2.4 GHz, nguyên tắc layout nào QUAN TRỌNG NHẤT để không bị tụt cự ly phát sóng Wi-Fi từ 50 m xuống còn 2 m?",
    "options": [
      "Phủ kín mặt phẳng GND dưới bụng anten để chống nhiễu",
      "Đặt pin Li-ion bọc nhôm ngay bên trên anten",
      "Đặt anten nhô sát mép/góc bo và XÓA TRẮNG hoàn toàn đồng trên mọi lớp bên dưới vùng anten (Antenna Keepout)",
      "Đi đường RF 2.4 GHz dài 80 mm bằng dây 6 mil"
    ],
    "answer": 2,
    "explain": "Mặt phẳng đồng dưới bụng anten PCB phản xạ ngược từ trường bức xạ và làm lệch hẳn tần số cộng hưởng 2.4 GHz!"
  },
  {
    "id": "q-rf2",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Mục đích của 3 pad linh kiện 0402 sắp xếp dạng hình chữ Pi (C1 – L1 – C2) đặt nối tiếp trên đường 50 Ω giữa chân RF IC và Anten là gì?",
    "options": [
      "Để hạ điện áp 5V xuống 3.3V",
      "Để chống cắm ngược pin",
      "Để làm cầu phân áp ADC",
      "Mạng phối hợp trở kháng Pi-Matching giúp tinh chỉnh độ khớp 50 Ω (S11 < −10 dB) sau khi lắp bo vào vỏ hộp nhựa thật"
    ],
    "answer": 3,
    "explain": "Vỏ nhựa và linh kiện xung quanh luôn làm lệch nhẹ trở kháng anten; có sẵn 3 pad Pi-Matching giúp kỹ sư cân chỉnh lại 50 Ω nhanh chóng bằng VNA mà không phải vẽ lại PCB."
  },
  {
    "id": "q-emc1",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi đo tiền kiểm định EMC thấy dây cáp USB phát xạ nhiễu đồng pha (Common-Mode Noise) mạnh ở dải 50–150 MHz, linh kiện nào đặt ngay sát cổng USB chặn nhiễu hiệu quả nhất?",
    "options": [
      "Cuộn chặn đồng pha Common-Mode Choke (CMC) chuyên dụng cho USB 90 Ω",
      "Điện trở 10 kΩ nối tiếp",
      "Tụ hóa 470 µF",
      "Diode chỉnh lưu 1N4007"
    ],
    "answer": 0,
    "explain": "Common-Mode Choke cho dòng tín hiệu vi sai D+/D− đi qua gần như không suy hao (từ thông triệt tiêu nhau) nhưng tạo trở kháng cực cao chặn dòng nhiễu Common-Mode chạy cùng chiều!"
  },
  {
    "id": "q-emc2",
    "track": "track-4",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một nhánh nguồn 3.3V cấp cho module Wi-Fi có dòng đỉnh 450 mA cần gắn Ferrite Bead lọc nhiễu cao tần. Dòng định mức tối thiểu của Ferrite Bead nên chọn là bao nhiêu để tránh bão hòa lõi từ DC?",
    "options": [
      "200 mA",
      "≥ 1000 mA (≥ 2× dòng đỉnh để lõi Ferrite không bị bão hòa mất trở kháng lọc)",
      "500 mA (vừa sát dòng đỉnh)",
      "10 mA"
    ],
    "answer": 1,
    "explain": "Đồ thị DC Bias của Ferrite Bead cho thấy khi dòng DC chạm 50–80% I_rated, trở kháng lọc (Ω @ 100 MHz) tụt thảm hại — luôn chọn I_rated ≥ 2× đến 3× dòng đỉnh."
  },
  {
    "id": "q-pwr1",
    "track": "track-4",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Một thiết bị chạy Pin Li-ion 1S (điện áp biến thiên từ 4.2V lúc đầy xuống 3.0V lúc gần cạn) cần nguồn ổn định ĐÚNG 3.30V xuyên suốt vòng pin. Kiến trúc nguồn nào là tối ưu nhất?",
    "options": [
      "LDO AMS1117-3.3",
      "Chỉ dùng Buck Converter hạ áp",
      "Buck-Boost Converter (vd TPS63020 — tự động hạ áp khi pin > 3.3V và nâng áp khi pin < 3.3V!)",
      "Cầu phân áp 2 điện trở"
    ],
    "answer": 2,
    "explain": "Vì 3.3V nằm giữa dải điện áp pin (3.0V–4.2V), Buck thuần sẽ tụt áp khi pin < 3.4V còn Boost thuần không hạ áp được khi pin 4.2V — Buck-Boost khai thác được 100% dung lượng pin!"
  },
  {
    "id": "q-pwr2",
    "track": "track-4",
    "axis": "bringup_debug",
    "bloom": "calculate",
    "q": "Nếu nối trực tiếp 1 tụ gốm 100 µF trống vào đường VBUS 5V của cổng USB (thời gian tăng áp lúc cắm cáp Δt ≈ 50 µs), dòng nạp đỉnh tức thời (Inrush Current) ước tính bằng I = C·ΔV/Δt là bao nhiêu?",
    "options": [
      "0.1 A (rất nhỏ)",
      "0.01 A",
      "0.5 A",
      "10 A (gây sụt áp VBUS & đánh lửa đầu cắm — vi phạm chuẩn USB ≤ 10 µF!)"
    ],
    "answer": 3,
    "explain": "I = 100×10⁻⁶ × 5 / (50×10⁻⁶) = 10 A! Do đó chuẩn USB giới hạn tổng tụ trực tiếp sau VBUS ≤ 10 µF, hoặc phải dùng IC Load Switch có Soft-Start."
  },
  {
    "id": "q-spice1",
    "track": "track-4",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Trong phần mềm mô phỏng mạch miễn phí LTspice / KiCad ngspice, lệnh phân tích nào dùng để vẽ biểu đồ Bode (độ lợi dB và góc pha theo tần số) nhằm kiểm tra mạch lọc và Phase Margin Op-Amp?",
    "options": [
      ".ac dec (AC Small-Signal Analysis — quét tần số logarit)",
      ".tran (Transient — theo thời gian)",
      ".dc (DC Sweep)",
      ".op (DC Operating Point)"
    ],
    "answer": 0,
    "explain": "Lệnh `.ac dec 100 10 1Meg` quét 100 điểm mỗi decade từ 10 Hz đến 1 MHz và vẽ trực tiếp biểu đồ Bode Biên độ (dB) + Pha (°)!"
  },
  {
    "id": "q-gnd1",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "understand",
    "q": "Với tín hiệu xung vuông tần số cao (SPI 20 MHz, USB, Clock MCU), dòng điện hồi tiếp (Return Current) trên mặt phẳng L2 GND sẽ chọn chạy theo đường nào?",
    "options": [
      "Đường thẳng ngắn nhất nối từ tải về cực âm nguồn (trở kháng DC thấp nhất)",
      "Bám sát ngay bên dưới dây tín hiệu trên mặt phẳng L2 GND (đường có điện cảm vòng nhỏ nhất)",
      "Tản đều ra toàn bộ 4 góc bo mạch",
      "Chạy ngược lên lớp Silkscreen"
    ],
    "answer": 1,
    "explain": "Ở tần số > 100 kHz, cảm kháng X_L = 2πfL chi phối hoàn toàn nên dòng hồi tiếp bám sát ngay dưới dây tín hiệu để triệt tiêu diện tích vòng từ trường."
  },
  {
    "id": "q-gnd2",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi thiết kế mạch hỗn hợp có cả MCU (Digital) và ADC 16-bit (Analog) trên PCB 4 lớp, phương pháp nối đất nào an toàn và ít rủi ro EMI nhất trong thực tế hiện đại?",
    "options": [
      "Cắt đôi mặt phẳng L2 GND thành 2 đảo rời nhau và đi dây SPI băng ngang khe cắt",
      "Không nối GND Analog với GND Digital",
      "Dùng 1 mặt phẳng Solid GND Plane liền mạch và phân vùng bố trí linh kiện Analog/Digital/Power tách biệt về mặt địa lý",
      "Chỉ nối GND bằng một dây mảnh 6 mil vòng quanh viền bo"
    ],
    "answer": 2,
    "explain": "Solid GND Plane kết hợp phân vùng bố trí (Partitioning) đảm bảo dòng hồi tiếp Digital tự khép kín trong khu vực Digital mà không cần tạo khe cắt nguy hiểm."
  },
  {
    "id": "q-gnd3",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Một đường xung Clock 48 MHz chuyển từ lớp Top (L1) xuống lớp Bottom (L4) trên bo 4 lớp (stackup Sig / GND / GND / Sig). Cần đặt thêm gì ngay cạnh Via tín hiệu để không gián đoạn dòng hồi tiếp?",
    "options": [
      "Một điện trở 10 kΩ nối lên VCC",
      "Không cần thêm gì vì dòng hồi tiếp tự xuyên qua lõi FR-4",
      "Một tụ hóa 470 µF",
      "1–2 Via nối GND (Return / Stitching Via) sát ngay cạnh Via tín hiệu để nối L2 và L3"
    ],
    "answer": 3,
    "explain": "Return Via giúp dòng hồi tiếp chuyển mượt từ mặt phẳng tham chiếu L2 sang L3 ngay tại điểm chuyển lớp thay vì chạy vòng lớn gây bức xạ EMI."
  },
  {
    "id": "q-gnd4",
    "track": "track-3",
    "axis": "pcb_2l",
    "bloom": "understand",
    "q": "Trên bo PCB 2 lớp không có lớp Internal GND riêng, lỗi bố trí nào gây hỏng đường hồi tiếp (Return Path) nghiêm trọng nhất?",
    "options": [
      "Đi nhiều dây dài cắt ngang chằng chịt trên lớp Bottom tạo thành các khe rãnh chia cắt mảng đồng GND",
      "Phủ đồng GND trên lớp Bottom và châm nhiều Via nối với các đảo GND lớp Top",
      "Đặt tụ 100 nF sát chân VDD/VSS của MCU",
      "Đi dây nguồn bản rộng 30 mil"
    ],
    "answer": 0,
    "explain": "Trên bo 2 lớp, cố gắng đi tối đa dây trên lớp Top để giữ lớp Bottom làm mặt phẳng GND càng liền mạch càng tốt."
  },
  {
    "id": "q-gnd5",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Tại sao kỹ sư thường dùng kỹ thuật Star Ground (đất hình sao) tại một điểm quy tụ cho mạch công suất lớn hoặc mạch khuếch đại âm thanh tần số thấp?",
    "options": [
      "Để tăng điện cảm đường đất lên mức cao nhất",
      "Ngăn dòng công suất lớn (vài Ampe) chạy chung qua đoạn dây đất của mạch tín hiệu nhỏ gây sụt áp nhiễu Ground Bounce",
      "Vì Altium bắt buộc mọi mạch phải vẽ hình ngôi sao",
      "Để tiết kiệm diện tích phủ đồng"
    ],
    "answer": 1,
    "explain": "Nếu dòng tải 5A chạy qua đoạn dây đồng có điện trở 20 mΩ dùng chung với mạch cảm biến, nó sẽ bơm ngay 100 mV nhiễu vào điểm tham chiếu 0V của cảm biến."
  },
  {
    "id": "q-gnd6",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Nếu một dây tín hiệu USB D+/D− bắt buộc phải đi ngang qua một khe hở (Split) trên mặt phẳng L2 GND, hệ quả trực tiếp là gì?",
    "options": [
      "Tốc độ truyền USB tăng gấp đôi",
      "Giảm điện dung ký sinh của dây USB",
      "Trở kháng vi sai 90Ω bị nhảy vọt tại khe cắt và dòng hồi tiếp chạy vòng tạo ăng-ten phát xạ EMI mạnh",
      "Không có ảnh hưởng gì vì USB là tín hiệu vi sai"
    ],
    "answer": 2,
    "explain": "Dù là tín hiệu vi sai, phần lớn trường điện từ vẫn ghép với mặt phẳng tham chiếu L2 GND; cắt khe làm mất liên tục trở kháng và tăng mạnh bức xạ chế độ chung."
  },
  {
    "id": "q-gnd7",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Khi dùng Oscilloscope đo gợn sóng (Ripple) nguồn Buck 3.3V, vì sao kẹp dây mát cá sấu dài 15 cm lại hiển thị các gai nhiễu giả cao gấp 5–10 lần thực tế?",
    "options": [
      "Vì kẹp cá sấu bị oxi hóa không dẫn điện",
      "Vì Oscilloscope bị hỏng kênh CH1",
      "Vì nguồn Buck chỉ đo được bằng đồng hồ DMM",
      "Vòng dây mát dài 15 cm đóng vai trò như một cuộn dây ăng-ten thu từ trường đóng cắt từ cuộn cảm L1"
    ],
    "answer": 3,
    "explain": "Luôn tháo kẹp cá sấu và dùng lò xo tiếp mát ngắn (Ground Spring) chọc thẳng vào 2 đầu tụ ngõ ra C_out để thu nhỏ diện tích vòng đo."
  },
  {
    "id": "q-gnd8",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Hàng rào Via Stitching (Picket Fence) nối đất rải dọc theo chu vi mép bo mạch 4 lớp có tác dụng chính là gì?",
    "options": [
      "Tạo lồng Faraday nối chặt các lớp GND lại với nhau, chặn sóng điện từ bức xạ thoát ra từ cạnh hở của PCB",
      "Làm tăng độ dẫn nhiệt của lớp Silkscreen",
      "Giúp hàn tay tụ 0603 dễ hơn",
      "Thay thế hoàn toàn tụ lọc nguồn 100 nF"
    ],
    "answer": 0,
    "explain": "Via Stitching với khoảng cách bước < λ/20 tại tần số nhiễu giúp bịt kín khe cộng hưởng giữa các mặt phẳng đồng ở mép bo."
  },
  {
    "id": "q-esd1",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Trong Datasheet Diode TVS bảo vệ cổng USB (như USBLC6-2SC6), thông số V_RWM (Reverse Standoff Voltage) mang ý nghĩa gì?",
    "options": [
      "Điện áp tối thiểu để TVS bắt đầu phát sáng",
      "Điện áp làm việc tối đa của đường tín hiệu mà tại đó TVS vẫn khóa kín (dòng rò không đáng kể)",
      "Điện áp đánh thủng phá hủy vĩnh viễn TVS",
      "Điện trở nội của Diode khi dẫn thuận"
    ],
    "answer": 1,
    "explain": "Luôn chọn V_RWM ≥ điện áp hoạt động lớn nhất của đường mạch (vd đường 5V chọn V_RWM ≥ 5.0V–5.5V) để TVS không ăn dòng rò lúc bình thường."
  },
  {
    "id": "q-esd2",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Vì sao KHÔNG ĐƯỢC dùng Diode TVS bảo vệ nguồn (như SMF5.0A có điện dung ~400 pF) để bảo vệ cặp dây dữ liệu USB High-Speed hoặc CAN?",
    "options": [
      "Vì SMF5.0A không chịu được điện áp 3.3V",
      "Vì SMF5.0A có vỏ quá nhỏ không hàn được",
      "Điện dung ký sinh hàng trăm pF sẽ lọc bỏ cạnh xung tốc độ cao làm bẹp hoàn toàn tín hiệu dữ liệu (phải chọn TVS chuyên dụng C_IO < 1–3 pF)",
      "Vì SMF5.0A làm đảo chiều dữ liệu D+ và D−"
    ],
    "answer": 2,
    "explain": "Đường dữ liệu tốc độ cao yêu cầu TVS siêu thấp điện dung (Low-Capacitance ESD Array, thường 0.3–2 pF) để không làm méo mắt tín hiệu."
  },
  {
    "id": "q-esd3",
    "track": "track-3",
    "axis": "pcb_2l",
    "bloom": "analyze",
    "q": "Khi layout Diode TVS bảo vệ cổng USB-C hoặc RS-485, vị trí và cách đi dây nào đúng chuẩn kỹ thuật nhất?",
    "options": [
      "Đặt TVS sát chân MCU, càng xa cổng USB càng tốt",
      "Rẽ một nhánh dây dài 20 mm từ đường USB tới TVS đặt ở góc bo",
      "Đặt TVS ở lớp khác và nối bằng dây mảnh 4 mil dài",
      "Đặt TVS ngay sát cổng kết nối, đi dây tín hiệu xuyên thẳng qua pad TVS rồi mới vào IC, chân GND TVS cắm thẳng Via xuống mặt GND"
    ],
    "answer": 3,
    "explain": "Kiểu đi dây Flow-Through ngay sát cổng kết nối giảm tối đa độ tự cảm ký sinh L_stub, đảm bảo xung ESD 8 kV được xả ngay tại cửa ngõ."
  },
  {
    "id": "q-esd4",
    "track": "track-2",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Mạch dùng nguồn 12V dòng tải 3A. Nếu dùng Diode Schottky chống ngược cực (V_f = 0.5V) so với P-MOSFET (R_DS(on) = 30 mΩ), công suất tỏa nhiệt tổn hao của hai phương án lần lượt là bao nhiêu?",
    "options": [
      "Diode: 1.50 W (rất nóng) vs P-MOSFET: 0.27 W (mát hơn gấp 5.5 lần)",
      "Diode: 0.27 W vs P-MOSFET: 1.50 W",
      "Cả hai đều tỏa nhiệt đúng 3.0 W",
      "Diode: 0.50 W vs P-MOSFET: 3.00 W"
    ],
    "answer": 0,
    "explain": "P_diode = V_f × I = 0.5 × 3 = 1.50 W. P_mos = I² × R_DS(on) = 9 × 0.03 = 0.27 W — P-MOSFET vượt trội rõ rệt ở dòng tải lớn."
  },
  {
    "id": "q-esd5",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Khi dùng P-MOSFET chống cắm ngược cực cho nguồn 24V DC, tại sao bắt buộc phải mắc thêm một Diode Zener (vd 12V) và điện trở kéo ở chân Gate–Source?",
    "options": [
      "Để tăng dòng tải lên gấp đôi",
      "Vì đa số MOSFET chỉ có ngưỡng V_GS(max) = ±20V; nếu cấp thẳng 24V sẽ đánh thủng lớp oxit cổng Gate!",
      "Để biến P-MOSFET thành Diode phát quang",
      "Để chuyển nguồn 24V thành 5V"
    ],
    "answer": 1,
    "explain": "Zener 12V kẹp áp |V_GS| an toàn ở mức 12V (đủ mở bão hòa MOSFET nhưng thấp hơn nhiều ngưỡng phá hủy 20V)."
  },
  {
    "id": "q-esd6",
    "track": "track-2",
    "axis": "basics",
    "bloom": "understand",
    "q": "Sự khác nhau cơ bản giữa Diode TVS một chiều (Unidirectional) và hai chiều (Bidirectional) là gì?",
    "options": [
      "Loại một chiều chỉ dùng cho dòng AC 220V",
      "Loại hai chiều không bảo vệ được tia tĩnh điện ESD",
      "Loại một chiều dùng cho đường tín hiệu/nguồn đơn cực (0V đến +VCC); loại hai chiều dùng cho tín hiệu đối xứng âm–dương (RS-485, Audio, AC)",
      "Hai loại hoàn toàn giống nhau về đặc tuyến điện"
    ],
    "answer": 2,
    "explain": "TVS một chiều kẹp áp âm ở ~−0.7V nên không thể gắn lên đường tín hiệu có bán kỳ âm như RS-485 (−7V..+12V) hay âm thanh AC."
  },
  {
    "id": "q-esd7",
    "track": "track-2",
    "axis": "bringup_debug",
    "bloom": "understand",
    "q": "Khi thiết kế mạch bảo vệ ngõ vào nguồn 5V gồm cầu chì tự phục hồi (PTC Polyfuse) và Diode TVS 5V, thứ tự mắc từ cổng cắm vào mạch phải như thế nào?",
    "options": [
      "TVS đặt trước → PTC đặt sau → Mạch tải",
      "Mắc PTC song song với TVS và nối xuống GND",
      "Chỉ cần PTC là đủ chặn xung sét ESD",
      "Cổng nguồn → PTC (nối tiếp) → TVS (song song xuống GND) → Mạch tải"
    ],
    "answer": 3,
    "explain": "Khi người dùng cắm nhầm nguồn quá áp lâu dài (vd 12V vào cổng 5V), TVS dẫn xả dòng lớn làm PTC nóng lên và tự ngắt mạch, cứu cả TVS lẫn mạch tải."
  },
  {
    "id": "q-bat1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "remember",
    "q": "Quy trình sạc tiêu chuẩn an toàn cho 1 cell pin Li-Ion/LiPo 1S (3.7V danh định) diễn ra theo thứ tự các giai đoạn nào?",
    "options": [
      "Pre-charge (nếu < 3.0V) → Constant Current (CC) → Constant Voltage (CV giữ 4.20V) → Cắt sạc khi dòng ≤ 0.1C",
      "Cấp thẳng 5.0V cố định qua điện trở 10 Ω",
      "Constant Voltage (CV) trước rồi mới sang Constant Current (CC)",
      "Sạc liên tục 4.5V không bao giờ cần cắt sạc"
    ],
    "answer": 0,
    "explain": "Pin Li-Ion cực kỳ nhạy với điện áp đỉnh: vượt 4.25V gây phân hủy điện phân, phồng pin và nguy cơ cháy nổ Thermal Runaway."
  },
  {
    "id": "q-bat2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Nếu dùng IC sạc TP4056 trần (không có mạch Power-Path) và hệ thống vẫn đang tiêu thụ dòng tải 150 mA trực tiếp từ chân pin trong lúc sạc (ngưỡng cắt sạc 100 mA), chuyện gì sẽ xảy ra?",
    "options": [
      "Pin sạc nhanh gấp đôi bình thường",
      "Dòng ra khỏi TP4056 luôn ≥ 150 mA nên IC không bao giờ cắt sạc ở 4.20V, giữ pin ở áp đỉnh liên tục gây chai/phồng pin nhanh!",
      "TP4056 tự động chuyển sang chế độ tăng áp Boost 5V",
      "Hệ thống tự động tắt nguồn ngay lập tức"
    ],
    "answer": 1,
    "explain": "Đây là lỗi kinh điển nhất ở mạch DIY! Cần mạch Power-Path (P-MOSFET + Schottky hoặc IC chuyên dụng BQ24075/MCP73871) để cấp tải thẳng từ USB khi đang cắm sạc."
  },
  {
    "id": "q-bat3",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một thiết bị dùng pin Li-Ion 1S 2000 mAh (3.7V), mạch tiêu thụ trung bình 80 mA ở 3.3V qua Buck-Boost hiệu suất η = 85%. Thời gian chạy ước tính khoảng bao nhiêu giờ?",
    "options": [
      "Khoảng 5 giờ",
      "Khoảng 100 giờ",
      "Khoảng 21–24 giờ",
      "Khoảng 2 giờ"
    ],
    "answer": 2,
    "explain": "Năng lượng pin ≈ 3.7V × 2Ah = 7.4 Wh. Công suất tải 3.3V × 0.08A = 0.264 W; công suất hút từ pin ≈ 0.264 / 0.85 ≈ 0.31 W → t ≈ 7.4 / 0.31 ≈ 23.8 giờ."
  },
  {
    "id": "q-bat4",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "calculate",
    "q": "Với IC sạc TP4056 (công thức I_chg ≈ 1200 / R_prog), nếu pin LiPo chỉ có dung lượng 400 mAh và bạn muốn sạc an toàn ở dòng 0.5C (200 mA), nên chọn R_prog gần nhất bằng bao nhiêu?",
    "options": [
      "1.2 kΩ (1000 mA)",
      "100 Ω",
      "100 kΩ",
      "6.0 kΩ (chọn chuẩn E24 là 6.2 kΩ → ~194 mA)"
    ],
    "answer": 3,
    "explain": "R_prog = 1200 / 0.2A = 6000 Ω (6 kΩ). Sạc dòng 1A (2.5C) cho pin 400 mAh sẽ làm pin quá nóng và phồng nhanh."
  },
  {
    "id": "q-bat5",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Vì sao các IC sạc Li-Ion chuẩn thương mại đều yêu cầu nối cảm biến nhiệt NTC 10 kΩ áp sát thân pin vào chân TEMP?",
    "options": [
      "Ngắt sạc tự động khi pin dưới 0°C (tránh mạ Lithium gây chập nội) hoặc trên 45°C (tránh quá nhiệt cháy nổ)",
      "Để đo dung lượng còn lại của pin theo phần trăm",
      "Để tăng dòng sạc lên 3A khi trời lạnh",
      "Để giảm điện trở nội của dây USB"
    ],
    "answer": 0,
    "explain": "Theo chuẩn an toàn JEITA, sạc pin Li-Ion ở nhiệt độ < 0°C gây hiện tượng Lithium Plating tạo sợi tinh thể đâm thủng màng ngăn."
  },
  {
    "id": "q-bat6",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Trong mạch bảo vệ pin Li-Ion 1S kinh điển (DW01A + cặp N-MOSFET đấu lưng FS8205A), tại sao cần tới 2 MOSFET mắc nối tiếp ngược chiều nhau thay vì 1 MOSFET?",
    "options": [
      "Để tăng gấp đôi điện áp đầu ra lên 7.4V",
      "Vì mỗi MOSFET có Body Diode nội dẫn theo 1 chiều; đấu ngược lưng (Back-to-Back) giúp ngắt độc lập chiều Sạc (quá áp) và chiều Xả (xả kiệt/ngắn mạch)",
      "Để giảm giá thành linh kiện",
      "Vì DW01A không xuất được tín hiệu ra 1 chân"
    ],
    "answer": 1,
    "explain": "Khi ngắt xả (pin < 2.5V), MOSFET xả tắt nhưng dòng sạc vẫn chảy qua Body Diode của nó để cứu pin sống lại khi cắm sạc."
  },
  {
    "id": "q-bat7",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "IC sạc tuyến tính TP4056 lấy nguồn USB 5.0V để sạc dòng 1.0A cho cell pin đang cạn ở 3.2V. Công suất tỏa nhiệt tức thời trên thân IC TP4056 là bao nhiêu?",
    "options": [
      "0.32 W",
      "3.20 W",
      "1.80 W (rất nóng — bắt buộc có mảng Thermal Via xuống mặt đồng GND rộng)",
      "5.00 W"
    ],
    "answer": 2,
    "explain": "P_loss = (V_in − V_bat) × I_chg = (5.0 − 3.2) × 1.0 = 1.80 W. Nếu thiếu tản nhiệt, IC sẽ tự giảm dòng sạc (Thermal Regulation) hoặc quá nhiệt."
  },
  {
    "id": "q-bat8",
    "track": "track-4",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Trong mạch Power-Path rời đơn giản (P-MOSFET + Diode Schottky + trở kéo 10kΩ từ Gate xuống GND), khi bạn cắm nguồn USB 5V vào thì trạng thái của P-MOSFET nối với pin 4.2V sẽ là gì?",
    "options": [
      "P-MOSFET mở hoàn toàn để nối thẳng USB 5V vào pin 4.2V",
      "P-MOSFET bị đánh thủng ngay lập tức",
      "Diode Schottky tự ngắt hoàn toàn nguồn USB",
      "Gate lên 5V > Source (~4.7V) nên V_GS > 0 → P-MOSFET khóa kín, tách pin ra khỏi tải để tải chạy hoàn toàn bằng USB qua Diode Schottky"
    ],
    "answer": 3,
    "explain": "Khi rút USB, điện trở 10kΩ kéo Gate xuống 0V → V_GS = −4.2V < 0 → P-MOSFET lập tức mở thông nuôi hệ thống từ pin với sụt áp gần bằng 0."
  },
  {
    "id": "q-adc1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Cảm biến xuất tín hiệu 0–3.3V qua cầu phân áp có trở kháng tương đương R_th = 100 kΩ đưa thẳng vào ADC 12-bit STM32 có tụ lấy mẫu C_SH = 5 pF. Tại sao giá trị ADC đo được thường bị sụt và sai lệch mạnh?",
    "options": [
      "Hằng số thời gian τ = R_th·C_SH quá lớn khiến tụ C_SH không kịp nạp đầy điện áp thật trong thời gian lấy mẫu ngắn (cần gắn tụ C_shunt 10–100nF hoặc Op-Amp Buffer)",
      "Vì STM32 chỉ đọc được tín hiệu số 0/1",
      "Vì cầu phân áp 100 kΩ làm cháy chân ADC",
      "Vì 12-bit không đo được điện áp dưới 5V"
    ],
    "answer": 0,
    "explain": "Để sai số < 0.5 LSB ở 12-bit cần t_sample ≥ 9·τ. Với R_th = 100 kΩ, nên đặt thêm tụ 10nF–100nF sát chân ADC (làm bể dự trữ điện tích) hoặc dùng Op-Amp đệm."
  },
  {
    "id": "q-adc2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một ADC 12-bit dùng điện áp tham chiếu V_REF = 3.300 V. Độ phân giải 1 LSB (bước nhảy điện áp nhỏ nhất đo được) xấp xỉ bằng bao nhiêu?",
    "options": [
      "3.30 mV",
      "0.806 mV (3300 mV / 4096)",
      "12.0 mV",
      "0.08 mV"
    ],
    "answer": 1,
    "explain": "12-bit có 2¹² = 4096 mức lượng tử → 1 LSB = 3.300 / 4096 ≈ 0.0008057 V ≈ 0.806 mV."
  },
  {
    "id": "q-adc3",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Cần khuếch đại tín hiệu cảm biến tần số tối đa f_sig = 20 kHz với độ lợi A_v = 50 lần bằng 1 tầng Op-Amp. Tích độ lợi–băng thông (GBW) tối thiểu của Op-Amp nên chọn là bao nhiêu để không bị suy hao biên độ?",
    "options": [
      "20 kHz",
      "100 kHz",
      "≥ 10 MHz (quy tắc kỹ sư: GBW ≥ 10 × A_v × f_sig = 10 × 50 × 20 kHz)",
      "1 kHz"
    ],
    "answer": 2,
    "explain": "Tại tần số f = GBW / A_v, độ lợi đã bị tụt −3 dB (mất 30% biên độ)! Do đó luôn chọn biên dự phòng GBW tối thiểu gấp 10 lần tích A_v × f_sig."
  },
  {
    "id": "q-adc4",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Khi dùng Op-Amp LM358 huyền thoại với nguồn đơn +3.3V và GND (0V), nhược điểm lớn nhất cần chú ý là gì?",
    "options": [
      "LM358 không thể chạy được ở tần số DC",
      "LM358 có 8 chân nên không vẽ được Footprint",
      "Ngõ ra LM358 tự tăng áp lên 5V",
      "LM358 KHÔNG phải Rail-to-Rail Output: điện áp ngõ ra tối đa chỉ lên được khoảng VCC − 1.5V (≈ 1.8V), không thể đạt sát 3.3V!"
    ],
    "answer": 3,
    "explain": "Trên hệ thống nguồn đơn 3.3V muốn xuất dải 0–3.3V cho ADC, hãy chọn Op-Amp Rail-to-Rail (RRIO) như MCP6002, TLV9062 hoặc OPA333."
  },
  {
    "id": "q-adc5",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Bộ lọc thông thấp RC (Anti-Aliasing Filter) đặt ngay trước chân ADC lấy mẫu ở tần số f_s = 10 kHz cần chọn tần số cắt f_c như thế nào theo định lý Nyquist?",
    "options": [
      "f_c thấp hơn hẳn f_s / 2 (ví dụ f_c ≤ 1–2 kHz) để chặn nhiễu tần cao gập phổ thành sai số giả",
      "f_c phải lớn gấp 10 lần f_s (100 kHz)",
      "f_c bằng đúng 10 MHz",
      "Không cần lọc vì ADC tự xóa mọi nhiễu tần số cao"
    ],
    "answer": 0,
    "explain": "Mọi thành phần nhiễu có tần số > f_s/2 đi vào ADC sẽ bị gập ngược (Aliasing) vào dải tần thấp và không thể lọc bỏ bằng phần mềm sau đó."
  },
  {
    "id": "q-adc6",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Mạch khuếch đại không đảo (Non-Inverting Op-Amp) dùng R1 = 1 kΩ (nối GND) và R2 = 9 kΩ (hồi tiếp). Nếu V_in = 0.25 V thì V_out lý tưởng bằng bao nhiêu?",
    "options": [
      "2.25 V",
      "2.50 V (Gain = 1 + R2/R1 = 10)",
      "0.25 V",
      "−2.25 V"
    ],
    "answer": 1,
    "explain": "Mạch không đảo có độ lợi A_v = 1 + R2/R1 = 1 + 9/1 = 10 → V_out = 10 × 0.25V = 2.50 V."
  },
  {
    "id": "q-adc7",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Thông số Input Offset Voltage (V_OS) của Op-Amp đặc biệt quan trọng trong ứng dụng nào sau đây?",
    "options": [
      "Chớp tắt LED báo nguồn",
      "Khuếch đại tín hiệu âm thanh AC có tụ nối tầng",
      "Khuếch đại DC độ lợi lớn cho tín hiệu cực nhỏ (mV) như trở Shunt đo dòng hoặc cầu Wheatstone cân điện tử",
      "Mạch chống dội nút nhấn"
    ],
    "answer": 2,
    "explain": "Nếu V_OS = 5 mV và độ lợi Gain = 100, chỉ riêng sai số Offset đã tạo ra 0.5V lệch ở ngõ ra! Đo dòng/cân điện tử cần Op-Amp Zero-Drift (V_OS < 50 µV)."
  },
  {
    "id": "q-adc8",
    "track": "track-3",
    "axis": "pcb_2l",
    "bloom": "understand",
    "q": "Khi đo dòng điện qua điện trở Shunt 20 mΩ (0805/1206), kỹ thuật Kelvin Sensing (4-wire sense) trên PCB được vẽ như thế nào?",
    "options": [
      "Nối dây đo dòng vào bất kỳ điểm nào trên đường dây nguồn chính",
      "Dùng dây đồng thật dài chạy vòng quanh cuộn cảm Buck",
      "Đặt tụ 100 µF song song với điện trở Shunt",
      "Kéo 2 dây tín hiệu mảnh riêng biệt xuất phát từ mép trong của 2 pad trở Shunt đi song song sát nhau tới Op-Amp đo dòng"
    ],
    "answer": 3,
    "explain": "Kelvin Sense loại bỏ hoàn toàn áp rơi sai số trên đường đồng mang dòng lớn và mối hàn ở hai đầu trở Shunt."
  },
  {
    "id": "q-comm1",
    "track": "track-2",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Khi MOSFET ngắt đột ngột dòng điện chạy qua cuộn dây Relay 12V mà QUÊN gắn Diode Flyback song song cuộn dây, hiện tượng vật lý nào sẽ phá hủy MOSFET?",
    "options": [
      "Cuộn dây sinh xung điện áp ngược cực cao V = −L·(dI/dt) (vọt lên hàng trăm Volt) đánh thủng tiếp giáp Drain–Source",
      "Relay tự động chuyển sang chạy điện 3.3V",
      "Dòng điện giảm về 0 êm dịu không có chuyện gì",
      "Nguồn 12V tự động tụt xuống 0V mãi mãi"
    ],
    "answer": 0,
    "explain": "Diode Flyback mắc ngược chiều nguồn (Cathode về +12V, Anode về Drain) tạo vòng xả êm dòng cảm ứng, kẹp áp đỉnh an toàn ở mức ~12.7V."
  },
  {
    "id": "q-comm2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Trong mạch Cầu H (H-Bridge 4 MOSFET) điều khiển đảo chiều động cơ DC, hiện tượng 'Shoot-Through' (bắn xuyên) là gì và phòng tránh ra sao?",
    "options": [
      "Động cơ quay quá chậm do thiếu điện áp",
      "MOSFET nhánh trên và nhánh dưới cùng 1 vế mở đồng thời tạo ngắn mạch trực tiếp VCC–GND; khắc phục bằng chèn thời gian chết (Dead-Time)",
      "Trục động cơ bị kẹt cơ khí",
      "Dây PWM bị nhiễu I2C"
    ],
    "answer": 1,
    "explain": "Vì MOSFET cần thời gian đóng/ngắt (t_on/t_off vài chục ns), luôn cần Dead-Time đảm bảo khóa này tắt hẳn trước khi khóa kia bật."
  },
  {
    "id": "q-comm3",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Trên đường truyền công nghiệp RS-485 (Modbus RTU) dài 300 mét nối 10 thiết bị theo chuỗi Daisy-Chain, điện trở đầu cuối (Termination Resistor) 120 Ω phải gắn ở đâu?",
    "options": [
      "Gắn 120 Ω song song ở tất cả 10 thiết bị trên tuyến",
      "Không cần gắn điện trở 120 Ω nào cả",
      "Chỉ gắn đúng 2 điện trở 120 Ω giữa dây A và B tại 2 thiết bị ở hai đầu mút xa nhất của tuyến cáp",
      "Gắn nối tiếp trên dây GND"
    ],
    "answer": 2,
    "explain": "Nếu gắn 120 Ω ở cả 10 node, tổng trở song song tụt còn 12 Ω làm quá tải bộ phát RS-485; chỉ gắn 2 đầu mút để khớp trở kháng đặc tính 120 Ω của cáp xoắn đôi."
  },
  {
    "id": "q-comm4",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Cặp điện trở Fail-Safe Bias (kéo dây A lên VCC và dây B xuống GND) trên bus RS-485 có tác dụng gì?",
    "options": [
      "Tăng tốc độ Baudrate lên 100 Mbps",
      "Thay thế nguồn cấp 24V cho thiết bị Slave",
      "Đảo cực tính dây A và B tự động",
      "Giữ hiệu điện thế (V_A − V_B) > +200 mV khi toàn bộ tuyến rảnh (Idle) để bộ thu không bị trôi vào vùng nhiễu và nhận byte rác"
    ],
    "answer": 3,
    "explain": "Khi không có node nào bật chân DE phát tín hiệu, đường bus bị thả nổi về 0V; trở Fail-safe giữ chắc trạng thái Logic 1 (Mark/Idle)."
  },
  {
    "id": "q-comm5",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Khi điều khiển tải xoay chiều 220V AC (quạt AC, van từ AC) đóng cắt qua tiếp điểm Relay cơ, vì sao không dùng Diode Flyback thông thường mà dùng mạch RC Snubber hoặc Varistor (MOV) song song tiếp điểm?",
    "options": [
      "Vì dòng AC đổi chiều liên tục nên Diode thường sẽ gây ngắn mạch ở nửa chu kỳ thuận; RC Snubber/MOV dập tia lửa hồ quang hai chiều bảo vệ tiếp điểm Relay",
      "Vì Diode đắt tiền hơn MOV gấp 10 lần",
      "Vì Relay AC không có cuộn dây",
      "Vì MOV giúp tăng điện áp lên 380V"
    ],
    "answer": 0,
    "explain": "Tia lửa hồ quang khi ngắt tải cảm AC làm cháy rỗ hoặc dính cứng tiếp điểm Relay và phát nhiễu EMI cực mạnh làm reset MCU."
  },
  {
    "id": "q-comm6",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Khi dùng dây cáp RS-485 nối hai tủ điện công nghiệp đặt cách nhau 200 mét ở hai tòa nhà khác nhau, biện pháp nào ngăn dòng lặp đất (Ground Loop) phá hỏng chip thu phát RS-485?",
    "options": [
      "Nối trực tiếp dây +3.3V giữa hai tủ điện",
      "Dùng chip RS-485 cách ly (Isolated Transceiver như ADM2483 / ISO3082) kèm nguồn DC-DC cách ly và TVS bảo vệ cổng A/B",
      "Bỏ dây GND và tăng độ dày dây A/B lên 10 mm",
      "Chuyển sang dùng I2C kéo dài 200 mét"
    ],
    "answer": 1,
    "explain": "Chênh lệch điện thế đất giữa 2 khu vực có thể lên tới hàng chục Volt, vượt xa ngưỡng chịu đựng −7V..+12V của chip RS-485 thường."
  },
  {
    "id": "q-comm7",
    "track": "track-2",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Tại sao khi muốn đóng cắt tải DC ở nhánh dương (High-Side Switch) bằng N-MOSFET trên mạch Cầu H hoặc Buck, ta cần thêm mạch Bootstrap (tụ C_boot + Diode)?",
    "options": [
      "Để đảo chiều dòng điện tải",
      "Để lọc nhiễu cho đèn LED",
      "Vì khi N-MOSFET trên dẫn, chân Source vọt lên bằng V_bus nên cần tụ Bootstrap nâng áp Gate lên cao hơn V_bus khoảng 10–12V để giữ V_GS dương",
      "Để giảm điện áp V_bus xuống 3.3V"
    ],
    "answer": 2,
    "explain": "N-MOSFET chỉ dẫn khi V_G > V_S + V_th; khi Source đã bằng V_bus, bắt buộc phải có áp bơm Bootstrap (V_G ≈ V_bus + 10V) mới giữ khóa mở bão hòa được."
  },
  {
    "id": "q-dfm1",
    "track": "track-4",
    "axis": "pcb_2l",
    "bloom": "understand",
    "q": "Hiện tượng 'Tombstoning' (linh kiện tụ/trở 0402–0603 bị dựng đứng 1 đầu như bia mộ sau khi qua lò hàn Reflow) xảy ra chủ yếu do nguyên nhân thiết kế PCB nào?",
    "options": [
      "In chữ Silkscreen quá to trên thân tụ",
      "Đặt quá nhiều dấu Fiducial Mark ở góc bo",
      "Bật tính năng Thermal Relief cho cả 2 pad",
      "Một đầu pad nối dây tín hiệu mảnh còn đầu kia nối đặc trực tiếp vào mảng đồng GND lớn → 2 đầu chảy thiếc lệch thời điểm, sức căng mặt ngoài kéo dựng linh kiện"
    ],
    "answer": 3,
    "explain": "Luôn bật Thermal Relief (4 nan hoa nhỏ) cho pad linh kiện nhỏ nối vào Polygon đồng để cân bằng tốc độ nóng chảy thiếc hai đầu."
  },
  {
    "id": "q-dfm2",
    "track": "track-4",
    "axis": "pcb_2l",
    "bloom": "understand",
    "q": "Vì sao KHÔNG NÊN đặt lỗ Via khoan hở thông thường ngay trực tiếp trên Pad hàn linh kiện SMD (Via-in-Pad) nếu không đặt gia công POFV (Plated Over Filled Via)?",
    "options": [
      "Thiếc hàn nóng chảy trong lò Reflow sẽ bị hút tụt xuống lỗ Via (Solder Wicking), gây thiếu thiếc, rỗ khí (Void) hoặc hở chân IC",
      "Via sẽ làm tăng kích thước linh kiện 0603",
      "Nhà máy không thể khoan lỗ nhỏ hơn 2 mm",
      "Via trên Pad làm mất lớp lõi FR-4"
    ],
    "answer": 0,
    "explain": "Hãy kéo một đoạn dây ngắn (Dog-bone fanout ≥ 0.25 mm) ra khỏi Pad rồi mới đặt Via có phủ sơn xanh (Tented Via), trừ khi chi trả quy trình POFV cho BGA mịn."
  },
  {
    "id": "q-dfm3",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Dấu Fiducial Mark (chấm tròn đồng trần Ø1.0 mm, mở Solder Mask Ø2.0 mm) đặt ở 3 góc bo mạch phục vụ mục đích gì trong dây chuyền PCBA?",
    "options": [
      "Làm lỗ bắt ốc cố định vỏ hộp nhựa",
      "Giúp camera quang học của máy gắp linh kiện SMT (Pick & Place) và máy in kem thiếc căn chỉnh chính xác tọa độ X-Y và góc xoay của bo",
      "Làm điểm tản nhiệt cho IC nguồn Buck",
      "Làm ăng-ten thu sóng Wi-Fi 2.4 GHz"
    ],
    "answer": 1,
    "explain": "Đặt 3 dấu Fiducial bất đối xứng ở 3 góc (chừa vùng trống không có đồng/chữ xung quanh) giúp máy tự động phát hiện cả trường hợp công nhân đưa ngược chiều vỉ bo."
  },
  {
    "id": "q-dfm4",
    "track": "track-4",
    "axis": "pcb_2l",
    "bloom": "understand",
    "q": "Trong thiết kế bảng mạch cho xưởng gia công PCB trần, lỗi 'Acid Trap' (bẫy axit) xuất hiện ở vị trí hình học nào?",
    "options": [
      "Tại các góc rẽ mượt 45°",
      "Tại các lỗ khoan bắt ốc không mạ (NPTH)",
      "Tại điểm hai đường đồng gặp nhau tạo thành góc nhọn (< 90°), có thể giữ hóa chất ăn mòn làm đứt mạch mảnh",
      "Tại vùng không có đồng ở mép bo"
    ],
    "answer": 2,
    "explain": "Luôn đi dây bằng góc tù 135° (bẻ 45°) hoặc ngã ba chữ T 90° — không bao giờ tạo ngách nhọn < 90°."
  },
  {
    "id": "q-dfm5",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "understand",
    "q": "Khi thiết kế Footprint cho IC vỏ QFN có bụng tản nhiệt lớn (Exposed Thermal Pad), tại sao lớp Paste Mask (khuôn quét kem thiếc) ở bụng QFN thường chỉ mở 50–70% diện tích dạng chia ô lưới (Window Pane)?",
    "options": [
      "Để tiết kiệm 30% chi phí mua chì hàn",
      "Để IC không dẫn nhiệt xuống bo mạch",
      "Vì máy tính không vẽ được hình vuông lớn",
      "Ngăn lượng thiếc dư quá nhiều đẩy nổi thân IC lên cao khiến hàng chân viền QFN bị hở mạch không tiếp xúc được với Pad"
    ],
    "answer": 3,
    "explain": "Chia ô cửa sổ Paste Mask (4–9 ô nhỏ) còn giúp khí dung môi (Flux) dễ thoát ra ngoài, giảm bọt khí (Solder Voids) dưới bụng IC."
  },
  {
    "id": "q-dfm6",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "understand",
    "q": "Khi thiết kế mạch có điện lưới 220V AC cách ly sang mạch điều khiển 3.3V qua Optocoupler, việc phay thêm một khe rãnh không khí (Air Slot rộng 1.5–2 mm) dưới bụng Optocoupler có tác dụng gì?",
    "options": [
      "Tăng mạnh khoảng cách bề mặt (Creepage) và cắt đứt đường bụi ẩm rò điện trên mặt FR-4 giữa vùng sơ cấp HV và thứ cấp LV",
      "Giúp truyền tín hiệu nhanh hơn gấp đôi",
      "Làm bo mạch nặng và cứng hơn",
      "Để luồn dây USB qua giữa bo"
    ],
    "answer": 0,
    "explain": "Khe phay không khí (Milled Slot) buộc dòng rò bề mặt phải đi vòng quanh khe, nâng cao độ an toàn cách ly theo chuẩn IEC 62368-1."
  },
  {
    "id": "q-dfm7",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "understand",
    "q": "Khi đặt sản xuất hàng loạt (PCBA), sự khác nhau khi chọn ghép vỉ Panel kiểu V-Cut so với Mouse-Bites (Tab Routing) là gì?",
    "options": [
      "V-Cut chỉ dùng cho bo mạch hình tròn, Mouse-Bites chỉ dùng cho hình vuông",
      "V-Cut phay đường thẳng xuyên suốt vỉ (nhanh, rẻ cho bo chữ nhật); Mouse-Bites dùng đường phay CNC + hàng lỗ bẻ nhỏ cho bo bo góc tròn hoặc có linh kiện nhô ra mép",
      "Mouse-Bites không cần viền kẹp băng tải",
      "Hai kiểu hoàn toàn giống nhau"
    ],
    "answer": 1,
    "explain": "Lưu ý: Với V-Cut phải giữ khoảng cách linh kiện gốm MLCC cách rãnh bẻ ≥ 2–3 mm để lực bẻ mạch không làm nứt vỡ tụ gốm (Flex Cracking)!"
  }
];
