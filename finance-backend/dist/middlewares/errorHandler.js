"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
exports.errorHandler = errorHandler;
const zod_1 = require("zod");
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
function errorHandler(err, req, res, next) {
    // Handle AppError
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ error: err.message });
    }
    // Handle Zod validation errors
    if (err instanceof zod_1.ZodError) {
        const details = err.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
        }));
        return res.status(400).json({
            error: 'Validation error',
            details,
        });
    }
    // Log unexpected errors
    console.error('Unexpected error:', err);
    // Handle all other errors
    return res.status(500).json({ error: 'Internal server error' });
}
