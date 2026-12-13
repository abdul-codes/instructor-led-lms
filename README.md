# Lectern

An instructor-led learning management system: centers run scheduled classes,
instructors publish course content and materials, and students enrol, work
through lessons, and take quizzes — with AI-assisted quiz authoring.

---

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, TanStack Router, TanStack Query, Tailwind CSS, shadcn/Base UI |
| Forms & validation | react-hook-form + Zod |
| Backend | Node.js, Express 4, TypeScript |
| Data access | Drizzle ORM + `postgres.js` |
| Database | Neon Postgres (pooled connection) |
| File storage | Neon Object Storage (S3-compatible, `public_read` bucket) |
| Auth | JWT access token + rotating refresh token, bcryptjs |
| AI | Provider-abstracted chat completions (MiMo primary, DeepSeek fallback) |
| Hosting | Vercel (frontend + Express as a Node function), Neon |

---

## Architecture

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#ffffff","primaryColor":"#eef2f6","primaryTextColor":"#1f2937","primaryBorderColor":"#94a3b8","lineColor":"#94a3b8","secondaryColor":"#f1f5f9","tertiaryColor":"#f8fafc","clusterBkg":"#f8fafc","clusterBorder":"#cbd5e1","edgeLabelBackground":"#f8fafc","noteBkgColor":"#f1f5f9","noteTextColor":"#334155","noteBorderColor":"#cbd5e1","actorBkg":"#eef2f6","actorBorder":"#94a3b8","actorTextColor":"#1f2937","actorLineColor":"#cbd5e1","signalColor":"#64748b","signalTextColor":"#334155","labelBoxBkgColor":"#f1f5f9","labelBoxBorderColor":"#cbd5e1","labelTextColor":"#334155","loopTextColor":"#334155","activationBkgColor":"#e2e8f0","activationBorderColor":"#94a3b8","sequenceNumberColor":"#475569"}}}%%
flowchart TB
  subgraph Browser["Browser"]
    SPA["React SPA<br/>TanStack Router + Query<br/>Tailwind + shadcn/ui"]
  end

  subgraph Vercel["Vercel"]
    FE["Frontend project<br/>static Vite build"]
    API["API project<br/>Express 4 in a Node function<br/>api/[...path].ts"]
  end

  subgraph Neon["Neon"]
    PG[("Postgres<br/>Drizzle ORM + postgres.js")]
    OBJ[("Object Storage<br/>bucket: lecternassets<br/>public_read")]
  end

  AI["AI provider<br/>MiMo V2.5 · DeepSeek V4-Flash fallback"]

  SPA -- "loads app" --> FE
  SPA -- "JSON + Bearer JWT" --> API
  API -- "SQL (pooled, prepare=false)" --> PG
  API -- "presign PUT (AWS SDK v3)" --> OBJ
  SPA -- "direct PUT (presigned URL)" --> OBJ
  OBJ -- "public GET" --> SPA
  API -- "chat completions" --> AI
