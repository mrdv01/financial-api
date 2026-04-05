"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRecords = getRecords;
exports.getRecordById = getRecordById;
exports.createRecord = createRecord;
exports.updateRecord = updateRecord;
exports.softDeleteRecord = softDeleteRecord;
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const errorHandler_1 = require("../../middlewares/errorHandler");
async function getRecords(filters = {}) {
    const { type, category, startDate, endDate, limit = 50, offset = 0 } = filters;
    // Build where conditions
    const conditions = [(0, drizzle_orm_1.eq)(schema_1.financialRecords.isDeleted, false)];
    if (type) {
        conditions.push((0, drizzle_orm_1.eq)(schema_1.financialRecords.type, type));
    }
    if (category) {
        conditions.push((0, drizzle_orm_1.eq)(schema_1.financialRecords.category, category));
    }
    if (startDate) {
        conditions.push((0, drizzle_orm_1.gte)(schema_1.financialRecords.date, startDate));
    }
    if (endDate) {
        conditions.push((0, drizzle_orm_1.lte)(schema_1.financialRecords.date, endDate));
    }
    const whereClause = (0, drizzle_orm_1.and)(...conditions);
    // Get total count
    const countResult = db_1.db
        .select({ count: (0, drizzle_orm_1.sql) `count(*)` })
        .from(schema_1.financialRecords)
        .where(whereClause)
        .get();
    const total = countResult?.count || 0;
    // Get paginated records
    const records = db_1.db
        .select()
        .from(schema_1.financialRecords)
        .where(whereClause)
        .limit(limit)
        .offset(offset)
        .all();
    return {
        data: records,
        total,
    };
}
async function getRecordById(id) {
    const record = db_1.db
        .select()
        .from(schema_1.financialRecords)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.financialRecords.id, id), (0, drizzle_orm_1.eq)(schema_1.financialRecords.isDeleted, false)))
        .get();
    if (!record) {
        throw new errorHandler_1.AppError('Record not found', 404);
    }
    return record;
}
async function createRecord(data, createdBy) {
    const result = db_1.db
        .insert(schema_1.financialRecords)
        .values({
        amount: data.amount,
        type: data.type,
        category: data.category,
        date: data.date,
        notes: data.notes || null,
        createdBy,
    })
        .returning()
        .get();
    return result;
}
async function updateRecord(id, data) {
    // Check if record exists and not deleted
    const existingRecord = db_1.db
        .select()
        .from(schema_1.financialRecords)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.financialRecords.id, id), (0, drizzle_orm_1.eq)(schema_1.financialRecords.isDeleted, false)))
        .get();
    if (!existingRecord) {
        throw new errorHandler_1.AppError('Record not found', 404);
    }
    // Update record with current timestamp
    const result = db_1.db
        .update(schema_1.financialRecords)
        .set({
        ...data,
        updatedAt: (0, drizzle_orm_1.sql) `(datetime('now'))`,
    })
        .where((0, drizzle_orm_1.eq)(schema_1.financialRecords.id, id))
        .returning()
        .get();
    return result;
}
async function softDeleteRecord(id) {
    // Check if record exists and not already deleted
    const existingRecord = db_1.db
        .select()
        .from(schema_1.financialRecords)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.financialRecords.id, id), (0, drizzle_orm_1.eq)(schema_1.financialRecords.isDeleted, false)))
        .get();
    if (!existingRecord) {
        throw new errorHandler_1.AppError('Record not found', 404);
    }
    // Soft delete by setting isDeleted = 1
    db_1.db.update(schema_1.financialRecords)
        .set({ isDeleted: true })
        .where((0, drizzle_orm_1.eq)(schema_1.financialRecords.id, id))
        .run();
}
