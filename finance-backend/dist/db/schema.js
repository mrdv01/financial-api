"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.financialRecords = exports.users = void 0;
const sqlite_core_1 = require("drizzle-orm/sqlite-core");
const drizzle_orm_1 = require("drizzle-orm");
exports.users = (0, sqlite_core_1.sqliteTable)('users', {
    id: (0, sqlite_core_1.integer)('id').primaryKey({ autoIncrement: true }),
    name: (0, sqlite_core_1.text)('name').notNull(),
    email: (0, sqlite_core_1.text)('email').notNull().unique(),
    password: (0, sqlite_core_1.text)('password').notNull(),
    role: (0, sqlite_core_1.text)('role', { enum: ['viewer', 'analyst', 'admin'] }).notNull(),
    status: (0, sqlite_core_1.text)('status', { enum: ['active', 'inactive'] }).notNull().default('active'),
    createdAt: (0, sqlite_core_1.text)('created_at').notNull().default((0, drizzle_orm_1.sql) `(datetime('now'))`),
});
exports.financialRecords = (0, sqlite_core_1.sqliteTable)('financial_records', {
    id: (0, sqlite_core_1.integer)('id').primaryKey({ autoIncrement: true }),
    amount: (0, sqlite_core_1.real)('amount').notNull(),
    type: (0, sqlite_core_1.text)('type', { enum: ['income', 'expense'] }).notNull(),
    category: (0, sqlite_core_1.text)('category').notNull(),
    date: (0, sqlite_core_1.text)('date').notNull(),
    notes: (0, sqlite_core_1.text)('notes'),
    isDeleted: (0, sqlite_core_1.integer)('is_deleted', { mode: 'boolean' }).notNull().default(false),
    createdBy: (0, sqlite_core_1.integer)('created_by').notNull().references(() => exports.users.id),
    createdAt: (0, sqlite_core_1.text)('created_at').notNull().default((0, drizzle_orm_1.sql) `(datetime('now'))`),
    updatedAt: (0, sqlite_core_1.text)('updated_at').notNull().default((0, drizzle_orm_1.sql) `(datetime('now'))`),
});
