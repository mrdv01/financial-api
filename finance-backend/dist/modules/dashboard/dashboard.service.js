"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSummary = getSummary;
exports.getCategoryBreakdown = getCategoryBreakdown;
exports.getRecentActivity = getRecentActivity;
exports.getMonthlyTrends = getMonthlyTrends;
const db_1 = require("../../db");
const schema_1 = require("../../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
async function getSummary() {
    // Calculate total income
    const incomeResult = db_1.db
        .select({ total: (0, drizzle_orm_1.sql) `COALESCE(SUM(${schema_1.financialRecords.amount}), 0)` })
        .from(schema_1.financialRecords)
        .where((0, drizzle_orm_1.sql) `${schema_1.financialRecords.type} = 'income' AND ${schema_1.financialRecords.isDeleted} = 0`)
        .get();
    const totalIncome = incomeResult?.total || 0;
    // Calculate total expenses
    const expensesResult = db_1.db
        .select({ total: (0, drizzle_orm_1.sql) `COALESCE(SUM(${schema_1.financialRecords.amount}), 0)` })
        .from(schema_1.financialRecords)
        .where((0, drizzle_orm_1.sql) `${schema_1.financialRecords.type} = 'expense' AND ${schema_1.financialRecords.isDeleted} = 0`)
        .get();
    const totalExpenses = expensesResult?.total || 0;
    // Count total records
    const countResult = db_1.db
        .select({ count: (0, drizzle_orm_1.sql) `COUNT(*)` })
        .from(schema_1.financialRecords)
        .where((0, drizzle_orm_1.eq)(schema_1.financialRecords.isDeleted, false))
        .get();
    const totalRecords = countResult?.count || 0;
    return {
        totalIncome,
        totalExpenses,
        netBalance: totalIncome - totalExpenses,
        totalRecords,
    };
}
async function getCategoryBreakdown() {
    const results = db_1.db
        .select({
        category: schema_1.financialRecords.category,
        type: schema_1.financialRecords.type,
        total: (0, drizzle_orm_1.sql) `SUM(${schema_1.financialRecords.amount})`,
        count: (0, drizzle_orm_1.sql) `COUNT(*)`,
    })
        .from(schema_1.financialRecords)
        .where((0, drizzle_orm_1.eq)(schema_1.financialRecords.isDeleted, false))
        .groupBy(schema_1.financialRecords.category, schema_1.financialRecords.type)
        .orderBy((0, drizzle_orm_1.sql) `SUM(${schema_1.financialRecords.amount}) DESC`)
        .all();
    return results;
}
async function getRecentActivity(limit = 10) {
    const records = db_1.db
        .select()
        .from(schema_1.financialRecords)
        .where((0, drizzle_orm_1.eq)(schema_1.financialRecords.isDeleted, false))
        .orderBy((0, drizzle_orm_1.desc)(schema_1.financialRecords.date), (0, drizzle_orm_1.desc)(schema_1.financialRecords.createdAt))
        .limit(limit)
        .all();
    return records;
}
async function getMonthlyTrends() {
    const results = db_1.db
        .select({
        month: (0, drizzle_orm_1.sql) `strftime('%Y-%m', ${schema_1.financialRecords.date})`,
        income: (0, drizzle_orm_1.sql) `COALESCE(SUM(CASE WHEN ${schema_1.financialRecords.type} = 'income' THEN ${schema_1.financialRecords.amount} ELSE 0 END), 0)`,
        expenses: (0, drizzle_orm_1.sql) `COALESCE(SUM(CASE WHEN ${schema_1.financialRecords.type} = 'expense' THEN ${schema_1.financialRecords.amount} ELSE 0 END), 0)`,
    })
        .from(schema_1.financialRecords)
        .where((0, drizzle_orm_1.sql) `${schema_1.financialRecords.isDeleted} = 0 AND ${schema_1.financialRecords.date} >= date('now', '-12 months')`)
        .groupBy((0, drizzle_orm_1.sql) `strftime('%Y-%m', ${schema_1.financialRecords.date})`)
        .orderBy((0, drizzle_orm_1.sql) `strftime('%Y-%m', ${schema_1.financialRecords.date}) ASC`)
        .all();
    // Calculate net for each month
    const trends = results.map((row) => ({
        month: row.month,
        income: row.income,
        expenses: row.expenses,
        net: row.income - row.expenses,
    }));
    return trends;
}
