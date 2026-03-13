# PayapPark System Diagrams

> **UML Standard Compliant** - All diagrams follow UML 2.5 standards with proper abstraction, layering, and best practices.

## 📚 Diagram Types

This documentation covers **13 comprehensive diagrams**:
- **4 Sequence Diagrams** (SD-01 to SD-04) - Business flows and interactions
- **1 Entity Relationship Diagram** - Database schema
- **7 Class Diagrams** (CD-01 to CD-07) - Domain-based architectures (cross-service)
- **1 SQL-to-Method Mapping** - Reference guide

---

## 📊 System Overview

ระบบ PayapPark ประกอบด้วย **3 Microservices** ที่สื่อสารผ่าน gRPC:

```
┌─────────────────────────────────────────────────────────────┐
│  API Gateway (Node.js/NestJS)                               │
│  - REST API entry point                                     │
│  - JWT authentication                                       │
│  - Request orchestration                                    │
└──────────────┬─────────────────────────────┬────────────────┘
               │ gRPC                        │ gRPC
               ▼                             ▼
   ┌───────────────────────┐    ┌──────────────────────────┐
   │ Booking Service (Go)  │    │ ParkGuard Service (Rust) │
   │ - Pricing             │    │ - OTP Auth               │
   │ - Booking logic       │    │ - Seat Reservation       │
   │ - Payment confirm     │    │ - QR Ticket Security     │
   └───────────────────────┘    └──────────────────────────┘
```

**Database**: PostgreSQL (Supabase) with 4 schemas:
- `auth` - Authentication (Supabase-managed)
- `public` - User profiles
- `attractions` - Zones, rides, ride rounds
- `booking` - Bookings, payments, tickets, OTP records

---

## 📄 Sequence Diagrams

### SD-01: Sign-in with OTP Flow
**File**: `SD-01-signin-otp.drawio`

**Description**:
ผู้ใช้ลงทะเบียนและเข้าสู่ระบบด้วย Email + Password + OTP Verification

**Flow Summary**:
1. **Register**: User กรอกข้อมูล → API Gateway → ParkGuard Service (Rust)
   - `AuthService.Register(email, password, ...)`
   - `UserRepository.createUser(email, hashedPassword)`
   - `ProfileRepository.createProfile(userId, profileData)`
   - Return JWT token

2. **Login**: User กรอก email + password
   - `AuthService.Login(email, password)`
   - `UserRepository.findByEmail(email)`
   - `CryptoService.verifyPassword(password, hash)`
   - If valid → Return user data

3. **OTP Generation**: Request OTP for sensitive operations
   - `AuthService.GenerateOTP(email, userId)`
   - Generate 6-digit OTP
   - `CryptoService.hashPassword(otp)` (bcrypt)
   - `OtpRepository.createOtpRecord(userId, phone, otpHash, ...)`
   - Send OTP via email
   - Return `otp_ref` to user

4. **OTP Verification**: User enters OTP
   - `AuthService.VerifyOTP(phone, otp, ref)`
   - `OtpRepository.findByRef(otpRef)`
   - Check: is_locked, expired, attempts < 5
   - `CryptoService.verifyPassword(otp, otpHash)`
   - If valid → Return verified
   - If invalid → `OtpRepository.incrementAttempts(otpId)`
   - If attempts >= 5 → `OtpRepository.lockOtp(otpId)`

**Key Features**:
- ✅ Bcrypt password hashing
- ✅ OTP expires after 5 minutes (BR-AUTH-1)
- ✅ Lock after 5 failed attempts (BR-AUTH-2)
- ✅ JWT session expires in 30 minutes (BR-AUTH-3)

**Participants**:
- User
- Frontend (Next.js)
- API Gateway (Node.js)
- ParkGuard Service (Rust)
- UserRepository / OtpRepository (Rust)
- PostgreSQL (auth, public, booking schemas)

---

### SD-02: Booking + Ride Reservation Flow
**File**: `SD-02-booking-reservation.drawio`

**Description**:
ผู้ใช้จองตั๋วเข้าสวนพร้อมจองเครื่องเล่น Roller Coaster (ที่นั่งจำกัด 20 ที่/รอบ)

**Flow Summary**:
1. **Browse Rounds**: User เลือกวันที่
   - `AttractionsService.GetRideRounds(rideId, date)`
   - `RideRoundRepository.getRoundsByDateAndRide(rideId, date)`
   - Return list of rounds with availability

