"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./db/index");
const schema_1 = require("./db/schema");
console.log('Verifying database contents...\n');
// Query all users
const allUsers = index_1.db.select().from(schema_1.users).all();
console.log('Users table:');
console.table(allUsers.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    createdAt: u.createdAt,
})));
console.log('\n✅ Database verification complete');
