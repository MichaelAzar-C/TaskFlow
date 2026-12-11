# TaskFlow

> A full-stack project & task management platform — built during my internship at Compu-Vision.

TaskFlow is made of three apps talking to one API:

- a secure **REST API** built with **Express + MongoDB**
- a **React** admin dashboard for managing users, projects and tasks
- a **Next.js** public site with a landing page, sign-up, and a read-only dashboard

Users sign up with email and password and receive a JWT. There are two roles: **admins** manage all
users, projects and tasks from the admin dashboard, and **members** follow the projects assigned to
them on the public site, which is read-only.

<p align="left">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white">
  <img alt="Express" src="https://img.shields.io/badge/Express_5-000000?style=flat&logo=express&logoColor=white">
  <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white">
  <img alt="Mongoose" src="https://img.shields.io/badge/Mongoose-880000?style=flat&logo=mongoose&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React_19-61DAFB?style=flat&logo=react&logoColor=black">
  <img alt="React Router" src="https://img.shields.io/badge/React_Router_7-CA4245?style=flat&logo=reactrouter&logoColor=white">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js_16-000000?style=flat&logo=nextdotjs&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white">
  <img alt="JWT" src="https://img.shields.io/badge/JWT-000000?style=flat&logo=jsonwebtokens&logoColor=white">
</p>

## Live demo

| Part | Address |
| --- | --- |
| Public site | https://taskflow-kappa-fawn.vercel.app |
| Admin dashboard (admin accounts only) | https://task-flow-one-flame.vercel.app |
| API | https://taskflow-api-xgw0.onrender.com |

The API runs on Render's free plan and sleeps when idle, so the first request can take about a minute.

---

## Table of contents