2. **Check Availability**: User เลือกรอบและจำนวนที่นั่ง
   - `BookingService.CheckAvailability(roundId, seats)` (Go gRPC)
   - `RideRoundRepository.checkAvailability(roundId)`
   - Calculate: `capacity - reserved_seats >= requested`
   - Return: `{available: true, remaining: 8}`

3. **Calculate Price**: User เลือก Adult x2, Child x1
   - `PricingService.Calculate(items[])` (Go gRPC)
   - `TicketTypeRepository.getTicketPrices(ticketTypeIds)`
   - Calculate: (800×2) + (400×1) = 2000฿
   - `RideRepository.getRideDetails(rideId)` → extra_price = 300฿
   - Ride extra: 300 × 3 = 900฿
   - **Total: 2,900฿**

4. **Create Booking** (CRITICAL SECTION - Race Condition Prevention):
   - `BookingService.CreateBooking(userId, items[], rideReservations[])`
   - **BEGIN TRANSACTION** (Go)
   - Generate `booking_no` = "BK-20260215-001"
   - `BookingRepository.createBooking(bookingData)`
   - `BookingItemRepository.createBookingItems(bookingId, items)`

5. **Reserve Seats** (ATOMIC OPERATION):
   - `AttractionsService.ReserveSeat(bookingId, roundId, seats)` (Rust gRPC)
   - **BEGIN TRANSACTION** (Rust)
   - **`RideRoundRepository.lockRoundForUpdate(roundId)`** ← SELECT FOR UPDATE
   - `RideRepository.getRideDetails(rideId)` → Get capacity
   - Check: `reserved_seats + requested <= capacity`
   - If OK:
     - `RideRoundRepository.updateReservedSeats(roundId, newSeats, isFull)`
     - `RideReservationRepository.createReservation(reservationData)`
     - **COMMIT**
     - Return success
   - If FULL:
     - **ROLLBACK**
     - Return error: SEATS_FULL

6. **Outcome**:
   - Success → Return booking with status='pending_payment'
   - Failure → Return error message

**Key Features**:
- ✅ **SELECT FOR UPDATE** prevents race conditions (BR-BOOK-2)
- ✅ Atomic seat reservation across 2 services (Go + Rust)
- ✅ Transaction rollback if capacity exceeded
- ✅ Pricing rules: Adult=800, Child=400, Infant=0 (BR-BOOK-3)

**Concurrency Example**:
```
User A และ User B จองพร้อมกัน (เหลือ 2 ที่)
→ SELECT FOR UPDATE ทำให้คนหนึ่งรอ
→ คนที่ได้ lock ก่อนจองสำเร็จ
→ คนที่มาทีหลังได้ SEATS_FULL error
```

**Participants**:
- User
- Frontend
- API Gateway
- Booking Service (Go) - PricingService, BookingService
- ParkGuard Service (Rust) - AttractionsService
- Repositories: BookingRepository, RideRoundRepository, RideRepository
- PostgreSQL (booking, attractions schemas)

---

### SD-03: Payment + QR Ticket Generation Flow
**File**: `SD-03-payment-qr.drawio`

**Description**:
ผู้ใช้ชำระเงินผ่าน PromptPay QR และได้รับ QR Ticket สำหรับเข้าสวน

**Flow Summary**:
1. **Generate PromptPay QR**: User กด "ชำระเงิน"
   - `PaymentController.generatePromptPayQR(bookingId)`
   - `BookingRepository.getBookingById(bookingId)`
   - Validate: status == 'pending_payment'
   - `PaymentRepository.createPayment(bookingId, amount, method='promptpay')`
   - Generate QR: `promptpay://{id}?amount={amount}&ref={booking_no}`
   - Return: `{qrData, amount, expiresIn: 900}` (15 min)

2. **User Pays**: User สแกน QR และจ่ายผ่าน Banking App
   - External Payment Gateway processes payment

3. **Payment Webhook**: Gateway ส่ง webhook มา API Gateway
   - `POST /api/payment/webhook`
   - Body: `{transactionId, amount, bookingNo, signature}`
   - **Verify webhook signature** (HMAC-SHA256)
   - If invalid → Return 401 Unauthorized
   - `BookingRepository.getBookingByNo(bookingNo)`
   - **Verify amount matches**: booking.total_amount == webhook.amount
   - **Check timeout**: `NOW() - created_at < 15 min` (BR-PAY-1)
   - If expired → Update status='expired', Return 400

