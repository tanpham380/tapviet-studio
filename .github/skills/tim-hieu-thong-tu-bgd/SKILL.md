---
name: tim-hieu-thong-tu-bgd
description: >-
  Use when: cần tra cứu Thông tư, văn bản pháp luật, hướng dẫn của Bộ Giáo dục
  và Đào tạo về chữ viết tiểu học, quy chuẩn mẫu chữ, nội dung giảng dạy
  Tiếng Việt. Covers: tìm kiếm văn bản, trích xuất quy chuẩn, áp dụng vào
  index.html và nội dung tập viết.
user-invocable: true
---

# Tìm hiểu Thông tư — Văn bản Bộ Giáo dục

## Mục đích

Skill này giúp tra cứu, tóm tắt và áp dụng các quy định, Thông tư, văn bản hướng dẫn của Bộ Giáo dục và Đào tạo (BGDĐT) có liên quan đến chữ viết tiểu học và môn Tiếng Việt — để hoàn thiện ứng dụng **TapViet Studio**.

## Khi nào dùng

- Cần xác nhận quy chuẩn chiều cao chữ cái theo Bộ GD
- Cần tìm Thông tư mới nhất về mẫu chữ viết trường tiểu học
- Cần biết quy định về nội dung dạy viết theo từng khối lớp
- Cần kiểm tra xem tính năng/UI của index.html có đúng chuẩn không
- Cần tham khảo hướng dẫn giảng dạy để tạo mẫu bài tập phù hợp
- Cần trích dẫn nguồn văn bản pháp luật khi xuất bản

## Quy trình

### Bước 1: Xác định văn bản cần tìm

Các văn bản chính liên quan đến chữ viết tiểu học:

| Văn bản | Nội dung chính | Ghi chú |
|---------|----------------|---------|
| **Thông tư 21/2021/TT-BGDĐT** | Chương trình GDPT môn Ngữ văn (cấp Tiểu học) | Quy định nội dung viết từ lớp 1-5 |
| **Thông tư 27/2020/TT-BGDĐT** | Đánh giá học sinh tiểu học | Quy định về đánh giá môn Tiếng Việt |
| **Thông tư 28/2020/TT-BGDĐT** | Điều lệ trường tiểu học | Không trực tiếp liên quan viết chữ |
| **Quyết định 31/QĐ-BGDĐT (2002)** | Mẫu chữ viết trường tiểu học | **Văn bản gốc** quy định chiều cao, tỷ lệ chữ cái viết tay |
| **Hướng dẫn 1358/HD-BGDĐT (2002)** | Hướng dẫn dạy viết chữ | Chi tiết cách dạy từng nét, từng chữ |
| **Thông tư 32/2018/TT-BGDĐT** | Chương trình GDPT tổng thể | Khung chương trình, yêu cầu cần đạt môn Ngữ văn |

> **Lưu ý:** Quyết định 31 (2002) là văn bản ***nền tảng*** cho mọi quy chuẩn chữ viết tiểu học. Các Thông tư sau này tham chiếu đến nó.

### Bước 2: Tìm kiếm văn bản

Cách tìm kiếm hiệu quả:

1. **Tìm kiếm web** — Dùng `fetch_webpage` với URL:
   - `https://thuvienphapluat.vn` — Tra cứu văn bản pháp luật chính thống
   - `https://moet.gov.vn/van-ban/Pages/default.aspx` — Cổng Bộ GD
   - `https://luatvietnam.vn` — Kho văn bản pháp luật

2. **Gợi ý query:** 
   - `"chiều cao chữ cái tiểu học"` + `"Quyết định 31"`
   - `"mẫu chữ viết trường tiểu học"` + `"Bộ GDĐT"`
   - `"quy chuẩn chữ viết tay"` + `"Thông tư 21"`
   - `"dạy viết chữ lớp 1"` + `"hướng dẫn 1358"`

3. **Sử dụng subagent** — Nếu cần tìm kiếm nhiều nguồn, chạy subagent với prompt:
   > Tìm kiếm Quyết định 31/BGDĐT về mẫu chữ viết trường tiểu học. Trả về chiều cao từng chữ cái, tỷ lệ ô ly, các quy định về nét chữ, và đường kẻ.

