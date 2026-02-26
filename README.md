#NextPress Starter Template

Full-stack starter template with Next.js and Express.js
Monorepo template untuk pengembangan aplikasi full-stack. Terdiri dari dua project terpisah dengan arsitektur feature-based.

| Project     | Stack                                              | Port |
| ----------- | -------------------------------------------------- | ---- |
| `backend/`  | Express.js 5 · TypeScript · Prisma 7 · Redis       | 5000 |
| `frontend/` | Next.js 16 · TypeScript · Tailwind CSS 4 · Zustand | 3000 |

Dokumentasi masing-masing project:

- [Backend README](./backend/README.md)
- [Frontend README](./frontend/README.md)

---

## Arsitektur

### Feature-Based Structure

Setiap fitur adalah **modul mandiri** dengan folder sendiri. Semua file yang berkaitan dengan satu fitur ditempatkan di dalam satu folder, bukan dipisah berdasarkan jenis file.

```
features/
├── auth/         # Semua yang berkaitan dengan autentikasi
├── role/         # Semua yang berkaitan dengan role management
└── project/      # Semua yang berkaitan dengan project
```

### Backend — Layer per Feature

Setiap feature di backend memiliki 4 layer utama:

```
features/<nama-feature>/
├── controllers/    # Menerima request, validasi input, kirim response
├── services/       # Business logic, tidak boleh akses database langsung
├── repositories/   # Query database via Prisma, tidak boleh ada logic
├── routers/        # Definisi route + middleware binding
├── validation/     # Zod schema untuk validasi request body
└── utils/          # Helper khusus feature ini (opsional)
```

| Layer          | Tanggung Jawab                           | Boleh Akses       |
| -------------- | ---------------------------------------- | ----------------- |
| **Controller** | Parse request, validasi, format response | Service           |
| **Service**    | Business logic, error handling           | Repository, Utils |
| **Repository** | CRUD database via Prisma                 | Prisma Client     |
| **Router**     | Bind route ke controller + middleware    | Controller        |
| **Validation** | Zod schema untuk request body            | -                 |

### Frontend — Layer per Feature

Setiap feature di frontend memiliki layer berikut:

```
features/<nama-feature>/
├── components/     # React components khusus feature ini
├── hooks/          # Custom hooks, consume store
├── service/        # Zustand store — state & logic
├── repository/     # API calls via apiFetch()
├── types/          # TypeScript interfaces
└── validations/    # Yup schema untuk form validation
```

| Layer          | Tanggung Jawab                         | Boleh Akses |
| -------------- | -------------------------------------- | ----------- |
| **Component**  | Render UI, bind ke hooks               | Hooks       |
| **Hook**       | Orchestrate interaction, consume store | Service     |
| **Service**    | Zustand store, state management        | Repository  |
| **Repository** | API calls via `apiFetch()`             | Utils/api   |
| **Types**      | TypeScript interfaces                  | -           |
| **Validation** | Yup schema untuk Formik                | -           |

---

## Konvensi Penamaan

### File & Folder

| Jenis           | Format                    | Contoh                       |
| --------------- | ------------------------- | ---------------------------- |
| Feature folder  | `kebab-case`              | `user-sync/`, `master-data/` |
| Controller      | `<feature>.controller.ts` | `auth.controller.ts`         |
| Service         | `<feature>.service.ts`    | `auth.service.ts`            |
| Repository      | `<feature>.repository.ts` | `auth.repository.ts`         |
| Router          | `<feature>.router.ts`     | `auth.router.ts`             |
| Validation (BE) | `<feature>.dto.ts`        | `auth.dto.ts`                |
| Validation (FE) | `<feature>.validation.ts` | `auth.validation.ts`         |
| Hook (FE)       | `use<Action>.ts`          | `useLogin.ts`, `useUser.ts`  |
| Component (FE)  | `PascalCase.tsx`          | `LoginForm.tsx`              |
| Types (FE)      | `index.ts`                | `types/index.ts`             |

### Kelas & Fungsi

