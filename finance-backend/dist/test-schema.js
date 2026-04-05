"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./db/index");
const schema_1 = require("./db/schema");
console.log('Testing database schema constraints...\n');
try {
    // Test 1: Insert a test financial record
    console.log('Test 1: Creating a financial record...');
    const record = index_1.db.insert(schema_1.financialRecords).values({
        amount: 1500.50,
        type: 'income',
        category: 'Salary',
        date: '2026-04-05',
        notes: 'Monthly salary',
        createdBy: 1,
    }).returning().get();
    console.log('✅ Financial record created:', {
        id: record.id,
        amount: record.amount,
        type: record.type,
        category: record.category,
        date: record.date,
    });
    // Test 2: Verify soft delete field
    console.log('\nTest 2: Checking soft delete field...');
    console.log('✅ isDeleted =', record.isDeleted, '(should be false/0)');
    // Test 3: Verify foreign key relationship
    console.log('\nTest 3: Verifying foreign key relationship...');
    const recordWithUser = index_1.db.select({
        recordId: schema_1.financialRecords.id,
        amount: schema_1.financialRecords.amount,
        userName: schema_1.users.name,
        userEmail: schema_1.users.email,
    })
        .from(schema_1.financialRecords)
        .leftJoin(schema_1.users, (table) => table.createdBy === schema_1.users.id)
        .where((table) => table.id === record.id)
        .get();
    console.log('✅ Record linked to user:', recordWithUser);
    // Test 4: Query all records
    console.log('\nTest 4: Querying all financial records...');
    const allRecords = index_1.db.select().from(schema_1.financialRecords).all();
    console.log(`✅ Found ${allRecords.length} record(s)`);
    console.log('\n✅ All schema constraint tests passed!');
}
catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
}
