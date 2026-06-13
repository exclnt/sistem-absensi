import { integer, primaryKey, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export const roles = sqliteTable('roles', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const permissions = sqliteTable('permissions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  description: text('description'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const rolePermissions = sqliteTable('role_permissions',{
    roleId: integer('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    permissionId: integer('permission_id')
      .notNull()
      .references(() => permissions.id, { onDelete: 'cascade' }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.roleId, t.permissionId] }),
  })
);

export const users = sqliteTable('users', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  roleId: integer('role_id')
    .notNull()
    .references(() => roles.id),
  fullName: text('full_name').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

export const academicYears = sqliteTable('academic_years', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).default(false),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const classes = sqliteTable('classes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  guardianTeacherId: text('guardian_teacher_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

export const students = sqliteTable('students', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  parentId: text('parent_id').references(() => users.id, { onDelete: 'set null' }),
  currentClassId: integer('current_class_id').references(() => classes.id, {
    onDelete: 'set null',
  }),
  nisn: text('nisn').notNull().unique(),
  fullName: text('full_name').notNull(),
  qrCodeString: text('qr_code_string').notNull().unique(),
  status: text('status', { enum: ['AKTIF', 'LULUS', 'PINDAH', 'KELUAR', 'NONAKTIF'] }).default(
    'AKTIF'
  ),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

export const attendances = sqliteTable(
  'attendances',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    studentId: text('student_id')
      .notNull()
      .references(() => students.id, { onDelete: 'cascade' }),
    classId: integer('class_id')
      .notNull()
      .references(() => classes.id),
    academicYearId: integer('academic_year_id')
      .notNull()
      .references(() => academicYears.id),
    date: text('date').notNull(),
    checkInTime: text('check_in_time'),
    checkOutTime: text('check_out_time'),
    status: text('status', { enum: ['HADIR', 'SAKIT', 'IZIN', 'ALPA', 'DISPENSASI'] }).default(
      'HADIR'
    ),
    createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => ({
    unqStudentDate: unique().on(t.studentId, t.date),
  })
);

export const permits = sqliteTable('permits', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  studentId: text('student_id')
    .notNull()
    .references(() => students.id, { onDelete: 'cascade' }),
  permitType: text('permit_type', { enum: ['SAKIT', 'IZIN', 'DISPENSASI'] }).notNull(),
  reason: text('reason').notNull(),
  attachmentUrl: text('attachment_url'),
  status: text('status', { enum: ['PENDING', 'APPROVED', 'REJECTED'] }).default('PENDING'),
  requestDate: text('request_date').notNull(),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});
