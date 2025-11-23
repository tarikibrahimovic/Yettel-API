# Yettel REST API

REST API built with Express.js and PostgreSQL, featuring role-based access control, JWT authentication, and comprehensive task management system.

## Features

- **Authentication**: User registration and login with JWT tokens
- **Role-Based Access Control**: Two user roles (basic, admin) with different permissions
- **Task Management**: Full CRUD operations with pagination and sorting
- **Database Migrations**: Sequelize-based schema management
- **Validation**: Request validation using express-validator
- **Testing**: Comprehensive integration tests with Jest
- **Docker Support**: Containerized application with docker-compose
- **Seed Data**: Pre-populated test users and tasks
- **API Documentation**: Interactive Swagger UI at `/api-docs`

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT (jsonwebtoken), bcryptjs
- **Validation**: express-validator
- **Testing**: Jest, Supertest
- **DevOps**: Docker, docker-compose

## Role Permissions

### Basic User

- ✅ Register and login
- ✅ Create tasks (admin cannot create)
- ✅ View own tasks only
- ✅ Update own tasks
- ✅ Update own profile (cannot change role)

### Admin User

- ✅ View all tasks
- ✅ Update any task
- ✅ Update any user profile (including role changes)
- ✅ Soft delete users
- ❌ Cannot create tasks

## Project Structure

```
Yettel-API/
├── src/
│   ├── config/
│   │   ├── db.js                    # Sequelize connection
│   │   └── default.js               # Environment configuration
│   ├── constants/
│   │   └── roles.js                 # USER_ROLES enum
│   ├── controllers/
│   │   ├── authController.js        # Register, login
│   │   ├── taskController.js        # Task CRUD with pagination
│   │   └── userController.js        # User management
│   ├── middleware/
│   │   ├── auth.js                  # JWT verification
│   │   └── roleMiddleware.js        # Role-based access
│   ├── models/
│   │   ├── BaseModel.js             # Sequelize base class
│   │   ├── User.js                  # User model with bcrypt
│   │   └── Task.js                  # Task model
│   ├── routes/
│   │   ├── index.js                 # Route aggregator
│   │   └── api/
│   │       ├── auth.js              # Auth routes
│   │       ├── users.js             # User routes
│   │       └── tasks.js             # Task routes
│   ├── validators/
│   │   ├── authValidator.js         # Auth validation rules
│   │   ├── userValidator.js         # User validation rules
│   │   └── taskValidator.js         # Task validation rules
│   ├── utils/
│   │   └── jwtGenerator.js          # JWT token generation
│   ├── seed/
│   │   └── seed.js                  # Database seeding script
│   ├── app.js                       # Express app setup
│   └── server.js                    # Application entry point
├── migrations/                      # Sequelize migrations
├── __tests__/                       # Integration tests
├── config/
│   └── config.js                    # Sequelize CLI config
├── docker-compose.yml               # Docker orchestration
├── Dockerfile                       # Container image
└── package.json                     # Dependencies
```

## Installation & Setup

### Prerequisites

- Node.js (v18+)
- PostgreSQL (v14+)
- Docker & Docker Compose (optional)

### Option 1: Local Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/tarikibrahimovic/Yettel-API.git
   cd Yettel-API
   ```
2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the root directory:

   ```env
   # Server
   PORT=8080

   # Database
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=yettel
   DB_USER=postgres
   DB_PASS=postgres

   # JWT
   JWT_SECRET=your_jwt_secret_key_here
   ```

4. **Setup PostgreSQL database**:

   ```bash
   # Create database
   createdb yettel
   ```

5. **Run database migrations**:

   ```bash
   npm run migrate
   ```

6. **Seed the database** (optional):

   ```bash
   npm run seed
   ```

   Creates test users:

   - Admin: `admin@example.com` / `admin123`
   - User 1: `john@example.com` / `john123`
   - User 2: `jane@example.com` / `jane123`

7. **Start the server**:

   ```bash
   npm start          # Production
   npm run dev        # Development with nodemon
   ```

   Server runs on `http://localhost:8080`

8. **Access API Documentation**:

   Open your browser and navigate to:

   ```
   http://localhost:8080/api-docs
   ```

   Interactive Swagger UI allows you to:

   - View all available endpoints
   - See request/response schemas
   - Test endpoints directly from the browser
   - Authenticate with JWT token

### Option 2: Docker Setup

1. **Start with docker-compose**:

   ```bash
   docker-compose up --build
   ```

   This automatically:

   - Creates PostgreSQL container
   - Runs migrations
   - Seeds database
   - Starts API server on port 8080
   - API Documentation available at `http://localhost:8080/api-docs`

2. **Stop containers**:
   ```bash
   docker-compose down
   ```

## API Documentation

This API provides **three ways** to explore and test endpoints:

### 1. **Interactive Swagger UI**

Access the interactive API documentation at:

```
http://localhost:8080/api-docs
```

Features:

- **Try it out**: Test endpoints directly from your browser
- **Authentication**: Click "Authorize" button and paste your JWT token
- **Schemas**: View complete request/response models
- **Examples**: Pre-filled example values for all fields

### 2. **Postman Collection**

Import `Yettel-API.postman_collection.json` into Postman for:

- Pre-configured requests
- Environment variables auto-save
- Example responses

### 3. **Manual Reference** (Below)

Complete endpoint documentation with examples.

---

## API Endpoints

### Authentication

#### Register User

