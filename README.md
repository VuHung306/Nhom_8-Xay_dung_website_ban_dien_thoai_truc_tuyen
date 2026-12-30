# TechPhone - Nhóm 8

Website bán điện thoại trực tuyến.

## Cấu trúc chính

- `frontend/`: giao diện React + Vite.
- `backend/`: API Node.js + Express.
- `database/`: script SQL dành cho MySQL trong XAMPP.
- `docs/`: tài liệu API và sơ đồ dự án.

## Chạy MySQL bằng XAMPP

1. Mở XAMPP Control Panel và bấm **Start** ở dòng **MySQL**.
2. Mở `http://localhost/phpmyadmin`.
3. Chọn **Import**, tải file `database/database.sql` lên và chạy.
4. Sao chép `backend/.env.example` thành `backend/.env` nếu cần chỉnh cấu hình.

Cấu hình mặc định dùng MySQL XAMPP:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=techphone
```

## Chạy dự án

```powershell
cd backend
npm install
npm start
```

Mở terminal khác:

```powershell
cd frontend
npm install
npm run dev
```

Không tạo sẵn `node_modules`; thư mục này sẽ được sinh ra sau khi chạy `npm install`.

## Hiểu yêu cầu “gạch API trên bảng”

Mỗi thành viên nhận một hoặc vài endpoint trong `docs/api.md`. Người đó phải hoàn thiện cả truy vấn MySQL, route Backend và kiểm thử bằng Postman. Khi Postman trả kết quả đúng, nhóm báo thầy để gạch endpoint đó trên bảng. Ví dụ, `GET /products` phải trả về danh sách sản phẩm từ MySQL, không chỉ hiện một dòng chữ mẫu.
