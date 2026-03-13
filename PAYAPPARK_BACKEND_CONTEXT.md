# PayapPark Backend — System Context for AI Agents

> **Purpose**: This document is a single source of truth for any AI coding agent to understand, scaffold, and implement the PayapPark backend. Read this BEFORE writing any code.
>
> **Last Updated**: 2026-02-11 | **Version**: 1.0 | **Source**: SDD v1.0 + SRS v1.1 + Full Proposal

---

## 1. Project Overview

**PayapPark** is a theme park ticket booking web application for "Payap Amusement Park" (สวนสนุกพายัพ). The system handles member registration, interactive 3D park map, ticket booking with ride reservations, PromptPay payment, QR ticket generation, and gate scanning.

### 1.1 Architecture Summary

```
User (Browser) → Cloudflare (CDN/WAF/SSL) → Next.js Frontend
                                                    ↓ REST (JSON/HTTPS)
                                              Node.js API Gateway
                                               ├─(gRPC)─→ Go Service      (Booking & Pricing)
                                               ├─(gRPC)─→ Rust Service    (Security & Attractions)
                                               └─(SQL)──→ Supabase        (PostgreSQL)
```

### 1.2 Technology Decisions

| Layer | Technology | Why |
|-------|-----------|-----|
| Frontend | Next.js + Three.js | SSR/SEO + 3D Interactive Map |
| API Gateway | Node.js (NestJS) | BFF pattern, REST API, JWT auth, request routing |
| Booking Service | Go (Gin/Echo) | High-performance pricing calculation, booking logic |
| ParkGuard Service | Rust (Actix/Tonic) | Memory-safe concurrency control, encryption, QR ticketing |
| Database | PostgreSQL via Supabase | Relational data, real-time subscriptions, managed backups |
| Edge | Cloudflare | DDoS protection, CDN for 3D assets, SSL termination |
| Testing | Playwright | E2E automated testing with Google Sheets reporting |

### 1.3 Communication Protocols

| Direction | Protocol | Format | Use Case |
|-----------|----------|--------|----------|
| Client → Node.js | REST API | JSON over HTTPS | All frontend requests |
| Node.js ↔ Go | gRPC | Protobuf | Booking, Pricing |
| Node.js ↔ Rust | gRPC | Protobuf | Auth OTP, Attractions, QR Ticketing |
| All Services → DB | SQL | PostgreSQL wire protocol | Direct via Supabase connection string |

---

## 2. Monorepo Structure

The project uses a **Mono-repo** with Domain-Driven Design (DDD) and Layered Architecture inside each service.

