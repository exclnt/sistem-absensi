import { Router } from 'express';
import { scanQr } from './attendance.controller';
import { validate } from '../../middlewares/validate';
import { scanQrSchema } from './attendance.validation';
import { requireAuth, requirePermission } from '../../middlewares/auth';

const attendanceRouter = Router();

attendanceRouter.post(
  '/scan',
  requireAuth,
  requirePermission('scan_qr'),
  validate(scanQrSchema),
  scanQr
);

export default attendanceRouter;