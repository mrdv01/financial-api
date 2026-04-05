# Finance Backend API

A RESTful API for managing personal finances built with Express, TypeScript, SQLite, and Drizzle ORM.

## Features

- 🔐 JWT-based authentication with role-based access control (viewer, analyst, admin)
- 👥 User management (admin only)
- 💰 Financial records with soft delete
- 📊 Dashboard with summaries, category breakdowns, and monthly trends
- ✅ Request validation with Zod
- 🛡️ Global error handling
- 🗄️ SQLite database with Drizzle ORM

## Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd finance-backend
npm install
```

### 2. Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your configuration:

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
DATABASE_PATH=./finance.db
```

### 3. Run the Application

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production build:**
```bash
npm run build
npm start
```

The server will start on `http://localhost:3000`

### 4. Seed Sample Data (Optional)

```bash
npm run seed
```

This creates:
- 2 additional users (viewer, analyst) — admin already exists from migrations
- 20 financial records across 6 months

## Default Credentials

| Role    | Email                | Password    |
|---------|----------------------|-------------|
| Admin   | admin@finance.com    | admin123    |
| Analyst | analyst@finance.com  | analyst123  |
| Viewer  | viewer@finance.com   | viewer123   |

## API Endpoints

### Authentication

| Method | Path           | Auth Required | Roles   | Description           |
|--------|----------------|---------------|---------|-----------------------|
| POST   | /api/auth/login| No            | All     | Login and get JWT     |

### Users Module

All users routes require **authentication** and **admin role**.

| Method | Path           | Auth Required | Roles  | Description              |
|--------|----------------|---------------|--------|--------------------------|
| GET    | /api/users     | Yes           | admin  | Get all users            |
| GET    | /api/users/:id | Yes           | admin  | Get user by ID           |
| POST   | /api/users     | Yes           | admin  | Create new user          |
| PATCH  | /api/users/:id | Yes           | admin  | Update user              |
| DELETE | /api/users/:id | Yes           | admin  | Delete user (hard delete)|

### Financial Records Module

| Method | Path              | Auth Required | Roles                      | Description                    |
|--------|-------------------|---------------|----------------------------|--------------------------------|
| GET    | /api/records      | Yes           | viewer, analyst, admin     | Get all records (with filters) |
| GET    | /api/records/:id  | Yes           | viewer, analyst, admin     | Get record by ID               |
| POST   | /api/records      | Yes           | admin                      | Create new record              |
| PATCH  | /api/records/:id  | Yes           | admin                      | Update record                  |
| DELETE | /api/records/:id  | Yes           | admin                      | Soft delete record             |

### Dashboard Module

All dashboard routes require **authentication** (accessible to all roles).

| Method | Path                      | Auth Required | Roles                  | Description                        |
|--------|---------------------------|---------------|------------------------|------------------------------------|
| GET    | /api/dashboard/summary    | Yes           | viewer, analyst, admin | Get financial summary              |
| GET    | /api/dashboard/categories | Yes           | viewer, analyst, admin | Get category breakdown             |
| GET    | /api/dashboard/recent     | Yes           | viewer, analyst, admin | Get recent activity (default 10)   |
| GET    | /api/dashboard/trends/monthly | Yes       | viewer, analyst, admin | Get monthly trends (last 12 months)|

## Authentication

All protected routes require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

**Token Expiry:** 7 days

## Key Design Decisions & Assumptions

- **Soft Delete**: Financial records use soft delete (sets `isDeleted = true`) to preserve data integrity
- **RBAC**: viewer and analyst have read-only access; admin has full access
- **Password Security**: Bcrypt hashing with 10 salt rounds; passwords never returned in responses
- **JWT**: 7-day expiry, contains user ID and role
- **Self-deletion**: Users cannot delete their own account
- **Validation**: Zod schemas for all inputs; date format YYYY-MM-DD; min password length 6 chars
- **Database**: SQLite with Drizzle ORM for type safety

## License

ISC
