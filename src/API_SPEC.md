# Bookstore API Specification

## Informasi umum

- Base URL lokal: `http://localhost:3000` (atau port pada environment variable `PORT`, misalnya `3001`).
- Format request/response: JSON.
- ID data database: UUID, kecuali endpoint auth yang memakai ID sederhana di memory.
- Global validation aktif: properti yang tidak dikenal pada DTO akan ditolak. Field DTO resource selain kategori saat ini belum didefinisikan.

## Ringkasan endpoint

| Method | Path | Fungsi | Kondisi implementasi |
|---|---|---|---|
| GET | `/` | Cek pesan API | Tersedia |
| POST | `/auth/register` | Registrasi user | Logika in-memory |
| POST | `/auth/login` | Login user | Logika in-memory |
| POST | `/auth/forgot-password` | Minta token reset | Logika in-memory |
| PUT | `/auth/reset-password/:token` | Reset password | Logika in-memory |
| GET, POST | `/categories` | List/buat kategori | CRUD database tersedia |
| GET, PATCH, DELETE | `/categories/:id` | Detail/ubah/hapus kategori | CRUD database tersedia |
| GET, POST | `/books` | List/buat buku | Route tersedia, service masih placeholder |
| GET, PATCH, DELETE | `/books/:id` | Detail/ubah/hapus buku | Route tersedia, service masih placeholder |
| GET, POST | `/authors` | List/buat penulis | Route tersedia, service masih placeholder |
| GET, PATCH, DELETE | `/authors/:id` | Detail/ubah/hapus penulis | Route tersedia, service masih placeholder |
| GET, POST | `/publishers` | List/buat penerbit | Route tersedia, service masih placeholder |
| GET, PATCH, DELETE | `/publishers/:id` | Detail/ubah/hapus penerbit | Route tersedia, service masih placeholder |
| GET, POST | `/customers` | List/buat pelanggan | Route tersedia, service masih placeholder |
| GET, PATCH, DELETE | `/customers/:id` | Detail/ubah/hapus pelanggan | Route tersedia, service masih placeholder |
| GET, POST | `/orders` | List/buat pesanan | Route tersedia, service masih placeholder |
| GET, PATCH, DELETE | `/orders/:id` | Detail/ubah/hapus pesanan | Route tersedia, service masih placeholder |
| GET, POST | `/payments` | List/buat pembayaran | Route tersedia, service masih placeholder |
| GET, PATCH, DELETE | `/payments/:id` | Detail/ubah/hapus pembayaran | Route tersedia, service masih placeholder |
| GET, POST | `/shipments` | List/buat pengiriman | Route tersedia, service masih placeholder |
| GET, PATCH, DELETE | `/shipments/:id` | Detail/ubah/hapus pengiriman | Route tersedia, service masih placeholder |

## Detail endpoint

### Health/root

`GET /`

Mengembalikan pesan sambutan API.

### Categories

`POST /categories`

Request:

```json
{
  "name": "Programming"
}
```

`name` wajib berupa string dan maksimal 100 karakter.

`GET /categories` mengembalikan array kategori. `GET /categories/:id` mengembalikan kategori berdasarkan UUID; jika tidak ditemukan, server mengembalikan 404.

`PATCH /categories/:id`

Body boleh berisi field yang ingin diubah saja:

```json
{
  "name": "Database"
}
```

`DELETE /categories/:id` menghapus kategori dan mengembalikan pesan sukses. Karena kategori dipakai buku dengan aturan FK `RESTRICT`, penghapusan kategori yang masih direferensikan buku dapat gagal di database.

Contoh response kategori:

```json
{
  "id": "deeea13c-7796-4523-bb9a-31a66df3c711",
  "createdAt": "2026-11-06T00:21:40.184Z",
  "updatedAt": "2026-11-06T00:21:40.184Z",
  "name": "Programming"
}
```

### Auth

`POST /auth/register`

```json
{
  "name": "Budi",
  "email": "budi@example.com",
  "password": "rahasia123",
  "confirmPassword": "rahasia123"
}
```

`POST /auth/login`

```json
{
  "email": "admin@gmail.com",
  "password": "123456"
}
```

`POST /auth/forgot-password`

```json
{
  "email": "admin@gmail.com"
}
```

`PUT /auth/reset-password/:token`

```json
{
  "newPassword": "passwordBaru123",
  "confirmNewPassword": "passwordBaru123"
}
```

Auth saat ini memakai array in-memory, bukan tabel customer/user database. Data hilang saat server restart. Response register/login saat ini mengandung object user dengan `id`, `name`, `email`, dan `password`; jangan gunakan implementasi ini untuk deployment sebelum password di-hash dan tidak dikirim balik.

## Bentuk data tabel (entity)

Field relasi ditulis sebagai ID foreign key dalam request yang kelak dibuat; properti objek relasi tidak perlu dikirim kecuali endpoint secara khusus mendukung nested input. `id`, `createdAt`, dan `updatedAt` diwarisi dari base entity pada tabel yang menggunakannya.

| Resource | Kolom utama entity |
|---|---|
| Book | `title` varchar(30), `isbn` varchar(45) unique, `publishedYear` int, `isAvailable` boolean, `price` decimal(12,2), `stock` int, `categoryId` UUID, `publisherId` UUID, `deletedAt` nullable timestamp; relasi many-to-many ke authors |
| Category | `name` varchar(100) unique |
| Publisher | `name` varchar(150) |
| Author | `name` varchar(150) |
| Customer | `name` varchar(150), `email` varchar(150) unique, `phone` varchar(20), `deletedAt` nullable timestamp |
| CustomerAddress | `customerId` UUID, `recipientName` varchar(150), `phone` varchar(20), `address` text, `city` varchar(100), `postalCode` varchar(10) |
| Order | `customerId` UUID, `orderNumber` varchar(50) unique, `status` varchar(30), `totalAmount` decimal(12,2), `shippingRecipientName` varchar(150), `shippingPhone` varchar(20), `shippingAddress` text, `shippingCity` varchar(100), `shippingPostalCode` varchar(10) |
| OrderItem | `orderId` UUID, `bookId` UUID, `quantity` int, `price` decimal(12,2), `subtotal` decimal(12,2); pasangan order dan book unique |
| Payment | `orderId` UUID, `paymentMethod` varchar(50), `amount` decimal(12,2), `status` varchar(30), `paidAt` nullable timestamp |
| Shipment | `orderId` UUID unique, `courier` varchar(100), `trackingNumber` nullable varchar(100), `status` varchar(30), `shippedAt` nullable timestamp, `deliveredAt` nullable timestamp |

## Catatan status implementasi

Semua route resource selain auth/root sudah terdaftar. Namun saat spec ini dibuat, hanya kategori yang memakai repository TypeORM untuk membaca/menulis database. Service buku, penulis, penerbit, pelanggan, pesanan, pembayaran, dan pengiriman masih mengembalikan teks placeholder, dan DTO create resource tersebut masih kosong. Jadi daftar kolom entity di atas menjelaskan struktur database, belum berarti endpoint resource itu sudah menerima body dengan kolom-kolom tersebut.
