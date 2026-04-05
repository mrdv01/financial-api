# Finance Dashboard Backend - Copilot Instructions

## Agent Behavior Rules

These rules apply to every task in this project. Read them before writing any code.

### General Mindset

- **Do not over-engineer.** This is a backend assignment, not a production system. Avoid adding abstractions, patterns, or layers that are not explicitly needed.
- **Follow the common, obvious coding flow.** If there is a simple and direct way to do something, do it that way. Do not introduce clever solutions when a plain one works.
- **Do not add things that were not asked for.** If a prompt asks you to build a service and a controller, do not also add a repository layer, an event emitter, or a caching mechanism unless explicitly told to.
- **One task at a time.** Complete exactly what the current prompt asks. Do not jump ahead to the next module or anticipate future prompts.
- **Do not refactor existing code unless the prompt explicitly says to.** If something already works, leave it alone.

### Code Style Rules

- **No unnecessary comments.** Do not add comments like `// initialize express` or `// return response`. The code should be self-explanatory. Only add a comment if something genuinely non-obvious needs explanation.
- **Short, clear variable names.** Prefer `user`, `record`, `token` over `currentUserObject`, `financialRecordItem`, `jwtTokenString`.
- **No unused imports, variables, or functions.** Every line of code must serve a purpose in the current task.
- **No console.log statements** unless it is in the global error handler for logging unexpected errors.
- **Keep functions small and flat.** Avoid deeply nested logic. If a function is doing more than one thing, it is too big. Extract only when it reduces real complexity, not for the sake of separation.

### File and Module Rules

- **Create only the files listed in the prompt.** Do not create extra utility files, helper modules, or index barrel files unless the prompt asks for them.
- **Do not split a file into multiple files** if the prompt defines it as one file. For example, if the prompt says `users.service.ts`, write everything in that one file.
- **Use the module structure defined in the project.** All features go inside `src/modules/<feature>/`. Do not create folders outside this structure unless specified.
- **Import from the correct paths.** Use `../db`, `../db/schema`, `../../middlewares/` etc. Match the actual folder structure exactly.

### Database Rules

- **Always use the `db` singleton from `src/db/index.ts`.** Never create a new database connection.
- **Always filter `isDeleted = 0`** in every query on `financial_records` unless the prompt explicitly says otherwise.
- **Use Drizzle ORM query methods** (`db.select()`, `db.insert()`, `db.update()`, `db.delete()`). Do not write raw SQL strings unless the prompt specifically requires it (e.g. aggregations with `sql` template tag).
- **Do not run migrations or schema changes** as part of module tasks. Migrations are only touched in `src/db/migrate.ts`.

### API and Validation Rules

- **Validate all request input using Zod** before passing it to the service layer. Put schemas in the `<module>.schema.ts` file.
- **Return consistent error shapes** — always `{ error: string }` for single errors and `{ error: string, details: any }` for validation failures.
- **Use correct HTTP status codes** — 200 for success, 201 for created, 400 for bad input, 401 for unauthenticated, 403 for unauthorized, 404 for not found, 500 for unexpected errors.
- **Do not return passwords** or any sensitive fields in any API response, ever.
- **Do not build pagination** unless the prompt explicitly asks for it.

### Auth and Middleware Rules

- **Use `authenticate` middleware** on every protected route. Do not inline token verification in controllers.
- **Use `authorize(...roles)` middleware** for role checks. Do not do `if (req.user.role !== 'admin')` checks inside controllers or services.
- **Do not add extra middleware** (rate limiting, logging, CORS, helmet, etc.) unless the prompt asks for it.

### What to Do When Something Is Unclear

- **Make the simplest reasonable assumption** and proceed. Do not stop and ask unless the ambiguity would cause a fundamentally wrong implementation.
- **Do not invent requirements.** If a field, feature, or behavior is not mentioned, do not add it.

---

## Build, Test, and Run Commands

```bash
# Development (with hot reload)
npm run dev

# Build TypeScript to JavaScript
npm run build

# Production (run compiled code)
npm start

# Seed sample data
npm run seed
```

---

## High-Level Architecture

### Database Layer (SQLite + Drizzle ORM)

