"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runMigrations = runMigrations;
const index_1 = require("./index");
const schema_1 = require("./schema");
const drizzle_orm_1 = require("drizzle-orm");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
async function runMigrations() {
    console.log('Running database migrations...');
    // Create users table
    index_1.db.run((0, drizzle_orm_1.sql) `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('viewer', 'analyst', 'admin')),
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
    // Create financial_records table
    index_1.db.run((0, drizzle_orm_1.sql) `
    CREATE TABLE IF NOT EXISTS financial_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL CHECK(amount > 0),
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      created_by INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `);
    console.log('Tables created successfully');
    // Seed default admin user if not exists
    const existingAdmin = index_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.sql) `email = 'admin@finance.com'`).get();
    if (!existingAdmin) {
        console.log('Seeding default admin user...');
        const hashedPassword = await bcryptjs_1.default.hash('admin123', 10);
        index_1.db.insert(schema_1.users).values({
            name: 'Admin',
            email: 'admin@finance.com',
            password: hashedPassword,
            role: 'admin',
            status: 'active',
        }).run();
        console.log('Default admin user created');
    }
    else {
        console.log('Admin user already exists');
    }
    console.log('Database ready');
}
