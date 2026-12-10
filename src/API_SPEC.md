# Bookstore API Specification

Spesifikasi ini mencatat route dan perilaku yang benar-benar ada di project saat ini. Route yang service-nya masih placeholder ditandai jelas dan tidak dianggap sebagai CRUD database yang sudah selesai.

## Informasi umum

- Base URL lokal: `http://localhost:3000` (mengikuti `PORT` jika diatur).
- Prefix API: tidak ada.
- Format: JSON.
- Database: PostgreSQL melalui TypeORM.
- ID resource: UUID.
- Validasi global aktif dengan `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`).
- Semua `POST` menggunakan status default NestJS `201 Created`; `GET`, `PATCH`, dan `DELETE` umumnya `200 OK`.

## Authentication dan authorization

Semua endpoint perlu `Authorization: Bearer <access_token>`, kecuali `GET /`, `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, dan `POST /auth/logout`.

- Access token JWT hanya memuat identitas `sub` dan berlaku 15 menit secara default (`JWT_EXPIRES_IN` dapat mengubah masa berlaku).
- Password user di-hash dengan Argon2id dan tidak ikut dipilih secara default oleh TypeORM.
- Refresh token berlaku 7 hari, disimpan sebagai hash SHA-256, dan dirotasi saat refresh.
- Role dan permission dibaca dari database untuk setiap pemeriksaan; perubahan tidak disimpan dalam JWT.
- Role/permission routes memerlukan `manage Role`, `manage Permission`, atau `manage User` sesuai resource.
- Route buku memerlukan permission `Book` yang sesuai. CASL memeriksa kepemilikan berdasarkan `createdById` untuk aturan bersyarat.
- Seed saat aplikasi mulai membuat role `admin`, `editor`, `user` dan permission buku. Akun admin hanya dibuat jika `BOOTSTRAP_ADMIN_EMAIL` dan `BOOTSTRAP_ADMIN_PASSWORD` terisi.

Permission awal hasil seed:

| Role | Permission |
| --- | --- |
| `admin` | `manage Book`, `manage User`, `manage Role`, `manage Permission` |
| `editor` | `create Book`, `read Book`, `update Book` milik sendiri (`createdById = $user.id`) |
| `user` | `read Book` |

### Ringkasan seluruh route

| Method | Path | Auth | Status implementasi |
| --- | --- | --- | --- |
| GET | `/` | Publik | Pesan health sederhana |
| POST | `/auth/register` | Publik | Membuat user database |
| POST | `/auth/login` | Publik | Login dan terbitkan token |
| GET | `/auth/me` | JWT | Profil dari token |
| POST | `/auth/refresh` | Refresh token | Rotasi token |
| POST | `/auth/logout` | Refresh token | Cabut refresh token |
| GET, POST | `/categories` | JWT | CRUD database |
| GET, PATCH, DELETE | `/categories/:id` | JWT | CRUD database; hapus soft delete |
| GET, POST, PATCH, DELETE | `/books` dan `/books/:id` | JWT + permission | Service database/CASL; DTO create/update saat ini kosong |
| GET | `/users` dan `/users/:id` | JWT + `manage User` | Daftar/detail database |
| PATCH, DELETE | `/users/:id` | JWT + `manage User` | Ubah/hapus soft delete |
| POST, DELETE | `/users/:id/roles/:roleId` | JWT + `manage User` | Assign/cabut role |
| GET, POST, PATCH, DELETE | `/roles` dan `/roles/:id` | JWT + `manage Role` | CRUD database |
| POST, DELETE | `/roles/:id/permissions/:permissionId` | JWT + `manage Role` | Assign/cabut permission |
| GET, POST, PATCH, DELETE | `/permissions` dan `/permissions/:id` | JWT + `manage Permission` | CRUD database |
| GET, POST, PATCH, DELETE | `/authors` dan `/authors/:id` | JWT | Route ada; service placeholder |
| GET, POST, PATCH, DELETE | `/publishers` dan `/publishers/:id` | JWT | Route ada; service placeholder |
| GET, POST, PATCH, DELETE | `/customers` dan `/customers/:id` | JWT | Route ada; service placeholder |
| GET, POST, PATCH, DELETE | `/orders` dan `/orders/:id` | JWT | Route ada; service placeholder |
| GET, POST, PATCH, DELETE | `/payments` dan `/payments/:id` | JWT | Route ada; service placeholder |
| GET, POST, PATCH, DELETE | `/shipments` dan `/shipments/:id` | JWT | Route ada; service placeholder |

## Endpoint detail

### Health

`GET /` — publik, `200 OK`.

Response berupa string:

```text
Hello World!
```

### Auth

#### `POST /auth/register`

Publik. Membuat akun dan memberikannya role `user` jika role seed tersedia. Field tambahan seperti `role` ditolak.

Request:

```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "password": "password-kuat-123"
}
```

Validasi: `name` teks minimal 2 karakter, `email` email valid, `password` minimal 8 karakter.

Response `201 Created`:

```json
{
  "id": "uuid",
  "name": "Budi Santoso",
  "email": "budi@example.com"
}
```

Email yang sudah dipakai menghasilkan `409 Conflict`. Password tidak dikembalikan.

#### `POST /auth/login`

Publik.

Request:

```json
{
  "email": "budi@example.com",
  "password": "password-kuat-123"
}
```

Response `201 Created`:

```json
{
  "access_token": "<jwt>",
  "refresh_token": "<refresh-token>",
  "token_type": "Bearer",
  "expires_in": 900
}
```

Kredensial salah atau akun tidak aktif menghasilkan `401 Unauthorized`.

#### `GET /auth/me`

JWT wajib. Response berisi `id`, `name`, dan `email` dari user aktif yang cocok dengan JWT.

#### `POST /auth/refresh`

Publik dari sisi access JWT; wajib mengirim refresh token yang masih aktif. Refresh token lama dicabut dan pasangan token baru diterbitkan.

```json
{ "refresh_token": "<refresh-token>" }
```

Token invalid, dicabut, atau kedaluwarsa menghasilkan `401 Unauthorized`.

#### `POST /auth/logout`

Publik dari sisi access JWT; mencabut refresh token jika ditemukan. Access token yang sudah terbit tetap dapat dipakai sampai kedaluwarsa.

```json
{ "refresh_token": "<refresh-token>" }
```

Response:

```json
{ "message": "Logout berhasil" }
```

### Categories

Seluruh route memerlukan JWT. Implementasi repository TypeORM tersedia.

| Method | Path | Hasil |
| --- | --- | --- |
| GET | `/categories` | Daftar kategori aktif |
| GET | `/categories/:id` | Detail kategori |
| POST | `/categories` | Buat kategori |
| PATCH | `/categories/:id` | Ubah sebagian field |
| DELETE | `/categories/:id` | Soft delete kategori |

Create request:

```json
{ "name": "Programming" }
```

`name` wajib string dan maksimal 100 karakter. Update menerima properti `name` secara opsional. Response resource memuat UUID, `name`, `createdAt`, `updatedAt`, dan `deletedAt` (umumnya `null`). Resource yang di-soft-delete tidak muncul pada query biasa.

### Books

Semua route memerlukan JWT dan permission terkait: `create Book`, `read Book`, `update Book`, atau `delete Book`. Akses record diperiksa lagi menggunakan CASL.

| Method | Path | Permission |
| --- | --- | --- |
| GET | `/books` | `read Book` |
| GET | `/books/:id` | `read Book` dan aturan record |
| POST | `/books` | `create Book` |
| PATCH | `/books/:id` | `update Book` dan aturan pemilik |
| DELETE | `/books/:id` | `delete Book` dan aturan record; soft delete |

**Batasan implementasi saat ini:** `CreateBookDto` dan `UpdateBookDto` masih kosong. Karena validasi global menolak field yang tidak tercantum di DTO, payload berisi field buku belum bisa digunakan untuk POST/PATCH. Endpoint query dan soft delete tersedia, tetapi create/update perlu DTO agar bisa menerima data buku.

Kolom entity buku: `title` varchar(30), `isbn` varchar(45) unik, `publishedYear` int, `isAvailable` boolean, `price` decimal(12,2), `stock` int, `categoryId` UUID, `publisherId` UUID, `createdById` UUID nullable, timestamps, dan `deletedAt`. `createdById` diisi backend dari user yang login, bukan dari body client.

### Users

Semua route memerlukan JWT dan `manage User`. User baru dibuat melalui `/auth/register`.

| Method | Path | Request / hasil |
| --- | --- | --- |
| GET | `/users` | Daftar user dan role |
| GET | `/users/:id` | Detail user dan role |
| PATCH | `/users/:id` | Ubah `name` dan/atau `isActive` |
| DELETE | `/users/:id` | Soft delete user |
| POST | `/users/:id/roles/:roleId` | Assign role ke user |
| DELETE | `/users/:id/roles/:roleId` | Cabut role dari user |

Contoh update:

```json
{ "name": "Budi Baru", "isActive": true }
```

Password tidak dikembalikan oleh query user biasa.

### Roles

Semua route memerlukan JWT dan `manage Role`.

| Method | Path | Request / hasil |
| --- | --- | --- |
| GET | `/roles` | Daftar role beserta permission |
| GET | `/roles/:id` | Detail role beserta permission |
| POST | `/roles` | Buat role dengan `name` dan optional `description` |
| PATCH | `/roles/:id` | Ubah `name`, `description`, dan/atau `isActive` |
| DELETE | `/roles/:id` | Soft delete role |
| POST | `/roles/:id/permissions/:permissionId` | Assign permission ke role |
| DELETE | `/roles/:id/permissions/:permissionId` | Cabut permission dari role |

Contoh create:

```json
{ "name": "manager", "description": "Pengelola katalog" }
```

Nama role maksimal 50 karakter dan harus unik. Update menerima subset field tersebut serta `isActive` boolean. Assign permission memakai ID pada path, tanpa body.

### Permissions

Semua route memerlukan JWT dan `manage Permission`.

| Method | Path | Request / hasil |
| --- | --- | --- |
| GET | `/permissions` | Daftar permission |
| GET | `/permissions/:id` | Detail permission |
| POST | `/permissions` | Buat permission |
| PATCH | `/permissions/:id` | Ubah sebagian field |
| DELETE | `/permissions/:id` | Soft delete permission |

Contoh create:

```json
{
  "action": "update",
  "subject": "Book",
  "conditions": { "createdById": "$user.id" },
  "description": "Ubah buku milik sendiri"
}
```

`action` harus salah satu `create`, `read`, `update`, `delete`, `manage`. `subject` harus salah satu `Book`, `User`, `Role`, `Permission`, `Author`, `Publisher`, `Category`, `Customer`, `Order`, `Payment`, atau `Shipment`. Kondisi yang saat ini diterima hanya `Book.createdById = "$user.id"`. Field `inverted` boolean opsional untuk aturan deny. Kondisi bebas ditolak.

### Route resource yang masih placeholder

Controller berikut sudah memetakan pola CRUD `GET /resource`, `GET /resource/:id`, `POST /resource`, `PATCH /resource/:id`, dan `DELETE /resource/:id`:

- `/authors`
- `/publishers`
- `/customers`
- `/orders`
- `/payments`
- `/shipments`

Service untuk resource tersebut masih mengembalikan teks placeholder dan belum membaca/menulis tabel. DTO create/update juga masih kosong, sehingga properti JSON apa pun akan ditolak oleh validasi global. Route ini tercantum agar dokumentasi mencerminkan controller, tetapi belum dapat dipakai sebagai CRUD data.

## Skema database

Semua entity yang mewarisi `BaseEntity` menggunakan `id` UUID, `createdAt`, `updatedAt`, dan `deletedAt` nullable. Query TypeORM biasa mengabaikan record yang sudah di-soft-delete. Kolom database memakai snake_case.

| Tabel | Kolom dan aturan utama |
| --- | --- |
| `users` | `name` varchar(100), `email` varchar(150) unik, `password` hash (select false), `is_active` boolean |
| `roles` | `name` varchar(50) unik, `description` nullable varchar(255), `is_active` boolean |
| `permissions` | `action` varchar(50), `subject` varchar(100), `conditions` JSONB nullable, `inverted` boolean, `description` nullable |
| `user_roles` | `user_id` FK, `role_id` FK, pasangan unik; timestamps dan deletedAt |
| `role_permissions` | `role_id` FK, `permission_id` FK, pasangan unik; timestamps dan deletedAt |
| `refresh_tokens` | `user_id` FK, `token_hash` unik dan tidak dipilih otomatis, `expires_at`, `revoked_at` nullable |
| `categories` | `name` varchar(100) unik |
| `publishers` | `name` varchar(150) |
| `authors` | `name` varchar(150) |
| `books` | `title` varchar(30), `isbn` varchar(45) unik, `published_year` int, `is_available` boolean, `price` decimal(12,2), `stock` int, `category_id` FK, `publisher_id` FK, `created_by_id` FK nullable |
| `book_authors` | Tabel junction many-to-many dengan FK `book_id` dan `author_id`; tidak memiliki timestamps/soft-delete karena dibuat otomatis oleh relasi TypeORM |
| `customers` | `name` varchar(150), `email` varchar(150) unik, `phone` varchar(20) |
| `customer_addresses` | `customer_id` FK, `recipient_name`, `phone`, `address`, `city`, `postal_code` |
| `orders` | `customer_id` FK, `order_number` unik, `status`, `total_amount`, snapshot alamat kirim |
| `order_items` | `order_id` FK, `book_id` FK, `quantity`, `price`, `subtotal`; pasangan order/book unik |
| `payments` | `order_id` FK, `payment_method`, `amount`, `status`, `paid_at` nullable |
| `shipments` | `order_id` FK unik, `courier`, `tracking_number` nullable, `status`, `shipped_at` dan `delivered_at` nullable |

Relasi inti: category 1:N books; publisher 1:N books; books M:N authors melalui `book_authors`; customer 1:N addresses/orders; order 1:N order_items; book 1:N order_items; order 1:N payments; order 1:1 shipment; user M:N roles melalui `user_roles`; role M:N permissions melalui `role_permissions`; user 1:N refresh_tokens. Book juga menyimpan optional `createdById` ke user untuk policy kepemilikan.

## Konfigurasi dan perilaku database

- TypeORM `synchronize` aktif hanya saat `NODE_ENV=development`.
- Seed role/permission berjalan pada startup. Isi `BOOTSTRAP_ADMIN_EMAIL` dan `BOOTSTRAP_ADMIN_PASSWORD` untuk membuat akun admin awal.
- Project belum menyediakan script/file migration. Untuk production, skema perlu dikelola dengan migration dan `synchronize` harus tetap mati.
- `.env` berisi konfigurasi lokal dan tidak boleh dimasukkan ke Git.

## Status HTTP umum

- `200 OK`: GET, PATCH, DELETE berhasil.
- `201 Created`: POST berhasil (default NestJS pada controller saat ini, termasuk login/refresh/logout).
- `400 Bad Request`: DTO tidak valid atau body berisi properti yang tidak dikenal.
- `401 Unauthorized`: access/refresh token atau kredensial tidak valid.
- `403 Forbidden`: sudah login tetapi permission tidak cukup atau kondisi CASL tidak terpenuhi.
- `404 Not Found`: record yang dicari tidak ditemukan.
- `409 Conflict`: email/role/permission duplikat.

