// Real-World Hardware Project Paths & 6 Post-Mortem Board Failure Mini-Cases (v14.0)

export const PROJECT_PATHS = [
  {
    id: 'path-power',
    title: 'Mạch Nguồn & Driver 12V/5V',
    badge: 'Nguồn & Công suất',
    duration: '5 chặng cốt lõi',
    goal: 'Thiết kế bo hạ áp 12V→5V/3.3V ổn định nhiệt, lái MOSFET tải nặng không nóng chết IC.',
    stageNums: ['00A', '03', '11', '12', '12C']
  },
  {
    id: 'path-iot',
    title: 'Bo mạch IoT ESP32 / STM32 (2 Lớp)',
    badge: 'MCU & IoT',
    duration: '5 chặng cốt lõi',
    goal: 'Hoàn thiện sơ đồ, tụ lọc Decoupling, thạch anh, đi dây 2 lớp sạch nhiễu và xuất Gerber JLCPCB.',
    stageNums: ['04', '06', '08', '09', '10']
  },
  {
    id: 'path-highspeed',
    title: 'Mạch High-Speed USB & 4 Lớp',
    badge: '4L • SI/PI • DFM',
    duration: '5 chặng cốt lõi',
    goal: 'Làm chủ Stackup 4 lớp, trở kháng vi sai USB 90Ω, mặt phẳng GND liền mạch và kiểm duyệt DFM xưởng.',
    stageNums: ['15', '16', '17', '18', '19']
  }
];

