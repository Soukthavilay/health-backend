# Smart Health Assistant - Backend

## Yêu cầu

- Node.js (khuyến nghị 18+)
- MySQL (khuyến nghị 8.0+)

## Cài đặt

```bash
npm install
```

## Cấu hình môi trường (.env)

Backend đọc file `.env` tại `backend/.env`.

Tạo file `backend/.env` với nội dung mẫu:

```env
PORT=4000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=smart_health

# JWT
JWT_SECRET=your_secret_key

# Optional (nếu dùng socket MySQL)
# DB_SOCKET_PATH=/path/to/mysql.sock
```

## Migrate Database

Các file migration nằm tại:

```
backend/sql/migrations/
  001_group1_core_features.sql
  002_group2_enhanced_features.sql
  003_group3_advanced_features.sql
```

### 1) Tạo database (nếu chưa có)

Đăng nhập MySQL và tạo DB:

```sql
CREATE DATABASE IF NOT EXISTS smart_health CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2) Chạy migration theo thứ tự

Chạy lần lượt 3 file SQL theo thứ tự tăng dần.

Ví dụ (macOS/Linux):

```bash
mysql -u root -p smart_health < sql/migrations/001_group1_core_features.sql
mysql -u root -p smart_health < sql/migrations/002_group2_enhanced_features.sql
mysql -u root -p smart_health < sql/migrations/003_group3_advanced_features.sql
```

Ghi chú:

- Nếu bạn dùng user/password khác, thay `root` và/hoặc thêm `-h` `-P` tương ứng.
- Nếu có bảng đã tồn tại, một số lệnh có thể báo lỗi “already exists”. Đây là bình thường nếu DB đã được migrate trước đó.

## Chạy backend

### Dev (nodemon)

```bash
npm run dev
```

### Production

```bash
npm start
```

Mặc định server chạy tại:

- `http://localhost:4000`
- Healthcheck: `GET /health`

## Troubleshooting

### Không kết nối được MySQL

- Kiểm tra `DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/DB_NAME` trong `.env`
- Kiểm tra MySQL đang chạy

### Mobile gọi API không được

- Đảm bảo backend chạy port `4000`
- Nếu test trên điện thoại thật, cần dùng IP LAN của máy chạy backend, ví dụ:
  - `EXPO_PUBLIC_API_BASE_URL=http://192.168.x.x:4000/api`
