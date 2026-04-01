# Tài liệu Mô tả Chức năng Nhắn tin (Socket.IO & REST API)

Tài liệu này mô tả cách triển khai chức năng nhắn tin giữa 2 người dùng (P2P Chat) dựa trên cấu trúc dự án hiện tại.

## 1. Thành phần Công nghệ
- **Backend:** Node.js, Express.
- **Real-time:** Socket.IO.
- **Database:** MongoDB (Mongoose) với `Message` schema đã tạo.
- **Authentication:** JWT (Sử dụng `authHandler.js` trung gian).

## 2. Thiết lập Socket.IO (Server-side)
Tích hợp vào `bin/www` để quản lý các kết nối:
- Duy trì một `Map` (hoặc Object) để ánh xạ `UserID` với `SocketID` hiện tại.
- **Sự kiện `connection`:** Khi user kết nối, lưu `UserID` (từ token) ứng với `SocketID`.
- **Sự kiện `disconnect`:** Xóa mapping khi user ngắt kết nối.

## 3. Chi tiết các Chức năng (REST API & Socket)

### 3.1. Lấy lịch sử trò chuyện (GET /api/v1/messages/:userID)
**Mô tả:** Lấy toàn bộ tin nhắn qua lại giữa Người dùng hiện tại (`auth`) và Người dùng mục tiêu (`userID`).
- **Logic:** Tìm trong MongoDB các bản ghi thỏa mãn đồng thời:
  - `(from: currentUserID AND to: targetUserID)` OR `(from: targetUserID AND to: currentUserID)`
- **Sắp xếp:** Theo thời gian tăng dần (`createdAt: 1`).

### 3.2. Gửi tin nhắn mới (POST /api/v1/messages)
**Mô tả:** Người dùng gửi tin nhắn văn bản hoặc file.
- **Input:** `to` (ID người nhận), `text` (nội dung hoặc path file), `file` (optional).
- **Xử lý:**
  - Nếu có `req.file`: `messageContent.type = "file"`, `messageContent.text = path`.
  - Nếu không có file: `messageContent.type = "text"`, `messageContent.text = content`.
- **Lưu trữ:** Tạo bản ghi mới vào DB.
- **Real-time:** 
  - Server tìm `SocketID` của người nhận (`to`). 
  - Nếu người nhận đang online, gửi sự kiện `receive_message` chứa dữ liệu tin nhắn vừa tạo.

### 3.3. Lấy danh sách cuộc hội thoại (GET /api/v1/messages)
**Mô tả:** Lấy danh sách các user mà người dùng hiện tại đã từng nhắn tin, cùng với tin nhắn cuối cùng của mỗi cuộc hội thoại.
- **Logic (Aggregation):**
  - `$match`: Tìm tất cả tin nhắn mà `from` hoặc `to` là `currentUserID`.
  - `$sort`: Sắp xếp theo `createdAt` giảm dần.
  - `$group`: Nhóm theo cặp người dùng (dùng logic gộp `id1` & `id2` thành một khóa duy nhất).
  - `$limit`: Lấy tin nhắn đầu tiên (mới nhất) của mỗi nhóm.
- **Kết quả:** Trả về danh sách user và nội dung tin nhắn cuối cùng + thời gian.

## 4. Quy trình luồng dữ liệu (Data Flow)
1. **Client A** gọi API POST để gửi tin nhắn (và upload file nếu có).
2. **Server** lưu vào DB thành công.
3. **Server** kiểm tra Client B có đang kết nối Socket không.
4. Nếu **Client B** online: Server `io.to(socketB_id).emit('receive_message', newMessage)`.
5. **Client A** nhận phản hồi từ API và hiển thị tin nhắn lên giao diện.

## 5. Cấu trúc thư mục đề xuất
- `routes/messages.js`: Định nghĩa các endpoint REST.
- `controllers/messages.js`: Xử lý logic truy vấn DB.
- `socket/socketHandler.js` (Tùy chọn): Tách biệt logic quản lý sự kiện socket để giữ `bin/www` sạch sẽ.
