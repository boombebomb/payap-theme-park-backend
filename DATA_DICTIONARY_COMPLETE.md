# 📋 Data Dictionary - Payap Theme Park Booking System

> **Complete Data Dictionary for all 12 tables**  
> Format: Detailed Table with Data Items, Data Types, Formats, Storage, and Examples

---

## 📌 Quick Navigation

| Table | Purpose | # Columns | Primary Key | Key Constraints |
|-------|---------|----------|------------|-----------------|
| **users** | User authentication | 7 | `id` (UUID) | `email` UNIQUE |
| **profiles** | User personal info | 9 | `id` (UUID→users) | `citizen_id` UNIQUE |
| **zones** | Theme park zones | 12 | `id` (UUID) | `status` indexed |
| **rides** | Attractions in zones | 10 | `id` (UUID→zones) | `zone_id` indexed |
| **ride_rounds** | Ride time slots | 9 | `id` (UUID→rides) | `reserved_seats` MUTEX |
| **ticket_types** | Ticket categories | 8 | `id` (UUID) | `code` UNIQUE |
| **bookings** | Customer bookings | 10 | `id` (UUID→users) | `booking_no` UNIQUE |
| **booking_items** | Booking line items | 7 | `id` (UUID) | `booking_id`, `ticket_type_id` |
| **ride_reservations** | Seat reservations | 6 | `id` (UUID) | `ride_round_id`, `booking_id` |
| **payments** | Payment transactions | 9 | `id` (UUID→bookings) | `transaction_id` UNIQUE |
| **ticket_scans** | QR code scans | 7 | `id` (UUID) | `qr_token_hash` UNIQUE |
| **otp_records** | OTP verification | 7 | `id` (UUID→users) | `expires_at` indexed |

---

## 1️⃣ Table: **users** (ผู้ใช้งาน)

**Purpose**: Store user account and authentication data  
**Primary Key**: `id` (UUID)  
**Relationships**: 1 user → 1 profile, N OTP records, N bookings, N ticket scans

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | 550e8400-e29b-41d4-a716-446655440000 | Globally unique user identifier |
| `email` | VARCHAR(255) | user@domain.com | 255 | UNIQUE, NOT NULL | - | somchai@example.com | Email for login (verified) |
| `encrypted_password` | VARCHAR(255) | $2b$12$... (bcrypt) | 255 | NOT NULL | - | $2b$12$N9qo8uLO... | Bcrypt hashed password (min 8 chars) |
| `role` | VARCHAR(20) | member\|staff\|admin | 20 | CHECK IN (...) | 'member' | member | User role: member (guest), staff, admin |
| `status` | VARCHAR(20) | active\|inactive\|suspended | 20 | CHECK IN (...) | 'active' | active | Account status |
| `created_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-01 10:30:00+07:00 | Account creation timestamp |
| `last_sign_in_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | - | NULL | 2026-03-15 14:22:00+07:00 | Last login timestamp (nullable) |

**Index Strategy**:
```
PRIMARY KEY: id
UNIQUE INDEX: email
Regular INDEX: status (for admin queries)
```

**Example Data**:
```
id: 550e8400-e29b-41d4-a716-446655440000
email: somchai@example.com
encrypted_password: $2b$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7Aw6IFn5/61wmYZGcluI2Qha
role: member
status: active
created_at: 2026-03-01 10:30:00+07:00
last_sign_in_at: 2026-03-15 14:22:00+07:00
```

---

## 2️⃣ Table: **profiles** (โปรไฟล์ผู้ใช้)

