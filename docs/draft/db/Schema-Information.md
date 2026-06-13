
# Dokumentasi Struktur Database SIABSEN (Update RBAC)

Berikut adalah penjelasan detail mengenai fungsi dan peran masing-masing tabel di dalam sistem SIABSEN yang sudah dioptimalkan menggunakan sistem hak akses dinamis (Role-Based Access Control).

### 1. Tabel `roles` (Jabatan/Peran)
Tabel ini mendefinisikan kelompok pengguna di dalam sistem.
* **Fungsi Utama:** Menyimpan nama level akses (contoh: "ADMIN", "GURU", "ORANG_TUA").
* **Konteks Aplikasi:** Menggantikan sistem *enum* statis sehingga sekolah dapat menambahkan peran baru (seperti "KEPALA_SEKOLAH" atau "SATPAM") di masa depan tanpa perlu mengubah kode sumber.

### 2. Tabel `permissions` (Hak Akses Spesifik)
Tabel ini berisi daftar semua tindakan atau fitur yang ada di aplikasi.
* **Fungsi Utama:** Menyimpan aksi spesifik (contoh: "scan_qr", "approve_permit", "view_dashboard").
* **Konteks Aplikasi:** Menjadi rujukan batasan otoritas yang bisa diatur secara modular untuk setiap peran.

### 3. Tabel `role_permissions` (Aturan Hak Akses)
Tabel jembatan (pivot) yang menghubungkan `roles` dan `permissions`.
* **Fungsi Utama:** Menentukan peran mana yang memiliki hak akses apa. 
* **Konteks Aplikasi:** Memungkinkan sistem perizinan yang dinamis. Jika Admin ingin "GURU" bisa menghapus murid, Admin cukup menambahkan relasinya di tabel ini via Web Portal.

### 4. Tabel `users` (Pengguna Sistem)
Tabel ini bertindak sebagai pusat autentikasi untuk seluruh platform SIABSEN.
* **Fungsi Utama:** Menyimpan kredensial login (email dan *password hash*) serta mengikat pengguna ke `role_id` tertentu.
* **Konteks Aplikasi:** Mengatur otorisasi lintas platform. Arah *login* (ke Web Portal atau Mobile App) dan menu yang ditampilkan akan bergantung pada hak akses dari `role_id` yang dimiliki pengguna.

### 5. Tabel `academic_years` (Tahun Ajaran)
Tabel ini mengatur garis waktu operasional sekolah.
* **Fungsi Utama:** Mencatat periode aktif pembelajaran, misalnya "2025/2026 Ganjil" atau "2025/2026 Genap".
* **Konteks Aplikasi:** Sangat krusial untuk menjaga integritas data historis. Dengan adanya tabel ini, data absensi murid di tahun lalu tidak akan berantakan atau tertimpa saat mereka mengalami kenaikan kelas di tahun ajaran baru.

### 6. Tabel `classes` (Data Kelas)
Tabel ini merepresentasikan pengelompokan ruang belajar di sekolah.
* **Fungsi Utama:** Menyimpan daftar kelas (contoh: "10-IPA-1") beserta guru yang ditugaskan sebagai wali kelas.
* **Konteks Aplikasi:** Memudahkan pembagian data secara logis. Relasi wali kelas memungkinkan pengembangan fitur ke depan di mana seorang guru bisa mendapatkan laporan khusus mengenai tingkat kehadiran murid-murid di kelas yang ia pegang.

### 7. Tabel `students` (Data Murid)
Tabel ini menyimpan profil siswa sebagai subjek utama yang dipantau dalam sistem SIABSEN.
* **Fungsi Utama:** Menampung identitas siswa (NISN, Nama) dan status akademiknya.
* **Konteks Aplikasi:** * Memiliki relasi ke `users` (*parent_id*) yang memungkinkan aplikasi Mobile secara otomatis memuat data anak di *dashboard* orang tua yang sedang *login*.
    * Menyimpan `qr_code_string`, yaitu teks acak terenkripsi yang di-*generate* oleh sistem untuk dicetak menjadi QR Code.
    * Kolom `status` memastikan bahwa murid yang sudah `LULUS` atau `PINDAH` tidak bisa lagi menggunakan QR Code mereka di gerbang sekolah.

### 8. Tabel `attendances` (Log Kehadiran)
Tabel transaksional inti tempat data *scanning* direkam setiap harinya.
* **Fungsi Utama:** Mencatat rincian kehadiran: siapa yang absen, kapan waktu masuk/pulang, dan status kehadirannya.
* **Konteks Aplikasi:** Diperbarui secara *real-time* saat guru menggunakan fitur *scanner*. Tabel ini menyimpan `class_id` dan `academic_year_id` pada saat *scan* dilakukan sebagai *snapshot* agar laporan masa lalu tetap sesuai dengan kelas lamanya. Memiliki batasan unik pada `student_id` dan `date` untuk mencegah absensi ganda.

### 9. Tabel `permits` (Pengajuan Izin & Dispensasi)
Tabel ini berfungsi sebagai antrean digital untuk menggantikan surat izin fisik.
* **Fungsi Utama:** Menampung riwayat pengajuan tidak masuk sekolah beserta alasan dan bukti lampirannya.
* **Konteks Aplikasi:** Saat orang tua mengirimkan izin dari Mobile App, data tersimpan di sini dengan status `PENDING`. Saat disetujui via Web Portal, sistem akan otomatis mencatatkan status `SAKIT` atau `IZIN` ke dalam tabel `attendances` untuk murid tersebut di hari yang bersangkutan.
