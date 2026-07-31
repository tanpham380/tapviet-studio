---
description: >-
  Use when working on TapViet Studio — tạo vở tập viết ô ly tiểu học.
  Covers: quy chuẩn chữ viết Bộ GD, font tiếng Việt chuẩn, nội dung
  Tiếng Việt tiểu học, in ấn/xuất PDF. Áp dụng cho index.html,
  JS logic, và các file tài nguyên font/stylesheet.
applyTo: "**/*.html, **/*.js, **/*.css, **/*.ttf"
name: "TapViet Studio — Quy chuẩn Tiểu học & Font tiếng Việt"
---

# TapViet Studio — Hướng dẫn cho Agent

## 0. Cấu trúc dự án

```
tapviet-studio/
├── assets/
│   ├── css/
│   │   └── style.css          # Tuỳ chỉnh giao diện
│   ├── js/
│   │   ├── state.js           # Biến toàn cục + DOM refs
│   │   ├── fonts-config.js    # FONT_REGISTRY — đăng ký mọi font tập trung
│   │   ├── utils.js           # Hàm tiện ích (getTextWidth)
│   │   ├── guideline.js       # Nội dung bảng chiều cao chữ
│   │   ├── print.js           # In ấn (printPage)
│   │   ├── font.js            # Load font + cỡ chữ (đọc từ FONT_REGISTRY)
│   │   ├── zoom.js            # Thu phóng + auto-fit
│   │   ├── grid.js            # Render khung ô ly + SVG text
│   │   ├── input.js           # Nhập liệu tương tác
│   │   └── main.js            # Khởi tạo
│   └── fonts/
│       ├── HP001-4-hang-*.ttf     # Font HP001 4 hàng (cỡ nhỏ)
│       ├── HP001-5-hang-*.ttf     # Font HP001 5 hàng (cỡ to)
│       ├── UNITapviet_0_ly.ttf    # UNI Tap Viet (không ô ly)
│       └── UNITapviet_5_ly.ttf    # UNI Tap Viet (kẻ sẵn 5 ô ly trong glyph)
├── index.html                 # Entry point — HTML + gọi assets
├── .github/
│   ├── instructions/           # Agent instructions
│   └── skills/                 # Agent skills
└── README.md
```

> **Quy tắc:** Mọi đường dẫn phải là **relative** (không dùng `/` đầu). GitLab Pages không hỗ trợ SPA routing.

---

## 1. Quy chuẩn Chữ viết Bộ Giáo dục (BGD) — Cấp Tiểu học

### Chiều cao chữ cái — Hai cỡ chữ theo từng giai đoạn

Khác với suy nghĩ thông thường, "chữ 2 ô ly" là **tên gọi của cỡ chữ to** dùng trong Học kỳ 1 lớp 1, không phải chiều cao riêng của một nhóm chữ nào. Toàn bộ tỷ lệ các con chữ sẽ thu nhỏ đúng một nửa khi chuyển sang cỡ chữ nhỏ.

---

#### 1. Cỡ chữ to ("chữ 2 ô ly") — Học kỳ 1 lớp 1

Dùng **vở 5 ô ly** để có đủ khoảng trống cho nét khuyết dài.

| Cao (ô ly) | Chữ cái | Ghi chú |
|------------|---------|---------|
| **2 ô ly** | a, ă, â, c, e, ê, i, m, n, o, ô, ơ, u, ư, v, x | Chữ cơ bản — chiếm đa số |
| **2.25 ô ly** | r, s | Cao hơn 2 ô ly một chút |
| **3 ô ly** | t | Nét ngang trên |
| **4 ô ly** | d, đ, p, q | Có nét sổ kéo xuống dưới baseline |
| **5 ô ly** | b, g, h, k, l, y | Nét khuyết trên/dưới — cần nhiều không gian |

> Vì nét khuyết dài 5 ô ly nên phải dùng vở 5 ô ly để tránh chạm dòng trên/dưới.

---

#### 2. Cỡ chữ nhỏ ("chữ 1 ô ly") — HK2 lớp 1 đến hết lớp 5

Tỷ lệ thu nhỏ đúng một nửa so với cỡ chữ to. Dùng **vở 4 ô ly**.

