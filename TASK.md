# PayapPark Backend — Task Tracker

> **Architecture Changed**: 2026-03-10 - Migrated from Microservices to NestJS Monolith + Prisma
> Update this file as tasks progress. Use `[ ]` pending, `[/]` in-progress, `[x]` completed.

---

## 🎯 Current Sprint: NestJS + Prisma Migration

### ✅ Phase 1: Architecture Setup (COMPLETED)
- [x] Create Prisma schema (`prisma/schema.prisma`)
- [x] Create PrismaService and PrismaModule
- [x] Update CLAUDE.md with new architecture rules
- [x] Update PLANNING.md with NestJS structure
- [x] Create ARCHITECTURE_REVISED.md documentation
- [x] Update package.json (add Prisma, remove TypeORM/gRPC)
- [x] Update app.module.ts to use PrismaModule
- [x] Create database seed file (`prisma/seed.ts`)
- [x] Create .env.example with all required variables
- [x] Create SETUP_GUIDE.md

### ⏳ Phase 2: Database Migration (IN PROGRESS)
- [x] Install Prisma dependencies: `npm install @prisma/client prisma`
- [x] Remove old dependencies: `npm uninstall typeorm @nestjs/typeorm`
- [ ] Generate Prisma Client: `npm run prisma:generate`
- [x] Create initial migration: `npm run prisma:migrate -- --name init`
- [x] Run database seed: `npm run prisma:seed`
- [x] Verify all tables created correctly via Prisma Studio

### 📝 Phase 3: Module Refactoring (IN PROGRESS)

#### AuthModule (Priority: HIGH)
- [ ] Create auth DTOs (login, register, verify-otp)
- [ ] Implement AuthService with Prisma
  - [ ] Login with email/password
  - [ ] Generate OTP (bcrypt hash)
  - [ ] Verify OTP
  - [ ] Issue JWT tokens
- [ ] Create AuthController endpoints
- [ ] Implement JWT Strategy (Passport)
- [ ] Create AuthGuard and RoleGuard
- [ ] Write unit tests for AuthService

#### UsersModule (Priority: HIGH)
- [ ] Create user DTOs (create-profile, update-profile)
- [ ] Implement UsersService with Prisma
  - [ ] Get user profile
  - [ ] Update user profile
  - [ ] Encrypt citizen_id before storing
- [ ] Create UsersController endpoints
- [ ] Write unit tests for UsersService

#### ZonesModule (Priority: MEDIUM)
- [ ] Create zone DTOs
- [ ] Implement ZonesService with Prisma
  - [ ] Get all zones
  - [ ] Get zone by ID
  - [ ] Admin: Create/Update zone
- [ ] Create ZonesController endpoints
- [ ] Write unit tests

#### RidesModule (Priority: HIGH)
- [ ] Create ride DTOs (create-ride, ride-round)
- [ ] Implement RidesService with Prisma
  - [ ] Get all rides
  - [ ] Get rides by zone
  - [ ] Get ride rounds for specific date
  - [ ] Check seat availability (real-time)
- [ ] Create RidesController endpoints
- [ ] Write unit tests

#### TicketsModule (Priority: HIGH)
- [ ] Create ticket DTOs (verify-qr)
- [ ] Implement TicketsService with Prisma
  - [ ] Get all ticket types
  - [ ] Generate QR ticket (JWT-signed)
  - [ ] Verify QR ticket at gate
  - [ ] Log ticket scans
- [ ] Create TicketsController endpoints
- [ ] Write unit tests

#### BookingModule (Priority: CRITICAL)
- [ ] Create booking DTOs (create-booking, confirm-booking)
- [ ] Implement BookingService with Prisma
  - [ ] Calculate pricing (Adult/Child/Senior/Infant)
  - [ ] Check ride availability
  - [ ] **Reserve seat (atomic transaction with SELECT FOR UPDATE)**
  - [ ] Generate PromptPay QR
  - [ ] Create booking record
  - [ ] Get booking history
- [ ] Create BookingController endpoints
- [ ] Write unit tests (especially seat reservation concurrency)

#### PaymentsModule (Priority: HIGH)
- [x] Create payment DTOs (webhook-payload)
- [x] Implement PaymentsService with Prisma
  - [x] Validate webhook signature
  - [x] Confirm payment and update booking status
  - [x] Trigger QR ticket generation
  - [ ] Send receipt email
- [x] Create PaymentsController (webhook endpoint)
- [ ] Write unit tests

#### AdminModule (Priority: LOW)
- [ ] Create admin DTOs (dashboard stats)
- [ ] Implement AdminService with Prisma
  - [ ] Sales statistics
  - [ ] Ride usage analytics
  - [ ] System configuration
- [ ] Create AdminController endpoints
- [ ] Write unit tests

### 🛠️ Phase 4: Common Utilities (PENDING)
- [ ] Create @CurrentUser decorator
- [ ] Create @Public decorator (bypass AuthGuard)
- [ ] Create GlobalExceptionFilter
- [ ] Create LoggingInterceptor
- [ ] Create ValidationPipe configuration
- [ ] Create common response DTOs

### 🧪 Phase 5: Testing (PENDING)
- [ ] Setup Jest configuration for Prisma mocking
- [ ] Write unit tests for each service (80% coverage target)
- [ ] Setup NestJS E2E testing
- [ ] Write E2E tests for critical flows:
  - [ ] Full auth flow (login → OTP → JWT)
  - [ ] Booking flow (select → calculate → reserve → pay)
  - [ ] Payment webhook processing
  - [ ] QR ticket generation and verification
- [ ] Setup Playwright for full browser E2E tests

### 📚 Phase 6: Documentation (PENDING)
- [ ] Update PAYAPPARK_BACKEND_CONTEXT.md for monolith architecture
- [ ] Generate Swagger/OpenAPI documentation
- [ ] Write API usage examples in README
- [ ] Create sequence diagrams for new architecture
- [ ] Update class diagrams for SDD

### 🚀 Phase 7: Deployment (PENDING)
- [ ] Create production Dockerfile
- [ ] Setup CI/CD pipeline (GitHub Actions)
- [ ] Configure environment variables for production
- [ ] Deploy to staging environment
- [ ] Run migration on production database
- [ ] Deploy to production

---

## ⚠️ Breaking Changes from Microservices

| Old (Microservices) | New (Monolith) | Action Required |
|---------------------|----------------|-----------------|
| Go Booking Service | BookingService (NestJS) | Rewrite in TypeScript |
| Rust Inventory Service | BookingService + TicketsService (NestJS) | Rewrite in TypeScript |
| gRPC internal calls | Direct TypeScript function calls | Remove gRPC clients |
| 4 database schemas | 1 `public` schema | Migrate data if needed |
| Proto files | Prisma schema | Delete proto files |
| TypeORM | Prisma | Refactor all repositories |

---

## 🐛 Known Issues / Blockers
<!-- Add current issues here -->
- None at this moment

---

## 💡 Ideas / Future Enhancements
- Add Redis caching for frequently accessed data (ride availability)
- Implement rate limiting per user (not just global)
- Add WebSocket for real-time seat availability updates
- Implement email queue (BullMQ) for async email sending
- Add Sentry for error tracking
- Implement feature flags (LaunchDarkly or similar)

---

**Last Updated**: 2026-03-10
**Updated By**: AI Agent
