# AltiumLab Academy v11.0 — Precision Engineering Edition

Phiên bản đã hoàn tất trọn bộ lộ trình nâng cấp **v7 → v11.0** và vượt qua **4 Cổng kiểm định QA (0 lỗi)**: chuẩn **Vite + Tailwind build-time + iOS Native-feel PWA + CAD Pro + FSRS + Precision Engineering UI**.

## Nâng cấp mới trong v11.0 (Precision Engineering Edition)
- **Bước 1 — Ngân hàng 105 Câu hỏi không thiên lệch:** Cân bằng phân bố đáp án tĩnh A/B/C/D (`27 / 26 / 26 / 26`), loại bỏ dấu hiệu lộ đáp án (`!`), xáo trộn ngẫu nhiên Fisher-Yates khi làm bài, đồng bộ nhãn `7 Trục Năng lực` và `v11.0`.
- **Bước 2 — Nâng cấp Độ chính xác Vật lý & Sản xuất:**
  - **EIA-96 1% SMD Decoder:** Hỗ trợ đủ bảng tra 96 mã chuẩn công nghiệp (`01`–`96`) trong `sandbox_sim.js`.
  - **Buck Converter DCM & ESR Ripple:** Tính dòng ranh giới gián đoạn `I_crit`, cảnh báo chế độ DCM (`mode`), tách riêng gợn áp do tụ `V_ripple_cap` và nội trở `V_ripple_ESR`.
  - **Microstrip Solder Mask Loading & IPC-2152:** Tính hằng số điện môi hiệu dụng có lớp phủ xanh (`erEffMasked`), trở kháng thực tế sau phủ mask (`z0WithMask`, sụt ~2–4 Ω) và ghi chú chuẩn IPC-2152.
  - **Xuất gói Gerber 7 lớp `.zip` 1 chạm:** Xuất đủ `.gtl`, `.gbl`, `.gko`, `.gts`, `.gbs`, `.gto`, `.drl` đóng gói trực tiếp bằng bộ nén ZIP thuần JS (IEEE CRC-32) ngay trên trình duyệt, không cần server.
- **Bước 3 — Giao diện Precision CAD (Loại bỏ AI Slop):** Gỡ bỏ toàn bộ 37 emoji trang trí khỏi UI, thay 95 viền neon phát sáng bằng hệ màu Graphite/Paper chuẩn công cụ CAD, chuẩn hóa bo góc `rounded-xl`, bật `tabular-nums` cho toàn bộ số liệu kỹ thuật.
- **Bước 4 — Tối ưu Bundle & Trải nghiệm Nhập liệu:** Tách gói `manualChunks` trong Vite giúp entry chunk giảm từ **669.8 kB → 18.1 kB** (0 cảnh báo chunk lớn), tự động precache đủ 11 tệp assets vào `dist/sw.js`, thêm cơ chế giữ focus con trỏ (`preserveActiveInput`) khi nhập máy tính kỹ thuật.
- **Bước 5 — Kiểm định 4 Cổng QA & Khắc phục Lỗi:** Tự động hóa kiểm thử nội dung, fuzz-test công thức & FSRS (sửa triệt để lỗi tự phục hồi khi thẻ FSRS bị hỏng `NaN`), rà soát UI & kiểm định gói build/SW (33/33 Unit Tests đạt).

## Chạy cục bộ & Triển khai
```bash
npm install
npm test        # Chạy toàn bộ 33 bài Unit Tests (Vitest)
npm run dev     # Chạy môi trường phát triển
npm run build   # Biên dịch bản production ra dist/ (kèm dist/sw.js)
```
