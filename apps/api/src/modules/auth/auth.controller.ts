import type { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { BadRequestError } from '../../exceptions/app-error';

const authService = new AuthService();

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;

    const loginData = await authService.login(email, password);

    return res.status(200).json({
      status: 'success',
      message: 'Login berhasil.',
      data: loginData,
    });
  } catch (error) {
    next(error);
  }
}
