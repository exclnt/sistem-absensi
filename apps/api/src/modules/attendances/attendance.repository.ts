import { db } from '../../db';
import { students, attendances, academicYears } from '../../db/schema';
import { eq, and } from 'drizzle-orm';

export class AttendanceRepository {
  async findStudentByQr(qrCodeString: string) {
    const result = await db
      .select()
      .from(students)
      .where(eq(students.qrCodeString, qrCodeString))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  }

  async getActiveAcademicYear() {
    const result = await db
      .select()
      .from(academicYears)
      .where(eq(academicYears.isActive, true))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  }

  async checkAttedanceToday(studentId: string, date: string) {
    const result = await db
      .select()
      .from(attendances)
      .where(and(eq(attendances.studentId, studentId), eq(attendances.date, date)))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  }

  async createAttedance(data: {
    studentId: string;
    classId: number;
    academicYearId: number;
    date: string;
    status: 'HADIR' | 'IZIN' | 'SAKIT' | 'ALPA';
  }) {
    const [newAttendance] = await db.insert(attendances).values(data).returning();
    return newAttendance
  }

  
}
