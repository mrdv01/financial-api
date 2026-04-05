"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.filterSchema = exports.updateRecordSchema = exports.createRecordSchema = void 0;
const zod_1 = require("zod");
exports.createRecordSchema = zod_1.z.object({
    amount: zod_1.z.number().positive('Amount must be a positive number'),
    type: zod_1.z.enum(['income', 'expense']),
    category: zod_1.z.string().min(1, 'Category is required'),
    date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    notes: zod_1.z.string().optional(),
});
exports.updateRecordSchema = zod_1.z
    .object({
    amount: zod_1.z.number().positive('Amount must be a positive number').optional(),
    type: zod_1.z.enum(['income', 'expense']).optional(),
    category: zod_1.z.string().min(1, 'Category is required').optional(),
    date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    notes: zod_1.z.string().optional(),
})
    .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
});
exports.filterSchema = zod_1.z.object({
    type: zod_1.z.enum(['income', 'expense']).optional(),
    category: zod_1.z.string().optional(),
    startDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be in YYYY-MM-DD format').optional(),
    endDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date must be in YYYY-MM-DD format').optional(),
    limit: zod_1.z.number().int().min(1).max(100).optional(),
    offset: zod_1.z.number().int().min(0).optional(),
});