4. **Confirm Payment**:
   - `PaymentService.ConfirmPayment(bookingId, transactionId, amount)` (Go gRPC)
   - `PaymentRepository.confirmPayment(paymentId, transactionId)`
   - `BookingRepository.updateStatus(bookingId, 'paid')`
   - Return: `{payment_id, booking_status: 'paid'}`

5. **Generate QR Ticket**:
   - `QrTicketService.GenerateTicket(bookingId)` (Rust gRPC)
   - `BookingRepository.getBookingWithUserDetails(bookingId)`
   - **Create JWT payload**:
     ```json
     {
       "sub": "booking_id",
       "booking_no": "BK-20260215-001",
       "valid_date": "2026-02-15",
       "guest_name": "สมชาย ใจดี",
       "zone_access": "All Zones",
       "exp": 1 year
     }
     ```
   - `QrService.createJwtToken(payload, secret)`
   - `QrService.generateQrImage(token)` → PNG base64
   - `BookingRepository.updateQrToken(bookingId, token)`
   - Return: `{qr_token, qr_image_base64}`

6. **Send Email**:
   - `EmailService.sendReceiptEmail(booking, qrTicket)`
   - User receives email with QR ticket

7. **Frontend Polling**:
   - Frontend polls `GET /api/bookings/{bookingId}`
   - Receives updated booking with status='paid' and QR token

**Key Features**:
- ✅ Payment webhook signature verification (security)
- ✅ Amount validation prevents fraud
- ✅ 15-minute payment timeout (BR-PAY-1)
- ✅ JWT-signed QR ticket (cannot be forged)
- ✅ QR valid for 1 year

**Participants**:
- User
- Frontend
- API Gateway
- Payment Gateway (External)
- Booking Service (Go) - PaymentService
- ParkGuard Service (Rust) - QrTicketService
- Repositories: BookingRepository, PaymentRepository
- PostgreSQL (booking schema)

---

### SD-04: QR Code Scanning Flow (Gate Entry)
**File**: `SD-04-qr-scanning.drawio`

**Description**:
เจ้าหน้าที่ประตูสแกน QR Code เพื่อตรวจสอบและอนุญาตให้เข้าสวน

**Flow Summary**:
1. **Staff Login**:
   - Staff logs in with staff account
   - `AuthService.Login(email, password)` (Rust gRPC)
   - `UserRepository.findByEmail(email)`
   - `ProfileRepository.getUserRole(userId)` → Verify role='staff'
   - Return JWT token with role='staff'

2. **QR Scan**:
   - Staff scans QR code with mobile app
   - App decodes QR → Extract JWT token
   - `POST /api/tickets/verify`
   - Headers: `Authorization: Bearer {staff_token}`

3. **Staff Authentication**:
   - API Gateway verifies staff JWT
   - Extract user_id and role
   - If role != 'staff' → Return 403 Forbidden

4. **Verify QR Ticket**:
   - `QrTicketService.VerifyTicket(qrToken, staffId, scanLocation)` (Rust gRPC)

   **Step 1: Decode JWT**
   - `JwtService.decode(token, secret)`
   - If invalid/expired → Return error: INVALID_TOKEN
   - Extract: booking_id, booking_no, valid_date, guest_name

   **Step 2: Check Booking**
   - `BookingRepository.getBookingById(bookingId)`
   - If not found → Return error: BOOKING_NOT_FOUND

   **Step 3: Check Payment Status**
   - If status != 'paid' AND status != 'used' → Return error: NOT_PAID

   **Step 4: Check Visit Date** (BR-QR-1)
   - Compare: `valid_date == TODAY`
   - If mismatch → Return error: WRONG_DATE

   **Step 5: Check Already Used** (BR-QR-2)
   - `TicketScanRepository.countValidScansToday(bookingId)`
   - If count > 0 → Return error: ALREADY_USED

5. **All Checks Passed** ✅:
   - **BEGIN TRANSACTION**
   - `TicketScanRepository.createTicketScan(scanData, isValid=true)`
   - If status == 'paid':
     - `BookingRepository.updateStatus(bookingId, 'used')`
   - `RideReservationRepository.getReservationsByBooking(bookingId)`
   - **COMMIT**
   - Return:
     ```json
     {
       "valid": true,
       "booking_no": "BK-20260215-001",
       "guest_name": "สมชาย ใจดี",
       "visit_date": "2026-02-15",
       "zone_access": "All Zones",
       "rides": ["Roller Coaster 14:00"]
     }
     ```

6. **Display Result**:
   - Staff app shows green checkmark ✅
   - Display guest name, booking number, ride reservations
   - Staff opens gate

