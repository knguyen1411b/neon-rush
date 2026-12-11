# Nhật ký nghiệm thu

Mỗi mốc chỉ được chuyển khi đã hoàn thành tiêu chí. Các phần cần chạy thực tế được ghi riêng với build/lint/unit tests.

## M0 — Đạt (2026-11-15)

- Scene thực: Canvas, mặt đất, rigid body Rapier hiển thị; Perf ~67 FPS tại thời điểm chụp.
- npm run dev: chạy tại http://127.0.0.1:5173; HTTP 200.
- npm run build và npm run lint: pass. Có lockfile, strict TypeScript, ESLint, Prettier, đầy đủ dependency.
- Cảnh báo upstream khi Rapier WASM khởi tạo, không có runtime error. Không đo mobile ở mốc này.
- Bước tiếp theo: M1 controller arcade, drift và follow camera.

## M1 — Đạt (2026-11-15)

- WASD/mũi tên qua KeyboardControls, Space giảm grip, R/reset hoạt động.
- Controller dùng impulse/torque và lateral grip trên Rapier fixed-step, CCD, tâm khối lượng thấp và khóa X/Z.
- Chạy thật kịch bản 10 giây: max speed 41.81 m/s (trần 42), drift ngang 9.56 m/s, max tilt X/Z = 0.
- 2.506 bước vật lý, Car render 2 lần do StrictMode; không có state React mỗi frame.
- Follow camera lerp/FOV kiểm tra bằng hình ảnh; Perf khoảng 62 FPS trong ảnh kiểm thử.
- Leva chỉnh constants, build và lint pass. Không còn tiêu chí chặn M2.

## M2 — Đạt (2026-11-15)

- Đường khép kín, road trimesh, tường cuboid hai bên, vạch đích và grid 4 vị trí hiển thị trong scene.
- 8 unit test pass: ordered lap, thiếu checkpoint, đi ngược, duplicate, đúng 3 vòng, restart và spline/grid.
- Chạy thật sensor probe: passed = 24, lap = 1 sau 12,43 giây. Đây là test collider kinematic; kiểm thử lái xe hết vòng nằm ở M4.
- CCD crash test 42 m/s: max distance khỏi tim đường 6,91 m (tường ở 9 m); vận tốc cuối gần 0, không xuyên tường.
- Offroad damping/cap áp dụng theo khoảng cách tới spline. Dev/build/lint pass. Bước tiếp theo M3.

## M3 — Đạt (2026-11-15)

- Menu → countdown (timer/speed = 0) → racing → 3 lap → finished kiểm thử trên trình duyệt bằng sensor harness.
- Kết quả hiển thị tổng 37,29 s, đủ 3 lap ~12,43 s. Nút Chơi lại đưa về countdown, lap = 0, elapsed = 0, speed = 0, xóa probe/lap times.
- 10 unit test pass, bao gồm 10 lifecycle/restart liên tiếp; build/lint/dev pass.
- HUD qua ref, 30 Hz và chỉ ghi DOM khi giá trị đổi. Car vẫn 2 renders sau hàng nghìn fixed steps.
- Cùng scene: HUD bật ~55 FPS, ẩn ~57 FPS (chênh 3,5%). Xem là không giảm đáng kể trong nhiễu đo dev <5%; không khẳng định 60 FPS production ở mốc này. M5 phải đo lại mục tiêu 60 FPS.
- Không có phần UI/game loop còn chặn M4. Xe AI/thứ hạng thực bổ sung ở M4.

## M4 — Đạt (2026-11-15)

- Ba AI dùng cùng controller lực/torque với người chơi, có look-ahead, giảm ga ở cua, kỹ năng khác nhau, giữ khoảng cách, vượt ở đoạn thẳng và hồi vị trí khi kẹt >3 s.
- Có thứ hạng thực theo lap/checkpoint/u hợp lệ; thứ tự finisher theo thời gian. Kết quả hiển thị bốn tay đua.
- 22 test pass, gồm hai bài tích hợp Rapier thật, dùng chung stepVehicle, road shape và barrier data với scene.
- Bài nhanh: người chơi P1 = 95,25 s; AI = 95,98 / 95,88 / 108,08 s. Tất cả 3 lap, 0 reset. Độ lệch AI lớn nhất 5,29 m < nửa đường 7,5 m.
- Bài chậm: người chơi 158,17 s (thua); AI = 91,03 / 98,45 / 107,48 s. Tất cả 3 lap, 0 reset.
- Phát hiện và sửa lỗi vật lý thực: cạnh nội bộ trimesh khiến box collider xe kẹt; makeRoadShape bật FIX_INTERNAL_EDGES và MERGE_DUPLICATE_VERTICES. Log trước sửa xác nhận contact shape TriMesh, không phải xe khác.
- Sensor/finish cleanup được củng cố qua các bài chạy trình duyệt; kiểm chứng collider cấu hình mới tại scene trước khi chuyển M5.
- Build/lint/dev pass. Số FPS lúc tab nền bị throttle không dùng làm kết luận hiệu năng M5.

### Xác minh M4 trên scene sau cấu hình collider

- roadReady = true; cả 4 xe chạy thật đủ 3 lap. Người chơi P1 95,27 s; AI 95,98 / 95,95 / 108,13 s, tất cả 0 reset; lệch AI tối đa 5,24 m.
- Finisher được đưa ra ngoài đường và disable body; telemetry xác nhận bodyEnabled = false, không chắn xe còn chạy.
- Cấu hình road shape được áp dụng ở beforePhysicsStep sau khi world/collider sống ổn định, tránh stale ref trong React StrictMode.
- Lượt chậm chạy lại không reload scene: người chơi P4 158,03 s; AI 90,87 / 98,23 / 107,47 s. Tất cả 0 reset; xác nhận replay enable lại đủ rigid body và state sạch.
