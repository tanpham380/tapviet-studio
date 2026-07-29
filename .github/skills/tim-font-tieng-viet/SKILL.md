---
name: tim-font-tieng-viet
description: >-
  Use when: tìm kiếm, đánh giá, kiểm tra font chữ tiếng Việt chuẩn — đặc biệt
  là font tập viết tiểu học (HP001) và font hỗ trợ tiếng Việt cho web.
  Covers: nguồn font Việt Nam, kiểm tra dấu thanh/dấu mũ, cách khai báo
  @font-face đúng chuẩn, quy tắc đặt tên và tổ chức font.
user-invocable: true
---

# Tìm Font Tiếng Việt Chuẩn

## Mục đích

Skill này giúp tra cứu, tìm kiếm và xác thực font chữ hỗ trợ tiếng Việt đầy đủ — phục vụ cho dự án **TapViet Studio** (vở tập viết ô ly tiểu học) và các dự án web cần font tiếng Việt.

## Khi nào dùng

- Cần tìm font tập viết tiểu học thay thế/bổ sung cho bộ HP001
- Cần kiểm tra một font có hỗ trợ tiếng Việt đầy đủ không
- Cần font Google Fonts có hỗ trợ tiếng Việt (subset vietnamese)
- Cần tìm font từ kho font Việt Nam (fonts.vn, fontviethoa.com, vntype.net)
- Cần khai báo `@font-face` cho font tiếng Việt đúng cách
- Nghi ngờ font bị thiếu dấu hoặc lỗi render tiếng Việt

## Quy trình

### Bước 1: Xác định nhu cầu

Xác định loại font cần tìm:

| Loại font | Mục đích | Gợi ý tìm kiếm |
|-----------|----------|----------------|
| **Tập viết tiểu học** | Vở ô ly, luyện chữ | HP001 (đã có), font chữ viết tay |
| **Chữ đẹp (cursive)** | Tiêu đề, trang trí | Google Fonts với subset=vietnamese |
| **Sans-serif** | Nội dung web chính | Inter, Nunito, Plus Jakarta Sans |
| **Serif** | Văn bản trang trọng | Noto Serif, Playfair Display |
| **Monospace** | Code, bảng biểu | JetBrains Mono, Fira Code |

### Bước 2: Tìm kiếm font

Ưu tiên theo thứ tự:

1. **Font HP001 (ưu tiên số 1)** — Đã có sẵn trong `assets/fonts/`, chuẩn Bộ GD cho tập viết
   - Dùng `file_search` hoặc `list_dir` để xem danh sách font hiện có
   - Các biến thể: 4 hàng / 5 hàng, thường / đậm / thanh đậm / đậm nét

2. **Google Fonts** — Tra cứu bằng `fetch_webpage` hoặc truy cập fonts.google.com
   - Luôn dùng `&subset=vietnamese` hoặc `&display=swap` khi nhúng
   - Kiểm tra các ký tự tiếng Việt trên trang preview của Google Fonts

3. **Kho font Việt Nam** — Tra cứu qua `fetch_webpage`:
   - `fonts.vn` — Kho font Việt đa dạng, có font tập viết
   - `fontviethoa.com` — Font chữ đẹp, font hoa văn
   - `vntype.net` — Font Việt chuyên nghiệp
   - `dafont.com` (lọc Vietnamese) — Font quốc tế

4. **Font hệ thống** — Arial, Tahoma, Times New Roman (có sẵn trên máy)

### Bước 3: Kiểm tra font có hỗ trợ tiếng Việt không

Dùng bộ ký tự kiểm tra:

```
Chữ thường có dấu: ắ, ằ, ẵ, ẫ, ậ, é, è, ẻ, ẽ, ẹ, í, ì, ĩ, ị, ó, ò, ỏ, õ, ọ, ú, ù, ủ, ũ, ụ, ý, ỳ, ỷ, ỹ, ỵ
Chữ có mũ: ă, â, ê, ô, ơ, ư
Chữ đặc biệt: đ
Chữ hoa tương ứng: Ắ, Ằ, Ẳ, Ẵ, Ậ, Đ, Ê, Ô, Ơ, Ư
```

Cách kiểm tra:
- Nếu font từ Google Fonts: xem bảng "Glyphs" trên trang font để biết có Latin Extended Extra hay không
- Nếu font tải về: dùng `fetch_webpage` tìm thông tin về bộ ký tự hỗ trợ
- Nếu có file font: kiểm tra tên file có chứa "Viet", "VN" hoặc mô tả có "Vietnamese" không

### Bước 4: Khai báo font trong dự án

Khi thêm font mới vào TapViet Studio:

```css
@font-face {
  font-family: 'Tên Font';
  src: url('assets/fonts/ten-font.ttf') format('truetype');
  font-display: swap;  /* BẮT BUỘC: hiển thị font dự phòng khi chưa tải xong */
}
```

**Quy tắc:**
- Mỗi `@font-face` chỉ chứa **1 file `url()` duy nhất** — tránh CORS và tăng tốc
- Luôn dùng `font-display: swap`
- Font file đặt trong thư mục `assets/fonts/`
- Dùng `format('truetype')` cho .ttf, `format('woff2')` cho .woff2
- Sau khi thêm font mới, cần cập nhật:
  - Danh sách trong `loadAllFonts()` (JS)
  - Danh sách trong `<select id="font-family-select">` (HTML)
  - Kiểm tra font hoạt động trên Chrome, Edge, Firefox

### Bước 5: Kiểm tra sau khi thêm

1. Mở `index.html` trong trình duyệt
2. Chọn font vừa thêm từ dropdown
3. Gõ thử các ký tự: **ắ, đ, ê, ô, ơ, ư** — xem có hiển thị đúng không
4. In thử (Print) với background graphics — kiểm tra font có render đúng trên SVG không
5. Nếu font bị lỗi hiển thị → quay lại Bước 3 kiểm tra lại

## Tài liệu tham khảo

- [Instructions dự án](../instructions/tapviet-studio.instructions.md) — Chi tiết quy chuẩn từng font HP001

## Lưu ý

- **Font HP001 là font chính** — không thay thế bằng font khác trừ khi có lý do đặc biệt
- Font tập viết phải đúng tỷ lệ ô ly (1 chữ cái = X ô ly chiều cao theo Bộ GD)
- Khi tìm font thay thế cho HP001, ưu tiên font cursive (chữ viết tay) để giữ tính tự nhiên
- Một số font Google Fonts hỗ trợ Vietnamese nhưng có thể thiếu dấu thanh hiếm (ví dụ: ẵ, ẫ). Luôn kiểm tra kỹ trước khi dùng.
