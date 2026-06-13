import bcrypt from 'bcryptjs';
import { UserRepository } from '../users/user.repository';
import { jwtUtils } from '../../utils/jwt';
import { UnauthorizedError } from '../../exceptions/app-error';

export class AuthService {
  private userRepo = new UserRepository();

  async login(email: string, passwordPlain: string) {
    const user = await this.userRepo.findByEmailWithRole(email);
    if (!user) throw new UnauthorizedError('Email atau password salah.');

    const isPasswordValid = await bcrypt.compare(passwordPlain, user.passwordHash);
    if (!isPasswordValid) throw new UnauthorizedError('Email atau password salah.');

    const token = jwtUtils.generateToken({ id: user.id, email: user.email });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.roleName,
      },
    };
  }
}
