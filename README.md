# APEX — Circuit Racing

Game đua xe arcade 3D, một người chơi, đường đua Alpine Circuit khép kín, ba vòng và ba đối thủ AI. React + TypeScript strict + React Three Fiber + Rapier, đóng gói bằng Vite.

## Chạy tại máy

Yêu cầu Node.js 22.12+ hoặc 24, pnpm (>= 10.x / 12.x) và trình duyệt hỗ trợ WebGL 2.

```powershell
cd D:\Workspace\Projects\neon-rush
pnpm install
pnpm run dev
```

Mở địa chỉ Vite in ra. Trên máy Windows của phiên này, dùng `http://127.0.0.1:5173` nếu `localhost` không truy cập được.

```powershell
pnpm run test
pnpm run lint
pnpm run build
```

Bản static nằm trong `dist/`. Không mở trực tiếp index.html bằng file://; cần HTTP server hoặc static hosting.

## Điều khiển

| Phím           | Chức năng                                 |
| -------------- | ----------------------------------------- |
| W / ↑          | Ga                                        |
| S / ↓          | Phanh; tiếp tục giữ khi đứng yên để lùi   |
| A / ← và D / → | Lái                                       |
| Space          | Phanh tay / drift                         |
| R              | Đưa về checkpoint đã qua, không tăng vòng |

Nút Start bắt đầu đếm 3–2–1, điều khiển chỉ mở khi GO. Đua đủ 3 vòng theo đúng checkpoint để về đích; menu và Chơi lại reset cuộc đua.

## Phát triển

- Hằng số cảm giác lái: `src/core/constants.ts`.
- `?debug` trong bản dev: Leva, telemetry và các bài chạy kiểm thử. AutoDrive chỉ phục vụ nghiệm thu; game thông thường dùng input của người chơi.
- Telemetry vị trí/tốc độ/thời gian không lưu trong React state. Rapier chạy fixed-step 60 Hz, HUD ghi DOM qua ref 30 Hz.
- Spline, đường, tường, checkpoint và grid đều sinh từ cùng nguồn dữ liệu trong `trackSpline.ts`.
- Logic lap/AI/spline/lifecycle có unit test Vitest. Số liệu và nghiệm thu thực: [docs/MILESTONES.md](docs/MILESTONES.md).
- [Lộ trình phát triển & nâng cấp](roadmap.md) · [Quyết định thiết kế](docs/DECISIONS.md) · [Nguồn tài nguyên](docs/CREDITS.md).

## Phạm vi

Không có multiplayer, garage/nâng cấp xe, thời tiết, bản đồ thứ hai hoặc bảng xếp hạng online.
