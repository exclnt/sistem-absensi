import type { Request, Response, NextFunction } from 'express';
import { AttendanceService } from './attendance.service';

const attedanceService = new AttendanceService();

export async function scanQr(req: Request, res: Response, next: NextFunction) {
  try {
    const { qrCodeString } = req.body;

    const attendanceData = await attedanceService.scanQr(qrCodeString);

    return res.status(200).json({
      status: 'success',
      message: 'Kehadiran berhasil dicatat.',
      data: attendanceData,
    });
  } catch (error) {
    next(error);
  }
}
