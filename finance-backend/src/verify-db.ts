import { db } from './db/index';
import { users } from './db/schema';

console.log('Verifying database contents...\n');

// Query all users
const allUsers = db.select().from(users).all();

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
