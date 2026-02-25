# AgroTrack Backend

Express.js + TypeScript backend template with production-ready JWT authentication, Prisma ORM, and Redis token management.

## Tech Stack

| Category   | Library                          |
| ---------- | -------------------------------- |
| Framework  | Express.js 5                     |
| Language   | TypeScript                       |
| ORM        | Prisma 7 (PostgreSQL)            |
| Auth       | JWT + bcryptjs                   |
| Validation | Zod                              |
| Cache      | Redis (ioredis)                  |
| Email      | Nodemailer                       |
| Upload     | Multer                           |
| Security   | Helmet, CORS, express-rate-limit |
| Testing    | Jest + ts-jest                   |
| Dev        | Nodemon, ts-node                 |

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit: DATABASE_URL, REDIS_URL, JWT_SECRET, REFRESH_TOKEN_SECRET, SMTP_*

# 3. Generate Prisma client & run migrations
npm run prisma:generate
npm run prisma:migrate

# 4. Start development server
npm run dev

# 5. Run tests
npm test
```

## Environment Variables

| Variable               | Description                                       | Required |
| ---------------------- | ------------------------------------------------- | -------- |
| `PORT`                 | Server port (default: 5000)                       | No       |
| `DATABASE_URL`         | PostgreSQL connection string                      | ✅       |
| `REDIS_URL`            | Redis connection string (default: localhost:6379) | No       |
| `JWT_SECRET`           | Secret for access tokens                          | ✅       |
| `REFRESH_TOKEN_SECRET` | Secret for refresh tokens                         | ✅       |
| `SMTP_HOST`            | SMTP server host                                  | No       |
| `SMTP_PORT`            | SMTP server port                                  | No       |
| `SMTP_USER`            | SMTP username                                     | No       |
| `SMTP_PASS`            | SMTP password                                     | No       |

> ⚠️ Server will **not start** if `JWT_SECRET` or `REFRESH_TOKEN_SECRET` are missing.

## Project Structure

```
src/
├── config/
│   ├── index.ts              # Env vars & validation
│   ├── prisma.ts             # PrismaClient singleton (pg adapter)
│   ├── redis.ts              # Redis connection (ioredis)
│   └── mailer.ts             # Nodemailer config
├── middleware/
│   ├── auth.middleware.ts     # JWT verify + Redis blacklist check
│   └── rate-limiter.middleware.ts
├── utils/
│   ├── apiResponse.ts        # sendSuccess() / sendError() helpers
│   └── upload.ts             # Multer utilities
├── features/
│   ├── auth/                 # Built-in authentication (production-ready)
│   │   ├── controllers/      # Handle HTTP request/response
│   │   ├── service/          # Business logic layer
│   │   ├── repositories/     # Database queries (Prisma)
│   │   ├── routers/          # Route definitions & middleware binding
│   │   ├── validation/       # Zod schemas for input validation
│   │   └── utils/            # Feature-specific helpers (token, blacklist)
│   ├── feature-1/            # Your feature here
│   │   ├── controllers/      # Handle HTTP request/response
│   │   ├── services/         # Business logic layer
│   │   ├── repositories/     # Database queries (Prisma)
│   │   └── routers/          # Route definitions & middleware binding
│   └── feature-2/            # Another feature
│       ├── controllers/      # Handle HTTP request/response
│       ├── services/         # Business logic layer
│       ├── repositories/     # Database queries (Prisma)
│       └── routers/          # Route definitions & middleware binding
├── router/
│   └── index.ts              # Global router aggregator
├── __tests__/
│   └── sample.test.ts
└── index.ts                  # App bootstrap
```

## Auth API

All responses follow a consistent format:

```json
{ "success": true, "message": "...", "data": { ... } }
{ "success": false, "message": "...", "errors": { ... } }
```

### Endpoints

| Method | Endpoint        | Auth | Rate Limit   | Description                 |
| ------ | --------------- | ---- | ------------ | --------------------------- |
| POST   | `/auth/login`   | ❌   | 5 req/15min  | Login with email & password |
| POST   | `/auth/refresh` | ❌   | 10 req/15min | Refresh access token        |
| POST   | `/auth/logout`  | ✅   | —            | Blacklist tokens in Redis   |
| GET    | `/auth/me`      | ✅   | —            | Get current user profile    |

### Auth Flow

1. **Login** → Returns `{ accessToken, refreshToken, user }`
2. **Access API** → Send `Authorization: Bearer <accessToken>` header
3. **Token expired** → Call `/auth/refresh` with `{ token: refreshToken }`
4. **Logout** → Call `/auth/logout` with `{ refreshToken }` — both tokens get blacklisted in Redis

### Security Features

- **Token blacklist** via Redis with auto-expiry (access: 15min, refresh: 7d)
- **Refresh token rotation** — old refresh token is blacklisted on each refresh
- **Rate limiting** on login and refresh endpoints
- **Async middleware** checks blacklist on every authenticated request
- **Config validation** — server refuses to start without required secrets

## Scripts

| Script                    | Description                   |
| ------------------------- | ----------------------------- |
| `npm run dev`             | Start dev server with Nodemon |
| `npm run build`           | Compile TypeScript to `dist/` |
| `npm start`               | Run compiled production build |
| `npm test`                | Run Jest tests                |
| `npm run prisma:generate` | Generate Prisma client        |
| `npm run prisma:migrate`  | Run database migrations       |