```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response**: `201 Created`

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "firstName": "John",
    "lastName": "Doe",
    "username": "johndoe",
    "email": "john@example.com",
    "role": "basic"
  }
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response**: `200 OK` (same as register)

### Users

#### Get All Users

```http
GET /api/users
Authorization: Bearer <token>
```

#### Get User by ID

```http
GET /api/users/:id
Authorization: Bearer <token>
```

#### Update Own Profile

```http
PUT /api/users/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "Johnny",
  "lastName": "Updated"
}
```

**Note**: Basic users cannot change their own role.

#### Update User (Admin Only)

```http
PUT /api/users/:id
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "role": "admin"
}
```

#### Soft Delete User (Admin Only)

```http
DELETE /api/users/:id
Authorization: Bearer <admin_token>
```

### Tasks

#### Create Task (Basic Users Only)

```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "body": "Complete the project documentation"
}
```

**Response**: `201 Created`

```json
{
  "id": "uuid",
  "body": "Complete the hackathon project",
  "userId": "uuid",
  "createdAt": "2025-11-23T...",
  "updatedAt": "2025-11-23T..."
}
```

**Note**: Admin users cannot create tasks (403 Forbidden).

#### List Tasks (with Pagination & Sorting)

```http
GET /api/tasks?page=1&pageSize=10&order=desc
Authorization: Bearer <token>
```

**Query Parameters**:

- `page` (default: 1) - Page number
- `pageSize` (default: 10) - Items per page
- `order` (default: desc) - Sort by createdAt (`asc` or `desc`)

**Response**: `200 OK`

```json
{
  "page": 1,
  "pageSize": 10,
  "total": 25,
  "totalPages": 3,
  "order": "DESC",
  "data": [
    {
      "id": "uuid",
      "body": "Task description",
      "userId": "uuid",
      "createdAt": "2025-11-23T...",
      "updatedAt": "2025-11-23T..."
    }
  ]
}
```

**Behavior**:

- Basic users see only their own tasks
- Admin users see all tasks

#### Get Task by ID

```http
GET /api/tasks/:id
Authorization: Bearer <token>
```

#### Update Task

```http
PUT /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "body": "Updated task description"
}
```

**Permissions**:

- Basic users can update only their own tasks
- Admin users can update any task

## Error Responses

### Validation Error (400)

```json
{
  "errors": [
    {
      "msg": "Email is required",
      "param": "email",
      "location": "body"
    }
  ]
}
```

### Unauthorized (401)

```json
{
  "message": "No token, authorization denied"
}
```

### Forbidden (403)

```json
{
  "message": "Access denied. Insufficient permissions"
}
```

### Not Found (404)

```json
{
  "message": "Task not found"
}
```

## Database Schema

### Users Table

| Column    | Type      | Constraints                         |
| --------- | --------- | ----------------------------------- |
| id        | UUID      | Primary Key                         |
| firstName | VARCHAR   | NOT NULL                            |
| lastName  | VARCHAR   | NOT NULL                            |
| username  | VARCHAR   | UNIQUE, NOT NULL                    |
| email     | VARCHAR   | UNIQUE, NOT NULL                    |
| password  | VARCHAR   | NOT NULL (hashed)                   |
| role      | ENUM      | 'basic' or 'admin', default 'basic' |
| isDeleted | BOOLEAN   | Default false                       |
| deletedAt | TIMESTAMP | Nullable                            |
| deletedBy | UUID      | Nullable                            |
| createdAt | TIMESTAMP | NOT NULL                            |
| updatedAt | TIMESTAMP | NOT NULL                            |

### Tasks Table

| Column    | Type      | Constraints                      |
| --------- | --------- | -------------------------------- |
| id        | UUID      | Primary Key                      |
| body      | TEXT      | NOT NULL                         |
| userId    | UUID      | Foreign Key → Users.id (CASCADE) |
| createdAt | TIMESTAMP | NOT NULL                         |
| updatedAt | TIMESTAMP | NOT NULL                         |

## Testing

Run integration tests:

```bash
npm test                    # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # With coverage report
```

**Test Coverage**:

- ✅ Auth API (register, login, validation, duplicates)
- ✅ User API (profile updates, admin permissions, role restrictions)
- ✅ Task API (CRUD, pagination, sorting, role-based filtering)

## Available Scripts

```bash
npm start              # Start production server
npm run dev            # Start development server with nodemon
npm run migrate        # Run database migrations
npm run migrate:undo   # Rollback last migration
npm run migrate:reset  # Reset all migrations
npm run seed           # Seed database with test data
npm test               # Run integration tests
npm run test:watch     # Run tests in watch mode
npm run test:coverage  # Run tests with coverage
```

## Environment Variables

| Variable    | Description                               | Default     |
| ----------- | ----------------------------------------- | ----------- |
| PORT        | Server port                               | 3000        |
| NODE_ENV    | Environment (development/test/production) | development |
| DB_HOST     | PostgreSQL host                           | localhost   |
| DB_PORT     | PostgreSQL port                           | 5432        |
| DB_NAME     | Database name                             | yettel_db   |
| DB_USER     | Database user                             | postgres    |
| DB_PASSWORD | Database password                         | -           |
| JWT_SECRET  | JWT signing secret                        | -           |

## Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT token authentication
- ✅ Role-based access control
- ✅ Input validation with express-validator
- ✅ SQL injection prevention (Sequelize ORM)
- ✅ Unique constraints on email and username
- ✅ Soft delete for user records

## License

ISC

## Author

Tarik Ibrahimovic
