# Quyết định triển khai

- 2026-11-15: Tuân thủ thứ tự M0 → M6. Không dùng bản né chướng ngại vật ở trao đổi trước.
- React 19 + React Three Fiber 9, pin toàn bộ dependency và commit lockfile. Cặp major theo tài liệu chính thức: https://r3f.docs.pmnd.rs/getting-started/installation.
- Toàn bộ mesh tự tạo; không tải asset bên ngoài. Đường đua phẳng, phong cách đường đua ven đồi buổi sáng.
- Sites được tạo ở lượt trước bị ngắt. Đã tìm lại đúng ID qua list_sites; không tạo trùng.
- M6: dùng Sites làm đích triển khai tích hợp nếu khả dụng thay vì yêu cầu tài khoản Vercel/Netlify. Có thể xuất dist sang hai dịch vụ đó.
- Kiểm chứng hiệu năng desktop và mobile phải ghi theo phép đo thực tế, không suy từ build thành công.

## M2: đường đua và nghiệm thu

- Road mesh CatmullRom khép kín; collider trimesh trên mặt đường, cuboid dưới đất. Tường hai bên dày 0,84 m, block nối chồng để không hở.
- Checkpoint dùng Rapier sensor, lọc theo ID xe và tích vô hướng vận tốc với tangent để bỏ đi ngược.
- Đường rộng 15 m, vai đường tới tường có off-road damping/cap riêng.
- SensorProbe chỉ tồn tại trong dev: collider kinematic đi theo spline để kiểm tra sự kiện sensor, không phải AI hoặc controller xe. Bài test xe tự lái đầy đủ thuộc M4.

### Kết nối kiểm thử local

- Trên Windows này, trình duyệt mở được http://127.0.0.1:5173; localhost từng timeout. Server dev cần quyền mạng ngoài sandbox.
- Vitest gặp EPERM khi đổi tên cache tạm trong sandbox Windows; chạy npm run test với quyền đã cấp để kiểm tra thực tế, không thay đổi logic test để bỏ qua.

## M3: game loop và UI

- Zustand chỉ lưu phase/countdown/lap/rank/runId. Telemetry tốc độ, vị trí, thời gian vẫn nằm ở runtime ngoài React; HUD cập nhật text/style qua ref bằng requestAnimationFrame.
- RaceDirector tăng thời gian ở fixed-step, khóa điều khiển ngoài racing. Start/replay/menu reset telemetry, lap, diagnostic và increment reset epoch cho rigid body.
- Bài lifecycle UI M3 dùng sensor probe ở dev cho đủ ba vòng, chỉ kiểm tra state/UI. M4 phải xác minh xe thật với controller chung.
- Phong cách UI: APEX, xanh lime và xanh rừng, một đường đua Alpine Circuit. Không thêm garage, multiplayer, leaderboard online hoặc bản đồ khác.

- Nghiệm thu hiệu năng M3: so sánh bật/tắt HUD trong cùng scene và coi chênh dưới 5% là sai số/chi phí không đáng kể của phép đo dev. Số liệu thật ghi trong MILESTONES; mục tiêu 60 FPS vẫn phải kiểm ở M5. HUD refresh 30 Hz, không ghi DOM khi không thay đổi.

## M4: AI và thứ hạng

- 3 AI dùng cùng useCarController/Rapier box collider/CCD như người chơi; chỉ nguồn DriveInput khác nhau.
- Pure pursuit, look-ahead theo tốc độ, giảm target speed theo độ cong. Target speed khác nhau 25/28/31 m/s trước giảm ga khi vào cua.
- Sai số lái nhỏ dùng noise sin xác định theo thời gian/ID để các bài nghiệm thu có thể lặp lại; không dùng Math.random mỗi frame.
- Tránh xe phía trước bằng dịch lane giới hạn. Kẹt hơn 3 giây thì hồi về checkpoint hợp lệ trước đó, không tự tặng checkpoint/lap.
- R cũng đưa người chơi về checkpoint đã qua gần nhất; không dịch ra phía trước để cắt vòng.
- AI tiếp tục đua khi người chơi đã về đích để có đủ kết quả cả bốn xe. Xếp hạng finisher theo thời gian, xe còn đua theo checkpoint hợp lệ + tiến độ dọc spline.
- Chế độ autoDrive chỉ dành cho debug/test ở dev; luồng chơi bình thường vẫn do bàn phím điều khiển.

### Điều chỉnh dựa trên chạy thật M4