**Key Features**:
- ✅ JWT signature verification prevents counterfeit tickets
- ✅ Date validation (BR-QR-1)
- ✅ Duplicate scan prevention (BR-QR-2)
- ✅ All scans logged for audit trail
- ✅ Staff-only access (role guard)

**Security Notes**:
1. JWT prevents counterfeit tickets
2. Date check prevents wrong-day entry
3. Duplicate scan check prevents ticket sharing
4. All scans logged with staff_id for accountability

**Participants**:
- Staff
- Staff Mobile App
- API Gateway
- ParkGuard Service (Rust) - QrTicketService, AuthService
- Repositories: BookingRepository, TicketScanRepository, RideReservationRepository
- PostgreSQL (booking schema)

---

## 🗄️ Entity Relationship Diagram

### ER-Diagram: Database Schema
**File**: `ER-diagram.drawio`

**Description**:
แสดงโครงสร้างฐานข้อมูล PostgreSQL ของระบบ PayapPark โดยเน้นตารางหลักและความสัมพันธ์

**Main Entities**:

1. **USERS** (auth schema - Supabase managed)
   - `id`: UUID (PK)
   - `email`: VARCHAR(255) (Unique)
   - `encrypted_password`: VARCHAR(255)
   - `created_at`: TIMESTAMP
   - **Note**: จัดการโดย Supabase Auth

2. **PROFILES** (public schema)
   - `id`: UUID (PK, FK → users.id)
   - `first_name`, `last_name`: VARCHAR(100)
   - `phone_number`: VARCHAR(20)
   - `role`: VARCHAR(20) - 'user', 'staff', 'admin'
   - `created_at`: TIMESTAMP
   - **Relationship**: 1:1 with USERS

3. **BOOKINGS** (booking schema)
   - `id`: UUID (PK)
   - `user_id`: UUID (FK → users.id)
   - `booking_no`: VARCHAR(20) (Unique) - รูปแบบ "BK-YYYYMMDD-XXX"
   - `total_amount`: DECIMAL(10,2)
   - `status`: VARCHAR(20) - 'pending_payment', 'paid', 'used', 'cancelled', 'expired'
   - `qr_code_token`: VARCHAR(2000) - JWT token สำหรับเข้าสวน
   - `visit_date`: DATE
   - `created_at`: TIMESTAMP
   - **Relationship**: 1:N with PROFILES (หนึ่ง user มีได้หลาย bookings)

4. **ZONES** (attractions schema)
   - `id`: UUID (PK)
   - `name`: VARCHAR(100) - เช่น "Adventure Land", "Fantasy Zone"
   - `status`: VARCHAR(20) - 'open', 'closed', 'maintenance'
   - `created_at`: TIMESTAMP

5. **RIDES** (attractions schema)
   - `id`: UUID (PK)
   - `zone_id`: UUID (FK → zones.id)
   - `name`: VARCHAR(100) - เช่น "Roller Coaster", "Giant Swing"
   - `extra_price`: DECIMAL(10,2) - ค่าเข้าเครื่องเล่นเพิ่มเติม (เช่น 300฿)
   - `capacity_per_round`: INT - จำนวนที่นั่งต่อรอบ
   - `status`: VARCHAR(20) - 'active', 'inactive', 'maintenance'
   - **Relationship**: N:1 with ZONES (หนึ่ง zone มีหลาย rides)

6. **RIDE_ROUNDS** (attractions schema) ⚠️ **Critical Table**
   - `id`: UUID (PK)
   - `ride_id`: UUID (FK → rides.id)
   - `start_time`: TIMESTAMP - เวลาเริ่มรอบ (เช่น "14:00:00")
   - **`reserved_seats`: INT** 🔒 - จำนวนที่นั่งที่จองแล้ว (ใช้ SELECT FOR UPDATE)
   - `status`: VARCHAR(20) - 'available', 'full', 'cancelled'
   - **Relationship**: N:1 with RIDES (หนึ่ง ride มีหลาย rounds)
   - **Business Rule**: `reserved_seats <= capacity_per_round`

**Relationships Overview**:
```
USERS (1) ←→ (1) PROFILES
   ↓
   │ (1:N)
   ↓
BOOKINGS

ZONES (1) ←→ (N) RIDES (1) ←→ (N) RIDE_ROUNDS
```

