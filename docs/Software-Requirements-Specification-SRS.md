# Software Requirements Specification (SRS)
**Sistem Informasi Absensi Sekolah Digital (QR-Based Attendance System)**

## 1. Pendahuluan

### 1.1 Tujuan Dokumen
Dokumen Spesifikasi Kebutuhan Perangkat Lunak (SRS) ini dibuat untuk mendokumentasikan kebutuhan teknis dan fungsional proyek Sistem Informasi Absensi Sekolah Digital pada fase *Minimum Viable Product* (MVP). Dokumen ini menjadi acuan utama bagi pengembang, desainer, dan pemangku kepentingan untuk merancang, mengimplementasikan, dan menguji sistem.

### 1.2 Latar Belakang
Sistem ini dirancang untuk menggantikan proses pencatatan absensi tradisional (buku manual) yang tidak efisien, memakan waktu, dan rentan terhadap kesalahan rekapitulasi. Sistem ini menggunakan arsitektur *API-First* untuk mengintegrasikan portal web (untuk sekolah) dan aplikasi mobile (untuk orang tua), sehingga dapat memberikan visibilitas *real-time* terhadap kehadiran siswa serta mendigitalisasi proses pengajuan izin.

## 2. Deskripsi Umum

### 2.1 Arsitektur Sistem
Sistem ini dikembangkan menggunakan konsep *Monorepo* dengan pembagian *workspace* sebagai berikut:
- **Backend (Core API)**: Berada di `apps/api/`, dikembangkan menggunakan Express.js, Node.js, dan TypeScript. Menggunakan Drizzle ORM dengan dukungan *dual-engine* database (SQLite untuk *development*, PostgreSQL untuk *production*).
- **Frontend Web Portal**: Berada di `apps/web/`, akan dikembangkan menggunakan Next.js (App Router) dan Material UI (MUI).
- **Frontend Mobile App**: Berada di `apps/mobile/`, akan dikembangkan menggunakan React Native.
- **Shared Packages**: Berada di `packages/shared/`, untuk membagikan *types* TypeScript antar *platform*.

### 2.2 Karakteristik Pengguna (User Roles)
| Role | Platform | Deskripsi Hak Akses |
| --- | --- | --- |
| **Admin** | Web Portal | Manajemen sistem penuh, konfigurasi server, manajemen pengguna dan *Role-Based Access Control* (RBAC), serta pemantauan (*monitoring*). |
| **Guru** | Web Portal | Memindai (*scan*) QR Code siswa saat masuk/pulang, dan mengelola (*approve/reject*) pengajuan izin dan dispensasi. |
| **Orang Tua** | Mobile App | Mengakses *dashboard* *real-time* untuk memantau jam masuk/pulang anak, dan mengirim formulir pengajuan izin/sakit. |
| **Murid** | Fisik / Digital | Pengguna pasif yang memiliki profil dan QR Code unik untuk dipindai oleh Guru. |

## 3. Kebutuhan Fungsional (Functional Requirements)

### 3.1 Modul Autentikasi & Manajemen Pengguna
- **FR-1**: Sistem harus menyediakan *endpoint* API terpusat untuk login dan register.
- **FR-2**: Sistem harus menerbitkan *Stateless JSON Web Tokens (JWT)* saat autentikasi berhasil.
- **FR-3**: Sistem harus mendukung RBAC terdinamis yang dapat diatur oleh Admin melalui antarmuka web.

### 3.2 Sistem Absensi QR Code
- **FR-4**: Sistem (Backend) harus bisa mem-B*generate* string QR Code unik dan terenkripsi untuk setiap siswa.
- **FR-5**: Sistem harus memungkinkan Guru memindai QR Code masuk (*Check-in*) dan menyimpan waktu (*timestamp*) kehadiran siswa ke dalam database.
- **FR-6**: Sistem harus memungkinkan Guru memindai QR Code pulang (*Check-out*) untuk memperbarui waktu keluar siswa.
- **FR-7**: *Endpoint* *scan* harus memiliki proteksi validasi waktu dan fitur *anti-spam/debounce* untuk menghindari duplikasi data.

### 3.3 Dashboard & Manajemen Perizinan (Orang Tua & Guru)
- **FR-8**: Aplikasi mobile harus bisa mengambil data (*fetch*) dari API untuk menampilkan jam masuk dan pulang anak secara *real-time*.
- **FR-9**: Aplikasi mobile harus menyediakan *form* bagi Orang Tua untuk mengajukan izin (Sakit/Izin Lainnya), yang secara *default* akan tersimpan dengan status *Pending*.
- **FR-10**: Web portal harus menampilkan tabel interaktif berisi daftar pengajuan izin agar Guru dapat memberikan persetujuan (*Approve*) atau penolakan (*Reject*).
- **FR-11**: Guru harus dapat memasukkan dispensasi khusus langsung dari web portal.
- **FR-12**: Ketika izin/dispensasi disetujui, status kehadiran siswa pada hari terkait akan diperbarui secara otomatis.

## 4. Kebutuhan Data (Skema Database)
Berdasarkan `drizzle-orm` pada backend, sistem memerlukan entitas data berikut:
- `roles` & `permissions` & `role_permissions`: Menyimpan hierarki dan akses peran pengguna.
- `users`: Menyimpan kredensial otentikasi (email, password_hash) dan ditautkan ke peran tertentu (Admin, Guru, Orang Tua).
- `academic_years`: Menyimpan data tahun ajaran.
- `classes`: Menyimpan data kelas dan menautkan guru wali (`guardian_teacher_id`).
- `students`: Menautkan data siswa ke akun Orang Tua (`parent_id`) dan Kelas (`current_class_id`). Menyimpan NISN dan *string* QR Code.
- `attendances`: Menyimpan riwayat absen siswa per tanggal. Mencakup jam *check-in*, *check-out*, dan status (HADIR, SAKIT, IZIN, ALPA, DISPENSASI). Tabel ini *unique constraint* pada (studentId, date).
- `permits`: Menyimpan riwayat pengajuan perizinan siswa, tipe izin, alasan, tautan bukti (opsional), dan status *approval* (PENDING, APPROVED, REJECTED).

## 5. Kebutuhan Non-Fungsional (Non-Functional Requirements)

- **Keamanan**: Penggunaan *Stateless JWT* untuk API. Sandi harus disimpan dalam bentuk *hash*.
- **Skalabilitas**: Konfigurasi Drizzle di-*setup* secara dinamis untuk siap (*production-ready*) dengan PostgreSQL ketika akan digunakan untuk *multi-tenant*/skala besar di masa depan.
- **Konsistensi Respons**: API harus secara konsisten merespons dengan format standar: `{ success: boolean, message: string, data: any }`.

## 6. Fase Pengembangan (Roadmap)
Pengembangan akan dilakukan dalam 5 fase (berdasarkan *Todo.md*):
1. **Fase 1**: Perancangan Arsitektur & Fondasi Data (Struktur ERD, Database, Migrations, Seeders).
2. **Fase 2**: Pengembangan Core API Express.js (Autentikasi, CRUD Siswa, QR Generator, API Absensi).
3. **Fase 3**: Web Portal Next.js - Admin & Guru (MUI, *Dashboard*, UI *Scanner*).
4. **Fase 4**: Mobile App React Native - Orang Tua (Login, Live Tracker, *Form* Izin).
5. **Fase 5**: Stabilisasi, UAT, dan Deployment (Testing End-to-End, Deployment API ke VPS, Deployment Frontend ke Vercel).
