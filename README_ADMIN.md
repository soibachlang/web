# Quản trị sản phẩm (Admin) cho site Netlify

Site đã được chuẩn hoá lại theo hướng **tách dữ liệu ra JSON** để sau này quản lý rất dễ:

- Dữ liệu trang chủ: `data/site.json`
- Dữ liệu sản phẩm + giá: `data/products.json`
- Trang chủ render tự động: `index.html` + `assets/js/home.js`
- Trang sản phẩm dùng 1 template: `assets/js/product-page.js`

## Bật trang Admin (/admin)

Trong project đã có sẵn:
- `admin/index.html`
- `admin/config.yml` (Decap CMS)

### 1) Bật Identity trong Netlify
1. Netlify Dashboard → chọn site
2. **Identity** → Enable Identity
3. **Registration** → chọn `Invite only` (khuyên dùng)
4. Invite email của bạn để tạo user

### 2) Bật Git Gateway
Netlify Dashboard → **Identity** → **Services** → Enable **Git Gateway**

### 3) Truy cập Admin
Mở: `/admin`
- Đăng nhập
- Vào mục **Sản phẩm** → sửa giá, thêm/bớt gói, highlights…

> Mỗi lần bạn Save, CMS sẽ commit vào repo → Netlify tự deploy lại (static, không cần backend).

## Chạy local
- Mở project bằng Live Server (VSCode) hoặc bất kỳ static server
- Nếu muốn thử CMS local: cần cài `netlify-cli` rồi chạy `netlify dev`.
