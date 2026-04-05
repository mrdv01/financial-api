"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authenticate_1 = require("../../middlewares/authenticate");
const authorize_1 = require("../../middlewares/authorize");
const users_controller_1 = require("./users.controller");
const router = (0, express_1.Router)();
// Apply authentication and admin authorization to all routes
router.use(authenticate_1.authenticate);
router.use((0, authorize_1.authorize)('admin'));
router.get('/', users_controller_1.getAllUsersController);
router.get('/:id', users_controller_1.getUserByIdController);
router.post('/', users_controller_1.createUserController);
router.patch('/:id', users_controller_1.updateUserController);
router.delete('/:id', users_controller_1.deleteUserController);
exports.default = router;
