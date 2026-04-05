import { db } from './index';
import { users, financialRecords } from './schema';
import { sql } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export async function runMigrations() {
  console.log('Running database migrations...');

  // Create users table
  db.run(sql`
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
  db.run(sql`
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
  const existingAdmin = db.select().from(users).where(sql`email = 'admin@finance.com'`).get();

  if (!existingAdmin) {
    console.log('Seeding default admin user...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    db.insert(users).values({
      name: 'Admin',
      email: 'admin@finance.com',
      password: hashedPassword,
      role: 'admin',
      status: 'active',
    }).run();

    console.log('Default admin user created');
  } else {
    console.log('Admin user already exists');
  }

  console.log('Database ready');
}
