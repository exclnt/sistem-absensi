import type { Response, Request, NextFunction } from 'express';
import { AppError } from '../exceptions/app-error';
import { logger } from '../utils/logger';

export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: 'error',
      statusCode: err.statusCode,
      message: err.message,
    });
  }

  logger.error('Internal Server Error:', err);

  return res.status(500).json({
    status: 'error',
    statusCode: 500,
    message: 'Terjadi kesalahan internal pada server.',
  });
}
