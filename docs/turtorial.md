# Hướng dẫn Kiểm thử Chức năng Nhắn tin trên Postman

Tài liệu này hướng dẫn bạn cách kiểm thử các API nhắn tin và kết nối Socket.IO trong dự án hiện tại.

## 1. Chuẩn bị (Authentication)
Tất cả các API này đều yêu cầu đăng nhập. 
1. Gọi API đăng nhập (thường là `POST /api/v1/auth/login`).
2. Sao chép `token` từ phản hồi.
3. Trong các yêu cầu dưới đây, chuyển sang tab **Auth**, chọn **Bearer Token** và dán token vừa nhận được.

---

## 2. Các API REST (HTTP)

### 2.1. Lấy Lịch sử Chat (GET /api/v1/messages/:userID)
**Mục đích:** Xem lại tin nhắn giữa bạn và một người dùng cụ thể.
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/messages/65f123abc456...` (Thay thế bằng ID của người bạn nhắn tin cùng).
- **Phản hồi:** Trả về một mảng danh sách các tin nhắn đã gửi/nhận, sắp xếp theo thời gian tăng dần.

### 2.2. Gửi Tin nhắn - Chỉ Văn bản (POST /api/v1/messages)
**Mục đích:** Gửi tin nhắn dạng text.
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/v1/messages`
- **Body:** Chọn `form-data` hoặc `x-www-form-urlencoded`.
- **Fields:**
  - `to`: ID người nhận.
  - `text`: Nội dung tin nhắn (ví dụ: "Chào bạn nhé!").

### 2.3. Gửi Tin nhắn - Kèm theo File (POST /api/v1/messages)
**Mục đích:** Gửi tin nhắn dạng file.
- **Method:** `POST`
- **URL:** `http://localhost:3000/api/v1/messages`
- **Body:** Chọn `form-data`.
- **Fields:**
  - `to`: ID người nhận.
  - `file`: Chọn kiểu `file` trong phần `Key` và tải tệp tin lên từ máy tính.
- **Lưu ý:** Khi có file, field `text` sẽ không bắt buộc và sẽ được thay thế bằng đường dẫn/tên file tự động.

### 2.4. Lấy Danh sách Tóm tắt (GET /api/v1/messages)
**Mục đích:** Lấy danh sách các cuộc trò chuyện gần nhất và tin nhắn cuối cùng của mỗi cuộc.
- **Method:** `GET`
- **URL:** `http://localhost:3000/api/v1/messages`
- **Phản hồi:** Một danh sách các đối tượng chứa thông tin đối tác (`partner`) và nội dung tin nhắn mới nhất (`lastMessage`).

---

## 3. Kiểm thử Socket.IO trên Postman

Postman hiện đã hỗ trợ trực tiếp kiểm thử WebSocket/Socket.IO. Thực hiện theo các bước sau:

### Bước 1: Tạo Request mới
- Chọn **New** -> **Socket.IO**.
- Trong URL, nhập: `http://localhost:3000`.

### Bước 2: Đăng ký User (Register)
Sau khi nhấn **Connect**, bạn phải đăng ký User ID của mình để hệ thống biết bạn đang online.
- Trong tab **Message** -> Chọn event là `register`.
- Nội dung (JSON): ` "65eabb12345..." ` (Điền User ID của chính bạn).
- Nhấn **Send**.

### Bước 3: Nhận tin nhắn thời gian thực
- Để kiểm tra việc nhận tin nhắn: Hãy để Postman đang kết nối (Connected).
- Từ một tài khoản khác (hoặc tab Postman khác), thực hiện gửi tin nhắn tới tài khoản đang online thông qua API **POST /api/v1/messages** ở mục 2.2 bên trên.
- Quay lại tab Socket.IO của Postman: Bạn sẽ thấy sự kiện `receive_message` xuất hiện trong bảng điều khiển phía dưới kèm theo nội dung tin nhắn.

---
**Lưu ý quan trọng:** Để các chức năng này hoạt động, hãy đảm bảo server đang chạy (`npm start`) và cơ sở dữ liệu MongoDB đã kết nối thành công.
