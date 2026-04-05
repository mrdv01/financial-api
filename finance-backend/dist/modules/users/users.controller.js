"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteUserController = exports.updateUserController = exports.createUserController = exports.getUserByIdController = exports.getAllUsersController = void 0;
const users_service_1 = require("./users.service");
const users_schema_1 = require("./users.schema");
const asyncHandler_1 = require("../../middlewares/asyncHandler");
const errorHandler_1 = require("../../middlewares/errorHandler");
exports.getAllUsersController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const users = await (0, users_service_1.getAllUsers)();
    res.status(200).json(users);
});
exports.getUserByIdController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        throw new errorHandler_1.AppError('Invalid user ID', 400);
    }
    const user = await (0, users_service_1.getUserById)(id);
    res.status(200).json(user);
});
exports.createUserController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const validationResult = users_schema_1.createUserSchema.safeParse(req.body);
    if (!validationResult.success) {
        throw validationResult.error;
    }
    const user = await (0, users_service_1.createUser)(validationResult.data);
    res.status(201).json(user);
});
exports.updateUserController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        throw new errorHandler_1.AppError('Invalid user ID', 400);
    }
    const validationResult = users_schema_1.updateUserSchema.safeParse(req.body);
    if (!validationResult.success) {
        throw validationResult.error;
    }
    const user = await (0, users_service_1.updateUser)(id, validationResult.data);
    res.status(200).json(user);
});
exports.deleteUserController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        throw new errorHandler_1.AppError('Invalid user ID', 400);
    }
    // req.user is set by authenticate middleware
    if (!req.user) {
        throw new errorHandler_1.AppError('Authentication required', 401);
    }
    await (0, users_service_1.deleteUser)(id, req.user.id);
    res.status(204).send();
});
