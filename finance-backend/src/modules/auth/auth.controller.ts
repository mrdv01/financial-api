import { Request, Response } from 'express';
import { z } from 'zod';
import { login } from './auth.service';
import { asyncHandler } from '../../middlewares/asyncHandler';

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginController = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  // Validate request body
  const validationResult = loginSchema.safeParse(req.body);

  if (!validationResult.success) {
    throw validationResult.error;
  }

  const { email, password } = validationResult.data;

  // Call login service
  const result = await login(email, password);

  res.status(200).json(result);
});
