KETENTUAN
Ujian dilaksanakan dalam bentuk project kelompok dengan menggunakan NestJS untuk membangun aplikasi backend berdasarkan studi kasus yang ditentukan oleh dosen.
Terdapat tujuh studi kasus yang berbeda. Setiap kelompok mendapatkan satu studi kasus yang ditentukan oleh dosen.
Setiap kelompok bebas merancang desain aplikasi, menentukan halaman, menyusun alur pengguna, serta menetapkan kebutuhan fitur berdasarkan studi kasus yang diperoleh.
Setiap kelompok wajib merancang database, menentukan entitas dan relasi antartabel, serta menyusun API Specification sebelum mengimplementasikan backend.
Backend wajib dikembangkan menggunakan NestJS dengan TypeScript dan database relasional, seperti MySQL atau PostgreSQL.
Implementasi backend wajib menerapkan pemisahan tanggung jawab menggunakan Module, Controller, dan Service sesuai dengan arsitektur NestJS.
Setiap kelompok wajib menggunakan ORM, seperti TypeORM, untuk mengelola entitas dan relasi database.
Setiap kelompok wajib mengimplementasikan operasi CRUD (Create, Read, Update, Delete) pada entitas yang menjadi cakupan studi kasus.
Implementasi wajib menggunakan DTO (Data Transfer Object) dan validasi input menggunakan class-validator, class-transformer, serta ValidationPipe.
API wajib menerapkan HTTP method, HTTP status code, format request-response, dan penanganan error yang sesuai.
Setiap kelompok wajib mengimplementasikan relasi antartabel menggunakan primary key, foreign key, serta relasi ORM yang sesuai dengan kebutuhan aplikasi.
Setiap kelompok wajib menguji API menggunakan Postman dan menyerahkan Postman Collection yang berisi skenario pengujian.
Setiap kelompok wajib menyerahkan source code, API Specification, ERD (Entity Relationship Diagram), dokumentasi instalasi, konfigurasi environment, dan petunjuk menjalankan aplikasi.
Setiap kelompok wajib mempresentasikan dan mendemonstrasikan hasil project secara langsung kepada dosen pengampu menggunakan Postman.
Setiap anggota kelompok wajib memahami dan mampu menjelaskan implementasi backend, desain database, API Specification, serta bagian source code yang dikerjakan.
Dosen dapat memberikan pertanyaan individual untuk memastikan setiap mahasiswa memahami proses perancangan, implementasi, dan pengujian API.
Dilarang melakukan plagiarisme atau menyalin pekerjaan kelompok lain. Jika ditemukan kemiripan yang mengindikasikan penyalinan, dosen akan melakukan pemeriksaan lebih lanjut dan memberikan sanksi akademik sesuai ketentuan yang berlaku.
Project harus merupakan hasil pekerjaan kelompok sendiri. Penggunaan referensi dan perangkat pengembangan diperbolehkan sepanjang dapat dipertanggungjawabkan dan mahasiswa memahami hasil implementasinya.


Soal
Buatlah sebuah aplikasi backend menggunakan NestJS berdasarkan salah satu studi kasus yang diberikan oleh dosen. Aplikasi harus menyediakan API untuk mendukung kebutuhan fungsional sesuai dengan karakteristik studi kasus yang dipilih.

Setiap kelompok akan mendapatkan satu dari tujuh studi kasus berikut.


Studi Kasus 1 — Inventory Management System
Buatlah backend untuk aplikasi pengelolaan persediaan barang yang mencakup pengelolaan produk, kategori, pemasok, gudang, dan transaksi pergerakan stok.

Entitas utama
Products
Categories
Suppliers
Warehouses
StockMovements
StockMovementItems
Fitur utama
Mengelola data produk, kategori, pemasok, dan gudang.
Mencatat transaksi barang masuk dan barang keluar.
Menyimpan detail produk dan kuantitas pada setiap transaksi stok.
Menampilkan daftar serta detail transaksi pergerakan stok.
Menampilkan informasi stok produk berdasarkan transaksi yang tercatat.
Relasi yang diharapkan
Satu kategori dapat memiliki banyak produk.
Satu pemasok dapat memasok banyak produk.
Satu gudang dapat memiliki banyak transaksi pergerakan stok.
Satu transaksi pergerakan stok dapat memiliki banyak detail barang.
Satu produk dapat muncul dalam banyak detail transaksi stok.
Mahasiswa wajib menentukan atribut, tipe data, dan aturan bisnis yang sesuai. Jika menerapkan perhitungan stok, mahasiswa harus menjelaskan bagaimana transaksi barang masuk dan keluar memengaruhi jumlah stok.