### Bước 3: Trích xuất quy chuẩn

Khi có văn bản, trích xuất các thông tin sau:

**Chiều cao chữ cái (từ Quyết định 31):**
| Cao (ô ly) | Chữ cái | Ghi chú |
|------------|---------|---------|
| 1 | a, ă, â, o, ô, ơ, e, ê, i, u, ư, c, n, m, v, x | Chữ thường nhỏ |
| 1.25 | r, s | Có nét kéo dài |
| 1.5 | t | Nét ngang trên |
| 2 | d, đ, p, q, chữ số 0-9 | Nét kéo xuống |
| 2.5 | b, g, h, k, l, y | Nét khuyết |
| 4 | Y hoa, G hoa | Nét khuyết hoa |

**Quy định về kiểu chữ:**
- Chữ viết thường: nét đều hoặc nét thanh nét đậm
- Chữ hoa: từ 2.5 ô ly trở lên (có chữ cao 4 ô ly)
- Khoảng cách giữa các chữ: 1 ô ly (tối thiểu)

**Quy định về đường kẻ:**
- Mẫu 4 ô ly (5 đường kẻ ngang): dùng cho lớp 2-5
- Mẫu 5 ô ly (6 đường kẻ ngang): dùng cho lớp 1 (theo từng giai đoạn)
- Đường kẻ đậm thứ 3 từ dưới lên là baseline (dòng kẻ chính)

**Quy định về cỡ chữ:**
- Lớp 1: cỡ chữ to (mẫu 5 ô ly), từ 2.5mm đến 3mm mỗi ô
- Lớp 2: cỡ vừa, mẫu 4 ô ly
- Lớp 3-5: cỡ nhỏ dần, mẫu 4 ô ly

### Bước 4: Đối chiếu với code

Sau khi có quy chuẩn từ văn bản, kiểm tra xem `index.html` đã tuân thủ chưa:

1. **Chiều cao chữ cái** — Kiểm tra bảng trong phần "Hướng dẫn chuẩn Bộ GD" (sidebar phải) có khớp với Quyết định 31 không
2. **Kiểu lưới** — 5 ô ly cho lớp 1, 4 ô ly cho lớp 2-5
3. **Chế độ dòng kẻ** — `model-trace`, `model-empty`, `trace-all`, `solid-all` có phù hợp với hướng dẫn giảng dạy không
4. **Khoảng cách từ** — Có tuân thủ quy định 1 ô ly không (font HP001 tự xử lý)
5. **Nội dung mẫu** — Câu văn, từ ngữ có phù hợp với phân phối chương trình từng lớp không

### Bước 5: Áp dụng cập nhật

Nếu phát hiện thiếu sót hoặc sai lệch:

1. Mở `index.html`
2. Sửa phần HTML guideline sidebar để cập nhật quy chuẩn
3. Sửa JS logic nếu cần (chiều cao, tỷ lệ, kiểu dòng)
4. Kiểm tra lại bằng cách mở trình duyệt và so sánh với quy chuẩn gốc
5. Ghi chú lại văn bản đã tham chiếu (số hiệu, năm) để sau này tra cứu

## Các nguồn tin cậy

| Nguồn | URL | Độ tin cậy |
|-------|-----|------------|
| Thư viện Pháp luật | https://thuvienphapluat.vn | ★★★★★ |
| Cổng Bộ GD&ĐT | https://moet.gov.vn | ★★★★★ |
| Luật Việt Nam | https://luatvietnam.vn | ★★★★☆ |
| Hệ thống văn bản Chính phủ | https://vbpl.vn | ★★★★★ |
| Wikipedia (tham khảo) | https://vi.wikipedia.org | ★★★☆☆ |

> **Cảnh báo:** Luôn ưu tiên nguồn chính thống (thuvienphapluat.vn, moet.gov.vn). Wikipedia và blog chỉ dùng để tham khảo định hướng, không dùng làm căn cứ pháp lý.

## Tài liệu tham khảo

- [Instructions dự án](../instructions/tapviet-studio.instructions.md) — Chi tiết quy chuẩn chữ viết hiện tại
- [Skill tìm font tiếng Việt](../skills/tim-font-tieng-viet/SKILL.md) — Font chữ theo chuẩn Bộ GD
