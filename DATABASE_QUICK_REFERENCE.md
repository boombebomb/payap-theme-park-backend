# Database Schema Quick Reference Guide

> **สำหรับ Developer ที่ต้องเขียน Query หรือทำ Data Migration**

---

## 1. Table Relationships Map

### Core User Management
```
users (10,000 est.)
├─ profiles (1:1)
├─ bookings (1:N)
├─ otp_records (1:N)
└─ ticket_scans (1:N, as staff)
```

### Inventory Management
```
zones (7 zones)
└─ rides (15 rides)
   └─ ride_rounds (15,000 rounds/year)
```

### Transaction Management
```
bookings (50,000/year)
├─ booking_items (1:N, avg 1.5 per booking)
│  └─ ticket_types (4 types)
├─ ride_reservations (1:N, ~50%)
│  └─ ride_rounds
├─ payments (1:N, with retries)
├─ ticket_scans (1:N, audit trail)
```

---

## 2. Common Query Patterns

### Get User Booking History
```prisma
const userBookings = await prisma.user.findUnique({
  where: { id: userId },
  include: {
    bookings: {
      include: {
        booking_items: {
          include: { ticket_type: true }
        },
        ride_reservations: {
          include: { ride_round: { include: { ride: true } } }
        },
        payments: true,
        ticket_scans: true
      }
    }
  }
});
```

### Check Available Seats (with Lock)
```sql
-- ⚠️ CRITICAL: Must use transaction + SELECT FOR UPDATE
BEGIN;
SELECT reserved_seats, capacity_per_round 
FROM ride_rounds 
WHERE id = $1 
FOR UPDATE;  -- Lock this row

-- Check in application
IF (reserved_seats + requested_seats <= capacity_per_round) THEN
  UPDATE ride_rounds 
  SET reserved_seats = reserved_seats + $2 
  WHERE id = $1;
  
  INSERT INTO ride_reservations (...) VALUES (...);
  COMMIT;
ELSE
  ROLLBACK;
  -- Return "No seats available"
END IF;
```

### Find Bookings by Date & Status
```prisma
const bookings = await prisma.booking.findMany({
  where: {
    visit_date: {
      gte: new Date('2026-03-15'),
      lt: new Date('2026-03-16')
    },
    status: 'paid'
  },
  include: {
    booking_items: { include: { ticket_type: true } },
    ride_reservations: true
  }
});
```

### Get Ride Capacity Report
```sql
SELECT 
  r.name as ride_name,
  rr.start_time,
  rr.capacity_per_round,
  rr.reserved_seats,
  (rr.capacity_per_round - rr.reserved_seats) as available_seats,
  ROUND(100.0 * rr.reserved_seats / rr.capacity_per_round, 1) as occupancy_rate
FROM rides r
JOIN ride_rounds rr ON r.id = rr.ride_id
WHERE rr.start_time >= NOW()
ORDER BY rr.start_time ASC;
```

### Audit Ticket Scans (Last 7 Days)
```prisma
const auditLog = await prisma.ticketScan.findMany({
  where: {
    scanned_at: {
      gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    }
  },
  include: {
    booking: { include: { user: { include: { profile: true } } } },
    staff: { include: { profile: true } }
  },
  orderBy: { scanned_at: 'desc' }
});
```

### Clean Up Expired OTPs (Scheduled Job)
```sql
DELETE FROM otp_records 
WHERE expires_at < NOW();

-- Alternative: Archive instead of delete
INSERT INTO otp_records_archive 
SELECT * FROM otp_records WHERE expires_at < NOW();

DELETE FROM otp_records 
WHERE expires_at < NOW();
```

---

## 3. Booking Flow Database Sequences

### Step 1: Create Booking (Initial State)
```sql
INSERT INTO bookings (
  id, user_id, booking_no, total_amount, status, visit_date
) VALUES (
  'booking-uuid', 'user-uuid', 'BK-20260315-001', 2000.00, 'pending_payment', '2026-03-15'
);
```

### Step 2: Add Ticket Items
```sql
INSERT INTO booking_items (booking_id, ticket_type_id, quantity, unit_price) VALUES
('booking-uuid', 'tt-adult-uuid', 2, 800.00),
('booking-uuid', 'tt-child-uuid', 1, 400.00);
```

### Step 3: Reserve Seats (with Locking)
```sql
-- In Transaction with SELECT FOR UPDATE
BEGIN;
SELECT reserved_seats, capacity_per_round 
FROM ride_rounds WHERE id = 'round-uuid' FOR UPDATE;

UPDATE ride_rounds SET reserved_seats = 12 WHERE id = 'round-uuid';

INSERT INTO ride_reservations (booking_id, ride_round_id, seats) VALUES
('booking-uuid', 'round-uuid', 3);

COMMIT;
```