| Jenis               | Format                | Contoh                          |
| ------------------- | --------------------- | ------------------------------- |
| Class (BE)          | `PascalCase`          | `AuthController`, `AuthService` |
| Method (BE)         | `camelCase`           | `login`, `refreshToken`         |
| Zustand store (FE)  | `use<Feature>Service` | `useAuthService`                |
| Custom hook (FE)    | `use<Action>`         | `useLogin`, `useUser`           |
| API response helper | `send<Type>`          | `sendSuccess()`, `sendError()`  |

---

## Aturan Penulisan Code

### Backend

**Controller** — hanya menerima request dan mengembalikan response:

```typescript
// ✅ Benar — controller hanya validasi + panggil service
login = async (req: AuthRequest, res: Response) => {
  const result = LoginSchema.safeParse(req.body);
  if (!result.success)
    return sendError(res, "Validation failed", 400, result.error.flatten());
  const data = await this.authService.login(result.data);
  return sendSuccess(res, data, "Login successful");
};

// ❌ Salah — logic ada di controller
login = async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { email: req.body.email },
  });
  const valid = await bcrypt.compare(req.body.password, user.password);
  // ...
};
```

**Service** — business logic, tidak akses database langsung:

```typescript
// ✅ Benar — service panggil repository
async login(dto: LoginDto) {
  const user = await this.authRepository.findByEmail(dto.email);
  if (!user) throw new Error("Invalid credentials");
  // ...logic...
}

// ❌ Salah — service akses Prisma langsung
async login(dto: LoginDto) {
  const user = await prisma.user.findUnique({ where: { email: dto.email } });
}
```

**Repository** — hanya query database, tidak ada logic:

```typescript
// ✅ Benar — repository hanya query
async findByEmail(email: string) {
  return prisma.user.findUnique({ where: { email }, include: { role: true } });
}

// ❌ Salah — repository punya logic
async findByEmail(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("Not found"); // ini tanggung jawab service
}
```

**Router** — dependency injection + route binding:

```typescript
class AuthRouter {
  constructor() {
    this.router = Router();
    // Dependency Injection
    const repository = new AuthRepository();
    const service = new AuthService(repository);
    this.controller = new AuthController(service);
    this.registerRoutes();
  }

  private registerRoutes() {
    this.router.post("/login", loginRateLimiter, this.controller.login);
    this.router.get("/me", authMiddleware, this.controller.me);
  }
}
export default new AuthRouter().router;
```

**API Response** — selalu pakai `sendSuccess()` / `sendError()`:

```typescript
// Format response yang konsisten:
{ "success": true,  "message": "Login successful", "data": { ... } }
{ "success": false, "message": "Invalid credentials" }
{ "success": false, "message": "Validation failed", "errors": { ... } }
```

### Frontend

**Data Flow** — selalu ikuti urutan ini:

```
Component → Hook → Service (Zustand) → Repository → apiFetch() → Backend
```

**Repository** — semua API call pakai `apiFetch()`, bukan `fetch()` langsung:

```typescript
// ✅ Benar
import { apiFetch } from "@/utils/api";
export const projectRepository = {
  async getAll(): Promise<Project[]> {
    return apiFetch<Project[]>("/projects");
  },
};

// ❌ Salah — fetch langsung tanpa wrapper
const res = await fetch("http://localhost:5000/api/projects");
```

**Zustand Service** — store dibuat dengan `create<State>()`:

```typescript
export const useProjectService = create<ProjectState>((set) => ({
  items: [],
  isLoading: false,
  fetchAll: async () => {
    set({ isLoading: true });
    const data = await projectRepository.getAll();
    set({ items: data, isLoading: false });
  },
}));
```

**Hook** — consume Zustand store, dipakai di component:

```typescript
export const useProjects = () => {
  const { items, fetchAll, isLoading } = useProjectService();
  useEffect(() => {
    fetchAll();
  }, []);
  return { items, isLoading };
};
```

---

## Penempatan File Baru

### Kapan Taruh di `features/<feature>/utils/` vs `src/utils/`

| Kondisi                             | Taruh di                    | Contoh                                                         |
| ----------------------------------- | --------------------------- | -------------------------------------------------------------- |
| Hanya dipakai oleh **satu feature** | `features/<feature>/utils/` | `auth/utils/generateTokens.ts`, `auth/utils/tokenBlacklist.ts` |
| Dipakai oleh **banyak feature**     | `src/utils/`                | `utils/apiResponse.ts`, `utils/upload.ts`, `utils/api.ts`      |

