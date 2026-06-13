import { Router } from 'express';
import authRouter from '../modules/auth/auth.routes';
import attendanceRouter from '../modules/attendances/attendance.routes';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/api/attendances', attendanceRouter);

export default apiRouter;