### Step 4: Record Payment Success
```sql
INSERT INTO payments (booking_id, transaction_id, amount, status) VALUES
('booking-uuid', 'omise_chg_4yq...', 2000.00, 'success');

UPDATE bookings SET status = 'paid' WHERE id = 'booking-uuid';
UPDATE bookings SET qr_code_token = 'jwt_token_here' WHERE id = 'booking-uuid';
```

### Step 5: Scan at Gate
```sql
INSERT INTO ticket_scans (booking_id, staff_id, result, scanned_at) VALUES
('booking-uuid', 'staff-uuid', 'valid', NOW());

UPDATE bookings SET status = 'used' WHERE id = 'booking-uuid';
```

---

## 4. Important Constraints & Validations

### User Constraints
```sql
-- Email must be unique and valid format
ALTER TABLE users 
ADD CONSTRAINT check_email_format 
CHECK (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$');

-- Role must be one of allowed values
ALTER TABLE users 
ADD CONSTRAINT check_role 
CHECK (role IN ('member', 'staff', 'admin'));
```

### Booking Constraints
```sql
-- Status transitions (one-way)
-- pending_payment → paid → used
-- pending_payment → cancelled
-- pending_payment → expired

-- Visit date must be today or future
ALTER TABLE bookings 
ADD CONSTRAINT check_visit_date 
CHECK (visit_date >= CURRENT_DATE);

-- Total amount cannot be negative
ALTER TABLE bookings 
ADD CONSTRAINT check_total_amount 
CHECK (total_amount >= 0);
```

### Ride Round Constraints
```sql
-- Start time before end time
ALTER TABLE ride_rounds 
ADD CONSTRAINT check_time_order 
CHECK (start_time < end_time);

-- Reserved seats must not exceed capacity
ALTER TABLE ride_rounds 
ADD CONSTRAINT check_capacity 
CHECK (reserved_seats >= 0 AND 
       (SELECT capacity_per_round FROM rides 
        WHERE id = ride_rounds.ride_id) IS NULL OR
       reserved_seats <= (SELECT capacity_per_round FROM rides 
                          WHERE id = ride_rounds.ride_id));
```

### OTP Constraints
```sql
-- OTP must expire in future
ALTER TABLE otp_records 
ADD CONSTRAINT check_otp_expiry 
CHECK (expires_at > created_at);

-- Attempts cannot be negative
ALTER TABLE otp_records 
ADD CONSTRAINT check_otp_attempts 
CHECK (attempts >= 0);
```

---

## 5. Index Performance Tips

### Indexes That MUST Exist
```sql
-- Foreign keys (for joins)
CREATE INDEX idx_profiles_id ON profiles(id);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_visit_date ON bookings(visit_date);
CREATE INDEX idx_booking_items_booking_id ON booking_items(booking_id);
CREATE INDEX idx_ride_reservations_booking_id ON ride_reservations(booking_id);
CREATE INDEX idx_ride_reservations_ride_round_id ON ride_reservations(ride_round_id);
CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_ticket_scans_booking_id ON ticket_scans(booking_id);
CREATE INDEX idx_ticket_scans_staff_id ON ticket_scans(staff_id);

-- Unique constraints (automatic index)
CREATE UNIQUE INDEX idx_bookings_booking_no ON bookings(booking_no);
CREATE UNIQUE INDEX idx_payments_transaction_id ON payments(transaction_id);
CREATE UNIQUE INDEX idx_users_email ON users(email);

-- Filtering & sorting
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_ride_rounds_status ON ride_rounds(status);
CREATE INDEX idx_ticket_scans_scanned_at ON ticket_scans(scanned_at DESC);
CREATE INDEX idx_otp_records_expires_at ON otp_records(expires_at);
```

### Composite Indexes for Complex Queries
```sql
-- Find paid bookings for specific date
CREATE INDEX idx_bookings_status_visit_date 
ON bookings(status, visit_date DESC) 
WHERE status = 'paid';

-- Find ride rounds by date and status
CREATE INDEX idx_ride_rounds_start_time_status 
ON ride_rounds(start_time DESC, status)
WHERE status IN ('scheduled', 'in_progress');
```

---

## 6. Data Types Reference

| Purpose | Type | Size | Example | Notes |
|---------|------|------|---------|-------|
| Unique IDs | UUID | 16 bytes | `550e8400-e29b-41d4-a716-446655440000` | Always PRIMARY KEY |
| Short codes | VARCHAR(20) | 20 bytes | `BK-20260315-001` | Booking reference |
| Email | VARCHAR(255) | 255 bytes | `user@example.com` | UNIQUE + NOT NULL |
| Prices | DECIMAL(10,2) | 5 bytes | `1999.99` | 10 digits, 2 decimal |
| Quantities | INT | 4 bytes | `5` | Number of seats/items |
| Status | VARCHAR(20) | 20 bytes | `pending_payment` | Enum-like strings |
| Dates | DATE | 4 bytes | `2026-03-15` | Date only (no time) |
| Timestamps | TIMESTAMPTZ | 8 bytes | `2026-03-15 14:30:00+07:00` | With timezone |
| Descriptions | TEXT | Variable | Long text | No size limit |
| Hashes | VARCHAR(255) | 255 bytes | `$2b$12$...` | Passwords, OTP |
| URLs | VARCHAR(500) | 500 bytes | `https://cdn.../image.jpg` | CDN paths |