### Penambahan File Baru per Jenis

| Jenis File                      | Lokasi                           | Kapan Dibuat                                                            |
| ------------------------------- | -------------------------------- | ----------------------------------------------------------------------- |
| Helper khusus 1 feature         | `features/<feature>/utils/`      | Saat feature butuh logic yang bukan controller/service/repository       |
| Helper global                   | `src/utils/`                     | Saat dibutuhkan ≥ 2 feature                                             |
| Middleware baru                 | `src/middleware/`                | Saat ada logic yang perlu dijalankan sebelum controller di banyak route |
| Config / koneksi external       | `src/config/`                    | Saat ada service external baru (database, cache, storage, email, dll.)  |
| Shared component (FE)           | `src/components/`                | Saat component dipakai di ≥ 2 feature                                   |
| Component khusus feature (FE)   | `features/<feature>/components/` | Saat component hanya dipakai di feature tersebut                        |
| Halaman baru + sidebar (FE)     | `app/(main)/<route>/page.tsx`    | Halaman protected dengan Sidebar + Navbar                               |
| Halaman baru tanpa sidebar (FE) | `app/(auth)/<route>/page.tsx`    | Halaman publik tanpa navigasi                                           |

### Prinsip

- Jika ragu, mulai dari **feature-level** (`features/<feature>/utils/`). Pindahkan ke `src/utils/` hanya ketika dibutuhkan feature lain.
- Jangan import dari `features/auth/utils/` di feature lain. Jika perlu, pindahkan ke `src/utils/`.
- Setiap feature harus bisa dihapus tanpa merusak feature lain.

---

## Shared Resources

### Backend — `src/config/`

| File        | Fungsi                                                   |
| ----------- | -------------------------------------------------------- |
| `index.ts`  | Export semua env variables, validasi secret saat startup |
| `prisma.ts` | PrismaClient singleton dengan pg adapter                 |
| `redis.ts`  | Koneksi Redis (ioredis)                                  |
| `mailer.ts` | Nodemailer configuration                                 |

### Backend — `src/middleware/`

| File                         | Fungsi                               |
| ---------------------------- | ------------------------------------ |
| `auth.middleware.ts`         | Verifikasi JWT + cek blacklist Redis |
| `rate-limiter.middleware.ts` | Rate limiter per endpoint            |

### Backend — `src/utils/`

| File             | Fungsi                                    |
| ---------------- | ----------------------------------------- |
| `apiResponse.ts` | `sendSuccess()` dan `sendError()` helpers |
| `upload.ts`      | Multer upload utilities                   |

### Frontend — `src/utils/`

| File     | Fungsi                                                |
| -------- | ----------------------------------------------------- |
| `api.ts` | `apiFetch()` — auto token attach, auto refresh on 401 |

### Frontend — `src/proxy.ts`

Route protection di Edge Runtime. Redirect user tanpa token ke `/login`.

---

## Auth (Built-in)

Fitur autentikasi sudah lengkap dan production-ready di kedua project.

### Flow

```
[Login Form] → POST /auth/login → JWT tokens di cookies
     ↓
[Akses API] → apiFetch() attach Bearer token → 401? auto refresh
     ↓
[Logout] → POST /auth/logout → Redis blacklist tokens → Clear cookies
```

### Security

| Feature               | Implementasi                                   |
| --------------------- | ---------------------------------------------- |
| Password hashing      | bcryptjs                                       |
| Access token          | JWT 15 menit                                   |
| Refresh token         | JWT 7 hari                                     |
| Token blacklist       | Redis dengan auto-expiry TTL                   |
| Token rotation        | Refresh token lama di-blacklist setiap refresh |
| Rate limiting         | Login: 5 req/15min, Refresh: 10 req/15min      |
| Route guard (FE)      | `proxy.ts` cek cookie di Edge                  |
| Middleware check (BE) | Setiap request cek blacklist Redis             |
| Config validation     | Server gagal start jika secret tidak di-set    |