| Cao (ô ly) | Chữ cái | Ghi chú |
|------------|---------|---------|
| **1 ô ly** | a, ă, â, o, ô, ơ, e, ê, i, u, ư, c, n, m, v, x | Chữ cơ bản |
| **1.25 ô ly** | r, s | |
| **1.5 ô ly** | t | |
| **2 ô ly** | d, đ, p, q (và chữ số 0-9) | Nét sổ kéo xuống dưới baseline |
| **2.5 ô ly** | b, g, h, k, l, y | Nét khuyết |

> Đây là bảng tỷ lệ phổ biến nhất trên các vở tập viết hiện nay — cũng là bảng đang dùng trong giao diện TapViet Studio.

---

#### 3. Chữ hoa (cả hai cỡ)

| Cao (ô ly) | Chữ hoa |
|------------|---------|
| **2.5 ô ly** | Hầu hết chữ hoa (A, B, C, D, E, F... X) — tương đương nét khuyết cỡ nhỏ |
| **4 ô ly** | Y hoa, G hoa — nét khuyết hoa dài nhất |

> Ở cỡ chữ to, chữ hoa cao 2.5 × 2 = 5 ô ly (Y, G hoa cao 4 × 2 = 8 ô ly). Tuy nhiên, chữ hoa thường chỉ dạy từ lớp 2 trở lên (khi đã chuyển sang cỡ chữ nhỏ).

---

#### 4. Chiều rộng chữ cái (theo tỷ lệ ô ly, áp dụng cho cỡ chữ nhỏ)

| Rộng (ô ly) | Chữ cái |
|-------------|---------|
| **0.75 (3/4)** | n, p, u, v, y và các nét cong kín o, ô, ơ, c, e |
| **1.5** | m |
| **0.5 (1/2)** | i |

> Ở cỡ chữ to, nhân đôi các tỷ lệ trên (vd: o rộng 1.5 ô ly, m rộng 3 ô ly).

#### 5. Mối quan hệ giữa cỡ chữ to và cỡ chữ nhỏ

Cỡ chữ nhỏ = cỡ chữ to ÷ 2. Cụ thể:

| Chữ | Cỡ to (ô ly) | Cỡ nhỏ (ô ly) |
|-----|:-----------:|:------------:|
| a, ă, â, c, e, ê, i, m, n, o, ô, ơ, u, ư, v, x | **2** | **1** |
| r, s | **2.25** | **1.25** |
| t | **3** | **1.5** |
| d, đ, p, q | **4** | **2** |
| b, g, h, k, l, y | **5** | **2.5** |

> Khi xây dựng tính năng trong TapViet Studio, cần có toggle hoặc chế độ tự động nhân đôi/khuếch đại tỷ lệ khi chuyển giữa hai cỡ chữ.

### Kiểu lưới ô ly (Grid types)

- **4 ô ly (5 đường kẻ ngang):** Mặc định — dùng cho lớp 2-5, học sinh đã quen với tỷ lệ chữ
- **5 ô ly (6 đường kẻ ngang):** Tuỳ chọn — dùng cho vở tập viết lớp 1 (HK1), đường kẻ dày đặc giúp học sinh định vị chữ dễ hơn. Chỉ dùng kèm font 5 hàng.
- **Không hiện ô ly:** Chỉ hiện chữ (luyện viết nâng cao / kiểm tra)

### Đường kẻ và độ đậm

- **Đường đậm (chính):** Đường kẻ thứ 3 từ dưới lên (= baseline) — màu đậm nhất, làm điểm neo cho chữ
- **Đường phụ:** Các đường kẻ còn lại — có thể chọn chế độ: dotted, dashed, solid
- **Đường lề đỏ:** Đường dọc bên trái — đánh dấu lề đầu dòng (tích chọn mới hiện)

### Chế độ dòng kẻ & chữ mẫu

Các chế độ phải theo đúng chuẩn BGD:

| Chế độ | Mô tả |
|--------|-------|
| `model-trace` | Chữ mẫu đầu dòng + các ô ly trống + dòng tập đồ (nét đứt) — cho học sinh tô theo |
| `model-empty` | Chữ mẫu đầu dòng + lưới trống — học sinh tự viết (chuẩn BGD cho kiểm tra) |
| `trace-all` | Toàn bộ dòng là nét đứt — học sinh đồ toàn dòng |
| `solid-all` | Chữ viết thường nét liền — dùng cho văn bản mẫu, chép chính tả |

> Khi tạo chế độ `model-trace` và `trace-all`, nét đứt PHẢI dùng độ mờ phù hợp (pen trace: 0.3mm–0.5mm) để học sinh dễ đồ mà không lem mực.

