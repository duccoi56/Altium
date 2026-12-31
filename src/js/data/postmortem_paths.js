// Real-World Hardware Project Paths & 6 Post-Mortem Board Failure Mini-Cases (v16.1)

export const PROJECT_PATHS = [
  {
    "id": "path-power",
    "title": "Mạch Nguồn & Driver 12V/5V",
    "badge": "Nguồn & Công suất",
    "duration": "5 chặng cốt lõi",
    "goal": "Thiết kế bo hạ áp 12V→5V/3.3V ổn định nhiệt, lái MOSFET tải nặng không nóng chết IC.",
    "stageNums": [
      "00A",
      "03",
      "11",
      "12",
      "12C"
    ]
  },
  {
    "id": "path-iot",
    "title": "Bo mạch IoT ESP32 / STM32 (2 Lớp)",
    "badge": "MCU & IoT",
    "duration": "5 chặng cốt lõi",
    "goal": "Hoàn thiện sơ đồ, tụ lọc Decoupling, thạch anh, đi dây 2 lớp sạch nhiễu và xuất Gerber JLCPCB.",
    "stageNums": [
      "04",
      "06",
      "08",
      "09",
      "10"
    ]
  },
  {
    "id": "path-highspeed",
    "title": "Mạch High-Speed USB & 4 Lớp",
    "badge": "4L • SI/PI • DFM",
    "duration": "5 chặng cốt lõi",
    "goal": "Làm chủ Stackup 4 lớp, trở kháng vi sai USB 90Ω, mặt phẳng GND liền mạch và kiểm duyệt DFM xưởng.",
    "stageNums": [
      "15",
      "16",
      "17",
      "18",
      "19"
    ]
  }
];

