import { Request, Response } from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from './users.service';
import { createUserSchema, updateUserSchema } from './users.schema';
import { asyncHandler } from '../../middlewares/asyncHandler';
import { AppError } from '../../middlewares/errorHandler';

export const getAllUsersController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const users = await getAllUsers();
  res.status(200).json(users);
});

export const getUserByIdController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);

  if (isNaN(id)) {
    throw new AppError('Invalid user ID', 400);
  }

  const user = await getUserById(id);
  res.status(200).json(user);
});

export const createUserController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const validationResult = createUserSchema.safeParse(req.body);

  if (!validationResult.success) {
    throw validationResult.error;
  }

  const user = await createUser(validationResult.data);
  res.status(201).json(user);
});

export const updateUserController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);

  if (isNaN(id)) {
    throw new AppError('Invalid user ID', 400);
  }

  const validationResult = updateUserSchema.safeParse(req.body);

  if (!validationResult.success) {
    throw validationResult.error;
  }

  const user = await updateUser(id, validationResult.data);
  res.status(200).json(user);
});

export const deleteUserController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);

  if (isNaN(id)) {
    throw new AppError('Invalid user ID', 400);
  }

  // req.user is set by authenticate middleware
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  await deleteUser(id, req.user.id);
  res.status(204).send();
});
