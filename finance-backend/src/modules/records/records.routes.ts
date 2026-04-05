import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';
import {
  getRecordsController,
  getRecordByIdController,
  createRecordController,
  updateRecordController,
  softDeleteRecordController,
} from './records.controller';

const router = Router();

// Apply authentication to all routes
router.use(authenticate);

// GET routes: accessible to viewer, analyst, admin
router.get('/', authorize('viewer', 'analyst', 'admin'), getRecordsController);
router.get('/:id', authorize('viewer', 'analyst', 'admin'), getRecordByIdController);

// POST, PATCH, DELETE routes: admin only
router.post('/', authorize('admin'), createRecordController);
router.patch('/:id', authorize('admin'), updateRecordController);
router.delete('/:id', authorize('admin'), softDeleteRecordController);

export default router;
