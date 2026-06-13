// File: apps/api/src/db/seed-rbac.ts
import { db } from './index';
import { roles, permissions, rolePermissions } from './schema';

async function seedRbac() {
  console.log('🛡️ Membersihkan data RBAC lama...');
  await db.delete(rolePermissions);
  await db.delete(permissions);
  await db.delete(roles);

  console.log('🔑 Membuat Roles utama...');
  const [adminRole] = await db.insert(roles).values({ name: 'ADMIN' }).returning();
  const [guruRole] = await db.insert(roles).values({ name: 'GURU' }).returning();
  const [ortuRole] = await db.insert(roles).values({ name: 'ORANG_TUA' }).returning();

  console.log('🔐 Membuat Permissions...');
  const [pScan] = await db
    .insert(permissions)
    .values({ name: 'scan_qr', description: 'Memindai QR Siswa' })
    .returning();
  const [pApprove] = await db
    .insert(permissions)
    .values({ name: 'approve_permit', description: 'Menyetujui Izin' })
    .returning();
  const [pManageUser] = await db
    .insert(permissions)
    .values({ name: 'manage_users', description: 'Mengelola Data Pengguna' })
    .returning();

  console.log('🔗 Menghubungkan Role dan Permission...');
  await db.insert(rolePermissions).values([
    // Admin mendapatkan semua akses
    { roleId: adminRole!.id, permissionId: pScan!.id },
    { roleId: adminRole!.id, permissionId: pApprove!.id },
    { roleId: adminRole!.id, permissionId: pManageUser!.id },

    // Guru hanya bisa scan dan menyetujui izin
    { roleId: guruRole!.id, permissionId: pScan!.id },
    { roleId: guruRole!.id, permissionId: pApprove!.id },
  ]);

  console.log('✅ Seeding RBAC Selesai!');
  process.exit();
}

seedRbac();
