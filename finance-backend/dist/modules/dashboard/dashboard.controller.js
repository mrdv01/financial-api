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
exports.getMonthlyTrends = exports.getRecentActivity = exports.getCategoryBreakdown = exports.getSummary = void 0;
const dashboardService = __importStar(require("./dashboard.service"));
const asyncHandler_1 = require("../../middlewares/asyncHandler");
exports.getSummary = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const summary = await dashboardService.getSummary();
    res.json(summary);
});
exports.getCategoryBreakdown = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const breakdown = await dashboardService.getCategoryBreakdown();
    res.json(breakdown);
});
exports.getRecentActivity = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const limitParam = req.query.limit;
    let limit = 10;
    if (limitParam) {
        const parsedLimit = parseInt(limitParam, 10);
        if (!isNaN(parsedLimit) && parsedLimit > 0 && parsedLimit <= 50) {
            limit = parsedLimit;
        }
        else if (parsedLimit > 50) {
            limit = 50;
        }
    }
    const records = await dashboardService.getRecentActivity(limit);
    res.json(records);
});
exports.getMonthlyTrends = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const trends = await dashboardService.getMonthlyTrends();
    res.json(trends);
});