- Kiểm tra radius spline phát hiện độ cong cực đại 0,08566 m^-1 ở đoạn S cũ; bổ sung giới hạn hồi quy 0,08 để bán kính cua lớn hơn 12,5 m cho bề rộng đường 15 m.
- Làm mượt hai điểm ở nửa trên đường đua. Đường vẫn là một map duy nhất, chiều dài tính lại từ spline (~462 m).
- Pure pursuit bù đáp ứng angular damping 1,2x, look-ahead ngắn hơn và dự báo curvature cả đoạn hiện tại–look-ahead lẫn đoạn tiếp theo. Giảm lệch lane ở cua, giảm ga theo sai lệch hướng lớn.

### Công cụ tích hợp M4

- QAAccelerator chỉ có ở bản dev, dùng useRapier().step(1/60) để chạy thêm bước vật lý. Tất cả callback controller và sensor vẫn chạy như gameplay thường, không đặt vị trí theo spline và không tự cộng lap.
- Hai bài nhanh/chậm chọn input tự lái cho xe người chơi, giữ nguyên rigid body và controller. Game bình thường không bật autoDrive hoặc QAAccelerator.
- Tốc độ mô phỏng tăng không dùng để nghiệm thu FPS; phép đo FPS dùng game bình thường 1x.
- Bài chạy 1x sau chỉnh spline trước chỉnh tránh xe đã cho cả 3 AI hoàn thành 3 lap, không reset, độ lệch lớn nhất 5,93 m; thời gian các xe AI 134,77 / 160,82 / 215,25 s. Bài sau kiểm tra thêm khả năng thắng/thua và tách lane khi vượt.

- Sửa hồi quy phát hiện ở bài 4 xe: rigid body đã về đích vẫn chắn vạch đích, khiến xe còn đua bị kẹt. Khi hoàn thành, body được disable khỏi physics; mesh AI ẩn đi. Reset/replay enable lại body. Xe người chơi vẫn hiển thị ở màn kết quả.

### Checkpoint ổn định khi va chạm

- Bài 4 xe phát hiện sensor-enter với vận tốc tức thời có thể bỏ sót checkpoint do xung va chạm đổi dấu vận tốc đúng lúc đầu xe chạm sensor.
- Sửa thành sensor proximity + kiểm tra đoạn chuyển động tâm xe cắt mặt phẳng checkpoint theo chiều thuận và trong bề rộng sensor. Giữ hai đầu đoạn chuyển động sau mỗi fixed-step, xử lý cả tại bước vật lý lẫn sự kiện enter. Teleport/reset bỏ qua đoạn nhảy.
- Thêm test forward crossing, reverse, bounce trước vạch và đi ngoài bề rộng sensor. Checkpoint vẫn phải theo thứ tự, không dùng khoảng cách spline để tặng lap.
- Tránh xe bỏ qua finisher, chỉ vượt ở đoạn thẳng và giữ khoảng cách ở cua. Thêm test hồi quy cả hai trường hợp.

- Bổ sung fallback hình học cho checkpoint ở mỗi fixed-step, không phụ thuộc số sự kiện enter được gộp giữa hai frame render. Collider sensor vẫn xác định cùng mặt phẳng/bề rộng, enter chỉ là đường xử lý bổ sung. Đây là kiểm tra chuyển động tâm xe thật, không dựa trên u để cộng vòng.

### Kết luận nguyên nhân kẹt đã xác minh bằng tích hợp

- Log contact tại từng lần recovery chỉ ra shape 6 (TriMesh) tĩnh, không có contact với xe khác. Các sửa cleanup finisher vẫn giữ để tránh chặn đường, nhưng lỗi kẹt còn lại là ghost contact ở cạnh nội bộ mặt đường.
- makeRoadShape (dùng chung trong scene và test) bật FIX_INTERNAL_EDGES | MERGE_DUPLICATE_VERTICES. Bài nhanh/chậm đều đạt 0 recovery sau sửa; không hạ tiêu chí hoặc tắt va chạm giữa xe.
- Tách stepVehicle khỏi React hook để test tích hợp chạy đúng lực/torque/grip/giới hạn tốc độ của gameplay, không sao chép công thức vào test. Báo cáo tự động ở .reports/ (gitignored).

## M5: đồ họa và âm thanh

- Dùng mesh tự tạo thay vì GLB: không có dependency asset/giấy phép bên ngoài và không cần Draco/Meshopt. Cây, đá, đồi, cột và curb dùng InstancedMesh.
- Khói/tia lửa pool 72 instance; vệt bánh vòng đệm 240 instance, reset khi đổi race epoch. Không phát sinh React state mỗi frame hoặc số mesh tăng vô hạn.
- Bloom nhẹ, sky khí quyển, shadow quanh xe, FOV tăng theo tốc độ. Camera menu nhìn bao quát đường đua; camera đua bám sau xe.
- Howler chỉ tạo/tải âm thanh khi có pointer/keyboard gesture, đáp ứng autoplay policy. Pitch động cơ theo tốc độ, drift theo phanh tay, impact theo collision, nhạc gốc và mute.
