# Bookstore API

Backend REST API untuk sistem toko buku, dibangun dengan NestJS, TypeScript, TypeORM, dan PostgreSQL.

## Fitur saat ini

- Autentikasi register/login dengan Argon2id dan JWT.
- Access token dan refresh token rotation; hash refresh token disimpan di database.
- Pengelolaan role dan permission database (RBAC), termasuk assign/cabut role ke user dan permission ke role.
- CASL untuk pembatasan akses buku berdasarkan `createdById`.
- CRUD database untuk kategori.
- Entity TypeORM untuk user, role, permission, buku, kategori, penerbit, penulis, pelanggan, pesanan, pembayaran, dan pengiriman.
- `createdAt`, `updatedAt`, dan `deletedAt` pada entity turunan `BaseEntity`; penghapusan pada user, role, permission, kategori, dan buku menggunakan soft delete.

> Status implementasi endpoint, field request, contoh payload, tabel database, dan aturan akses ada di [src/API_SPEC.md](src/API_SPEC.md). Beberapa resource masih memiliki controller tetapi service/DTO-nya berupa placeholder; API spec menandai statusnya.

## Teknologi

- NestJS + TypeScript
- PostgreSQL + TypeORM
- JWT, Passport, Argon2id
- CASL
- `class-validator`, `class-transformer`, dan `ValidationPipe`
- Docker Compose untuk PostgreSQL

## Persiapan lokal

1. Instal dependency:

   ```bash
   npm install
   ```

2. Siapkan environment. Copy `.env.example` ke `.env` jika file `.env` belum ada, lalu sesuaikan konfigurasi DB agar sama dengan `docker-compose.yml`. Minimal isi `JWT_SECRET` dengan secret acak yang kuat. Untuk membuat akun administrator awal, isi `BOOTSTRAP_ADMIN_EMAIL` dan `BOOTSTRAP_ADMIN_PASSWORD`.

   Contoh membuat secret lokal:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Jangan commit `.env` atau kredensial.

3. Jalankan PostgreSQL:

   ```bash
   docker compose up -d
   ```

4. Jalankan API:

   ```bash
   npm run start:dev
   ```

Secara default API berjalan di `http://localhost:3000`. Entity schema otomatis disinkronkan hanya jika `NODE_ENV=development`. Project belum memiliki migration; gunakan migration sebelum menjalankan skema di production dan jangan aktifkan `synchronize` di production.

## Alur autentikasi singkat

1. `POST /auth/register` membuat akun dan memberinya role `user` jika seed role sudah tersedia.
2. `POST /auth/login` mengembalikan `access_token` dan `refresh_token`.
3. Kirim access token untuk route terlindungi:

   ```http
   Authorization: Bearer <access_token>
   ```

4. Gunakan `POST /auth/refresh` untuk rotasi refresh token dan `POST /auth/logout` untuk mencabutnya.

Role awal yang di-seed: `admin`, `editor`, dan `user`. Admin bootstrap hanya dibuat jika email/password bootstrap sudah dikonfigurasi. Detail permission awal dan endpoint terproteksi ada di API spec.

## Endpoint dan status implementasi

`GET /` dan route auth register/login/refresh/logout bersifat publik. Route lain membutuhkan JWT. CRUD kategori, users, roles, permissions, dan sebagian alur books sudah memakai database. Service authors, publishers, customers, orders, payments, dan shipments masih placeholder; jangan mengandalkan route tersebut untuk menyimpan data dulu.

Lihat [src/API_SPEC.md](src/API_SPEC.md) untuk daftar endpoint, body, validasi, response, relasi, dan keterbatasan implementasi.

## Build dan verifikasi

```bash
npm run build
npm run lint
npm run test
npm run test:e2e
```

