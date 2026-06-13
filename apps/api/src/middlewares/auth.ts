import type { Request, Response, NextFunction } from 'express';
import { db } from '../db';
import { users, roles, rolePermissions, permissions } from '../db/schema';
import { eq } from 'drizzle-orm';
import { jwtUtils } from '../utils/jwt';
import { UnauthorizedError, ForbiddenError } from '../exceptions/app-error';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        permissions: string[];
      };
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Akses ditolak. Token tidak disediakan.');
    }

    const token = authHeader.split(' ')[1];

    if (!token) throw new UnauthorizedError('Format token tidak valid atau token kosong.');

    const decoded = jwtUtils.verifyToken(token) as { id: string; email: string };
    const userData = await db
      .select({
        userId: users.id,
        email: users.email,
        roleName: roles.name,
      })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(eq(users.id, decoded.id))
      .limit(1);

    if (userData.length === 0)
      throw new UnauthorizedError('Sesi tidak valid atau user tidak ditemukan.');

    const matchedUser = userData[0];

    if (!matchedUser) throw new UnauthorizedError('Sesi tidak valid atau user tidak ditemukan.');

    const userPerms = await db
      .select({
        permName: permissions.name,
      })
      .from(rolePermissions)
      .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
      .where(
        eq(
          rolePermissions.roleId,
          db.select({ id: users.roleId }).from(users).where(eq(users.id, matchedUser.userId))
        )
      );

    const permissionStrings = userPerms.map((p) => p.permName);

    req.user = {
      id: matchedUser.userId,
      email: matchedUser.email,
      role: matchedUser.roleName,
      permissions: permissionStrings,
    };

    next();
  } catch (error) {
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      next(new UnauthorizedError('Token telah kedaluwarsa. Silakan login kembali.'));
    } else {
      next(error);
    }
  }
}

export function requirePermission(permissionRequired: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Sistem gagal memverifikasi data pengguna.'));
    }

    const hasPermission = req.user.permissions.includes(permissionRequired);
    if (!hasPermission) {
      return next(
        new ForbiddenError(
          `Anda tidak memiliki hak akses [${permissionRequired}] untuk tindakan ini.`
        )
      );
    }

    next();
  };
}
