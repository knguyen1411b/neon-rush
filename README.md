<div align="center">

# NEON RUSH

**Drift qua khúc cua. Nạp Nitro. Chạm vạch đích.**

Game đua xe arcade 3D ngay trên trình duyệt, với giao diện tiếng Việt.

### [Chơi ngay ↗](https://neon-rush-vn.vercel.app)

[Tính năng](#tính-năng) · [Ảnh chụp](#ảnh-chụp-màn-hình) · [Cài đặt](#chạy-trên-máy) · [Điều khiển](#điều-khiển)

![Màn hình chính Neon Rush với đường đua phát sáng trong đêm](docs/screenshots/menu.webp)

**2 đường đua · 3 mẫu xe · 3 vòng đua · 4 tay đua**

</div>

## Tính năng

- **Đua với 3 đối thủ AI:** chọn độ khó Dễ, Vừa hoặc Khó; theo dõi vị trí và tiến độ trên minimap.
- **Hai đường đua:** Alpine Circuit ven đồi và Downtown Circuit giữa thành phố cyberpunk.
- **Gara xe:** Apex GT cân bằng, Neon Phantom thiên về drift và Titan Muscle mạnh về tốc độ; mỗi xe có thông số và bảng màu riêng.
- **Drift & Nitro:** drift để nạp năng lượng, kích hoạt Nitro hoặc cán qua Boost Pads để bứt tốc.
- **Đổi góc nhìn:** camera bám đuôi, nắp capo và bám gần; chuyển giữa phong cách Đêm Neon và Ngày Alpine.
- **Kỷ lục cá nhân:** lưu thành tích theo đường đua trong trình duyệt qua `localStorage`.
- **Nhiều cách điều khiển:** bàn phím, gamepad và nút cảm ứng trên thiết bị hỗ trợ touch.
- **Âm thanh tự tạo:** tiếng động cơ, drift, va chạm, tăng tốc và nhạc nền.

## Ảnh chụp màn hình

| Trên đường đua | Gara & tùy biến xe |
| :---: | :---: |
| ![Cuộc đua Neon Rush với HUD, thứ hạng và minimap](docs/screenshots/racing.webp) | ![Gara chọn xe và màu sơn](docs/screenshots/garage.webp) |

Ảnh chụp trực tiếp từ game, không dùng hình minh họa dựng sẵn.

## Chạy trên máy

Yêu cầu **Node.js 22.12+** và **pnpm 10+**, cùng trình duyệt hỗ trợ WebGL 2.

```sh
git clone https://github.com/knguyen1411b/neon-rush.git
cd neon-rush
pnpm install --frozen-lockfile
pnpm dev
```

Mở địa chỉ Vite hiển thị trong terminal, thường là `http://127.0.0.1:5173`.

## Điều khiển

| Thao tác | Bàn phím | Gamepad chuẩn Xbox |
| --- | --- | --- |
| Tăng ga | W / ↑ | RT |
| Phanh / lùi | S / ↓ | LT |
| Lái | A, D / ←, → | Cần trái / D-pad |
| Phanh tay / drift | Space | B / RB |
| Nitro | Shift / N | LB / A khi giữ ga |
| Đổi camera | C | Y |
| Về checkpoint gần nhất | R | Back / Start |

Chọn xe, màu sơn, đường đua và độ khó rồi bấm **BẮT ĐẦU ĐUA**. Sau đếm ngược 3–2–1, hoàn thành 3 vòng qua các checkpoint theo thứ tự để về đích. Nút **R** đưa xe về checkpoint đã qua, không cộng vòng.

> [!TIP]
> Bấm nút đổi theme ở góc trên để chuyển giữa Đêm Neon và Ngày Alpine. Âm thanh bắt đầu sau thao tác đầu tiên trên trang; có thể bật/tắt ngay trên thanh đầu trang.

## Phát triển

| Lệnh | Mục đích |
| --- | --- |
| `pnpm dev` | Chạy máy chủ phát triển |
| `pnpm test` | Chạy unit test và kiểm thử tích hợp vật lý |
| `pnpm lint` | Kiểm tra ESLint, không chấp nhận warning |
| `pnpm build` | Kiểm tra TypeScript và tạo bản production trong `dist/` |
| `pnpm exec vite preview` | Xem thử bản production sau khi build |
| `pnpm format` | Định dạng mã nguồn và tài liệu |

**Công nghệ:** React 19 · TypeScript · Three.js / React Three Fiber · Rapier · Zustand · Howler · Vite · Vitest.

```text
src/
├── components/    Xe, AI, đường đua, cảnh quan và camera
├── core/          Vật lý xe, vòng đua, trạng thái và kỷ lục
├── hooks/         Input bàn phím / gamepad và âm thanh
└── ui/            Menu, gara, HUD, minimap và kết quả
public/audio/      Âm thanh tổng hợp của game
scripts/           Công cụ tạo âm thanh
docs/              Ảnh chụp, nguồn tài nguyên và lịch sử kỹ thuật
```

- Thông số lái và camera: [`src/core/constants.ts`](src/core/constants.ts).
- Cấu hình xe: [`src/core/cars.ts`](src/core/cars.ts); đường đua: [`src/components/Track/tracks.ts`](src/components/Track/tracks.ts).
- Thêm `?debug` vào URL bản dev để mở Leva, telemetry và công cụ kiểm thử. AutoDrive chỉ phục vụ kiểm thử.
- Rapier chạy fixed-step 60 Hz; telemetry nằm ngoài React state, HUD cập nhật qua DOM ref ở 30 Hz.
- `dist/` cần được phục vụ qua HTTP bằng static hosting; không mở trực tiếp bằng `file://`.

Tài liệu thêm: [Nguồn tài nguyên](docs/CREDITS.md) · [Quyết định kỹ thuật bản APEX ban đầu](docs/DECISIONS.md) · [Nhật ký kiểm thử bản APEX ban đầu](docs/MILESTONES.md).

Game hiện chơi đơn; chưa có multiplayer hoặc bảng xếp hạng online. Kỷ lục lưu cục bộ, không đồng bộ giữa các thiết bị.