**Key Design Decisions**:
- ✅ All primary keys use **UUID** (not auto-increment integers)
- ✅ **reserved_seats** uses **SELECT FOR UPDATE** to prevent overbooking
- ✅ **State machine** for booking status: `pending_payment → paid → used`
- ✅ **booking_no** is human-readable format for customer service
- ✅ Separation of concerns: auth schema (Supabase), attractions schema, booking schema

**Critical Invariants**:
1. `reserved_seats + new_seats <= capacity_per_round` (enforced by transaction + lock)
2. `visit_date > today()` (no past-date bookings)
3. Booking status transitions are irreversible
4. QR token must be JWT-signed (cannot be forged)

---

## 🏗️ Class Diagrams (Domain-Based Architecture)

The class diagrams are organized by **business domain** (not by service), showing how multiple microservices collaborate to deliver each domain's functionality. This approach better represents the actual system architecture where domains span across services.

---

### CD-01: Authentication & OTP Domain
**File**: `CD-01-auth-domain.drawio`

**Description**:
แสดงโครงสร้างของ Authentication & OTP Domain ซึ่งครอบคลุมการลงทะเบียน ล็อกอิน และ OTP verification โดยใช้ทั้ง API Gateway (Node.js) และ ParkGuard Service (Rust)

**Services Involved**:
- API Gateway (Node.js/NestJS) - Entry point และ orchestration
- ParkGuard Service (Rust/Tonic) - OTP generation, JWT signing, authentication logic

**Key Components**:
1. **API Gateway Layer**:
   - `AuthController` - Handles HTTP requests
   - `AuthService` - Business logic coordination
   - `UserRepository`, `OtpRepository` - Data access (Supabase)
   - `ParkGuardGrpcClient` - gRPC client to ParkGuard Service

2. **ParkGuard Service Layer** (Rust):
   - `AuthServiceImpl` - gRPC service implementation
   - `OtpService` - OTP generation, hashing (bcrypt)
   - `JwtService` - JWT token signing/verification
   - `SmsClient` - External SMS provider integration

3. **Domain Models**:
   - `User` - User entity (email, phone, role)
   - `OtpRecord` - OTP record (hash, attempts, expires_at)

**Key Features**:
- ✅ Bcrypt OTP hashing
- ✅ 5-minute OTP expiration
- ✅ Lock after 5 failed attempts
- ✅ JWT-based session management
- ✅ Cross-service gRPC communication

---

### CD-02: Member Management Domain
**File**: `CD-02-member-domain.drawio`

**Description**:
แสดงโครงสร้างของ Member Management Domain ที่จัดการ User Profiles และ Role Assignment

**Services Involved**:
- API Gateway (Node.js/NestJS) only

**Key Components**:
1. **User Management**:
   - `UserController` → `UserService` → `UserRepository`
   - Methods: `getUserProfile()`, `updateProfile()`

2. **Role Management**:
   - `RoleController` → `RoleService` → `RoleRepository`
   - Methods: `assignRole()`, `getUserRoles()`
   - `UserRoleRepository` - Junction table management

3. **Domain Models**:
   - `User` - User profile (first_name, last_name, phone, role)
   - `Role` - Role entity (role_name, description)
   - `UserRole` - Many-to-many relationship

**Key Features**:
- ✅ Profile management
- ✅ Role-based access control (RBAC)
- ✅ User-role assignment

---

### CD-03: Booking & Payment Domain
**File**: `CD-03-booking-payment-domain.drawio`

**Description**:
แสดงโครงสร้างของ Booking & Payment Domain ที่จัดการการจอง การคำนวณราคา การจองที่นั่ง และการชำระเงิน โดยครอบคลุม API Gateway และ Booking Service (Go)

**Services Involved**:
- API Gateway (Node.js/NestJS) - Entry point และ payment orchestration
- Booking Service (Go) - Seat reservation logic (SELECT FOR UPDATE)

**Key Components**:
1. **API Gateway Layer**:
   - `BookingController`, `PaymentController` - HTTP endpoints
   - `BookingService`, `PaymentService`, `PricingService` - Business logic
   - `BookingRepository`, `PaymentRepository` - Data access
   - `PromptPayService` - External payment integration
   - `BookingGrpcClient` - gRPC to Booking Service

2. **Booking Service Layer** (Go):
   - `BookingServiceImpl` - gRPC service
   - `ReservationService` - Seat reservation business logic
   - `ReservationRepository` - **SELECT FOR UPDATE** for atomic operations
   - Methods: `ReserveSeats()`, `LockRoundForUpdate()`, `UpdateReservedSeats()`

