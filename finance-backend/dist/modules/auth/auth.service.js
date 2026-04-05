"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const jwt_1 = require("../../config/jwt");
const errorHandler_1 = require("../../middlewares/errorHandler");
async function login(email, password) {
    // Find user by email
    const user = db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.email, email)).get();
    if (!user) {
        throw new errorHandler_1.AppError('User not found', 401);
    }
    // Check if account is active
    if (user.status !== 'active') {
        throw new errorHandler_1.AppError('Account is inactive', 401);
    }
    // Verify password
    const isPasswordValid = await bcryptjs_1.default.compare(password, user.password);
    if (!isPasswordValid) {
        throw new errorHandler_1.AppError('Invalid password', 401);
    }
    // Generate JWT token
    const token = (0, jwt_1.signToken)({
        id: user.id,
        role: user.role,
    });
    // Return token and user without password
    const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
    };
    return { token, user: safeUser };
}