- **Database**: SQLite file at `./finance.db` (path configurable via `DB_PATH` env var)
- **ORM**: Drizzle ORM with better-sqlite3 driver (synchronous)
- **Migration Strategy**: Raw SQL migrations in `src/db/migrate.ts` run automatically on server startup
- **Schema Location**: `src/db/schema.ts` defines two tables:
  - `users` — User accounts with role-based access (viewer, analyst, admin)
  - `financial_records` — Income/expense records with soft delete support

### Schema Design Patterns

**Users Table:**
- Roles: `viewer`, `analyst`, `admin` (enum enforced at TypeScript + database CHECK constraint level)
- Status: `active`, `inactive` (enum enforced at TypeScript + database CHECK constraint level)
- Passwords are bcrypt-hashed with salt rounds of 10
- Email is unique constraint

**Financial Records Table:**
- Type: `income` or `expense` (enum enforced at TypeScript + database CHECK constraint level)
- Amount has CHECK constraint `amount > 0`
- **Soft delete pattern**: Uses `isDeleted` boolean field (stored as INTEGER 0/1 in SQLite)
- Foreign key `createdBy` references `users.id`
- Timestamps stored as TEXT in ISO format using SQLite's `datetime('now')`

### Application Startup Flow

1. Server startup triggered in `src/app.ts`
2. `runMigrations()` called before Express listens
3. Migrations create tables with `CREATE TABLE IF NOT EXISTS`
4. Database-level CHECK constraints enforce enums and validation
5. Default admin user seeded if doesn't exist (email: `admin@finance.com`, password: `admin123`)
6. Express server starts on `PORT` from env (default: 3000)

### Module Structure

The `src/modules/` directory is organized by feature:
- `auth/` — JWT authentication (login)
- `users/` — User CRUD operations
- `records/` — Financial records CRUD with soft delete
- `dashboard/` — Dashboard aggregations and analytics

---

## Key Conventions

### TypeScript and Database Types

- **Drizzle schema** uses `sqlite-core` for type-safe table definitions
- **Enums** are defined at the TypeScript level in `schema.ts` and enforced at the database level via CHECK constraints in `migrate.ts`
- **Booleans in SQLite**: Drizzle's `integer` with `mode: 'boolean'` stores 0/1 in SQLite but exposes true/false in TypeScript
- **Timestamps**: Always stored as TEXT using SQLite's `datetime('now')` which returns UTC in `YYYY-MM-DD HH:MM:SS` format

### Database Access Patterns

- Use the singleton `db` instance exported from `src/db/index.ts`
- All table schemas are exported from `src/db/schema.ts` for type-safe queries
- Example query pattern:

```typescript
import { db } from '../db';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

const user = db.select().from(users).where(eq(users.email, 'admin@finance.com')).get();
```

### Migration and Seeding

- **Do not use drizzle-kit migrations** — this project uses raw SQL in `migrate.ts`
- Migrations run synchronously using better-sqlite3's `.run()` method
- The `runMigrations()` function is async to support `bcrypt.hash()` but uses sync database operations
- Always use `CREATE TABLE IF NOT EXISTS` for idempotency
- Seed data checks for existence before inserting

### Environment Variables

Required in `.env` (template in `.env.example`):
- `PORT` — Server port (default: 3000)
- `JWT_SECRET` — Secret key for JWT signing (required for auth)
- `DB_PATH` — Path to SQLite database file (default: ./finance.db)

### Soft Delete Pattern

For `financial_records`, deletion is soft:
- Set `isDeleted = 1` instead of deleting the row
- Every query on this table must filter `WHERE is_deleted = 0`
- This preserves audit trail and referential integrity

### Password Security

- Always use `bcryptjs` with 10 salt rounds
- Never log or return password hashes in API responses
- Store only bcrypt-hashed passwords in the database

---

## Tech Stack Versions

- **Express.js**: v5.2.1 (note: Express v5 may have breaking changes from v4)
- **better-sqlite3**: v12.8.0 (synchronous SQLite driver)
- **Drizzle ORM**: v0.45.2
- **TypeScript**: v6.0.2
- **tsx**: v4.21.0 (TypeScript execution for dev)

---

## Known Gotchas

- **SQLite doesn't have native ENUM types** — Drizzle enforces enums at TypeScript level, but CHECK constraints must be added in raw SQL in `migrate.ts` for database-level validation
- **better-sqlite3 is synchronous** — All database operations block; this is intentional and simplifies error handling for this project size
- **Express v5** — If using Express patterns from v4 docs, verify compatibility before using
- **Windows paths** — This project is on Windows; use backslashes in file paths when needed