3. **Domain Models**:
   - `Booking` - Booking entity (booking_no, status, total_amount)
   - `Payment` - Payment record (transaction_id, amount)
   - `Reservation` - Seat reservation (round_id, seats)
   - `Round` - Ride round (reserved_seats, max_capacity)

**Key Features**:
- ✅ **SELECT FOR UPDATE** prevents race conditions
- ✅ Atomic seat reservation (max 20 seats/round)
- ✅ Pricing calculation (Adult=800฿, Child=400฿)
- ✅ PromptPay QR generation
- ✅ Payment webhook verification
- ✅ Cross-service transaction coordination

**Critical Pattern**:
```
User Request → API Gateway → Booking Service (gRPC)
                ↓                    ↓
           BookingRepo          ReservationRepo
                ↓                    ↓
           Create Booking       SELECT FOR UPDATE
                                Reserve Seats
```

---

### CD-04: QR Ticketing Domain
**File**: `CD-04-qr-ticketing-domain.drawio`

**Description**:
แสดงโครงสร้างของ QR Ticketing Domain ที่จัดการการสร้าง QR Code (JWT-signed) และการตรวจสอบที่ประตูเข้า โดยใช้ทั้ง API Gateway และ ParkGuard Service (Rust)

**Services Involved**:
- API Gateway (Node.js/NestJS) - Ticket generation entry point
- ParkGuard Service (Rust/Tonic) - QR verification และ cryptographic validation

**Key Components**:
1. **API Gateway Layer**:
   - `TicketController`, `ScanController` - HTTP endpoints
   - `TicketService`, `ScanService`, `QrService` - Business logic
   - `BookingRepository`, `TicketScanRepository` - Data access
   - `ParkGuardGrpcClient` - gRPC to ParkGuard Service

2. **ParkGuard Service Layer** (Rust):
   - `QrServiceImpl` - gRPC service for QR verification
   - `QrValidator` - JWT token validation และ expiration check
   - `JwtService` - JWT signing/decoding (HS256)

3. **Domain Models**:
   - `TicketScan` - Scan record (scan_id, booking_id, staff_id, timestamp)
   - `Booking` - Booking with QR token
   - `QrToken` (Value Object) - JWT payload (booking_id, issued_at)

**Key Features**:
- ✅ JWT-signed QR tickets (prevent counterfeiting)
- ✅ Date validation (valid_date == today)
- ✅ Duplicate scan prevention
- ✅ Staff authentication required
- ✅ Audit trail (all scans logged)
- ✅ Cryptographic verification in Rust

**Security Flow**:
```
QR Scan → Staff App → API Gateway → ParkGuard Service (Rust)
                                           ↓
                                    JWT Verification
                                    Date Validation
                                    Duplicate Check
                                           ↓
                                    Update Status → 'used'
```

---

### CD-05: Attraction & Inventory Domain
**File**: `CD-05-attraction-inventory-domain.drawio`

**Description**:
แสดงโครงสร้างของ Attraction & Inventory Domain ที่จัดการโซน เครื่องเล่น รอบเครื่องเล่น และ Seat Availability โดยใช้ทั้ง API Gateway และ ParkGuard Service (Rust)

**Services Involved**:
- API Gateway (Node.js/NestJS) - Zone/Attraction catalog
- ParkGuard Service (Rust/Tonic) - Real-time inventory และ seat management

**Key Components**:
1. **API Gateway Layer**:
   - `AttractionController`, `RoundController` - HTTP endpoints
   - `AttractionService`, `RoundService` - Business logic
   - `ZoneRepository`, `AttractionRepository`, `RoundRepository` - Data access
   - `ParkGuardGrpcClient` - gRPC to ParkGuard Service

2. **ParkGuard Service Layer** (Rust):
   - `InventoryServiceImpl` - gRPC service for inventory management
   - `SeatManager` - Atomic seat reservation logic
   - `RoundRepository` - Database access with **SELECT FOR UPDATE**
   - Methods: `check_available_seats()`, `reserve_seats_atomic()`

3. **Domain Models**:
   - `Zone` - Park zone (zone_id, zone_name)
   - `Attraction` - Ride/attraction (attraction_id, zone_id, extra_price)
   - `Round` - Ride round (round_id, reserved_seats, max_capacity)

**Key Features**:
- ✅ Zone และ attraction catalog
- ✅ Real-time seat availability
- ✅ **SELECT FOR UPDATE** for seat reservation
- ✅ Capacity validation (max 20 seats/round)
- ✅ Cross-service inventory check