**Purpose**: Store user personal information (PDPA protected)  
**Primary Key**: `id` (UUID, FK→users.id)  
**Relationships**: 1:1 with users (ON DELETE CASCADE)

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, FK, NOT NULL | - | 550e8400-e29b-41d4-a716-446655440000 | Foreign key to users table |
| `first_name` | VARCHAR(100) | Thai/English text | 100 | - | NULL | สมชาย | First name (optional) |
| `last_name` | VARCHAR(100) | Thai/English text | 100 | - | NULL | ใจดี | Last name (optional) |
| `citizen_id` | VARCHAR(13) | NNNNNNNNNNNNN (13 digits) | 13 | UNIQUE, NULLABLE | NULL | 1234567890123 | National ID (KYC, PDPA protected) |
| `phone_number` | VARCHAR(20) | +66XXXXXXXXX or 0XX-XXX-XXXX | 20 | - | NULL | 08x-xxx-xxxx | Phone number (optional) |
| `address` | TEXT | Multi-line text | Variable | - | NULL | 123 ถนนสุขุมวิท ปทุมธานี | Residential address (optional) |
| `line_id` | VARCHAR(100) | alphanumeric | 100 | - | NULL | somchai123 | LINE messenger ID (optional) |
| `created_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-01 10:30:00+07:00 | Profile creation timestamp |
| `updated_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-15 14:22:00+07:00 | Last profile update timestamp |

**Index Strategy**:
```
PRIMARY KEY: id (FK to users.id)
UNIQUE INDEX: citizen_id (WHERE citizen_id IS NOT NULL)
```

**Example Data**:
```
id: 550e8400-e29b-41d4-a716-446655440000
first_name: สมชาย
last_name: ใจดี
citizen_id: 1234567890123
phone_number: 089-123-4567
address: 123 ถนนสุขุมวิท ปทุมธานี
line_id: somchai123
created_at: 2026-03-01 10:30:00+07:00
updated_at: 2026-03-15 14:22:00+07:00
```

---

## 3️⃣ Table: **zones** (พื้นที่/โซน)

**Purpose**: Define theme park zones  
**Primary Key**: `id` (UUID)  
**Relationships**: 1 zone → N rides

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | 650e8400-e29b-41d4-a716-446655440001 | Unique zone identifier |
| `name` | VARCHAR(100) | Text (English/Thai) | 100 | NOT NULL | - | Adventure Zone | Zone name (must be unique in practice) |
| `description` | TEXT | Multi-line text | Variable | - | NULL | โซนสำหรับผู้หลงใหล... | Zone description/marketing copy |
| `image_url` | VARCHAR(500) | https://cdn.../zones/.... | 500 | - | NULL | https://cdn.payappark.com/zones/adventure.jpg | CDN URL to zone image |
| `status` | VARCHAR(20) | open\|closed\|maintenance | 20 | CHECK IN (...) | 'open' | open | Zone operational status |
| `price` | DECIMAL(10,2) | NNNNNNNN.NN (baht) | 10 | - | 0.00 | 0.00 | Entry fee (0 = general admission) |
| `open_time` | VARCHAR(10) | HH:MM (24-hour) | 10 | - | '09:00' | 09:00 | Zone opening time |
| `close_time` | VARCHAR(10) | HH:MM (24-hour) | 10 | - | '18:00' | 18:00 | Zone closing time |
| `model_url` | VARCHAR(500) | https://cdn.../3d/... | 500 | - | NULL | https://cdn.payappark.com/3d/adventure-zone.glb | URL to 3D model (GLB/GLTF format) |
| `color` | VARCHAR(20) | #RRGGBB (hex color) | 20 | - | '#3b82f6' | #dc2626 | Zone color in 3D map |
| `created_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-01-01 00:00:00+07:00 | Zone creation timestamp |
| `updated_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-15 00:00:00+07:00 | Last zone update timestamp |

**Index Strategy**:
```
PRIMARY KEY: id
Regular INDEX: status (for listing open zones)
Regular INDEX: open_time, close_time (for availability queries)
```

**Example Data**:
```
id: 650e8400-e29b-41d4-a716-446655440001
name: Adventure Zone
description: โซนสำหรับผู้หลงใหล ไม่เหมาะสำหรับเด็กเล็ก
image_url: https://cdn.payappark.com/zones/adventure.jpg
status: open
price: 0.00
open_time: 09:00
close_time: 18:00
model_url: https://cdn.payappark.com/3d/adventure-zone.glb
color: #dc2626
created_at: 2026-01-01 00:00:00+07:00
updated_at: 2026-03-15 00:00:00+07:00
```

---

## 4️⃣ Table: **rides** (สถานที่ท่องเที่ยว)

