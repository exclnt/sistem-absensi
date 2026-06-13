import { AttendanceRepository } from './attendance.repository';
import { NotFoundError, BadRequestError } from '../../exceptions/app-error';

export class AttendanceService {
    private repo= new AttendanceRepository()

    async scanQr(qrCodeString: string){
        const student = await this.repo.findStudentByQr(qrCodeString)
        if (!student) throw new NotFoundError('QR Code tidak valid atau siswa tidak terdaftar.');

        const academicYear = await this.repo.getActiveAcademicYear()
        if(!academicYear)throw new BadRequestError('Sistem belum memiliki Tahun Ajaran yang aktif.');

        const now = new Date()

        const wibTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
        const year = wibTime.getFullYear();
        const month = String(wibTime.getMonth() + 1).padStart(2,'0');
        const day = String(wibTime.getDate()).padStart(2,'0');
        const todayStr = `${year}-${month}-${day}`
        
        const existingAttendance = await this.repo.checkAttedanceToday(student.id, todayStr);
        if (!existingAttendance) throw new BadRequestError(`Siswa bernama ${student.fullName} sudah absen hari ini.`);

        const attendance = await this.repo.createAttedance({
          studentId: student.id,
          classId: student.currentClassId!, 
          academicYearId: academicYear.id,
          date: todayStr,
          status: 'HADIR',
        });

        return {
          studentName: student.fullName,
          status: attendance!.status,
          date: todayStr,
        };
    }
}