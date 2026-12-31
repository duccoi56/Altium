// Comprehensive Electronics & PCB Assessment Bank (150 Unique Questions • 6 Competency Axes • Bloom Levels)
// v16.3: Balanced option lengths & plausible engineering distractors across all 150 items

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
      "Cấp nguồn 5V ổn định để mạch đạt điểm làm việc thực tế trước khi đo",
      "Ngắt hoàn toàn nguồn điện và xả hết điện tích trên các tụ lọc lớn",
      "Chuyển que đỏ sang lỗ 10A và bật thang đo dòng một chiều để kiểm tra",
      "Giữ nguyên nguồn cấp nhưng giảm giới hạn dòng xuống mức tối thiểu 50 mA"
    ],
    "answer": 1,
    "explain": "Thang đo Ω / thông mạch tự bơm dòng thử từ pin đồng hồ; đo khi mạch đang có điện sẽ sai lệch hoặc làm hỏng DMM."
  },
  {
    "id": "q-b2",
    "track": "track-1",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Mạch báo nguồn dùng nguồn +5V, LED đỏ có áp rơi thuận V_f = 2.0V, muốn dòng qua LED khoảng 10 mA. Giá trị điện trở hạn dòng chuẩn E24 phù hợp nhất là?",
    "options": [
      "300 Ω (hoặc 330 Ω)",
      "100 Ω (hoặc 120 Ω)",
      "1.0 kΩ (hoặc 1.2 kΩ)",
      "3.3 kΩ (hoặc 3.9 kΩ)"
    ],
    "answer": 0,
    "explain": "R = (V_CC − V_f) / I = (5.0 − 2.0) / 0.01A = 300 Ω (chọn 300Ω hoặc 330Ω chuẩn E24 đều rất an toàn)."
  },
  {
    "id": "q-b3",
    "track": "track-1",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Cầu phân áp đo áp pin 12V vào ADC 3.3V dùng R1 = 30 kΩ (trên) và R2 = 10 kΩ (dưới). Điện áp V_out và trở kháng Thevenin R_th tại nút ADC lần lượt là?",
    "options": [
      "V_out = 3.0V, R_th = 7.5 kΩ",
      "V_out = 4.0V, R_th = 40 kΩ",
      "V_out = 3.0V, R_th = 40 kΩ",
      "V_out = 9.0V, R_th = 7.5 kΩ"
    ],
    "answer": 0,
    "explain": "V_out = 12 × 10/(30+10) = 3.0V (≤ 3.3V an toàn). R_th = (30×10)/(30+10) = 7.5 kΩ (≤ 10kΩ chuẩn cho STM32 ADC)."
  },
  {
    "id": "q-b4",
    "track": "track-1",
    "axis": "basics",
    "bloom": "analyze",
    "q": "Một điện trở dán 0603 (định mức 1/10W = 100 mW) phải gánh dòng 50 mA và điện áp rơi trên nó là 4V. Điều gì sẽ xảy ra?",
    "options": [
      "Điện trở vẫn hoạt động mát mẻ vì định mức 0603 chịu được tới 250 mW liên tục",
      "Dòng điện qua điện trở tự giới hạn xuống 25 mA nhờ hệ số nhiệt điện trở dương",
      "Công suất đốt P = 200 mW gấp đôi định mức 0603 nên điện trở quá nhiệt và cháy đen",
      "Điện áp rơi trên điện trở tự giảm xuống còn 2V để bảo vệ lớp màng điện trở SMD"
    ],
    "answer": 2,
    "explain": "P = V × I = 4V × 0.05A = 0.2W = 200 mW, vượt gấp đôi định mức 100 mW của 0603. Theo quy tắc derating ≥ 50% (cần định mức ≥ 400 mW), nên dùng gói 2512 (1W) hoặc mắc 2 điện trở chia tải (gói 1206 250 mW đã chạy tới 80% tải, thiếu dự phòng nhiệt)."
  },
  {
    "id": "q-b5",
    "track": "track-1",
    "axis": "basics",
    "bloom": "remember",
    "q": "Sự khác biệt cơ bản giữa BJT (NPN) và MOSFET kênh N khi dùng làm công tắc đóng cắt là gì?",
    "options": [
      "BJT chỉ đóng cắt được tín hiệu xoay chiều AC; MOSFET dùng riêng cho tải một chiều DC",
      "BJT điều khiển bằng dòng Base (cần R_B); MOSFET điều khiển bằng điện áp V_GS (dòng tĩnh ≈ 0)",
      "BJT có điện trở dẫn R_CE gần bằng 0 Ω; MOSFET luôn có điện áp rơi cố định 0.7V khi dẫn",
      "BJT chịu được tần số đóng cắt cao hơn nhiều; MOSFET chỉ phù hợp đóng cắt dưới 1 kHz"
    ],
    "answer": 1,
    "explain": "BJT cần dòng kích I_B liên tục; MOSFET điều khiển bằng điện trường tại chân Gate nên dòng tĩnh gần như bằng 0 và R_DS(on) rất thấp."
  },
  {
    "id": "q-b6",
    "track": "track-1",
    "axis": "basics",
    "bloom": "analyze",
    "q": "Vì sao khi nối 2 bo mạch riêng nguồn (vd Arduino nối với driver động cơ 12V) lại BẮT BUỘC phải nối chung dây GND (Common Ground)?",
    "options": [
      "Để cộng dồn hai mức nguồn 5V và 12V giúp tăng biên độ tín hiệu kích lên 17V",
      "Để hai bo có chung mốc tham chiếu 0V và khép kín vòng dòng cho tín hiệu điều khiển",
      "Để san sẻ dòng tải công suất 12V chạy ngược về ổn áp 5V của mạch Arduino khi khởi động",
      "Để biến tín hiệu logic một chiều thành cặp tín hiệu vi sai chống nhiễu trên đường dây dài"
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
      "τ = 100 ms, f_c ≈ 1.6 Hz",
      "τ = 1.0 ms, f_c ≈ 159 Hz"
    ],
    "answer": 3,
    "explain": "τ = 10×10³ × 100×10⁻⁹ = 10⁻³ s = 1.0 ms. Tần số cắt f_c = 1 / (2π × 10⁻³) ≈ 159.15 Hz."
  },
  {
    "id": "q-b8",
    "track": "track-1",
    "axis": "basics",
    "bloom": "remember",
    "q": "Chân Input của vi điều khiển ở trạng thái \"Floating\" (thả nổi không nối nguồn hay đất) sẽ gây ra hiện tượng gì?",
    "options": [
      "Thu nhiễu điện từ như ăng-ten khiến MCU đọc nhảy loạn giữa mức 0 và 1",
      "Tự động chuyển chân GPIO sang chế độ ngõ ra Push-Pull ở mức điện áp 1.65V",
      "Kéo dòng ngắn mạch liên tục từ nguồn 3.3V xuống GND làm nóng lõi vi điều khiển",
      "Khóa cứng thanh ghi đầu vào ở mức logic 0 cho đến khi nhấn nút Reset phần cứng"
    ],
    "answer": 0,
    "explain": "Ngõ vào CMOS có trở kháng cực cao nên dễ bị nhiễu tĩnh điện kéo nhảy mức logic. Luôn dùng điện trở Pull-up hoặc Pull-down."
  },
  {
    "id": "q-b9",
    "track": "track-1",
    "axis": "basics",
    "bloom": "analyze",
    "q": "Tại sao tụ gốm 10µF/6.3V loại điện môi Y5V không nên dùng để lọc đường nguồn 5V?",
    "options": [
      "Hiệu ứng DC Bias và điện môi Y5V làm dung lượng thực tế tụt tới 70–80%",
      "Điện áp 5V vượt ngưỡng đánh thủng của tụ 6.3V nên tụ sẽ nổ ngay khi vừa cấp nguồn",
      "Tụ gốm dán MLCC có độ tự cảm ESL quá lớn nên không lọc được nhiễu chuyển mạch cao tần",
      "Tụ điện môi Y5V có cực tính âm dương nên rất dễ bị nổ nếu xuất hiện gợn áp xoay chiều"
    ],
    "answer": 0,
    "explain": "Tụ gốm Y5V thuộc Class II (điện môi sắt điện, dung lượng biến thiên rất mạnh theo nhiệt độ và DC bias). Luôn chọn X5R/X7R có V_rated ≥ 2× V_mạch (≥ 16V cho nguồn 5V)."
  },
  {
    "id": "q-b10",
    "track": "track-1",
    "axis": "basics",
    "bloom": "remember",
    "q": "Khi đo dòng điện tiêu thụ của một mạch LED bằng DMM, ta phải mắc 2 que đo của đồng hồ theo cách nào?",
    "options": [
      "Đặt hai que đo song song trực tiếp vào hai cực nguồn cấp của mạch LED",
      "Nối que đen xuống GND cố định và chạm que đỏ lần lượt vào hai đầu điện trở",
      "Cắt hở một nhánh mạch và mắc nối tiếp đồng hồ vào vòng dòng điện đang chạy",
      "Chuyển đồng hồ sang thang đo Ω rồi kẹp song song hai đầu bóng LED khi đang sáng"
    ],
    "answer": 2,
    "explain": "Ampe kế có nội trở rất nhỏ nên bắt buộc mắc nối tiếp để toàn bộ dòng điện chạy qua nó; mắc song song vào nguồn sẽ gây ngắn mạch!"
  },
  {
    "id": "q-sd1",
    "track": "track-1",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Khi vẽ Schematic trên Altium, thao tác nhanh nhất để làm nổi bật toàn bộ các chân thuộc cùng 1 Net xuyên suốt các trang là gì?",
    "options": [
      "Nhấn Alt + Click lên dây Net cần soi",
      "Nhấn Ctrl + M lên dây Net cần soi",
      "Nhấn Shift + S trên trang sơ đồ",
      "Nhấn phím Space khi chọn tên Net"
    ],
    "answer": 0,
    "explain": "Alt + Click highlight toàn bộ Net đó trên mọi trang Schematic giúp truy vết nguồn/tín hiệu cực nhanh."
  },
  {
    "id": "q-sd2",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Trên sơ đồ nguyên lý Altium, tại sao hai đầu của cầu chì F1 (hoặc điện trở R1) KHÔNG ĐƯỢC gán chung cùng một Net Label?",
    "options": [
      "Altium sẽ nối tắt (short) hai đầu linh kiện trên PCB, vô hiệu hóa cầu chì/điện trở",
      "Trình biên dịch ERC không cho phép hai dây trên cùng trang sơ đồ có tên trùng nhau",
      "Các tên Net Label giống nhau sẽ tự động đổi thành đường nguồn Power Port toàn cục",
      "Linh kiện hai chân nối tiếp sẽ bị bỏ qua khi chạy lệnh ECO cập nhật sang PCB Editor"
    ],
    "answer": 0,
    "explain": "Mọi dây mang cùng tên Net Label sẽ được nối điện thành 1 nút duy nhất, bỏ qua hoàn toàn linh kiện nối tiếp nằm giữa chúng."
  },
  {
    "id": "q-sd3",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Vì sao bus I2C (SDA và SCL) bắt buộc phải có điện trở kéo lên (Pull-up 2.2kΩ–4.7kΩ) nối lên +3V3 trên Schematic?",
    "options": [
      "Để giới hạn dòng điện trên đường SDA/SCL xuống dưới 1 mA nhằm bảo vệ cảm biến",
      "Để nâng mức điện áp logic từ 3.3V lên 5V tương thích với chuẩn giao tiếp nối tiếp",
      "Để tạo trở kháng phối hợp 120 Ω chống phản xạ sóng trên đường truyền I2C hai dây",
      "Vì ngõ ra I2C kiểu Open-Drain chỉ kéo xuống 0V, không tự đẩy dây lên mức HIGH (+3V3)"
    ],
    "answer": 3,
    "explain": "Khi không có thiết bị nào kéo xuống GND, điện trở Pull-up nạp đường dây lên mức +3V3."
  },
  {
    "id": "q-sd4",
    "track": "track-1",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Khi chọn N-MOSFET kích trực tiếp từ chân GPIO 3.3V của STM32, thông số NÀO trong Datasheet chứng minh chắc chắn MOSFET sẽ mở bão hòa tốt?",
    "options": [
      "Thông số V_GS(th) tối đa khoảng 2.0V là đủ đảm bảo MOSFET dẫn dòng định mức",
      "Điện áp chịu đựng V_DS tối thiểu 100V và dòng xung tối đa I_DM lớn hơn 20A",
      "Bảng R_DS(on) cam kết trị số thấp (vài chục mΩ) ngay tại V_GS = 2.5V hoặc 3.3V",
      "Điện dung cổng C_iss nhỏ hơn 500 pF và tổng điện tích cổng Q_g dưới 15 nC"
    ],
    "answer": 2,
    "explain": "V_GS(th) chỉ là ngưỡng hé mở 250 µA! Phải xem R_DS(on) tại V_GS ≤ 3.3V (Logic-Level MOSFET như AO3400A)."
  },
  {
    "id": "q-sd5",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Một bo mạch dùng cổng USB-C cấp nguồn 5V nhưng khi cắm bằng cáp C-to-C vào củ sạc PD/MacBook lại đo được 0V. Thiếu sót kinh điển trên Schematic là gì?",
    "options": [
      "Quên gắn cặp điện trở nối tiếp 22 Ω trên đường dữ liệu USB D+ và D− vào MCU",
      "Thiếu thạch anh ngoài 8 MHz nên bộ điều khiển USB-C không thể đàm phán nguồn",
      "Quên gắn 2 điện trở 5.1 kΩ độc lập từ chân CC1 và CC2 của cổng USB-C xuống GND",
      "Đặt cầu chì tự phục hồi 500 mA nối tiếp đường VBUS làm sụt áp kích hoạt bảo vệ PD"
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
      "Dải điện áp và nhiệt độ khuyến nghị để IC vận hành ổn định trong suốt vòng đời",
      "Ngưỡng phá hủy tối đa — vượt quá là chip có thể hỏng vĩnh viễn, không dùng để chạy thường",
      "Thông số giới hạn nhiệt độ lò hàn Reflow tối đa khi gia công dán linh kiện PCBA",
      "Mức công suất danh định tối ưu giúp IC đạt hiệu suất chuyển đổi năng lượng cao nhất"
    ],
    "answer": 1,
    "explain": "Luôn thiết kế nằm trong vùng \"Recommended Operating Conditions\", cách xa \"Absolute Maximum Ratings\"."
  },
  {
    "id": "q-sd7",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Trên Schematic Altium, hai dây dẫn cắt vuông góc nhau NHƯNG KHÔNG có chấm tròn (Junction) ở giao điểm có nghĩa là gì?",
    "options": [
      "Hai dây độc lập chỉ đi bắt chéo nhau (Crossover), không kết nối điện",
      "Hai dây tự động được nối tắt thành cùng một nút điện khi biên dịch dự án",
      "Trình kiểm tra ERC sẽ báo lỗi nghiêm trọng và chặn không cho đẩy sang PCB",
      "Altium tự động hiểu dây nằm ngang là đường nguồn còn dây dọc là đường GND"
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
      "Đấu thẳng: MCU_TX → CH340_TX, MCU_RX → CH340_RX và nối chung GND",
      "Đấu chéo: MCU_TX → CH340_RX, MCU_RX → CH340_TX và nối chung GND",
      "Chỉ cần nối chéo hai dây TX/RX mà không cần nối GND nếu chung nguồn USB",
      "Đấu chéo TX/RX kèm 2 điện trở Pull-up 4.7 kΩ lên 3.3V như chuẩn bus I2C"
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
      "Do Not Populate — vẫn có pad trên PCB nhưng không hàn linh kiện khi sản xuất",
      "Do Not Place — phần mềm sẽ xóa bỏ hoàn toàn Footprint khỏi file Gerber xuất xưởng",
      "Device Not Polarized — ký hiệu linh kiện không phân cực có thể xoay chiều tùy ý",
      "Direct Net Pin — yêu cầu đi dây đồng bản rộng trực tiếp không qua Thermal Relief"
    ],
    "answer": 0,
    "explain": "DNP giúp giữ phương án dự phòng phần cứng (vd trở 0Ω chọn nguồn hoặc lọc bổ sung) mà không tốn chi phí hàn ở bản chuẩn."
  },
  {
    "id": "q-sd10",
    "track": "track-1",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Vì sao không nên dùng IC ổn áp AMS1117-3.3 (Dropout tối đa 1.3V) để tạo nguồn 3.3V từ một viên pin Li-ion 1S (điện áp 4.2V → 3.5V)?",
    "options": [
      "Vì AMS1117 không hỗ trợ đầu vào từ nguồn pin DC mà chỉ hoạt động ổn định với Adapter",
      "Vì AMS1117 cần V_in ≥ 3.3 + 1.3 = 4.6V, cao hơn áp pin Li-ion 4.2V nên mất ổn áp 3.3V",
      "Vì dòng tĩnh Iq của pin Li-ion vượt ngưỡng dòng đầu vào tối đa cho phép của AMS1117",
      "Vì AMS1117 yêu cầu tụ đầu ra Tantalum tối thiểu 1000 µF không phù hợp cho mạch chạy pin"
    ],
    "answer": 1,
    "explain": "V_in tối thiểu của LDO = V_out + V_dropout. AMS1117 cần V_in ≥ 4.6V nên không dùng được cho pin Li-ion 3.7V."
  },
  {
    "id": "q-p1",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Trong Altium PCB Editor, phím tắt nào giúp bật Single Layer Mode (ẩn/làm mờ các lớp khác để soi rõ lớp đang đi dây)?",
    "options": [
      "V + B",
      "Shift + R",
      "Ctrl + W",
      "Shift + S"
    ],
    "answer": 3,
    "explain": "Shift + S xoay vòng các mức ẩn/mờ lớp không hoạt động, cực kỳ hữu ích khi đi dây 2–4 lớp."
  },
  {
    "id": "q-p2",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Khi đang đi dây bằng Interactive Routing (Ctrl+W) trên Top Layer, nhấn phím nào để tự động thả Via và chuyển sang lớp còn lại?",
    "options": [
      "Phím Q (đổi đơn vị)",
      "Phím Space (xoay 90°)",
      "Phím * (dấu sao Numpad)",
      "Phím L (lật linh kiện)"
    ],
    "answer": 2,
    "explain": "Phím * (hoặc Ctrl+Shift+Cuộn chuột) tự động chèn Via và chuyển sang lớp đồng tiếp theo."
  },
  {
    "id": "q-p3",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Sau khi chỉnh sửa vị trí dây đi xuyên qua vùng phủ đồng GND (Polygon Pour), bạn phải chạy tổ hợp phím nào để đổ lại đồng theo Clearance mới?",
    "options": [
      "D + U (Update PCB)",
      "T + A + A (Annotate)",
      "Ctrl + PgDn (Fit Doc)",
      "T + G + A (Repour All)"
    ],
    "answer": 3,
    "explain": "T + G + A cập nhật lại toàn bộ các vùng Polygon Pour để tránh chạm dây mới sửa."
  },
  {
    "id": "q-p4",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Sự khác biệt cốt lõi giữa lớp Keep-Out Layer và lớp Top Overlay (Silkscreen) trong Altium là gì?",
    "options": [
      "Keep-Out định nghĩa lỗ khoan cơ khí; Top Overlay quy định vùng mở sơn phủ xanh",
      "Keep-Out là lớp đồng mặt trên Top; Top Overlay là lớp đồng phủ GND mặt dưới Bottom",
      "Keep-Out giới hạn vùng cấm đồng/viền cắt; Top Overlay là lớp in chữ ký hiệu mặt trên",
      "Keep-Out dùng cho linh kiện xuyên lỗ; Top Overlay chỉ dùng cho linh kiện dán SMD"
    ],
    "answer": 2,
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
      "0.127 mm",
      "0.508 mm",
      "2.540 mm"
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
      "Để giảm trọng lượng đồng tiêu thụ và hạ giá thành gia công bo 2 lớp tại xưởng PCB",
      "Để hạn chế tối đa số lượng lỗ Via xuyên lớp vì xưởng chuẩn tính phí riêng từng Via",
      "Để tạo đường hồi tiếp GND trở kháng thấp, ít bị xé lẻ cho các tín hiệu ở lớp Top",
      "Để tăng độ cứng cơ học lõi FR-4 và tránh cong vênh bo mạch khi chạy qua lò Reflow"
    ],
    "answer": 2,
    "explain": "Mặt phẳng GND liền mạch ở mặt Bottom giúp giảm nhiễu vòng lặp và đơn giản hóa việc nối đất cho mọi linh kiện."
  },
  {
    "id": "q-p7",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Lỗi \"Un-Routed Net Constraint\" trong báo cáo DRC (T + D + R) báo hiệu điều gì?",
    "options": [
      "Hai đường đồng thuộc hai Net khác nhau đang vi phạm khoảng cách an toàn Clearance",
      "Một đường dây nguồn có độ rộng đồng nhỏ hơn mức tối thiểu đã khai báo trong Rules",
      "Vẫn còn ít nhất một kết nối (Ratsnest/Airwire) chưa được đi dây đồng hoàn chỉnh",
      "Một linh kiện trên PCB chưa được gán mô hình 3D STEP hoặc thiếu lớp Courtyard"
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
      "Mở rộng khung Courtyard vượt quá mép thân IC thêm 0.25 mm theo chuẩn IPC-7351",
      "Đổ 100% một ô Paste Mask đặc kín trên Thermal Pad làm lượng thiếc lớn đẩy nổi IC",
      "Đặt mảng lỗ Thermal Via đường kính 0.3 mm bên dưới vùng đồng tản nhiệt của bụng IC",
      "Chia cửa sổ Paste Mask thành lưới ô nhỏ chiếm 50–70% tổng diện tích Thermal Pad"
    ],
    "answer": 1,
    "explain": "Phải chia lưới cửa sổ Paste Mask (window pane) khoảng 50–70% diện tích pad bụng QFN để thiếc không đẩy nổi thân IC."
  },
  {
    "id": "q-p9",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Trong Altium PCB, phím tắt V + B và phím tắt L khác nhau ở điểm nào?",
    "options": [
      "V + B xoay toàn bộ bo mạch 90°; phím L khóa cố định vị trí linh kiện đang chọn",
      "V + B lật góc nhìn cả bo mạch; phím L chuyển linh kiện đang giữ giữa Top và Bottom",
      "V + B ẩn vùng phủ đồng Bottom; phím L bật nhanh hộp thoại Layer Stack Manager",
      "V + B bật chế độ xem 3D mặt đáy; phím L đo khoảng cách giữa hai pad linh kiện"
    ],
    "answer": 1,
    "explain": "V + B (Flip Board) lật góc nhìn cả bo mạch như cầm trên tay; L đổi lớp đặt linh kiện (Top ↔ Bottom)."
  },
  {
    "id": "q-p10",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "calculate",
    "q": "Theo IPC-2221, khi giữ nguyên dòng điện I và độ tăng nhiệt ΔT, đường mạch đi ở lớp trong (Internal) so với lớp ngoài (External) cần rộng hơn khoảng bao nhiêu lần?",
    "options": [
      "Hẹp hơn một nửa vì lớp trong được lõi FR-4 ép chặt giúp dẫn nhiệt ra ngoài nhanh hơn",
      "Rộng hơn khoảng 2.6 lần (vì k = 0.024 so với 0.048, tỉ số 2^(1/0.725) ≈ 2.60×)",
      "Bằng nhau hoàn toàn nếu cả lớp trong và lớp ngoài đều dùng chung độ dày đồng 1 oz",
      "Rộng hơn đúng 2.0 lần do hệ số tản nhiệt lớp trong giảm tuyến tính một nửa so với lớp ngoài"
    ],
    "answer": 1,
    "explain": "Theo IPC-2221: A = (I / (k × ΔT^0.44))^(1/0.725). Với k_int = 0.024 = k_ext / 2, tiết diện và độ rộng đường mạch lớp trong phải lớn hơn (2)^(1/0.725) ≈ 2.60 lần lớp ngoài."
  },
  {
    "id": "q-ap1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một LDO hạ áp 12V xuống 3.3V cấp dòng 0.25A, có θ_JA = 80 °C/W ở T_A = 25°C. Nhiệt độ tiếp giáp T_J xấp xỉ bao nhiêu?",
    "options": [
      "45°C (rất mát)",
      "199°C (quá nhiệt)",
      "89°C (an toàn)",
      "125°C (tới hạn)"
    ],
    "answer": 1,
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
      "MCP6002 là Op-Amp Rail-to-Rail ra sát 0V–3.3V, còn LM358 bị hụt ~1.5V ở đỉnh dương",
      "LM358 yêu cầu nguồn đối xứng ±12V nên hoàn toàn không chạy được ở nguồn đơn +3.3V",
      "MCP6002 tích hợp sẵn điện trở hồi tiếp bên trong nên không cần mắc cầu R1/R2 ngoài",
      "LM358 có băng thông GBW quá lớn (> 50 MHz) nên rất dễ tự kích dao động khi nối ADC"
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
      "27.5%",
      "12%",
      "50%",
      "72.5%"
    ],
    "answer": 0,
    "explain": "Với mạch Buck CCM: D ≈ V_out / V_in = 3.3 / 12 = 0.275 = 27.5%."
  },
  {
    "id": "q-ap5",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Điều gì xảy ra nếu bạn chọn cuộn cảm nguồn Buck có dòng bão hòa I_sat nhỏ hơn dòng đỉnh I_peak của tải?",
    "options": [
      "Hiệu suất chuyển đổi của mạch Buck tăng lên 99% nhờ giảm tổn hao từ trễ trong lõi",
      "Điện áp ngõ ra V_out tự động tăng gấp đôi do năng lượng từ trường xả nhanh hơn",
      "Độ gợn sóng dòng điện ΔI_L giảm về gần 0 giúp mạch chạy êm và ít nhiễu EMI hơn",
      "Lõi từ bão hòa làm L tụt về gần 0 khiến dòng xung vọt mạnh gây quá dòng hoặc nổ IC"
    ],
    "answer": 3,
    "explain": "Luôn chọn cuộn cảm có I_sat ≥ 1.3 × I_peak (với I_peak = I_out + ΔI_L / 2)."
  },
  {
    "id": "q-ap6",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Trong layout mạch nguồn xung Buck, thành phần nào thuộc \"Hot Loop\" (vòng dòng chuyển mạch nóng) bắt buộc phải đặt sát nhau nhất?",
    "options": [
      "Tụ đầu vào C_in ↔ IC Buck (chân VIN & GND)",
      "Tụ đầu ra C_out ↔ cầu phân áp hồi tiếp FB",
      "Đầu nối nguồn tổng ↔ đèn LED báo trạng thái",
      "Cuộn cảm đầu ra L1 ↔ chân kích mở Enable (EN)"
    ],
    "answer": 0,
    "explain": "Dòng điện trong vòng C_in ↔ khóa trên/dưới IC Buck có dạng xung vuông dI/dt cực cao → diện tích vòng này quyết định mức phát xạ EMI và gai vọt áp."
  },
  {
    "id": "q-ap7",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Khi layout mạch đo dòng dùng điện trở Shunt 50 mΩ (dòng 3A), tại sao cần đi 2 dây cảm biến từ đúng 2 đầu pad điện trở (Kelvin Sense) vào Op-Amp?",
    "options": [
      "Để tăng gấp đôi tiết diện đồng dẫn dòng 3A và giảm nhiệt độ trên hai đầu trở Shunt",
      "Để loại bỏ sai số điện áp rơi trên đoạn dây đồng tải dòng lớn ngoài hai chân trở Shunt",
      "Để giảm giá trị điện trở Shunt tương đương từ 50 mΩ xuống còn 25 mΩ khi dòng tăng cao",
      "Để tạo cặp vi sai trở kháng 90 Ω giúp truyền tín hiệu đo dòng đi xa hơn 20 cm không nhiễu"
    ],
    "answer": 1,
    "explain": "Chỉ 10 mΩ điện trở dây đồng nối tiếp cũng gây sai số tới 20% so với trở Shunt 50 mΩ! Kelvin Sense đo thuần áp rơi trên đúng thân điện trở."
  },
  {
    "id": "q-ap8",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "remember",
    "q": "Vai trò của phản hồi dương nhẹ (Hysteresis) trong mạch so sánh ngưỡng điện áp Comparator là gì?",
    "options": [
      "Tăng hệ số khuếch đại vòng hở lên vô cực để phát hiện chênh lệch điện áp mức micro-Volt",
      "Tạo hai ngưỡng bật/tắt lệch nhẹ nhằm chống rung lắc ngõ ra khi tín hiệu vào có nhiễu",
      "Giảm một nửa dòng tiêu thụ tĩnh của mạch so sánh khi ngõ ra ở trạng thái mức thấp",
      "Chuyển đổi đặc tuyến ngõ ra từ dạng xung vuông sang dạng sóng sin ổn định biên độ"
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
      "Hạ áp 12V xuống 3.3V cho chân Gate và chỉnh tốc độ quay của quạt theo điện áp tuyến tính",
      "Giữ MOSFET tắt khi MCU reset (Hi-Z) và xả xung ngược L·dI/dt bảo vệ MOSFET khi ngắt quạt",
      "Tăng dòng kích mở chân Gate lên mức bão hòa và lọc nhiễu gợn sóng 100 Hz từ nguồn 12V",
      "Chống hiện tượng dội tiếp điểm cơ học và giới hạn dòng khởi động của động cơ quạt 12V"
    ],
    "answer": 1,
    "explain": "Thiếu Pull-down quạt có thể tự quay khi khởi động; thiếu Diode Flyback xung áp ngược sẽ đánh thủng cực Drain MOSFET."
  },
  {
    "id": "q-ap10",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Đường đồng dẫn dòng lớn nóng thêm ΔT = 40°C (từ 25°C lên 65°C). Điện trở thực tế của đoạn mạch đồng thay đổi ra sao?",
    "options": [
      "Giảm khoảng 15–18% do hạt tải điện chuyển động linh hoạt hơn khi đồng nóng lên",
      "Giữ nguyên không đổi vì điện trở suất của đồng nguyên chất độc lập với nhiệt độ",
      "Tăng gấp đôi (+100%) vì cứ tăng thêm 20°C điện trở suất kim loại lại nhân đôi",
      "Tăng khoảng 15–18% do hệ số nhiệt điện trở dương của đồng (α ≈ 0.00393 /°C)"
    ],
    "answer": 3,
    "explain": "ρ(T) = ρ₂₀[1 + 0.00393(T − 20)]. Tại 25°C hệ số là 1.01965, tại 65°C là 1.17685 → điện trở tăng 1.17685 / 1.01965 ≈ +15.4% (nằm trong khoảng 15–18%)."
  },
  {
    "id": "q-bd1",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Sau khi đo thông mạch xác nhận không chập nguồn, thao tác AN TOÀN NHẤT khi cấp điện lần đầu cho bo mạch mới hàn (Board Bring-up) là gì?",
    "options": [
      "Chạm tay kiểm tra toàn bộ thân IC trước rồi cắm trực tiếp vào bộ nguồn chính thức",
      "Cấp thẳng nguồn 12V/5A để đảm bảo đủ dòng khởi động cho toàn bộ tụ lọc trên bo mạch",
      "Dùng nguồn đa năng đặt giới hạn dòng thấp (50–100 mA) và theo dõi sát dòng tiêu thụ",
      "Nạp ngay firmware đầy đủ mọi ngoại vi để kiểm tra đồng thời cả nguồn lẫn giao tiếp"
    ],
    "answer": 2,
    "explain": "Current Limit bảo vệ bo mạch không bốc khói nếu có lỗi hàn ẩn chưa phát hiện ở thang đo Ω."
  },
  {
    "id": "q-bd2",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Khi soi bus I2C 400kHz bằng Oscilloscope thấy cạnh lên cong chậm hình vây cá mập và MCU báo lỗi NACK. Cách xử lý đúng là gì?",
    "options": [
      "Giảm điện trở Pull-up (vd từ 47 kΩ xuống 2.2–4.7 kΩ) để nạp điện dung bus nhanh hơn",
      "Tăng điện trở Pull-up lên 100 kΩ–1 MΩ nhằm giảm dòng tiêu thụ khi kéo bus xuống mức 0",
      "Gỡ bỏ hoàn toàn điện trở Pull-up ngoài để chân Open-Drain tự đẩy cạnh lên sắc nét hơn",
      "Gắn thêm tụ gốm 100 nF từ dây SDA và SCL xuống GND để lọc nhiễu và làm vuông cạnh xung"
    ],
    "answer": 0,
    "explain": "Hằng số thời gian cạnh lên tỉ lệ thuận với R_pullup × C_bus; giảm R giúp xung dựng đứng sắc nét."
  },
  {
    "id": "q-bd3",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Khi đo độ gợn sóng (Ripple) của nguồn xung Buck bằng Oscilloscope, tại sao cần tháo kẹp cá sấu mát dài và dùng lò xo tiếp mát ngắn (Ground Spring)?",
    "options": [
      "Vòng dây mát dài làm ăng-ten thu từ trường cuộn cảm L1, tạo nhiễu giả lớn hơn Ripple thật",
      "Kẹp cá sấu có điện trở tiếp xúc quá lớn làm suy hao một nửa biên độ điện áp DC đo được",
      "Lò xo mát ngắn giúp tăng băng thông đầu đo từ 100 MHz lên 1 GHz và tự động bù tải 50 Ω",
      "Kẹp cá sấu không chịu được chế độ AC Coupling nên sẽ gây ngắn mạch tụ đầu ra nguồn Buck"
    ],
    "answer": 0,
    "explain": "Dây mát dài 10 cm tạo vòng lặp thu nhiễu chuyển mạch rất mạnh; lò xo ngắn tiếp xúc thẳng ngay 2 đầu tụ C_out cho số đo Ripple chính xác."
  },
  {
    "id": "q-bd4",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Bo mạch STM32 vừa hàn xong, nguồn 3.3V chuẩn nhưng ST-Link báo \"No Target Connected\". Bạn đo chân nRST thấy điện áp chỉ có 0.1V. Nguyên nhân có khả năng cao nhất là?",
    "options": [
      "Thạch anh ngoài 8 MHz chưa dao động khiến khối nạp SWD không nhận được xung nhịp lõi",
      "Chân nRST bị chập GND hoặc thiếu/đứt trở kéo lên khiến MCU kẹt ở trạng thái Reset",
      "Thiếu tụ Decoupling 100 nF ở chân VDD làm dòng nạp ST-Link bị sụt áp dưới ngưỡng 2.5V",
      "Chân BOOT0 chưa kéo lên 3.3V nên STM32 từ chối kết nối qua giao thức gỡ lỗi SWD"
    ],
    "answer": 1,
    "explain": "nRST là chân tích cực mức thấp (Active-Low). Nếu nRST bị kẹt ở 0.1V, CPU và khối nạp SWD bị giữ ở trạng thái reset không thể phản hồi."
  },
  {
    "id": "q-bd5",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Bạn đo thấy đường nguồn +3V3 trên bo bị chập xuống GND (R ≈ 0.5Ω). Phương pháp cô lập nhanh nhất để tìm linh kiện bị chập là gì?",
    "options": [
      "Chuyển DMM sang thang đo điện áp xoay chiều AC để xác định hướng dòng rò trên mạch",
      "Cấp thẳng nguồn 5V không giới hạn dòng vào đường 3V3 để linh kiện lỗi tự cháy tách khỏi mạch",
      "Tháo lần lượt từng IC dán trên bo mạch bằng máy khò cho đến khi hết kêu thông mạch",
      "Tách từng nhánh qua trở 0Ω/cuộn cảm, hoặc bơm dòng thấp (~0.5A @ 1V) soi điểm nóng bằng cồn/camera nhiệt"
    ],
    "answer": 3,
    "explain": "Kỹ thuật cô lập từng nhánh hoặc bơm dòng giới hạn an toàn (≤ 1V) kết hợp camera nhiệt/cồn bay hơi giúp chỉ đích danh tụ/IC chập trong vài phút."
  },
  {
    "id": "q-bd6",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Khi debug giao tiếp I2C, SPI hay UART để giải mã từng byte dữ liệu gửi đi và phát hiện sai địa chỉ / sai Baudrate, thiết bị nào tiện lợi và hiệu quả nhất?",
    "options": [
      "Đồng hồ vạn năng số (DMM) ở chế độ đo tần số Hz và đo chu kỳ xung Duty Cycle",
      "Nguồn đa năng lập trình có biểu đồ hiển thị dòng điện tiêu thụ theo thời gian thực",
      "Logic Analyzer (Saleae / PulseView) tích hợp bộ giải mã giao thức (Protocol Decoder)",
      "Camera nhiệt hồng ngoại kết hợp đầu đo nhiệt độ tiếp xúc để dò gói tin truyền lỗi"
    ],
    "answer": 2,
    "explain": "Logic Analyzer bắt đồng thời 8–16 kênh số trong nhiều giây và tự động dịch ra byte hex/ASCII, ACK/NACK cực trực quan."
  },
  {
    "id": "q-bd7",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Một nút nhấn cơ học nối vào chân ngắt ngoài MCU: mỗi lần bấm 1 cái nhưng bộ đếm nhảy tăng thêm 4–6 đơn vị. Nguyên nhân và cách sửa phần cứng là?",
    "options": [
      "Hiện tượng dội tiếp điểm (Contact Bounce) — xử lý bằng lọc RC (10kΩ + 100nF) và debounce 15–20 ms",
      "Nhiễu gợn sóng từ đường nguồn 3.3V — xử lý bằng cách thay LDO sang nguồn xung Buck 500 kHz",
      "Tần số xung nhịp MCU quá thấp — xử lý bằng cách tăng thạch anh ngoài từ 8 MHz lên 24 MHz",
      "Chân ngắt ngoài bị cấu hình sai cực tính — xử lý bằng cách nối trực tiếp nút nhấn lên +12V"
    ],
    "answer": 0,
    "explain": "Lá đồng cơ học nảy đóng/mở nhiều lần trong vài mili-giây khi ấn xuống."
  },
  {
    "id": "q-bd8",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Khi hàn tay IC chân dán nhỏ (SOIC / LQFP bước chân 0.5 mm) mà bị dính cầu thiếc giữa 2 chân, vật tư nào giúp kéo sạch cầu thiếc hiệu quả nhất?",
    "options": [
      "Dùng mũi dao rọc giấy cạo mạnh vào khe giữa hai chân IC để tách lớp thiếc dính liền",
      "Bơm thêm lượng thiếc hàn thật dày lên cả hàng chân rồi gõ mạnh bo mạch xuống mặt bàn",
      "Bôi thêm nhựa thông Flux tốt kết hợp đầu mỏ hàn sạch hoặc dây hút thiếc (Solder Wick)",
      "Tăng nhiệt độ mỏ hàn lên 480–500°C và giữ đầu mỏ hàn cố định trên chân IC trong 15 giây"
    ],
    "answer": 2,
    "explain": "Flux phá vỡ lớp oxi hóa và giảm sức căng bề mặt giúp thiếc tự tách đều gọn gàng về từng chân pad."
  },
  {
    "id": "q-bd9",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Khi đặt chế độ AC Coupling trên Oscilloscope để đo đường nguồn +5V DC, màn hình sẽ hiển thị đại lượng nào?",
    "options": [
      "Hiển thị chính xác mức điện áp một chiều 5.0V dưới dạng một đường thẳng nằm ngang",
      "Chặn thành phần 5V DC và phóng đại phần nhiễu gợn sóng AC (Ripple & Noise) theo mVpp",
      "Đo trực tiếp nội trở tương đương ESR của tụ lọc đầu ra tính bằng đơn vị mili-Ohm",
      "Hiển thị phổ tần số nhiễu điện từ theo trục ngang MHz tương tự máy phân tích phổ"
    ],
    "answer": 1,
    "explain": "AC Coupling chèn tụ nối tiếp ở ngõ vào Scope để lọc bỏ thành phần DC, cho phép zoom xuống thang 10–20 mV/div soi rõ Ripple."
  },
  {
    "id": "q-bd10",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Trên bo mẫu Rev A, kỹ sư thường mắc nối tiếp các điện trở 0Ω ở đường nguồn nhánh (3V3_MCU, 3V3_SENSOR) và bố trí sẵn các điểm Testpoint (TP) để làm gì?",
    "options": [
      "Để tăng trở kháng nối tiếp trên từng nhánh nguồn nhằm hạn chế dòng khởi động Inrush",
      "Để cắt cô lập từng khối khi đo dòng riêng, tìm điểm chập và móc que đo Scope nhanh",
      "Để cân bằng độ dài đường nguồn 3V3 giữa khối MCU và khối cảm biến theo chuẩn High-Speed",
      "Để đáp ứng quy tắc ERC bắt buộc của Altium khi chia một nguồn chính ra nhiều nhánh phụ"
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
      "Vì quy tắc DRC mặc định của Altium cấm tạo vùng trống đồng trên lớp Internal Plane 1",
      "Vì khe cắt làm giảm lượng đồng giữ nhiệt và gây cong vênh bo mạch 4 lớp trong lò Reflow",
      "Vì dòng hồi tiếp cao tần phải đi vòng qua khe, làm tăng EMI, lệch trở kháng 90Ω và méo sóng",
      "Vì khe cắt sẽ ngắt hoàn toàn kết nối nguồn DC của cổng USB khiến thiết bị mất điện áp VBUS"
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
      "Tổng độ dày bo mạch tăng lên 3.2 mm giúp tăng độ cứng cơ học và chịu rung động công nghiệp tốt hơn",
      "Dây 50Ω/90Ω mảnh gọn hơn (~0.16 mm dễ vào chân QFN/BGA) và giảm Crosstalk ~4 lần nhờ sát L2 GND",
      "Không cần bố trí tụ lọc Decoupling 100 nF quanh MCU nhờ điện dung tự nhiên giữa hai lớp L1 và L2",
      "Khả năng chịu dòng điện trên mỗi đường đồng lớp ngoài tăng gấp đôi ở cùng bề rộng và độ tăng nhiệt"
    ],
    "answer": 1,
    "explain": "Khoảng cách H giữa lớp tín hiệu và lớp tham chiếu càng nhỏ thì bề rộng W cho 50Ω càng mảnh và trường điện từ càng tập trung ít lan sang dây bên cạnh."
  },
  {
    "id": "q-sp4",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "calculate",
    "q": "Thạch anh 8 MHz có thông số tải Datasheet C_L = 12 pF, điện dung ký sinh bo mạch ước tính C_stray = 4 pF. Giá trị cặp tụ tải C1 = C2 (loại C0G/NP0) nên chọn là?",
    "options": [
      "16 pF (chọn chuẩn 15 pF hoặc 18 pF C0G)",
      "8 pF (chọn chuẩn 8.2 pF hoặc 10 pF C0G)",
      "24 pF (chọn chuẩn 22 pF hoặc 27 pF C0G)",
      "32 pF (chọn chuẩn 33 pF hoặc 39 pF C0G)"
    ],
    "answer": 0,
    "explain": "C1 = C2 = 2 × (C_L − C_stray) = 2 × (12 − 4) = 16 pF (chọn chuẩn 15 pF hoặc 18 pF điện môi C0G/NP0)."
  },
  {
    "id": "q-sp5",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi một tín hiệu tốc độ cao chuyển từ lớp L1 xuống lớp L4 qua 1 Via (trên bo 4 lớp có L2=GND, L3=GND), kỹ sư cần bổ sung gì ngay sát Via tín hiệu?",
    "options": [
      "Không cần bổ sung linh kiện vì dòng hồi tiếp tự động nhảy qua điện dung phân bố toàn bo",
      "Khoét vùng trống đồng (Anti-pad) đường kính 3 mm quanh Via để giảm điện dung ký sinh của lỗ khoan",
      "Đặt 1–2 Via GND (Return Stitching Via) sát Via tín hiệu để dòng hồi tiếp chuyển từ L2 sang L3",
      "Mắc nối tiếp điện trở 10 kΩ ngay sau Via trên lớp L4 để hấp thụ sóng phản xạ tại điểm chuyển tầng"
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
      "Làm lỗ định vị bắt vít cơ khí cố định bo mạch vào vỏ hộp kim loại hoặc khung tản nhiệt",
      "Làm điểm tiếp xúc đo kiểm điện áp tự động cho khuôn kim Pogo Pin trong công đoạn test FCT",
      "Làm điểm nối xả tĩnh điện ESD từ viền bo mạch ra vỏ thiết bị để giảm nhiễu bức xạ EMI",
      "Làm mốc quang học giúp camera máy gắp SMD căn chỉnh chính xác tọa độ X/Y và góc lệch bo mạch"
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
      "Đặt hai tụ/trở 0402 song song quá sát nhau khiến luồng khí nóng trong lò Reflow bị che khuất",
      "Một đầu pad nối đặc vào vùng đồng lớn không có Thermal Relief nên chảy thiếc lệch thời gian",
      "Sử dụng lớp phủ sơn xanh màu đen mờ hấp thụ bức xạ hồng ngoại không đều trên bề mặt FR-4",
      "Xuất file Gerber sai hệ tọa độ 2:4 thay vì 2:5 khiến tọa độ hai đầu pad bị lệch khỏi lưới"
    ],
    "answer": 1,
    "explain": "Bật Thermal Relief (và cân bằng bề rộng dây vào 2 đầu linh kiện 0402/0603) giúp thiếc 2 đầu nóng chảy đồng thời."
  },
  {
    "id": "q-sp8",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Quy tắc \"3W\" trong thiết kế giảm nhiễu xuyên âm (Crosstalk) giữa hai đường tín hiệu tốc độ cao song song nghĩa là gì?",
    "options": [
      "Bề rộng đường đồng tối thiểu phải đạt 3 mm cho mọi đường tín hiệu xung vuông tốc độ cao",
      "Khoảng cách tâm–tâm giữa 2 dây ≥ 3W (khe hở mép–mép ≥ 2W) để giảm cảm ứng xuyên âm",
      "Tổng công suất truyền tải trên hai đường tín hiệu song song không được vượt quá ngưỡng 3W",
      "Khoảng cách từ đường tín hiệu tới mép bo mạch phải tối thiểu gấp 3 lần độ dày lõi FR-4"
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
      "Nâng nguồn cấp chân IO của MCU lên 5V để tăng biên độ nhận diện mức logic và giảm tỷ lệ nhiễu",
      "Mắc tụ gốm 10 µF từ đường SCK/MOSI xuống GND sát chân phát nhằm làm phẳng đỉnh gai quá áp",
      "Kéo dài đường dây SPI thêm gấp đôi để tăng điện trở đồng tự nhiên giúp dập tắt dao động cộng hưởng",
      "Mắc nối tiếp 1 điện trở 22Ω–47Ω ngay sát chân phát (Source Series Termination) khớp trở kháng"
    ],
    "answer": 3,
    "explain": "Điện trở nối tiếp 22–47Ω cộng với nội trở ngõ ra MCU (~20Ω) khớp xấp xỉ trở kháng đường dây 50Ω, triệt tiêu sóng phản xạ."
  },
  {
    "id": "q-sp10",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Trong thiết kế mạch có điện áp cao (như AC 220V), hai khái niệm Clearance và Creepage khác nhau thế nào?",
    "options": [
      "Clearance là độ dày lớp đồng dẫn dòng; Creepage là độ dày lớp nhựa sợi thủy tinh FR-4 cách điện",
      "Clearance là khoảng ngắn nhất qua không khí; Creepage là khoảng dọc theo bề mặt cách điện FR-4",
      "Clearance áp dụng cho mạch nguồn DC áp thấp; Creepage chỉ dùng cho đường tín hiệu cao tần RF",
      "Clearance đo khoảng cách giữa hai lớp đồng trong; Creepage đo khoảng cách từ đồng tới mép cắt"
    ],
    "answer": 1,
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
      "104 pF (hay 0.104 nF)",
      "10 µF (hay 10,000 nF)",
      "1.0 µF (hay 1000 nF)"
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
      "4.7 kΩ và 4.7 Ω",
      "472 Ω và 47 Ω",
      "47 kΩ và 4.7 kΩ",
      "4.7 Ω và 470 Ω"
    ],
    "answer": 0,
    "explain": "472 = 47 × 10² = 4700 Ω = 4.7 kΩ. Ký tự \"R\" trong 4R7 đóng vai trò dấu phẩy thập phân → 4.7 Ω."
  },
  {
    "id": "q-t0-3",
    "track": "track-0",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Khi mắc SONG SONG hai điện trở R1 = 1 kΩ và R2 = 1 kΩ, điện trở tương đương của cụm là?",
    "options": [
      "500 Ω",
      "1 kΩ",
      "2 kΩ",
      "250 Ω"
    ],
    "answer": 0,
    "explain": "Mắc song song luôn giảm tổng điện trở: R_tđ = (1000 × 1000) / (1000 + 1000) = 500 Ω."
  },
  {
    "id": "q-t0-4",
    "track": "track-0",
    "axis": "basics",
    "bloom": "remember",
    "q": "Trên bảng cắm thử Breadboard, nếu bạn cắm cả hai chân của một bóng LED vào CÙNG một hàng 5 lỗ ở vùng giữa, điều gì sẽ xảy ra?",
    "options": [
      "Hai chân LED được mắc song song với nguồn nên độ sáng tăng gấp đôi nhưng nhanh nóng hơn",
      "Dòng điện chỉ chạy qua chân Anode trước làm LED nhấp nháy yếu rồi tự đổi sang màu cam",
      "Hai chân LED bị thanh đồng bên dưới nối tắt (short) vào nhau nên LED không bao giờ sáng",
      "Điện trở tiếp xúc của hàng 5 lỗ tự hạn dòng xuống 1 mA khiến LED chỉ sáng mờ rất yếu"
    ],
    "answer": 2,
    "explain": "5 lỗ cùng một cột ở vùng giữa Breadboard được nối liền nhau bên dưới. Luôn cắm 2 chân linh kiện vào 2 cột khác nhau (hoặc bắc qua rãnh giữa)."
  },
  {
    "id": "q-t0-5",
    "track": "track-0",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Quy đổi đơn vị: dòng điện 0.025 A bằng bao nhiêu mA, và tụ 0.047 µF bằng bao nhiêu nF?",
    "options": [
      "2.5 mA và 4.7 nF",
      "25 mA và 47 nF",
      "250 mA và 470 nF",
      "25 mA và 4.7 nF"
    ],
    "answer": 1,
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
      "Trạng thái thả nổi không xác định",
      "Mức 0 (LOW — 0V)",
      "Điện áp tăng lên 6.6V"
    ],
    "answer": 2,
    "explain": "Nhấn nút nối trực tiếp chân GPIO xuống GND → điện áp tại chân về 0V (LOW)."
  },
  {
    "id": "q-t0-7",
    "track": "track-0",
    "axis": "basics",
    "bloom": "remember",
    "q": "Cách nhận diện cực ÂM (Cathode −) trên một bóng LED 5mm tròn ngoài đời thật là gì?",
    "options": [
      "Chân dài hơn và mép vành nhựa tròn đều không vát cạnh",
      "Chân ngắn hơn và mép vành nhựa bên đó bị vát phẳng",
      "Cả hai chân có chiều dài bằng nhau, chỉ phân biệt bằng vạch màu",
      "Chân nằm phía bản cực nhỏ hơn bên trong bầu nhựa trong suốt"
    ],
    "answer": 1,
    "explain": "LED chân dài là Anode (+), chân ngắn & cạnh vành vát phẳng là Cathode (−)."
  },
  {
    "id": "q-t0-8",
    "track": "track-0",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Trong mạch NỐI TIẾP gồm 2 điện trở R1 = 1 kΩ và R2 = 3 kΩ nối vào nguồn 12V, điện áp rơi trên R1 và R2 lần lượt là bao nhiêu?",
    "options": [
      "R1 = 6V, R2 = 6V",
      "R1 = 3V, R2 = 9V",
      "R1 = 9V, R2 = 3V",
      "R1 = 12V, R2 = 12V"
    ],
    "answer": 1,
    "explain": "Dòng chung I = 12V / (1k + 3k) = 3 mA → V_R1 = 3 mA × 1kΩ = 3V; V_R2 = 3 mA × 3kΩ = 9V (tổng 3 + 9 = 12V đúng KVL!)."
  },
  {
    "id": "q-li1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Vì sao khi thiết kế thiết bị dùng pin Li-ion 1S (4.2V–3.0V) sạc qua TP4056, nếu nối trực tiếp tải nặng song song với pin mà không có mạch Power Path sẽ gây nguy hiểm gì?",
    "options": [
      "TP4056 không phát hiện dòng ngắt sạc (C/10) do dòng tải cộng gộp, sạc kéo dài 4.2V làm chai/phồng pin",
      "Mạch bảo vệ quá dòng của TP4056 sẽ tự động đẩy điện áp đầu ra lên 5.0V để gánh cả pin lẫn tải",
      "Thời gian sạc đầy pin giảm xuống còn một nửa nhưng làm mất khả năng cấp nguồn khi rút cáp USB",
      "Dòng điện từ pin sẽ chảy ngược qua TP4056 về cổng USB máy tính gây ngắt nguồn cổng USB ngay lập tức"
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
      "Khoảng 4.2 ngày (100 giờ)",
      "Khoảng 14.5 ngày (350 giờ)",
      "Khoảng 117.6 ngày (2820 giờ)",
      "Khoảng 41.6 ngày (1000 giờ)"
    ],
    "answer": 3,
    "explain": "Thời gian = 1700 mAh / 1.7 mA = 1000 giờ ≈ 41.6 ngày! Tối ưu dòng Sleep (chọn LDO dòng tĩnh Iq thấp ~1–2 µA) quyết định tuổi thọ pin."
  },
  {
    "id": "q-sys1",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi lập Bảng Quỹ Công suất (Power Budget) cho một bo mạch gồm ESP32 (đỉnh 400 mA @ 3.3V) + Màn hình LCD (100 mA @ 3.3V) + Cảm biến (50 mA @ 3.3V), ta nên chọn IC ổn áp 3.3V có dòng định mức tối thiểu bao nhiêu?",
    "options": [
      "500 mA (dư nhẹ vì các khối hiếm khi chạy đỉnh cùng lúc)",
      "800 mA – 1 A (chừa biên an toàn 30–50% so với đỉnh 550 mA)",
      "300 mA (chọn theo dòng tiêu thụ trung bình để tiết kiệm chi phí)",
      "550 mA (chọn bằng đúng tổng dòng đỉnh để đạt hiệu suất tối ưu)"
    ],
    "answer": 1,
    "explain": "Tổng dòng đỉnh = 550 mA; chọn nguồn có biên an toàn +30–50% (≥ 800 mA–1A) giúp tránh sụt áp Brown-Out Reset khi Wi-Fi phát xung đỉnh."
  },
  {
    "id": "q-sys2",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Khi chọn linh kiện lập bảng BOM cho một sản phẩm chuẩn bị sản xuất thương mại, trạng thái vòng đời nào của hãng bán dẫn là tín hiệu \"Báo động đỏ — KHÔNG NÊN DÙNG cho thiết kế mới\"?",
    "options": [
      "Active / In Production (đang sản xuất đại trà ổn định)",
      "Tape & Reel (đóng cuộn băng chuyên dụng cho máy gắp SMD)",
      "NRND (Not Recommended for New Designs) hoặc EOL / Obsolete",
      "RoHS Compliant / Pb-Free (tuân thủ tiêu chuẩn không chì)"
    ],
    "answer": 2,
    "explain": "Linh kiện mang nhãn NRND/EOL sắp ngừng sản xuất và sẽ nhanh chóng cháy hàng hoặc đội giá gấp nhiều lần khi đặt lô hàng thứ hai."
  },
  {
    "id": "q-pwm1",
    "track": "track-1",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Một tín hiệu PWM điều khiển quạt 12V có tần số 1 kHz và Duty Cycle = 25%. Điện áp trung bình cấp cho quạt và chu kỳ T của một xung là bao nhiêu?",
    "options": [
      "V_avg = 9V, T = 1 ms",
      "V_avg = 6V, T = 10 ms",
      "V_avg = 3V, T = 1 ms",
      "V_avg = 12V, T = 0.25 ms"
    ],
    "answer": 2,
    "explain": "V_avg = V_supply × Duty = 12V × 0.25 = 3.0V. Chu kỳ T = 1 / f = 1 / 1000 Hz = 1 ms."
  },
  {
    "id": "q-pwm2",
    "track": "track-1",
    "axis": "basics",
    "bloom": "analyze",
    "q": "Trong mạch điện xoay chiều (AC 220V RMS lưới điện Việt Nam), điện áp đỉnh V_peak của sóng sin thực tế cao khoảng bao nhiêu Volt?",
    "options": [
      "Khoảng 220 V (bằng V_RMS)",
      "Khoảng 440 V (220 × 2)",
      "Khoảng 155 V (220 / √2)",
      "Khoảng 311 V (220 × √2)"
    ],
    "answer": 3,
    "explain": "Với sóng hình sin, V_peak = V_RMS × √2 ≈ 220 × 1.414 ≈ 311V (đỉnh-đỉnh ~622V)! Đó là lý do tụ lọc sơ cấp nguồn xung sau chỉnh lưu cầu phải chịu áp tối thiểu 400V."
  },
  {
    "id": "q-proto1",
    "track": "track-1",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Trong khung truyền chuẩn UART 8N1, trạng thái nhàn rỗi (Idle) của dây TX là mức nào và bit bắt đầu (Start Bit) chuyển sang mức nào?",
    "options": [
      "Idle LOW (0) → Start kéo lên HIGH (1)",
      "Idle HIGH (1) → Start kéo xuống LOW (0)",
      "Idle thả nổi Hi-Z → Start xung vuông 1 kHz",
      "Idle HIGH (1) → Start đồng bộ theo dây Clock"
    ],
    "answer": 1,
    "explain": "UART giữ đường TX ở mức HIGH khi rảnh; khi bắt đầu gửi 1 byte sẽ kéo xuống LOW trong 1 chu kỳ bit (Start Bit), rồi gửi 8 bit dữ liệu (LSB trước) và chốt bằng Stop Bit mức HIGH."
  },
  {
    "id": "q-proto2",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Vì sao bus SPI thường chạy được tốc độ 10–50 MHz trong khi bus I2C chuẩn chỉ chạy 100–400 kHz?",
    "options": [
      "SPI dùng ngõ ra Push-Pull chủ động cả hai chiều, không bị chậm ở cạnh lên như Open-Drain của I2C",
      "SPI dùng giao thức vi sai hai dây xoắn tương tự USB nên miễn nhiễm hoàn toàn với nhiễu điện dung",
      "SPI không cần dùng dây GND tham chiếu chung giữa Master và Slave nên giảm một nửa điện cảm vòng",
      "I2C bắt buộc chạy điện áp 12V nên thời gian nạp tụ ký sinh đường dây lâu gấp 10 lần so với SPI"
    ],
    "answer": 0,
    "explain": "Ngõ ra Push-Pull nạp/xả điện dung dây cực nhanh cả hai chiều lên và xuống, giúp SPI đạt tốc độ hàng chục MHz."
  },
  {
    "id": "q-proto3",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Khi nối cảm biến I2C 3.3V với vi điều khiển 5V (hoặc ngược lại), giải pháp phần cứng gọn nhẹ nhất cho giao tiếp hai chiều là gì?",
    "options": [
      "Mắc nối tiếp tụ gốm 100 nF trên mỗi dây SDA và SCL để cách ly mức điện áp DC giữa hai bên",
      "Nối thẳng SDA/SCL từ cảm biến 3.3V sang MCU 5V vì chuẩn I2C tự cân bằng mức áp qua Pull-up",
      "Dùng cầu phân áp 2 điện trở đơn giản trên dây SDA và SCL để hạ mức 5V xuống 3.3V cả hai chiều",
      "Dùng mạch dịch mức hai chiều bằng N-MOSFET (BSS138/2N7002) kèm trở Pull-up mỗi bên cho SDA/SCL"
    ],
    "answer": 3,
    "explain": "Mạch dịch mức bằng N-MOSFET (Gate nối 3.3V, Source nối bên 3.3V, Drain nối bên 5V) tự động truyền tín hiệu Open-Drain hai chiều chuẩn xác."
  },
  {
    "id": "q-iso1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Trong bộ lọc EMI đầu vào nguồn lưới 220V AC, tụ an toàn Class Y (Y1/Y2) nối giữa dây pha/trung tính với đất bảo vệ (PE) bắt buộc phải có đặc tính hỏng hóc nào?",
    "options": [
      "Chế độ hỏng đoản mạch (Fail-Short) nối thẳng pha AC xuống vỏ PE để kích cầu dao chống giật nhanh hơn",
      "Chế độ tự phục hồi điện môi bằng tụ gốm X7R 50V mắc nối tiếp nhiều tầng nhằm tăng áp chịu đựng",
      "Chế độ hỏng ngắn mạch có kiểm soát (Fail-Short) để tự ngắt cầu chì tổng đầu vào trong vòng 10 ms",
      "Chế độ hỏng hở mạch (Fail-Open) đạt chuẩn an toàn cao áp, ngăn chập pha 220V AC ra vỏ kim loại"
    ],
    "answer": 3,
    "explain": "Tụ Class Y (Y1/Y2) nối từ đường AC sang vỏ/PE phải được thiết kế Fail-Open (hỏng là hở mạch) và chịu xung cao áp kV; nếu dùng tụ thường hỏng chập sẽ đưa thẳng 220V AC ra vỏ máy gây nguy hiểm tính mạng."
  },
  {
    "id": "q-iso2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Linh kiện nào thường dùng để truyền tín hiệu điều khiển hoặc đọc trạng thái từ vùng điện áp cao/nhiễu mạnh (24V PLC, 220V AC) sang STM32 3.3V mà KHÔNG cần nối chung GND?",
    "options": [
      "Điện trở nối tiếp 10 kΩ công suất 1W kết hợp diode Zener 3.3V kẹp áp tại chân GPIO",
      "Tụ gốm cao áp 100 nF mắc nối tiếp đường tín hiệu để chặn hoàn toàn điện áp DC cao",
      "Cầu phân áp hai điện trở độ chính xác 0.1% kết hợp hạt Ferrite Bead lọc nhiễu chung",
      "Optocoupler (cách ly quang như PC817 / EL357) hoặc IC cách ly số Digital Isolator"
    ],
    "answer": 3,
    "explain": "Optocoupler truyền tín hiệu bằng tia sáng hồng ngoại bên trong vỏ nhựa kín, cách ly hoàn toàn về điện lên tới 2.5–5 kV giữa 2 vùng mạch."
  },
  {
    "id": "q-iso3",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Trong mạch cầu phân áp đo pin 12V vào ADC 3.3V, nếu dùng cặp điện trở quá lớn (R1 = 3.3 MΩ, R2 = 1 MΩ) thì hiện tượng gì xảy ra khi nối vào chân ADC STM32?",
    "options": [
      "Độ phân giải ADC tăng thêm 2 bit nhờ giảm dòng rò qua cầu phân áp về gần mức 0 µA",
      "Điện áp tại chân ADC tăng vọt lên gần 12V do hiện tượng phản xạ sóng trên trở lớn",
      "Pin 12V bị xả kiệt nhanh chóng do tổn hao công suất nhiệt trên cặp điện trở mega-Ohm",
      "Hiệu ứng Loading Effect làm sụt áp đọc và gây sai số lớn vì R_th ≈ 767 kΩ >> 10 kΩ"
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
      "f_c ≈ 15.9 kHz, độ dốc suy hao −6 dB/decade sau tần số cắt",
      "f_c ≈ 159 Hz, độ dốc suy hao −40 dB/decade sau tần số cắt",
      "f_c ≈ 1.59 kHz, độ dốc suy hao −20 dB/decade sau tần số cắt",
      "f_c ≈ 1.59 kHz, độ dốc suy hao −40 dB/decade và không lệch pha"
    ],
    "answer": 2,
    "explain": "f_c = 1 / (2π · 1000 · 100×10⁻⁹) ≈ 1591.5 Hz ≈ 1.59 kHz. Mạch lọc bậc 1 có độ dốc −20 dB/decade và tại đúng f_c bị suy hao −3 dB (còn 70.7% biên độ) cùng lệch pha −45°."
  },
  {
    "id": "q-bode2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Khi nối trực tiếp một tụ gốm lớn (vd 100 nF) thẳng vào ngõ ra của Op-Amp cấu hình Buffer (Voltage Follower), rủi ro nghiêm trọng nào thường xảy ra?",
    "options": [
      "Op-Amp tự kích dao động (Ringing) vì tụ tải cùng R_o tạo thêm cực làm tụt Phase Margin về 0°",
      "Điện áp ngõ ra Op-Amp tự tăng gấp đôi nhờ hiệu ứng cộng hưởng điện dung nối tiếp tại 0 Hz",
      "Tụ gốm 100 nF ngay lập tức chuyển sang tính cảm kháng ở dải tần âm thanh gây ngắn mạch nguồn",
      "Độ lợi vòng kín của mạch Buffer giảm từ 1 lần xuống còn 0.5 lần trên toàn bộ dải tần làm việc"
    ],
    "answer": 0,
    "explain": "Tải điện dung lớn ăn mòn dự trữ pha (Phase Margin) của vòng hồi tiếp Op-Amp. Giải pháp chuẩn: chèn 1 điện trở cách ly nhỏ R_iso (22Ω–100Ω) nối tiếp ở ngõ ra Op-Amp trước khi tới tụ tải!"
  },
  {
    "id": "q-bode3",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "remember",
    "q": "Tụ ghép nối tiếp (AC Coupling Capacitor) đặt ở đầu vào mạch khuếch đại âm thanh hoặc cảm biến AC đóng vai trò mạch lọc nào?",
    "options": [
      "Mạch lọc thông cao (High-Pass) chặn thành phần DC (0 Hz) và cho tín hiệu xoay chiều AC đi qua",
      "Mạch lọc thông thấp (Low-Pass) giữ lại mức điện áp DC và loại bỏ hoàn toàn nhiễu cao tần RF",
      "Mạch tăng áp Boost thụ động giúp nâng biên độ tín hiệu âm thanh yếu lên gấp đôi trước Op-Amp",
      "Mạch chỉnh lưu bán chu kỳ chỉ cho phần điện áp dương đi vào tầng khuếch đại và cắt phần âm"
    ],
    "answer": 0,
    "explain": "Tụ nối tiếp kết hợp với điện trở thiên áp đầu vào tạo thành bộ lọc thông cao RC, giúp chặn hoàn toàn điện áp DC lệch tầng trong khi truyền sạch sóng AC."
  },
  {
    "id": "q-ind1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Trong mạch Cầu H (H-Bridge) dùng 4 N-MOSFET lái động cơ 24V, vì sao 2 MOSFET nhánh trên (High-Side) KHÔNG thể kích trực tiếp bằng nguồn 12V cố định giống nhánh dưới mà cần mạch Bootstrap?",
    "options": [
      "Khi nhánh trên dẫn, chân Source vọt lên ~24V nên Gate cần được đội cao hơn Source (~34V) nhờ tụ Bootstrap",
      "Hai N-MOSFET nhánh trên hoạt động ngược cực tính nên cần điện áp âm −12V so với GND mới mở bão hòa",
      "Nguồn 12V cố định không đủ dòng đỉnh để nạp tụ điện dung cổng C_iss của MOSFET ở tần số PWM 20 kHz",
      "Mạch Bootstrap giúp đảo chiều dòng điện qua cuộn dây động cơ mà không cần thay đổi trạng thái nhánh dưới"
    ],
    "answer": 0,
    "explain": "N-MOSFET chỉ dẫn bão hòa khi V_GS ≈ 10V. Lúc nhánh trên dẫn, V_S ≈ 24V nên V_G phải đạt ~34V — tụ Bootstrap trong IC Gate Driver (IR2104/DRV8701) nạp khi nhánh dưới dẫn và \"đội\" áp lên khi nhánh trên mở."
  },
  {
    "id": "q-ind2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "remember",
    "q": "Trong mạch Cầu H điều khiển động cơ bằng PWM, mục đích bắt buộc của \"Dead-Time\" (thời gian chết vài trăm ns) là gì?",
    "options": [
      "Đảm bảo MOSFET trên và dưới cùng một nhánh không mở chồng chéo gây chập xuyên nguồn (Shoot-Through)",
      "Tạo khoảng nghỉ ngắn giữa các xung PWM nhằm hạ tốc độ vòng quay tối đa và giảm tiếng ồn động cơ",
      "Giúp tụ lọc nguồn đầu vào có đủ thời gian nạp bù điện tích sau mỗi chu kỳ đóng cắt dòng tải lớn",
      "Cho phép dòng điện cảm ứng trong cuộn dây động cơ xả hết về 0A trước khi đảo chiều quay trục motor"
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
      "10 kΩ gắn song song giữa A và B ở mọi nút thiết bị để tăng trở kháng đầu vào toàn mạng",
      "0 Ω nối tắt tạm thời dây A và B tại nút trung tâm để cân bằng điện thế đồng pha trên cáp",
      "120 Ω gắn tại đúng 2 đầu mút xa nhất của tuyến bus nhằm khớp trở kháng đặc tính cáp xoắn đôi",
      "4.7 kΩ kéo lên +5V ở điểm giữa đường dây để đẩy cạnh lên nhanh tương tự chuẩn giao tiếp I2C"
    ],
    "answer": 2,
    "explain": "Gắn đúng 2 điện trở 120 Ω ở 2 đầu cuối hấp thụ hoàn toàn năng lượng sóng tới, triệt tiêu phản xạ làm méo bit trên cáp dài."
  },
  {
    "id": "q-ind4",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Khi chọn Diode TVS chống ESD/Surge bảo vệ một đường tín hiệu hoạt động bình thường từ 0V đến 5V, thông số điện áp làm việc ngược V_RWM của TVS nên chọn thế nào?",
    "options": [
      "Chọn V_RWM = 3.3V để TVS kẹp sớm mọi xung nhiễu nhỏ ngay cả khi tín hiệu chỉ đạt mức 4V",
      "Chọn V_RWM = 60V để tăng độ bền chịu nhiệt và giảm tối đa dòng rò ngược trong mọi điều kiện",
      "Không cần quan tâm đến V_RWM, chỉ cần chọn vỏ linh kiện công suất lớn (SMA/SMB) và điện dung thấp",
      "Chọn V_RWM ≥ 5.0V để không ảnh hưởng tín hiệu thường, đồng thời V_clamp thấp hơn ngưỡng chịu của IC"
    ],
    "answer": 3,
    "explain": "Nếu V_RWM < 5V, TVS sẽ rò dòng và kẹp mất tín hiệu 5V bình thường; còn V_clamp quá cao sẽ khiến chân IC chết trước khi TVS kịp bảo vệ!"
  },
  {
    "id": "q-ind5",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Trên layout PCB, vị trí đặt Diode TVS chống tĩnh điện ESD (IEC 61000-4-2) đúng kỹ thuật nhất nằm ở đâu?",
    "options": [
      "Nối qua một đoạn dây rẽ nhánh (Stub) dài 20–25 mm để cách ly xung sét khỏi đường tín hiệu chính",
      "Đặt ngay sát chân IC đích sau khi đường dây đã đi xuyên qua toàn bộ chiều dài bo mạch PCB",
      "Đặt ngay sát chân đầu nối (Connector) và nối thẳng xuống mặt phẳng GND ngắn nhất trước khi vào IC",
      "Đặt ở góc xa nhất của bo mạch nối về điểm Star-Ground để tránh nhiễu lan ngược ra đầu nối ngoài"
    ],
    "answer": 2,
    "explain": "Xung ESD tăng cực nhanh (< 1 ns). Đặt TVS ngay cửa ngõ Connector theo kiểu đi thẳng (flow-through) giúp xả xung xuống GND ngay lập tức trước khi từ trường bức xạ lan sang toàn bo mạch."
  },
  {
    "id": "q-wc1",
    "track": "track-4",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Cầu hồi tiếp nguồn Buck có V_ref = 0.8V (±1%) và tỉ lệ R_top/R_bot thiết kế ra danh định 3.30V. Nếu bạn tiết kiệm dùng điện trở dung sai ±5% thay vì ±1%, điều gì xảy ra ở Trường hợp Xấu nhất (Worst-Case)?",
    "options": [
      "IC Buck tự động nhận diện sai số cầu phân áp và chuyển sang chế độ bảo vệ giới hạn điện áp ở 5V",
      "Điện áp ngõ ra chỉ lệch tối đa đúng ±1% vì sai số hai điện trở luôn bù trừ nhau trong cầu chia",
      "Tỉ số R_top/R_bot giữ nguyên không đổi vì cả hai điện trở cùng lô sản xuất sẽ lệch cùng chiều",
      "Khi R_top +5% và R_bot −5%, tỉ số lệch ~+10.5% kéo V_out vọt sát/vượt ngưỡng 3.6V của STM32/ESP32"
    ],
    "answer": 3,
    "explain": "Sai số chia nhau ở 2 biên ngược dấu cộng dồn: (1.05 / 0.95) ≈ 1.105 (+10.5%) cộng thêm ±1% của V_ref! Vì vậy cầu hồi tiếp nguồn xung BẮT BUỘC dùng điện trở ±1% (hoặc ±0.5%)."
  },
  {
    "id": "q-wc2",
    "track": "track-4",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Trong mạng CAN Bus, vì sao nhiều nút cùng phát đồng thời vẫn phân xử quyền ưu tiên (Arbitration) mà KHÔNG làm chập cháy bộ thu phát như UART?",
    "options": [
      "Vì mỗi mạng CAN Bus phần cứng chỉ cho phép tối đa một nút phát (Master) gắn trên đường dây chính",
      "Vì bộ thu phát CAN tích hợp biến áp cách ly quang giúp tự động hấp thụ xung đột tín hiệu trên cáp",
      "Vì trạng thái Dominant (0) áp đảo Recessive (1) theo cơ chế Wired-AND, không gây ngắn mạch trái chiều",
      "Vì tốc độ truyền CAN Bus được giới hạn rất thấp (< 10 kbps) nên các nút luôn kịp dừng trước khi va chạm"
    ],
    "answer": 2,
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
      "1 µF (1000 nF)",
      "10 µF"
    ],
    "answer": 2,
    "explain": "105 = 10 × 10⁵ pF = 1.000.000 pF = 1000 nF = 1 µF! (Nhớ nhanh: 103 = 10 nF, 104 = 100 nF, 105 = 1 µF)."
  },
  {
    "id": "q-t0-11",
    "track": "track-0",
    "axis": "basics",
    "bloom": "remember",
    "q": "Trên một tụ điện hóa hình trụ xuyên lỗ (Electrolytic Capacitor) ngoài đời thật, dấu hiệu nào chỉ ra cực ÂM (−) bắt buộc phải nối về phía điện thế thấp hơn?",
    "options": [
      "Tụ điện hóa hình trụ không phân cực nên có thể hàn theo chiều bất kỳ mà không ảnh hưởng tuổi thọ",
      "Chân dài hơn luôn là cực âm (−), còn trên vỏ nhôm hình trụ không có vạch đánh dấu cực tính",
      "Dải sọc trắng/xám in dấu trừ (−) dọc thân tụ và chân phía đó ngắn hơn chân cực dương (+)",
      "Mặt đáy cao su có chấm sơn đỏ đánh dấu cực âm (−), còn nắp nhôm chữ thập phía trên là cực dương"
    ],
    "answer": 2,
    "explain": "Tụ hóa là linh kiện phân cực chặt: dải sọc trắng/xám in dấu (−) và chân ngắn là cực âm. Cắm ngược cực sẽ làm lớp oxit điện môi bị phá hủy, tụ nóng nhanh, phồng nắp chữ thập và có thể nổ."
  },
  {
    "id": "q-t0-12",
    "track": "track-0",
    "axis": "basics",
    "bloom": "calculate",
    "q": "Quy đổi đơn vị: dòng điện I = 250 µA tương đương bao nhiêu mA và công suất P khi nguồn là 4V bằng bao nhiêu mW?",
    "options": [
      "2.5 mA và 10 mW",
      "25 mA và 100 mW",
      "0.25 mA và 1.0 mW",
      "0.025 mA và 0.1 mW"
    ],
    "answer": 2,
    "explain": "1 mA = 1000 µA ⇒ 250 µA = 0.25 mA. Công suất P = V × I = 4V × 0.25 mA = 1.0 mW."
  },
  {
    "id": "q-pcb2-1",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "calculate",
    "q": "Trên bo mạch 2 lớp đồng 1 oz (35 µm), theo chuẩn IPC-2221 với độ tăng nhiệt cho phép ΔT = 10°C, đường nguồn 1.0 A ở lớp ngoài cần bề rộng tối thiểu khoảng bao nhiêu?",
    "options": [
      "4–6 mil (~0.13 mm)",
      "45–50 mil (~1.20 mm)",
      "2–3 mil (~0.06 mm)",
      "12–15 mil (~0.35 mm)"
    ],
    "answer": 3,
    "explain": "Dòng 1A lớp ngoài 1 oz ΔT=10°C cần ~12 mil (~0.3 mm); thực tế kỹ sư thường lấy dư lên 20–25 mil (0.5–0.6 mm) để giảm sụt áp."
  },
  {
    "id": "q-pcb2-2",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Trong Altium/KiCad, vì sao đường dây mạch in luôn nên bẻ góc 45° (Mitered) thay vì bẻ góc vuông 90° sắc nhọn?",
    "options": [
      "Chủ yếu để tăng tính thẩm mỹ và tạo sự đồng bộ hình học khi chụp ảnh sản phẩm thương mại",
      "Vì máy phơi phim và quy trình ăn mòn tại các xưởng PCB hiện đại không gia công được góc 90°",
      "Vì đường mạch bẻ góc 45° giúp tăng gấp đôi khả năng chịu dòng điện liên tục theo chuẩn IPC-2221",
      "Rút ngắn chiều dài dây, đi dây mật độ cao gọn hơn và giảm gián đoạn điện dung góc cua ở tần cao"
    ],
    "answer": 3,
    "explain": "Bẻ góc 45° giúp đường đi ngắn hơn, bố trí song song gọn đẹp hơn và hạn chế biến thiên độ rộng/điện dung góc cua (lưu ý: lỗi Acid Trap thực sự xảy ra ở góc nhọn < 90°)."
  },
  {
    "id": "q-pcb2-3",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "understand",
    "q": "Khi cấu hình đổ vùng đồng (Polygon Pour) trong Altium Designer, vì sao kỹ sư luôn bật tùy chọn \"Remove Dead Copper\" (Xóa các đảo đồng cô lập)?",
    "options": [
      "Để phần mềm tự động tăng bề rộng toàn bộ đường nguồn chính lên tối thiểu 30 mil theo chuẩn dòng",
      "Để giảm bớt khối lượng đồng trên mặt bo nhằm tiết kiệm chi phí vận chuyển và giảm cong vênh",
      "Để xóa các mảng đồng thả nổi không nối GND, tránh biến thành ăng-ten ký sinh ghép nhiễu EMI",
      "Để tự động mở rộng lớp phủ sơn xanh Solder Mask quanh các vùng đồng tản nhiệt cho IC công suất"
    ],
    "answer": 2,
    "explain": "Các đảo đồng bị cô lập (Dead Copper / Copper Islands) không được nối đất sẽ tích điện và ghép điện dung với các tín hiệu tốc độ cao đi gần, gây bức xạ EMI không kiểm soát."
  },
  {
    "id": "q-pcb2-4",
    "track": "track-2",
    "axis": "pcb_2l",
    "bloom": "remember",
    "q": "Khoảng cách an toàn tối thiểu từ đường đồng/Via tới mép cắt cơ khí (Board Edge Keep-Out) trên đa số xưởng PCB (như JLCPCB) là bao nhiêu?",
    "options": [
      "≥ 0.05 mm (chỉ cần không chạm trực tiếp vào đường vẽ viền cắt Keep-Out)",
      "≥ 3.0 mm (bắt buộc để đủ chỗ kẹp băng tải cho mọi bo mạch đơn lẻ)",
      "≥ 0.3 mm (thực tế thường giữ ≥ 0.5 mm để an toàn dung sai dao phay V-Cut)",
      "0 mm (đường đồng phủ GND có thể chạy tràn sát ra tận mép cắt cơ khí)"
    ],
    "answer": 2,
    "explain": "Dao phay cắt bo (Routing/V-Cut) có dung sai cơ khí ±0.15–0.2 mm; giữ đồng cách mép ≥ 0.3–0.5 mm tránh dao phay cắt đứt hoặc làm lộ đồng chạm vỏ."
  },
  {
    "id": "q-rf1",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Trên bo ESP32-C3 dùng anten PCB 2.4 GHz, nguyên tắc layout nào QUAN TRỌNG NHẤT để không bị tụt cự ly phát sóng Wi-Fi từ 50 m xuống còn 2 m?",
    "options": [
      "Đặt anten sát mép/góc bo và xóa trắng hoàn toàn đồng mọi lớp dưới vùng anten (Antenna Keepout)",
      "Đặt khối pin Li-ion bọc vỏ nhôm ngay phía dưới vùng anten để làm mặt phẳng phản xạ tăng độ lợi",
      "Phủ kín mặt phẳng đồng GND ngay dưới bụng anten trên lớp Bottom để chắn nhiễu từ mạch số MCU",
      "Đi đường dẫn sóng RF 2.4 GHz dài 60–80 mm bằng dây mảnh 6 mil để tránh gần khu vực nguồn xung"
    ],
    "answer": 0,
    "explain": "Mặt phẳng đồng dưới bụng anten PCB phản xạ ngược từ trường bức xạ và làm lệch hẳn tần số cộng hưởng 2.4 GHz!"
  },
  {
    "id": "q-rf2",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Mục đích của 3 pad linh kiện 0402 sắp xếp dạng hình chữ Pi (C1 – L1 – C2) đặt nối tiếp trên đường 50 Ω giữa chân RF IC và Anten là gì?",
    "options": [
      "Tạo mạch lọc nguồn LC bậc 2 giúp hạ điện áp từ 5V xuống 3.3V siêu sạch cho tầng khuếch đại RF",
      "Tạo mạch chống cắm ngược cực và giới hạn dòng tĩnh điện ESD trước khi tín hiệu đi vào chân RF",
      "Mạng phối hợp trở kháng Pi-Matching giúp tinh chỉnh khớp 50 Ω (S11 < −10 dB) khi lắp vào vỏ thật",
      "Tạo cầu phân áp đo công suất phát RSSI đưa ngược về chân ADC của vi điều khiển để hiệu chuẩn sóng"
    ],
    "answer": 2,
    "explain": "Vỏ nhựa và linh kiện xung quanh luôn làm lệch nhẹ trở kháng anten; có sẵn 3 pad Pi-Matching giúp kỹ sư cân chỉnh lại 50 Ω nhanh chóng bằng VNA mà không phải vẽ lại PCB."
  },
  {
    "id": "q-emc1",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi đo tiền kiểm định EMC thấy dây cáp USB phát xạ nhiễu đồng pha (Common-Mode Noise) mạnh ở dải 50–150 MHz, linh kiện nào đặt ngay sát cổng USB chặn nhiễu hiệu quả nhất?",
    "options": [
      "Diode chỉnh lưu 1N4007 mắc nối tiếp đường VBUS 5V để chặn xung ngược cao tần",
      "Cặp điện trở 10 kΩ mắc nối tiếp dây D+ và D− để giảm dòng bức xạ đồng pha",
      "Tụ hóa 470 µF gắn song song hai dây tín hiệu D+ và D− sát cổng kết nối USB",
      "Cuộn chặn đồng pha Common-Mode Choke (CMC) chuyên dụng cho đường USB 90 Ω"
    ],
    "answer": 3,
    "explain": "Common-Mode Choke cho dòng tín hiệu vi sai D+/D− đi qua gần như không suy hao (từ thông triệt tiêu nhau) nhưng tạo trở kháng cực cao chặn dòng nhiễu Common-Mode chạy cùng chiều!"
  },
  {
    "id": "q-emc2",
    "track": "track-4",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một nhánh nguồn 3.3V cấp cho module Wi-Fi có dòng đỉnh 450 mA cần gắn Ferrite Bead lọc nhiễu cao tần. Dòng định mức tối thiểu của Ferrite Bead nên chọn là bao nhiêu để tránh bão hòa lõi từ DC?",
    "options": [
      "≥ 1000 mA (≥ 2× dòng đỉnh để lõi Ferrite không bão hòa mất trở kháng lọc)",
      "≥ 200 mA (tính theo dòng tiêu thụ trung bình chế độ nghỉ của module Wi-Fi)",
      "≥ 500 mA (chọn sát dòng đỉnh để lõi Ferrite đạt đỉnh trở kháng lọc 100 MHz)",
      "≥ 50 mA (vì dòng DC chỉ làm nóng nhẹ chứ không ảnh hưởng độ từ thẩm lõi)"
    ],
    "answer": 0,
    "explain": "Đồ thị DC Bias của Ferrite Bead cho thấy khi dòng DC chạm 50–80% I_rated, trở kháng lọc (Ω @ 100 MHz) tụt thảm hại — luôn chọn I_rated ≥ 2× đến 3× dòng đỉnh."
  },
  {
    "id": "q-pwr1",
    "track": "track-4",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Một thiết bị chạy Pin Li-ion 1S (điện áp biến thiên từ 4.2V lúc đầy xuống 3.0V lúc gần cạn) cần nguồn ổn định ĐÚNG 3.30V xuyên suốt vòng pin. Kiến trúc nguồn nào là tối ưu nhất?",
    "options": [
      "LDO AMS1117-3.3 (ổn áp tuyến tính giá rẻ, chịu được dải áp pin 3.0V–4.2V)",
      "Buck-Boost Converter (vd TPS63020 — tự hạ áp khi > 3.3V và nâng áp khi < 3.3V)",
      "Buck Converter thuần (hiệu suất 95%, tự giữ vững 3.30V ngay cả khi pin tụt 3.0V)",
      "Cầu phân áp 2 điện trở chính xác 0.1% kết hợp tụ lọc đầu ra 470 µF ESR thấp"
    ],
    "answer": 1,
    "explain": "Vì 3.3V nằm giữa dải điện áp pin (3.0V–4.2V), Buck thuần sẽ tụt áp khi pin < 3.4V còn Boost thuần không hạ áp được khi pin 4.2V — Buck-Boost khai thác được 100% dung lượng pin!"
  },
  {
    "id": "q-pwr2",
    "track": "track-4",
    "axis": "bringup_debug",
    "bloom": "calculate",
    "q": "Nếu nối trực tiếp 1 tụ gốm 100 µF trống vào đường VBUS 5V của cổng USB (thời gian tăng áp lúc cắm cáp Δt ≈ 50 µs), dòng nạp đỉnh tức thời (Inrush Current) ước tính bằng I = C·ΔV/Δt là bao nhiêu?",
    "options": [
      "0.1 A (nhỏ nên hoàn toàn an toàn cho mọi cổng USB)",
      "1.0 A (vừa đạt ngưỡng giới hạn chuẩn USB 2.0/3.0)",
      "0.5 A (được giới hạn tự nhiên bởi nội trở dây cáp)",
      "10 A (gây sụt áp VBUS — vi phạm chuẩn USB ≤ 10 µF)"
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
      ".dc (DC Sweep — quét điện áp nguồn một chiều tuyến tính)",
      ".tran (Transient — mô phỏng dạng sóng biến thiên theo thời gian)",
      ".ac dec (AC Small-Signal Analysis — quét tần số logarit)",
      ".op (DC Operating Point — tìm điểm làm việc tĩnh của mạch)"
    ],
    "answer": 2,
    "explain": "Lệnh `.ac dec 100 10 1Meg` quét 100 điểm mỗi decade từ 10 Hz đến 1 MHz và vẽ trực tiếp biểu đồ Bode Biên độ (dB) + Pha (°)!"
  },
  {
    "id": "q-gnd1",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "understand",
    "q": "Với tín hiệu xung vuông tần số cao (SPI 20 MHz, USB, Clock MCU), dòng điện hồi tiếp (Return Current) trên mặt phẳng L2 GND sẽ chọn chạy theo đường nào?",
    "options": [
      "Bám sát ngay bên dưới dây tín hiệu trên mặt phẳng L2 GND (điện cảm vòng nhỏ nhất)",
      "Đi theo đường thẳng ngắn nhất nối từ chân tải về cực âm nguồn (điện trở DC nhỏ nhất)",
      "Phân bố đồng đều trên toàn bộ diện tích bốn góc bo mạch nhờ lớp đồng 0.5 oz liền mạch",
      "Chạy dọc theo đường viền giữ khoảng trống Keep-Out quanh mép bo để tránh mạch số MCU"
    ],
    "answer": 0,
    "explain": "Ở tần số > 100 kHz, cảm kháng X_L = 2πfL chi phối hoàn toàn nên dòng hồi tiếp bám sát ngay dưới dây tín hiệu để triệt tiêu diện tích vòng từ trường."
  },
  {
    "id": "q-gnd2",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi thiết kế mạch hỗn hợp có cả MCU (Digital) và ADC 16-bit (Analog) trên PCB 4 lớp, phương pháp nối đất nào an toàn và ít rủi ro EMI nhất trong thực tế hiện đại?",
    "options": [
      "Cắt đôi mặt phẳng L2 GND thành hai đảo tách rời nhau rồi đi dây SPI băng ngang khe cắt",
      "Tách rời hoàn toàn đất Analog và đất Digital không nối chung tại bất kỳ điểm nào trên bo",
      "Bỏ mặt phẳng GND ở lớp L2 và nối đất tất cả IC bằng một đường dây mảnh 6 mil vòng quanh bo",
      "Dùng một Solid GND Plane liền mạch kết hợp phân vùng bố trí Analog/Digital/Power tách biệt"
    ],
    "answer": 3,
    "explain": "Solid GND Plane kết hợp phân vùng bố trí (Partitioning) đảm bảo dòng hồi tiếp Digital tự khép kín trong khu vực Digital mà không cần tạo khe cắt nguy hiểm."
  },
  {
    "id": "q-gnd3",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Trên bo 4 lớp cấu trúc L1(Sig) / L2(GND) / L3(PWR +3V3) / L4(Sig), khi tín hiệu tốc độ cao chuyển từ L1 xuống L4 qua Via, vì sao chỉ đặt Via GND không nối trực tiếp được L2 với L3 và cần bổ sung gì?",
    "options": [
      "Đặt tụ Stitching Capacitor (10–100 nF) nối L2 (GND) với L3 (PWR) sát Via để khép dòng hồi tiếp",
      "Khoét bỏ hoàn toàn vùng đồng lớp L3 (+3V3) bán kính 5 mm quanh Via để giảm ghép điện dung",
      "Tăng đường kính lỗ khoan Via tín hiệu lên 1.5 mm để giảm điện cảm chuyển tầng giữa L1 và L4",
      "Nối tắt trực tiếp mặt phẳng L2 (GND) với L3 (+3V3) bằng Via đồng ngay sát chân tín hiệu nhanh"
    ],
    "answer": 0,
    "explain": "Không thể nối tắt GND với PWR ở DC, nhưng ở cao tần một tụ gốm 10–100 nF (Stitching Cap) đặt ngay cạnh Via chuyển tầng tạo cầu nối trở kháng thấp cho dòng hồi tiếp nhảy từ L2 sang L3."
  },
  {
    "id": "q-gnd4",
    "track": "track-3",
    "axis": "pcb_2l",
    "bloom": "analyze",
    "q": "Khi nối chân tụ lọc Decoupling 100 nF xuống mặt phẳng GND bằng lỗ Via, cách layout nào giúp giảm tối đa độ tự cảm ký sinh (ESL) của nhánh nối đất?",
    "options": [
      "Dùng chung một lỗ Via GND duy nhất ở giữa cho toàn bộ 6 tụ Decoupling xung quanh thân MCU",
      "Kéo một đoạn dây mảnh 6 mil dài 10 mm từ pad tụ ra vùng trống rồi mới thả một lỗ Via GND",
      "Đặt Via GND sát cạnh pad tụ bằng dây ngắn bản rộng, hoặc dùng 2 Via song song chia đôi ESL",
      "Đặt tụ Decoupling sang mặt Bottom cách xa IC rồi kéo dây vòng trên mặt Top về chân nguồn"
    ],
    "answer": 2,
    "explain": "Mỗi mm dây mảnh cộng thêm ~0.5–1 nH cảm kháng, làm tụ 100 nF mất tác dụng lọc ở tần số hàng chục MHz. Đặt Via sát pad tụ (hoặc 2 Via song song) giữ ESL ở mức tối thiểu."
  },
  {
    "id": "q-gnd5",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Tại sao kỹ sư thường dùng kỹ thuật Star Ground (đất hình sao) tại một điểm quy tụ cho mạch công suất lớn hoặc mạch khuếch đại âm thanh tần số thấp?",
    "options": [
      "Ngăn dòng công suất lớn chạy chung đoạn dây đất của mạch tín hiệu nhỏ gây nhiễu Ground Bounce",
      "Tăng tối đa điện cảm ký sinh trên nhánh đất công suất nhằm chặn nhiễu cao tần chạy về nguồn",
      "Đáp ứng quy tắc DRC bắt buộc khi vẽ mạch âm thanh hoặc động cơ có dòng tải vượt quá 2 Ampe",
      "Tiết kiệm diện tích phủ đồng Polygon Pour trên lớp Bottom để giảm chi phí gia công mạch 2 lớp"
    ],
    "answer": 0,
    "explain": "Nếu dòng tải 5A chạy qua đoạn dây đồng có điện trở 20 mΩ dùng chung với mạch cảm biến, nó sẽ bơm ngay 100 mV nhiễu vào điểm tham chiếu 0V của cảm biến."
  },
  {
    "id": "q-gnd6",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "calculate",
    "q": "Trên PCB FR-4 tiêu chuẩn (vận tốc truyền tín hiệu xấp xỉ 150 mm/ns, tức ~6.7 ps/mm), nếu cặp dây vi sai USB D+ và D− chênh lệch chiều dài 3.0 mm thì độ lệch thời gian (Intra-pair Skew) khoảng bao nhiêu?",
    "options": [
      "Khoảng 2.0 ps (3.0 mm / 1.5)",
      "Khoảng 20 ps (3.0 mm × 6.7 ps/mm)",
      "Khoảng 200 ps (3.0 mm × 67 ps/mm)",
      "Khoảng 2.0 ns (3.0 mm × 0.67 ns/mm)"
    ],
    "answer": 1,
    "explain": "Với trễ lan truyền ~6.7 ps/mm trên FR-4, chênh lệch 3 mm tạo ra skew ≈ 20 ps. USB 2.0 High-Speed thường yêu cầu cân bằng chiều dài cặp vi sai chặt (< 1–2 mm) để giữ mắt tín hiệu mở rộng và giảm bức xạ Common-Mode."
  },
  {
    "id": "q-gnd7",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "remember",
    "q": "Khi đo độ gợn sóng (Output Ripple) nguồn xung Buck theo chuẩn công nghiệp, ngoài việc dùng lò xo tiếp mát ngắn (Ground Spring), kỹ sư thường bật thiết lập nào trên kênh Oscilloscope?",
    "options": [
      "Chuyển đầu đo sang tỉ lệ suy giảm 100× và tắt toàn bộ bộ lọc nhiễu phần cứng trên kênh đo",
      "Chuyển kênh đo sang chế độ DC Coupling ở thang 5 V/div để quan sát đồng thời áp DC và nhiễu",
      "Tắt chế độ kích xung Trigger và mở băng thông tối đa không giới hạn để thu đủ mọi hài cao tần",
      "Bật giới hạn băng thông 20 MHz (20 MHz Bandwidth Limit) kết hợp chế độ AC Coupling trên kênh đo"
    ],
    "answer": 3,
    "explain": "Chuẩn đo Ripple nguồn của hầu hết datasheet IC Buck đều quy định bật 20 MHz Bandwidth Limit để loại nhiễu bức xạ cao tần băng rộng khỏi phép đo gợn áp thực của bộ nguồn."
  },
  {
    "id": "q-gnd8",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "remember",
    "q": "Hàng rào Via Stitching (Picket Fence) nối đất rải dọc theo chu vi mép bo mạch 4 lớp có tác dụng chính là gì?",
    "options": [
      "Hỗ trợ tản nhiệt nhanh hơn khi hàn tay các linh kiện dán kích thước 0402/0603 gần mép bo",
      "Tăng cường độ bền cơ học lõi FR-4 và giúp lớp chữ in Silkscreen bám chắc hơn quanh viền bo",
      "Tạo lồng Faraday nối chặt các lớp GND với nhau, chặn bức xạ điện từ thoát ra từ cạnh hở PCB",
      "Thay thế hoàn toàn vai trò của mảng tụ lọc Decoupling 100 nF đặt sát các chân nguồn của MCU"
    ],
    "answer": 2,
    "explain": "Via Stitching với khoảng cách bước < λ/20 tại tần số nhiễu giúp bịt kín khe cộng hưởng giữa các mặt phẳng đồng ở mép bo."
  },
  {
    "id": "q-esd1",
    "track": "track-2",
    "axis": "schematic_ds",
    "bloom": "remember",
    "q": "Trong tiêu chuẩn thử nghiệm miễn nhiễm tĩnh điện IEC 61000-4-2 (Mức 4 — Công nghiệp) cho cổng kết nối ngoài vỏ thiết bị, cặp mức điện áp phóng tiếp xúc (Contact) và phóng qua không khí (Air) tương ứng là?",
    "options": [
      "±1 kV Contact Discharge và ±2 kV Air Discharge",
      "±8 kV Contact Discharge và ±15 kV Air Discharge",
      "±2 kV Contact Discharge và ±4 kV Air Discharge",
      "±4 kV Contact Discharge và ±8 kV Air Discharge"
    ],
    "answer": 1,
    "explain": "IEC 61000-4-2 Level 4 quy định mức khắc nghiệt nhất là ±8 kV phóng tiếp xúc trực tiếp vào phần kim loại và ±15 kV phóng qua khe không khí — đây là thông số tiêu chuẩn cần soi trong datasheet Diode TVS."
  },
  {
    "id": "q-esd2",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "analyze",
    "q": "Vì sao KHÔNG ĐƯỢC dùng Diode TVS bảo vệ nguồn (như SMF5.0A có điện dung ~400 pF) để bảo vệ cặp dây dữ liệu USB High-Speed hoặc CAN?",
    "options": [
      "Vì SMF5.0A có ngưỡng dẫn ngược tối thiểu 12V nên không kịp kẹp xung nhiễu trên đường 3.3V",
      "Điện dung ký sinh hàng trăm pF sẽ lọc bẹp cạnh xung tốc độ cao (cần TVS có C_IO < 1–3 pF)",
      "Vì vỏ SMA của SMF5.0A có điện trở nhiệt quá cao nên không chịu được dòng tĩnh điện 8 kV",
      "Vì SMF5.0A là diode một chiều sẽ tự động đảo ngược cực tính cặp dữ liệu vi sai D+ và D−"
    ],
    "answer": 1,
    "explain": "Đường dữ liệu tốc độ cao yêu cầu TVS siêu thấp điện dung (Low-Capacitance ESD Array, thường 0.3–2 pF) để không làm méo mắt tín hiệu."
  },
  {
    "id": "q-esd3",
    "track": "track-3",
    "axis": "pcb_2l",
    "bloom": "analyze",
    "q": "Khi thiết kế cổng USB hoặc Ethernet có vỏ kim loại (Shield) nối ra ngoài sản phẩm, vì sao kỹ sư thường bố trí sẵn cụm linh kiện RC song song (vd R = 1 MΩ // C = 1–4.7 nF điện áp cao, hoặc trở 0Ω tùy chọn) giữa Shield và Signal GND?",
    "options": [
      "Để tăng băng thông đường truyền vi sai USB/Ethernet lên gấp đôi nhờ hiệu ứng cộng hưởng RC",
      "Xả tĩnh điện DC (qua R 1 MΩ), thoát nhiễu RF (qua C), tránh Ground Loop và dễ đổi 0Ω khi test",
      "Để thay thế hoàn toàn mảng Diode TVS bảo vệ tĩnh điện trên các cặp dây dữ liệu tốc độ cao",
      "Để cấp điện áp thiên áp 5V DC ra lớp lưới bọc chống nhiễu của cáp giúp tăng cự ly truyền dẫn"
    ],
    "answer": 1,
    "explain": "Tùy cấu trúc vỏ máy và kết quả đo phòng EMC, mạng RC (hoặc pad dự phòng nối 0Ω) giúp cân bằng giữa thoát nhiễu cao tần/tĩnh điện và ngăn dòng lặp đất 50/60 Hz chạy qua vỏ cáp."
  },
  {
    "id": "q-esd4",
    "track": "track-2",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Mạch dùng nguồn 12V dòng tải 3A. Nếu dùng Diode Schottky chống ngược cực (V_f = 0.5V) so với P-MOSFET (R_DS(on) = 30 mΩ), công suất tỏa nhiệt tổn hao của hai phương án lần lượt là bao nhiêu?",
    "options": [
      "Diode: 0.27 W (mát) vs P-MOSFET: 1.50 W (rất nóng)",
      "Diode: 1.50 W (rất nóng) vs P-MOSFET: 0.27 W (mát)",
      "Diode: 3.00 W (quá tải) vs P-MOSFET: 3.00 W (quá tải)",
      "Diode: 0.50 W (ấm nhẹ) vs P-MOSFET: 0.90 W (nóng hơn)"
    ],
    "answer": 1,
    "explain": "P_diode = V_f × I = 0.5 × 3 = 1.50 W. P_mos = I² × R_DS(on) = 9 × 0.03 = 0.27 W — P-MOSFET vượt trội rõ rệt ở dòng tải lớn."
  },
  {
    "id": "q-esd5",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Khi dùng P-MOSFET chống cắm ngược cực cho nguồn 24V DC, tại sao bắt buộc phải mắc thêm một Diode Zener (vd 12V) và điện trở kéo ở chân Gate–Source?",
    "options": [
      "Đa số MOSFET có V_GS(max) = ±20V; cấp thẳng 24V sẽ đánh thủng lớp oxit cổng Gate",
      "Diode Zener 12V giúp tăng gấp đôi dòng tải tối đa I_D của P-MOSFET khi đóng cắt nguồn",
      "Mạch Zener tạo xung kích PWM cố định giúp giảm một nửa điện trở dẫn R_DS(on) của kênh P",
      "Diode Zener chuyển đổi điện áp đầu vào 24V xuống 12V để cấp trực tiếp cho toàn bộ bo mạch"
    ],
    "answer": 0,
    "explain": "Zener 12V kẹp áp |V_GS| an toàn ở mức 12V (đủ mở bão hòa MOSFET nhưng thấp hơn nhiều ngưỡng phá hủy 20V)."
  },
  {
    "id": "q-esd6",
    "track": "track-2",
    "axis": "basics",
    "bloom": "understand",
    "q": "Sự khác nhau cơ bản giữa Diode TVS một chiều (Unidirectional) và hai chiều (Bidirectional) là gì?",
    "options": [
      "Loại một chiều dùng riêng cho lưới AC 220V; loại hai chiều chỉ dùng cho mạch nguồn DC 3.3V",
      "Loại một chiều xả xung ESD nhanh hơn gấp 10 lần; loại hai chiều chỉ chống quá áp nhiệt chậm",
      "Loại một chiều dùng cho nguồn/tín hiệu đơn cực (0..+VCC); loại hai chiều cho tín hiệu âm–dương",
      "Loại một chiều có điện dung ký sinh lớn hơn 400 pF; loại hai chiều luôn có điện dung dưới 1 pF"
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
      "Cổng nguồn → TVS (song song xuống GND) → PTC (nối tiếp) → Mạch tải",
      "Cổng nguồn → PTC và TVS mắc song song cùng nối thẳng xuống GND → Mạch tải",
      "Cổng nguồn → PTC (nối tiếp) → TVS (song song xuống GND) → Mạch tải",
      "Cổng nguồn → PTC (nối tiếp) → Mạch tải → TVS mắc nối tiếp về đường GND"
    ],
    "answer": 2,
    "explain": "Khi người dùng cắm nhầm nguồn quá áp lâu dài (vd 12V vào cổng 5V), TVS dẫn xả dòng lớn làm PTC nóng lên và tự ngắt mạch, cứu cả TVS lẫn mạch tải."
  },
  {
    "id": "q-bat1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "remember",
    "q": "Quy trình sạc tiêu chuẩn an toàn cho 1 cell pin Li-Ion/LiPo 1S (3.7V danh định) diễn ra theo thứ tự các giai đoạn nào?",
    "options": [
      "Constant Voltage (CV giữ 4.20V) trước → chuyển sang Constant Current (CC) khi pin gần đầy",
      "Cấp thẳng nguồn 5.0V cố định qua điện trở hạn dòng 10 Ω rồi ngắt khi áp chạm 4.50V",
      "Pre-charge (< 3.0V) → Constant Current (CC) → Constant Voltage (4.20V) → Cắt khi I ≤ 0.1C",
      "Sạc xung dòng lớn 2C liên tục tới 4.35V sau đó duy trì dòng nhỏ giọt vô thời hạn ở 4.20V"
    ],
    "answer": 2,
    "explain": "Pin Li-Ion cực kỳ nhạy với điện áp đỉnh: vượt 4.25V gây phân hủy điện phân, phồng pin và nguy cơ cháy nổ Thermal Runaway."
  },
  {
    "id": "q-bat2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Vì sao pin Li-Ion 1S không được phép xả kiệt sâu dưới 2.5V và khi lưu kho lâu dài nên giữ mức điện áp khoảng 3.7V–3.85V?",
    "options": [
      "Xả dưới 2.5V làm đảo ngược cực tính hai đầu cell pin; lưu ở 3.8V giúp nội trở pin giảm về 0 Ω",
      "Xả < 2.5V hòa tan đồng cực âm dễ gây chập nội khi sạc; lưu ~3.8V giảm tối đa lão hóa hóa học",
      "Xả dưới 2.5V làm mất vĩnh viễn mạch bảo vệ NTC; nên luôn sạc đầy 4.2V khi lưu kho nhiều tháng",
      "Xả dưới 2.5V làm giảm điện áp danh định xuống 1.5V; lưu ở 3.8V để rút ngắn thời gian sạc lần sau"
    ],
    "answer": 1,
    "explain": "Xả sâu phá hủy cấu trúc điện cực đồng và tạo nguy cơ chập nội khi sạc lại; ngược lại lưu trữ đầy 100% (4.2V) ở nhiệt độ ấm làm suy giảm dung lượng vĩnh viễn rất nhanh."
  },
  {
    "id": "q-bat3",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một thiết bị dùng pin Li-Ion 1S 2000 mAh (3.7V), mạch tiêu thụ trung bình 80 mA ở 3.3V qua Buck-Boost hiệu suất η = 85%. Thời gian chạy ước tính khoảng bao nhiêu giờ?",
    "options": [
      "Khoảng 21–24 giờ",
      "Khoảng 85–95 giờ",
      "Khoảng 10–12 giờ",
      "Khoảng 40–45 giờ"
    ],
    "answer": 0,
    "explain": "Năng lượng pin ≈ 3.7V × 2Ah = 7.4 Wh. Công suất tải 3.3V × 0.08A = 0.264 W; công suất hút từ pin ≈ 0.264 / 0.85 ≈ 0.31 W → t ≈ 7.4 / 0.31 ≈ 23.8 giờ."
  },
  {
    "id": "q-bat4",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "calculate",
    "q": "Với IC sạc TP4056 (công thức I_chg (A) ≈ 1200 / R_prog (Ω)), nếu pin LiPo chỉ có dung lượng 400 mAh và bạn muốn sạc an toàn ở dòng 0.5C (200 mA), nên chọn R_prog gần nhất bằng bao nhiêu?",
    "options": [
      "1.2 kΩ (tương ứng dòng 1000 mA)",
      "2.4 kΩ (tương ứng dòng 500 mA)",
      "12.0 kΩ (tương ứng dòng 100 mA)",
      "6.0 kΩ (chọn E24 6.2 kΩ → ~194 mA)"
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
      "Để bù sụt áp trên dây cáp USB dài khi dòng sạc tăng lên mức tối đa 1.0 A",
      "Để tính toán chính xác dung lượng pin còn lại theo phần trăm hiển thị lên màn hình",
      "Để tự động tăng dòng sạc lên mức 2C–3C nhằm làm ấm cell pin nhanh khi trời lạnh",
      "Ngắt sạc tự động khi pin < 0°C (tránh mạ Lithium chập nội) hoặc > 45°C (tránh cháy nổ)"
    ],
    "answer": 3,
    "explain": "Theo chuẩn an toàn JEITA, sạc pin Li-Ion ở nhiệt độ < 0°C gây hiện tượng Lithium Plating tạo sợi tinh thể đâm thủng màng ngăn."
  },
  {
    "id": "q-bat6",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Trong mạch bảo vệ pin Li-Ion 1S kinh điển (DW01A + cặp N-MOSFET đấu lưng FS8205A), tại sao cần tới 2 MOSFET mắc nối tiếp ngược chiều nhau thay vì 1 MOSFET?",
    "options": [
      "Để ghép nối tiếp tăng gấp đôi điện áp đầu ra của pack pin từ 3.7V lên mức 7.4V cho mạch tải",
      "Để chia đôi dòng tải xả liên tục qua hai linh kiện giúp giảm nhiệt độ vỏ IC xuống còn một nửa",
      "Vì mỗi MOSFET có Body Diode dẫn 1 chiều; đấu ngược lưng giúp ngắt độc lập chiều Sạc và chiều Xả",
      "Vì IC DW01A xuất hai tín hiệu điều khiển ngược pha nhau nên bắt buộc dùng hai MOSFET nối tiếp"
    ],
    "answer": 2,
    "explain": "Khi ngắt xả (pin < 2.5V), MOSFET xả tắt nhưng dòng sạc vẫn chảy qua Body Diode của nó để cứu pin sống lại khi cắm sạc."
  },
  {
    "id": "q-bat7",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "IC sạc tuyến tính TP4056 lấy nguồn USB 5.0V để sạc dòng 1.0A cho cell pin đang cạn ở 3.2V. Công suất tỏa nhiệt tức thời trên thân IC TP4056 là bao nhiêu?",
    "options": [
      "0.32 W (mát mẻ, không cần vùng đồng tản nhiệt)",
      "3.20 W (chỉ phụ thuộc điện áp cell pin và dòng sạc)",
      "5.00 W (bằng toàn bộ công suất nguồn USB 5V × 1A)",
      "1.80 W (rất nóng — cần mảng Thermal Via xuống GND)"
    ],
    "answer": 3,
    "explain": "P_loss = (V_in − V_bat) × I_chg = (5.0 − 3.2) × 1.0 = 1.80 W. Nếu thiếu tản nhiệt, IC sẽ tự giảm dòng sạc (Thermal Regulation) hoặc quá nhiệt."
  },
  {
    "id": "q-bat8",
    "track": "track-4",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Trong mạch Power-Path rời đơn giản (P-MOSFET + Diode Schottky + trở kéo 10kΩ từ Gate xuống GND), khi bạn cắm nguồn USB 5V vào thì trạng thái của P-MOSFET nối với pin 4.2V sẽ là gì?",
    "options": [
      "P-MOSFET mở bão hòa hoàn toàn để nối thẳng nguồn USB 5V vào sạc trực tiếp cho cell pin 4.2V",
      "Điện áp ngược từ USB làm đánh thủng Body Diode của P-MOSFET nếu không có điện trở hạn dòng",
      "Diode Schottky tự khóa ngược để ngắt nguồn USB, buộc toàn bộ hệ thống luôn chạy bằng nguồn pin",
      "Gate lên 5V > Source (~4.7V) nên P-MOSFET khóa kín, tách pin khỏi tải để tải chạy bằng USB"
    ],
    "answer": 3,
    "explain": "Khi rút USB, điện trở 10kΩ kéo Gate xuống 0V → V_GS = −4.2V < 0 → P-MOSFET lập tức mở thông nuôi hệ thống từ pin với sụt áp gần bằng 0."
  },
  {
    "id": "q-adc1",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Khi đo tín hiệu cảm biến chính xác bằng ADC 12-bit trên MCU, vì sao không nên lấy trực tiếp đường nguồn +3V3 kỹ thuật số (đang cấp chung cho Wi-Fi/LED) làm điện áp tham chiếu V_REF mà cần lọc riêng VDDA hoặc dùng IC tạo áp chuẩn (như REF3033)?",
    "options": [
      "Mọi nhiễu và sụt áp trên V_REF truyền thẳng thành sai số tỉ lệ vào kết quả ADC, làm tụt ENOB",
      "Chân V_REF của hầu hết MCU 3.3V chỉ chịu được điện áp tham chiếu tối đa 1.0V nên sẽ cháy ADC",
      "Đường nguồn +3V3 kỹ thuật số không đủ dòng tĩnh để cấp cho khối chuyển đổi mẫu của bộ ADC",
      "IC tạo áp chuẩn ngoài tự động nâng độ phân giải phần cứng của bộ ADC 12-bit lên thành 24-bit"
    ],
    "answer": 0,
    "explain": "Mã số ADC tỉ lệ trực tiếp với V_in / V_REF. Nếu V_REF nhiễu ±30 mV do xung tải số, sai số ngay lập tức tương đương ~37 LSB ở ADC 12-bit, làm vô nghĩa độ phân giải lý thuyết của bộ chuyển đổi."
  },
  {
    "id": "q-adc2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một ADC 12-bit dùng điện áp tham chiếu V_REF = 3.300 V. Độ phân giải 1 LSB (bước nhảy điện áp nhỏ nhất đo được) xấp xỉ bằng bao nhiêu?",
    "options": [
      "3.30 mV (3300 mV / 1000)",
      "0.081 mV (3300 mV / 40960)",
      "1.611 mV (3300 mV / 2048)",
      "0.806 mV (3300 mV / 4096)"
    ],
    "answer": 3,
    "explain": "12-bit có 2¹² = 4096 mức lượng tử → 1 LSB = 3.300 / 4096 ≈ 0.0008057 V ≈ 0.806 mV."
  },
  {
    "id": "q-adc3",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Cần khuếch đại tín hiệu cảm biến tần số tối đa f_sig = 20 kHz với độ lợi A_v = 50 lần bằng 1 tầng Op-Amp. Tích độ lợi–băng thông (GBW) tối thiểu của Op-Amp nên chọn là bao nhiêu để không bị suy hao biên độ?",
    "options": [
      "≥ 1.0 MHz (chọn bằng đúng tích A_v × f_sig = 50 × 20 kHz)",
      "≥ 10 MHz (theo quy tắc GBW ≥ 10 × A_v × f_sig = 10 × 50 × 20 kHz)",
      "≥ 200 kHz (chọn gấp 10 lần tần số tín hiệu f_sig = 20 kHz)",
      "≥ 100 kHz (chọn gấp 2 lần độ lợi điện áp A_v ở dải âm thanh)"
    ],
    "answer": 1,
    "explain": "Tại tần số f = GBW / A_v, độ lợi đã bị tụt −3 dB (mất 30% biên độ)! Do đó luôn chọn biên dự phòng GBW tối thiểu gấp 10 lần tích A_v × f_sig."
  },
  {
    "id": "q-adc4",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Trong mạch đo dòng nhánh cao (High-Side Current Sensing trên đường +24V) hoặc đọc cầu cân Wheatstone, thông số CMRR (Common-Mode Rejection Ratio) cao của Op-Amp / INA mang lại lợi ích gì?",
    "options": [
      "Tăng khả năng cấp dòng đầu ra của Op-Amp lên nhiều Ampe mà không cần tầng đệm Transistor",
      "Giảm tần số lấy mẫu cần thiết của ADC xuống thấp hơn ngưỡng Nyquist mà không bị gập phổ",
      "Triệt tiêu áp nền đồng pha lớn (+24V) ở hai đầu vào, chỉ khuếch đại hiệu áp nhỏ trên Shunt",
      "Cho phép Op-Amp đo được tín hiệu âm nhỏ hơn −5V ngay cả khi chỉ cấp nguồn đơn +3.3V/GND"
    ],
    "answer": 2,
    "explain": "CMRR (tính bằng dB, vd 80–120 dB) đo khả năng bỏ qua điện áp chung của hai ngõ vào. CMRR càng cao, sai số do biến thiên điện áp nguồn nền lên kết quả đo tín hiệu vi sai càng nhỏ."
  },
  {
    "id": "q-adc5",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Bộ lọc thông thấp RC (Anti-Aliasing Filter) đặt ngay trước chân ADC lấy mẫu ở tần số f_s = 10 kHz cần chọn tần số cắt f_c như thế nào theo định lý Nyquist?",
    "options": [
      "Chọn f_c lớn gấp 10 lần f_s (100 kHz) để giữ nguyên vẹn mọi hài bậc cao của tín hiệu cảm biến",
      "Chọn f_c thấp hơn hẳn f_s / 2 (vd 1–2 kHz) để chặn nhiễu tần cao gập phổ thành sai số giả",
      "Chọn f_c bằng đúng 2 × f_s (20 kHz) để cân bằng giữa độ trễ pha và độ dốc suy hao của bộ lọc",
      "Không cần đặt lọc RC ngoài vì bộ chuyển đổi ADC bên trong MCU tự động loại bỏ nhiễu > f_s/2"
    ],
    "answer": 1,
    "explain": "Mọi thành phần nhiễu có tần số > f_s/2 đi vào ADC sẽ bị gập ngược (Aliasing) vào dải tần thấp và không thể lọc bỏ bằng phần mềm sau đó."
  },
  {
    "id": "q-adc6",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "calculate",
    "q": "Một Op-Amp cần xuất sóng sin biên độ đỉnh V_peak = 2.0V ở tần số f = 100 kHz mà không bị méo dạng thành sóng tam giác. Tốc độ tăng áp tối thiểu (Slew Rate) của Op-Amp phải lớn hơn bao nhiêu?",
    "options": [
      "≥ 0.20 V/µs (tính theo tích f × V_peak)",
      "≥ 0.63 V/µs (tính theo tích π × f × V_peak)",
      "≥ 12.6 V/µs (tính theo 20π × f × V_peak)",
      "≥ 1.26 V/µs (tính theo 2π × f × V_peak)"
    ],
    "answer": 3,
    "explain": "Đạo hàm cực đại của sóng sin V_peak·sin(2πft) là 2π·f·V_peak = 2π × 10⁵ × 2 ≈ 1.257×10⁶ V/s ≈ 1.26 V/µs. Nếu Slew Rate nhỏ hơn mức này (vd LM358 chỉ ~0.3 V/µs), sóng ra sẽ bị méo thành tam giác."
  },
  {
    "id": "q-adc7",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Thông số Input Offset Voltage (V_OS) của Op-Amp đặc biệt quan trọng trong ứng dụng nào sau đây?",
    "options": [
      "Mạch kích đóng cắt LED báo nguồn hoặc còi Buzzer từ chân GPIO tốc độ thấp",
      "Mạch khuếch đại tín hiệu âm thanh xoay chiều AC đã có tụ ghép nối tầng chặn DC",
      "Khuếch đại DC độ lợi lớn cho tín hiệu mức mV (trở Shunt đo dòng, cầu Wheatstone)",
      "Mạch lọc chống dội tiếp điểm cho nút nhấn cơ học nối vào chân ngắt ngoài MCU"
    ],
    "answer": 2,
    "explain": "Nếu V_OS = 5 mV và độ lợi Gain = 100, chỉ riêng sai số Offset đã tạo ra 0.5V lệch ở ngõ ra! Đo dòng/cân điện tử cần Op-Amp Zero-Drift (V_OS < 50 µV)."
  },
  {
    "id": "q-adc8",
    "track": "track-3",
    "axis": "pcb_2l",
    "bloom": "understand",
    "q": "Trong mạch đo tín hiệu siêu nhỏ có trở kháng nguồn cực cao (cảm biến pH, Photodiode, trở hồi tiếp hàng chục MΩ), kỹ thuật \"Guard Ring\" trên PCB hoạt động như thế nào?",
    "options": [
      "Vẽ vòng đồng bao quanh nút đo và lái cùng điện thế nút đo (qua Buffer) để triệt dòng rò FR-4",
      "Nối trực tiếp chân cảm biến xuống mặt phẳng GND bằng vòng đồng bản rộng để xả nhiễu bề mặt",
      "Bọc một vòng đồng nối thẳng lên nguồn +12V quanh IC Op-Amp để cân bằng điện trường ký sinh",
      "Phủ kín lớp sơn xanh Solder Mask dày gấp đôi lên toàn bộ vùng chân cảm biến để tăng điện trở"
    ],
    "answer": 0,
    "explain": "Khi Guard Ring có cùng điện thế với nút nhạy cảm (ΔV ≈ 0), theo định luật Ohm dòng rò chạy qua bề mặt nhựa FR-4 quanh chân linh kiện bị triệt tiêu gần như bằng 0."
  },
  {
    "id": "q-comm1",
    "track": "track-2",
    "axis": "analog_power",
    "bloom": "understand",
    "q": "Khi MOSFET ngắt đột ngột dòng điện chạy qua cuộn dây Relay 12V mà QUÊN gắn Diode Flyback song song cuộn dây, hiện tượng vật lý nào sẽ phá hủy MOSFET?",
    "options": [
      "Nguồn 12V bị kéo sụt xuống 0V vĩnh viễn do dòng ngắn mạch chạy ngược từ lõi sắt của cuộn hút",
      "Cuộn dây Relay tự xả năng lượng thành dòng nhiệt làm chảy lớp đồng nối giữa chân Source và GND",
      "Dòng điện qua cuộn cảm lập tức dừng êm ở 0A nên chỉ làm giảm tuổi thọ tiếp điểm cơ khí Relay",
      "Cuộn dây sinh xung áp ngược cực cao V = −L·(dI/dt) vọt hàng trăm Volt đánh thủng Drain–Source"
    ],
    "answer": 3,
    "explain": "Diode Flyback mắc ngược chiều nguồn (Cathode về +12V, Anode về Drain) tạo vòng xả êm dòng cảm ứng, kẹp áp đỉnh an toàn ở mức ~12.7V."
  },
  {
    "id": "q-comm2",
    "track": "track-3",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Một MOSFET đóng cắt tải động cơ bằng PWM có R_DS(on) rất nhỏ (10 mΩ) nên tổn hao dẫn thấp, nhưng khi tăng tần số PWM từ 2 kHz lên 100 kHz mà vẫn dùng trở Gate lớn (1 kΩ) thì MOSFET nóng rực. Nguyên nhân chính là gì?",
    "options": [
      "Điện trở dẫn R_DS(on) của kênh bán dẫn MOSFET tự tăng gấp 50 lần khi tần số vượt quá 50 kHz",
      "Cuộn dây động cơ DC chuyển hoàn toàn sang tính điện dung ở 100 kHz làm dòng tải tăng đột biến",
      "Diode Flyback mắc song song động cơ mất khả năng dẫn ở tần số trên 20 kHz gây quá áp ngược",
      "Tổn hao chuyển mạch (∝ V·I·(t_r+t_f)·f_sw) tăng vọt vì trở Gate lớn kéo dài thời gian đóng/ngắt"
    ],
    "answer": 3,
    "explain": "Trong khoảng thời gian chuyển trạng thái t_r/t_f, cả điện áp V_DS lẫn dòng I_D đều lớn nên công suất tức thời rất cao. Khi f_sw cao mà lái Gate yếu, tổn hao chuyển mạch nhanh chóng vượt xa tổn hao dẫn I²·R_DS(on)."
  },
  {
    "id": "q-comm3",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Khi triển khai mạng truyền thông công nghiệp RS-485 hoặc CAN Bus tốc độ cao trên chiều dài lớn, vì sao chuẩn kỹ thuật yêu cầu đấu dây kiểu chuỗi nối tiếp (Daisy-Chain) và tránh đấu hình sao (Star) hoặc nhánh rẽ (Stub) dài?",
    "options": [
      "Vì đấu hình sao làm tăng gấp đôi sụt áp nguồn DC cấp cho các bộ thu phát ở những nút xa nhất",
      "Vì giao thức Modbus RTU trên tầng phần mềm không định địa chỉ được các nút nối theo nhánh rẽ",
      "Vì chip thu phát RS-485 tiêu chuẩn chỉ kéo nổi tối đa 2 nút nếu không mắc theo chuỗi nối tiếp",
      "Vì mỗi nhánh rẽ dài hoặc tâm sao tạo gián đoạn trở kháng gây phản xạ sóng làm méo dạng bit"
    ],
    "answer": 3,
    "explain": "Đường truyền Daisy-Chain giữ trở kháng đặc tính 120 Ω đồng nhất suốt tuyến và chỉ kết thúc ở 2 đầu mút; các nhánh rẽ (Stub) dài không có điện trở đầu cuối sẽ phản xạ ngược sóng làm nhiễu toàn bus."
  },
  {
    "id": "q-comm4",
    "track": "track-3",
    "axis": "schematic_ds",
    "bloom": "understand",
    "q": "Cặp điện trở Fail-Safe Bias (kéo dây A lên VCC và dây B xuống GND) trên bus RS-485 có tác dụng gì?",
    "options": [
      "Giữ hiệu áp (V_A − V_B) > +200 mV khi bus rảnh (Idle) để bộ thu không trôi vào vùng nhiễu rác",
      "Cấp nguồn điện áp 5V phụ chạy chung trên hai dây tín hiệu A/B cho các cảm biến ở cuối đường dây",
      "Tự động phát hiện và đảo lại cực tính dây A và B trong trường hợp kỹ thuật viên đấu nhầm đầu cáp",
      "Khớp trở kháng đặc tính 120 Ω của cáp xoắn đôi để tăng tốc độ truyền tối đa lên mức 100 Mbps"
    ],
    "answer": 0,
    "explain": "Khi không có node nào bật chân DE phát tín hiệu, đường bus bị thả nổi về 0V; trở Fail-safe giữ chắc trạng thái Logic 1 (Mark/Idle)."
  },
  {
    "id": "q-comm5",
    "track": "track-3",
    "axis": "bringup_debug",
    "bloom": "analyze",
    "q": "Khi điều khiển tải xoay chiều 220V AC (quạt AC, van từ AC) đóng cắt qua tiếp điểm Relay cơ, vì sao không dùng Diode Flyback thông thường mà dùng mạch RC Snubber hoặc Varistor (MOV) song song tiếp điểm?",
    "options": [
      "Vì dòng AC đổi chiều liên tục nên Diode thường sẽ chập mạch; RC Snubber/MOV dập hồ quang 2 chiều",
      "Vì Diode công suất chịu áp 400V có kích thước quá lớn và đắt hơn mạch RC Snubber gấp nhiều lần",
      "Vì tải xoay chiều 220V AC như quạt hay van từ không có độ tự cảm nên không phát sinh xung áp ngược",
      "Vì mạch RC Snubber và MOV giúp tăng áp kích cuộn hút Relay cơ lên 380V để đóng tiếp điểm nhanh hơn"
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
      "Dùng chip RS-485 cách ly (ADM2483 / ISO3082) kèm nguồn DC-DC cách ly và TVS bảo vệ cổng A/B",
      "Nối trực tiếp thêm một dây nguồn +3.3V và dây vỏ chống nhiễu cứng giữa hai tủ điện để cân bằng áp",
      "Bỏ hẳn dây tham chiếu đất và tăng tiết diện hai dây tín hiệu A/B lên 10 mm² để giảm trở kháng",
      "Chuyển sang dùng bus I2C tốc độ thấp 10 kHz kéo dài 200 mét với điện trở Pull-up 1 kΩ mỗi đầu"
    ],
    "answer": 0,
    "explain": "Chênh lệch điện thế đất giữa 2 khu vực có thể lên tới hàng chục Volt, vượt xa ngưỡng chịu đựng −7V..+12V của chip RS-485 thường."
  },
  {
    "id": "q-comm7",
    "track": "track-2",
    "axis": "analog_power",
    "bloom": "analyze",
    "q": "Khi dùng P-MOSFET làm công tắc nhánh dương (High-Side Switch) đóng cắt tải 12V từ chân GPIO 3.3V của MCU, vì sao không thể nối trực tiếp chân GPIO 3.3V vào chân Gate của P-MOSFET?",
    "options": [
      "Vì P-MOSFET chỉ hoạt động ổn định ở dải nguồn ≤ 5V và không chịu được điện áp khóa 12V DC",
      "Khi GPIO ở mức HIGH (3.3V), V_GS = 3.3 − 12 = −8.7V nên P-MOSFET luôn mở và 12V có thể rò hỏng MCU",
      "Vì cực Gate của P-MOSFET tiêu thụ dòng tĩnh liên tục trên 50 mA vượt ngưỡng chịu đựng của chân GPIO",
      "Vì P-MOSFET đặt ở nhánh dương luôn bắt buộc phải có tụ bơm điện tích Bootstrap như N-MOSFET mới mở"
    ],
    "answer": 1,
    "explain": "Để tắt P-MOSFET ở nhánh +12V, chân Gate phải được kéo lên sát +12V (V_GS = 0V). Cần thêm 1 transistor NPN/N-MOSFET nhỏ làm tầng dịch mức kéo Gate xuống GND khi bật và trở Pull-up lên +12V khi tắt."
  },
  {
    "id": "q-dfm1",
    "track": "track-4",
    "axis": "pcb_2l",
    "bloom": "analyze",
    "q": "Khi ghép vỉ sản xuất (Panelization) dùng rãnh cắt V-Cut, vì sao các tụ gốm dán MLCC (0603/0805/1206) cần đặt cách rãnh V-Cut tối thiểu 2–3 mm và xoay trục thân song song với rãnh bẻ?",
    "options": [
      "Để đầu hút chân không của máy gắp SMT có đủ không gian thao tác không va chạm vào rãnh phay mép",
      "Để tránh lực uốn cơ học lúc bẻ tách vỉ làm nứt ngầm lõi gốm MLCC gây chập nguồn về sau (Flex Crack)",
      "Để có đủ diện tích in rõ ký hiệu Silkscreen giá trị tụ và cực tính dọc theo mép cắt của bo mạch",
      "Để hạn chế thay đổi hằng số điện môi FR-4 gần mép cắt gây sai lệch dung lượng của tụ gốm dán"
    ],
    "answer": 1,
    "explain": "Gốm MLCC rất giòn dưới lực uốn; khi bẻ vỉ V-Cut, tụ đặt sát mép hoặc vuông góc với đường bẻ dễ bị nứt vi mô (Flex Crack) và gây đoản mạch sau vài tuần hoạt động."
  },
  {
    "id": "q-dfm2",
    "track": "track-4",
    "axis": "pcb_2l",
    "bloom": "understand",
    "q": "Vì sao KHÔNG NÊN đặt lỗ Via khoan hở thông thường ngay trực tiếp trên Pad hàn linh kiện SMD (Via-in-Pad) nếu không đặt gia công POFV (Plated Over Filled Via)?",
    "options": [
      "Lỗ Via đặt trên Pad làm tăng kích thước chân linh kiện khiến máy gắp SMD không nhận diện được tâm",
      "Thiếc hàn nóng chảy trong lò Reflow bị hút tụt xuống lỗ Via (Solder Wicking) gây thiếu thiếc/hở chân",
      "Các xưởng gia công PCB tiêu chuẩn không thể khoan lỗ Via đường kính nhỏ hơn 1.0 mm xuyên qua Pad",
      "Khoan lỗ xuyên qua Pad SMD sẽ làm bong toàn bộ lớp phủ sơn xanh Solder Mask quanh linh kiện đó"
    ],
    "answer": 1,
    "explain": "Hãy kéo một đoạn dây ngắn (Dog-bone fanout ≥ 0.25 mm) ra khỏi Pad rồi mới đặt Via có phủ sơn xanh (Tented Via), trừ khi chi trả quy trình POFV cho BGA mịn."
  },
  {
    "id": "q-dfm3",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "understand",
    "q": "Trong thiết kế Footprint cho IC chân mịn LQFP/QFN bước chân 0.5 mm, vai trò của dải sơn phủ xanh \"Solder Mask Dam\" (Solder Mask Bridge) nằm giữa hai pad liền kề là gì?",
    "options": [
      "Tăng khả năng dẫn nhiệt ngang từ các chân IC chân mịn ra vùng đồng phủ GND xung quanh thân chip",
      "Tạo độ tương phản màu sắc rõ nét giúp camera kiểm tra quang học AOI xác định đúng vị trí chân số 1",
      "Giảm điện trở tiếp xúc và tăng độ bám dính cơ học của mối hàn thiếc tại mỗi chân linh kiện QFN",
      "Ngăn thiếc nóng chảy tràn dính cầu thiếc (Solder Bridge) giữa hai chân IC sát nhau trong lò Reflow"
    ],
    "answer": 3,
    "explain": "Solder Mask Dam (thường rộng tối thiểu 0.08–0.10 mm tùy xưởng) tạo rào chắn chống dính thiếc giữa các pad mịn; nếu mở Solder Mask Expansion quá lớn làm mất Dam sẽ rất dễ bị cầu thiếc."
  },
  {
    "id": "q-dfm4",
    "track": "track-4",
    "axis": "pcb_2l",
    "bloom": "understand",
    "q": "Trong thiết kế bảng mạch cho xưởng gia công PCB trần, lỗi 'Acid Trap' (bẫy axit) xuất hiện ở vị trí hình học nào?",
    "options": [
      "Tại các góc rẽ tù 135° (bẻ 45°) khi đường mạch đổi hướng đi vòng quanh chân linh kiện dán",
      "Tại các lỗ khoan cơ khí không mạ đồng (NPTH) dùng để bắt ốc cố định bo mạch vào vỏ hộp",
      "Tại các vùng trống đồng Keep-Out sát mép bo nơi lưỡi dao phay CNC tách rời từng bo mạch",
      "Tại điểm hai đường đồng gặp nhau tạo góc nhọn (< 90°), dễ giữ hóa chất ăn mòn làm đứt mạch mảnh"
    ],
    "answer": 3,
    "explain": "Luôn đi dây bằng góc tù 135° (bẻ 45°) hoặc ngã ba chữ T 90° — không bao giờ tạo ngách nhọn < 90°."
  },
  {
    "id": "q-dfm5",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "analyze",
    "q": "Khi đặt sản xuất bo mạch có IC vỏ BGA hoặc QFN bước chân 0.4 mm, vì sao kỹ sư thường chọn lớp hoàn thiện bề mặt ENIG (Mạ vàng hóa học) thay vì HASL (Tráng thiếc nóng)?",
    "options": [
      "Vì quy trình mạ vàng ENIG có chi phí gia công rẻ hơn HASL khoảng 50% ở các lô mạch mẫu 5–10 bo",
      "Vì lớp vàng mỏng trên bề mặt ENIG giúp tăng khả năng dẫn dòng liên tục cao hơn lớp đồng dày 2 oz",
      "Vì bề mặt ENIG tự dính chân linh kiện BGA/QFN trong lò Reflow mà không cần quét kem thiếc Stencil",
      "Vì ENIG tạo bề mặt pad phẳng tuyệt đối (coplanar), giúp chân IC mịn tiếp xúc đều và ít cầu thiếc"
    ],
    "answer": 3,
    "explain": "HASL tạo lớp thiếc gồ ghề không đều trên pad, dễ khiến IC BGA/QFN chân mịn bị nghiêng hoặc dính cầu thiếc; ENIG phẳng tuyệt đối và chống oxy hóa tốt hơn khi lưu kho."
  },
  {
    "id": "q-dfm6",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "understand",
    "q": "Khi thiết kế mạch có điện lưới 220V AC cách ly sang mạch điều khiển 3.3V qua Optocoupler, việc phay thêm một khe rãnh không khí (Air Slot rộng 1.5–2 mm) dưới bụng Optocoupler có tác dụng gì?",
    "options": [
      "Giúp tăng tốc độ truyền tín hiệu quang qua Optocoupler lên gấp đôi nhờ giảm điện dung ghép giữa 2 bên",
      "Tăng khoảng cách bề mặt (Creepage) và cắt đứt đường bụi ẩm rò điện trên FR-4 giữa vùng HV và LV",
      "Tạo lỗ thông gió tản nhiệt đối lưu tự nhiên cho thân Optocoupler khi đóng cắt tải công suất lớn",
      "Cho phép đi các đường tín hiệu áp thấp luồn trực tiếp từ mặt Top xuống mặt Bottom ngay dưới bụng IC"
    ],
    "answer": 1,
    "explain": "Khe phay không khí (Milled Slot) buộc dòng rò bề mặt phải đi vòng quanh khe, nâng cao độ an toàn cách ly theo chuẩn IEC 62368-1."
  },
  {
    "id": "q-dfm7",
    "track": "track-4",
    "axis": "si_pi_4l",
    "bloom": "understand",
    "q": "Khi đặt sản xuất hàng loạt (PCBA), sự khác nhau khi chọn ghép vỉ Panel kiểu V-Cut so với Mouse-Bites (Tab Routing) là gì?",
    "options": [
      "V-Cut phay đường thẳng (nhanh, rẻ cho bo chữ nhật); Mouse-Bites phay CNC + lỗ bẻ cho bo cong/nhô mép",
      "V-Cut chỉ dùng cho bo mạch bo góc tròn nhiều đường cong; Mouse-Bites chỉ dùng cho bo hình chữ nhật",
      "V-Cut yêu cầu viền kẹp băng tải 5 mm hai bên; Mouse-Bites chạy trực tiếp máy SMT không cần viền kẹp",
      "V-Cut dành riêng cho bo 4 lớp trở lên; Mouse-Bites chỉ dùng cho bo 1–2 lớp mỏng dưới 1.0 mm"
    ],
    "answer": 0,
    "explain": "Lưu ý: Với V-Cut phải giữ khoảng cách linh kiện gốm MLCC cách rãnh bẻ ≥ 2–3 mm để lực bẻ mạch không làm nứt vỡ tụ gốm (Flex Cracking)!"
  }
];
