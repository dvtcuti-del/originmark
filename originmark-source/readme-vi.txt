OriginMark — Hồ sơ chứng thực bản quyền hình ảnh
================================================

Bản build sẵn: thư mục dist/ (đưa lên bất kỳ hosting tĩnh nào là chạy).
Bản mã nguồn: src/, public/, index.html, package.json...

Chạy tại máy:
  npm install
  npm run dev        # phát triển
  npm run build      # xuất dist/

Đăng nhập cổng quản trị (#/admin):  admin / origin2026
  - Vai trò: admin (toàn quyền) và editor (chỉ sửa hồ sơ)
  - Tab: Hồ sơ · Người dùng · Cấu hình

Chức năng:
  - Tra cứu theo dấu vân tay SHA-256 (đầy đủ / có gạch nối / tiền tố hex ≥ 6 ký tự)
  - Cấp hồ sơ từ ảnh: băm ngay trên máy, không tải bản gốc lên máy chủ
  - Trang chứng nhận in được ra PDF, có mã QR trỏ tới liên kết xác minh
  - Sổ đăng ký công khai, hồ sơ provenance #/registry/<số đăng ký>
  - Hiệu chỉnh hồ sơ, quản trị người dùng

Lưu ý: bản này lưu dữ liệu trong trình duyệt (localStorage) để chạy tĩnh,
nên hồ sơ bạn tạo chỉ thấy trên đúng máy/trình duyệt đó.
