# System Design Document
**Sistem Informasi Absensi Sekolah Digital (QR-Based Attendance System)**

## 1. Pendahuluan
Dokumen ini menguraikan desain arsitektur tingkat tinggi (*High-Level Design*), desain antarmuka, struktur API, dan struktur basis data dari Sistem Informasi Absensi Sekolah Digital. Dokumen ini digunakan sebagai panduan teknis implementasi sistem.

## 2. Arsitektur Sistem (High-Level Design)
Sistem ini menggunakan pendekatan **API-First (Decoupled Architecture)** dan disimpan di dalam sebuah **Monorepo** (menggunakan Bun).

### 2.1 Komponen Utama
- **Backend API (`apps/api`)**: Node.js + Express.js + TypeScript. Bertindak sebagai "Otak" sistem. Seluruh *business logic* (autentikasi, pembuatan QR, pencatatan absen) terjadi di sini.
- **Frontend Web Portal (`apps/web`)**: Next.js (App Router) + Material UI (MUI). Digunakan oleh **Admin** (untuk mengelola data master) dan **Guru** (untuk mengakses *scanner* QR dan menyetujui izin).
- **Mobile App (`apps/mobile`)**: React Native. Digunakan oleh **Orang Tua** untuk melihat jam kehadiran (*live tracker*) dan mengirim surat izin.
- **Shared (`packages/shared`)**: Digunakan untuk menyimpan dan membagikan tipe TypeScript (*interfaces/types*) antara API dan klien.

## 3. Desain Antarmuka (UI/UX Concept)

### 3.1 Web Portal (Next.js + MUI)
- **Tema Desain**: Bersih (*Clean*), Profesional, responsif. Menggunakan komponen *Material Design*.
- **Admin Dashboard**:
  - *Sidebar Layout*: Navigasi ke Dashboard, Manajemen Pengguna, Manajemen Kelas, Laporan Absensi.
  - *Data Tables*: Tabel interaktif (pagination, pencarian) untuk CRUD master data.
- **Guru Portal**:
  - *Scanner Page*: Tampilan penuh kamera depan/belakang untuk memindai QR Code siswa. Memiliki *feedback* visual (hijau jika sukses, merah jika gagal).
  - *Permit Management*: Tabel *to-do list* berisi pengajuan izin dari orang tua yang menunggu *Approval*.

### 3.2 Mobile App (React Native)
- **Tema Desain**: *Mobile-first*, navigasi mudah dengan tab bar bawah (*Bottom Tab Navigation*).
- **Tab Beranda (Live Tracker)**: Menampilkan status hari ini (Hadir/Belum Hadir), jam *check-in*, jam *check-out*, dan persentase kehadiran bulanan.
- **Tab Pengajuan Izin**: Formulir sederhana (Tipe Izin, Tanggal, Alasan, *Upload* Bukti) dengan tombol "Kirim Pengajuan".
- **Tab Profil**: Detail profil anak dan QR Code statis mereka.

## 4. Desain API (RESTful Endpoints)
Berikut adalah gambaran kasar desain rute untuk Core API:

### 4.1 Autentikasi (`/api/v1/auth`)
- `POST /login`: Menerima `email` & `password`. Mengembalikan token JWT dan profil *user*.

### 4.2 Manajemen Pengguna & Master Data (`/api/v1/users`, `/api/v1/students`, dll.)
- `GET /students`: Mengambil daftar siswa (Dibatasi akses Admin/Guru).
- `POST /students`: Menambah siswa baru beserta pembuatan QR Code.

### 4.3 Absensi (`/api/v1/attendance`)
- `POST /scan`: Menerima *payload* hasil *scan* QR. Menentukan otomatis apakah *Check-in* atau *Check-out* berdasarkan jam pemindaian.
- `GET /history`: Mengambil riwayat absensi berdasarkan ID Siswa (untuk aplikasi *mobile*).

### 4.4 Perizinan (`/api/v1/permits`)
- `POST /`: Mengirim pengajuan izin (Akses Orang Tua).
- `GET /`: Mengambil daftar pengajuan izin (Akses Guru/Admin).
- `PUT /:id/status`: Mengubah status menjadi `APPROVED` atau `REJECTED` (Akses Guru).

## 5. Desain Database (ERD Concept)
Sistem menggunakan **Drizzle ORM** dengan dukungan dialek ganda (SQLite & PostgreSQL).
Berikut adalah desain struktur relasi utama:

1. `users`: Menyimpan kredensial otentikasi. Terhubung dengan `roles`.
2. `roles` & `permissions`: RBAC (Admin, Guru, Orang Tua).
3. `classes`: Memiliki `guardian_teacher_id` (Wali Kelas) yang merujuk ke tabel `users`.
4. `students`: Dimiliki oleh orang tua (`parent_id` ke tabel `users`) dan memiliki Kelas (`current_class_id`). Punya relasi **1-to-Many** ke `attendances` dan `permits`.
5. `attendances`: Menyimpan `student_id`, `date`, `check_in_time`, `check_out_time`, dan `status`. Memiliki batasan unik (`unqStudentDate`) agar satu murid tidak memiliki dua data absen dalam sehari.
6. `permits`: Menyimpan form izin, tertaut dengan `student_id`.

## 6. Keamanan & Performa
- **Stateless JWT**: Autentikasi tidak menyimpan sesi di *database*, melainkan menggunakan *token* berbatas waktu (misal: 1 jam *access token*, 7 hari *refresh token*).
- **Proteksi API**: Penggunaan *middleware* CORS untuk mencegah akses dari domain yang tidak diizinkan.
- **Anti-Spam Scan**: Pada API `/scan`, akan ditambahkan *debounce* *middleware* atau cek waktu minimum (misal: siswa tidak bisa *check-in* dua kali dalam jeda kurang dari 5 menit).
- **Environment Variables**: Semua *secret keys* dan koneksi database disimpan di `.env` yang tidak di-*commit* ke repositori.
