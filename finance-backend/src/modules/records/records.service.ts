import { db } from '../../db';
import { financialRecords } from '../../db/schema';
import { eq, and, gte, lte, sql } from 'drizzle-orm';
import { AppError } from '../../middlewares/errorHandler';

interface RecordFilters {
  type?: 'income' | 'expense';
  category?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

interface FinancialRecord {
  id: number;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  notes: string | null;
  isDeleted: boolean;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
}

export async function getRecords(
  filters: RecordFilters = {}
): Promise<{ data: FinancialRecord[]; total: number }> {
  const { type, category, startDate, endDate, limit = 50, offset = 0 } = filters;

  // Build where conditions
  const conditions = [eq(financialRecords.isDeleted, false)];

  if (type) {
    conditions.push(eq(financialRecords.type, type));
  }

  if (category) {
    conditions.push(eq(financialRecords.category, category));
  }

  if (startDate) {
    conditions.push(gte(financialRecords.date, startDate));
  }

  if (endDate) {
    conditions.push(lte(financialRecords.date, endDate));
  }

  const whereClause = and(...conditions);

  // Get total count
  const countResult = db
    .select({ count: sql<number>`count(*)` })
    .from(financialRecords)
    .where(whereClause)
    .get();

  const total = countResult?.count || 0;

  // Get paginated records
  const records = db
    .select()
    .from(financialRecords)
    .where(whereClause)
    .limit(limit)
    .offset(offset)
    .all();

  return {
    data: records,
    total,
  };
}

export async function getRecordById(id: number): Promise<FinancialRecord> {
  const record = db
    .select()
    .from(financialRecords)
    .where(and(eq(financialRecords.id, id), eq(financialRecords.isDeleted, false)))
    .get();

  if (!record) {
    throw new AppError('Record not found', 404);
  }

  return record;
}

export async function createRecord(
  data: {
    amount: number;
    type: 'income' | 'expense';
    category: string;
    date: string;
    notes?: string;
  },
  createdBy: number
): Promise<FinancialRecord> {
  const result = db
    .insert(financialRecords)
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

export async function updateRecord(
  id: number,
  data: {
    amount?: number;
    type?: 'income' | 'expense';
    category?: string;
    date?: string;
    notes?: string;
  }
): Promise<FinancialRecord> {
  // Check if record exists and not deleted
  const existingRecord = db
    .select()
    .from(financialRecords)
    .where(and(eq(financialRecords.id, id), eq(financialRecords.isDeleted, false)))
    .get();

  if (!existingRecord) {
    throw new AppError('Record not found', 404);
  }

  // Update record with current timestamp
  const result = db
    .update(financialRecords)
    .set({
      ...data,
      updatedAt: sql`(datetime('now'))`,
    })
    .where(eq(financialRecords.id, id))
    .returning()
    .get();

  return result;
}

export async function softDeleteRecord(id: number): Promise<void> {
  // Check if record exists and not already deleted
  const existingRecord = db
    .select()
    .from(financialRecords)
    .where(and(eq(financialRecords.id, id), eq(financialRecords.isDeleted, false)))
    .get();

  if (!existingRecord) {
    throw new AppError('Record not found', 404);
  }

  // Soft delete by setting isDeleted = 1
  db.update(financialRecords)
    .set({ isDeleted: true })
    .where(eq(financialRecords.id, id))
    .run();
}
