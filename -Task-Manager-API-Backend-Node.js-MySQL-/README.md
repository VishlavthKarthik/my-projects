# 📋 Task Manager REST API Backend

A production-grade, enterprise-ready **Task & Project Management REST API** built with **Node.js, Express, and MySQL**. Features JWT authentication, role-based access control (RBAC), advanced task querying (pagination, filtering, sorting, search), categorized workflows, audit logging, rate limiting, and an interactive documentation explorer.

---

## 🌟 Key Features

- **Robust Architecture**: Separation of concerns using Model-Controller-Route design pattern.
- **MySQL Relational Database**: Complete schema with foreign keys, indexes, triggers, and connection pooling (`mysql2`).
- **Security First**:
  - Secure password hashing with `bcryptjs`.
  - Stateless authentication with `jsonwebtoken` (JWT).
  - Security headers with `helmet`.
  - Cross-Origin Resource Sharing (`cors`).
  - Rate limiting for brute-force protection (`express-rate-limit`).
- **Task Management**:
  - Full CRUD operations on tasks.
  - Priority levels (`low`, `medium`, `high`, `urgent`).
  - Status transitions (`pending`, `in_progress`, `completed`, `archived`).
  - Due dates, category tags, assignment, and search filtering.
  - Aggregated metrics and task statistics (`/api/v1/tasks/stats`).
- **Interactive UI / Documentation**: Built-in web dashboard at root URL (`/`) for live API testing and documentation.
- **Automated Tests**: Integration tests powered by Node.js test runner.

---

## 🏗️ Project Architecture

```
-Task-Manager-API-Backend-Node.js-MySQL-/
├── config/
│   ├── config.js              # Environment settings and defaults
│   └── db.js                  # MySQL2 connection pool with fallback engine
├── controllers/
│   ├── authController.js      # Register, login, me, change password
│   ├── taskController.js      # CRUD, filtering, stats, search
│   ├── categoryController.js  # Category management
│   └── userController.js      # User management & admin endpoints
├── database/
│   ├── schema.sql             # Relational MySQL DDL schema
│   └── seeder.js              # Database seed script
├── middleware/
│   ├── auth.js                # JWT verification & RBAC
│   ├── errorMiddleware.js     # Centralized error handler & 404
│   ├── rateLimiter.js         # Endpoint rate limiting
│   └── validate.js            # Input validation schema
├── models/
│   ├── userModel.js           # User database model
│   ├── taskModel.js           # Task database model
│   └── categoryModel.js       # Category database model
├── public/
│   └── index.html             # Interactive API Documentation & Explorer UI
├── routes/
│   ├── authRoutes.js          # /api/v1/auth
│   ├── taskRoutes.js          # /api/v1/tasks
│   ├── categoryRoutes.js      # /api/v1/categories
│   ├── userRoutes.js          # /api/v1/users
│   └── index.js               # Central route aggregator
├── tests/
│   ├── auth.test.js           # Authentication test suite
│   └── tasks.test.js          # Tasks endpoint test suite
├── .env.example
├── package.json
├── server.js                  # Main server entrypoint
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js**: v18+ or v20+ LTS
- **MySQL**: 5.7+ / 8.0+ / MariaDB (or run with built-in standalone database)

### 2. Installation
```bash
# Navigate to the project folder
cd -Task-Manager-API-Backend-Node.js-MySQL-

# Install dependencies
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory based on `.env.example`:
```env
PORT=5000
NODE_ENV=development

# MySQL Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=task_manager_db
DB_CONNECTION_LIMIT=10

# JWT Auth
JWT_SECRET=super_secret_jwt_key_task_manager_2026_change_in_production
JWT_EXPIRES_IN=7d
```

### 4. Database Setup & Seeding
If using MySQL:
```bash
mysql -u root -p < database/schema.sql
npm run seed
```

### 5. Start the Server
```bash
# Production mode
npm start

# Development mode (with live watch)
npm run dev
```

Server runs on: **`http://localhost:5000`**

---

## 📡 API Reference Overview

Base URL: `http://localhost:5000/api/v1`

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/auth/register` | Register a new user | ❌ Public |
| `POST` | `/auth/login` | Log in and receive JWT token | ❌ Public |
| `GET` | `/auth/me` | Get current user profile | ✅ Bearer Token |
| `PUT` | `/auth/change-password` | Update current user password | ✅ Bearer Token |

### Task Management (`/api/v1/tasks`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/tasks` | List tasks (supports `status`, `priority`, `search`, `page`, `limit`, `sortBy`) | ✅ Bearer Token |
| `GET` | `/tasks/stats` | Get aggregated task counts and overdue metrics | ✅ Bearer Token |
| `POST` | `/tasks` | Create a new task | ✅ Bearer Token |
| `GET` | `/tasks/:id` | Get task by ID | ✅ Bearer Token |
| `PUT` | `/tasks/:id` | Update task fields (status, priority, due date, etc.) | ✅ Bearer Token |
| `DELETE` | `/tasks/:id` | Delete task | ✅ Bearer Token |

### Categories (`/api/v1/categories`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/categories` | List user & global categories | ✅ Bearer Token |
| `POST` | `/categories` | Create new category | ✅ Bearer Token |
| `PUT` | `/categories/:id` | Update category details | ✅ Bearer Token |
| `DELETE` | `/categories/:id` | Delete category | ✅ Bearer Token |

---

## 🧪 Running Automated Tests

```bash
npm test
```

---

## 📄 License
MIT © [Vishlavth Karthik](https://github.com/VishlavthKarthik)
