"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.softDeleteRecordController = exports.updateRecordController = exports.createRecordController = exports.getRecordByIdController = exports.getRecordsController = void 0;
const recordsService = __importStar(require("./records.service"));
const records_schema_1 = require("./records.schema");
const asyncHandler_1 = require("../../middlewares/asyncHandler");
const errorHandler_1 = require("../../middlewares/errorHandler");
exports.getRecordsController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    // Parse and validate query parameters
    const filterParams = {
        type: req.query.type,
        category: req.query.category,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
        limit: req.query.limit ? parseInt(req.query.limit, 10) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset, 10) : undefined,
    };
    const validationResult = records_schema_1.filterSchema.safeParse(filterParams);
    if (!validationResult.success) {
        throw validationResult.error;
    }
    const result = await recordsService.getRecords(validationResult.data);
    res.status(200).json(result);
});
exports.getRecordByIdController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        throw new errorHandler_1.AppError('Invalid record ID', 400);
    }
    const record = await recordsService.getRecordById(id);
    res.status(200).json(record);
});
exports.createRecordController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const validationResult = records_schema_1.createRecordSchema.safeParse(req.body);
    if (!validationResult.success) {
        throw validationResult.error;
    }
    // req.user is set by authenticate middleware
    if (!req.user) {
        throw new errorHandler_1.AppError('Authentication required', 401);
    }
    const record = await recordsService.createRecord(validationResult.data, req.user.id);
    res.status(201).json(record);
});
exports.updateRecordController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        throw new errorHandler_1.AppError('Invalid record ID', 400);
    }
    const validationResult = records_schema_1.updateRecordSchema.safeParse(req.body);
    if (!validationResult.success) {
        throw validationResult.error;
    }
    const record = await recordsService.updateRecord(id, validationResult.data);
    res.status(200).json(record);
});
exports.softDeleteRecordController = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
        throw new errorHandler_1.AppError('Invalid record ID', 400);
    }
    await recordsService.softDeleteRecord(id);
    res.status(204).send();
});
