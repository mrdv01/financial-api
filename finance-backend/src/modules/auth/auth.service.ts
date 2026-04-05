import bcrypt from 'bcryptjs';
import { db } from '../../db';
import { users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { signToken } from '../../config/jwt';
import { SafeUser } from '../../types';
import { AppError } from '../../middlewares/errorHandler';

export async function login(
  email: string,
  password: string
): Promise<{ token: string; user: SafeUser }> {
  // Find user by email
  const user = db.select().from(users).where(eq(users.email, email)).get();

  if (!user) {
    throw new AppError('User not found', 401);
  }

  // Check if account is active
  if (user.status !== 'active') {
    throw new AppError('Account is inactive', 401);
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  
  if (!isPasswordValid) {
    throw new AppError('Invalid password', 401);
  }

  // Generate JWT token
  const token = signToken({
    id: user.id,
    role: user.role,
  });

  // Return token and user without password
  const safeUser: SafeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };

  return { token, user: safeUser };
}
