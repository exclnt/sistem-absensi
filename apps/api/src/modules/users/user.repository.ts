import { db } from '../../db';
import { eq } from 'drizzle-orm';
import { users, roles } from '../../db/schema';

export class UserRepository {
  async findByEmailWithRole(email: string) {
    const result = await db
      .select({
        id: users.id,
        email: users.email,
        passwordHash: users.passwordHash,
        fullName: users.fullName,
        roleName: roles.name,
      })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(eq(users.email, email))
      .limit(1);

    return result.length > 0 ? result[0] : null;
  }
}
