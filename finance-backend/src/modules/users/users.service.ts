import bcrypt from 'bcryptjs';
import { db } from '../../db';
import { users } from '../../db/schema';
import { eq } from 'drizzle-orm';
import { SafeUser } from '../../types';
import { AppError } from '../../middlewares/errorHandler';

export async function getAllUsers(): Promise<SafeUser[]> {
  const allUsers = db.select().from(users).all();

  return allUsers.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  }));
}

export async function getUserById(id: number): Promise<SafeUser> {
  const user = db.select().from(users).where(eq(users.id, id)).get();

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };
}

export async function createUser(data: {
  name: string;
  email: string;
  password: string;
  role: 'viewer' | 'analyst' | 'admin';
}): Promise<SafeUser> {
  // Hash password
  const hashedPassword = await bcrypt.hash(data.password, 10);

  // Insert user
  const result = db
    .insert(users)
    .values({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role,
    })
    .returning()
    .get();

  return {
    id: result.id,
    name: result.name,
    email: result.email,
    role: result.role,
    status: result.status,
    createdAt: result.createdAt,
  };
}

export async function updateUser(
  id: number,
  data: {
    name?: string;
    role?: 'viewer' | 'analyst' | 'admin';
    status?: 'active' | 'inactive';
  }
): Promise<SafeUser> {
  // Check if user exists
  const existingUser = db.select().from(users).where(eq(users.id, id)).get();

  if (!existingUser) {
    throw new AppError('User not found', 404);
  }

  // Update user
  const result = db
    .update(users)
    .set(data)
    .where(eq(users.id, id))
    .returning()
    .get();

  return {
    id: result.id,
    name: result.name,
    email: result.email,
    role: result.role,
    status: result.status,
    createdAt: result.createdAt,
  };
}

export async function deleteUser(id: number, requesterId: number): Promise<void> {
  // Prevent self-deletion
  if (id === requesterId) {
    throw new AppError('Cannot delete your own account', 400);
  }

  // Check if user exists
  const user = db.select().from(users).where(eq(users.id, id)).get();

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Hard delete
  db.delete(users).where(eq(users.id, id)).run();
}
