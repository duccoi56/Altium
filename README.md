# AltiumLab Academy v16.2 — Verified Engineering Edition

Ứng dụng Web & iOS PWA học **Kỹ thuật Điện tử & Thiết kế Mạch PCB (Zero → Senior)** hoạt động 100% ngoại tuyến (Offline PWA), tích hợp lộ trình 5 cấp độ, phòng Lab CAD PCB tương tác, kiểm tra DRC 6 luật, mô phỏng mạch sống, bộ tính toán kỹ thuật, mô phỏng Debug phần cứng và xuất hồ sơ xưởng sản xuất chuẩn JLCPCB.

## Nội dung & Tính năng chính (v16.2)
- **Lộ trình 5 Cấp • 30 Chặng (`src/js/data/roadmap.js`):** Từ nền tảng điện tử mất gốc (Breadboard, định luật Ohm, mã linh kiện) đến PCB 2 lớp, Analog/Buck, An toàn 220V AC, RS-485/CAN, Li-Ion Power-Path, PCB 4 lớp High-Speed 50Ω/90Ω, RF 2.4 GHz và EMC tiền kiểm định.
- **Thư viện Lý thuyết, Sơ đồ & Atlas Kỹ thuật:** 16 chuyên đề nền tảng, 9 bài Datasheet Lab, 70 thuật ngữ Glossary, 6 trang Schematic tương tác, 8 ca Săn lỗi Schematic, 20 biểu đồ vector SVG và 6 ca Chết mạch thực tế (Post-Mortem).
- **Phòng Lab PCB CAD (6 Màn + 3D + DRC + Xuất xưởng):** Hỗ trợ 2D/3D, 2-Tap Routing cho di động, 6 màn thực hành (từ LDO/LED 2 lớp đến USB 90Ω 4 lớp, RF Keepout và Free Sandbox), 5 ca Săn lỗi PCB, Checklist Pre-Fab 12 mục, Bộ ước tính chi phí xưởng JLCPCB và xuất trực tiếp **Gerber 7 lớp (.zip)** + **BOM (.csv)** + **CPL (.csv)**.
- **Bộ Máy tính Kỹ thuật & 10 Thử thách Thiết kế:** IPC-2221/IPC-2152, Via Current, Nhiệt LDO/MOSFET ($\theta_{JA}$), Op-Amp E24, Buck Converter (CCM & DCM + ESR Ripple), Trở kháng Microstrip 50Ω/90Ω có tải điện môi Solder Mask, Tụ thạch anh, Quỹ công suất & Thời lượng Pin Li-Ion.
- **Đánh giá Năng lực 6 Trục & FSRS:** Ngân hàng **150 câu hỏi duy nhất** phân bố cân bằng A/B/C/D (`38/38/37/37`), thuật toán ôn tập giãn cách FSRS, Micro-Drill 5 phút, Mock Interview 15 phút, 70 Flashcards và **5 ca Phỏng vấn Debug** với 4 thiết bị đo (VOM, Nguồn CC, Oscilloscope, Camera Nhiệt).

## Cập nhật kiểm định sâu trong v16.2
- **Giai đoạn 1 (Tính toán & Xuất xưởng):** Sửa lỗi `duty = 0%` bị ép thành `100%` trong `computeThermal`; bổ sung công thức vật lý chính xác cho chế độ Buck DCM và trả `cOutUsedUf`; hiệu chỉnh mô hình sụt trở kháng Solder Mask Microstrip (~3–3.8 Ω); đồng bộ đủ 9/9 linh kiện giữa BOM mẫu và CPL mẫu; gỡ dòng comment `#` ở hàng 1 BOM CSV, ánh xạ mã LCSC thông minh theo giá trị R/C, sinh khẩu độ dây động theo `widthMil`, xoay khung Silkscreen theo `c.rot` và xuất vùng phủ đồng GND (`G36*/G37*`).
- **Giai đoạn 2 (Ngân hàng Đề & Chống lệch Đáp án):** Khử trùng toàn bộ 20 cặp câu hỏi trùng lặp trong `quiz_bank.js` bằng 20 câu kỹ thuật chuyên sâu mới (giữ 150 câu duy nhất, cân bằng `38/38/37/37`); sửa lời giải `q-ap10` (25°C → 65°C = `+15.4%`) và thuật ngữ `q-pcb2-2`; cân bằng đáp án tĩnh và bật xáo trộn Fisher-Yates khi chạy cho Debug Simulator và Post-Mortem.
- **Giai đoạn 3 (Phím tắt, Công thức & Bảo mật):** Chuẩn hóa phím tắt Altium (`2`, `3`, `U + N`); bổ sung đơn vị rõ ràng cho công thức sạc `TP4056`; cách ly GitHub Personal Access Token trong `sessionStorage` (không lưu plaintext ở `localStorage`) kèm nút **Xóa Token**.
- **Giai đoạn 4 (Đồng bộ & Kiểm thử):** Đồng bộ nhãn `v16.2` và `6 Trục Năng lực` trên toàn ứng dụng, cập nhật `README.md` và bổ sung bộ kiểm thử hồi quy `tests/v16_1_deep_audit_fixes.test.js` (tổng 30 tệp test, gồm `tests/v16_7_full_audit_fixes.test.js`).

## Chạy cục bộ & Triển khai
```bash
npm install
npm test        # Chạy toàn bộ 30 tệp Unit Tests (Vitest)
npm run dev     # Chạy môi trường phát triển
npm run build   # Biên dịch bản production mới ra dist/ (kèm dist/sw.js)
```
