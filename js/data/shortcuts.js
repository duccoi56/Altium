// Altium Designer Shortcuts — Basic (20) & Advanced Engineer (12)

export const SHORTCUTS_DATA = [
  // Basic Tier (Track 2 — Core Workflow)
  { keys: 'Ctrl+W', norm: 'ctrl+w', cat: 'Routing', tier: 'basic', desc: 'Bắt đầu đi dây PCB (Interactive Routing)', tip: 'Phím dùng nhiều nhất khi layout PCB.' },
  { keys: 'P + W', norm: 'p+w', cat: 'Schematic', tier: 'basic', desc: 'Vẽ dây kết nối điện (Place Wire)', tip: 'Khác với Line, Wire tạo kết nối điện thực.' },
  { keys: 'Shift+S', norm: 'shift+s', cat: 'PCB', tier: 'basic', desc: 'Bật/tắt chế độ xem 1 lớp (Single Layer Mode)', tip: 'Cực kỳ hữu ích khi mạch 2–4 lớp dày đặc.' },
  { keys: 'Q', norm: 'q', cat: 'General', tier: 'basic', desc: 'Chuyển đổi nhanh đơn vị mm ↔ mil', tip: 'Dùng được ở cả Schematic và PCB Editor.' },
  { keys: 'Space', norm: 'space', cat: 'PCB', tier: 'basic', desc: 'Xoay linh kiện/đối tượng đang chọn 90°', tip: 'Nhấn khi đang kéo linh kiện hoặc đặt mới.' },
  { keys: 'L', norm: 'l', cat: 'PCB', tier: 'basic', desc: 'Lật linh kiện đang giữ giữa lớp Top và Bottom', tip: 'Tự động đảo gương pad và silkscreen.' },
  { keys: 'Shift+Space', norm: 'shift+space', cat: 'Routing', tier: 'basic', desc: 'Đổi kiểu góc đi dây (45° / 90° / bo cong)', tip: 'Chỉ có tác dụng khi đang chạy lệnh đi dây.' },
  { keys: 'Shift+R', norm: 'shift+r', cat: 'Routing', tier: 'basic', desc: 'Đổi chế độ né vật cản (Ignore / Walkaround / Push)', tip: 'Chế độ Push giúp đẩy dây khác rất nhanh.' },
  { keys: '*', norm: '*', cat: 'Routing', tier: 'basic', desc: 'Thả Via và chuyển lớp đồng khi đang đi dây', tip: 'Phím dấu sao trên bàn phím số (Numpad).' },
  { keys: 'Ctrl+M', norm: 'ctrl+m', cat: 'General', tier: 'basic', desc: 'Đo khoảng cách chính xác giữa hai điểm', tip: 'Nhấn Shift+C để xóa đường đo trên màn hình.' },
  { keys: 'V + B', norm: 'v+b', cat: 'PCB', tier: 'basic', desc: 'Lật cả bo mạch (Flip Board) để soi mặt dưới', tip: 'Tiện lợi khi sắp xếp linh kiện hai mặt.' },
  { keys: 'Ctrl+Alt+2', norm: 'ctrl+alt+2', cat: 'PCB', tier: 'basic', desc: 'Chuyển sang chế độ hiển thị 2D Layout', tip: 'Phím số 2 đơn cũng hoạt động ở PCB Editor.' },
  { keys: 'Ctrl+Alt+3', norm: 'ctrl+alt+3', cat: 'PCB', tier: 'basic', desc: 'Chuyển sang chế độ hiển thị 3D thực tế', tip: 'Giữ Shift + chuột phải để xoay góc nhìn 3D.' },
  { keys: 'D + U', norm: 'd+u', cat: 'Schematic', tier: 'basic', desc: 'Đồng bộ thay đổi từ Schematic sang PCB (ECO)', tip: 'Luôn bấm Validate trước Execute.' },
  { keys: 'T + A + A', norm: 't+a+a', cat: 'Schematic', tier: 'basic', desc: 'Mở hộp thoại đánh số linh kiện (Annotate)', tip: 'Đánh số R1, R2, C1 tự động không bị trùng.' },
  { keys: 'T + D + R', norm: 't+d+r', cat: 'PCB', tier: 'basic', desc: 'Chạy kiểm tra lỗi thiết kế (Run DRC)', tip: 'Bắt buộc đạt 0 lỗi trước khi xuất Gerber.' },
  { keys: 'T + G + A', norm: 't+g+a', cat: 'PCB', tier: 'basic', desc: 'Phủ lại toàn bộ vùng đồng (Repour All Polygons)', tip: 'Chạy sau mỗi lần chỉnh sửa đường mạch.' },
  { keys: 'Ctrl+PgDn', norm: 'ctrl+pagedown', cat: 'General', tier: 'basic', desc: 'Thu phóng vừa khít toàn bộ tài liệu lên màn hình', tip: 'Cứu cánh khi bị lạc khỏi khung bo mạch.' },
  { keys: 'Alt+Click', norm: 'alt+click', cat: 'Schematic', tier: 'basic', desc: 'Làm nổi bật toàn bộ Net trên mọi trang', tip: 'Giúp truy vết đường nguồn/tín hiệu nhanh.' },
  { keys: 'F11', norm: 'f11', cat: 'General', tier: 'basic', desc: 'Bật/tắt bảng thuộc tính (Properties Panel)', tip: 'Chỉnh nhanh tọa độ, độ rộng dây, tên Net.' },

  // Advanced Engineer Tier (Track 3–4 — High-Speed, Multi-layer & Power User)
  { keys: 'D + R', norm: 'd+r', cat: 'PCB', tier: 'advanced', desc: 'Mở bảng quy tắc thiết kế (Design Rules)', tip: 'Cài đặt Clearance, Width, Diff Pair & Impedance trước khi đi dây.' },
  { keys: 'D + K', norm: 'd+k', cat: 'PCB', tier: 'advanced', desc: 'Mở trình quản lý xếp lớp (Layer Stack Manager)', tip: 'Khai báo Stackup 4–6 lớp (7628/3313) và hồ sơ trở kháng 50Ω/90Ω.' },
  { keys: 'T + R', norm: 't+r', cat: 'Routing', tier: 'advanced', desc: 'Cân bằng độ dài dây (Interactive Length Tuning)', tip: 'Tạo đoạn uốn lượn Meander cân bằng cặp vi sai USB / bus song song.' },
  { keys: 'T + G + M', norm: 't+g+m', cat: 'PCB', tier: 'advanced', desc: 'Mở Polygon Pour Manager', tip: 'Quản lý thứ tự ưu tiên đổ đồng và Shelve/Unshelve các vùng đồng lớn.' },
  { keys: 'T + C', norm: 't+c', cat: 'General', tier: 'advanced', desc: 'Dò chéo linh kiện/Net (Cross Probe Sch ↔ PCB)', tip: 'Bấm linh kiện trên Schematic, Altium lập tức zoom tới đúng vị trí trên PCB.' },
  { keys: 'Shift+Ctrl+X', norm: 'ctrl+shift+x', cat: 'General', tier: 'advanced', desc: 'Bật/tắt Cross Select Mode', tip: 'Chọn nguyên một khối mạch trên Schematic để gom nhóm nhanh trên PCB.' },
  { keys: 'U + M', norm: 'u+m', cat: 'Routing', tier: 'advanced', desc: 'Gỡ bỏ nhanh toàn bộ dây của 1 Net (Un-Route Net)', tip: 'Rất nhanh khi muốn đi lại hoàn toàn một đường bus bị rối.' },
  { keys: 'Ctrl+H', norm: 'ctrl+h', cat: 'PCB', tier: 'advanced', desc: 'Chọn toàn bộ đường đồng nối liền (Select Connected Copper)', tip: 'Kiểm tra nhanh một nhánh mạch đồng thực sự nối tới đâu.' },
  { keys: 'Shift+F', norm: 'shift+f', cat: 'General', tier: 'advanced', desc: 'Tìm đối tượng tương tự (Find Similar Objects)', tip: 'Sửa hàng loạt kích thước chữ Silkscreen hoặc lỗ Via trong 3 giây.' },
  { keys: 'E + O + S', norm: 'e+o+s', cat: 'PCB', tier: 'advanced', desc: 'Đặt lại gốc tọa độ bo mạch (Set Origin)', tip: 'Luôn đặt gốc (0,0) tại góc dưới trái viền bo để dễ đọc tọa độ cơ khí.' },
  { keys: 'N + H + A', norm: 'n+h+a', cat: 'PCB', tier: 'advanced', desc: 'Ẩn toàn bộ dây gợi ý Ratsnest (Hide All Connections)', tip: 'Dùng N+S+A để hiện lại; giúp màn hình thoáng khi kiểm tra đồng.' },
  { keys: 'Shift+C', norm: 'shift+c', cat: 'General', tier: 'advanced', desc: 'Xóa sạch bộ lọc mờ & đường đo (Clear Filter)', tip: 'Trả lại màn hình rõ nét sau khi dùng Alt+Click hoặc Ctrl+M.' }
];
