# PayapPark Backend — AI Agent Rules

> **Project**: Payap Amusement Park — Ticket Booking System
> **Architecture**: NestJS Modular Monolith (TypeScript OOP)
> **Database**: PostgreSQL via Supabase | **ORM**: Prisma | **Auth**: Passport JWT

---

## 🔄 Project Awareness & Context

- **Always read `PLANNING.md`** at the start of a new conversation to understand architecture, goals, style, and constraints.
- **Check `TASK.md`** before starting a new task. If the task isn't listed, add it with a brief description and today's date.
- **Read `PAYAPPARK_BACKEND_CONTEXT.md`** for full database schema, API flows, business rules, and proto definitions.
- **Use consistent naming conventions, file structure, and architecture patterns** as described in `PLANNING.md`.

## 🏗 System Architecture Rules

- **Single Application**: NestJS Modular Monolith written entirely in TypeScript with OOP principles.
- **Communication**: External = REST JSON/HTTPS. Internal = TypeScript function calls via Dependency Injection.
- **Database**: Supabase PostgreSQL with **single `public` schema**. All models managed by Prisma ORM.
- **Naming**: Database = **snake_case**, Prisma Models = **PascalCase**, TypeScript = **camelCase**.
- **Design Pattern**: NestJS Modules → Controllers → Services → Prisma → Database.
- **ORM**: Prisma is the single source of truth for database schema and type generation.

## 🧱 Code Structure & Modularity

- **Never create a file longer than 500 lines of code.** If a file approaches this limit, refactor into modules or helper files.
- **NestJS Layered Architecture**:
  ```
  Client Request
      ↓
  Controller (@Controller, @Get, @Post) → Validates DTOs
      ↓
  Service (@Injectable) → Business Logic
      ↓
  PrismaService → Database Operations
      ↓
  PostgreSQL (Supabase)
  ```

- **Module Structure** (every feature follows this pattern):
  ```
  feature/
  ├── feature.module.ts       # Module definition with imports/providers
  ├── feature.controller.ts   # REST endpoints, DTO validation
  ├── feature.service.ts      # Business logic, calls Prisma
  ├── dto/
  │   ├── create-feature.dto.ts
  │   ├── update-feature.dto.ts
  │   └── feature-response.dto.ts
  └── entities/
      └── feature.entity.ts   # Optional: Domain models (if needed beyond Prisma)
  ```

- **DTO naming convention**:
  - `CreateFeatureDto` → Input for creating resources
  - `UpdateFeatureDto` → Input for updating resources
  - `FeatureResponseDto` → API response shape

- **Prisma replaces Repository Layer**: No need for manual repository classes. Use `PrismaService` directly in services.

## 🧪 Testing & Reliability

- **Unit Tests**: Jest (`*.spec.ts` files) alongside each service/controller
  - Every service method should have at least 3 tests: happy path, edge case, error case
  - Use `@nestjs/testing` for dependency injection in tests
  - Mock PrismaService using Jest mocks
- **E2E Tests**:
  - NestJS E2E tests in `api/test/*.e2e-spec.ts`
  - Playwright tests in `tests/e2e/` for full user flows
- **Test requirements**: At least 1 happy path, 1 edge case, 1 failure case per service method.
- **After updating any logic**, check whether existing tests need to be updated.
- **Test Database**: Use separate test database or in-memory PostgreSQL for testing.

## ✅ Task Tracking

- **Mark completed tasks in `TASK.md`** immediately after finishing them.
- Add new sub-tasks or TODOs discovered during development under a "Discovered During Work" section.
- Use `[ ]` for pending, `[/]` for in-progress, `[x]` for completed.

## 📎 Style & Conventions

### TypeScript (NestJS)
- **TypeScript Strict Mode**: Always enabled.
- **NestJS Decorators**: Use `@Module`, `@Controller`, `@Injectable`, `@Get`, `@Post`, etc.
- **Dependency Injection**: Constructor-based injection, never import services directly.
- **DTOs**: Use `class-validator` and `class-transformer` for validation.
- **Async/Await**: Always use async/await, never callbacks or raw promises.
- **Error Handling**: Use NestJS exception filters and built-in HTTP exceptions.

### Prisma ORM
- **Schema First**: Always update `schema.prisma` before writing code.
- **Type Safety**: Use Prisma-generated types, never `any`.
- **Transactions**: Use `prisma.$transaction()` for multi-step operations.
- **Migrations**: Generate migrations with `npx prisma migrate dev`.
- **Naming**:
  - Prisma models: `PascalCase` (User, BookingItem)
  - Database tables: `snake_case` (users, booking_items)
  - Database fields: `snake_case` (created_at, user_id)

## 📚 Documentation & Explainability

- **Update `README.md`** when new features are added, dependencies change, or setup steps are modified.
- **Comment non-obvious code** — explain the WHY, not just the WHAT.
- When writing complex logic, **add inline `// Reason:` comments**.
- **Proto files** must have comments on every service, rpc, and message.

## 🧠 AI Behavior Rules

- **Never assume missing context. Ask questions if uncertain.**
- **Never hallucinate libraries or functions** — only use known, verified packages.
- **Always confirm file paths and module names** exist before referencing them.
- **Never delete or overwrite existing code** unless explicitly instructed or part of a task in `TASK.md`.
- **When scaffolding a new feature**:
  1. Update `prisma/schema.prisma` if database changes are needed
  2. Run `npx prisma migrate dev --name feature_name` to create migration
  3. Run `npx prisma generate` to update Prisma Client types
  4. Create NestJS module structure: Module → Controller → Service
  5. Create DTOs with class-validator decorators
  6. Inject PrismaService into Service class
  7. Write unit tests alongside implementation

## ⚠️ Critical Invariants — NEVER Violate

| Rule | Why |
|------|-----|
| Seat reservation MUST use `SELECT FOR UPDATE` in a transaction | Prevent overbooking (20 seats/round) |
| QR tokens MUST be JWT-signed | Prevent counterfeiting at gates |
| OTP hashes MUST use bcrypt | Never store plaintext OTP |
| All primary keys MUST be UUID | Never use auto-increment integers |
| Payment webhook MUST validate signature | Prevent forged payment confirmations |
| Booking status: `pending_payment → paid → used` | Irreversible state transitions |
| Visit date validation: `visit_date > today()` | No past-date bookings |
| OTP expires after 5 min, lock after 5 failed attempts | Brute-force protection |