**Purpose**: Store attractions/rides within zones  
**Primary Key**: `id` (UUID)  
**Foreign Key**: `zone_id` → zones.id  
**Relationships**: 1 zone → N rides, 1 ride → N ride_rounds

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | 750e8400-e29b-41d4-a716-446655440002 | Unique ride identifier |
| `zone_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | 650e8400-e29b-41d4-a716-446655440001 | Foreign key to zones table |
| `name` | VARCHAR(100) | Text (English/Thai) | 100 | NOT NULL | - | Pirate Ship | Ride name (must be unique per zone) |
| `description` | TEXT | Multi-line text | Variable | - | NULL | ล่องเรือโจรสลัดเพลิดเพลิน... | Ride description/story |
| `image_url` | VARCHAR(500) | https://cdn.../rides/.... | 500 | - | NULL | https://cdn.payappark.com/rides/pirate.jpg | CDN URL to ride image |
| `capacity` | INT | NNN (0-500) | 4 | NOT NULL | 20 | 20 | Maximum riders per round |
| `duration` | INT | MMM (seconds) | 4 | - | 300 | 300 | Ride duration in seconds (5 min) |
| `intensity` | VARCHAR(20) | mild\|moderate\|extreme | 20 | CHECK IN (...) | 'moderate' | moderate | Physical intensity level |
| `status` | VARCHAR(20) | active\|maintenance\|closed | 20 | CHECK IN (...) | 'active' | active | Ride operational status |
| `model_url` | VARCHAR(500) | https://cdn.../3d/... | 500 | - | NULL | https://cdn.payappark.com/3d/pirate-ship.glb | URL to 3D model |

**Index Strategy**:
```
PRIMARY KEY: id
Foreign KEY INDEX: zone_id (for listing rides by zone)
Regular INDEX: status (for active rides only)
```

**Example Data**:
```
id: 750e8400-e29b-41d4-a716-446655440002
zone_id: 650e8400-e29b-41d4-a716-446655440001
name: Pirate Ship
description: ล่องเรือโจรสลัดเพลิดเพลิน
image_url: https://cdn.payappark.com/rides/pirate.jpg
capacity: 20
duration: 300
intensity: moderate
status: active
model_url: https://cdn.payappark.com/3d/pirate-ship.glb
```

---

## 5️⃣ Table: **ride_rounds** (ช่วงเวลาการโดยสำ)

**Purpose**: Schedule ride time slots with seat availability (CRITICAL: MUTEX field)  
**Primary Key**: `id` (UUID)  
**Foreign Key**: `ride_id` → rides.id  
**Relationships**: 1 ride → N ride_rounds, 1 round → N reservations

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | 850e8400-e29b-41d4-a716-446655440003 | Unique ride round identifier |
| `ride_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | 750e8400-e29b-41d4-a716-446655440002 | Foreign key to rides table |
| `scheduled_time` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | - | 2026-03-15 10:00:00+07:00 | Ride start time (scheduled) |
| `actual_start_time` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | - | NULL | 2026-03-15 10:02:00+07:00 | Actual ride start (nullable) |
| `actual_end_time` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | - | NULL | 2026-03-15 10:07:00+07:00 | Actual ride end (nullable) |
| `reserved_seats` | INT | NNN (0 to capacity) | 4 | NOT NULL, MUTEX | 0 | 15 | ⚠️ CRITICAL: Reserved seats (SELECT FOR UPDATE) |
| `status` | VARCHAR(20) | scheduled\|running\|completed\|cancelled | 20 | CHECK IN (...) | 'scheduled' | scheduled | Round status |
| `created_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-01 00:00:00+07:00 | Record creation timestamp |
| `updated_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-15 10:07:00+07:00 | Last update timestamp |

**Index Strategy**:
```
PRIMARY KEY: id
Foreign KEY INDEX: ride_id (for listing rounds by ride)
Regular INDEX: scheduled_time (for finding next available round)
Regular INDEX: status (for querying open rounds)
```

**⚠️ Critical Concurrency Control**:
```sql
-- MUST use SELECT...FOR UPDATE to lock row
BEGIN TRANSACTION;
  SELECT reserved_seats FROM ride_rounds 
  WHERE id = ? FOR UPDATE;  -- LOCK!
  
  IF (reserved_seats + new_seats <= capacity):
    UPDATE ride_rounds SET reserved_seats = reserved_seats + ?
    COMMIT;
  ELSE:
    ROLLBACK;  -- Seats full!
END;
```

