import { Request, Response } from 'express';
import * as dashboardService from './dashboard.service';
import { asyncHandler } from '../../middlewares/asyncHandler';
import { AppError } from '../../middlewares/errorHandler';

export const getSummary = asyncHandler(async (req: Request, res: Response) => {
  const summary = await dashboardService.getSummary();
  res.json(summary);
});

export const getCategoryBreakdown = asyncHandler(async (req: Request, res: Response) => {
  const breakdown = await dashboardService.getCategoryBreakdown();
  res.json(breakdown);
});

export const getRecentActivity = asyncHandler(async (req: Request, res: Response) => {
  const limitParam = req.query.limit as string | undefined;
  let limit = 10;

  if (limitParam) {
    const parsedLimit = parseInt(limitParam, 10);
    if (!isNaN(parsedLimit) && parsedLimit > 0 && parsedLimit <= 50) {
      limit = parsedLimit;
    } else if (parsedLimit > 50) {
      limit = 50;
    }
  }

  const records = await dashboardService.getRecentActivity(limit);
  res.json(records);
});

export const getMonthlyTrends = asyncHandler(async (req: Request, res: Response) => {
  const trends = await dashboardService.getMonthlyTrends();
  res.json(trends);
});
