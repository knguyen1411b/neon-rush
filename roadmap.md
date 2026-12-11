# LỘ TRÌNH PHÁT TRIỂN & NÂNG CẤP — NEON RUSH (ROADMAP)

Tài liệu này xác định kế hoạch và lộ trình phát triển nâng cấp dự án **NEON RUSH** (tiền thân APEX Circuit Racing) — Game đua xe arcade 3D xây dựng trên React 19, React Three Fiber, Rapier Physics và Vite.

---

## 📊 Bảng lộ trình triển khai gợi ý

| Giai đoạn | Mục tiêu chính | Tính năng cụ thể | Trạng thái |
| :--- | :--- | :--- | :---: |
| **Giai đoạn 1**<br>*(Ưu tiên cao)* | **Game Feel & Core Upgrades** | • **Cơ chế Nitro Boost & Boost Pads:** Tích năng lượng qua drift / nhặt vạch tăng tốc, bấm kích hoạt tốc độ cực đại kèm hiệu ứng warp FOV và lửa xả.<br>• **Chuyển đổi góc Camera (Phím `C`):** Bổ sung góc nhìn nắp capo (Hood/Bonnet Cam) và góc nhìn gần (Close Chase Cam) bên cạnh camera mặc định.<br>• **Lưu kỷ lục Best Lap vào LocalStorage:** Lưu trữ thành tích cá nhân, hiển thị kỷ lục tốt nhất qua các phiên chơi. | ✅ Hoàn thành |
| **Giai đoạn 2** | **"Neon Rush" Aesthetic** | • **Theme Đêm Neon (Cyberpunk / Dark mode):** Tùy chọn giao diện & môi trường đường đua ban đêm với hệ thống đèn LED gầm xe (Underglow), rào chắn phát quang neon và tòa nhà cyber.<br>• **Nâng cấp gói âm thanh Stereo & Nhạc nền sôi động:** Thay thế âm thanh đơn âm 11kHz bằng hệ thống Web Audio stereo chất lượng cao (tiếng bốc đầu, sang số, drift rít lốp và nhạc nền Synthwave/Phonk). | ✅ Hoàn thành |
| **Giai đoạn 3** | **Đa dạng Nội dung** | • **Menu chọn xe (Garage):** 3 dòng xe với thông số vật lý riêng biệt (Apex GT cân bằng, Neon Phantom chuyên drift, Titan Muscle tốc độ cao) cùng tùy chọn màu sắc.<br>• **Bản đồ thứ 2 (Downtown Circuit / Neon Highway):** Bổ sung đường đua mới với khúc cua kỹ thuật cao và cảnh quan đô thị tương lai. | ✅ Hoàn thành |
| **Giai đoạn 4** | **Controls & Polishing** | • **Hỗ trợ Gamepad Controller & Touch Controls:** Tích hợp Gamepad API (rung, điều tiết ga/lái analog) và hệ thống nút ảo cảm ứng trên Mobile/Tablet.<br>• **Tinh chỉnh độ khó AI & Nâng cấp hệ thống xe:** Bổ sung lựa chọn độ khó (Dễ / Trung bình / Khó), tối ưu thuật toán bám đuôi và nâng cấp độ mượt của chuyển động xe. | ✅ Hoàn thành |

---

## 🛠️ Quản lý Gói & Môi trường phát triển

Dự án đã chính thức chuyển đổi công cụ quản lý gói từ `npm` sang **`pnpm`** để tăng tốc độ cài đặt và tối ưu dung lượng lưu trữ:

* **Package Manager:** `pnpm` (>= 10.x / 12.x)
* **Cài đặt thư viện:** `pnpm install`
* **Chạy môi trường dev:** `pnpm dev`
* **Kiểm tra unit tests:** `pnpm test`
* **Kiểm tra lint:** `pnpm lint`
* **Đóng gói sản phẩm:** `pnpm build`

---

## 🎯 Chi tiết kế hoạch từng giai đoạn

### Giai đoạn 1: Game Feel & Core Upgrades
1. **Nitro Boost System**:
   * Thêm thuộc tính `boost` vào telemetry runtime ngoài React loop.
   * Drift tích lũy thanh năng lượng Nitro; nhấn `Shift` hoặc `N` để bung gia tốc tức thì.
   * Thêm Boost Pads dọc đường đua tiếp thêm xung lực cho xe khi cán qua.
   * Hiệu ứng vệt mờ (motion lines / bloom warp) và flare lửa ống xả qua InstancedMesh / Shader.
2. **Multi-Camera Angles**:
   * Phím `C` luân chuyển qua 3 chế độ: `Chase Cam` (tiêu chuẩn), `Hood Cam` (góc nắp capo chân thực, tăng cảm giác tốc độ), `Cockpit / Bumper Cam`.
3. **Local Records & Best Lap Persistence**:
   * Lưu trữ danh sách Best Laps theo từng lượt chạy vào `localStorage`.
   * Cập nhật HUD và Results screen hiển thị "KỶ LỤC CỦA BẠN" (Personal Best) và cảnh báo khi phá vỡ kỷ lục (New Record!).

### Giai đoạn 2: "Neon Rush" Aesthetic
1. **Cyberpunk Neon Environment**:
   * Ánh sáng rọi đêm (Directional Moonlight + Emissive Neon Materials).
   * Rào chắn LED neon phát sáng đa màu sắc.
   * Đèn gầm xe phát sáng theo màu xe người chơi.
2. **Audio Overhaul**:
   * Nâng cấp bộ sinh/phát âm thanh lên chuẩn 44.1kHz.
   * Thêm dynamic engine pitch theo rpm, tiếng xả turbo blow-off valve, tiếng rít lốp chân thực hơn.

### Giai đoạn 3: Đa dạng Nội dung
1. **Garage & Car Select**:
   * Giao diện chọn xe 3D tại Menu chính.
   * Tùy biến thông số `engineForce`, `lateralGrip`, `steering`, `maxSpeed` theo từng mẫu xe.
2. **Track 02 (Downtown Circuit)**:
   * Đường đua thứ hai phong cách đường phố tương lai, khúc cua kỹ thuật và đoạn cầu vượt.

### Giai đoạn 4: Controls & Polishing
1. **Gamepad & Mobile Controls**:
   * Hỗ trợ Gamepad API tiêu chuẩn với rung (DualSense / Xbox controller haptics).
   * Màn hình cảm ứng: Nút ảo D-pad và chân ga/phanh hiển thị khi phát hiện màn hình cảm ứng.
2. **AI Tuning & Vehicle Physics Polish**:
   * 3 cấp độ AI: Dễ (tốc độ thấp, ít vượt), Vừa, Khó (lái ôm cua sát mép apex, chủ động cản đường).
   * Giảm thiểu hoàn toàn hiện tượng jitter/rung lắc khi va chạm tường rào tốc độ cao.