export const POSTMORTEM_CASES = [
  {
    "id": "pm-1",
    "code": "CASE-01",
    "track": "Cấp 0–1 • Nguồn",
    "title": "Cắm ngược nguồn 12V — Nổ tụ Tantalum & cháy LDO AMS1117",
    "symptom": "Vừa cấp nguồn Adapter 12V vào jack DC, nghe tiếng \"tách\" lớn, tụ C1 (10µF Tantalum) bốc khói và IC AMS1117-3.3 nóng bỏng tay trong 2 giây.",
    "measure": "Đo DMM thang thông mạch sau sự cố: đường +12V và 3V3 đều chập thẳng xuống GND (R ≈ 0.4 Ω).",
    "options": [
      "Đường nguồn 12V đi bản quá mảnh (< 10 mil) khiến sụt áp đột ngột làm AMS1117 dao động tự kích và chập đầu vào",
      "Thiếu mạch chống ngược cực (P-MOSFET hoặc Diode Schottky SS34) ở đầu vào và tụ Tantalum phân cực không chịu được áp ngược",
      "Tụ lọc đầu ra 3.3V có ESR quá thấp khiến vòng hồi tiếp nội của AMS1117 mất ổn định pha và đánh thủng tầng công suất",
      "Chân GND của AMS1117 nối thiếu cầu giảm nhiệt Thermal Relief làm quá nhiệt mối hàn và gây chập nội bộ tầng công suất"
    ],
    "answer": 1,
    "rootCause": "Tụ Tantalum cực nhạy với điện áp ngược (chỉ cần > 1V ngược là đánh thủng điện môi và chập cháy). Đồng thời LDO AMS1117 không có diode bảo vệ ngược cực nội. Giải pháp chuẩn xưởng: đặt P-MOSFET chống ngược cực (tổn hao thấp) hoặc Diode Schottky nối tiếp ngay sau Jack nguồn + dùng tụ gốm X7R thay Tantalum."
  },
  {
    "id": "pm-2",
    "code": "CASE-02",
    "track": "Cấp 2 • Công suất",
    "title": "MOSFET cầu H lái động cơ 24V cháy đoản mạch ngay khi chạy PWM 20kHz",
    "symptom": "Chạy thử tải nhẹ 100 mA bình thường, nhưng tăng Duty PWM lên 60% với động cơ 24V/3A thì cả cặp MOSFET High-side và Low-side nổ vỏ sau 5 giây.",
    "measure": "Soi Oscilloscope chân Gate: sườn lên/xuống có gai rung (ringing) ±8V và thời gian chuyển mạch trùng lắp giữa Q1 & Q2 (Shoot-through).",
    "options": [
      "Thiếu điện trở Gate (10–22Ω) để dập ringing, thiếu thời gian chết (Dead-time) và vòng hồi dòng Gate quá dài",
      "Tụ Bootstrap nạp quá chậm ở chu kỳ Duty 60% khiến MOSFET nhánh trên không kịp ngắt và rơi vào vùng khuếch đại tuyến tính",
      "Tần số PWM 20 kHz vượt quá băng thông cảm kháng cuộn dây động cơ 24V làm dòng khởi động tăng gấp 5 lần định mức",
      "Thiếu tụ lọc nguồn 100 nF ở chân cấp nguồn MCU làm sai lệch tần số xung PWM đầu ra và gây bão hòa lõi động cơ"
    ],
    "answer": 0,
    "rootCause": "Độ tự cảm ký sinh trên dây Gate tạo mạch cộng hưởng LC với điện dung C_iss của MOSFET, gây gai áp vượt V_GS(max) và kích mở đồng thời cả 2 MOSFET (Shoot-through). Khắc phục: đặt điện trở Gate 10–22Ω sát chân Gate, thu gọn vòng lặp Gate-Source và cấu hình Dead-time ≥ 500 ns."
  },
  {
    "id": "pm-3",
    "code": "CASE-03",
    "track": "Cấp 2 • Giao tiếp",
    "title": "Cảm biến BME280 giao tiếp I2C treo cứng trên bo ESP32 mới hàn",
    "symptom": "Code chạy tốt trên module rời cắm Breadboard, nhưng khi gộp thẳng chip cảm biến lên PCB tự thiết kế thì MCU báo \"I2C Timeout / NACK\" liên tục.",
    "measure": "Đo Oscilloscope trên dây SDA và SCL: cả 2 đường nằm bệt ở mức 0V hoặc chỉ nhích lên 0.8V rồi tắt.",
    "options": [
      "Mặt phẳng đồng GND bên dưới cảm biến BME280 tạo điện dung ký sinh quá lớn làm méo xung đồng hồ SCL ở 100 kHz",
      "Độ dài dây SDA và SCL vượt quá 15 mm không cân bằng chiều dài gây lệch pha tín hiệu vượt ngưỡng cho phép của I2C",
      "Thiếu 2 điện trở kéo lên Pull-up (4.7 kΩ lên 3.3V) trên SDA/SCL vì ngõ ra I2C kiểu Open-Drain không tự đẩy mức cao",
      "Chân SDO của BME280 nối xuống GND thay vì 3.3V làm khóa chế độ SPI và vô hiệu hóa hoàn toàn giao tiếp I2C"
    ],
    "answer": 2,
    "rootCause": "Module rời ngoài thị trường thường gắn sẵn điện trở Pull-up 4.7kΩ hoặc 10kΩ trên bo con. Khi đưa chip rời lên PCB mới, ngõ ra I2C kiểu Open-Drain chỉ có thể kéo xuống GND mà không tự kéo lên mức Cao 3.3V được. Bắt buộc gắn 2 điện trở Pull-up 2.2kΩ–4.7kΩ lên 3.3V cho mỗi bus I2C."
  },
  {
    "id": "pm-4",
    "code": "CASE-04",
    "track": "Cấp 3 • EMI & Bảo vệ",
    "title": "STM32 tự Reset ngẫu nhiên mỗi khi ngắt cuộn hút Relay 12V",
    "symptom": "Khi bật Relay thì bình thường, nhưng đúng khoảnh khắc tắt Relay, màn hình OLED nháy trắng và STM32 khởi động lại (Brown-Out Reset).",
    "measure": "Soi Scope đường nguồn 3.3V lúc tắt Relay: xuất hiện xung nhọn âm/dương biên độ > 1.8V kéo sụt áp MCU xuống dưới 2.0V trong vài micro-giây.",
    "options": [
      "Thiếu Diode Flyback (1N4007 / SS14) song song ngược chiều cuộn dây Relay để xả xung cảm ứng L·di/dt khi ngắt",
      "Tụ lọc chân NRST dùng trị số 100 nF quá lớn làm hằng số thời gian RC kéo dài khiến mạch Brown-Out hiểu nhầm sự cố",
      "Dòng tĩnh của màn hình OLED tăng đột biến khi Relay ngắt khiến IC ổn áp 3.3V kích hoạt chế độ bảo vệ quá nhiệt",
      "Tần số thạch anh 8 MHz của STM32 bị lệch pha khi tiếp điểm Relay mở khiến Watchdog nội kích hoạt Reset"
    ],
    "answer": 0,
    "rootCause": "Khi ngắt dòng đột ngột qua cuộn cảm Relay, sức điện động tự cảm V = −L·(di/dt) tạo xung áp ngược hàng trăm Volt phóng ngược về transistor lái và đường GND/VCC (Ground Bounce). Luôn mắc Diode Flyback song song ngược chiều ngay sát 2 chân cuộn hút Relay và tách đường hồi dòng tải nặng khỏi GND số."
  },
  {
    "id": "pm-5",
    "code": "CASE-05",
    "track": "Cấp 4 • High-Speed",
    "title": "Cổng USB Type-C không nhận thiết bị (\"Unknown USB Device\") trên PCB 4 lớp",
    "symptom": "Nguồn 5V VBUS ổn định, MCU nạp code qua SWD bình thường, nhưng cắm cáp USB vào máy tính luôn báo lỗi Descriptor Request Failed.",
    "measure": "Kiểm tra Layout lớp 2 (GND Plane): cặp vi sai D+/D− chạy băng qua một khe cắt tách AGND/DGND rộng 3 mm và độ dài D+ lệch D− tới 18 mm.",
    "options": [
      "Thiếu hai điện trở Pull-down 5.1 kΩ trên chân CC1/CC2 khiến máy chủ USB không nhận diện được tốc độ truyền dữ liệu",
      "Bề mặt hoàn thiện HASL không đủ phẳng cho chân cổng USB-C làm tăng điện trở tiếp xúc đường VBUS 5V vượt chuẩn",
      "Mất mặt phẳng tham chiếu GND liên tục dưới cặp vi sai USB 90Ω kèm lệch chiều dài lớn làm méo mắt tín hiệu",
      "Tụ lọc nguồn VBUS 10 µF đặt quá gần cổng USB-C làm vượt chuẩn điện dung khởi động và bị hệ điều hành từ chối"
    ],
    "answer": 2,
    "rootCause": "Cặp vi sai USB 90Ω cần dòng hồi lưu chạy sát ngay bên dưới trên mặt phẳng GND liền mạch. Đi dây băng qua khe hở (Split Plane) làm tăng đột biến trở kháng vòng hồi lưu, gây phản xạ tín hiệu và bức xạ EMI. Cần giữ mặt phẳng GND nguyên vẹn dưới D+/D−, đi dây song song sát nhau và cân bằng chiều dài (Length Matching < 1–2 mm)."
  },
  {
    "id": "pm-6",
    "code": "CASE-06",
    "track": "Cấp 4 • DFM Xưởng",
    "title": "30% tụ 0402 bị dựng đứng \"Tombstoning\" sau khi chạy lò hàn Reflow",
    "symptom": "Đặt 50 bo PCBA tại xưởng, hàng loạt tụ lọc 0402 nối 1 đầu vào mảng đồng GND bị nhấc bổng một chân đứng thẳng như bia mộ.",
    "measure": "Soi file Gerber lớp Top: đầu Pad nối GND được nối đặc (Direct Connect) thẳng vào vùng phủ đồng lớn, còn đầu kia nối bằng dây mảnh 8 mil.",
    "options": [
      "Độ dày lõi FR-4 chuẩn 1.6 mm hấp thụ nhiệt quá mạnh trong lò Reflow làm toàn bộ tụ gốm 0402 bị cong vênh và bật chân",
      "Thiếu cầu giảm nhiệt (Thermal Relief) trên Pad nối mảng đồng GND khiến hai đầu Pad chảy thiếc lệch thời gian",
      "Cửa sổ kem thiếc Stencil mở nhỏ hơn 10% so với kích thước Pad 0402 khiến lực dính thiếc không đủ giữ thân tụ",
      "Nhiệt độ đỉnh lò Reflow chì 245°C quá thấp so với nhiệt độ nóng chảy của lớp mạ thiếc trên đầu cực tụ gốm 0402"
    ],
    "answer": 1,
    "rootCause": "Khi vào lò Reflow, đầu Pad nối dây mảnh 8 mil nóng nhanh và thiếc chảy trước, trong khi đầu nối trực tiếp vào mảng đồng GND tản nhiệt quá nhanh nên thiếc chưa kịp chảy. Lực căng bề mặt của thiếc lỏng kéo dựng đứng linh kiện 0402. Luôn bật Thermal Relief (4 nan 8–10 mil) cho Pad SMD nhỏ nối vào Polygon Pour."
  }
];