### Cỡ chữ

- Font HP001 đã được thiết kế sẵn tỷ lệ theo đơn vị ô ly
- Hệ số nhân font (fontMultiplier) mặc định = 2.9 — điều chỉnh theo cellSize để đồng bộ
- Khi cellSize thay đổi, cần gọi `recalibrate()` để cập nhật font-size tương ứng

### Chuyển đổi cỡ chữ (toggle 1 ô ly / 2 ô ly)

Giao diện có ô chọn **Cỡ chữ** với 2 chế độ:

| Chế độ | Grid | Font | Áp dụng |
|--------|------|------|---------|
| **Cỡ nhỏ (1 ô ly)** | 4 ô ly | HP001 4 hàng | HK2 lớp 1 → hết lớp 5 |
| **Cỡ to (2 ô ly)** | 5 ô ly | HP001 5 hàng | HK1 lớp 1 |

Khi chuyển đổi:
- Hàm `updateFontSizeMode()` tự động đổi grid và font đồng thời
- Hàm `mapFontBetweenSizes(fontName, targetSize)` map font giữa 4 hàng ↔ 5 hàng, giữ nguyên kiểu chữ (thường/đậm/thanh đậm) nếu có sẵn
- Nếu font 4 hàng không có variant 5 hàng tương ứng (vd: "HP001 4 hàng thanh đậm chưa"), fallback về "HP001 5 hàng thường"
- Guideline sidebar tự động cập nhật bảng chiều cao tương ứng
- Người dùng cũng có thể đổi trực tiếp grid hoặc font — toggle tự cập nhật trạng thái


---

## 2. Font chữ tiếng Việt chuẩn

### Bộ font HP001 (dùng trong dự án)

Font HP001 là bộ font tập viết tiểu học phổ biến nhất Việt Nam, mô phỏng chữ viết tay theo chuẩn BGD. Các biến thể trong dự án:

| Font | Đặc điểm |
|------|----------|
| `HP001 5 hàng thường` | 5 ô ly, nét thường — dùng cho lớp 1 |
| `HP001 5 hàng đậm` | 5 ô ly, nét đậm — rõ nét hơn |
| `HP001 5 hàng thanh đậm` | 5 ô ly, nét thanh nét đậm — tạo độ mềm mại |
| `HP001 5 hàng đậm nét` | 5 ô ly, đậm toàn bộ nét — cho học sinh yếu |
| `HP001 4 hàng thường` | 4 ô ly, nét thường — lớp 2-5 |
| `HP001 4 hàng đậm` | 4 ô ly, nét đậm |
| `HP001 4 hàng thanh đậm` | 4 ô ly, thanh đậm |
| `HP001 4 hàng đậm nét` | 4 ô ly, đậm nét |
| `HP001 4 hàng thanh đậm chưa` | 4 ô ly, thanh đậm — bản chưa hoàn chỉnh (thử nghiệm) |
| `HP001 4 hàng đậm nét chưa` | 4 ô ly, đậm nét — bản chưa hoàn chỉnh (thử nghiệm) |
| `HP001 TD 4 hàng` | 4 ô ly — kiểu chữ thực dụng (thường dùng trong đề thi) |

> **Quy tắc đặt tên file font:** `HP001-{số_hàng}-hàng-{kiểu_chữ}.ttf` (ví dụ: `HP001-5-hang-thuong.ttf`)

### Cách tìm kiếm font tiếng Việt chuẩn

Khi cần tìm font mới hoặc font thay thế, ưu tiên theo thứ tự:

1. **Font HP001** (đã có trong dự án) — Font chuẩn cho tập viết tiểu học
2. **Google Fonts** — Lọc bằng `&subset=vietnamese` hoặc `&display=swap`:
   - Font có hỗ trợ tiếng Việt đầy đủ (dấu thanh, dấu mũ...)
   - Font phổ biến: *Inter, Nunito, Plus Jakarta Sans*... có hỗ trợ Latin Extended
   - Cách nhúng: `<link href="https://fonts.googleapis.com/css2?family=Font+Name&subset=vietnamese&display=swap" rel="stylesheet">`
3. **Trang font Việt Nam:**
   - `fonts.vn` — Kho font tiếng Việt đa dạng
   - `fontviethoa.com` — Font chữ đẹp, font tập viết
   - `vntype.net` — Font chữ Việt chuyên nghiệp
   - `dafont.com` (lọc Vietnamese) — Font quốc tế có hỗ trợ tiếng Việt