**Concurrency Pattern**:
```
Multiple Users → Round Service → ParkGuard (Rust)
                                      ↓
                               SeatManager
                                      ↓
                          SELECT FOR UPDATE (lock)
                          Check: reserved + new <= capacity
                          Update: reserved_seats++
                          COMMIT
```

---

### CD-06: Admin Dashboard Domain
**File**: `CD-06-dashboard-domain.drawio`

**Description**:
แสดงโครงสร้างของ Admin Dashboard Domain ที่จัดการ Analytics, Reporting และ User Management สำหรับผู้ดูแลระบบ

**Services Involved**:
- API Gateway (Node.js/NestJS) only

**Key Components**:
1. **Dashboard & Analytics**:
   - `DashboardController` → `DashboardService` → `AnalyticsRepository`
   - Methods: `getSummary()`, `getRevenue()`, `getTopAttractions()`
   - Aggregates data from bookings, payments, users

2. **Reporting & Export**:
   - `ReportController` → `ReportService` → `ExportService`
   - Methods: `generateBookingReport()`, `exportCsv()`, `toPdf()`
   - Data export in CSV/PDF formats

3. **User Management**:
   - `AdminUserController` → `AdminService` → `UserRepository`
   - Methods: `listUsers()`, `updateUserRole()`
   - Admin-only access control

**Key Features**:
- ✅ Revenue tracking และ analytics
- ✅ Booking reports
- ✅ User management
- ✅ Data export (CSV/PDF)
- ✅ Admin role guard

---

### CD-07: Cross-Domain Overview
**File**: `CD-07-overview-cross-domain.drawio`

**Description**:
แสดง **High-level overview** ของทั้งระบบ แสดงความสัมพันธ์ระหว่าง 6 domains หลักและ 3 microservices พร้อม communication patterns

