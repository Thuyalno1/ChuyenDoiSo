# 🚌 Ứng dụng Tour Tham quan bằng Xe buýt

Ứng dụng web tương tác cho phép tạo tour tham quan bằng xe buýt với AI hướng dẫn viên tiếng Việt.

## 🎯 Tính năng chính

- 🗺️ **Bản đồ tương tác** với Mapbox
- 📍 **Quản lý địa điểm** (thêm, sửa, xóa)
- 🚌 **Mô phỏng xe buýt** di chuyển theo tuyến đường
- 🎤 **AI giọng nói** tự động giới thiệu địa điểm
- 📱 **Giao diện responsive** thân thiện

## 📁 Cấu trúc thư mục

```
chuyendoisov2/
├── index.html              # Trang chính
├── script.js               # Logic ứng dụng
├── style.css               # Giao diện
├── image-manager.html      # Quản lý ảnh
├── images/                 # Thư mục chứa ảnh
│   ├── ho-hoan-kiem.jpg
│   ├── pho-co-ha-noi.jpg
│   ├── van-mieu.jpg
│   ├── quang-truong-ba-dinh.jpg
│   ├── bao-tang-dan-toc-hoc.jpg
│   └── ho-tay.jpg
└── README.md               # Hướng dẫn này
```

## 🚀 Cách sử dụng

### 1. Chạy ứng dụng
```bash
# Khởi động máy chủ cục bộ
python -m http.server 8000

# Truy cập ứng dụng
http://localhost:8000
```

### 2. Quản lý ảnh
- Truy cập `http://localhost:8000/image-manager.html`
- Tải lên ảnh mới cho các địa điểm
- Copy đường dẫn ảnh để sử dụng trong tour

### 3. Tạo tour
1. **Thêm địa điểm**: Điền thông tin và tọa độ
2. **Bắt đầu tour**: Nhấn nút "Bắt đầu hành trình"
3. **Cho phép vị trí**: Để lấy vị trí hiện tại
4. **Thưởng thức tour**: Xe buýt sẽ tự động di chuyển và AI sẽ giới thiệu

## 🖼️ Quản lý ảnh

### Thêm ảnh mới:
1. Mở `image-manager.html`
2. Chọn ảnh từ máy tính (JPG, PNG, GIF)
3. Tải lên và copy đường dẫn
4. Sử dụng đường dẫn trong form thêm địa điểm

### Định dạng ảnh khuyến nghị:
- **Kích thước**: 800x600px hoặc tương tự
- **Định dạng**: JPG, PNG
- **Dung lượng**: Dưới 5MB
- **Tên file**: Sử dụng tên tiếng Việt không dấu

## 🎤 Cấu hình giọng nói

Ứng dụng tự động tìm và sử dụng giọng tiếng Việt tốt nhất:
- Giọng Google Vietnamese
- Giọng Microsoft Vietnamese
- Fallback về giọng mặc định

## 🛠️ Tùy chỉnh

### Thay đổi địa điểm mặc định:
Chỉnh sửa mảng `locations` trong `script.js`:
```javascript
let locations = [
    {
        id: Date.now() + 1,
        name: "Tên địa điểm",
        coordinates: [kinh_do, vi_do],
        image: "images/ten-anh.jpg",
        description: "Mô tả địa điểm"
    }
];
```

### Thay đổi Mapbox token:
Cập nhật token trong `script.js`:
```javascript
mapboxgl.accessToken = 'YOUR_MAPBOX_TOKEN';
```

## 📱 Tính năng nâng cao

- **Tối ưu tuyến đường**: Tự động sắp xếp thứ tự tham quan
- **Cập nhật tuyến**: Nút "Cập nhật" để tối ưu lại
- **Popup thông minh**: Hiển thị ảnh và nút bỏ qua
- **Responsive design**: Hoạt động tốt trên mọi thiết bị

## 🔧 Khắc phục sự cố

### Ảnh không hiển thị:
- Kiểm tra đường dẫn ảnh trong thư mục `images/`
- Đảm bảo tên file không có ký tự đặc biệt
- Sử dụng định dạng JPG hoặc PNG

### Giọng nói không hoạt động:
- Cho phép microphone trong trình duyệt
- Thử nút "Test Giọng Nói"
- Kiểm tra console để xem thông báo lỗi

### Bản đồ không tải:
- Kiểm tra kết nối internet
- Xác minh Mapbox token hợp lệ
- Thử refresh trang

## 📞 Hỗ trợ

Nếu gặp vấn đề, hãy kiểm tra:
1. Console của trình duyệt (F12)
2. Kết nối internet
3. Quyền truy cập vị trí và microphone

---

**Chúc bạn có những trải nghiệm tour tuyệt vời! 🎉**
