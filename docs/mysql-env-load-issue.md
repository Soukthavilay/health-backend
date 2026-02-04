# Tài liệu lỗi: MySQL `using password: NO` dù `.env` có `DB_PASSWORD`

## 1) Triệu chứng

- Backend chạy lên và log:

```text
MySQL connection failed: Access denied for user 'root'@'localhost' (using password: NO)
```

- Trong khi đó, bạn đăng nhập MySQL bằng CLI vẫn được:

```bash
mysql -u root -p
```

- File `.env` có cấu hình đúng:

```env
DB_USER=root
DB_PASSWORD=... (đã có)
```

## 2) Nguyên nhân gốc (Root cause)

Trong Node.js (ESM), **các `import` ở top-level được thực thi trước khi các dòng code bên dưới chạy**.

Trước khi sửa, `src/server.js` có dạng (rút gọn):

```js
import app from './app.js';
import dotenv from 'dotenv';

dotenv.config();
```

Vấn đề:

- `import app from './app.js'` được thực thi ngay khi file được load.
- `app.js` lại import routes -> controllers -> models -> `config/db.js`.
- `config/db.js` tạo pool MySQL bằng `process.env.DB_PASSWORD`.
- Nhưng tại thời điểm này, `dotenv.config()` **chưa chạy**, nên `process.env.DB_PASSWORD` = `undefined`.

Khi `mysql2` nhận `password: undefined` hoặc `password: ''`, MySQL sẽ báo:

- `using password: NO`

=> Do đó, backend báo Access denied dù `.env` thực tế có password.

## 3) Cách xác nhận nhanh

Nếu log báo `using password: NO` trong khi `.env` có `DB_PASSWORD`, gần như chắc chắn là:

- **dotenv chưa load trước khi import module DB**

Có thể kiểm tra bằng cách thêm tạm log trong `db.js`:

```js
console.log('DB_PASSWORD length:', (process.env.DB_PASSWORD || '').length)
```

Nếu ra `0` trong lúc bạn biết `.env` có password, thì đúng là lỗi import order.

## 4) Cách fix (đúng bản chất)

### 4.1) Nguyên tắc

- Phải chạy `dotenv.config(...)` **trước** khi import bất kỳ module nào đọc `process.env` (đặc biệt là `db.js`).

### 4.2) Fix thực tế đã áp dụng

Trong `src/server.js`, thay vì `import app from './app.js'` ở top-level, ta:

1. Load env trước.
2. Sau đó `dynamic import` `app.js` và `db.js`.

Ví dụ (rút gọn):

```js
dotenv.config(...);

(async () => {
  const { default: app } = await import('./app.js');
  const { testConnection } = await import('./config/db.js');
  await testConnection();
  app.listen(PORT);
})();
```

Cách này đảm bảo khi `db.js` chạy, `process.env.DB_PASSWORD` đã có giá trị.

## 5) Lưu ý liên quan trên macOS/Homebrew

### 5.1) Dùng socket để ổn định

Nếu MySQL chạy qua socket, nên set:

```env
DB_SOCKET_PATH=/tmp/mysql.sock
DB_HOST=127.0.0.1
DB_PORT=3306
```

`db.js` ưu tiên `DB_SOCKET_PATH` (nếu có), còn không sẽ fallback TCP.

### 5.2) Tránh để dấu nháy trong `.env`

Không nên viết:

```env
DB_SOCKET_PATH='/tmp/mysql.sock'
```

Nên viết:

```env
DB_SOCKET_PATH=/tmp/mysql.sock
```

(Trong code đã có xử lý cắt nháy để tránh lỗi, nhưng tốt nhất vẫn là viết đúng format.)

## 6) Kết quả mong đợi sau fix

Khi restart backend, log sẽ như:

```text
Connected to MySQL
Smart Health Assistant API running on port 4000
```

## 7) Checklist nếu vẫn lỗi

- **DB_PASSWORD đúng chưa?** (thử `mysql -u root -p` với đúng password)
- **DB_SOCKET_PATH đúng chưa?** (`ls -la /tmp/mysql.sock`)
- **User/host đúng chưa?** (`SELECT user,host,plugin FROM mysql.user WHERE user='root';`)
- **Backend có load đúng `.env` không?** (đảm bảo `dotenv.config({ path: ... })` trỏ đúng file)