export const POSTMORTEM_CASES = [
  {
    id: 'pm-1',
    code: 'CASE-01',
    track: 'Cấp 0–1 • Nguồn',
    title: 'Cắm ngược nguồn 12V — Nổ tụ Tantalum & cháy LDO AMS1117',
    symptom: 'Vừa cấp nguồn Adapter 12V vào jack DC, nghe tiếng "tách" lớn, tụ C1 (10µF Tantalum) bốc khói và IC AMS1117-3.3 nóng bỏng tay trong 2 giây.',
    measure: 'Đo DMM thang thông mạch sau sự cố: đường +12V và 3V3 đều chập thẳng xuống GND (R ≈ 0.4 Ω).',
    options: [
      'Do đường mạch đồng 12V vẽ quá mảnh (< 10 mil)',
      'Thiếu mạch chống ngược cực (P-MOSFET hoặc Diode Schottky SS34) ở đầu vào + tụ Tantalum phân cực không chịu được áp ngược',
      'Do đặt điện trở Pull-up I2C sai giá trị 10kΩ'
    ],
    answer: 1,
    rootCause: 'Tụ Tantalum cực nhạy với điện áp ngược (chỉ cần > 1V ngược là đánh thủng điện môi và chập cháy). Đồng thời LDO AMS1117 không có diode bảo vệ ngược cực nội. Giải pháp chuẩn xưởng: đặt P-MOSFET chống ngược cực (tổn hao thấp) hoặc Diode Schottky nối tiếp ngay sau Jack nguồn + dùng tụ gốm X7R thay Tantalum.'
  },
  {
    id: 'pm-2',
    code: 'CASE-02',
    track: 'Cấp 2 • Công suất',
    title: 'MOSFET cầu H lái động cơ 24V cháy đoản mạch ngay khi chạy PWM 20kHz',
    symptom: 'Chạy thử tải nhẹ 100 mA bình thường, nhưng tăng Duty PWM lên 60% với động cơ 24V/3A thì cả cặp MOSFET High-side và Low-side nổ vỏ sau 5 giây.',
    measure: 'Soi Oscilloscope chân Gate: sườn lên/xuống có gai rung (ringing) ±8V và thời gian chuyển mạch trùng lắp giữa Q1 & Q2 (Shoot-through).',
    options: [
      'Thiếu điện trở hạn dòng Gate (10–22Ω) để dập ringing + thiếu thời gian chết (Dead-time) & đường hồi dòng Gate quá dài',
      'Do chọn tần số thạch anh MCU là 8 MHz thay vì 16 MHz',
      'Do bo mạch dùng màu phủ xanh lá (Green Soldermask) thay vì màu đen'
    ],
    answer: 0,
    rootCause: 'Độ tự cảm ký sinh trên dây Gate tạo mạch cộng hưởng LC với điện dung C_iss của MOSFET, gây gai áp vượt V_GS(max) và kích mở đồng thời cả 2 MOSFET (Shoot-through). Khắc phục: đặt điện trở Gate 10–22Ω sát chân Gate, thu gọn vòng lặp Gate-Source và cấu hình Dead-time ≥ 500 ns.'
  },
  {
    id: 'pm-3',
    code: 'CASE-03',
    track: 'Cấp 2 • Giao tiếp',
    title: 'Cảm biến BME280 giao tiếp I2C treo cứng trên bo ESP32 mới hàn',
    symptom: 'Code chạy tốt trên module rời cắm Breadboard, nhưng khi gộp thẳng chip cảm biến lên PCB tự thiết kế thì MCU báo "I2C Timeout / NACK" liên tục.',
    measure: 'Đo Oscilloscope trên dây SDA và SCL: cả 2 đường nằm bệt ở mức 0V hoặc chỉ nhích lên 0.8V rồi tắt.',
    options: [
      'Do không phủ đồng GND dưới chip cảm biến',
      'Quên 2 điện trở kéo lên Pull-up (4.7 kΩ lên 3.3V) trên SDA/SCL — vì I2C dùng ngõ ra Open-Drain',
      'Do dây SDA và SCL đi dài hơn 15 mm'
    ],
    answer: 1,
    rootCause: 'Module rời ngoài thị trường thường gắn sẵn điện trở Pull-up 4.7kΩ hoặc 10kΩ trên bo con. Khi đưa chip rời lên PCB mới, ngõ ra I2C kiểu Open-Drain chỉ có thể kéo xuống GND mà không tự kéo lên mức Cao 3.3V được. Bắt buộc gắn 2 điện trở Pull-up 2.2kΩ–4.7kΩ lên 3.3V cho mỗi bus I2C.'
  },
  {
    id: 'pm-4',
    code: 'CASE-04',
    track: 'Cấp 3 • EMI & Bảo vệ',
    title: 'STM32 tự Reset ngẫu nhiên mỗi khi ngắt cuộn hút Relay 12V',
    symptom: 'Khi bật Relay thì bình thường, nhưng đúng khoảnh khắc tắt Relay, màn hình OLED nháy trắng và STM32 khởi động lại (Brown-Out Reset).',
    measure: 'Soi Scope đường nguồn 3.3V lúc tắt Relay: xuất hiện xung nhọn âm/dương biên độ > 1.8V kéo sụt áp MCU xuống dưới 2.0V trong vài micro-giây.',
    options: [
      'Quên Diode Flyback (1N4148 / SS14) mắc song song ngược chiều với cuộn dây Relay để xả năng lượng từ trường L·di/dt',
      'Do dùng tụ lọc nguồn 100nF thay vì 10nF ở chân NRST',
      'Do đặt tên Net là +3V3 thay vì VDD_3V3'
    ],
    answer: 0,
    rootCause: 'Khi ngắt dòng đột ngột qua cuộn cảm Relay, sức điện động tự cảm V = −L·(di/dt) tạo xung áp ngược hàng trăm Volt phóng ngược về transistor lái và đường GND/VCC (Ground Bounce). Luôn mắc Diode Flyback song song ngược chiều ngay sát 2 chân cuộn hút Relay và tách đường hồi dòng tải nặng khỏi GND số.'
  },
  {
    id: 'pm-5',
    code: 'CASE-05',
    track: 'Cấp 4 • High-Speed',
    title: 'Cổng USB Type-C không nhận thiết bị ("Unknown USB Device") trên PCB 4 lớp',
    symptom: 'Nguồn 5V VBUS ổn định, MCU nạp code qua SWD bình thường, nhưng cắm cáp USB vào máy tính luôn báo lỗi Descriptor Request Failed.',
    measure: 'Kiểm tra Layout lớp 2 (GND Plane): cặp vi sai D+/D− chạy băng qua một khe cắt tách AGND/DGND rộng 3 mm và độ dài D+ lệch D− tới 18 mm.',
    options: [
      'Mất mặt phẳng tham chiếu GND liên tục dưới cặp vi sai USB 90Ω + lệch chiều dài quá lớn làm méo mắt tín hiệu',
      'Do không mạ vàng ENIG toàn bộ bo mạch',
      'Do góc bo mạch không bo tròn R = 3 mm'
    ],
    answer: 0,
    rootCause: 'Cặp vi sai USB 90Ω cần dòng hồi lưu chạy sát ngay bên dưới trên mặt phẳng GND liền mạch. Đi dây băng qua khe hở (Split Plane) làm tăng đột biến trở kháng vòng hồi lưu, gây phản xạ tín hiệu và bức xạ EMI. Cần giữ mặt phẳng GND nguyên vẹn dưới D+/D−, đi dây song song sát nhau và cân bằng chiều dài (Length Matching < 1–2 mm).'
  },
  {
    id: 'pm-6',
    code: 'CASE-06',
    track: 'Cấp 4 • DFM Xưởng',
    title: '30% tụ 0402 bị dựng đứng "Tombstoning" sau khi chạy lò hàn Reflow',
    symptom: 'Đặt 50 bo PCBA tại xưởng, hàng loạt tụ lọc 0402 nối 1 đầu vào mảng đồng GND bị nhấc bổng một chân đứng thẳng như bia mộ.',
    measure: 'Soi file Gerber lớp Top: đầu Pad nối GND được nối đặc (Direct Connect) thẳng vào vùng phủ đồng lớn, còn đầu kia nối bằng dây mảnh 8 mil.',
    options: [
      'Do đặt sai độ dày PCB 1.6 mm thay vì 1.2 mm',
      'Thiếu cầu giảm nhiệt (Thermal Relief) trên Pad nối mảng đồng GND khiến 2 đầu Pad nóng chảy thiếc lệch thời gian',
      'Do không in chữ Silkscreen giá trị 100nF bên cạnh tụ'
    ],
    answer: 1,
    rootCause: 'Khi vào lò Reflow, đầu Pad nối dây mảnh 8 mil nóng nhanh và thiếc chảy trước, trong khi đầu nối trực tiếp vào mảng đồng GND tản nhiệt quá nhanh nên thiếc chưa kịp chảy. Lực căng bề mặt của thiếc lỏng kéo dựng đứng linh kiện 0402. Luôn bật Thermal Relief (4 nan 8–10 mil) cho Pad SMD nhỏ nối vào Polygon Pour.'
  }
];
