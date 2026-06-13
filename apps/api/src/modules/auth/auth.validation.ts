import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    email: z.email('Format email tidak valid.'),
    password: z.string('Password wajib diisi.').min(6, 'Password minimal 6 karakter.'),
  }),
});