- [Live demo](#live-demo)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Database design](#database-design)
- [Authentication flow](#authentication-flow)
- [Authorization model](#authorization-model)
- [Security hardening](#security-hardening)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Development log](#development-log)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)

---

## Features

**Backend API**
- 🔐 Email + password registration and login, passwords hashed with **bcrypt**
- 🎟️ Stateless **JWT** sessions (`Bearer` tokens, configurable expiry)
- 🛡️ `protect` middleware guarding every user, project and task route, with `requireAdmin` on every change
- 📁 Full **CRUD** for projects; admins see all of them, members only their own
- ✅ Full **CRUD** for tasks, with visibility derived from the parent project
- 👥 **User management** (create, edit, delete, change role), admin only
- 🧹 Deleting a project **cascades** to its tasks, so no orphaned records are left behind
- 🧱 **Rate limiting** on login and registration against brute-force attempts
- 🧾 Schema-level **validation** with clear, human-readable error messages
- 🚦 Server only starts listening **after** MongoDB connects, so there's no window where the API answers without a database

**Admin dashboard** (React)
- 🔑 Admin-only login: members are refused
- 🧭 Persistent sidebar layout with active-link highlighting and logout
- 🚧 `ProtectedRoute` wrapper — no admin session, no dashboard
- 📊 Dashboard with live counts (projects, tasks, to-do / in-progress / done) and a recent-tasks list
- 📝 Users, Projects and Tasks pages with create / edit / delete, project owner selection, success messages, a phone-friendly layout, loading and saving states, client-side validation, and empty-state guidance
- 🤝 Axios instance that attaches the token to every call, and logs the user out automatically when the token expires

**Public site** (Next.js)
- 🏠 Responsive landing page, About page, and custom 404
- ✍️ Sign-up and login pages
- 📂 Dashboard of the user's projects with progress bars, each linking to a **dynamic detail page** (`/projects/[id]`) with tasks in three status columns
- 🔄 Navbar and pages stay in sync with login state, including across browser tabs
- 📱 Mobile navigation menu, keyboard-visible focus styles, and a skip-to-content link
- 🔎 SEO metadata, `robots.txt` and `sitemap.xml`, with private pages marked `noindex`

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Runtime | Node.js (CommonJS) |
| API framework | Express 5 |
| Database | MongoDB |
| ODM | Mongoose 9 |
| Auth | jsonwebtoken + bcryptjs |
| Config | dotenv |
| Cross-origin | cors (allowlist) |
| Security headers | helmet |
| Rate limiting | express-rate-limit |
| Admin frontend | React 19 (Create React App) |
| Admin routing | React Router 7 |
| Admin HTTP client | Axios |
| Public frontend | Next.js 16 (App Router) |
| Styling | Tailwind CSS |
| Dev tooling | nodemon |

---

## Architecture

```mermaid
flowchart LR
    subgraph Client["🖥️ Admin Dashboard — React 19"]
        LP["Login"]
        PR["ProtectedRoute"]
        AL["AdminLayout + Sidebar"]
        DSH["Dashboard"]
        PRJ["Projects"]
        TSK["Tasks"]
        USR["Users"]
        AX["axios instance<br/>request interceptor<br/>adds Bearer token"]

        LP --> PR --> AL
        AL --> DSH & PRJ & TSK & USR
        DSH & PRJ & TSK & USR --> AX
        LP --> AX
    end

    subgraph Public["🌐 Public site — Next.js"]
        LND["Landing · About"]
        REG["Register · Login"]
        PDB["Dashboard"]
        PDT["/projects/[id]"]
        AF["apiFetch()<br/>adds Bearer token"]

        REG --> PDB --> PDT
        REG & PDB & PDT --> AF
    end

    subgraph API["⚙️ REST API — Express 5"]
        SRV["server.js<br/>cors · json · rate limit · routes"]
        AUTHR["/api/auth"]
        PROJR["/api/projects"]
        TASKR["/api/tasks"]
        USERR["/api/users"]
        ADM["requireAdmin<br/>on changes and /users"]
        UC["userController"]
        MW["protect middleware<br/>verify JWT → req.user"]
        AC["authController"]
        PC["projectController"]
        TC["taskController"]

        SRV --> AUTHR & PROJR & TASKR & USERR
        USERR --> MW
        MW --> ADM --> UC
        AUTHR --> AC
        PROJR --> MW --> PC
        TASKR --> MW --> TC
        AUTHR -.->|"/me"| MW
    end

    subgraph DB["🍃 MongoDB — Mongoose"]
        U[("users")]
        P[("projects")]
        T[("tasks")]
    end

    AX -->|"HTTPS + JSON<br/>Authorization: Bearer &lt;jwt&gt;"| SRV
    AF -->|"HTTPS + JSON"| SRV
    AC --> U
    PC --> P
    TC --> T
    TC --> P
    UC --> U
    MW --> U
```

---

## Database design

Three collections, related by `ObjectId` references. A **User** owns many **Projects**; a **Project**
holds many **Tasks**; a **Task** may be assigned to a **User**.

```mermaid
erDiagram
    USER ||--o{ PROJECT : "owns"
    PROJECT ||--o{ TASK : "contains"
    USER ||--o{ TASK : "is assigned"

    USER {
        ObjectId _id PK
        String   name        "required, max 60"
        String   email       "required, unique, lowercase, valid format"
        String   password    "bcrypt hash, min 8, select false"
        String   role        "enum admin or member, default member"
        Date     createdAt   "defaults to now"
    }

    PROJECT {
        ObjectId _id         PK
        String   name        "required, max 100"
        String   description "optional, max 1000"
        ObjectId owner       FK "required, references User"
        Date     createdAt   "defaults to now"
    }

    TASK {
        ObjectId _id         PK
        String   title       "required, max 150"
        String   description "optional, max 1000"
        String   status      "enum todo, in-progress or done, default todo"
        ObjectId project     FK "required, references Project"
        ObjectId assignee    FK "references User"
        Date     createdAt   "defaults to now"
    }
```

### Task lifecycle

`status` is constrained by the schema enum, and the dashboard counts each bucket:

```mermaid
stateDiagram-v2
    [*] --> todo: task created (default)
    todo --> in_progress: work starts
    in_progress --> done: work finishes
    done --> in_progress: reopened
    in_progress --> todo: pushed back
    done --> [*]
```

> **Cascading deletes:** deleting a project first removes all of its tasks, then the project itself.
> MongoDB has no `ON DELETE CASCADE`, so `deleteProject` does this in code.

---

## Authentication flow

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant R as React admin
    participant LS as localStorage
    participant A as Express API
    participant M as protect middleware
    participant DB as MongoDB

    U->>R: submits email + password
    R->>A: POST /api/auth/login
    A->>DB: User.findOne(email).select("+password")
    DB-->>A: user document (with hash)
    A->>A: bcrypt.compare(password, hash)
    alt credentials valid
        A->>A: jwt.sign({ id }, JWT_SECRET, { expiresIn })
        A-->>R: 200 { _id, name, email, role, token }
        R->>LS: store token + user
        R-->>U: redirect to /
    else credentials invalid
        A-->>R: 401 "Invalid email or password"
        R-->>U: show error
    end

    Note over R,A: every later request

    R->>LS: read token (axios interceptor)
    R->>A: GET /api/projects — Authorization: Bearer <jwt>
    A->>M: protect
    M->>M: jwt.verify(token, JWT_SECRET)
    M->>DB: User.findById(decoded.id)
    DB-->>M: user
    M->>A: req.user = user → next()
    A->>DB: Project.find({ owner: req.user._id })
    DB-->>A: owned projects only
    A-->>R: 200 [ ...projects ]
```

---

## Authorization model

Authentication proves *who you are*; your role decides *what you may do*.

| Action | Admin | Member |
| --- | --- | --- |
| View projects and tasks | All | Only projects they own, and their tasks |
| Create, update, delete projects and tasks | Yes | `403 Admins only` |
| Choose or change a project's owner | Yes | No |
| Manage users (`/api/users`) | Yes | `403 Admins only` |
| Sign in to the admin dashboard | Yes | Refused |

Safeguards: an admin cannot delete their own account or remove their own admin role, and a user who
still owns projects cannot be deleted. Registration ignores any `role` sent in the request, so nobody
can sign themselves up as an admin. A request without a valid token gets `401`, and a malformed `:id`
gets `400` before the database is queried.

Passwords are stored as bcrypt hashes (10 salt rounds) and the `password` field is marked
`select: false`, so it never leaks into a normal query result — the login handler opts in explicitly
with `.select("+password")`.

---

## Security hardening

| Threat | Defence |
| --- | --- |
| Password brute-forcing | `express-rate-limit`: 10 requests per 15 minutes per IP on `/api/auth`, 200 on the rest → `429` |
| Weak passwords | Minimum length enforced **on the server** by the schema, not just in the browser |
| Privilege escalation | Registration never reads `role`; only an admin (or the `create-admin` script) can grant it |
| Unauthorised changes | `requireAdmin` on every write, enforced by the API and not only by the UI |
| NoSQL operator injection (`{"email": {"$gt": ""}}`) | Auth inputs are coerced to plain strings before querying |
| Leaking internals in errors | `utils/handleError.js` turns validation errors into clear `400`s and hides unexpected errors behind a generic `500` |
| Oversized or malformed bodies | JSON bodies capped at 10 kB (`413`); malformed JSON returns a clean `400` |
| Cross-origin abuse | CORS allowlist from `CLIENT_URLS` instead of allowing every origin |
| Missing security headers | `helmet` sets `X-Content-Type-Options`, `Strict-Transport-Security`, `X-Frame-Options` and more, and removes `X-Powered-By` |
| Long-lived stolen tokens | Tokens expire after one day; both front ends log the user out cleanly on a `401` |
| Duplicate-email race | The `unique` index is the real guarantee; its error is mapped to the same `409` as the pre-check |
| Deleted users with live tokens | `protect` re-loads the user from the database on every request |

---

## Project structure

```
TaskFlow/
├── server.js                     # App entry — CORS, body limits, rate limits, routes, error handling
├── .env.example                  # Backend environment template
├── package.json
│
├── src/                          # ── Backend ──────────────────────────────
│   ├── db.js                     # Mongoose connection (exits the process on failure)
│   ├── models/
│   │   ├── User.js               # Schema + validation + pre-save bcrypt hook + matchPassword()
│   │   ├── Project.js            # Schema with owner → User
│   │   └── Task.js               # Schema with project → Project, assignee → User
│   ├── middleware/
│   │   ├── auth.js               # protect (JWT → req.user) and requireAdmin
│   │   ├── rateLimiter.js        # authLimiter + apiLimiter
│   │   └── validateObjectId.js   # 400 for malformed :id params
│   ├── utils/
│   │   └── handleError.js        # Maps errors to safe, readable API responses
│   ├── controllers/
│   │   ├── authController.js     # register · login · getMe
│   │   ├── projectController.js  # CRUD + owner selection + cascade delete
│   │   └── taskController.js     # CRUD + canViewProject() helper
│   │   └── userController.js     # User management (admin only)
│   └── routes/
│       ├── authRoutes.js         # /api/auth
│       ├── projectRoutes.js      # /api/projects  (all protected)
│       └── taskRoutes.js         # /api/tasks     (all protected)
│
├── admin/                        # ── Admin dashboard (Create React App) ───
│   ├── .env.example              # REACT_APP_API_URL
│   └── src/
│       ├── App.js                # Router, Sidebar, AdminLayout, route tree
│       ├── api/axios.js          # Client + auth interceptor + auto-logout on 401
│       ├── components/ProtectedRoute.jsx
│       └── pages/                # Login · Dashboard · Projects · Tasks · Users
│
├── frontend/                     # ── Public site (Next.js App Router) ─────
│   ├── .env.example              # NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SITE_URL
│   └── src/
│       ├── app/
│       │   ├── layout.js         # Navbar, footer, skip link, site-wide metadata
│       │   ├── page.js           # Landing page
│       │   ├── about/ · login/ · register/ · dashboard/
│       │   ├── projects/[id]/    # Dynamic project detail page
│       │   ├── robots.js · sitemap.js · loading.js · not-found.js
│       ├── components/           # AuthNav · MobileNav · ProjectCard · TaskItem · StatusBadge
│       └── lib/                  # api.js (fetch wrapper) · useRequireAuth.js
│
├── scripts/create-admin.js       # Creates or promotes an admin
└── docs/                         # Postman collection + environment
```

---

## Getting started

### Prerequisites

- **Node.js** 20 or newer
- A **MongoDB** database — a local `mongod` instance or a free MongoDB Atlas cluster

### 1. Clone the repository

```bash
git clone https://github.com/MichaelAzar-C/TaskFlow.git
cd TaskFlow
```

### 2. Start the API

```bash
npm install
cp .env.example .env        # then fill in MONGO_URI and JWT_SECRET
npm run dev                 # nodemon — or `npm start` for plain node
```

The API comes up on `http://localhost:5000`. Hitting `/` should return `TaskFlow API is running`,
and the console prints `✅ MongoDB connected successfully` before the server begins listening.

### 3. Start the admin dashboard

In a second terminal:

```bash
cd admin
npm install
cp .env.example .env        # REACT_APP_API_URL=http://localhost:5000/api
npm start
```

The dashboard opens on `http://localhost:3000`.

### 4. Start the public site

In a third terminal:

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev -- -p 3001
```

The public site opens on `http://localhost:3001`.

### 5. Create the admin account

From the project root, with `MONGO_URI` set in `.env`:

```bash
npm run create-admin
```

Enter an email. A new email creates an admin account (you are asked for a name and password); an
existing account is promoted to `admin`, and you can set a new password or press Enter to keep it.
Credentials are typed at the prompt and never stored in the repository.

Sign in at `http://localhost:3000/login` to manage users, projects and tasks. Members sign up at
`http://localhost:3001/register` and see the projects an admin assigns to them.

### Testing the API with Postman

Import `docs/TaskFlow API.postman_collection.json` and `docs/TaskFlow Local.postman_environment.json`,
select the **TaskFlow Local** environment, and set `adminEmail` and `adminPassword` to your admin
account. Then run the whole collection **in order**: it covers every endpoint, checks the refused
cases (`401`, `403`, `409`) and deletes the data it creates. Don't export the environment back into
the repository with your password in it.

### Production builds

Both front ends are checked with their production builds before deploying:

```bash
cd frontend && npm run build          # Next.js
cd admin && CI=true npm run build     # CRA — CI=true turns lint warnings into errors, as hosts do
```

---

## Deployment

| Piece | Host | Root directory | Build command | Start / output |
| --- | --- | --- | --- | --- |
| API | Render (web service) | *(repo root)* | `npm install` | `npm start` |
| Public site | Vercel | `frontend` | `npm run build` | Next.js (auto-detected) |
| Admin dashboard | Vercel | `admin` | `npm run build` | `build` |
| Database | MongoDB Atlas | — | — | — |

**Environment variables per host**

| Host | Variable | Value |
| --- | --- | --- |
| Render (API) | `NODE_ENV` | `production` |
| | `MONGO_URI` | Atlas connection string |
| | `JWT_SECRET` | a **new** long random string, not the development one |
| | `JWT_EXPIRES_IN` | `1d` |
| | `CLIENT_URLS` | both Vercel URLs, comma-separated |
| Vercel (public site) | `NEXT_PUBLIC_API_URL` | `https://<api>.onrender.com/api` |
| | `NEXT_PUBLIC_SITE_URL` | the site's own Vercel URL |
| Vercel (admin) | `REACT_APP_API_URL` | `https://<api>.onrender.com/api` |

Deploy order: **API first**, then both front ends pointing at it, then update `CLIENT_URLS` on the
API with the front-end URLs. `admin/vercel.json` rewrites every path to `index.html` so refreshing
a page like `/projects` doesn't 404 on the static host.

> Render's free tier sleeps after inactivity: the first request after a quiet period can take
> 30–60 seconds while the API wakes up.

---

## Environment variables

**Backend** — `.env` in the repository root:

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port the API listens on | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/taskflow` |
| `JWT_SECRET` | Secret used to sign and verify tokens | *a long random string* |
| `JWT_EXPIRES_IN` | Token lifetime | `1d` |
| `NODE_ENV` | `production` makes the API trust its host's proxy for client IPs | `development` |
| `CLIENT_URLS` | Comma-separated front-end origins allowed by CORS | `http://localhost:3000,http://localhost:3001` |

**Admin dashboard** — `admin/.env`:

| Variable | Description | Example |
| --- | --- | --- |
| `REACT_APP_API_URL` | Base URL of the API, including `/api` | `http://localhost:5000/api` |

**Public site** — `frontend/.env.local`:

| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the API, including `/api` | `http://localhost:5000/api` |
| `NEXT_PUBLIC_SITE_URL` | The site's own URL, used by `robots.txt` and `sitemap.xml` | `http://localhost:3001` |

> `.env` files are git-ignored. Only the `.env.example` templates are committed.

---

## API reference

Base URL: `http://localhost:5000/api`
🔒 = requires `Authorization: Bearer <token>` · 👑 = admin only

Common responses on every route: `400` for validation errors or a malformed `:id`, `401` without a
valid token, `403` when your role or ownership doesn't allow it, `404` when a record doesn't exist, `429` when rate
limited.

### Auth

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | `name`, `email`, `password` (8+ chars) | Creates an account, returns the user + token. `409` if the email is taken. |
| `POST` | `/auth/login` | `email`, `password` | Returns the user + token. `401` on bad credentials. |
| `GET` | 🔒 `/auth/me` | — | Returns the currently authenticated user. |

### Users — all 🔒 👑

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `GET` | `/users` | — | Lists all users (never includes passwords). |
| `GET` | `/users/:id` | — | One user. |
| `POST` | `/users` | `name`, `email`, `password`, `role?` | Creates a member or admin. |
| `PUT` | `/users/:id` | `name?`, `email?`, `password?`, `role?` | Updates a user. |
| `DELETE` | `/users/:id` | — | Deletes a user. `409` while they still own projects. |

### Projects — all 🔒

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `POST` | 👑 `/projects` | `name`, `description?`, `owner?` | Creates a project. The owner defaults to the caller. |
| `GET` | `/projects` | — | Admin: all projects. Member: their own. |
| `GET` | `/projects/:id` | — | One project. |
| `PUT` | 👑 `/projects/:id` | `name?`, `description?`, `owner?` | Partial update. |
| `DELETE` | 👑 `/projects/:id` | — | Deletes the project **and all of its tasks**. |

### Tasks — all 🔒

| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `POST` | 👑 `/tasks` | `title`, `project`, `description?`, `status?`, `assignee?` | Creates a task in a project. |
| `GET` | `/tasks` | — | Admin: all tasks. Member: tasks in their projects. |
| `GET` | `/tasks/:id` | — | One task, populated. |
| `PUT` | 👑 `/tasks/:id` | `title?`, `description?`, `status?`, `assignee?` | Partial update. |
| `DELETE` | 👑 `/tasks/:id` | — | Deletes the task. |

<details>
<summary><strong>Example: create a task</strong></summary>

```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Design the database schema",
    "description": "Users, projects and tasks with references",
    "status": "in-progress",
    "project": "68c0f3a1b2c3d4e5f6a7b8c9"
  }'
```

</details>

---

## Development log

How the project came together, commit by commit.

```mermaid
gitGraph
    commit id: "Initial commit"
    commit id: "Express + MongoDB setup"
    commit id: "Projects & Tasks CRUD"
    commit id: "JWT authentication"
    commit id: "Admin layout + routing"
    commit id: "Secure every route"
    commit id: "Login page + interceptor"
    commit id: "Projects CRUD in UI"
    commit id: "Tasks CRUD in UI"
    commit id: "Dashboard + validation"
    commit id: "Next.js scaffold"
    commit id: "Landing page"
    commit id: "Login + dashboard"
    commit id: "Detail pages + SEO"
    commit id: "Mobile nav + a11y"
    commit id: "Postman collection"
    commit id: "Registration page"
    commit id: "Security hardening"
```

### Week 1 — building the API

| Step | What was done |
| --- | --- |
| **Project scaffold** | Set up Express, `cors`, JSON body parsing and `dotenv`; created `src/db.js` for the Mongoose connection and laid out the `models / controllers / routes / middleware` folder structure. |
| **Data model** | Defined the `User`, `Project` and `Task` schemas with their `ObjectId` references, the `status` and `role` enums, and `createdAt` defaults. |
| **CRUD endpoints** | Built five endpoints each for projects and tasks, wired through dedicated controllers and routers mounted at `/api/projects` and `/api/tasks`. |
| **Authentication** | Added bcrypt hashing via a `pre("save")` hook, a `matchPassword` instance method, register/login/me handlers, JWT signing, and the `protect` middleware. |

### Week 2 — the admin dashboard

| Day | What was done |
| --- | --- |
| **Day 1–2** | Created the React admin app, added React Router, the sidebar layout and `ProtectedRoute`. |
| **Hardening** | Applied `protect` to *every* project and task route, added per-record ownership checks (`403 Forbidden` on mismatch) and the `ownsProject` helper, scoped all list queries to the caller, and changed startup so the server only listens after MongoDB connects. Committed `.env.example` templates for both apps. |
| **Day 3** | Built the login page: posts credentials, stores the token and user in `localStorage`, and redirects. Added the shared axios instance whose request interceptor attaches the `Bearer` token to every call. |
| **Day 4** | Wired Projects and Tasks CRUD into the UI — tables, inline create/edit forms, delete confirmations, per-request loading and saving states, and error surfacing from API responses. |
| **Day 5** | Added the dashboard with stat cards and a recent-tasks list, client-side validation (minimum title length, project required), active-link highlighting in the sidebar, and refactored the routes so `AdminLayout` is a real layout route wrapping the protected pages. |

### Week 3 — the public site

| Day | What was done |
| --- | --- |
| **Day 1** | Scaffolded the Next.js App Router project in `/frontend`. File-based routing, and the difference between server and client rendering. |
| **Day 2** | Built the shared layout (navbar, footer) and a responsive landing page with Tailwind. |
| **Day 3** | Added login and a dashboard fetching projects and tasks from the API. Made the navbar auth-aware, and kept login state in sync across components and browser tabs with custom events. |
| **Day 4** | Dynamic `/projects/[id]` detail pages, reusable components (`ProjectCard`, `TaskItem`, `StatusBadge`), a `useRequireAuth` hook, page metadata, `robots.txt` and `sitemap.xml`. |
| **Day 5** | Mobile navigation, focus styles, skip link, loading and 404 pages. Lighthouse audit. |

### Week 4 — integration and hardening

| Day | What was done |
| --- | --- |
| **Day 1** | Public registration page, then a full end-to-end run: sign up on the public site, create data in the admin dashboard, see it appear on the public site. |
| **Day 2** | Bug hunt and hardening: server-side password rules, rate limiting, ID validation, cascade delete, required relationships, centralised error handling, CORS allowlist, body size limit, operator-injection guard, and auto-logout on expired tokens in both front ends. |
| **Day 3** | Production readiness: security headers with `helmet`, one-day token lifetime, verified both production builds (admin under `CI=true`), a deployment checklist, and an SPA fallback for the admin's static host. |

### After Week 4 — roles and redesign

| Area | What was done |
| --- | --- |
| **Roles** | Admin-only changes in the API, user management endpoints and page, project owner selection, and the `create-admin` script. |
| **Design** | Redesigned the admin dashboard and public site with one shared look. |
| **Maintenance** | Updated dependencies with known vulnerabilities and rewrote the Postman collection. |

---

## Known limitations

Deliberate trade-offs for a four-week project, and what production would do instead:

- **Tokens live in `localStorage`**, which any script on the page can read. httpOnly cookies with CSRF protection would be the production choice.
- **Auth state is synced with window events** across several components. A React Context provider would centralise it.
- **Rate-limit counters live in memory**, so they reset on restart and aren't shared between server instances. Redis would fix both.
- **`protect` queries the database on every request.** That keeps revocation instant; short-lived access tokens plus refresh tokens would cut the load.
- **The cascade delete isn't transactional.** A crash between deleting tasks and deleting the project leaves a project with fewer tasks. A MongoDB transaction would make it all-or-nothing.
- **The project detail page fetches every task** and filters in the browser. A `GET /tasks?project=<id>` filter would scale better.
- **Atlas network access is open during development** (`0.0.0.0/0`), relying on database credentials alone.
- **Data created before the schema tightened** was cleared rather than migrated.

## Roadmap

- [x] **Sign-up page**
- [x] **Cascading deletes** — remove a project's tasks along with the project
- [x] **Server-side validation** plus a centralised error handler
- [x] **Token expiry handling** — auto-logout on a `401`
- [x] **Deployment** — API, both front ends and the database online
- [ ] **Assignee picker** — `Task.assignee` is modelled but not yet settable from the dashboard
- [x] **Role-based access** — admins manage everything, members view their own work
- [ ] **Team membership** — share a project with other users instead of strict single ownership
- [ ] **Kanban board** — drag tasks between `todo` / `in-progress` / `done`
- [ ] **Due dates & priorities** on tasks
- [ ] **Automated tests** for the API and both front ends

---

## Author

**Michael Azar** — built during an internship at **Compu-Vision**.

[![GitHub](https://img.shields.io/badge/GitHub-MichaelAzar--C-181717?style=flat&logo=github)](https://github.com/MichaelAzar-C)
