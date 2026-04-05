"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authenticate_1 = require("../../middlewares/authenticate");
const authorize_1 = require("../../middlewares/authorize");
const records_controller_1 = require("./records.controller");
const router = (0, express_1.Router)();
// Apply authentication to all routes
router.use(authenticate_1.authenticate);
// GET routes: accessible to viewer, analyst, admin
router.get('/', (0, authorize_1.authorize)('viewer', 'analyst', 'admin'), records_controller_1.getRecordsController);
router.get('/:id', (0, authorize_1.authorize)('viewer', 'analyst', 'admin'), records_controller_1.getRecordByIdController);
// POST, PATCH, DELETE routes: admin only
router.post('/', (0, authorize_1.authorize)('admin'), records_controller_1.createRecordController);
router.patch('/:id', (0, authorize_1.authorize)('admin'), records_controller_1.updateRecordController);
router.delete('/:id', (0, authorize_1.authorize)('admin'), records_controller_1.softDeleteRecordController);
exports.default = router;