**System Architecture**:
```
┌─────────────────────────────────────────────────────────────┐
│  Domains (Business Capabilities)                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Auth   │  │  Member  │  │ Booking  │  │    QR    │   │
│  │   OTP    │  │   Mgmt   │  │ Payment  │  │ Ticketing│   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────┐  ┌──────────┐                                │
│  │Attraction│  │Dashboard │                                │
│  │Inventory │  │ Analytics│                                │
│  └──────────┘  └──────────┘                                │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  Microservices (Implementation)                             │
│  ┌──────────┐      ┌──────────┐      ┌──────────┐          │
│  │   API    │─gRPC→│ Booking  │      │ ParkGuard│          │
│  │ Gateway  │◄─────│ Service  │      │ Service  │          │
│  │ (Node.js)│◄────────────────────gRPC─(Rust)   │          │
│  └────┬─────┘      └────┬─────┘      └────┬─────┘          │
│       │                 │                  │                │
│       ↓                 ↓                  ↓                │
│  ┌───────────────────────────────────────────────┐          │
│  │    PostgreSQL (Supabase) - 4 Schemas         │          │
│  │    auth | public | booking | attractions     │          │
│  └───────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

**Domain Relationships**:
- Auth Domain → Member Domain (authenticates users)
- Member Domain → Booking Domain (creates bookings)
- Booking Domain → QR Ticketing Domain (generates QR tickets)
- Attraction Domain ↔ Booking Domain (provides rounds/seats)
- Dashboard Domain → All Domains (analytics และ reporting)

**Service Communication**:
- **REST** (External): Frontend → API Gateway
- **gRPC** (Internal): API Gateway ↔ Booking Service, API Gateway ↔ ParkGuard Service
- **PostgreSQL**: All services → Database (4 schemas)

**Key Insights**:
- ✅ Domain-Driven Design (DDD) - Business capabilities first
- ✅ Microservices Architecture - 3 services with clear boundaries
- ✅ Polyglot Persistence - Shared PostgreSQL with schema separation
- ✅ Service Mesh - gRPC for inter-service communication
- ✅ Cross-cutting Concerns - Auth, logging, monitoring

---

## 🎯 UML Best Practices Applied

### 1. **Abstraction** 🎯
Messages show **what** the system does, not **how** it's implemented:
- ✅ `UserRepository.findByEmail(email)`
- ❌ `SELECT * FROM auth.users WHERE email = ?`

### 2. **Readability** 📖
Method names are concise and clear:
- ✅ `createBooking(bookingData)`
- ❌ `INSERT INTO booking.bookings (id, user_id, booking_no, total_amount, status, visit_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`

### 3. **Proper Layering** 🏗️
Clear separation of concerns:
```
Controller → Service → Repository → Database
```
- Controller receives requests
- Service contains business logic
- Repository handles data access
- Database executes queries

### 4. **Technology Independence** 🔄
Can switch databases without changing diagrams:
- PostgreSQL → MongoDB: Only repository implementation changes
- Diagrams remain valid

### 5. **Testability** ✅
Method calls can be mocked in tests:
```typescript
// Easy to mock
mock(UserRepository.findByEmail).returns(mockUser);

// Hard to mock
mock("SELECT * FROM ...") // ❌
```

---

## 📁 Files

| File | Type | Description | Status |
|------|------|-------------|--------|
| **Sequence Diagrams** | | | |
| `SD-01-signin-otp.drawio` | UML Sequence | Sign-in with OTP Flow | ✅ Updated |
| `SD-02-booking-reservation.drawio` | UML Sequence | Booking + Ride Reservation | ✅ Updated |
| `SD-03-payment-qr.drawio` | UML Sequence | Payment + QR Ticket Generation | ✅ Updated |
| `SD-04-qr-scanning.drawio` | UML Sequence | QR Code Scanning at Gate | ✅ Updated |
| **Entity Relationship** | | | |
| `ER-diagram.drawio` | ER Diagram | Database Schema (PostgreSQL) | ✅ Documented |
| **Class Diagrams (Domain-Based)** | | | |
| `CD-01-auth-domain.drawio` | UML Class | Authentication & OTP Domain (Gateway + ParkGuard) | ✅ Created |
| `CD-02-member-domain.drawio` | UML Class | Member Management Domain (Gateway) | ✅ Created |
| `CD-03-booking-payment-domain.drawio` | UML Class | Booking & Payment Domain (Gateway + Booking Service) | ✅ Created |
| `CD-04-qr-ticketing-domain.drawio` | UML Class | QR Ticketing Domain (Gateway + ParkGuard) | ✅ Created |
| `CD-05-attraction-inventory-domain.drawio` | UML Class | Attraction & Inventory Domain (Gateway + ParkGuard) | ✅ Created |
| `CD-06-dashboard-domain.drawio` | UML Class | Admin Dashboard Domain (Gateway) | ✅ Created |
| `CD-07-overview-cross-domain.drawio` | UML Class | Cross-Domain Overview (All Services) | ✅ Created |
| **Reference** | | | |
| `SQL-TO-METHOD-MAPPING.md` | Reference | SQL → Method Call Mapping | ✅ Created |
| `README.md` | Documentation | Complete Diagram Documentation | ✅ This File |

---

## 🔗 Related Documentation

- **Architecture**: [`PLANNING.md`](../../PLANNING.md)
- **Full Context**: [`PAYAPPARK_BACKEND_CONTEXT.md`](../../PAYAPPARK_BACKEND_CONTEXT.md)
- **Business Rules**: [`CLAUDE.md`](../../CLAUDE.md)
- **Proto Definitions**: [`protos/`](../../protos/)

---

## 📝 Diagram Standards

**UML Version**: UML 2.5
**Tool**: draw.io (diagrams.net)
**Format**: XML-based .drawio files
**Notation**:
- Sequence Diagrams: Standard UML sequence notation with activation bars
- Class Diagrams: UML class notation with stereotypes («interface», «service», etc.)
- ER Diagram: Chen notation with cardinality

**Conventions**:
- All method calls use **camelCase** naming
- Repository methods use **CRUD naming**: create, find, update, delete
- Service methods use **business domain language**: calculatePrice, generateTicket, reserveSeat
- All primary keys are **UUID** type
- All timestamps use **ISO 8601** format

---

## 🔄 Maintenance

**Last Updated**: 2026-02-12
**Updated By**: Development Team
**Change Log**:
- 2026-02-12: **Created 7 new domain-based class diagrams** (CD-01 to CD-07) replacing old service-based diagrams
- 2026-02-12: Converted all SQL commands to method calls in sequence diagrams (UML 2.5 compliance)
- 2026-02-12: Added comprehensive documentation for all diagrams
- 2026-02-12: Created SQL-to-Method mapping reference

**Review Schedule**:
- Review diagrams when new features are added
- Update after major architectural changes
- Verify alignment with actual implementation quarterly

For questions or updates, refer to:
- **Architecture**: [`PLANNING.md`](../../PLANNING.md)
- **Full Context**: [`PAYAPPARK_BACKEND_CONTEXT.md`](../../PAYAPPARK_BACKEND_CONTEXT.md)
- **AI Agent Rules**: [`CLAUDE.md`](../../CLAUDE.md)
