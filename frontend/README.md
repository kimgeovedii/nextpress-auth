# AgroTrack Frontend

Next.js 16 + TypeScript frontend template with production-ready authentication, Zustand state management, and Tailwind CSS.

## Tech Stack

| Category  | Library                      |
| --------- | ---------------------------- |
| Framework | Next.js 16 (App Router)      |
| Language  | TypeScript                   |
| Styling   | Tailwind CSS 4               |
| State     | Zustand                      |
| Forms     | Formik + Yup                 |
| Icons     | Heroicons                    |
| Auth      | Cookie-based JWT (js-cookie) |

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Environment Variables

| Variable              | Description                                             | Required |
| --------------------- | ------------------------------------------------------- | -------- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL (e.g. `http://localhost:5000/api`) | ✅       |

## Project Structure

```
src/
├── app/                          # Pages & Layouts (file-based routing)
│   ├── layout.tsx                # Root layout (fonts, metadata, global providers)
│   ├── page.tsx                  # "/" → redirects to /login
│   ├── globals.css               # Tailwind config & CSS variables
│   ├── (auth)/                   # Route group — no sidebar, no navbar
│   │   ├── layout.tsx            # Minimal layout for auth pages
│   │   └── login/page.tsx        # Login page with LoginForm component
│   └── (main)/                   # Route group — with Sidebar + Navbar
│       ├── layout.tsx            # Dashboard layout with navigation
│       └── dashboard/page.tsx    # Dashboard overview page
│
├── components/                   # Shared UI components used across features
│   └── layout/
│       ├── Sidebar.tsx           # Side navigation, reads NAV_ITEMS array
│       └── Navbar.tsx            # Top bar, user profile, logout (calls backend)
│
├── features/                     # Feature-based modules
│   └── auth/                     # Example: Authentication feature
│       ├── components/           # Feature-specific UI (LoginForm)
│       ├── hooks/                # Custom hooks (useLogin, useUser)
│       ├── service/              # Zustand store — state management & logic
│       ├── repository/           # API calls via apiFetch()
│       ├── types/                # TypeScript interfaces (User, LoginPayload, etc.)
│       └── validations/          # Yup schemas for form validation
│
├── utils/
│   └── api.ts                    # apiFetch() — auto token attach, auto refresh on 401
│
└── proxy.ts                      # Edge middleware — route protection via cookie check
```

## Data Flow

```
Component → Hook → Service (Zustand) → Repository → apiFetch() → Backend API
```

| Layer        | Role                                          | Example              |
| ------------ | --------------------------------------------- | -------------------- |
| `components` | Renders UI, binds to hooks                    | `LoginForm.tsx`      |
| `hooks`      | Orchestrates interactions, consumes store     | `useLogin.ts`        |
| `service`    | Zustand store — holds state & business logic  | `auth.service.ts`    |
| `repository` | API calls, maps request/response              | `auth.repository.ts` |
| `utils/api`  | Fetch wrapper, handles auth headers & refresh | `apiFetch()`         |

## Route Groups

| Group    | Path               | Layout               | Description                 |
| -------- | ------------------ | -------------------- | --------------------------- |
| `(auth)` | `/login`           | Minimal (no sidebar) | Public authentication pages |
| `(main)` | `/dashboard`, etc. | Sidebar + Navbar     | Protected application pages |

## Auth Flow

1. **Login** → `POST /auth/login` → Tokens stored in cookies (`accessToken`, `refreshToken`)
2. **Route Guard** → `proxy.ts` checks cookies at Edge → Redirects unauthenticated users to `/login`
3. **API Calls** → `apiFetch()` attaches `Bearer` token → Auto-refreshes on `401`
4. **Logout** → `POST /auth/logout` (backend blacklists tokens in Redis) → Cookies cleared → Redirect

## Scripts

| Script          | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Start dev server (port 3000) |
| `npm run build` | Build for production         |
| `npm start`     | Start production server      |
