# PayapPark Backend — Architecture & Planning Reference

> **Read this at the start of every conversation.** For full details, see `PAYAPPARK_BACKEND_CONTEXT.md`.

---

## Architecture Overview

```
User (Browser) → Cloudflare (CDN/WAF/SSL) → Next.js Frontend
                                                    ↓ REST (JSON/HTTPS)
                                              NestJS Backend (Monolith)
                                               ├─(OOP Modules)─→ TypeScript Services
                                               ├─(Prisma ORM)──→ PostgreSQL (Supabase)
                                               └─(JWT Auth)────→ Passport Strategy
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Backend | Node.js (NestJS) | Modular Monolith, TypeScript OOP, Dependency Injection |
| ORM | Prisma | Type-safe database access, migrations, code generation |
| Database | PostgreSQL (Supabase) | Relational data, single `public` schema |
| Auth | Passport JWT | Authentication & Authorization |
| Testing | Jest + Playwright | Unit tests + E2E tests |

## Project Structure

```
payap-theme-park-backend/
├── api/                         # NestJS Application (Monolith)
│   ├── prisma/
│   │   ├── schema.prisma        # Prisma schema (single source of truth)
│   │   ├── migrations/          # Prisma migrations
│   │   └── seed.ts              # Database seeding
│   ├── src/
│   │   ├── main.ts              # Bootstrap application
│   │   ├── app.module.ts        # Root module
│   │   ├── common/              # Shared utilities, decorators, guards
│   │   │   ├── guards/          # AuthGuard, RoleGuard
│   │   │   ├── decorators/      # Custom decorators (@CurrentUser)
│   │   │   ├── filters/         # Exception filters
│   │   │   ├── interceptors/    # Logging, Transform interceptors
│   │   │   └── pipes/           # Validation pipes
│   │   ├── prisma/              # Prisma Service (DI)
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── auth/                # Authentication Module
│   │   ├── users/               # User & Profile Module
│   │   ├── zones/               # Park Zones Module
│   │   ├── rides/               # Rides & Rounds Module
│   │   ├── tickets/             # Ticket Types Module
│   │   ├── booking/             # Booking & Reservation Module
│   │   ├── payments/            # Payment Processing Module
│   │   └── admin/               # Admin Dashboard Module
│   ├── test/                    # E2E tests
│   └── package.json
├── supabase/
│   └── migrations/              # SQL migration files (legacy, optional)
├── tests/e2e/                   # Playwright E2E tests
├── docs/                        # Documentation & diagrams
├── PRPs/                        # Product Requirements Prompts
├── CLAUDE.md                    # AI agent rules
├── PLANNING.md                  # This file
├── TASK.md                      # Task tracking
├── PAYAPPARK_BACKEND_CONTEXT.md # Full system context
└── docker-compose.yml
```

## NestJS Module Responsibilities

All services are now **TypeScript OOP classes** within a **single NestJS application**.

| Module | Key Endpoints | Business Logic |
|--------|--------------|----------------|
| **AuthModule** | `POST /api/auth/login`<br>`POST /api/auth/verify-otp`<br>`POST /api/auth/register`<br>`POST /api/auth/logout` | - Generate & verify OTP (bcrypt)<br>- Issue JWT tokens<br>- Passport strategies |
| **UsersModule** | `GET /api/users/profile`<br>`PUT /api/users/profile`<br>`GET /api/users/:id` | - User profile CRUD<br>- Citizen ID encryption<br>- Role management |
| **ZonesModule** | `GET /api/zones`<br>`GET /api/zones/:id`<br>`POST /api/zones` (admin) | - Zone management<br>- Zone status control |
| **RidesModule** | `GET /api/rides`<br>`GET /api/rides/:id/rounds`<br>`GET /api/rides/:id/availability` | - Ride information<br>- Ride rounds scheduling<br>- Real-time seat availability |
| **TicketsModule** | `GET /api/tickets/types`<br>`POST /api/tickets/verify` (staff) | - Ticket type definitions<br>- QR ticket verification<br>- Scan logging |
| **BookingModule** | `POST /api/booking/create`<br>`POST /api/booking/confirm`<br>`GET /api/booking/history`<br>`GET /api/booking/:id` | - **Pricing calculation**<br>- **Seat reservation (atomic)**<br>- Booking workflow<br>- PromptPay QR generation |
| **PaymentsModule** | `POST /api/payments/webhook`<br>`GET /api/payments/:bookingId` | - Payment verification<br>- Webhook signature validation<br>- Status updates |
| **AdminModule** | `GET /api/admin/dashboard`<br>`PUT /api/admin/config`<br>`GET /api/admin/reports` | - Sales statistics<br>- Ride usage analytics<br>- System configuration |

**Request Pipeline**:
```
Request → ValidationPipe → AuthGuard → RoleGuard → Controller → Service → Prisma → Response
```

## Database Schema (Single `public` schema)

All tables in **PostgreSQL `public` schema**, managed by **Prisma ORM**:

| Entity | Tables | Purpose |
|--------|--------|---------|
| **Auth & Users** | `users`, `profiles`, `otp_records` | Authentication, user profiles, OTP verification |
| **Park Structure** | `zones`, `rides`, `ride_rounds` | Park infrastructure, ride scheduling, capacity management |
| **Ticketing** | `ticket_types` | Ticket pricing & age rules |
| **Booking** | `bookings`, `booking_items`, `ride_reservations` | Booking workflow, line items, seat reservations |
| **Payments** | `payments` | Payment tracking & verification |
| **Operations** | `ticket_scans` | Gate entry logging |

**Key relationships**:
- `User 1:1 Profile`
- `User 1:* Booking`
- `Booking 1:* BookingItem`
- `Booking 1:* RideReservation`
- `Booking 1:* Payment`
- `Zone 1:* Ride`
- `Ride 1:* RideRound`
- `RideRound 1:* RideReservation`

**Prisma manages**: Migrations, Type generation, Relations, Transactions

## Business Rules Quick Reference

| ID | Rule |
|----|------|
| BR-AUTH-1 | OTP expires after 5 minutes |
| BR-AUTH-2 | 5 failed OTP → lock 15 min |
| BR-AUTH-3 | JWT session = 30 min |
| BR-BOOK-1 | Visit date must be future |
| BR-BOOK-2 | Max 20 seats/round (atomic) |
| BR-BOOK-3 | Adult=800, Child=400, Infant=0 |
| BR-PAY-1 | Pay within 15 min or cancel |
| BR-QR-1 | QR valid only on booked date |
| BR-QR-2 | QR is single-use |

## Key API Flows

1. **Sign-in**: Login → OTP via Rust → Verify OTP → Issue JWT
2. **Booking**: Select items → Check availability (Go) → Calculate price (Go) → Confirm → Reserve seats (Rust) → Generate PromptPay QR
3. **Payment**: Webhook → Validate signature → Confirm (Go) → Generate QR ticket (Rust) → Email receipt
4. **Gate Scan**: Staff scans QR → Verify JWT + date + status (Rust) → Mark as used

## Environment Variables

See `.env.example` for full list. Key groups:
- `SUPABASE_*`, `DATABASE_URL` — Database
- `JWT_SECRET`, `JWT_EXPIRES_IN` — Auth
- `GO_BOOKING_SERVICE_URL`, `RUST_INVENTORY_SERVICE_URL` — gRPC
- `SMTP_*` — Email for OTP
- `PAYMENT_WEBHOOK_SECRET` — Payment security
