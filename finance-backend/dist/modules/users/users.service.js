"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllUsers = getAllUsers;
exports.getUserById = getUserById;
exports.createUser = createUser;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const errorHandler_1 = require("../../middlewares/errorHandler");
async function getAllUsers() {
    const allUsers = db_1.db.select().from(schema_1.users).all();
    return allUsers.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
    }));
}
async function getUserById(id) {
    const user = db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, id)).get();
    if (!user) {
        throw new errorHandler_1.AppError('User not found', 404);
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
async function createUser(data) {
    // Hash password
    const hashedPassword = await bcryptjs_1.default.hash(data.password, 10);
    // Insert user
    const result = db_1.db
        .insert(schema_1.users)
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
async function updateUser(id, data) {
    // Check if user exists
    const existingUser = db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, id)).get();
    if (!existingUser) {
        throw new errorHandler_1.AppError('User not found', 404);
    }
    // Update user
    const result = db_1.db
        .update(schema_1.users)
        .set(data)
        .where((0, drizzle_orm_1.eq)(schema_1.users.id, id))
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
async function deleteUser(id, requesterId) {
    // Prevent self-deletion
    if (id === requesterId) {
        throw new errorHandler_1.AppError('Cannot delete your own account', 400);
    }
    // Check if user exists
    const user = db_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, id)).get();
    if (!user) {
        throw new errorHandler_1.AppError('User not found', 404);
    }
    // Hard delete
    db_1.db.delete(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.id, id)).run();
}
