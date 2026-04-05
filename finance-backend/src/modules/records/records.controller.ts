import { Request, Response } from 'express';
import * as recordsService from './records.service';
import {
  createRecordSchema,
  updateRecordSchema,
  filterSchema,
} from './records.schema';
import { asyncHandler } from '../../middlewares/asyncHandler';
import { AppError } from '../../middlewares/errorHandler';

export const getRecordsController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  // Parse and validate query parameters
  const filterParams = {
    type: req.query.type as string | undefined,
    category: req.query.category as string | undefined,
    startDate: req.query.startDate as string | undefined,
    endDate: req.query.endDate as string | undefined,
    limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
    offset: req.query.offset ? parseInt(req.query.offset as string, 10) : undefined,
  };

  const validationResult = filterSchema.safeParse(filterParams);

  if (!validationResult.success) {
    throw validationResult.error;
  }

  const result = await recordsService.getRecords(validationResult.data);
  res.status(200).json(result);
});

export const getRecordByIdController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);

  if (isNaN(id)) {
    throw new AppError('Invalid record ID', 400);
  }

  const record = await recordsService.getRecordById(id);
  res.status(200).json(record);
});

export const createRecordController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const validationResult = createRecordSchema.safeParse(req.body);

  if (!validationResult.success) {
    throw validationResult.error;
  }

  // req.user is set by authenticate middleware
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const record = await recordsService.createRecord(validationResult.data, req.user.id);
  res.status(201).json(record);
});

export const updateRecordController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);

  if (isNaN(id)) {
    throw new AppError('Invalid record ID', 400);
  }

  const validationResult = updateRecordSchema.safeParse(req.body);

  if (!validationResult.success) {
    throw validationResult.error;
  }

  const record = await recordsService.updateRecord(id, validationResult.data);
  res.status(200).json(record);
});

export const softDeleteRecordController = asyncHandler(async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);

  if (isNaN(id)) {
    throw new AppError('Invalid record ID', 400);
  }

  await recordsService.softDeleteRecord(id);
  res.status(204).send();
});
