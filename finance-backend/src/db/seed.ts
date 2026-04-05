import { db } from './index';
import { users, financialRecords } from './schema';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Seeding database...');

  try {
    const existingViewer = db.select().from(users).where(eq(users.email, 'viewer@finance.com')).get();
    const existingAnalyst = db.select().from(users).where(eq(users.email, 'analyst@finance.com')).get();

    let viewerId: number;
    let analystId: number;

    if (existingViewer) {
      console.log('ℹ️  Viewer user already exists');
      viewerId = existingViewer.id;
    } else {
      console.log('Creating viewer user...');
      const hashedPassword1 = await bcrypt.hash('viewer123', 10);
      const viewer = db.insert(users).values({
        name: 'Viewer User',
        email: 'viewer@finance.com',
        password: hashedPassword1,
        role: 'viewer',
        status: 'active',
      }).returning().get();
      viewerId = viewer.id;
      console.log('✅ Created viewer user');
    }

    if (existingAnalyst) {
      console.log('ℹ️  Analyst user already exists');
      analystId = existingAnalyst.id;
    } else {
      console.log('Creating analyst user...');
      const hashedPassword2 = await bcrypt.hash('analyst123', 10);
      const analyst = db.insert(users).values({
        name: 'Analyst User',
        email: 'analyst@finance.com',
        password: hashedPassword2,
        role: 'analyst',
        status: 'active',
      }).returning().get();
      analystId = analyst.id;
      console.log('✅ Created analyst user');
    }

    console.log('Creating 20 financial records...');
    const recordsData = [
      { amount: 5000, type: 'income' as const, category: 'Salary', date: getDate(30), notes: 'Monthly salary' },
      { amount: 800, type: 'income' as const, category: 'Freelance', date: getDate(28), notes: 'Website project' },
      { amount: 1200, type: 'expense' as const, category: 'Rent', date: getDate(25), notes: 'Monthly rent' },
      { amount: 150, type: 'expense' as const, category: 'Utilities', date: getDate(24), notes: 'Electricity' },
      { amount: 300, type: 'expense' as const, category: 'Food', date: getDate(20), notes: 'Groceries' },
      { amount: 5000, type: 'income' as const, category: 'Salary', date: getDate(60), notes: 'Monthly salary' },
      { amount: 600, type: 'income' as const, category: 'Freelance', date: getDate(55), notes: 'Consulting work' },
      { amount: 1200, type: 'expense' as const, category: 'Rent', date: getDate(56), notes: 'Monthly rent' },
      { amount: 160, type: 'expense' as const, category: 'Utilities', date: getDate(54), notes: 'Gas bill' },
      { amount: 320, type: 'expense' as const, category: 'Food', date: getDate(50), notes: 'Dining' },
      { amount: 5000, type: 'income' as const, category: 'Salary', date: getDate(90), notes: 'Monthly salary' },
      { amount: 1200, type: 'expense' as const, category: 'Rent', date: getDate(86), notes: 'Monthly rent' },
      { amount: 155, type: 'expense' as const, category: 'Utilities', date: getDate(85), notes: 'Utilities' },
      { amount: 280, type: 'expense' as const, category: 'Food', date: getDate(80), notes: 'Groceries' },
      { amount: 5000, type: 'income' as const, category: 'Salary', date: getDate(120), notes: 'Monthly salary' },
      { amount: 1200, type: 'expense' as const, category: 'Rent', date: getDate(116), notes: 'Monthly rent' },
      { amount: 165, type: 'expense' as const, category: 'Utilities', date: getDate(115), notes: 'Utilities' },
      { amount: 310, type: 'expense' as const, category: 'Food', date: getDate(110), notes: 'Food' },
      { amount: 5000, type: 'income' as const, category: 'Salary', date: getDate(150), notes: 'Monthly salary' },
      { amount: 1200, type: 'expense' as const, category: 'Rent', date: getDate(146), notes: 'Monthly rent' },
    ];

    for (const record of recordsData) {
      db.insert(financialRecords).values({ ...record, createdBy: analystId }).run();
    }

    console.log(`✅ Created ${recordsData.length} records`);
    console.log('\n🎉 Seeding done!\n');
    console.log('Test Credentials:');
    console.log('Admin: admin@finance.com / admin123');
    console.log('Analyst: analyst@finance.com / analyst123');
    console.log('Viewer: viewer@finance.com / viewer123');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

function getDate(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
}

seed();