4. **Font hệ thống (có sẵn trên máy):**
   - *Arial, Times New Roman, Tahoma* — hỗ trợ tiếng Việt tốt
   - *SVN* series — Font Việt hóa từ font quốc tế

### Kiểm tra font có hỗ trợ tiếng Việt không

Khi chọn font, kiểm tra bằng ký tự đặc trưng:
- Chữ có dấu: **ắ, ằ, ẵ, ẫ, ậ, é, è, ẻ, ẽ, ẹ, í, ì, ĩ, ị, ó, ò, ỏ, õ, ọ, ú, ù, ủ, ũ, ụ, ý, ỳ, ỷ, ỹ, ỵ**
- Chữ có mũ: **ă, â, ê, ô, ơ, ư**
- Chữ có dấu gạch: **đ**
- Chữ hoa tương ứng: **Ắ, Ằ, Ẳ, Ẵ, Ậ, Đ, Ê, Ô, Ơ, Ư**...

Nếu font render thiếu hoặc lỗi các ký tự trên → font không hỗ trợ tiếng Việt đầy đủ.

### Cách khai báo font trong dự án

```css
/* @font-face cho font HP001 — mỗi font chỉ 1 url() để tránh CORS */
@font-face {
  font-family: 'HP001 5 hàng thường';
  src: url('assets/fonts/HP001-5-hang-thuong.ttf') format('truetype');
  font-display: swap; /* Quan trọng: hiển thị ngay bằng font dự phòng */
}
```

> Luôn dùng `font-display: swap` và mỗi `@font-face` chỉ 1 file `url()` duy nhất.

### Font Registry (bắt buộc khi thêm font mới)

> **THÊM FONT MỚI (kể cả font nối nét) PHẢI ĐĂNG KÝ VÀO `assets/js/fonts-config.js` → `FONT_REGISTRY`.**

Mọi thông tin font (tên, file, hệ số nhân, có nét nối hay không, map 4↔5 hàng)
được khai báo tập trung tại `FONT_REGISTRY`. Các file khác **KHÔNG được hardcode
tên font** — phải dùng helper:

| Helper | Chức năng |
|--------|-----------|
| `getFontConfig(name)` | Lấy config font (null nếu chưa đăng ký) |
| `getFontMultiplier(name)` | Hệ số nhân riêng của font (mặc định 2.5) |
| `isConnectedFont(name)` | Font có nét nối (chữ viết liền mạch) hay không |
| `mapFontForGrid(name, gridType)` | Map 4-hàng ↔ 5-hàng khi đổi lưới; font không có variant → giữ nguyên |
| `getFontsForGrid(gridType)` | Danh sách font tương thích lưới (dropdown động) |

**Khi thêm font nối nét cần làm 4 bước:**
1. Đặt file TTF vào `assets/fonts/` (đặt tên `ten-font-{so-hang}-hang-{kieu}.ttf`)
2. Khai báo `@font-face` trong `assets/css/style.css` (mỗi font 1 `url()`, `font-display: swap`)
3. Thêm `<option>` vào `<select id="font-family-select">` trong `index.html`
4. Thêm entry vào `FONT_REGISTRY` trong `assets/js/fonts-config.js`
   - `multiplier` phải hiệu chỉnh sao cho chữ nằm vừa ô ly (HP001 = 2.5)
   - `connected: true` nếu font có nét nối
   - `mapToGrid5`/`mapToGrid4` = null nếu font chỉ có 1 bản (lưới khác vẫn dùng font đó)

---

## 3. Nội dung môn Tiếng Việt Tiểu học

### Phân phối chương trình theo lớp

#### Lớp 1 (6-7 tuổi)
- **Học kỳ 1:** Nhận diện chữ cái, ghép vần đơn (a, e, i, o, u...), viết các chữ cơ bản
- **Học kỳ 2:** Ghép vần phức (an, at, anh, ach...), viết từ đơn, câu ngắn 2-4 từ
- **Mẫu câu phù hợp:** "Bà có cà.", "Bé có kẽ.", "Mẹ cho bé cá."
- **Độ dài câu:** Tối đa 4-5 từ/câu, 2-3 dòng/trang

