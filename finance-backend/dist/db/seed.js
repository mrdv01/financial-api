"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
const schema_1 = require("./schema");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const drizzle_orm_1 = require("drizzle-orm");
async function seed() {
    console.log('🌱 Seeding database...');
    try {
        const existingViewer = index_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.email, 'viewer@finance.com')).get();
        const existingAnalyst = index_1.db.select().from(schema_1.users).where((0, drizzle_orm_1.eq)(schema_1.users.email, 'analyst@finance.com')).get();
        let viewerId;
        let analystId;
        if (existingViewer) {
            console.log('ℹ️  Viewer user already exists');
            viewerId = existingViewer.id;
        }
        else {
            console.log('Creating viewer user...');
            const hashedPassword1 = await bcryptjs_1.default.hash('viewer123', 10);
            const viewer = index_1.db.insert(schema_1.users).values({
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
        }
        else {
            console.log('Creating analyst user...');
            const hashedPassword2 = await bcryptjs_1.default.hash('analyst123', 10);
            const analyst = index_1.db.insert(schema_1.users).values({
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
            { amount: 5000, type: 'income', category: 'Salary', date: getDate(30), notes: 'Monthly salary' },
            { amount: 800, type: 'income', category: 'Freelance', date: getDate(28), notes: 'Website project' },
            { amount: 1200, type: 'expense', category: 'Rent', date: getDate(25), notes: 'Monthly rent' },
            { amount: 150, type: 'expense', category: 'Utilities', date: getDate(24), notes: 'Electricity' },
            { amount: 300, type: 'expense', category: 'Food', date: getDate(20), notes: 'Groceries' },
            { amount: 5000, type: 'income', category: 'Salary', date: getDate(60), notes: 'Monthly salary' },
            { amount: 600, type: 'income', category: 'Freelance', date: getDate(55), notes: 'Consulting work' },
            { amount: 1200, type: 'expense', category: 'Rent', date: getDate(56), notes: 'Monthly rent' },
            { amount: 160, type: 'expense', category: 'Utilities', date: getDate(54), notes: 'Gas bill' },
            { amount: 320, type: 'expense', category: 'Food', date: getDate(50), notes: 'Dining' },
            { amount: 5000, type: 'income', category: 'Salary', date: getDate(90), notes: 'Monthly salary' },
            { amount: 1200, type: 'expense', category: 'Rent', date: getDate(86), notes: 'Monthly rent' },
            { amount: 155, type: 'expense', category: 'Utilities', date: getDate(85), notes: 'Utilities' },
            { amount: 280, type: 'expense', category: 'Food', date: getDate(80), notes: 'Groceries' },
            { amount: 5000, type: 'income', category: 'Salary', date: getDate(120), notes: 'Monthly salary' },
            { amount: 1200, type: 'expense', category: 'Rent', date: getDate(116), notes: 'Monthly rent' },
            { amount: 165, type: 'expense', category: 'Utilities', date: getDate(115), notes: 'Utilities' },
            { amount: 310, type: 'expense', category: 'Food', date: getDate(110), notes: 'Food' },
            { amount: 5000, type: 'income', category: 'Salary', date: getDate(150), notes: 'Monthly salary' },
            { amount: 1200, type: 'expense', category: 'Rent', date: getDate(146), notes: 'Monthly rent' },
        ];
        for (const record of recordsData) {
            index_1.db.insert(schema_1.financialRecords).values({ ...record, createdBy: analystId }).run();
        }
        console.log(`✅ Created ${recordsData.length} records`);
        console.log('\n🎉 Seeding done!\n');
        console.log('Test Credentials:');
        console.log('Admin: admin@finance.com / admin123');
        console.log('Analyst: analyst@finance.com / analyst123');
        console.log('Viewer: viewer@finance.com / viewer123');
    }
    catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
}
function getDate(daysAgo) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString().split('T')[0];
}
seed();
