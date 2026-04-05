import { db } from '../../db';
import { financialRecords } from '../../db/schema';
import { eq, sql, desc } from 'drizzle-orm';

interface Summary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  totalRecords: number;
}

interface CategoryBreakdown {
  category: string;
  type: string;
  total: number;
  count: number;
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

interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
  net: number;
}

export async function getSummary(): Promise<Summary> {
  // Calculate total income
  const incomeResult = db
    .select({ total: sql<number>`COALESCE(SUM(${financialRecords.amount}), 0)` })
    .from(financialRecords)
    .where(
      sql`${financialRecords.type} = 'income' AND ${financialRecords.isDeleted} = 0`
    )
    .get();

  const totalIncome = incomeResult?.total || 0;

  // Calculate total expenses
  const expensesResult = db
    .select({ total: sql<number>`COALESCE(SUM(${financialRecords.amount}), 0)` })
    .from(financialRecords)
    .where(
      sql`${financialRecords.type} = 'expense' AND ${financialRecords.isDeleted} = 0`
    )
    .get();

  const totalExpenses = expensesResult?.total || 0;

  // Count total records
  const countResult = db
    .select({ count: sql<number>`COUNT(*)` })
    .from(financialRecords)
    .where(eq(financialRecords.isDeleted, false))
    .get();

  const totalRecords = countResult?.count || 0;

  return {
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    totalRecords,
  };
}

export async function getCategoryBreakdown(): Promise<CategoryBreakdown[]> {
  const results = db
    .select({
      category: financialRecords.category,
      type: financialRecords.type,
      total: sql<number>`SUM(${financialRecords.amount})`,
      count: sql<number>`COUNT(*)`,
    })
    .from(financialRecords)
    .where(eq(financialRecords.isDeleted, false))
    .groupBy(financialRecords.category, financialRecords.type)
    .orderBy(sql`SUM(${financialRecords.amount}) DESC`)
    .all();

  return results;
}

export async function getRecentActivity(limit: number = 10): Promise<FinancialRecord[]> {
  const records = db
    .select()
    .from(financialRecords)
    .where(eq(financialRecords.isDeleted, false))
    .orderBy(desc(financialRecords.date), desc(financialRecords.createdAt))
    .limit(limit)
    .all();

  return records;
}

export async function getMonthlyTrends(): Promise<MonthlyTrend[]> {
  const results = db
    .select({
      month: sql<string>`strftime('%Y-%m', ${financialRecords.date})`,
      income: sql<number>`COALESCE(SUM(CASE WHEN ${financialRecords.type} = 'income' THEN ${financialRecords.amount} ELSE 0 END), 0)`,
      expenses: sql<number>`COALESCE(SUM(CASE WHEN ${financialRecords.type} = 'expense' THEN ${financialRecords.amount} ELSE 0 END), 0)`,
    })
    .from(financialRecords)
    .where(
      sql`${financialRecords.isDeleted} = 0 AND ${financialRecords.date} >= date('now', '-12 months')`
    )
    .groupBy(sql`strftime('%Y-%m', ${financialRecords.date})`)
    .orderBy(sql`strftime('%Y-%m', ${financialRecords.date}) ASC`)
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