#### Lớp 2 (7-8 tuổi)
- Tập viết đoạn ngắn, câu dài hơn (4-8 từ)
- Luyện chữ hoa cơ bản (A, Ă, Â, B, C...)
- Viết chính tả đoạn văn 1-2 câu
- **Mẫu:** "Cô giáo dạy em tập viết. Em rất yêu cô giáo."

#### Lớp 3 (8-9 tuổi)
- Viết đoạn văn ngắn (3-5 câu)
- Luyện viết tất cả chữ hoa
- Chính tả đoạn văn ngắn

#### Lớp 4-5 (9-11 tuổi)
- Tập viết văn bản dài hơn
- Rèn chữ đẹp, tốc độ viết
- Viết thư, viết đoạn văn tả cảnh, kể chuyện

### Yêu cầu về nội dung khi tạo mẫu tập viết

1. **Từ ngữ phải thuộc vốn từ đã học** của lớp tương ứng (không dùng từ quá khó)
2. **Dấu câu phù hợp:** Với lớp 1 chỉ dùng dấu chấm, dấu phẩy. Với lớp 2-5 có thể thêm dấu hỏi, dấu chấm than
3. **Không dùng từ ngữ trừu tượng** với lớp 1-2 (tình cảm phải gần gũi: yêu mẹ, yêu cô, yêu trường...)
4. **Tần suất chữ cái:** Nên dùng nhiều chữ cái đang được luyện trong tuần theo phân phối chương trình
5. **Độ dài trang:** Với lớp 1-2 tối đa 4-6 dòng/trang, lớp 3-5 tối đa 8-10 dòng/trang
6. **Cỡ chữ:** Lớp 1 dùng cỡ to (cellSize 14-20px), lớp 2-3 dùng trung bình (10-14px), lớp 4-5 dùng nhỏ (8-10px)

---

## 4. In ấn & Xuất bản

### Cấu hình trang A4 chuẩn

```css
/* Kích thước A4 */
.a4-page {
  width: 794px;   /* A4 width at 96 DPI */
  height: 1123px; /* A4 height at 96 DPI */
}
.a4-page.landscape {
  width: 1123px;
  height: 794px;
}
```

### Cấu hình in (print CSS) — BẮT BUỘC phải có

Khi thiết kế giao diện và chức năng in, phải đảm bảo:

```css
@media print {
  .sidebar-left, .sidebar-right { display: none !important; }
  .a4-page {
    box-shadow: none !important;
    width: 210mm !important;
    height: 297mm !important;
    page-break-after: always;
  }
  #floating-input, .interactive-row-overlay, .zoom-toolbar {
    display: none !important;
  }
}
```

### Hướng dẫn in (dành cho người dùng)

Khi xuất file PDF, người dùng cần cài đặt:
- **Lề giấy (Margins):** None (Không có)
- **Đồ họa nền (Background graphics):** Tích chọn (Enabled)
- **Tỷ lệ (Scale):** 100% / Mặc định

### Quy tắc xuất bản chung

- Tất cả font chữ tập viết (HP001) nằm trong thư mục `assets/fonts/` — load bằng `@font-face`
- Kích thước ô ly (cellSize) tính bằng px, mặc định 10px, có slider điều chỉnh
- Khoảng cách giữa các dòng (lineGap) tính bằng số ô ly (0-10), mặc định 0
- Hệ số nhân font (fontMultiplier = 2.9) được dùng để tính font-size tương ứng với cellSize
- Container dạng SVG được ưu tiên để vẽ chữ vì SVG giữ nguyên tỷ lệ khi in/phóng to

---

## 5. Nguyên tắc chung khi làm việc với dự án

1. **Luôn bám sát quy chuẩn BGD** về chiều cao, kích thước, kiểu chữ và cách trình bày
2. **Font HP001 là font chính** — không thay thế bằng font khác trừ khi có lý do đặc biệt
3. **Khi thêm font mới:** phải kiểm tra hỗ trợ tiếng Việt đầy đủ, khai báo `@font-face` với `font-display: swap`
4. **In ấn:** luôn duy trì `@media print` với các thuộc tính ẩn UI, A4 kích thước mm
5. **Nội dung mẫu:** phân biệt rõ lớp 1 (câu ngắn, từ đơn) và lớp 2-5 (câu dài hơn, đoạn văn)
6. **Tương thích:** chạy được trên Chrome, Edge, Firefox — không phụ thuộc tính năng riêng của trình duyệt