```
payap-park/
├── apps/
│   ├── web/                          # Next.js Frontend
│   │   ├── src/
│   │   │   ├── app/                  # App Router (Next.js 14+)
│   │   │   ├── components/           # React components
│   │   │   ├── lib/                  # Utilities, API client
│   │   │   └── styles/               # Global CSS, Tailwind
│   │   ├── public/                   # Static assets, 3D models
│   │   └── package.json
│   │
│   ├── api-gateway/                  # Node.js API Gateway (NestJS)
│   │   ├── src/
│   │   │   ├── main.ts               # Bootstrap + gRPC client setup
│   │   │   ├── app.module.ts          # Root module
│   │   │   ├── common/               # Shared middleware, guards, filters
│   │   │   │   ├── middleware/
│   │   │   │   │   ├── auth.middleware.ts
│   │   │   │   │   └── rate-limiter.middleware.ts
│   │   │   │   ├── guards/
│   │   │   │   │   ├── jwt-auth.guard.ts
│   │   │   │   │   └── role.guard.ts
│   │   │   │   ├── filters/
│   │   │   │   │   └── global-exception.filter.ts
│   │   │   │   └── interceptors/
│   │   │   │       └── logging.interceptor.ts
│   │   │   ├── modules/
│   │   │   │   ├── auth/              # Sign-in, Sign-out, OTP
│   │   │   │   │   ├── auth.module.ts
│   │   │   │   │   ├── auth.controller.ts
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   ├── dto/
│   │   │   │   │   │   ├── login.dto.ts
│   │   │   │   │   │   ├── verify-otp.dto.ts
│   │   │   │   │   │   └── auth-response.dto.ts
│   │   │   │   │   └── entities/
│   │   │   │   │       └── user.entity.ts
│   │   │   │   ├── member/            # Profile CRUD
│   │   │   │   │   ├── member.module.ts
│   │   │   │   │   ├── member.controller.ts
│   │   │   │   │   ├── member.service.ts
│   │   │   │   │   ├── member.repository.ts
│   │   │   │   │   └── dto/
│   │   │   │   │       ├── create-member.dto.ts
│   │   │   │   │       ├── update-member.dto.ts
│   │   │   │   │       └── member-response.dto.ts
│   │   │   │   ├── booking/           # Booking orchestration
│   │   │   │   │   ├── booking.module.ts
│   │   │   │   │   ├── booking.controller.ts
│   │   │   │   │   ├── booking.service.ts   # Orchestrates Go + Rust gRPC calls
│   │   │   │   │   └── dto/
│   │   │   │   │       ├── create-booking.dto.ts
│   │   │   │   │       └── booking-response.dto.ts
│   │   │   │   ├── payment/           # Payment webhook handler
│   │   │   │   │   ├── payment.module.ts
│   │   │   │   │   ├── payment.controller.ts
│   │   │   │   │   └── payment.service.ts
│   │   │   │   ├── ticket/            # QR scan verification
│   │   │   │   │   ├── ticket.module.ts
│   │   │   │   │   ├── ticket.controller.ts
│   │   │   │   │   └── ticket.service.ts
│   │   │   │   ├── map/               # 3D map asset serving
│   │   │   │   │   ├── map.module.ts
│   │   │   │   │   ├── map.controller.ts
│   │   │   │   │   └── map.service.ts
│   │   │   │   └── admin/             # Dashboard & config (staff/manager)
│   │   │   │       ├── admin.module.ts
│   │   │   │       ├── dashboard.controller.ts
│   │   │   │       ├── config.controller.ts
│   │   │   │       └── admin.service.ts
│   │   │   └── grpc/                  # gRPC client configs
│   │   │       ├── go-booking.client.ts
│   │   │       ├── go-pricing.client.ts
│   │   │       ├── rust-auth.client.ts
│   │   │       ├── rust-attractions.client.ts
│   │   │       └── rust-qr-ticket.client.ts
│   │   ├── proto/                     # Shared .proto files (symlinked)
│   │   ├── test/
│   │   └── package.json
│   │
│   ├── booking-service/               # Go Microservice
│   │   ├── cmd/
│   │   │   └── server/
│   │   │       └── main.go            # gRPC server bootstrap
│   │   ├── internal/
│   │   │   ├── domain/                # Domain entities
│   │   │   │   ├── booking.go
│   │   │   │   ├── ticket_type.go
│   │   │   │   └── pricing_rule.go
│   │   │   ├── service/               # Business logic
│   │   │   │   ├── booking_service.go
│   │   │   │   ├── pricing_service.go
│   │   │   │   └── payment_service.go
│   │   │   ├── repository/            # Database access
│   │   │   │   ├── booking_repo.go
│   │   │   │   └── payment_repo.go
│   │   │   └── handler/               # gRPC handlers (like controllers)
│   │   │       ├── booking_handler.go
│   │   │       ├── pricing_handler.go
│   │   │       └── payment_handler.go
│   │   ├── proto/                     # Shared .proto files (symlinked)
│   │   ├── go.mod
│   │   └── go.sum
│   │
│   └── parkguard-service/             # Rust Microservice
│       ├── src/
│       │   ├── main.rs                # Tonic gRPC server bootstrap
│       │   ├── domain/                # Domain models
│       │   │   ├── mod.rs
│       │   │   ├── seat_inventory.rs
│       │   │   ├── otp_record.rs
│       │   │   └── qr_ticket.rs
│       │   ├── service/               # Business logic
│       │   │   ├── mod.rs
│       │   │   ├── auth_service.rs        # OTP generate/verify
│       │   │   ├── attractions_service.rs # Seat reservation (SELECT FOR UPDATE)
│       │   │   └── qr_ticket_service.rs   # JWT-signed QR generation + verification
│       │   ├── repository/            # Database access (sqlx)
│       │   │   ├── mod.rs
│       │   │   ├── otp_repo.rs
│       │   │   ├── attractions_repo.rs
│       │   │   └── ticket_repo.rs
│       │   └── handler/               # gRPC handlers (Tonic)
│       │       ├── mod.rs
│       │       ├── auth_handler.rs
│       │       ├── attractions_handler.rs
│       │       └── qr_ticket_handler.rs
│       ├── proto/                     # Shared .proto files (symlinked)
│       ├── Cargo.toml
│       └── Cargo.lock
│
├── packages/
│   └── proto/                         # Single source of .proto definitions
│       ├── auth.proto
│       ├── booking.proto
│       ├── pricing.proto
│       ├── attractions.proto
│       └── qr_ticket.proto
│
├── supabase/
│   └── migrations/                    # SQL migration files
│       ├── 001_create_auth_schema.sql
│       ├── 002_create_public_schema.sql
│       ├── 003_create_attractions_schema.sql
│       └── 004_create_booking_schema.sql
│
├── tests/
│   └── e2e/                           # Playwright E2E tests
│       ├── auth.spec.ts
│       ├── booking.spec.ts
│       └── playwright.config.ts
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 3. Layered Architecture Pattern

Every service follows the same layered pattern internally:

```
┌─────────────────────────────────┐
│   Controller / Handler (gRPC)   │  ← Receives requests, validates DTOs
├─────────────────────────────────┤
│   Service (Application Layer)   │  ← Business logic, orchestration
├─────────────────────────────────┤
│   Repository (Data Access)      │  ← SQL queries, hides DB details
├─────────────────────────────────┤
│   Domain Model (Entities)       │  ← Data structures, business rules
└─────────────────────────────────┘
```

### Layer Responsibilities

| Layer | Node.js (NestJS) | Go | Rust |
|-------|-------------------|------|------|
| Controller | `@Controller` + decorators | `handler/*.go` | `handler/*.rs` (Tonic) |
| Service | `@Injectable` class | `service/*.go` | `service/*.rs` |
| Repository | Class with Supabase client | `repository/*.go` (pgx) | `repository/*.rs` (sqlx) |
| DTO | `class + class-validator` | `struct` with tags | `struct` with serde |
| Domain | `entity/*.ts` | `domain/*.go` | `domain/*.rs` |

### DTO Naming Convention

| DTO Type | Purpose | Example |
|----------|---------|---------|
| `create-*.dto` | Input for creating resources | `CreateBookingDto` |
| `update-*.dto` | Input for updating resources | `UpdateMemberDto` |
| `search-*.dto` | Query/filter parameters | `SearchRideRoundsDto` |
| `*-response.dto` | API response shape | `BookingResponseDto` |

---

## 4. Service Responsibilities

### 4.1 Node.js API Gateway

**Role**: Single entry point for all client requests. Handles auth, routing, and orchestrating calls to Go/Rust services.

| Module | REST Endpoints | Responsibilities |
|--------|---------------|-----------------|
| `auth` | `POST /api/auth/login` | Validate credentials, call Rust for OTP |
| | `POST /api/auth/verify-otp` | Verify OTP via Rust, issue JWT |
| | `POST /api/auth/register` | Create new user account |
| | `POST /api/auth/logout` | Invalidate session |
| `member` | `GET /api/member/profile` | Fetch user profile |
| | `PUT /api/member/profile` | Update profile (first_name, phone, etc.) |
| `booking` | `POST /api/booking/create` | Check availability (Go) → Calculate price (Go) → Return summary |
| | `POST /api/booking/confirm` | Reserve seats (Rust) → Generate PromptPay QR → Return QR |
| | `GET /api/booking/history` | Fetch user's booking history |
| `payment` | `POST /api/payment/webhook` | Receive payment gateway callback → Confirm (Go) → Generate ticket (Rust) → Send email |
| `ticket` | `POST /api/ticket/verify` | Staff scans QR → Verify via Rust → Return result |
| `map` | `GET /api/map/assets` | Return zone/ride data + 3D model URLs |
| `admin` | `GET /api/admin/dashboard` | Sales stats, ride usage |
| | `PUT /api/admin/config` | Update pricing, park hours |

**Middleware Pipeline**:
```
Request → RateLimiter → AuthMiddleware (JWT verify) → RoleGuard → Controller → Service → Response
```

### 4.2 Go Booking Service (gRPC)

**Role**: Handles all booking logic and pricing calculations with high throughput.

| gRPC Service | RPC Method | Input → Output |
|-------------|-----------|---------------|
| `BookingService` | `CheckAvailability` | `(rideRoundId, seats)` → `(available, remaining)` |
| `BookingService` | `CreateBooking` | `(userId, items[], rideReservations[])` → `(bookingId, status)` |
| `PricingService` | `Calculate` | `(items[{ticketTypeId, quantity}])` → `(total, breakdown[])` |
| `PaymentService` | `ConfirmPayment` | `(bookingId, txnId, amount)` → `(confirmed, booking)` |

**Pricing Rules** (from SRS):
- Adult (age ≥ 12): **800 THB**
- Child (age 3-11): **400 THB**
- Senior (age ≥ 60): **400 THB**
- Infant (age < 3): **Free**
- Ride extras: per-ride `extra_price` added on top

### 4.3 Rust ParkGuard Service (gRPC)

**Role**: Memory-safe concurrency control for seat inventory, cryptographic OTP, and QR ticket security.

| gRPC Service | RPC Method | Input → Output |
|-------------|-----------|---------------|
| `AuthService` | `GenerateOTP` | `(email, userId)` → `(otpRef, expiresIn)` |
| `AuthService` | `VerifyOTP` | `(email, otpCode, otpRef)` → `(verified, userId)` |
| `AttractionsService` | `ReserveSeat` | `(bookingId, rideRoundId, seats)` → `(success, reservationId)` |
| `AttractionsService` | `ReleaseSeat` | `(reservationId)` → `(released)` |
| `QrTicketService` | `GenerateTicket` | `(bookingId)` → `(qrToken, qrImageBase64)` |
| `QrTicketService` | `VerifyTicket` | `(qrToken, staffId)` → `(valid, bookingNo, guestName, zone)` |

**Critical: Concurrency Control Pattern for Seat Reservation**:
```sql
-- Rust executes this as atomic transaction
BEGIN;
SELECT reserved_seats, capacity FROM ride_rounds WHERE id = $1 FOR UPDATE;
-- Check: reserved_seats + requested <= capacity (20 max)
UPDATE ride_rounds SET reserved_seats = reserved_seats + $2 WHERE id = $1;
INSERT INTO ride_reservations (...) VALUES (...);
COMMIT;
-- If capacity exceeded → ROLLBACK
```

**QR Ticket JWT Payload**:
```json
{
  "sub": "booking_id",
  "booking_no": "BK-20240325-001",
  "valid_date": "2024-03-25",
  "zone_access": "Adventure Zone",
  "guest_name": "Somchai Jaidee",
  "iat": 1711324800,
  "exp": 1711411200
}
```

### 4.4 Booking Types & Ride Categories

PayapPark มี **2 ประเภทตั๋ว** และ **7 เครื่องเล่น** แบ่งตาม requirement:

#### 📋 **Ticket Types**

| Type | Age Range | Price | Database ID | จุดประสงค์ |
|------|-----------|-------|-------------|-----------|
| **General (Adult)** | ≥ 12 years | 800฿ | `a1000000-...001` | ผู้ใหญ่ |
| **Child** | 3-11 years | 400฿ | `a1000000-...002` | เด็ก |
| **Senior** | ≥ 60 years | 400฿ | `a1000000-...003` | ผู้สูงอายุ |
| **Infant** | 0-2 years | Free | `a1000000-...004` | เด็กเล็ก |

#### 🎢 **Ride Categories**

**Category 1: General Admission Rides** (ไม่ต้องจอง)
- `extra_price = 0฿`
- `capacity_per_round = 0` (ไม่จำกัด)
- ไม่มี `ride_rounds` records
- เข้าเล่นได้ทันทีด้วยตั๋วเข้าสวน

| Zone | Rides | Access |
|------|-------|--------|
| **Kids Zone 1** | Carousel (ม้าหมุน), Ball House (บ้านบอล) | ✅ General Admission |
| **Kids Zone 2** | Mini Train (รถไฟรางจิ๋ว) | ✅ General Admission |
| **Adventure Zone** | Viking Ship (เรือไวกิ้ง), Drop Tower (หอคอยทิ้งดิ่ง) | ✅ General Admission |
| **4D-3D Zone** | 4D-3D Cinema (โรงภาพยนตร์ 4D-3D) | ✅ General Admission |
| **Cafe Zone** | ร้านอาหาร/เครื่องดื่ม | ✅ ทุกคน |

**Category 2: Ride Reservation** (ต้องจองรอบ)
- `extra_price = 300฿`
- `capacity_per_round = 20`
- มี `ride_rounds` records (ทุก 30 นาที)
- ต้องจองรอบเวลาล่วงหน้า + จ่ายเพิ่ม

| Zone | Ride | Extra Price | Capacity | System |
|------|------|-------------|----------|--------|
| **Roller Coaster Zone** | Roller Coaster (รถไฟเหาะตีลังกา) | 300฿ | 20 seats/round | SELECT FOR UPDATE (Rust) |

#### 🔄 **Booking Flow แบบละเอียด**

**สำหรับ General Admission (ไม่ต้องจอง)**:
```
1. User เลือกวันที่ (visit_date)
2. User เลือกจำนวนคน + ประเภทตั๋ว
3. PricingService.Calculate → คำนวณราคา
4. Generate PromptPay QR
5. User จ่ายเงิน
6. Generate QR Ticket → เข้าสวนได้ทันที
```

**สำหรับ Ride Reservation (Roller Coaster)**:
```
1. User เลือกวันที่ + รอบเวลา + จำนวนที่นั่ง
2. BookingService.CheckAvailability → เช็คว่าเหลือที่นั่งไหม
3. PricingService.Calculate → General Admission + Roller Coaster Extra
4. InventoryService.ReserveSeat → ล็อคที่นั่ง (SELECT FOR UPDATE)
5. Generate PromptPay QR
6. User จ่ายเงิน
7. PaymentService.ConfirmPayment → Update status='paid'
8. QrTicketService.GenerateTicket → สร้าง QR พร้อม Roller Coaster slot
```

📚 **For detailed booking logic, see** [`BOOKING_RULES.md`](./BOOKING_RULES.md)

---

## 5. Database Schema

**Database**: PostgreSQL via Supabase
**Naming**: `snake_case`, plural table names, `UUID` primary keys, `created_at` + `updated_at` on every table.

### 5.1 Schema: `auth` (Managed by Supabase)

**Table: `users`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | User account ID |
| `email` | VARCHAR(255) | UNIQUE | Login email |
| `encrypted_password` | VARCHAR(255) | NOT NULL | Bcrypt hash |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Registration date |
| `last_sign_in_at` | TIMESTAMP | | Last login |

### 5.2 Schema: `public`

**Table: `profiles`** (extends auth.users 1:1)

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK, FK → auth.users | User ID |
| `first_name` | VARCHAR(100) | | First name |
| `last_name` | VARCHAR(100) | | Last name |
| `citizen_id` | VARCHAR(13) | | Thai national ID (KYC) |
| `phone_number` | VARCHAR(20) | | Phone |
| `address` | TEXT | | Address |
| `line_id` | VARCHAR(100) | | LINE ID |
| `role` | VARCHAR(20) | DEFAULT 'member' | member / staff / admin |

### 5.3 Schema: `attractions`

**Table: `zones`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | Zone ID |
| `name` | VARCHAR(100) | NOT NULL | e.g. "Adventure Zone" |
| `status` | VARCHAR(20) | DEFAULT 'open' | open / closed |
| `description` | TEXT | | Zone description |

**Table: `rides`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | Ride ID |
| `zone_id` | UUID | FK → zones | Parent zone |
| `name` | VARCHAR(100) | NOT NULL | e.g. "Roller Coaster" |
| `extra_price` | DECIMAL(10,2) | DEFAULT 0 | Additional ride fee |
| `capacity_per_round` | INT | NOT NULL | Max seats per round (e.g. 20) |
| `status` | VARCHAR(20) | DEFAULT 'active' | active / inactive |
| `model_3d_url` | VARCHAR(500) | | CDN URL for 3D model |

**Table: `ride_rounds`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | Round ID |
| `ride_id` | UUID | FK → rides | Parent ride |
| `start_time` | TIMESTAMP | NOT NULL | Round start time |
| `reserved_seats` | INT | DEFAULT 0 | **Mutex field** — updated atomically |
| `status` | VARCHAR(20) | DEFAULT 'scheduled' | scheduled / in_progress / completed |

### 5.4 Schema: `booking`

**Table: `ticket_types`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | Type ID |
| `name` | VARCHAR(50) | NOT NULL | "General (Adult)", "Child", "Senior" |
| `price` | DECIMAL(10,2) | NOT NULL | Base price (800 / 400 / 0) |
| `min_age` | INT | | Minimum age for this type |

**Table: `bookings`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | Booking ID |
| `user_id` | UUID | FK → public.profiles | Who booked |
| `booking_no` | VARCHAR(20) | UNIQUE | Display number: "BK-YYYYMMDD-NNN" |
| `total_amount` | DECIMAL(10,2) | NOT NULL | Total after calculation |
| `status` | VARCHAR(20) | NOT NULL | pending_payment / paid / used / cancelled / expired |
| `payment_method` | VARCHAR(20) | | promptpay |
| `payment_proof_url` | VARCHAR(500) | | Receipt image URL |
| `qr_code_token` | VARCHAR(2000) | | JWT token for gate entry |
| `visit_date` | DATE | NOT NULL | Date the ticket is valid for |
| `created_at` | TIMESTAMP | DEFAULT NOW() | |
| `updated_at` | TIMESTAMP | DEFAULT NOW() | |

**Table: `booking_items`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | Item ID |
| `booking_id` | UUID | FK → bookings | Parent booking |
| `ticket_type_id` | UUID | FK → ticket_types | Which ticket type |
| `quantity` | INT | NOT NULL | Number of tickets |
| `unit_price` | DECIMAL(10,2) | NOT NULL | Price snapshot at booking time |

**Table: `ride_reservations`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | Reservation ID |
| `booking_id` | UUID | FK → bookings | Parent booking |
| `ride_round_id` | UUID | FK → inventory.ride_rounds | Which round |
| `seats` | INT | NOT NULL | Number of seats reserved |
| `status` | VARCHAR(20) | DEFAULT 'confirmed' | confirmed / cancelled |

**Table: `payments`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | Payment ID |
| `booking_id` | UUID | FK → bookings | Related booking |
| `transaction_id` | VARCHAR(100) | UNIQUE | Gateway transaction reference |
| `amount` | DECIMAL(10,2) | NOT NULL | Amount paid |
| `status` | VARCHAR(20) | NOT NULL | success / failed |
| `created_at` | TIMESTAMP | DEFAULT NOW() | |

**Table: `ticket_scans`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | Scan ID |
| `booking_id` | UUID | FK → bookings | Scanned booking |
| `staff_id` | UUID | FK → public.profiles | Staff who scanned |
| `result` | VARCHAR(20) | NOT NULL | valid / already_used / expired / invalid |
| `scanned_at` | TIMESTAMP | DEFAULT NOW() | |

**Table: `otp_records`**

| Column | Type | Constraint | Description |
|--------|------|-----------|-------------|
| `id` | UUID | PK | OTP ID |
| `user_id` | UUID | FK → auth.users | Target user |
| `email` | VARCHAR(255) | NOT NULL | Email sent to |
| `otp_hash` | VARCHAR(255) | NOT NULL | Bcrypt hash of OTP |
| `otp_ref` | VARCHAR(20) | UNIQUE | Reference code shown to user |
| `attempts` | INT | DEFAULT 0 | Failed verification count |
| `expires_at` | TIMESTAMP | NOT NULL | created_at + 5 min |
| `created_at` | TIMESTAMP | DEFAULT NOW() | |

### 5.5 Entity Relationships

```
auth.users 1──1 public.profiles
public.profiles 1──* booking.bookings
booking.bookings 1──* booking.booking_items
booking.bookings 1──* booking.ride_reservations
booking.bookings 1──* booking.payments
booking.bookings 1──* booking.ticket_scans
booking.booking_items *──1 booking.ticket_types
booking.ride_reservations *──1 attractions.ride_rounds
attractions.ride_rounds *──1 attractions.rides
attractions.rides *──1 attractions.zones
```

---

## 6. Business Rules Reference

| Rule ID | Domain | Rule | Implementation |
|---------|--------|------|---------------|
| BR-AUTH-1 | Auth | OTP expires after 5 minutes | `otp_records.expires_at` = now + 5min |
| BR-AUTH-2 | Auth | 5 failed OTP attempts → lock 15 min | Check `attempts >= 5`, reject until cooldown |
| BR-AUTH-3 | Auth | JWT session expires after 30 min | `exp` claim in JWT = now + 30min |
| BR-BOOK-1 | Booking | Visit date must be in the future | Validate `visit_date > today()` |
| BR-BOOK-2 | Booking | Roller coaster: max 20 seats/round | `reserved_seats + request <= capacity` via SELECT FOR UPDATE |
| BR-BOOK-3 | Booking | Pricing: Adult(12+)=800, Child(3-11)=400, Infant(<3)=0 | Go PricingService.Calculate |
| BR-PAY-1 | Payment | Must pay within 15 minutes | Cron/scheduler cancels expired bookings |
| BR-QR-1 | QR Ticket | QR valid only on booked date | `valid_date == today()` check in Rust |
| BR-QR-2 | QR Ticket | QR is single-use | Set `status = 'used'` after first successful scan |

---

## 7. API Flow Sequences

### 7.1 Sign-in Flow
```
User → Next.js: enterCredentials(email, password)
  Next.js → Node.js: POST /api/auth/login
    Node.js → Supabase: findByEmail(email)
    Node.js → Node.js: comparePassword(plain, hash)
    Node.js → Rust (gRPC): generateOTP(email, userId)
      Rust → Rust: generateRandomOTP() + bcryptHash()
      Rust → Supabase: insertOtpRecord()
      Rust → Rust: sendOtpEmail()
    Rust → Node.js: otpRef, expiresIn=300
  Node.js → Next.js: 200 OK, OTP required
User → Next.js: enterOtp(otpCode)
  Next.js → Node.js: POST /api/auth/verify-otp
    Node.js → Rust (gRPC): verifyOTP(email, otpCode, otpRef)
      Rust → Supabase: findByOtpRef()
      Rust → Rust: validateOtp(code, record)
    Rust → Node.js: verified=true
    Node.js → Node.js: generateJWT(userId, role, exp=30min)
  Node.js → Next.js: token, userInfo
```

### 7.2 Booking Flow
```
User → Next.js: selectBooking(date, zone, tickets, quantities)
  Next.js → Node.js: POST /api/booking/create
    Node.js → Node.js: validateInput()
    Node.js → Go (gRPC): checkAvailability(rideRoundId, seats)
      Go → Supabase: findRideRound()
      Go → Go: checkCapacity(reserved + req ≤ capacity)
    Go → Node.js: available=true, remaining=5
    Node.js → Go (gRPC): calculatePrice(items[])
      Go → Go: applyPricing(adult=800, child=400, infant=0)
    Go → Node.js: total=2000, breakdown[]
  Node.js → Next.js: bookingSummary
User → Next.js: confirmBooking()
  Next.js → Node.js: POST /api/booking/confirm
    Node.js → Rust (gRPC): reserveSeat(bookingId, rideRoundId, seats)
      [CRITICAL SECTION — SELECT FOR UPDATE]
      Rust → Supabase: BEGIN; SELECT ... FOR UPDATE
      Rust → Rust: doubleCheckCapacity()
      Rust → Supabase: UPDATE ride_rounds; INSERT bookings; COMMIT
    Rust → Node.js: bookingId, status=pending_payment
    Node.js → Node.js: generatePromptPayQR(amount=2000)
  Node.js → Next.js: bookingId, qrPromptPay, expiresIn=15min
```

### 7.3 Payment & QR Ticket Flow
```
User → PaymentGateway: scanAndPay(qrPromptPay)
  PaymentGateway → Node.js: POST /api/payment/webhook(bookingId, amount, txnId, sig)
    Node.js → Node.js: validateWebhookSignature()
    Node.js → Go (gRPC): confirmPayment(bookingId, txnId, amount)
      Go → Supabase: findBookingById() — verify amount matches
      Go → Supabase: updateStatus('paid'); insertPayment()
    Go → Node.js: confirmed=true
    Node.js → Rust (gRPC): generateTicket(bookingId)
      Rust → Rust: createJwtQrToken(bookingId, validDate, zone)
      Rust → Rust: generateQrImage(token)
      Rust → Supabase: updateQrCodeToken()
    Rust → Node.js: qrToken, qrImageBase64
    Node.js → Node.js: sendReceiptEmail(booking, qrTicket)
  Node.js → Next.js → User: displayTicket(qrCode)
```

### 7.4 QR Scan Flow (Staff)
```
ParkStaff → Next.js: scanQrCode(qrToken)
  Next.js → Node.js: POST /api/ticket/verify [Bearer staffJwt]
    Node.js → Node.js: authenticate(); authorizeRole('staff')
    Node.js → Rust (gRPC): verifyTicket(qrToken, staffId)
      Rust → Rust: jwt::decode(qrToken) — verify signature
      Rust → Supabase: findByQrToken()
      Rust → Rust: check(valid_date==today, status!='used', !expired)
      Rust → Supabase: INSERT ticket_scans; UPDATE bookings SET status='used'
    Rust → Node.js: valid=true, bookingNo, guestName, zoneAccess
  Node.js → Next.js → Staff: ✅ PASS — Somchai Jaidee, Adventure Zone
```

---

## 8. Environment Variables

```env
# Supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
DATABASE_URL=postgresql://postgres:password@db.xxx.supabase.co:5432/postgres

# JWT
JWT_SECRET=your-secret-key-here
JWT_EXPIRES_IN=30m

# gRPC Service Addresses
GO_BOOKING_SERVICE_URL=localhost:50051
RUST_PARKGUARD_SERVICE_URL=localhost:50052

# Email (for OTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@payappark.com
SMTP_PASS=app-password

# Cloudflare
CLOUDFLARE_API_TOKEN=xxx
CDN_BASE_URL=https://cdn.payappark.com

# Payment Gateway
PAYMENT_WEBHOOK_SECRET=your-webhook-secret
PAYMENT_TIMEOUT_MINUTES=15
```

---

## 9. Proto File Definitions

### auth.proto
```protobuf
syntax = "proto3";
package auth;

service AuthService {
  rpc GenerateOTP(GenerateOTPRequest) returns (GenerateOTPResponse);
  rpc VerifyOTP(VerifyOTPRequest) returns (VerifyOTPResponse);
}

message GenerateOTPRequest {
  string email = 1;
  string user_id = 2;
}
message GenerateOTPResponse {
  string otp_ref = 1;
  int32 expires_in = 2;
}
message VerifyOTPRequest {
  string email = 1;
  string otp_code = 2;
  string otp_ref = 3;
}
message VerifyOTPResponse {
  bool verified = 1;
  string user_id = 2;
}
```

### booking.proto
```protobuf
syntax = "proto3";
package booking;

service BookingService {
  rpc CheckAvailability(CheckAvailabilityRequest) returns (CheckAvailabilityResponse);
}
service PricingService {
  rpc Calculate(CalculateRequest) returns (CalculateResponse);
}
service PaymentService {
  rpc ConfirmPayment(ConfirmPaymentRequest) returns (ConfirmPaymentResponse);
}

message CheckAvailabilityRequest {
  string ride_round_id = 1;
  int32 seats = 2;
}
message CheckAvailabilityResponse {
  bool available = 1;
  int32 remaining = 2;
}
message CalculateRequest {
  repeated PricingItem items = 1;
}
message PricingItem {
  string ticket_type_id = 1;
  int32 quantity = 2;
}
message CalculateResponse {
  double total = 1;
  repeated BreakdownItem breakdown = 2;
}
message BreakdownItem {
  string ticket_type_name = 1;
  int32 quantity = 2;
  double unit_price = 3;
  double subtotal = 4;
}
message ConfirmPaymentRequest {
  string booking_id = 1;
  string transaction_id = 2;
  double amount = 3;
}
message ConfirmPaymentResponse {
  bool confirmed = 1;
}
```

### attractions.proto
```protobuf
syntax = "proto3";
package attractions;

service AttractionsService {
  rpc ReserveSeat(ReserveSeatRequest) returns (ReserveSeatResponse);
  rpc ReleaseSeat(ReleaseSeatRequest) returns (ReleaseSeatResponse);
}

message ReserveSeatRequest {
  string booking_id = 1;
  string ride_round_id = 2;
  int32 seats = 3;
}
message ReserveSeatResponse {
  bool success = 1;
  string reservation_id = 2;
}
message ReleaseSeatRequest {
  string reservation_id = 1;
}
message ReleaseSeatResponse {
  bool released = 1;
}
```

### qr_ticket.proto
```protobuf
syntax = "proto3";
package qr_ticket;

service QrTicketService {
  rpc GenerateTicket(GenerateTicketRequest) returns (GenerateTicketResponse);
  rpc VerifyTicket(VerifyTicketRequest) returns (VerifyTicketResponse);
}

message GenerateTicketRequest {
  string booking_id = 1;
}
message GenerateTicketResponse {
  string qr_token = 1;
  bytes qr_image = 2;
}
message VerifyTicketRequest {
  string qr_token = 1;
  string staff_id = 2;
}
message VerifyTicketResponse {
  bool valid = 1;
  string booking_no = 2;
  string guest_name = 3;
  string zone_access = 4;
  string error_reason = 5;
}
```

---

## 10. Agent Instructions

### When scaffolding a new feature:
1. Identify which service owns the domain (see Section 4)
2. Follow the layered architecture: DTO → Controller → Service → Repository → Domain
3. If cross-service, define the gRPC proto first in `packages/proto/`
4. Add database migration in `supabase/migrations/` if new tables needed
5. Reference business rules from Section 6

### When debugging:
1. Check which service handles the request (Section 4.1 endpoint table)
2. Trace the flow through the sequence (Section 7)
3. Verify database schema matches expectations (Section 5)
4. Check business rules for edge cases (Section 6)

### Critical invariants to NEVER violate:
- Seat reservation MUST use `SELECT FOR UPDATE` in a transaction (Rust service)
- QR tokens MUST be JWT-signed (Rust service) — never trust unsigned QR data
- OTP hashes MUST use bcrypt — never store plaintext OTP
- All UUIDs as primary keys — never auto-increment integers
- Payment webhook MUST validate signature before processing
- Booking status transitions: `pending_payment → paid → used` (irreversible)
