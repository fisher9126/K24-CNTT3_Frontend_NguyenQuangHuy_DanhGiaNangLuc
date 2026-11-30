# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:**
- **Lớp:**
- **Link repository:**
- **Hệ điều hành (Windows/macOS):**
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [ ] 4.1.1. Bố cục trang
- [ ] 4.1.2. Bảng sản phẩm
- [ ] 4.1.3. Định dạng dữ liệu
- [ ] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [ ] 4.2.1. Tải danh sách
- [ ] 4.2.2. Form thêm sản phẩm
- [ ] 4.2.3. Gửi form
- [ ] 4.2.4. Sửa sản phẩm
- [ ] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm: npm run api:cham (từ khoá bắt đầu bằng "tieu" trễ 2,5 giây, từ khoá khác trễ 0,1 giây).
2. Mở trang /products đang dùng hook useProductSearch_ai.js.
3. Gõ "tieu" vào ô tìm kiếm -> request q=tieu được gửi (chậm).
4. Trong vòng 2,5 giây, xoá và gõ "truyen" -> request q=truyen được gửi và trả về trước.
5. Chờ khoảng 3 giây.

```

Kết quả hiển thị:

```text
Ô tìm kiếm đang là "truyen" nhưng bảng lại hiện danh sách "Tiểu thuyết ..."
(ví dụ dòng đầu "Tiểu thuyết Hoa Sữa Pro"), tức là kết quả của từ khoá cũ "tieu".

```

Kết quả đúng:

```text
Bảng chỉ hiện các sản phẩm khớp "truyen" (ví dụ "Truyện tranh Biển Xanh Pro", ...),
đúng với từ khoá đang hiển thị trong ô tìm kiếm.

```

#### b) Vì sao hook hiển thị sai

Hook không huỷ hay bỏ qua request cũ khi tham số thay đổi, nên khi request cũ (chậm) trả về sau request mới, `setData` của request cũ ghi đè dữ liệu mới (race condition). Bản sửa dùng `AbortController` trong hàm cleanup của `useEffect` để huỷ request trước và bỏ qua kết quả/lỗi của request đã huỷ.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Hoàn thành Pha 2 (tìm kiếm, lọc, phân trang, đồng bộ URL, sửa hook useProductSearch) | Hook mới dùng AbortController + cờ `active` để huỷ/bỏ qua request cũ (src/hooks/useProductSearch.js) | Giữ | Đúng nguyên nhân lỗi race condition của bản AI gốc | Chạy API chế độ cham, gửi q=tieu rồi q=truyen sau 0,3 s: bản gốc hiện "Tiểu thuyết Hoa Sữa Pro" (sai), bản sửa hiện "Truyện tranh Biển Xanh Pro" (đúng) |
| 2 | (như trên) | Trang danh sách đọc q/category/status/page từ URL bằng useSearchParams, debounce ô tìm kiếm 400 ms, đổi bộ lọc thì về trang 1, chuẩn hoá page sai (src/pages/ProductListPage.jsx) | Giữ | Tải lại trang hoặc Back/Forward vẫn giữ đúng bộ lọc | (Em tự chạy npm run dev + npm run api, thử /products?q=%20%20&page=-3 và page=999 rồi ghi kết quả) |
| 3 | Làm nốt phần chưa xong của Pha 1 trong Pha 2: form thêm/sửa và CSS giống public/mockup | Trang form thêm/sửa dùng chung (src/pages/ProductFormPage.jsx), thêm route /products/new và /products/:id/edit (src/App.jsx), viết lại src/App.css theo mockup desktop/mobile | Giữ | Pha 1 đã nộp ở commit 4781b11 (không dùng AI); phần này làm thêm trong Pha 2 có dùng AI nên ghi lại ở đây | (Em tự chạy thử: thêm SP sai SKU -> báo lỗi dưới ô SKU; SKU trùng -> lỗi 409; sửa SP rồi lưu; so giao diện với desktop.png và mobile.png) |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: `trim()` trước khi gửi API và trước khi ghi lên URL -> coi như không tìm kiếm.
- `page=-3`, `page=0`, `page=abc`: coi là trang 1 và sửa lại URL (replace, không thêm lịch sử).
- `page=999` (vượt số trang): sau khi biết `total`, chuyển về trang cuối.
- `status` lạ trên URL: bỏ qua, coi như "Tất cả trạng thái".
- Đổi từ khoá/danh mục/trạng thái: về trang 1.
- Xoá sản phẩm cuối cùng của trang cuối: lùi về trang trước.
- Gõ nhanh: debounce 400 ms + huỷ request cũ, không bị kết quả cũ ghi đè.
