"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginController = void 0;
const zod_1 = require("zod");
const auth_service_1 = require("./auth.service");
const asyncHandler_1 = require("../../middlewares/asyncHandler");
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
});
exports.loginController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    // Validate request body
    const validationResult = loginSchema.safeParse(req.body);
    if (!validationResult.success) {
        throw validationResult.error;
    }
    const { email, password } = validationResult.data;
    // Call login service
    const result = await (0, auth_service_1.login)(email, password);
    res.status(200).json(result);
});
