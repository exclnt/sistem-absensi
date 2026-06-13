### 1. Tabel `roles`

| Kolom | Tipe Data | Keterangan & Constraints |
| --- | --- | --- |
| `id` | Integer | **Primary Key**, Auto Increment |
| `name` | String | **Unique**, Not Null (Contoh: "ADMIN", "GURU") |
| `created_at` | Timestamp | Default `CURRENT_TIMESTAMP` |

### 2. Tabel `permissions`

| Kolom | Tipe Data | Keterangan & Constraints |
| --- | --- | --- |
| `id` | Integer | **Primary Key**, Auto Increment |
| `name` | String | **Unique**, Not Null (Contoh: "scan_qr", "approve_permit") |
| `description` | String | Nullable |
| `created_at` | Timestamp | Default `CURRENT_TIMESTAMP` |

### 3. Tabel `role_permissions`

| Kolom | Tipe Data | Keterangan & Constraints |
| --- | --- | --- |
| `role_id` | Integer | **Foreign Key** ke `roles.id` (On Delete: Cascade) |
| `permission_id` | Integer | **Foreign Key** ke `permissions.id` (On Delete: Cascade) |

> **Note:** Kombinasi `role_id` dan `permission_id` harus **Unique** (mencegah duplikasi hak akses pada role yang sama).

### 4. Tabel `users`

| Kolom | Tipe Data | Keterangan & Constraints |
| --- | --- | --- |
| `id` | String (UUID) | **Primary Key** |
| `email` | String | **Unique**, Not Null |
| `password_hash` | String | Not Null |
| `role_id` | Integer | **Foreign Key** ke `roles.id` (Not Null) |
| `full_name` | String | Not Null |
| `created_at` | Timestamp | Default `CURRENT_TIMESTAMP` |
| `updated_at` | Timestamp | Default `CURRENT_TIMESTAMP` |

### 5. Tabel `academic_years`

| Kolom | Tipe Data | Keterangan & Constraints |
| --- | --- | --- |
| `id` | Integer | **Primary Key**, Auto Increment |
| `name` | String | Not Null (Contoh: "2025/2026 Ganjil") |
| `is_active` | Boolean | Default `false` |
| `created_at` | Timestamp | Default `CURRENT_TIMESTAMP` |

### 6. Tabel `classes`

| Kolom | Tipe Data | Keterangan & Constraints |
| --- | --- | --- |
| `id` | Integer | **Primary Key**, Auto Increment |
| `name` | String | Not Null (Contoh: "10-IPA-1") |
| `guardian_teacher_id` | String (UUID) | **Foreign Key** ke `users.id` (On Delete: Set Null) |
| `created_at` | Timestamp | Default `CURRENT_TIMESTAMP` |

### 7. Tabel `students`

| Kolom | Tipe Data | Keterangan & Constraints |
| --- | --- | --- |
| `id` | String (UUID) | **Primary Key** |
| `parent_id` | String (UUID) | **Foreign Key** ke `users.id` (On Delete: Set Null) |
| `current_class_id` | Integer | **Foreign Key** ke `classes.id` (On Delete: Set Null) |
| `nisn` | String | **Unique**, Not Null |
| `full_name` | String | Not Null |
| `qr_code_string` | String | **Unique**, Not Null |
| `status` | Enum | `AKTIF`, `LULUS`, `PINDAH`, `KELUAR`, `NONAKTIF` (Default `AKTIF`) |
| `created_at` | Timestamp | Default `CURRENT_TIMESTAMP` |
| `updated_at` | Timestamp | Default `CURRENT_TIMESTAMP` |

### 8. Tabel `attendances`

| Kolom | Tipe Data | Keterangan & Constraints |
| --- | --- | --- |
| `id` | Integer | **Primary Key**, Auto Increment |
| `student_id` | String (UUID) | **Foreign Key** ke `students.id` (On Delete: Cascade) |
| `class_id` | Integer | **Foreign Key** ke `classes.id` |
| `academic_year_id` | Integer | **Foreign Key** ke `academic_years.id` |
| `date` | String/Date | Not Null |
| `check_in_time` | Timestamp | Nullable |
| `check_out_time` | Timestamp | Nullable |
| `status` | Enum | `HADIR`, `SAKIT`, `IZIN`, `ALPA`, `DISPENSASI` (Default `HADIR`) |
| `created_at` | Timestamp | Default `CURRENT_TIMESTAMP` |

> **Note:** Kombinasi `student_id` dan `date` harus **Unique** (mencegah absen ganda di hari yang sama).

### 9. Tabel `permits`

| Kolom | Tipe Data | Keterangan & Constraints |
| --- | --- | --- |
| `id` | String (UUID) | **Primary Key** |
| `student_id` | String (UUID) | **Foreign Key** ke `students.id` (On Delete: Cascade) |
| `permit_type` | Enum | `SAKIT`, `IZIN`, `DISPENSASI` |
| `reason` | Text | Not Null |
| `attachment_url` | String | Nullable |
| `status` | Enum | `PENDING`, `APPROVED`, `REJECTED` (Default `PENDING`) |
| `request_date` | String/Date | Not Null |
| `created_at` | Timestamp | Default `CURRENT_TIMESTAMP` |
| `updated_at` | Timestamp | Default `CURRENT_TIMESTAMP` |