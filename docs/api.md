# API Backend nhóm 8

Mỗi API dưới đây là một phần việc độc lập. Làm xong phải chạy thử trên Postman, nhận được response đúng thì mới gạch API đó trên bảng của thầy.

| Method | Endpoint | Phụ trách |
| --- | --- | --- |
| POST | `/register` | Tú |
| POST | `/login` | Tú |
| GET | `/products` | Hưng |
| GET | `/products/:id` | Hưng |
| POST | `/products` | Ngọc Hưng |
| PUT | `/products/:id` | Ngọc Hưng |
| DELETE | `/products/:id` | Ngọc Hưng |
| GET | `/cart` | Kiên |
| POST | `/cart` | Kiên |
| DELETE | `/cart/:id` | Kiên |
| POST | `/orders` | Minh |
| GET | `/orders` | Minh |
| POST | `/orders/:id/pay` | Minh |

## Thứ tự chạy thử trên Postman

1. `POST /register` để tạo tài khoản.
2. `POST /login` để lấy `token`. Với các API cần đăng nhập, chọn **Authorization > Bearer Token** và dán token vào.
3. Hưng chạy `GET /products` và `GET /products/:id`.
4. Kiên chạy `POST /cart`, sau đó `GET /cart` và `DELETE /cart/:id`.
5. Minh chạy `POST /orders`, `GET /orders` và `POST /orders/:id/pay`.
6. Ngọc Hưng chạy API thêm/sửa/xóa sản phẩm. Các API này cần tài khoản có `role = admin`; có thể đăng ký trước rồi đổi role trong phpMyAdmin:

```sql
UPDATE users SET role = 'admin' WHERE email = 'email-cua-ban@example.com';
```

## Ví dụ body

### `POST /register`

```json
{
  "name": "Nguyen Van A",
  "email": "a@example.com",
  "password": "123456"
}
```

### `POST /products`

```json
{
  "name": "iPhone 17",
  "brand": "Apple",
  "price": 25000000,
  "quantity": 10,
  "description": "Điện thoại demo"
}
```

### `POST /cart`

```json
{
  "product_id": 1,
  "quantity": 1
}
```

### `POST /orders`

```json
{
  "shipping_name": "Nguyen Van A",
  "shipping_phone": "0900000000",
  "shipping_address": "Ha Noi",
  "payment_method": "COD"
}
```