**Example Data**:
```
id: 850e8400-e29b-41d4-a716-446655440003
ride_id: 750e8400-e29b-41d4-a716-446655440002
scheduled_time: 2026-03-15 10:00:00+07:00
actual_start_time: 2026-03-15 10:02:00+07:00
actual_end_time: 2026-03-15 10:07:00+07:00
reserved_seats: 15
status: completed
created_at: 2026-03-01 00:00:00+07:00
updated_at: 2026-03-15 10:07:00+07:00
```

---

## 6️⃣ Table: **ticket_types** (ประเภทตั๋ว)

**Purpose**: Define ticket categories and pricing  
**Primary Key**: `id` (UUID)  
**Relationships**: 1 type → N booking_items

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | 950e8400-e29b-41d4-a716-446655440004 | Unique ticket type identifier |
| `code` | VARCHAR(20) | ADULT, CHILD, SENIOR, etc. | 20 | UNIQUE, NOT NULL | - | ADULT | Ticket code (unique) |
| `name` | VARCHAR(100) | Display name | 100 | NOT NULL | - | Adult Ticket | Ticket name for display |
| `description` | TEXT | Eligibility details | Variable | - | NULL | Ages 13-59 | Description of who can use this ticket |
| `price` | DECIMAL(10,2) | NNNNNNNN.NN (baht) | 10 | NOT NULL | - | 599.00 | Base ticket price in Thai Baht |
| `age_min` | INT | NNN (years) | 4 | - | 0 | 13 | Minimum age requirement (0 = no limit) |
| `age_max` | INT | NNN (years) | 4 | - | 999 | 59 | Maximum age requirement (999 = no limit) |
| `active` | BOOLEAN | true\|false | 1 | - | true | true | Is ticket type currently available for sale |

**Index Strategy**:
```
PRIMARY KEY: id
UNIQUE INDEX: code (for ticket code lookup)
Regular INDEX: active (for listing available types)
```

**Example Data**:
```
id: 950e8400-e29b-41d4-a716-446655440004
code: ADULT
name: Adult Ticket
description: Ages 13-59
price: 599.00
age_min: 13
age_max: 59
active: true
```

---

## 7️⃣ Table: **bookings** (การจองตั๋ว)