---

## 7. Prisma Schema Best Practices

### Always Include These Attributes
```prisma
model ExampleTable {
  // Primary Key
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  
  // Foreign Keys
  parent_id String   @db.Uuid
  parent    Parent   @relation(fields: [parent_id], references: [id], onDelete: Cascade)
  
  // Timestamps
  created_at DateTime? @default(now()) @db.Timestamptz(6)
  updated_at DateTime? @default(now()) @db.Timestamptz(6)
  
  // Relations
  children ChildTable[]
  
  // Indexes
  @@index([parent_id], map: "idx_example_table_parent_id")
  
  // Map to snake_case table
  @@map("example_table")
}
```

### Migration Checklist
- ✅ Add new fields with defaults where possible (not NULL)
- ✅ Add indexes immediately after creating columns
- ✅ Add foreign keys with ON DELETE action specified
- ✅ Add constraints for data validation
- ✅ Test rollback migration
- ✅ Document breaking changes

---

## 8. Troubleshooting Common Issues

### Issue: "Seat Reservation Conflict"
**Root Cause**: Race condition in `ride_rounds.reserved_seats`
**Solution**: Use `SELECT ... FOR UPDATE` in Rust service:
```rust
let mut transaction = pool.begin().await?;
let round = sqlx::query!(
  "SELECT reserved_seats FROM ride_rounds WHERE id = $1 FOR UPDATE",
  round_id
)
.fetch_one(&mut *transaction)
.await?;

if round.reserved_seats + seats > 20 {
  transaction.rollback().await?;
  return Err("No seats available");
}

sqlx::query!(
  "UPDATE ride_rounds SET reserved_seats = $1 WHERE id = $2",
  round.reserved_seats + seats,
  round_id
)
.execute(&mut *transaction)
.await?;

transaction.commit().await?;
```

### Issue: "Payment Webhook Processed Twice"
**Root Cause**: `payments.transaction_id` is not truly unique
**Solution**: Use UNIQUE constraint + ON CONFLICT:
```sql
INSERT INTO payments (booking_id, transaction_id, amount, status)
VALUES ($1, $2, $3, 'success')
ON CONFLICT (transaction_id) DO NOTHING;
```

### Issue: "OTP Records Growing Uncontrolled"
**Root Cause**: No cleanup of expired records
**Solution**: Schedule daily cleanup job:
```sql
-- Run daily at 3 AM
DELETE FROM otp_records WHERE expires_at < NOW() - INTERVAL '1 day';
```

### Issue: "N+1 Query Problem in Bookings"
**Root Cause**: Prisma not eager-loading relations
**Solution**: Always use `include` for related data:
```prisma
// ❌ Bad: Triggers N+1 queries
const bookings = await prisma.booking.findMany();
bookings.forEach(b => b.booking_items); // N queries!

// ✅ Good: Eager loading
const bookings = await prisma.booking.findMany({
  include: {
    booking_items: { include: { ticket_type: true } },
    ride_reservations: { include: { ride_round: true } },
    payments: true
  }
});
```

---

## 9. Backup & Recovery Commands

### Manual Full Backup
```bash
pg_dump -h db.supabase.co -U postgres -d postgres \
  -Fc --verbose > payappark_backup.sql
```

### Restore from Backup
```bash
pg_restore -h db.supabase.co -U postgres -d postgres \
  -v payappark_backup.sql
```

### Point-in-Time Recovery
```sql
-- Recover database to specific timestamp
-- (Ask Supabase support - managed service)
SELECT pg_wal_replay_pause();
-- System recovers to that point in time
SELECT pg_wal_replay_resume();
```

---

## 10. Monitoring & Health Checks

### Database Health SQL
```sql
-- Table sizes
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Index usage
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;

-- Active connections
SELECT 
  datname,
  count(*) as connections
FROM pg_stat_activity
GROUP BY datname;

-- Missing indexes
SELECT 
  schemaname,
  tablename,
  attname
FROM pg_stat_user_tables
WHERE seq_scan > idx_scan
LIMIT 10;
```

### Alert Thresholds
- **Database size** > 500 MB → Plan migration
- **Connection pool exhaustion** → Scale up
- **Slow queries** > 1000ms → Add index
- **Backup failure** → Investigate immediately

