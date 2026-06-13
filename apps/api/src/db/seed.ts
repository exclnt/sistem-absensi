// File: apps/api/src/db/seed.ts

import { faker } from '@faker-js/faker/locale/id_ID';
import { randomUUID } from 'crypto';
import { db } from './index';
import { academicYears, classes, roles, students, users } from './schema';
import bcrypt from 'bcryptjs';

async function seed() {
  console.log('🌱 Membersihkan database lama...');
  await db.delete(students);
  await db.delete(classes);
  await db.delete(users);
  await db.delete(roles);
  await db.delete(academicYears);

  console.log('⚙️ Membuat data dasar (Roles & Tahun Ajaran)...');

  // 1. Buat Roles
  const [ortuRole] = await db.insert(roles).values({ name: 'ORANG_TUA' }).returning();
  const [guruRole] = await db.insert(roles).values({ name: 'GURU' }).returning();
  const [adminRole] = await db.insert(roles).values({ name: 'ADMIN' }).returning();

  // 2. Buat Tahun Ajaran
  const [tahunAjaran] = await db
    .insert(academicYears)
    .values({
      name: '2025/2026 Ganjil',
      isActive: true,
    })
    .returning();

  console.log('👨‍🏫 Mempekerjakan 3 Guru secara acak...');

  // 3. Buat 3 Guru
  const guruIds = [];
  for (let i = 0; i < 3; i++) {
    const [guru] = await db
      .insert(users)
      .values({
        email: faker.internet.email(),
        passwordHash: bcrypt.hashSync('password123', 10),
        roleId: guruRole!.id,
        fullName: `Pak ${faker.person.lastName()}`, // Contoh: Pak Santoso
      })
      .returning();
    guruIds.push(guru?.id);
  }

  console.log('🏫 Membangun 3 Kelas dan menugaskan Wali Kelas...');

  // 4. Buat 3 Kelas dan pasangkan dengan Guru yang baru dibuat
  const kelasIds = [];
  for (let i = 0; i < 3; i++) {
    const [kelasBaru] = await db
      .insert(classes)
      .values({
        name: `10-IPA-${i + 1}`,
        guardianTeacherId: guruIds[i], // Memasukkan Guru ke Kelas
      })
      .returning();
    kelasIds.push(kelasBaru?.id);
  }

  console.log('🧑‍🤝‍🧑 Membuat 20 Siswa beserta Orang Tuanya secara acak...');

  // 5. Buat 20 Pasang Orang Tua dan Anak
  for (let i = 0; i < 20; i++) {
    const [parent] = await db
      .insert(users)
      .values({
        email: faker.internet.email(),
        passwordHash: bcrypt.hashSync('password123', 10),
        roleId: ortuRole!.id,
        fullName: faker.person.fullName(),
      })
      .returning();

    const kelasAcak = kelasIds[Math.floor(Math.random() * kelasIds.length)];

    await db.insert(students).values({
      parentId: parent!.id,
      currentClassId: kelasAcak,
      nisn: faker.string.numeric(10),
      fullName: faker.person.fullName(),
      qrCodeString: randomUUID(),
      status: faker.helpers.arrayElement(['AKTIF', 'AKTIF', 'AKTIF', 'PINDAH']),
    });
  }

  console.log('✅ Selesai! Database SIABSEN sekarang punya Guru, Orang Tua, Siswa, dan Kelas.');
  process.exit();
}

seed();