**Purpose**: Store booking transactions (main transaction hub)  
**Primary Key**: `id` (UUID)  
**Foreign Key**: `user_id` → users.id  
**Relationships**: 1 booking → N booking_items, 1 booking → N ride_reservations, 1 booking → 1 payment

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | a50e8400-e29b-41d4-a716-446655440005 | Unique booking identifier |
| `user_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | 550e8400-e29b-41d4-a716-446655440000 | Foreign key to users table |
| `booking_no` | VARCHAR(20) | BK-YYYYMMDD-NNN | 20 | UNIQUE, NOT NULL | - | BK-20260315-001 | Human-readable booking number |
| `total_price` | DECIMAL(10,2) | NNNNNNNN.NN (baht) | 10 | NOT NULL | - | 1197.00 | Total booking price (sum of items) |
| `visit_date` | DATE | YYYY-MM-DD | 4 | NOT NULL | - | 2026-03-20 | Planned visit date |
| `status` | VARCHAR(20) | pending_payment\|paid\|used\|cancelled | 20 | CHECK IN (...) | 'pending_payment' | paid | Booking status |
| `paid_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | - | NULL | 2026-03-15 10:15:00+07:00 | Payment completion timestamp |
| `used_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | - | NULL | 2026-03-20 14:30:00+07:00 | QR scan timestamp (when used) |
| `created_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-15 10:00:00+07:00 | Booking creation timestamp |
| `updated_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-15 10:15:00+07:00 | Last booking update timestamp |

**Index Strategy**:
```
PRIMARY KEY: id
Foreign KEY INDEX: user_id (for user's booking history)
UNIQUE INDEX: booking_no (for tracking by number)
Regular INDEX: status (for admin queries)
Regular INDEX: visit_date (for availability queries)
Regular INDEX: created_at (for recent bookings)
```

**Status Flow** (Irreversible):
```
pending_payment → paid → used
             ↓
          cancelled
```

**Example Data**:
```
id: a50e8400-e29b-41d4-a716-446655440005
user_id: 550e8400-e29b-41d4-a716-446655440000
booking_no: BK-20260315-001
total_price: 1197.00
visit_date: 2026-03-20
status: paid
paid_at: 2026-03-15 10:15:00+07:00
used_at: NULL
created_at: 2026-03-15 10:00:00+07:00
updated_at: 2026-03-15 10:15:00+07:00
```

---

## 8️⃣ Table: **booking_items** (รายการตั๋วในการจอง)

**Purpose**: Line items of tickets in a booking  
**Primary Key**: `id` (UUID)  
**Foreign Keys**: `booking_id` → bookings.id, `ticket_type_id` → ticket_types.id  
**Relationships**: 1 booking → N items

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | b50e8400-e29b-41d4-a716-446655440006 | Unique booking item identifier |
| `booking_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | a50e8400-e29b-41d4-a716-446655440005 | Foreign key to bookings table |
| `ticket_type_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | 950e8400-e29b-41d4-a716-446655440004 | Foreign key to ticket_types table |
| `quantity` | INT | NN (1-20) | 4 | NOT NULL | 1 | 2 | Number of tickets of this type |
| `unit_price` | DECIMAL(10,2) | NNNNNNNN.NN (baht) | 10 | NOT NULL | - | 599.00 | Price per ticket at booking time |
| `total_price` | DECIMAL(10,2) | NNNNNNNN.NN (baht) | 10 | NOT NULL | - | 1198.00 | Total = quantity × unit_price |
| `created_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-15 10:00:00+07:00 | Item creation timestamp |

**Index Strategy**:
```
PRIMARY KEY: id
Foreign KEY INDEX: booking_id (for listing items by booking)
Foreign KEY INDEX: ticket_type_id (for ticket sales analysis)
```

**Example Data**:
```
id: b50e8400-e29b-41d4-a716-446655440006
booking_id: a50e8400-e29b-41d4-a716-446655440005
ticket_type_id: 950e8400-e29b-41d4-a716-446655440004
quantity: 2
unit_price: 599.00
total_price: 1198.00
created_at: 2026-03-15 10:00:00+07:00
```

---

## 9️⃣ Table: **ride_reservations** (การจองสถานที่นั่ง)

**Purpose**: Map booking to ride rounds (seat reservations)  
**Primary Key**: `id` (UUID)  
**Foreign Keys**: `booking_id` → bookings.id, `ride_round_id` → ride_rounds.id  
**Relationships**: 1 booking → N reservations, 1 round → N reservations

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | c50e8400-e29b-41d4-a716-446655440007 | Unique reservation identifier |
| `booking_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | a50e8400-e29b-41d4-a716-446655440005 | Foreign key to bookings table |
| `ride_round_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | 850e8400-e29b-41d4-a716-446655440003 | Foreign key to ride_rounds table |
| `seat_count` | INT | NN (1-20) | 4 | NOT NULL | 1 | 2 | Number of seats reserved |
| `created_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-15 10:00:00+07:00 | Reservation creation timestamp |
| `updated_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-15 10:00:00+07:00 | Last update timestamp |

**Index Strategy**:
```
PRIMARY KEY: id
Foreign KEY INDEX: booking_id (for booking's reservations)
Foreign KEY INDEX: ride_round_id (for round's reservations)
Composite INDEX: (ride_round_id, booking_id) for joins
```

**Example Data**:
```
id: c50e8400-e29b-41d4-a716-446655440007
booking_id: a50e8400-e29b-41d4-a716-446655440005
ride_round_id: 850e8400-e29b-41d4-a716-446655440003
seat_count: 2
created_at: 2026-03-15 10:00:00+07:00
updated_at: 2026-03-15 10:00:00+07:00
```

---

## 🔟 Table: **payments** (การชำระเงิน)

**Purpose**: Store payment transactions (integration with Omise gateway)  
**Primary Key**: `id` (UUID)  
**Foreign Key**: `booking_id` → bookings.id  
**Relationships**: 1 booking → 1 payment (one-to-one)

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | d50e8400-e29b-41d4-a716-446655440008 | Unique payment identifier |
| `booking_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | a50e8400-e29b-41d4-a716-446655440005 | Foreign key to bookings table |
| `amount` | DECIMAL(10,2) | NNNNNNNN.NN (baht) | 10 | NOT NULL | - | 1197.00 | Payment amount in Thai Baht |
| `transaction_id` | VARCHAR(100) | omise_XXXXXX or similar | 100 | UNIQUE, NOT NULL | - | omise_550e8400e29b41d4 | External payment gateway transaction ID |
| `status` | VARCHAR(20) | pending\|success\|failed\|timeout | 20 | CHECK IN (...) | 'pending' | success | Payment status |
| `method` | VARCHAR(20) | credit_card\|bank_transfer\|wallet | 20 | - | 'credit_card' | credit_card | Payment method used |
| `failed_reason` | TEXT | Error message | Variable | - | NULL | Card declined | Reason if payment failed |
| `created_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-15 10:00:00+07:00 | Payment creation timestamp |
| `completed_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | - | NULL | 2026-03-15 10:15:00+07:00 | Payment completion timestamp (nullable) |

**Index Strategy**:
```
PRIMARY KEY: id
Foreign KEY INDEX: booking_id (for booking's payment)
UNIQUE INDEX: transaction_id (for external reconciliation)
Regular INDEX: status (for payment status queries)
Regular INDEX: created_at (for payment history)
```

**Status Flow**:
```
pending → success ✅
      ↓
     failed ❌
      ↓
     timeout ⏱️
```

**Example Data**:
```
id: d50e8400-e29b-41d4-a716-446655440008
booking_id: a50e8400-e29b-41d4-a716-446655440005
amount: 1197.00
transaction_id: omise_550e8400e29b41d4
status: success
method: credit_card
failed_reason: NULL
created_at: 2026-03-15 10:00:00+07:00
completed_at: 2026-03-15 10:15:00+07:00
```

---

## 1️⃣1️⃣ Table: **ticket_scans** (การสแกน QR)

**Purpose**: Audit trail for ticket verification at gates (append-only)  
**Primary Key**: `id` (UUID)  
**Foreign Key**: `booking_id` → bookings.id  
**Relationships**: 1 booking → N scans

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | e50e8400-e29b-41d4-a716-446655440009 | Unique scan record identifier |
| `booking_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | a50e8400-e29b-41d4-a716-446655440005 | Foreign key to bookings table |
| `qr_token_hash` | VARCHAR(100) | sha256(token) | 100 | UNIQUE, NOT NULL | - | 5e884898da28047... | SHA256 hash of QR token (never plaintext) |
| `result` | VARCHAR(20) | valid\|invalid\|duplicate\|expired | 20 | CHECK IN (...) | 'valid' | valid | Scan result status |
| `gate_location` | VARCHAR(100) | Gate name/location | 100 | - | NULL | Gate-A-North | Physical gate location for analytics |
| `scanned_by` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, - | NULL | f50e8400... | Staff member who scanned (optional) |
| `scanned_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() | 2026-03-20 14:30:00+07:00 | Scan timestamp |

**Index Strategy**:
```
PRIMARY KEY: id
Foreign KEY INDEX: booking_id (for ticket scan history)
UNIQUE INDEX: qr_token_hash (for token verification)
Regular INDEX: result (for audit reporting)
Regular INDEX: scanned_at (for daily gate analytics)
```

**Note**: Append-only table, no DELETE, archive after 1 year

**Example Data**:
```
id: e50e8400-e29b-41d4-a716-446655440009
booking_id: a50e8400-e29b-41d4-a716-446655440005
qr_token_hash: 5e884898da28047151d0e56f8dc629cba6c7d1da
result: valid
gate_location: Gate-A-North
scanned_by: f50e8400-e29b-41d4-a716-446655440099
scanned_at: 2026-03-20 14:30:00+07:00
```

---

## 1️⃣2️⃣ Table: **otp_records** (OTP สำหรับตรวจสอบ)

**Purpose**: OTP (One-Time Password) for verification  
**Primary Key**: `id` (UUID)  
**Foreign Key**: `user_id` → users.id  
**Relationships**: 1 user → N OTP records

| Data Item | Data Type | Data Format | Bytes | Constraint | Default | Example | Description |
|-----------|-----------|-------------|-------|-----------|---------|---------|-------------|
| `id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | PK, NOT NULL | gen_random_uuid() | f50e8400-e29b-41d4-a716-446655440010 | Unique OTP record identifier |
| `user_id` | UUID | XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX | 16 | FK, NOT NULL | - | 550e8400-e29b-41d4-a716-446655440000 | Foreign key to users table |
| `otp_hash` | VARCHAR(255) | $2b$12$... (bcrypt) | 255 | NOT NULL | - | $2b$12$N9qo8uLO... | Bcrypt hashed OTP (never plaintext) |
| `purpose` | VARCHAR(20) | email_verify\|password_reset\|login_2fa | 20 | NOT NULL | - | email_verify | OTP purpose |
| `contact_value` | VARCHAR(255) | Email or phone | 255 | NOT NULL | - | somchai@example.com | Email or phone where OTP was sent |
| `expires_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | NOT NULL | NOW() + 5min | 2026-03-15 10:05:00+07:00 | OTP expiration timestamp (5 min) |
| `verified_at` | TIMESTAMPTZ | YYYY-MM-DD HH:MM:SS+TZ | 8 | - | NULL | 2026-03-15 10:02:00+07:00 | Verification timestamp (nullable) |

**Index Strategy**:
```
PRIMARY KEY: id
Foreign KEY INDEX: user_id (for user's OTP records)
Regular INDEX: expires_at (for cleanup of expired OTPs)
Regular INDEX: purpose (for different OTP types)
```

**Security Notes**:
- OTP stored as bcrypt hash (never plaintext)
- Expires in 5 minutes
- Automatic cleanup of expired OTPs
- Maximum 3 attempts per OTP

**Example Data**:
```
id: f50e8400-e29b-41d4-a716-446655440010
user_id: 550e8400-e29b-41d4-a716-446655440000
otp_hash: $2b$12$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7Aw6IFn5/61wmYZGcluI2Qha
purpose: email_verify
contact_value: somchai@example.com
expires_at: 2026-03-15 10:05:00+07:00
verified_at: 2026-03-15 10:02:00+07:00
```

---

## 📊 Summary Statistics

| Metric | Value |
|--------|-------|
| **Total Tables** | 12 |
| **Total Columns** | 113 |
| **Total Primary Keys** | 12 UUID + 1 FK-as-PK |
| **Total Foreign Keys** | 14 relationships |
| **Total Indexes** | 30+ strategic indexes |
| **Constraints** | 50+ (PK, FK, UQ, CHECK, NOT NULL) |
| **Estimated Storage (1M records)** | ~2-3 GB |
| **Typical Write Operations/sec** | 100-500 |
| **Typical Read Operations/sec** | 1000-5000 |

---

## 🚀 Getting Started with Data Dictionary

### For Developers
1. Review **Table names** (Section headers)
2. Check **Primary Keys** (PK column)
3. Check **Foreign Keys** (FK columns)
4. Review **Example Data** for each table

### For DBAs
1. Review **Data Types** (for storage estimation)
2. Review **Index Strategy** (for query optimization)
3. Review **Constraints** (for data integrity)
4. Review **Statistics** (for capacity planning)

### For Data Analysts
1. Review **Relationships** (for joining tables)
2. Review **Status columns** (for filtering)
3. Review **Timestamps** (for time-series analysis)
4. Review **Key metrics** (for reporting)

---

## 📚 Related Documents

- **SDD_SECTION_4_DATABASE_DESIGN.md** - Complete SDD section
- **DATABASE_SCHEMA_DDL.sql** - SQL implementation
- **DATABASE_QUICK_REFERENCE.md** - Developer query guide
- **DATABASE_ER_DIAGRAM.drawio** - Visual ER diagram
- **BOOKING_FLOW_DIAGRAM.drawio** - Booking process flow
- **DATABASE_SCHEMA_LAYERS.drawio** - 5-layer architecture

---

**Created**: 2026-03-15  
**Status**: ✅ Complete Data Dictionary  
**Format**: Detailed table with Data Items, Types, Formats, Storage, and Examples
