# Nguồn tài nguyên

Xe, mặt đường, cây cối, cột, biển báo và đồ họa UI: hình khối và mã tự tạo trong dự án. Không sử dụng mô hình hoặc texture của bên thứ ba.

## Tài nguyên tự tạo M5

- Mesh xe coupe low-poly, cabin, cánh gió, đường đua, curb, cổng đích, biển hiệu, cây, đá, đồi và UI: tạo bằng mã trong dự án.
- Logo/texture biển APEX: vẽ bằng CanvasTexture từ hình học/chữ hệ thống, không dùng hình tải từ mạng.
- engine.wav, drift.wav, impact.wav, beep.wav, music.wav, boost.wav, pad.wav: tổng hợp hoàn toàn bằng scripts/generate-audio.mjs, gồm nhạc nền gốc; không dùng sample hoặc bài nhạc bên thứ ba.
- Không có .glb, texture hoặc font tải ngoài; Draco/Meshopt không áp dụng cho các mesh code này.
