# DevTracker 🚀

### Collaborative Project Management Platform

DevTracker is a full-stack project management application inspired by Jira, built to help teams organize projects, collaborate through organizations, and track work efficiently.

The application is being developed with a focus on clean backend architecture, secure authentication, data integrity, and scalable application design.

> **Project status:** Under active development. Backend foundations, authentication, organization management, and project management are implemented. Issue management is currently in progress.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [API Endpoints](#-api-endpoints)
- [Data Models](#-data-models)
- [Issue Management Design](#-issue-management-design)
- [Getting Started](#-getting-started)
- [Development Roadmap](#-development-roadmap)
- [Engineering Decisions](#-engineering-decisions)

## 🎯 Overview

DevTracker is designed around organizations, projects, and issues.

Users can authenticate, create organizations, collaborate through memberships, and manage projects within their organizations.

The planned issue-management system will support different issue types, hierarchical relationships, assignments, priorities, workflows, and project-specific issue tracking.

The long-term goal is to build a practical project management platform with features commonly found in modern team collaboration tools.

## ✨ Features

### Authentication

- User registration and login.
- Secure password hashing using Argon2id.
- JWT-based authentication.
- Protected API routes.
- Authenticated user context.

### Organization Management

- Create organizations.
- Retrieve organizations associated with the authenticated user.
- Retrieve organizations using unique slugs.
- Update organization details.
- Automatically assign organization creators the OWNER role.
- Organization membership verification.

### Project Management

- Create, retrieve, update, and delete projects.
- Organization-scoped project access.
- Project membership authorization checks.
- Unique project keys.
- Project status management.
- Technology stack management.
- Pagination.
- Filtering by status.
- Sorting.
- Searching by title and description.

### Issue Management — In Progress

- Unified issue model design.
- Issue types: EPIC, STORY, TASK, SUBTASK, BUG.
- Issue status and priority definitions.
- Parent-child issue hierarchy design.
- Project-specific issue numbering.
- Unique issue key design.
- Atomic counter-based number generation foundation.

## 🧰 Technology Stack

| Category            | Technologies    |
| ------------------- | --------------- |
| Language            | TypeScript      |
| Runtime             | Node.js         |
| Backend             | Express.js      |
| Database            | MongoDB         |
| ODM                 | Mongoose        |
| Validation          | Zod             |
| Authentication      | JWT             |
| Password Hashing    | Argon2id        |
| API Testing         | Postman         |
| Database Inspection | MongoDB Compass |
| Version Control     | Git, GitHub     |

Frontend development is planned using React/Next.js with TypeScript.

## 🏗️ Architecture

The backend follows a modular, layered architecture.

```text
Client
  |
  v
Express Routes
  |
  v
Middlewares
  |
  v
Controllers
  |
  v
Services
  |
  v
Mongoose Models
  |
  v
MongoDB
```

### Architectural Responsibilities

| Layer       | Responsibility                            |
| ----------- | ----------------------------------------- |
| Routes      | API endpoint definitions                  |
| Middlewares | Authentication and request processing     |
| Controllers | HTTP request and response handling        |
| Services    | Business logic and application operations |
| Models      | Database schemas and indexes              |
| Validations | Request validation using Zod              |
| Errors      | Centralized application error handling    |
| Constants   | Shared application constants              |
| Types       | TypeScript type definitions               |

## 📁 Project Structure

Current backend structure:

```text
DevTracker/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── controllers/
│   │   ├── errors/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── validations/
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/       # Frontend development
│
└── README.md
```

## 🔌 API Endpoints

Base URL:

```text
http://localhost:5000/api
```

### Authentication

| Method | Endpoint         | Description         |
| ------ | ---------------- | ------------------- |
| POST   | `/auth/register` | Register a user     |
| POST   | `/auth/login`    | Authenticate a user |

### Health

| Method | Endpoint  | Description      |
| ------ | --------- | ---------------- |
| GET    | `/health` | Check API health |

### Projects

| Method | Endpoint        | Description        |
| ------ | --------------- | ------------------ |
| POST   | `/projects`     | Create a project   |
| GET    | `/projects`     | Retrieve projects  |
| GET    | `/projects/:id` | Retrieve a project |
| PATCH  | `/projects/:id` | Update a project   |
| DELETE | `/projects/:id` | Delete a project   |

Project listing supports query parameters for organization scoping, pagination, status filtering, sorting, and searching.

Example:

```http
GET /api/projects?organizationId=ORGANIZATION_ID&page=1&limit=10&status=planned&sortBy=createdAt&order=desc
```

### Organizations

Organization management includes creation, listing, slug-based retrieval, and updating. Refer to the current route implementation for the exact endpoint definitions.

## 🗄️ Data Models

The application currently uses the following core models:

### User

Represents an authenticated application user.

### Organization

Represents a workspace or organization.

### OrganizationMember

Connects users with organizations and stores their membership roles.

Initial roles:

```typescript
OWNER;
ADMIN;
MEMBER;
```

### Project

Represents a project belonging to an organization.

Important fields include:

- `organizationId`
- `userId`
- `projectKey`
- `title`
- `description`
- `status`
- `techStack`

### Counter

Maintains the last allocated issue number for a project.

The project reference is unique, ensuring one counter per project.

### Issue — Foundation in Progress

Designed to represent EPIC, STORY, TASK, SUBTASK, and BUG using a unified model.

## 🎫 Issue Management Design

DevTracker uses a unified issue model rather than maintaining separate collections for every issue type.

### Issue Types

```text
EPIC
STORY
TASK
SUBTASK
BUG
```

### Issue Hierarchy

```text
EPIC
 ├── STORY
 │    ├── TASK
 │    │    └── SUBTASK
 │    ├── BUG
 │    └── SUBTASK
 ├── TASK
 │    └── SUBTASK
 └── BUG
      └── SUBTASK
```

Bugs can also be created independently without a parent issue.

### Issue Numbering

Each project has its own sequential issue numbering.

For example:

```text
Project: DEV

DEV-1
DEV-2
DEV-3
```

Issue numbering uses an atomic MongoDB counter operation.

The intended issue key format is:

```text
PROJECT_KEY-ISSUE_NUMBER
```

For example, `DEV-101`.

Uniqueness is enforced through:

- A globally unique `issueKey`.
- A compound unique index on `{ projectId, issueNumber }`.

Issue creation will use MongoDB transactions to ensure consistent counter allocation and issue persistence.

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB
- Git

A MongoDB replica set is required for transaction-based operations.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/DevTracker.git

cd DevTracker
```

### 2. Install Backend Dependencies

```bash
cd backend

npm install
```

### 3. Configure Environment Variables

Create a `.env` file using the environment variable names defined by the backend configuration.

Typical configuration values include:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/devtracker
JWT_SECRET=your_secure_secret
```

Adjust the variable names to match the actual environment configuration in the repository.

Never commit real secrets or production credentials.

### 4. Start MongoDB

Ensure MongoDB is running and the replica set is configured if you want to test transaction-based functionality.

### 5. Start the Backend

Use the development script defined in `backend/package.json`.

```bash
npm run dev
```

The API should be available at:

```text
http://localhost:5000/api
```

## 🗺️ Development Roadmap

### Phase 1 — Backend Foundation

- [x] TypeScript and Express setup
- [x] MongoDB integration
- [x] Centralized error handling
- [x] Zod validation foundation

### Phase 2 — Authentication

- [x] User registration
- [x] User login
- [x] Argon2id password hashing
- [x] JWT authentication middleware

### Phase 3 — Organizations

- [x] Organization model
- [x] Organization membership model
- [x] Organization creation
- [x] Organization listing and retrieval
- [x] Membership authorization foundation

### Phase 4 — Projects

- [x] Project CRUD
- [x] Organization-scoped access
- [x] Pagination and filtering
- [x] Sorting and search
- [x] Project key foundation

### Phase 5 — Issue Management

- [x] Issue type and status constants
- [x] Issue hierarchy definitions
- [x] Issue model foundation
- [x] Counter model
- [x] Atomic issue-number generation service
- [ ] Backfill counters for existing projects
- [ ] Create Issue API
- [ ] Issue CRUD
- [ ] Parent-child relationship validation
- [ ] Issue assignment
- [ ] Workflow transitions

### Phase 6 — Collaboration

- [ ] Organization member invitations
- [ ] Project member management
- [ ] Comments
- [ ] Activity history
- [ ] Notifications

### Phase 7 — Agile Project Management

- [ ] Backlog
- [ ] Sprint management
- [ ] Kanban board
- [ ] Sprint planning
- [ ] Issue tracking and reporting

### Phase 8 — Frontend

- [ ] Authentication UI
- [ ] Organization workspace
- [ ] Project dashboard
- [ ] Issue management interface
- [ ] Kanban board
- [ ] Responsive design

## 🧠 Engineering Decisions

Some of the important engineering decisions behind DevTracker:

**1. Organization-scoped projects**

Projects belong to organizations, and the backend verifies membership before allowing access.

**2. Unified issue model**

Different issue types share common fields and behavior, avoiding unnecessary duplication across separate models.

**3. Atomic issue numbering**

MongoDB's atomic `$inc` operation is used to prevent concurrent issue creation from allocating the same number.

**4. Compound indexes**

Project-specific issue numbers are protected by a compound unique index, while issue keys are globally unique.

**5. MongoDB transactions**

Related writes, such as creating a project and its counter, are performed within a transaction to preserve data consistency.

**6. Layered backend architecture**

Routes, controllers, services, models, and validations have separate responsibilities to improve maintainability and testability.

**7. Backend authorization**

Access control is enforced on the server rather than relying on frontend restrictions.

---

## 🤝 Contributing

DevTracker is currently under active development.

Suggestions, discussions, and constructive feedback are welcome.

## 📄 License

A license has not yet been specified. Add a license before presenting the repository as open source.

---

**DevTracker — Plan, Track, Collaborate.**
