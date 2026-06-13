# Dokumentasi API SIABSEN (Sistem Absensi Sekolah)

Berikut adalah rancangan lengkap daftar _endpoint_ (RESTful API) yang digunakan dalam aplikasi SIABSEN, dibagi berdasarkan modul fitur (Feature-Based).

---

## 1. Modul Auth (`/api/auth`)

Menangani proses autentikasi dan manajemen sesi pengguna.

- **POST** `/api/auth/login`
  - **Deskripsi:** Melakukan login dan mendapatkan token JWT.
  - **Akses:** Publik (Guest)
- **GET** `/api/auth/me`
  - **Deskripsi:** Mengambil data profil pengguna yang sedang login.
  - **Akses:** Semua Pengguna (Authenticated)
- **PUT** `/api/auth/password`
  - **Deskripsi:** Mengubah kata sandi milik pengguna itu sendiri.
  - **Akses:** Semua Pengguna (Authenticated)

---

## 2. Modul Dashboard (`/api/dashboard`)

Menyediakan data ringkasan untuk halaman beranda / dashboard.

- **GET** `/api/dashboard/summary`
  - **Deskripsi:** Menampilkan statistik hari ini (Total siswa hadir, izin, sakit, alpa, dan antrean perizinan).
  - **Akses:** ADMIN, GURU

---

## 3. Modul Tahun Ajaran (`/api/academic-years`)

Data master untuk mengelola tahun ajaran aktif.

- **GET** `/api/academic-years`
  - **Deskripsi:** Mengambil daftar seluruh tahun ajaran.
  - **Akses:** ADMIN, GURU
- **POST** `/api/academic-years`
  - **Deskripsi:** Menambahkan tahun ajaran baru.
  - **Akses:** ADMIN
- **PUT** `/api/academic-years/:id/activate`
  - **Deskripsi:** Mengubah status tahun ajaran menjadi aktif (otomatis menonaktifkan yang lain).
  - **Akses:** ADMIN

---

## 4. Modul Kelas (`/api/classes`)

Manajemen data kelas dan penugasan Wali Kelas.

- **GET** `/api/classes`
  - **Deskripsi:** Mengambil daftar semua kelas beserta nama wali kelasnya.
  - **Akses:** ADMIN, GURU
- **POST** `/api/classes`
  - **Deskripsi:** Membuat data kelas baru.
  - **Akses:** ADMIN
- **PUT** `/api/classes/:id`
  - **Deskripsi:** Memperbarui nama kelas atau mengganti wali kelas.
  - **Akses:** ADMIN
- **DELETE** `/api/classes/:id`
  - **Deskripsi:** Menghapus kelas (gagal jika masih ada siswa di dalamnya).
  - **Akses:** ADMIN

---

## 5. Modul Pengguna (`/api/users`)

Manajemen data akun Staf, Guru, dan Orang Tua.

- **GET** `/api/users`
  - **Deskripsi:** Menampilkan semua pengguna (mendukung filter berdasarkan role).
  - **Akses:** ADMIN
- **POST** `/api/users`
  - **Deskripsi:** Membuat akun pengguna baru.
  - **Akses:** ADMIN
- **PUT** `/api/users/:id`
  - **Deskripsi:** Memperbarui detail profil pengguna tertentu.
  - **Akses:** ADMIN
- **DELETE** `/api/users/:id`
  - **Deskripsi:** Menghapus akun pengguna.
  - **Akses:** ADMIN

---

## 6. Modul Siswa (`/api/students`)

Manajemen data pokok siswa dan _generate_ QR Code.

- **GET** `/api/students`
  - **Deskripsi:** Menampilkan daftar siswa (Guru hanya melihat kelasnya, Admin melihat semua).
  - **Akses:** ADMIN, GURU
- **GET** `/api/students/:id`
  - **Deskripsi:** Menampilkan detail spesifik satu siswa beserta QR Code-nya.
  - **Akses:** ADMIN, GURU, ORANG_TUA (Hanya anaknya)
- **POST** `/api/students`
  - **Deskripsi:** Mendaftarkan siswa baru dan otomatis membuat string QR Code.
  - **Akses:** ADMIN
- **PUT** `/api/students/:id`
  - **Deskripsi:** Memperbarui profil atau status siswa (Aktif/Pindah/Lulus).
  - **Akses:** ADMIN
- **POST** `/api/students/:id/regenerate-qr`
  - **Deskripsi:** Membuat ulang kode QR jika QR sebelumnya hilang/bocor.
  - **Akses:** ADMIN

---

## 7. Modul Absensi (`/api/attendances`)

Mesin utama pencatatan kehadiran otomatis.

- **POST** `/api/attendances/scan`
  - **Deskripsi:** Mencatat kehadiran harian lewat _scan_ QR.
  - **Akses:** GURU, ADMIN (Permission: `scan_qr`)
- **GET** `/api/attendances/today`
  - **Deskripsi:** Menampilkan rekapitulasi kehadiran (Hadir/Izin/Sakit/Alpa) khusus hari ini.
  - **Akses:** GURU, ADMIN
- **GET** `/api/attendances/report`
  - **Deskripsi:** Menarik rekapitulasi data bulanan/semester (mendukung format export).
  - **Akses:** GURU, ADMIN
- **GET** `/api/attendances/student/:studentId`
  - **Deskripsi:** Melihat riwayat absensi spesifik milik satu siswa.
  - **Akses:** GURU, ADMIN, ORANG_TUA

---

## 8. Modul Perizinan (`/api/permits`)

Alur pengajuan izin sakit/kepentingan tanpa kertas.

- **POST** `/api/permits`
  - **Deskripsi:** Mengajukan izin tidak masuk beserta lampiran pendukung (foto/surat).
  - **Akses:** ORANG_TUA
- **GET** `/api/permits`
  - **Deskripsi:** Melihat daftar antrean pengajuan izin yang butuh persetujuan.
  - **Akses:** GURU, ADMIN
- **PUT** `/api/permits/:id/approve`
  - **Deskripsi:** Menyetujui izin (otomatis mencatat ke tabel absensi).
  - **Akses:** GURU (Permission: `approve_permit`)
- **PUT** `/api/permits/:id/reject`
  - **Deskripsi:** Menolak pengajuan izin dengan menyertakan catatan penolakan.
  - **Akses:** GURU (Permission: `approve_permit`)
