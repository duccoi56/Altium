// 60 Tiered Competency Assessment Questions (4 Tracks x 6 Skill Axes x Bloom Remember/Calculate/Analyze)

export const QUIZ_AXES = [
  { id: 'all', label: 'Tất cả chuyên đề' },
  { id: 'basics', label: 'Điện tử nền tảng' },
  { id: 'schematic_ds', label: 'Đọc mạch & Datasheet' },
  { id: 'pcb_2l', label: 'Altium & PCB 2 lớp' },
  { id: 'analog_power', label: 'Analog & Nguồn Buck' },
  { id: 'bringup_debug', label: 'Bring-up & Debug' },
  { id: 'si_pi_4l', label: 'SI/PI, 4 lớp & DFM' }
];

export const QUIZ_QUESTIONS = [
  // ==================== AXIS 1: BASICS (10 Questions) ====================
  {
    id: 'q-b1', track: 'track-1', axis: 'basics', bloom: 'remember',
    q: 'Trước khi dùng Đồng hồ vạn năng (DMM) đo thông mạch hoặc điện trở (Ω) giữa VCC và GND trên bo mạch mới hàn, yêu cầu bắt buộc là gì?',
    options: ['Ngắt hoàn toàn nguồn điện và xả tụ lớn trên mạch', 'Cấp nguồn 5V để đo chính xác hơn', 'Cắm que đỏ vào lỗ 10A', 'Bật nguồn lên mức dòng tối đa'],
    answer: 0,
    explain: 'Thang đo Ω / thông mạch tự bơm dòng thử từ pin đồng hồ; đo khi mạch đang có điện sẽ sai lệch hoặc làm hỏng DMM.'
  },
  {
    id: 'q-b2', track: 'track-1', axis: 'basics', bloom: 'calculate',
    q: 'Mạch báo nguồn dùng nguồn +5V, LED đỏ có áp rơi thuận V_f = 2.0V, muốn dòng qua LED khoảng 10 mA. Giá trị điện trở hạn dòng chuẩn E24 phù hợp nhất là?',
    options: ['30 Ω', '300 Ω (hoặc 330 Ω)', '3.3 kΩ', '10 kΩ'],
    answer: 1,
    explain: 'R = (V_CC − V_f) / I = (5.0 − 2.0) / 0.01A = 300 Ω (chọn 300Ω hoặc 330Ω chuẩn E24 đều rất an toàn).'
  },
  {
    id: 'q-b3', track: 'track-1', axis: 'basics', bloom: 'calculate',
    q: 'Cầu phân áp đo áp pin 12V vào ADC 3.3V dùng R1 = 30 kΩ (trên) và R2 = 10 kΩ (dưới). Điện áp V_out và trở kháng Thevenin R_th tại nút ADC lần lượt là?',
    options: ['V_out = 3.0V, R_th = 7.5 kΩ', 'V_out = 4.0V, R_th = 40 kΩ', 'V_out = 3.0V, R_th = 40 kΩ', 'V_out = 9.0V, R_th = 7.5 kΩ'],
    answer: 0,
    explain: 'V_out = 12 × 10/(30+10) = 3.0V (≤ 3.3V an toàn). R_th = (30×10)/(30+10) = 7.5 kΩ (≤ 10kΩ chuẩn cho STM32 ADC).'
  },
  {
    id: 'q-b4', track: 'track-1', axis: 'basics', bloom: 'analyze',
    q: 'Một điện trở dán 0603 (định mức 1/10W = 100 mW) phải gánh dòng 50 mA và điện áp rơi trên nó là 4V. Điều gì sẽ xảy ra?',
    options: ['Hoạt động mát mẻ bình thường', 'Công suất đốt P = 200 mW gấp đôi định mức 0603 → điện trở quá nhiệt và cháy đen!', 'Điện trở tự giảm xuống 0Ω', 'Dòng điện tự ngắt về 0'],
    answer: 1,
    explain: 'P = V × I = 4V × 0.05A = 0.2W = 200 mW, vượt gấp đôi định mức 100 mW của 0603. Phải nâng lên gói 1206 (250 mW) hoặc 2512 (1W).'
  },
  {
    id: 'q-b5', track: 'track-1', axis: 'basics', bloom: 'remember',
    q: 'Sự khác biệt cơ bản giữa BJT (NPN) và MOSFET kênh N khi dùng làm công tắc đóng cắt là gì?',
    options: ['BJT điều khiển bằng dòng cực Base (cần R_B); MOSFET điều khiển bằng điện áp V_GS (gần như không tốn dòng tĩnh)', 'MOSFET chỉ dùng cho dòng AC', 'BJT không bao giờ có áp rơi V_CE', 'Hai linh kiện hoàn toàn giống nhau'],
    answer: 0,
    explain: 'BJT cần dòng kích I_B liên tục; MOSFET điều khiển bằng điện trường tại chân Gate nên dòng tĩnh gần như bằng 0 và R_DS(on) rất thấp.'
  },
  {
    id: 'q-b6', track: 'track-1', axis: 'basics', bloom: 'analyze',
    q: 'Vì sao khi nối 2 bo mạch riêng nguồn (vd Arduino nối với driver động cơ 12V) lại BẮT BUỘC phải nối chung dây GND (Common Ground)?',
    options: ['Để làm tăng điện áp lên 17V', 'Để hai bo mạch có chung điểm mốc tham chiếu 0V và khép kín vòng dòng cho tín hiệu điều khiển', 'Để tiết kiệm dây dẫn', 'Chỉ cần nối nếu dùng điện AC'],
    answer: 1,
    explain: 'Điện áp luôn là hiệu điện thế tương đối. Không có GND chung thì bo nhận không xác định được mức 0V/3.3V từ bo phát.'
  },
  {
    id: 'q-b7', track: 'track-1', axis: 'basics', bloom: 'calculate',
    q: 'Mạch trễ Reset RC gồm R = 10 kΩ và C = 100 nF có hằng số thời gian τ = R × C và tần số cắt lọc thông thấp f_c xấp xỉ bằng bao nhiêu?',
    options: ['τ = 10 ms, f_c ≈ 16 Hz', 'τ = 1.0 ms, f_c ≈ 159 Hz', 'τ = 0.1 ms, f_c ≈ 1.59 kHz', 'τ = 100 ms, f_c ≈ 1.6 Hz'],
    answer: 1,
    explain: 'τ = 10×10³ × 100×10⁻⁹ = 10⁻³ s = 1.0 ms. Tần số cắt f_c = 1 / (2π × 10⁻³) ≈ 159.15 Hz.'
  },
  {
    id: 'q-b8', track: 'track-1', axis: 'basics', bloom: 'remember',
    q: 'Chân Input của vi điều khiển ở trạng thái "Floating" (thả nổi không nối nguồn hay đất) sẽ gây ra hiện tượng gì?',
    options: ['Luôn đọc chắc chắn mức 0', 'Thu nhiễu điện từ như ăng-ten khiến MCU đọc nhảy loạn lúc 0 lúc 1', 'Làm cháy nguồn 3.3V', 'Tự động chuyển sang chế độ I2C'],
    answer: 1,
    explain: 'Ngõ vào CMOS có trở kháng cực cao nên dễ bị nhiễu tĩnh điện kéo nhảy mức logic. Luôn dùng điện trở Pull-up hoặc Pull-down.'
  },
  {
    id: 'q-b9', track: 'track-1', axis: 'basics', bloom: 'analyze',
    q: 'Tại sao tụ gốm 10µF/6.3V loại điện môi Y5V không nên dùng để lọc đường nguồn 5V?',
    options: ['Vì điện áp 5V làm nổ tụ ngay lập tức', 'Vì hiệu ứng DC Bias và điện môi Y5V làm dung lượng thực tế suy giảm tới 70–80%', 'Vì tụ gốm không lọc được nhiễu cao tần', 'Vì tụ Y5V có cực tính âm dương'],
    answer: 1,
    explain: 'Tụ gốm Class II/III giảm điện dung mạnh khi áp DC sát V_rated. Luôn chọn X5R/X7R có V_rated ≥ 2× V_mạch (≥ 16V cho nguồn 5V).'
  },
  {
    id: 'q-b10', track: 'track-1', axis: 'basics', bloom: 'remember',
    q: 'Khi đo dòng điện tiêu thụ của một mạch LED bằng DMM, ta phải mắc 2 que đo của đồng hồ theo cách nào?',
    options: ['Mắc song song với nguồn pin', 'Cắt hở một nhánh dây và mắc NỐI TIẾP đồng hồ vào vòng mạch', 'Chạm 1 que vào GND và 1 que để trống', 'Chuyển sang thang đo điện trở Ω'],
    answer: 1,
    explain: 'Ampe kế có nội trở rất nhỏ nên bắt buộc mắc nối tiếp để toàn bộ dòng điện chạy qua nó; mắc song song vào nguồn sẽ gây ngắn mạch!'
  },

  // ==================== AXIS 2: SCHEMATIC & DATASHEET (10 Questions) ====================
  {
    id: 'q-sd1', track: 'track-1', axis: 'schematic_ds', bloom: 'remember',
    q: 'Khi vẽ Schematic trên Altium, thao tác nhanh nhất để làm nổi bật toàn bộ các chân thuộc cùng 1 Net xuyên suốt các trang là gì?',
    options: ['Nhấn Alt + Click lên dây Net đó', 'Nhấn Ctrl + M', 'Nhấn Shift + S', 'Nhấn Space'],
    answer: 0,
    explain: 'Alt + Click highlight toàn bộ Net đó trên mọi trang Schematic giúp truy vết nguồn/tín hiệu cực nhanh.'
  },
  {
    id: 'q-sd2', track: 'track-2', axis: 'schematic_ds', bloom: 'analyze',
    q: 'Trên sơ đồ nguyên lý Altium, tại sao hai đầu của cầu chì F1 (hoặc điện trở R1) KHÔNG ĐƯỢC gán chung cùng một Net Label?',
    options: ['Vì Altium sẽ biên dịch nối tắt (short) 2 đầu linh kiện với nhau trên PCB, vô hiệu hóa hoàn toàn cầu chì/điện trở!', 'Vì Altium không cho gõ chữ giống nhau', 'Chỉ để sơ đồ đẹp hơn', 'Vì cầu chì không cần nối Net'],
    answer: 0,
    explain: 'Mọi dây mang cùng tên Net Label sẽ được nối điện thành 1 nút duy nhất, bỏ qua hoàn toàn linh kiện nối tiếp nằm giữa chúng.'
  },
  {
    id: 'q-sd3', track: 'track-2', axis: 'schematic_ds', bloom: 'remember',
    q: 'Vì sao bus I2C (SDA và SCL) bắt buộc phải có điện trở kéo lên (Pull-up 2.2kΩ–4.7kΩ) nối lên +3V3 trên Schematic?',
    options: ['Để tăng điện áp lên 5V', 'Vì ngõ ra I2C kiểu Open-Drain chỉ tự kéo dây xuống 0V (GND), không tự đẩy lên mức HIGH (+3V3)', 'Để chống cắm ngược nguồn', 'Để giới hạn tốc độ xuống 1 Hz'],
    answer: 1,
    explain: 'Khi không có thiết bị nào kéo xuống GND, điện trở Pull-up nạp đường dây lên mức +3V3.'
  },
  {
    id: 'q-sd4', track: 'track-1', axis: 'schematic_ds', bloom: 'analyze',
    q: 'Khi chọn N-MOSFET kích trực tiếp từ chân GPIO 3.3V của STM32, thông số NÀO trong Datasheet chứng minh chắc chắn MOSFET sẽ mở bão hòa tốt?',
    options: ['V_GS(th) = 2.0V là đủ chắc chắn', 'Bảng thông số R_DS(on) được hãng cam kết giá trị thấp (vài chục mΩ) tại chính điều kiện V_GS = 2.5V hoặc 3.3V', 'Điện áp V_DS = 100V', 'Tên hãng sản xuất'],
    answer: 1,
    explain: 'V_GS(th) chỉ là ngưỡng hé mở 250 µA! Phải xem R_DS(on) tại V_GS ≤ 3.3V (Logic-Level MOSFET như AO3400A).'
  },
  {
    id: 'q-sd5', track: 'track-2', axis: 'schematic_ds', bloom: 'analyze',
    q: 'Một bo mạch dùng cổng USB-C cấp nguồn 5V nhưng khi cắm bằng cáp C-to-C vào củ sạc PD/MacBook lại đo được 0V. Thiếu sót kinh điển trên Schematic là gì?',
    options: ['Quên gắn 2 điện trở 5.1kΩ ĐỘC LẬP từ chân CC1 và CC2 xuống GND', 'Thiếu thạch anh 8 MHz', 'Chưa gắn LED báo nguồn', 'Dùng cầu chì 500mA'],
    answer: 0,
    explain: 'Cổng nguồn USB-C yêu cầu phát hiện điện trở Rd = 5.1kΩ riêng trên CC1/CC2 mới kích hoạt cấp 5V lên VBUS.'
  },
  {
    id: 'q-sd6', track: 'track-1', axis: 'schematic_ds', bloom: 'remember',
    q: 'Trong Datasheet của IC, bảng "Absolute Maximum Ratings" có ý nghĩa gì?',
    options: ['Điều kiện hoạt động khuyến nghị lâu dài', 'Giới hạn chịu đựng phá hủy tối đa — vượt quá là chip có thể hỏng vĩnh viễn, KHÔNG dùng để thiết kế chạy thường', 'Thông số đóng gói thùng hàng', 'Sơ đồ mạch ứng dụng mẫu'],
    answer: 1,
    explain: 'Luôn thiết kế nằm trong vùng "Recommended Operating Conditions", cách xa "Absolute Maximum Ratings".'
  },
  {
    id: 'q-sd7', track: 'track-2', axis: 'schematic_ds', bloom: 'remember',
    q: 'Trên Schematic Altium, hai dây dẫn cắt vuông góc nhau NHƯNG KHÔNG có chấm tròn (Junction) ở giao điểm có nghĩa là gì?',
    options: ['Hai dây được nối tắt vào nhau', 'Hai dây độc lập chỉ đi bắt chéo (Crossover), KHÔNG nối điện', 'Lỗi biên dịch ERC nghiêm trọng', 'Cả hai dây đều là GND'],
    answer: 1,
    explain: 'Chuẩn đọc sơ đồ hiện đại: chỉ khi có chấm tròn Junction mới kết nối điện.'
  },
  {
    id: 'q-sd8', track: 'track-2', axis: 'schematic_ds', bloom: 'analyze',
    q: 'Khi nối giao tiếp UART giữa STM32 và IC chuyển đổi USB-UART (CH340G), cách nối dây đúng trên Schematic là?',
    options: ['MCU_TX → CH340_TX và MCU_RX → CH340_RX', 'Đấu chéo: MCU_TX → CH340_RX, MCU_RX → CH340_TX và nối chung GND', 'Chỉ cần nối 1 dây TX là đủ', 'Bắt buộc nối thêm điện trở Pull-up 4.7kΩ'],
    answer: 1,
    explain: 'Chân phát (Transmit) của bên này phải đi vào chân nhận (Receive) của bên kia.'
  },
  {
    id: 'q-sd9', track: 'track-2', axis: 'schematic_ds', bloom: 'remember',
    q: 'Ký hiệu "DNP" (hoặc "NM") gắn bên cạnh một điện trở trên sơ đồ nguyên lý có ý nghĩa gì?',
    options: ['Do Not Populate — vẫn có pad trên PCB nhưng KHÔNG hàn linh kiện khi sản xuất (dùng dự phòng debug/cấu hình)', 'Linh kiện công suất siêu cao', 'Linh kiện bắt buộc hàn tay', 'Bị lỗi thư viện Footprint'],
    answer: 0,
    explain: 'DNP giúp giữ phương án dự phòng phần cứng (vd trở 0Ω chọn nguồn hoặc lọc bổ sung) mà không tốn chi phí hàn ở bản chuẩn.'
  },
  {
    id: 'q-sd10', track: 'track-1', axis: 'schematic_ds', bloom: 'analyze',
    q: 'Vì sao không nên dùng IC ổn áp AMS1117-3.3 (Dropout tối đa 1.3V) để tạo nguồn 3.3V từ một viên pin Li-ion 1S (điện áp 4.2V → 3.5V)?',
    options: ['Vì AMS1117 chỉ chạy điện AC', 'Vì khi pin tụt dưới 3.3 + 1.3 = 4.6V, AMS1117 không đủ Dropout để ổn áp 3.3V nữa — cần chọn LDO Low-Dropout như AP2112K (Dropout ~0.25V)', 'Vì pin Li-ion không có cực GND', 'Vì dòng pin quá yếu'],
    answer: 1,
    explain: 'V_in tối thiểu của LDO = V_out + V_dropout. AMS1117 cần V_in ≥ 4.6V nên không dùng được cho pin Li-ion 3.7V.'
  },

  // ==================== AXIS 3: ALTIUM & PCB 2-LAYER (10 Questions) ====================
  {
    id: 'q-p1', track: 'track-2', axis: 'pcb_2l', bloom: 'remember',
    q: 'Trong Altium PCB Editor, phím tắt nào giúp bật Single Layer Mode (ẩn/làm mờ các lớp khác để soi rõ lớp đang đi dây)?',
    options: ['Shift + R', 'Shift + S', 'Ctrl + W', 'V + B'],
    answer: 1,
    explain: 'Shift + S xoay vòng các mức ẩn/mờ lớp không hoạt động, cực kỳ hữu ích khi đi dây 2–4 lớp.'
  },
  {
    id: 'q-p2', track: 'track-2', axis: 'pcb_2l', bloom: 'remember',
    q: 'Khi đang đi dây bằng Interactive Routing (Ctrl+W) trên Top Layer, nhấn phím nào để tự động thả Via và chuyển sang lớp còn lại?',
    options: ['Phím Q', 'Phím * (dấu sao)', 'Phím Space', 'Phím L'],
    answer: 1,
    explain: 'Phím * (hoặc Ctrl+Shift+Cuộn chuột) tự động chèn Via và chuyển sang lớp đồng tiếp theo.'
  },
  {
    id: 'q-p3', track: 'track-2', axis: 'pcb_2l', bloom: 'remember',
    q: 'Sau khi chỉnh sửa vị trí dây đi xuyên qua vùng phủ đồng GND (Polygon Pour), bạn phải chạy tổ hợp phím nào để đổ lại đồng theo Clearance mới?',
    options: ['T + G + A (Repour All Polygons)', 'T + A + A', 'D + U', 'Ctrl + PgDn'],
    answer: 0,
    explain: 'T + G + A cập nhật lại toàn bộ các vùng Polygon Pour để tránh chạm dây mới sửa.'
  },
  {
    id: 'q-p4', track: 'track-2', axis: 'pcb_2l', bloom: 'remember',
    q: 'Sự khác biệt cốt lõi giữa lớp Keep-Out Layer và lớp Top Overlay (Silkscreen) trong Altium là gì?',
    options: ['Keep-Out giới hạn vùng cấm đồng/viền cắt; Top Overlay là lớp mực in chữ ký hiệu linh kiện mặt trên', 'Keep-Out là lớp đồng Top; Top Overlay là lớp đồng Bottom', 'Hai lớp giống hệt nhau', 'Top Overlay là lỗ khoan Via'],
    answer: 0,
    explain: 'Keep-Out ngăn đồng tràn ra mép cắt bo; Top Overlay in ký hiệu R1, U1, dấu chấm Pin 1.'
  },
  {
    id: 'q-p5', track: 'track-2', axis: 'pcb_2l', bloom: 'calculate',
    q: 'Độ rộng đường mạch 10 mil tương đương bao nhiêu milimét (mm)?',
    options: ['0.10 mm', '0.254 mm', '1.00 mm', '2.54 mm'],
    answer: 1,
    explain: '1 mil = 1/1000 inch = 0.0254 mm → 10 mil = 0.254 mm.'
  },
  {
    id: 'q-p6', track: 'track-2', axis: 'pcb_2l', bloom: 'analyze',
    q: 'Tại sao khi thiết kế mạch 2 lớp, kỹ sư thường ưu tiên giữ lớp Bottom làm mặt phẳng GND liên tục nhất có thể thay vì chia 50% dây Top / 50% dây Bottom?',
    options: ['Để bo mạch nhẹ hơn', 'Để tạo đường hồi tiếp dòng GND trở kháng thấp và ít bị xé lẻ cho toàn bộ tín hiệu đi trên lớp Top', 'Vì xưởng không làm được dây ở lớp Bottom', 'Vì Altium không hỗ trợ Via'],
    answer: 1,
    explain: 'Mặt phẳng GND liền mạch ở mặt Bottom giúp giảm nhiễu vòng lặp và đơn giản hóa việc nối đất cho mọi linh kiện.'
  },
  {
    id: 'q-p7', track: 'track-2', axis: 'pcb_2l', bloom: 'remember',
    q: 'Lỗi "Un-Routed Net Constraint" trong báo cáo DRC (T + D + R) báo hiệu điều gì?',
    options: ['Hai đường đồng bị chập nhau', 'Vẫn còn ít nhất một kết nối dây (Ratsnest/Airwire) chưa được nối hoàn chỉnh bằng đồng', 'Dây đồng quá rộng', 'Thiếu file 3D STEP'],
    answer: 1,
    explain: 'Un-Routed Net nghĩa là mạch đang bị hở kết nối giữa các chân thuộc cùng Net.'
  },
  {
    id: 'q-p8', track: 'track-2', axis: 'pcb_2l', bloom: 'analyze',
    q: 'Khi tạo Footprint cho IC vỏ QFN có Exposed Thermal Pad ở giữa bụng, lỗi thiết kế Paste Mask nào dễ làm IC nổi lệch và hở chân viền khi qua lò Reflow?',
    options: ['Đổ 100% một ô Paste Mask đặc kín trên toàn bộ Thermal Pad (lượng thiếc quá nhiều sẽ đẩy nổi IC!)', 'Chia cửa sổ Paste Mask thành lưới ô nhỏ chiếm 50–70% diện tích', 'Đặt dấu chấm Pin 1 ngoài thân IC', 'Dùng đơn vị mm theo Datasheet'],
    answer: 0,
    explain: 'Phải chia lưới cửa sổ Paste Mask (window pane) khoảng 50–70% diện tích pad bụng QFN để thiếc không đẩy nổi thân IC.'
  },
  {
    id: 'q-p9', track: 'track-2', axis: 'pcb_2l', bloom: 'remember',
    q: 'Trong Altium PCB, phím tắt V + B và phím tắt L khác nhau ở điểm nào?',
    options: ['V + B lật toàn bộ góc nhìn bo mạch; phím L lật riêng linh kiện đang cầm từ lớp Top sang Bottom', 'Cả hai đều xoay linh kiện 90°', 'Phím L dùng để xuất Gerber', 'V + B dùng để xóa dây'],
    answer: 0,
    explain: 'V + B (Flip Board) lật góc nhìn cả bo mạch như cầm trên tay; L đổi lớp đặt linh kiện (Top ↔ Bottom).'
  },
  {
    id: 'q-p10', track: 'track-2', axis: 'pcb_2l', bloom: 'calculate',
    q: 'Theo IPC-2221, khi giữ nguyên dòng điện I và độ tăng nhiệt ΔT, đường mạch đi ở lớp trong (Internal) so với lớp ngoài (External) cần rộng hơn khoảng bao nhiêu lần?',
    options: ['Hẹp hơn một nửa', 'Bằng nhau', 'Rộng hơn khoảng 2 lần (do hệ số k = 0.024 so với 0.048 vì bị FR-4 bọc kín tản nhiệt kém)', 'Rộng hơn 10 lần'],
    answer: 2,
    explain: 'Lớp đồng bên trong nằm trong nhựa FR-4 không tiếp xúc trực tiếp không khí nên cần tiết diện lớn hơn đáng kể.'
  },

  // ==================== AXIS 4: ANALOG & BUCK POWER (10 Questions) ====================
  {
    id: 'q-ap1', track: 'track-3', axis: 'analog_power', bloom: 'calculate',
    q: 'Một LDO hạ áp 12V xuống 3.3V cấp dòng 0.25A, có θ_JA = 80 °C/W ở T_A = 25°C. Nhiệt độ tiếp giáp T_J xấp xỉ bao nhiêu?',
    options: ['45°C', '89°C', '199°C (QUÁ NHIỆT NGHIÊM TRỌNG!)', '25°C'],
    answer: 2,
    explain: 'P = (12 − 3.3) × 0.25 = 2.175 W → ΔT = 2.175 × 80 = 174°C → T_J = 25 + 174 = 199°C (cháy chip!). Bắt buộc đổi sang Buck.'
  },
  {
    id: 'q-ap2', track: 'track-3', axis: 'analog_power', bloom: 'calculate',
    q: 'Mạch khuếch đại Op-Amp không đảo dùng R1 = 2 kΩ và R2 = 18 kΩ. Hệ số khuếch đại điện áp (Gain) của mạch bằng bao nhiêu?',
    options: ['9 lần', '10 lần', '−9 lần', '20 lần'],
    answer: 1,
    explain: 'Mạch không đảo: G = 1 + (R2 / R1) = 1 + (18 / 2) = 10 lần.'
  },
  {
    id: 'q-ap3', track: 'track-3', axis: 'analog_power', bloom: 'analyze',
    q: 'Khi chọn Op-Amp chạy nguồn đơn +3.3V/GND để khuếch đại tín hiệu cảm biến vào ADC 0–3.3V, vì sao nên chọn MCP6002 thay vì LM358?',
    options: ['MCP6002 là Op-Amp Rail-to-Rail (RRIO) cho ngõ ra chạy gần sát 0V–3.3V, còn LM358 bị hụt mất ~1.5V ở đỉnh dương', 'LM358 không chạy được nguồn DC', 'MCP6002 không cần điện trở hồi tiếp', 'LM358 chỉ có 1 chân'],
    answer: 0,
    explain: 'LM358 ở nguồn 3.3V chỉ ra tối đa ~1.8V; MCP6002 đạt sát 3.25V tận dụng trọn vẹn dải 12-bit ADC.'
  },
  {
    id: 'q-ap4', track: 'track-3', axis: 'analog_power', bloom: 'calculate',
    q: 'Mạch nguồn Buck lý tưởng hạ từ V_in = 12V xuống V_out = 3.3V ở chế độ dẫn liên tục (CCM) có tỉ số đóng cắt Duty Cycle (D) xấp xỉ bao nhiêu?',
    options: ['12%', '27.5%', '50%', '72.5%'],
    answer: 1,
    explain: 'Với mạch Buck CCM: D ≈ V_out / V_in = 3.3 / 12 = 0.275 = 27.5%.'
  },
  {
    id: 'q-ap5', track: 'track-3', axis: 'analog_power', bloom: 'analyze',
    q: 'Điều gì xảy ra nếu bạn chọn cuộn cảm nguồn Buck có dòng bão hòa I_sat nhỏ hơn dòng đỉnh I_peak của tải?',
    options: ['Hiệu suất tăng lên 99%', 'Lõi từ bị bão hòa làm độ tự cảm L tụt mạnh về gần 0 → dòng xung vọt lên rất lớn gây quá dòng hoặc nổ IC Buck!', 'Điện áp ngõ ra tăng gấp đôi', 'Mạch chạy êm hơn'],
    answer: 1,
    explain: 'Luôn chọn cuộn cảm có I_sat ≥ 1.3 × I_peak (với I_peak = I_out + ΔI_L / 2).'
  },
  {
    id: 'q-ap6', track: 'track-3', axis: 'analog_power', bloom: 'analyze',
    q: 'Trong layout mạch nguồn xung Buck, thành phần nào thuộc "Hot Loop" (vòng dòng chuyển mạch nóng) bắt buộc phải đặt sát nhau nhất?',
    options: ['Tụ đầu vào C_in ↔ IC Buck (chân VIN & GND)', 'LED báo nguồn và nút nhấn Reset', 'Cổng UART và màn hình LCD', 'Trở hồi tiếp FB và chân MCU'],
    answer: 0,
    explain: 'Dòng điện trong vòng C_in ↔ khóa trên/dưới IC Buck có dạng xung vuông dI/dt cực cao → diện tích vòng này quyết định mức phát xạ EMI và gai vọt áp.'
  },
  {
    id: 'q-ap7', track: 'track-3', axis: 'analog_power', bloom: 'analyze',
    q: 'Khi layout mạch đo dòng dùng điện trở Shunt 50 mΩ (dòng 3A), tại sao cần đi 2 dây cảm biến từ đúng 2 đầu pad điện trở (Kelvin Sense) vào Op-Amp?',
    options: ['Để loại bỏ sai số điện áp rơi trên đoạn dây đồng tải dòng lớn bên ngoài chân trở Shunt', 'Để làm dây đồng dày hơn', 'Để giảm giá trị trở Shunt xuống 5 mΩ', 'Vì Altium không cho nối trực tiếp'],
    answer: 0,
    explain: 'Chỉ 10 mΩ điện trở dây đồng nối tiếp cũng gây sai số tới 20% so với trở Shunt 50 mΩ! Kelvin Sense đo thuần áp rơi trên đúng thân điện trở.'
  },
  {
    id: 'q-ap8', track: 'track-3', axis: 'analog_power', bloom: 'remember',
    q: 'Vai trò của phản hồi dương nhẹ (Hysteresis) trong mạch so sánh ngưỡng điện áp Comparator là gì?',
    options: ['Tăng hệ số khuếch đại lên vô cực', 'Tạo hai ngưỡng bật/tắt tách biệt nhau nhẹ để chống rung lắc (chattering) ngõ ra khi tín hiệu vào có nhiễu', 'Giảm điện áp nguồn xuống một nửa', 'Biến mạch thành nguồn xung'],
    answer: 1,
    explain: 'Hysteresis (Schmitt Trigger) giúp tín hiệu chuyển trạng thái dứt khoát một lần duy nhất dù đầu vào có nhiễu nhỏ.'
  },
  {
    id: 'q-ap9', track: 'track-3', axis: 'analog_power', bloom: 'analyze',
    q: 'Khi dùng N-MOSFET đóng cắt quạt 12V từ GPIO MCU, vai trò kép của trở Pull-down 10kΩ ở chân Gate và Diode Flyback song song quạt là gì?',
    options: ['Giữ MOSFET tắt chắc khi MCU đang reset (Hi-Z) và xả xung áp ngược V = L·dI/dt bảo vệ MOSFET khi ngắt quạt', 'Tăng tốc độ quạt gấp đôi', 'Hạ áp 12V xuống 3.3V', 'Chống dội nút nhấn'],
    answer: 0,
    explain: 'Thiếu Pull-down quạt có thể tự quay khi khởi động; thiếu Diode Flyback xung áp ngược sẽ đánh thủng cực Drain MOSFET.'
  },
  {
    id: 'q-ap10', track: 'track-3', axis: 'analog_power', bloom: 'calculate',
    q: 'Đường đồng dẫn dòng lớn nóng thêm ΔT = 40°C (từ 25°C lên 65°C). Điện trở thực tế của đoạn mạch đồng thay đổi ra sao?',
    options: ['Giảm 15%', 'Giữ nguyên không đổi', 'Tăng khoảng 15–18% do hệ số nhiệt điện trở dương của đồng (α ≈ 0.00393 /°C)', 'Giảm về 0Ω'],
    answer: 2,
    explain: 'ρ(T) = ρ₂₀[1 + 0.00393(T − 20)]. Nóng lên 65°C làm điện trở đồng tăng ~17.7% so với 20°C!'
  },

  // ==================== AXIS 5: BRING-UP & DEBUG (10 Questions) ====================
  {
    id: 'q-bd1', track: 'track-3', axis: 'bringup_debug', bloom: 'remember',
    q: 'Sau khi đo thông mạch xác nhận không chập nguồn, thao tác AN TOÀN NHẤT khi cấp điện lần đầu cho bo mạch mới hàn (Board Bring-up) là gì?',
    options: ['Cắm thẳng vào nguồn 12V/10A công suất lớn', 'Dùng nguồn đa năng có đặt giới hạn dòng thấp (Current Limit 50–100 mA) và theo dõi dòng tiêu thụ', 'Chạm tay vào tất cả các chân IC trước', 'Nạp firmware nặng ngay lập tức'],
    answer: 1,
    explain: 'Current Limit bảo vệ bo mạch không bốc khói nếu có lỗi hàn ẩn chưa phát hiện ở thang đo Ω.'
  },
  {
    id: 'q-bd2', track: 'track-3', axis: 'bringup_debug', bloom: 'analyze',
    q: 'Khi soi bus I2C 400kHz bằng Oscilloscope thấy cạnh lên cong chậm hình vây cá mập và MCU báo lỗi NACK. Cách xử lý đúng là gì?',
    options: ['Giảm giá trị điện trở kéo lên Pull-up (vd từ 47kΩ xuống 2.2kΩ–4.7kΩ) để nạp điện dung bus nhanh hơn', 'Tăng điện trở Pull-up lên 1 MΩ', 'Gỡ bỏ hoàn toàn điện trở Pull-up', 'Nối thêm tụ 100nF từ SDA xuống GND'],
    answer: 0,
    explain: 'Hằng số thời gian cạnh lên tỉ lệ thuận với R_pullup × C_bus; giảm R giúp xung dựng đứng sắc nét.'
  },
  {
    id: 'q-bd3', track: 'track-3', axis: 'bringup_debug', bloom: 'remember',
    q: 'Khi đo độ gợn sóng (Ripple) của nguồn xung Buck bằng Oscilloscope, tại sao cần tháo kẹp cá sấu mát dài và dùng lò xo tiếp mát ngắn (Ground Spring)?',
    options: ['Vì kẹp cá sấu không dẫn điện', 'Vì vòng dây mát dài hoạt động như ăng-ten thu từ trường từ cuộn cảm L1, tạo gai nhiễu giả lớn hơn nhiều so với Ripple thật', 'Để tăng điện áp DC lên gấp đôi', 'Vì Oscilloscope không đo được qua kẹp cá sấu'],
    answer: 1,
    explain: 'Dây mát dài 10 cm tạo vòng lặp thu nhiễu chuyển mạch rất mạnh; lò xo ngắn tiếp xúc thẳng ngay 2 đầu tụ C_out cho số đo Ripple chính xác.'
  },
  {
    id: 'q-bd4', track: 'track-3', axis: 'bringup_debug', bloom: 'analyze',
    q: 'Bo mạch STM32 vừa hàn xong, nguồn 3.3V chuẩn nhưng ST-Link báo "No Target Connected". Bạn đo chân nRST thấy điện áp chỉ có 0.1V. Nguyên nhân có khả năng cao nhất là?',
    options: ['Chân nRST bị chập xuống GND hoặc thiếu/đứt điện trở kéo lên R_reset khiến MCU kẹt vĩnh viễn ở trạng thái Reset', 'Mất kết nối Wi-Fi', 'Tụ 100nF nguồn bị thiếu', 'Thạch anh 8 MHz quá nhỏ'],
    answer: 0,
    explain: 'nRST là chân tích cực mức thấp (Active-Low). Nếu nRST bị kẹt ở 0.1V, CPU và khối nạp SWD bị giữ ở trạng thái reset không thể phản hồi.'
  },
  {
    id: 'q-bd5', track: 'track-3', axis: 'bringup_debug', bloom: 'analyze',
    q: 'Bạn đo thấy đường nguồn +3V3 trên bo bị chập xuống GND (R ≈ 0.5Ω). Phương pháp cô lập nhanh nhất để tìm linh kiện bị chập là gì?',
    options: ['Cấp thẳng 12V vào đường 3.3V cho cháy hẳn', 'Tách lần lượt từng khối bằng các trở 0Ω / cuộn cảm nối nhánh (hoặc bơm dòng giới hạn thấp ~0.5A ở 1V rồi dùng cồn isopropyl / camera nhiệt tìm điểm nóng)', 'Vứt cả bo mạch đi đặt lại ngay', 'Đổi sang đo thang AC'],
    answer: 1,
    explain: 'Kỹ thuật cô lập từng nhánh hoặc bơm dòng giới hạn an toàn (≤ 1V) kết hợp camera nhiệt/cồn bay hơi giúp chỉ đích danh tụ/IC chập trong vài phút.'
  },
  {
    id: 'q-bd6', track: 'track-3', axis: 'bringup_debug', bloom: 'remember',
    q: 'Khi debug giao tiếp I2C, SPI hay UART để giải mã từng byte dữ liệu gửi đi và phát hiện sai địa chỉ / sai Baudrate, thiết bị nào tiện lợi và hiệu quả nhất?',
    options: ['Đồng hồ vạn năng kim', 'Logic Analyzer (như Saleae / PulseView) có bộ giải mã giao thức (Protocol Decoder)', 'Mỏ hàn nhiệt', 'Cầu chì PTC'],
    answer: 1,
    explain: 'Logic Analyzer bắt đồng thời 8–16 kênh số trong nhiều giây và tự động dịch ra byte hex/ASCII, ACK/NACK cực trực quan.'
  },
  {
    id: 'q-bd7', track: 'track-3', axis: 'bringup_debug', bloom: 'analyze',
    q: 'Một nút nhấn cơ học nối vào chân ngắt ngoài MCU: mỗi lần bấm 1 cái nhưng bộ đếm nhảy tăng thêm 4–6 đơn vị. Nguyên nhân và cách sửa phần cứng là?',
    options: ['Hiện tượng dội tiếp điểm (Contact Bounce) — gắn mạch lọc RC (vd 10kΩ + 100nF) kết hợp chống dội phần mềm 15–20 ms', 'Nguồn 3.3V bị thiếu dòng', 'MCU chạy quá chậm', 'Cần nối nút nhấn lên nguồn 12V'],
    answer: 0,
    explain: 'Lá đồng cơ học nảy đóng/mở nhiều lần trong vài mili-giây khi ấn xuống.'
  },
  {
    id: 'q-bd8', track: 'track-3', axis: 'bringup_debug', bloom: 'remember',
    q: 'Khi hàn tay IC chân dán nhỏ (SOIC / LQFP bước chân 0.5 mm) mà bị dính cầu thiếc giữa 2 chân, vật tư nào giúp kéo sạch cầu thiếc hiệu quả nhất?',
    options: ['Cạo mạnh bằng dao rọc giấy', 'Bôi thêm nhựa thông Flux tốt + dùng đầu mỏ hàn sạch hoặc dây hút thiếc (Solder Wick)', 'Tăng nhiệt độ mỏ hàn lên 500°C', 'Đổ thêm thật nhiều thiếc vào'],
    answer: 1,
    explain: 'Flux phá vỡ lớp oxi hóa và giảm sức căng bề mặt giúp thiếc tự tách đều gọn gàng về từng chân pad.'
  },
  {
    id: 'q-bd9', track: 'track-3', axis: 'bringup_debug', bloom: 'analyze',
    q: 'Khi đặt chế độ AC Coupling trên Oscilloscope để đo đường nguồn +5V DC, màn hình sẽ hiển thị đại lượng nào?',
    options: ['Hiển thị mức 5.0V phẳng lì', 'Chặn thành phần 5V DC và phóng đại rõ phần nhiễu gợn sóng AC (Ripple & Noise) tính theo mVpp', 'Đo điện trở của đường nguồn', 'Đo nhiệt độ của IC'],
    answer: 1,
    explain: 'AC Coupling chèn tụ nối tiếp ở ngõ vào Scope để lọc bỏ thành phần DC, cho phép zoom xuống thang 10–20 mV/div soi rõ Ripple.'
  },
  {
    id: 'q-bd10', track: 'track-3', axis: 'bringup_debug', bloom: 'analyze',
    q: 'Trên bo mẫu Rev A, kỹ sư thường mắc nối tiếp các điện trở 0Ω ở đường nguồn nhánh (3V3_MCU, 3V3_SENSOR) và bố trí sẵn các điểm Testpoint (TP) để làm gì?',
    options: ['Để dễ dàng cắt cô lập từng khối khi đo dòng riêng lẻ / tìm lỗi chập và móc que đo Oscilloscope nhanh chóng', 'Để tăng trở kháng nguồn', 'Để làm bo mạch đắt tiền hơn', 'Vì Altium yêu cầu bắt buộc'],
    answer: 0,
    explain: 'Trở 0Ω là "cầu dao mini" cực kỳ đắc lực khi Bring-up và đo dòng tiêu thụ chế độ Sleep của từng khối mạch.'
  },

  // ==================== AXIS 6: SI/PI, 4-LAYER & DFM (10 Questions) ====================
  {
    id: 'q-sp1', track: 'track-4', axis: 'si_pi_4l', bloom: 'analyze',
    q: 'Khi đi cặp dây USB D+/D− trên PCB 4 lớp (Top L1, GND L2), tại sao TUYỆT ĐỐI không cắt rãnh chia đôi mặt phẳng L2 GND bên dưới cặp dây này?',
    options: ['Vì phần mềm không cho vẽ', 'Vì dòng hồi tiếp cao tần bị ép đi vòng quanh khe cắt, làm tăng vòng lặp EMI, sai lệch trở kháng 90Ω và méo tín hiệu', 'Vì tốn đồng hơn', 'Vì làm cong bo mạch'],
    answer: 1,
    explain: 'Dòng hồi tiếp cao tần luôn tìm đường ngay sát bên dưới dây tín hiệu trên L2. Khe cắt phá hủy đường hồi tiếp đó!'
  },
  {
    id: 'q-sp2', track: 'track-4', axis: 'si_pi_4l', bloom: 'remember',
    q: 'Trở kháng đặc tính tiêu chuẩn cho dây đơn cực RF/Wi-Fi, cặp vi sai USB 2.0 và cặp vi sai Ethernet/HDMI lần lượt là?',
    options: ['50 Ω • 90 Ω • 100 Ω', '100 Ω • 50 Ω • 90 Ω', '10 Ω • 20 Ω • 30 Ω', '75 Ω • 75 Ω • 75 Ω'],
    answer: 0,
    explain: 'RF/Clock đơn cực: 50Ω; USB vi sai: 90Ω; Ethernet/HDMI/LVDS vi sai: 100Ω; RS-485/CAN: 120Ω.'
  },
  {
    id: 'q-sp3', track: 'track-4', axis: 'si_pi_4l', bloom: 'analyze',
    q: 'So với Stackup JLC04161H-7628 (Prepreg 0.21 mm), ưu điểm lớn nhất của Stackup JLC04161H-3313 (Prepreg mỏng 0.10 mm) khi thiết kế mạch High-Speed là gì?',
    options: ['Dây kiểm soát trở kháng 50Ω/90Ω mảnh gọn hơn nhiều (~0.16 mm dễ vào chân QFN/BGA) và giảm Crosstalk gấp ~4 lần nhờ ghép chặt với L2 GND', 'Bo mạch dày gấp đôi (3.2 mm)', 'Không cần mặt phẳng GND nữa', 'Chịu dòng cao gấp 10 lần'],
    answer: 0,
    explain: 'Khoảng cách H giữa lớp tín hiệu và lớp tham chiếu càng nhỏ thì bề rộng W cho 50Ω càng mảnh và trường điện từ càng tập trung ít lan sang dây bên cạnh.'
  },
  {
    id: 'q-sp4', track: 'track-4', axis: 'si_pi_4l', bloom: 'calculate',
    q: 'Thạch anh 8 MHz có thông số tải Datasheet C_L = 12 pF, điện dung ký sinh bo mạch ước tính C_stray = 4 pF. Giá trị cặp tụ tải C1 = C2 (loại C0G/NP0) nên chọn là?',
    options: ['8 pF', '16 pF (chọn 15 pF hoặc 18 pF chuẩn C0G)', '100 nF', '4 pF'],
    answer: 1,
    explain: 'C1 = C2 = 2 × (C_L − C_stray) = 2 × (12 − 4) = 16 pF (chọn chuẩn 15 pF hoặc 18 pF điện môi C0G/NP0).'
  },
  {
    id: 'q-sp5', track: 'track-4', axis: 'si_pi_4l', bloom: 'analyze',
    q: 'Khi một tín hiệu tốc độ cao chuyển từ lớp L1 xuống lớp L4 qua 1 Via (trên bo 4 lớp có L2=GND, L3=GND), kỹ sư cần bổ sung gì ngay sát Via tín hiệu?',
    options: ['Không cần thêm gì cả', 'Đặt thêm 1–2 lỗ Via nối GND (Return Path Stitching Via) ngay sát cạnh Via tín hiệu để dòng hồi tiếp chuyển tầng từ L2 sang L3 ngắn nhất', 'Cắt một lỗ rỗng quanh Via', 'Mắc thêm điện trở 10kΩ'],
    answer: 1,
    explain: 'Nếu không có Return Via sát cạnh, dòng hồi tiếp buộc phải chạy vòng rất xa qua các tụ nguồn mới sang được mặt phẳng tham chiếu kia.'
  },
  {
    id: 'q-sp6', track: 'track-4', axis: 'si_pi_4l', bloom: 'remember',
    q: 'Trong thiết kế lắp ráp tự động (DFA), mục đích của 3 dấu tròn đồng trần Fiducial Mark đặt trên bo PCB là gì?',
    options: ['Để bắt ốc vít vào vỏ hộp', 'Làm mốc quang học giúp camera máy gắp SMD (Pick & Place) căn chỉnh tọa độ và góc lệch bo mạch chính xác tuyệt đối', 'Để nối dây GND ra ngoài', 'Để làm đẹp góc bo'],
    answer: 1,
    explain: '3 dấu Fiducial không thẳng hàng giúp máy gắp tự động bù lệch vị trí X/Y và góc xoay của bo trước khi đặt IC chân mịn.'
  },
  {
    id: 'q-sp7', track: 'track-4', axis: 'si_pi_4l', bloom: 'analyze',
    q: 'Hiện tượng "Tombstoning" (điện trở/tụ dán 0402 dựng đứng một đầu như bia mộ sau lò Reflow) thường do nguyên nhân layout nào gây ra?',
    options: ['Một đầu pad nối thẳng vào vùng đồng lớn không có Thermal Relief (hút nhiệt nhanh, thiếc chảy chậm hơn đầu kia kéo dựng linh kiện lên)', 'Đặt 2 điện trở song song nhau', 'Dùng lớp phủ xanh màu đen', 'Xuất file Gerber 2:5'],
    answer: 0,
    explain: 'Bật Thermal Relief (và cân bằng bề rộng dây vào 2 đầu linh kiện 0402/0603) giúp thiếc 2 đầu nóng chảy đồng thời.'
  },
  {
    id: 'q-sp8', track: 'track-4', axis: 'si_pi_4l', bloom: 'remember',
    q: 'Quy tắc "3W" trong thiết kế giảm nhiễu xuyên âm (Crosstalk) giữa hai đường tín hiệu tốc độ cao song song nghĩa là gì?',
    options: ['Độ rộng dây tối thiểu 3 mm', 'Khoảng cách từ tâm đến tâm giữa 2 dây ≥ 3 lần bề rộng dây W (tức khe hở giữa 2 mép dây ≥ 2W)', 'Công suất đường dây tối đa 3W', 'Bo mạch phải có 3 lớp'],
    answer: 1,
    explain: 'Quy tắc 3W giúp giảm khoảng ~70% năng lượng trường điện từ cảm ứng xuyên âm giữa hai đường mạch song song.'
  },
  {
    id: 'q-sp9', track: 'track-4', axis: 'si_pi_4l', bloom: 'analyze',
    q: 'Khi soi tín hiệu SPI 20 MHz trên Oscilloscope thấy vọt áp Overshoot 4.5V và dao động tắt dần (Ringing). Giải pháp phối hợp trở kháng đơn giản và hiệu quả nhất ngay ở đầu phát (Source) là gì?',
    options: ['Mắc nối tiếp 1 điện trở dập dao động 22Ω–47Ω ngay sát chân phát (Source Series Termination)', 'Mắc tụ 10µF từ chân SPI xuống GND', 'Tăng nguồn MCU lên 5V', 'Đổi dây dài hơn gấp đôi'],
    answer: 0,
    explain: 'Điện trở nối tiếp 22–47Ω cộng với nội trở ngõ ra MCU (~20Ω) khớp xấp xỉ trở kháng đường dây 50Ω, triệt tiêu sóng phản xạ.'
  },
  {
    id: 'q-sp10', track: 'track-4', axis: 'si_pi_4l', bloom: 'remember',
    q: 'Trong thiết kế mạch có điện áp cao (như AC 220V), hai khái niệm Clearance và Creepage khác nhau thế nào?',
    options: ['Clearance là khoảng cách ngắn nhất qua không khí; Creepage là khoảng cách đo dọc theo bề mặt vật liệu cách điện FR-4', 'Hai khái niệm hoàn toàn giống nhau', 'Creepage chỉ áp dụng cho mạch 3.3V', 'Clearance là độ dày lớp đồng'],
    answer: 0,
    explain: 'Bụi ẩm bám trên bề mặt FR-4 dễ gây phóng điện rò dọc bề mặt hơn trong không khí, nên yêu cầu Creepage thường lớn hơn Clearance (có thể xẻ rãnh Slot cắt FR-4 để tăng Creepage).'
  },

  // ==================== TRACK 0 (ZERO ICEBREAKER) & SYSTEM / LI-ION (12 NEW QUESTIONS) ====================
  {
    id: 'q-t0-1', track: 'track-0', axis: 'basics', bloom: 'remember',
    q: 'Trên thân tụ gốm màu vàng có in mã "104". Giá trị điện dung của tụ này tương đương bao nhiêu?',
    options: ['104 pF', '100 nF (hay 0.1 µF)', '10 µF', '104 nF'],
    answer: 1,
    explain: '104 = 10 × 10⁴ pF = 100.000 pF = 100 nF = 0.1 µF — trị số tụ lọc Decoupling phổ biến nhất mọi thời đại.'
  },
  {
    id: 'q-t0-2', track: 'track-0', axis: 'basics', bloom: 'remember',
    q: 'Điện trở dán SMD màu đen có in mã "472" và "4R7" lần lượt có giá trị bằng bao nhiêu?',
    options: ['4.7 kΩ và 4.7 Ω', '472 Ω và 47 Ω', '47 kΩ và 4.7 kΩ', '4.7 Ω và 470 Ω'],
    answer: 0,
    explain: '472 = 47 × 10² = 4700 Ω = 4.7 kΩ. Ký tự "R" trong 4R7 đóng vai trò dấu phẩy thập phân → 4.7 Ω.'
  },
  {
    id: 'q-t0-3', track: 'track-0', axis: 'basics', bloom: 'calculate',
    q: 'Khi mắc SONG SONG hai điện trở R1 = 1 kΩ và R2 = 1 kΩ, điện trở tương đương của cụm là?',
    options: ['2 kΩ', '1 kΩ', '500 Ω', '250 Ω'],
    answer: 2,
    explain: 'Mắc song song luôn giảm tổng điện trở: R_tđ = (1000 × 1000) / (1000 + 1000) = 500 Ω.'
  },
  {
    id: 'q-t0-4', track: 'track-0', axis: 'basics', bloom: 'remember',
    q: 'Trên bảng cắm thử Breadboard, nếu bạn cắm cả hai chân của một bóng LED vào CÙNG một hàng 5 lỗ ở vùng giữa, điều gì sẽ xảy ra?',
    options: ['LED sáng gấp đôi bình thường', 'Hai chân LED bị thanh đồng bên dưới nối tắt (short) với nhau nên LED không bao giờ sáng', 'Breadboard tự biến thành nguồn 5V', 'LED tự đổi màu'],
    answer: 1,
    explain: '5 lỗ cùng một cột ở vùng giữa Breadboard được nối liền nhau bên dưới. Luôn cắm 2 chân linh kiện vào 2 cột khác nhau (hoặc bắc qua rãnh giữa).'
  },
  {
    id: 'q-t0-5', track: 'track-0', axis: 'basics', bloom: 'calculate',
    q: 'Quy đổi đơn vị: dòng điện 0.025 A bằng bao nhiêu mA, và tụ 0.047 µF bằng bao nhiêu nF?',
    options: ['2.5 mA và 4.7 nF', '25 mA và 47 nF', '250 mA và 470 nF', '25 mA và 4.7 nF'],
    answer: 1,
    explain: 'Nhân 1000 khi đổi xuống 1 bậc: 0.025 A × 1000 = 25 mA; 0.047 µF × 1000 = 47 nF.'
  },
  {
    id: 'q-t0-6', track: 'track-0', axis: 'basics', bloom: 'remember',
    q: 'Trong mạch nút nhấn dùng điện trở Pull-up 10kΩ nối lên +3.3V và nút nhấn nối xuống GND, khi NGƯỜI DÙNG NHẤN GIỮ NÚT thì chân MCU đọc mức logic nào?',
    options: ['Mức 1 (HIGH — 3.3V)', 'Mức 0 (LOW — 0V)', 'Trạng thái thả nổi không xác định', 'Điện áp tăng lên 6.6V'],
    answer: 1,
    explain: 'Nhấn nút nối trực tiếp chân GPIO xuống GND → điện áp tại chân về 0V (LOW).'
  },
  {
    id: 'q-t0-7', track: 'track-0', axis: 'basics', bloom: 'remember',
    q: 'Cách nhận diện cực ÂM (Cathode −) trên một bóng LED 5mm tròn ngoài đời thật là gì?',
    options: ['Chân dài hơn và vành nhựa tròn đều', 'Chân ngắn hơn và mép vành nhựa bên đó bị vát phẳng', 'Cả 2 chân giống nhau không phân biệt cực', 'Đầu có vạch màu vàng'],
    answer: 1,
    explain: 'LED chân dài là Anode (+), chân ngắn & cạnh vành vát phẳng là Cathode (−).'
  },
  {
    id: 'q-t0-8', track: 'track-0', axis: 'basics', bloom: 'analyze',
    q: 'Trong mạch NỐI TIẾP gồm 2 điện trở R1 = 1 kΩ và R2 = 3 kΩ nối vào nguồn 12V, điện áp rơi trên R1 và R2 lần lượt là bao nhiêu?',
    options: ['R1 = 6V, R2 = 6V', 'R1 = 3V, R2 = 9V', 'R1 = 9V, R2 = 3V', 'R1 = 12V, R2 = 12V'],
    answer: 1,
    explain: 'Dòng chung I = 12V / (1k + 3k) = 3 mA → V_R1 = 3 mA × 1kΩ = 3V; V_R2 = 3 mA × 3kΩ = 9V (tổng 3 + 9 = 12V đúng KVL!).'
  },
  {
    id: 'q-li1', track: 'track-3', axis: 'analog_power', bloom: 'analyze',
    q: 'Vì sao khi thiết kế thiết bị dùng pin Li-ion 1S (4.2V–3.0V) sạc qua TP4056, nếu nối trực tiếp tải nặng song song với pin mà không có mạch Power Path sẽ gây nguy hiểm gì?',
    options: ['TP4056 không bao giờ phát hiện dòng ngắt sạc (C/10 termination) vì dòng tải gộp chung vào pin → sạc liên tục ở 4.2V làm phồng/chai pin Li-ion!', 'Pin sẽ sạc đầy trong 1 giây', 'Nguồn USB tăng lên 12V', 'Không có ảnh hưởng gì'],
    answer: 0,
    explain: 'Mạch Power Path (1 P-MOSFET + 1 Diode Schottky + 1 trở Pull-down) tự động ngắt pin khỏi tải khi cắm USB, giúp USB nuôi thẳng bo còn TP4056 chỉ chuyên tâm sạc đúng chuẩn cho pin.'
  },
  {
    id: 'q-li2', track: 'track-3', axis: 'analog_power', bloom: 'calculate',
    q: 'Một thiết bị IoT chạy pin Li-ion 2000 mAh (hiệu dụng 85% = 1700 mAh) tiêu thụ trung bình 1.7 mA (nhờ chế độ Deep Sleep). Thời lượng chạy pin xấp xỉ bao nhiêu ngày?',
    options: ['Khoảng 4 ngày', 'Khoảng 41.6 ngày (1000 giờ)', 'Khoảng 100 giờ', 'Khoảng 1 năm'],
    answer: 1,
    explain: 'Thời gian = 1700 mAh / 1.7 mA = 1000 giờ ≈ 41.6 ngày! Tối ưu dòng Sleep (chọn LDO dòng tĩnh Iq thấp ~1–2 µA) quyết định tuổi thọ pin.'
  },
  {
    id: 'q-sys1', track: 'track-4', axis: 'si_pi_4l', bloom: 'analyze',
    q: 'Khi lập Bảng Quỹ Công suất (Power Budget) cho một bo mạch gồm ESP32 (đỉnh 400 mA @ 3.3V) + Màn hình LCD (100 mA @ 3.3V) + Cảm biến (50 mA @ 3.3V), ta nên chọn IC ổn áp 3.3V có dòng định mức tối thiểu bao nhiêu?',
    options: ['500 mA (vừa sát nút)', 'Tối thiểu 800 mA – 1 A (chừa biên an toàn ≥ 30–50% so với tổng dòng đỉnh 550 mA)', '200 mA là đủ vì ít khi dùng đỉnh', '10 A'],
    answer: 1,
    explain: 'Tổng dòng đỉnh = 550 mA; chọn nguồn có biên an toàn +30–50% (≥ 800 mA–1A) giúp tránh sụt áp Brown-Out Reset khi Wi-Fi phát xung đỉnh.'
  },
  {
    id: 'q-sys2', track: 'track-4', axis: 'si_pi_4l', bloom: 'remember',
    q: 'Khi chọn linh kiện lập bảng BOM cho một sản phẩm chuẩn bị sản xuất thương mại, trạng thái vòng đời nào của hãng bán dẫn là tín hiệu "Báo động đỏ — KHÔNG NÊN DÙNG cho thiết kế mới"?',
    options: ['Active / In Production', 'NRND (Not Recommended for New Designs) hoặc EOL / Obsolete', 'RoHS Compliant', 'Tape & Reel'],
    answer: 1,
    explain: 'Linh kiện mang nhãn NRND/EOL sắp ngừng sản xuất và sẽ nhanh chóng cháy hàng hoặc đội giá gấp nhiều lần khi đặt lô hàng thứ hai.'
  }
];

