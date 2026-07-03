### Các bước cần làm để chạy dự án NestJS

#### 1. Cài đặt thư viện với câu lệnh: npm i
#### 2. Copy `.env.example` thành `.env` và cấu hình biến môi trường
#### 3. Chạy dự án với câu lệnh: npm run dev

### CI/CD (GitHub Actions + Vercel)

**CI:** Mỗi push/PR lên `main` hoặc `develop` chạy `npm ci`, `npm run lint`, `npm run build` (xem `.github/workflows/ci.yml`).

**Deploy:** Vercel tự deploy khi push lên GitHub (Option B — CI và deploy chạy song song).

#### MongoDB Atlas (production)

1. Tạo cluster tại https://www.mongodb.com/atlas
2. Tạo database user và whitelist IP `0.0.0.0/0`
3. Lấy connection string:
   ```
   mongodb+srv://<user>:<password>@cluster.xxxxx.mongodb.net/nest?retryWrites=true&w=majority
   ```

#### Vercel

1. Import repo tại https://vercel.com/new
2. Vercel auto-detect NestJS (`src/main.ts`)
3. Thêm Environment Variables (Production + Preview):
   - `MONGO_URI`, `JWT_ACCESS_TOKEN`, `JWT_ACCESS_EXPIRES_IN`
   - `JWT_REFRESH_TOKEN`, `JWT_REFRESH_EXPIRES_IN`, `INIT_PASSWORD`
4. Deploy — `main` → Production, PR branches → Preview

#### Seed database lần đầu

```bash
MONGO_URI="mongodb+srv://..." npm run seed
```

#### Smoke test sau deploy

```bash
chmod +x scripts/smoke-test.sh
./scripts/smoke-test.sh https://your-project.vercel.app
```


=================

Tác giả: Hỏi Dân IT

Mọi thông tin về Tác giả Hỏi Dân IT, các bạn có thể tìm kiếm tại đây:

Website chính thức: https://hoidanit.com.vn/

Youtube “Hỏi Dân IT” : https://www.youtube.com/@hoidanit

Tiktok “Hỏi Dân IT” :  https://www.tiktok.com/@hoidanit

Fanpage “Hỏi Dân IT” : https://www.facebook.com/askITwithERIC/

Udemy Hỏi Dân IT: https://www.udemy.com/user/eric-7039/