```

**Key design decisions**

- **One API surface.** The Express app is mounted at `/api/*` and is reused
  unchanged locally and on Vercel. `src/app.ts` builds the app; `src/index.ts`
  only calls `listen()` for local development.
- **Serverless-safe uploads.** File bytes never pass through the API. The API
  issues a short-lived presigned `PUT` URL; the browser uploads straight to
  object storage. This avoids Vercel's 4.5 MB request-body limit and keeps the
  function light.
- **Pooled Postgres.** `postgres.js` runs with `prepare: false` so it works
  behind Neon's PgBouncer pooler.
- **Normalised API boundary.** The database and question JSON use snake_case;
  the frontend API layer maps to camelCase and validates every response with
  Zod.

### Authentication flow

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#ffffff","primaryColor":"#eef2f6","primaryTextColor":"#1f2937","primaryBorderColor":"#94a3b8","lineColor":"#94a3b8","secondaryColor":"#f1f5f9","tertiaryColor":"#f8fafc","clusterBkg":"#f8fafc","clusterBorder":"#cbd5e1","edgeLabelBackground":"#f8fafc","noteBkgColor":"#f1f5f9","noteTextColor":"#334155","noteBorderColor":"#cbd5e1","actorBkg":"#eef2f6","actorBorder":"#94a3b8","actorTextColor":"#1f2937","actorLineColor":"#cbd5e1","signalColor":"#64748b","signalTextColor":"#334155","labelBoxBkgColor":"#f1f5f9","labelBoxBorderColor":"#cbd5e1","labelTextColor":"#334155","loopTextColor":"#334155","activationBkgColor":"#e2e8f0","activationBorderColor":"#94a3b8","sequenceNumberColor":"#475569"}}}%%
sequenceDiagram
  autonumber
  participant B as Browser
  participant A as Express API
  participant D as Postgres

  B->>A: POST /api/auth/login { email, password }
  A->>D: SELECT profile by email
  A->>A: bcrypt.compare(password, password_hash)
  A->>D: INSERT refresh token (7d)
  A-->>B: access token (1h) + refresh token + profile
  Note over B: tokens kept in localStorage
  B->>A: API request with Authorization: Bearer <access>
  A->>A: verify JWT + role
  alt access token expired
    B->>A: POST /api/auth/refresh { refresh_token }
    A->>D: verify + rotate refresh token
    A-->>B: new access + refresh tokens
    B->>A: retry original request
  end
```

### Upload flow

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#ffffff","primaryColor":"#eef2f6","primaryTextColor":"#1f2937","primaryBorderColor":"#94a3b8","lineColor":"#94a3b8","secondaryColor":"#f1f5f9","tertiaryColor":"#f8fafc","clusterBkg":"#f8fafc","clusterBorder":"#cbd5e1","edgeLabelBackground":"#f8fafc","noteBkgColor":"#f1f5f9","noteTextColor":"#334155","noteBorderColor":"#cbd5e1","actorBkg":"#eef2f6","actorBorder":"#94a3b8","actorTextColor":"#1f2937","actorLineColor":"#cbd5e1","signalColor":"#64748b","signalTextColor":"#334155","labelBoxBkgColor":"#f1f5f9","labelBoxBorderColor":"#cbd5e1","labelTextColor":"#334155","loopTextColor":"#334155","activationBkgColor":"#e2e8f0","activationBorderColor":"#94a3b8","sequenceNumberColor":"#475569"}}}%%
sequenceDiagram
  autonumber
  participant B as Browser
  participant A as Express API
  participant S as Neon Object Storage

  B->>A: POST /api/uploads/presign { filename, contentType, size }
  A->>A: validate extension + MIME + size
  A->>S: presign PutObject (5 min)
  A-->>B: { uploadUrl, key, url }
  B->>S: PUT file (Content-Type)
  S-->>B: 200 OK
  B->>A: POST lesson/material { fileUrl: url }
  Note over S,B: bytes bypass the API, so serverless body limits do not apply
```

### AI quiz generation

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#ffffff","primaryColor":"#eef2f6","primaryTextColor":"#1f2937","primaryBorderColor":"#94a3b8","lineColor":"#94a3b8","secondaryColor":"#f1f5f9","tertiaryColor":"#f8fafc","clusterBkg":"#f8fafc","clusterBorder":"#cbd5e1","edgeLabelBackground":"#f8fafc","noteBkgColor":"#f1f5f9","noteTextColor":"#334155","noteBorderColor":"#cbd5e1","actorBkg":"#eef2f6","actorBorder":"#94a3b8","actorTextColor":"#1f2937","actorLineColor":"#cbd5e1","signalColor":"#64748b","signalTextColor":"#334155","labelBoxBkgColor":"#f1f5f9","labelBoxBorderColor":"#cbd5e1","labelTextColor":"#334155","loopTextColor":"#334155","activationBkgColor":"#e2e8f0","activationBorderColor":"#94a3b8","sequenceNumberColor":"#475569"}}}%%
sequenceDiagram
  autonumber
  participant U as Admin UI
  participant A as Express API
  participant P as AI provider

  U->>A: POST /api/ai/generate-quiz { title, moduleId, count, types, difficulty }
  A->>P: chat.completions (JSON question schema)
  P-->>A: generated questions
  A-->>U: questions (camelCase)
  U->>A: PUT /api/quizzes/:id { questions }
```

---

## Data model

```mermaid
%%{init: {"theme":"base","themeVariables":{"background":"#ffffff","primaryColor":"#eef2f6","primaryTextColor":"#1f2937","primaryBorderColor":"#94a3b8","lineColor":"#94a3b8","secondaryColor":"#f1f5f9","tertiaryColor":"#f8fafc","clusterBkg":"#f8fafc","clusterBorder":"#cbd5e1","edgeLabelBackground":"#f8fafc","noteBkgColor":"#f1f5f9","noteTextColor":"#334155","noteBorderColor":"#cbd5e1","actorBkg":"#eef2f6","actorBorder":"#94a3b8","actorTextColor":"#1f2937","actorLineColor":"#cbd5e1","signalColor":"#64748b","signalTextColor":"#334155","labelBoxBkgColor":"#f1f5f9","labelBoxBorderColor":"#cbd5e1","labelTextColor":"#334155","loopTextColor":"#334155","activationBkgColor":"#e2e8f0","activationBorderColor":"#94a3b8","sequenceNumberColor":"#475569"}}}%%
erDiagram
  CENTERS ||--o{ PROFILES : "staffs"
  CENTERS ||--o{ CLASSES : "hosts"
  PROFILES ||--o{ COURSES : "creates"
  COURSES ||--o{ MODULES : "has"
  MODULES ||--o{ LESSONS : "has"
  MODULES ||--o{ QUIZZES : "has"
  COURSES ||--o{ CLASSES : "scheduled as"
  PROFILES ||--o{ CLASSES : "instructs"
  CLASSES ||--o{ CLASS_ENROLLMENTS : "enrols"
  PROFILES ||--o{ CLASS_ENROLLMENTS : "attends"
  CLASSES ||--o{ COURSE_MATERIALS : "publishes"
  PROFILES ||--o{ COURSE_MATERIALS : "uploads"
  QUIZZES ||--o{ SUBMISSIONS : "receives"
  PROFILES ||--o{ SUBMISSIONS : "attempts"
  COURSES ||--o{ ENROLLMENT_REQUESTS : "requested for"
  PROFILES ||--o{ ENROLLMENT_REQUESTS : "reviews / becomes"
  PROFILES ||--o{ REFRESH_TOKENS : "owns"
  PROFILES ||--o{ PASSWORD_RESET_TOKENS : "owns"
```

| Table | Purpose |
| --- | --- |
| `profiles` | Users (admin, instructor, student) with bcrypt password hash |
| `centers` | Training locations |
| `courses` | Course catalogue (level, duration, published state) |
| `modules` | Ordered sections within a course |
| `lessons` | Text, video, document, slide, code or link content |
| `quizzes` | Quiz settings + questions JSON |
| `classes` | Scheduled cohort of a course at a center with an instructor |
| `class_enrollments` | Student ↔ class membership |
| `enrollment_requests` | Public "enrol now" applications, admin-approved |
| `course_materials` | Per-class, per-week files and links |
| `submissions` | Quiz attempts (one row per attempt; best attempt grades) |
| `refresh_tokens` | Rotating refresh tokens |
| `password_reset_tokens` | Single-use reset links |

---

## Roles

| Role | Capabilities |
| --- | --- |
| **Admin** | Centers, users, courses, modules, lessons, quizzes, classes, enrollments, enrollment approvals |
| **Instructor** | Their own classes, weekly materials, course content |
| **Student** | Enrolled classes, lessons, materials, quizzes and retakes |
| **Public** | Landing page and enrollment request form |

---

## Repository layout

```
.
├─ src/                      # React frontend
│  ├─ api/                   # typed clients + Zod schemas
│  ├─ hooks/                 # TanStack Query hooks
│  ├─ routes/                # file-based routes (admin / instructor / student)
│  ├─ components/            # UI + shared components
│  └─ lib/apiFetch.ts        # fetch wrapper: JWT + auto-refresh on 401
├─ apps/api/                 # Express backend
│  ├─ api/[...path].ts       # Vercel function entry
│  ├─ src/
│  │  ├─ app.ts              # Express app (shared by local + serverless)
│  │  ├─ index.ts            # local server bootstrap
│  │  ├─ routes/             # thin routers
│  │  ├─ controllers/        # business logic + Zod schemas
│  │  ├─ db/                 # Drizzle schema, connection, seed
│  │  ├─ lib/                # ai, grading, storage, jwt, mail, logger
│  │  └─ middleware/         # auth, roles, rate limiting
│  ├─ drizzle/               # SQL migrations
│  └─ vercel.json            # API deploy config
├─ neon.ts                   # Neon config-as-code (object storage bucket)
└─ vercel.json               # frontend deploy config (SPA fallback)
```

---

## Local development

**Prerequisites:** Node 20+, pnpm 10, and a Neon project.

```bash
# install
pnpm install
cd apps/api && pnpm install

# configure env (see below), then:
cd apps/api
pnpm db:migrate      # apply migrations
pnpm db:seed         # create the first admin

# run (two terminals)
cd apps/api && pnpm dev     # API  -> http://localhost:3001
pnpm dev                    # SPA  -> http://localhost:5173
```

### Environment

`apps/api/.env`

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon pooled Postgres connection string |
| `JWT_SECRET`, `JWT_REFRESH_SECRET` | Token signing secrets |
| `PORT` | API port (default `3001`) |
| `CORS_ORIGIN`, `FRONTEND_URL` | Allowed frontend origin / reset-link base |
| `AWS_ENDPOINT_URL_S3`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION` | Neon Object Storage credentials |
| `STORAGE_BUCKET` | Bucket name (default `lecternassets`) |
| `MAX_UPLOAD_MB` | Upload size cap |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NAME` | First-admin seed |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL` | `mimo` \| `deepseek` \| `openai` |
| `SMTP_*` | Password-reset email |
| `LOG_LEVEL` | pino log level |

Root `.env`

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL (defaults to `http://localhost:3001`) |

> `.env` files are git-ignored. Never commit real credentials.

### Scripts

| Location | Command | Description |
| --- | --- | --- |
| root | `pnpm dev` | Vite dev server |
| root | `pnpm build` | Typecheck (`tsc -b`) + production build |
| root | `pnpm lint` | ESLint |
| `apps/api` | `pnpm dev` | API with hot reload |
| `apps/api` | `pnpm build` | Compile TypeScript |
| `apps/api` | `pnpm db:migrate` | Apply Drizzle migrations |
| `apps/api` | `pnpm db:generate` | Generate a migration from schema changes |
| `apps/api` | `pnpm db:seed` | Create/refresh the first admin |
| `apps/api` | `pnpm db:studio` | Drizzle Studio |

---

## Deployment (Vercel + Neon)

Two Vercel projects, both pinned to the same branch:

| Project | Root directory | Notes |
| --- | --- | --- |
| Frontend | `./` | Vite preset; `vercel.json` handles the SPA fallback |
| API | `apps/api` | `api/[...path].ts` handles every `/api/*` route |

**Deploy order**

1. Deploy the API project; copy its URL.
2. Deploy the frontend with `VITE_API_URL=<api-url>` (Vite inlines it at build).
3. Set the API's `CORS_ORIGIN` and `FRONTEND_URL` to the frontend URL, then redeploy.

Run `pnpm db:migrate` and `pnpm db:seed` against the production database once.

---

## Checks

There is no automated test suite yet. The gates before shipping are:

```bash
pnpm build                      # tsc -b + vite build (frontend)
cd apps/api && npx tsc --noEmit # backend typecheck
```
