# SQL to Method Call Mapping

> **Purpose**: Convert raw SQL queries in sequence diagrams to proper UML method calls following best practices for abstraction, readability, and layering.

## Principles

### ❌ Avoid
```
DB: SELECT * FROM users WHERE email = ?
```

### ✅ Use Instead
```
UserRepository: findByEmail(email)
```

---

## SD-01: Sign-in with OTP Flow

### Authentication Repository (Rust - ParkGuard Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `INSERT INTO auth.users (email, encrypted_password)` | `createUser(email, hashedPassword)` | AuthRepository |
| `INSERT INTO public.profiles (user_id, first_name, ...)` | `createProfile(userId, profileData)` | ProfileRepository |
| `SELECT * FROM auth.users WHERE email = ?` | `findUserByEmail(email)` | AuthRepository |
| `bcrypt.hash(password)` | `hashPassword(password)` | CryptoService |
| `bcrypt.verify(password, hash)` | `verifyPassword(password, hash)` | CryptoService |

### OTP Repository (Rust - ParkGuard Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `INSERT INTO public.otp_records (user_id, phone, otp_hash, otp_ref, expires_at)` | `createOtpRecord(otpData)` | OtpRepository |
| `SELECT * FROM otp_records WHERE otp_ref = ? ORDER BY created_at DESC` | `findOtpByRef(otpRef)` | OtpRepository |
| `UPDATE otp_records SET attempts = attempts + 1` | `incrementAttempts(otpId)` | OtpRepository |
| `UPDATE otp_records SET is_locked = true` | `lockOtp(otpId)` | OtpRepository |

---

## SD-02: Booking + Ride Reservation Flow

### Ride Repository (Rust - ParkGuard Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `SELECT * FROM attractions.ride_rounds WHERE ride_id=? AND start_time::date=?` | `getRoundsByDateAndRide(rideId, date)` | RideRoundRepository |
| `SELECT reserved_seats, capacity FROM ride_rounds rr JOIN rides r` | `checkAvailability(roundId)` | RideRoundRepository |
| `SELECT capacity_per_round, extra_price FROM rides WHERE id = ?` | `getRideDetails(rideId)` | RideRepository |
| `SELECT reserved_seats, ride_id FROM ride_rounds WHERE id = ? FOR UPDATE` | `lockRoundForUpdate(roundId)` | RideRoundRepository |
| `UPDATE ride_rounds SET reserved_seats = ?, is_full = ? WHERE id = ?` | `updateReservedSeats(roundId, seats, isFull)` | RideRoundRepository |

### Booking Repository (Go - Booking Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `SELECT price FROM ticket_types WHERE id IN (...)` | `getTicketPrices(ticketTypeIds)` | TicketTypeRepository |
| `INSERT INTO booking.bookings (id, user_id, booking_no, ...)` | `createBooking(bookingData)` | BookingRepository |
| `INSERT INTO booking.booking_items (booking_id, ticket_type_id, ...)` | `createBookingItems(bookingId, items)` | BookingItemRepository |

### Reservation Repository (Rust - ParkGuard Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `INSERT INTO booking.ride_reservations (id, booking_id, ride_round_id, seats, ...)` | `createReservation(reservationData)` | RideReservationRepository |

---

## SD-03: Payment + QR Ticket Generation Flow

### Booking Repository (Go - Booking Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `SELECT * FROM bookings WHERE id = ?` | `getBookingById(bookingId)` | BookingRepository |
| `SELECT * FROM bookings WHERE booking_no = ?` | `getBookingByNo(bookingNo)` | BookingRepository |
| `UPDATE booking.bookings SET status='paid' WHERE id=?` | `updateStatus(bookingId, status)` | BookingRepository |
| `UPDATE bookings SET qr_code_token = ? WHERE id = ?` | `updateQrToken(bookingId, token)` | BookingRepository |

### Payment Repository (Go - Booking Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `INSERT INTO booking.payments (booking_id, amount, method, status)` | `createPayment(paymentData)` | PaymentRepository |
| `UPDATE booking.payments SET status='success', transaction_id=?, paid_at=NOW()` | `confirmPayment(paymentId, transactionId)` | PaymentRepository |

### QR Service (Rust - ParkGuard Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `SELECT b.*, u.email, u.first_name FROM bookings b JOIN auth.users u` | `getBookingWithUserDetails(bookingId)` | BookingRepository |

---

## SD-04: QR Code Scanning Flow

### Authentication Repository (Rust - ParkGuard Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `SELECT * FROM auth.users WHERE email=?` | `findUserByEmail(email)` | UserRepository |
| `SELECT role FROM profiles WHERE id=?` | `getUserRole(userId)` | ProfileRepository |

### Booking Repository (Rust - ParkGuard Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `SELECT * FROM bookings WHERE id = ?` | `getBookingById(bookingId)` | BookingRepository |
| `UPDATE bookings SET status = 'used' WHERE id = ?` | `updateStatus(bookingId, status)` | BookingRepository |

### Ticket Scan Repository (Rust - ParkGuard Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `SELECT COUNT(*) FROM ticket_scans WHERE booking_id = ? AND is_valid = TRUE AND scan_time::date = CURRENT_DATE` | `countValidScansToday(bookingId)` | TicketScanRepository |
| `INSERT INTO booking.ticket_scans (id, booking_id, scanned_by, ...)` | `createTicketScan(scanData)` | TicketScanRepository |

### Reservation Repository (Rust - ParkGuard Service)

| SQL Query | Method Call | Layer |
|-----------|-------------|-------|
| `SELECT rr.*, rides.name FROM ride_reservations rr JOIN ride_rounds round ON ... WHERE rr.booking_id = ?` | `getReservationsByBooking(bookingId)` | RideReservationRepository |

---

## Benefits of Method-Based Approach

### 1. **Abstraction** 🎯
- If table names change, only repository layer needs updates
- Diagrams remain valid across schema refactors

### 2. **Readability** 📖
- Shorter, clearer messages
- Focus on business logic, not implementation details

### 3. **Proper Layering** 🏗️
```
Controller → Service → Repository → Database
```
Each layer has clear responsibilities

### 4. **Technology Independence** 🔄
- Can switch from PostgreSQL to MongoDB without changing diagrams
- Implementation details hidden behind repository interface

### 5. **Testability** ✅
- Method calls can be mocked in tests
- SQL strings cannot be easily mocked

---

## Implementation Notes

### Transaction Boundaries
Still show transaction control at service level:
```
Go Service: BEGIN TRANSACTION
Go Service → BookingRepository: createBooking(data)
Go Service → ItemRepository: createItems(items)
Go Service: COMMIT
```

### Critical Sections (Locking)
Use descriptive method names:
```
❌ SELECT ... FOR UPDATE
✅ lockRoundForUpdate(roundId)
```

### Business Logic
Keep in service layer, not repository:
```
Service: Calculate total = (800×2) + (400×1) = 2000
Service → Repository: updateTotal(bookingId, 2000)
```
