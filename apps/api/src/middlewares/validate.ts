import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';
import { BadRequestError } from '../exceptions/app-error';

export const validate =
  (schema: ZodType) => async (req: Request, res: Response, next: NextFunction) => {
    const result = await schema.safeParseAsync({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const firstErrorMessage = result.error.issues[0]?.message;

      return next(new BadRequestError(firstErrorMessage));
    }

    return next();
  };
