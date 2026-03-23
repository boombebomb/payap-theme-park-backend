# 4. การออกแบบข้อมูล (Database Design)

---

## 4.1 มาตรฐานในการกำหนดชื่อฐานข้อมูล

### 4.1.1 นโยบายการตั้งชื่อ (Naming Convention)

ระบบ Payap Theme Park ปฏิบัติตามมาตรฐานการตั้งชื่อที่สอดคล้องกันตลอดทั้งฐานข้อมูล เพื่อให้ง่ายต่อการบำรุงรักษาและขยายระบบในอนาคต

#### **1) ชื่อตาราง (Table Names)**
- ใช้ **snake_case** ตัวพิมพ์เล็ก (lowercase)
- ใช้ **รูปพหูพจน์** (plural) เพื่อให้ชัดเจนว่าตารางเก็บชุดข้อมูล
- ตั้งชื่อให้สื่อความหมายแบบสากล (English)
- ตัวอย่าง: `users`, `bookings`, `booking_items`, `ride_rounds`, `ticket_scans`

**ตารางหลักในระบบ**:
| ชื่อตาราง | ความหมาย |
|----------|--------|
| `users` | บัญชีผู้ใช้ |
| `profiles` | ข้อมูลส่วนตัวของผู้ใช้ |
| `zones` | โซนพื้นที่ในสวน |
| `rides` | เครื่องเล่น |
| `ride_rounds` | รอบเวลาการเล่นแต่ละเครื่อง |
| `bookings` | การจองตั๋ว |
| `booking_items` | รายละเอียดตั๋วในการจอง |
| `ticket_types` | ประเภทตั๋ว (ผู้ใหญ่, เด็ก, ผู้สูงอายุ) |
| `ride_reservations` | การจองเครื่องเล่น |
| `payments` | บันทึกการชำระเงิน |
| `ticket_scans` | บันทึกการสแกนตั๋ว |
| `otp_records` | บันทึก OTP สำหรับการยืนยัน |

#### **2) ชื่อคอลัมน์ (Column Names)**
- ใช้ **snake_case** ตัวพิมพ์เล็ก
- ใช้ **รูปเอกพจน์** (singular) เพื่อแสดงค่าหนึ่งหน่วย
- ชื่อต้องสื่อความหมายของข้อมูล
- หลีกเลี่ยงคำย่อที่ไม่ชัดเจน
- เพิ่มคำนำหน้า `id_` หรือ `_id` สำหรับ Foreign Key
- ตัวอย่าง: `user_id`, `booking_id`, `ride_round_id`, `ticket_type_id`

**ชื่อคอลัมน์ที่ใช้บ่อย**:
| ชื่อ | ประเภท | ความหมาย |
|-----|--------|---------|
| `id` | UUID | Primary Key ที่ไม่ซ้ำกัน |
| `*_id` | UUID | Foreign Key ไปยังตารางอื่น |
| `created_at` | TIMESTAMPTZ | วันเวลาที่สร้างบันทึก |
| `updated_at` | TIMESTAMPTZ | วันเวลาที่อัปเดตบันทึกล่าสุด |
| `status` | VARCHAR(20) | สถานะของบันทึก |
| `*_count` | INT | จำนวน (เช่น `reserved_seats`) |

#### **3) Enumeration Values (ค่าสถานะ)**
- ใช้ **lowercase** ตัวพิมพ์เล็ก
- ใช้ **underscore** (`_`) คั่นระหว่างคำ
- เก็บในฐานข้อมูลเป็นสตริง `VARCHAR`
- ตัวอย่าง: `pending_payment`, `in_progress`, `already_used`

**ค่าสถานะหลัก**:
| ตาราง | สถานะที่เป็นไปได้ |
|------|-----------------|
| `bookings.status` | `pending_payment`, `paid`, `used`, `cancelled`, `expired` |
| `ride_rounds.status` | `scheduled`, `in_progress`, `completed` |
| `ticket_scans.result` | `valid`, `already_used`, `expired`, `invalid` |
| `payments.status` | `pending`, `success`, `failed` |
| `users.role` | `member`, `staff`, `admin` |
| `zones.status`, `rides.status` | `active`, `inactive`, `open`, `closed` |

#### **4) ความสัมพันธ์ (Relationship Naming)**
- Foreign Key ชื่อตาม: `{table_name}_id`
- Relation ชื่อตาม: `{singular_table_name}` (ใน Prisma)
- ตัวอย่าง: 
  - Booking ชี้ไป User: FK ชื่อ `user_id`
  - BookingItem ชี้ไป TicketType: FK ชื่อ `ticket_type_id`

### 4.1.2 Best Practices สำหรับ Primary & Foreign Keys

#### **Primary Keys (PK)**
- **ทุกตาราง** ต้องมี Primary Key
- ใช้ **UUID (Universally Unique Identifier)** แทน auto-increment integer
  - ทำให้ปลอดภัยต่อการโจมตี (ไม่สามารถเดา ID ถัดไปได้)
  - รองรับ distributed systems ได้ดี
  - ลดปัญหา merge conflict ในการจำลองฐานข้อมูล
- ใช้ PostgreSQL built-in function: `gen_random_uuid()`
- ตัวอย่าง: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`

#### **Foreign Keys (FK)**
- **ทุก FK** ต้องมี ON DELETE action และ ON UPDATE action ชัดเจน
- นโยบายการลบ:
  - **CASCADE**: ลบ parent → ลบ children ด้วย (สำหรับ dependent data)
  - **NO ACTION**: ป้องกันการลบ parent ถ้ายังมี children
  - **SET NULL**: ลบ parent → set FK to NULL (ถ้ากำหนดให้ nullable)

**ตัวอย่างการใช้**:
```sql
-- CASCADE: ลบการจองจะลบรายละเอียดตั๋วด้วย
ALTER TABLE booking_items 
ADD CONSTRAINT fk_booking_items_booking_id 
FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE;

-- NO ACTION: ลบเครื่องเล่นไม่ได้ถ้ายังมีรอบเล่น
ALTER TABLE ride_rounds 
ADD CONSTRAINT fk_ride_rounds_ride_id 
FOREIGN KEY (ride_id) REFERENCES rides(id) ON DELETE NO ACTION;

-- SET NULL: ลบ staff record ทำให้ ticket_scans.staff_id เป็น NULL
ALTER TABLE ticket_scans 
ADD CONSTRAINT fk_ticket_scans_staff_id 
FOREIGN KEY (staff_id) REFERENCES users(id) ON DELETE SET NULL;
```

### 4.1.3 Indexes (ดัชนี)

**ประโยชน์ของ Index**:
- เพิ่มความเร็วในการค้นหา (SELECT)
- ลดเวลาการเรียง (ORDER BY)
- ทำให้ UNIQUE constraint มีประสิทธิภาพ
- ใช้ค่าใช้ในการแทรก (INSERT) และอัปเดต (UPDATE) ที่มากขึ้น

**นโยบายการสร้าง Index**:
1. **Primary Key** - สร้างอัตโนมัติ (ปฏิบัติตามมาตรฐาน PostgreSQL)
2. **Foreign Keys** - เสมอต้องมี index เพื่อ join query ที่เร็ว
3. **Unique Constraints** - เสมอต้องมี index
4. **Frequently Filtered Columns** - เช่น `status`, `created_at`, `booking_no`
5. **Compound Indexes** - ถ้าคิวรี่มักใช้หลายคอลัมน์ร่วมกัน

**ตัวอย่าง Index ที่กำหนดใน Schema**:
```sql
-- Search by booking number
CREATE INDEX idx_bookings_booking_no ON bookings(booking_no);

-- Filter by status (often used for listing)
CREATE INDEX idx_bookings_status ON bookings(status);

-- Join and filter
CREATE INDEX idx_bookings_user_id ON bookings(user_id);

-- Range query by date
CREATE INDEX idx_bookings_visit_date ON bookings(visit_date);

-- Scan timing
CREATE INDEX idx_ticket_scans_scanned_at ON ticket_scans(scanned_at);

-- Ride round scheduling
CREATE INDEX idx_ride_rounds_start_time ON ride_rounds(start_time);

-- OTP expiration cleanup
CREATE INDEX idx_otp_records_expires_at ON otp_records(expires_at);
```

### 4.1.4 Timestamp Fields (วันเวลา)

**มาตรฐาน Timestamp**:
- ทุกตารางต้องมี `created_at` และ `updated_at` (ยกเว้นบางกรณีพิเศษ)
- ใช้ประเภท `TIMESTAMPTZ` (TIMESTAMP WITH TIME ZONE)
  - เก็บเวลาในมาตรฐาน UTC
  - ป้องกันปัญหาการแปลง timezone
  - เหมาะสำหรับระบบที่ทำงานในหลายโซนเวลา
- Default value: `NOW()` สำหรับ `created_at` (ตั้งค่าอัตโนมัติเมื่อแทรก)
- Default value: `NOW()` สำหรับ `updated_at` (ต้องอัปเดตด้วย trigger หรือ application logic)

**ตัวอย่าง**:
```sql
-- Standard timestamps
created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

-- Special case: expiration time
expires_at TIMESTAMPTZ NOT NULL,  -- No default, set explicitly

-- Date-only (ไม่ต้องมีเวลา)
visit_date DATE NOT NULL,
```

### 4.1.5 การตั้งชื่อตาม Prisma ORM

ระบบนี้ใช้ **Prisma ORM** ดังนั้นต้องปฏิบัติตามอนุสัญญา:

- **Database Schema**: ใช้ `snake_case` (ตรงกับ PostgreSQL)
- **Prisma Model**: ใช้ `PascalCase` (ตรงกับ TypeScript)
- **@map()**: ทุก model ต้องมี `@@map("table_name")` เพื่อแมปไปยังชื่อตารางจริง
- **@db.*** Attributes**: ระบุประเภทข้อมูล PostgreSQL ที่แน่นอน

**ตัวอย่าง Prisma Schema**:
```prisma
// TypeScript Model ชื่อ PascalCase
model Booking {
  id              String        @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  user_id         String        @db.Uuid          // Foreign Key
  booking_no      String        @unique @db.VarChar(20)
  total_amount    Decimal       @db.Decimal(10, 2)
  status          String?       @default("pending_payment") @db.VarChar(20)
  created_at      DateTime?     @default(now()) @db.Timestamptz(6)
  updated_at      DateTime?     @default(now()) @db.Timestamptz(6)
  
  // Relations
  user            User          @relation(fields: [user_id], references: [id])
  booking_items   BookingItem[]

  // Indexes
  @@index([booking_no], map: "idx_bookings_booking_no")
  @@index([user_id], map: "idx_bookings_user_id")
  @@index([status], map: "idx_bookings_status")
  
  // Map to snake_case table name
  @@map("bookings")
}
```

---

## 4.2 แผนผังความสัมพันธ์ของข้อมูล (ER Diagram)

### 4.2.1 Entities Overview

ระบบจองตั๋วเครื่องเล่น Payap Theme Park ประกอบด้วย **12 entities** หลัก ดังนี้:

| ลำดับ | Entity | ความหมาย | ประเภท |
|------|--------|---------|--------|
| 1 | **User** | บัญชีผู้ใช้ | Core Entity |
| 2 | **Profile** | ข้อมูลโปรไฟล์ผู้ใช้ | Core Entity |
| 3 | **Zone** | พื้นที่/โซนในสวน | Inventory |
| 4 | **Ride** | เครื่องเล่น | Inventory |
| 5 | **RideRound** | รอบเวลาการเล่น | Inventory |
| 6 | **TicketType** | ประเภทตั๋ว | Catalog |
| 7 | **Booking** | การจองตั๋ว | Transaction |
| 8 | **BookingItem** | รายละเอียดตั๋วในการจอง | Transaction Detail |
| 9 | **RideReservation** | การจองเครื่องเล่น | Transaction Detail |
| 10 | **Payment** | บันทึกการชำระเงิน | Transaction |
| 11 | **TicketScan** | บันทึกการสแกนตั๋วที่ประตู | Audit |
| 12 | **OtpRecord** | บันทึก OTP สำหรับการยืนยัน | Security |

### 4.2.2 Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    USER ||--o{ PROFILE : has
    USER ||--o{ BOOKING : "creates"
    USER ||--o{ TICKETSCAN : "scans"
    USER ||--o{ OTPRECORD : "receives"
    
    ZONE ||--o{ RIDE : contains
    RIDE ||--o{ RIDEROUND : "has_multiple"
    
    TICKETTYPE ||--o{ BOOKINGITEM : "used_in"
    
    BOOKING ||--o{ BOOKINGITEM : "contains"
    BOOKING ||--o{ RIDERESERVATION : "includes"
    BOOKING ||--o{ PAYMENT : "has"
    BOOKING ||--o{ TICKETSCAN : "gets_scanned"
    
    RIDEROUND ||--o{ RIDERESERVATION : "booked_for"
```

### 4.2.3 ความสัมพันธ์ละเอียด (Detailed Relationships)

#### **1) User ↔ Profile (1:1)**
```
User (ผู้ใช้) 1──1 Profile (โปรไฟล์)
```
- **ความสัมพันธ์**: One-to-One (1:1)
- **เหตุผล**: Profile เป็นข้อมูลเสริมของ User ที่มีความเชื่อมโยงแน่นหนา ลบ User ต้องลบ Profile ด้วย
- **Foreign Key**: `Profile.id` → `User.id` (PK)
- **ON DELETE**: CASCADE
- **ประโยชน์**: แยกข้อมูล authentication ออกจากข้อมูลโปรไฟล์ (Security Best Practice)

#### **2) Zone ↔ Ride (1:N)**
```
Zone (โซน) 1──* Ride (เครื่องเล่น)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: โซนแต่ละพื้นที่มีเครื่องเล่นหลายตัว เช่น Adventure Zone มี Viking Ship และ Drop Tower
- **Foreign Key**: `Ride.zone_id` → `Zone.id`
- **ON DELETE**: CASCADE (ปิดโซน → เครื่องเล่นทั้งหมดปิด)
- **ตัวอย่าง**:
  - Adventure Zone → {Viking Ship, Drop Tower}
  - Kids Zone 1 → {Carousel, Ball House}

#### **3) Ride ↔ RideRound (1:N)**
```
Ride (เครื่องเล่น) 1──* RideRound (รอบเล่น)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: เครื่องเล่นแต่ละตัวมีหลายรอบในแต่ละวัน เช่น Roller Coaster มีรอบ 09:00, 09:30, 10:00, ...
- **Foreign Key**: `RideRound.ride_id` → `Ride.id`
- **ON DELETE**: CASCADE
- **Constraint**: 
  - `start_time < end_time`
  - `reserved_seats >= 0 AND reserved_seats <= capacity_per_round`
- **ตัวอย่าง**:
  - Roller Coaster → [09:00-09:20, 09:30-09:50, 10:00-10:20, ...]

#### **4) TicketType ↔ BookingItem (1:N)**
```
TicketType (ประเภทตั๋ว) 1──* BookingItem (ไลน์ตั๋ว)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: ประเภทตั๋วหนึ่งสามารถปรากฏในหลายรายการจอง เช่น ตั๋วผู้ใหญ่ 800฿ ปรากฏในการจอง 1000 ครั้ง
- **Foreign Key**: `BookingItem.ticket_type_id` → `TicketType.id`
- **ON DELETE**: NO ACTION (ป้องกันลบประเภทตั๋วที่ยังใช้งาน)
- **ตัวอย่าง TicketType**:
  - General (Adult): 800฿, 12+ ปี
  - Child: 400฿, 3-11 ปี
  - Senior: 400฿, 60+ ปี
  - Infant: Free, <3 ปี

#### **5) User ↔ Booking (1:N)**
```
User (ผู้ใช้) 1──* Booking (การจอง)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: ผู้ใช้แต่ละคนสามารถจองตั๋วได้หลายครั้ง
- **Foreign Key**: `Booking.user_id` → `User.id`
- **ON DELETE**: NO ACTION (เก็บประวัติการจอง)
- **ตัวอย่าง**: User "Somchai" จอง 3 ครั้ง (BK-20260315-001, BK-20260316-001, BK-20260320-001)

#### **6) Booking ↔ BookingItem (1:N)**
```
Booking (การจอง) 1──* BookingItem (ไลน์ตั๋ว)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: การจองหนึ่งครั้งสามารถมีตั๋วหลายประเภท เช่น 2 ใบผู้ใหญ่ + 1 ใบเด็ก
- **Foreign Key**: `BookingItem.booking_id` → `Booking.id`
- **ON DELETE**: CASCADE (ลบการจอง → ลบไลน์ตั๋วด้วย)
- **ตัวอย่าง**:
  ```
  Booking BK-20260315-001
    ├─ BookingItem 1: 2x General (Adult) @ 800฿ = 1,600฿
    └─ BookingItem 2: 1x Child @ 400฿ = 400฿
    └─ Total: 2,000฿
  ```

#### **7) Booking ↔ RideReservation (1:N)**
```
Booking (การจอง) 1──* RideReservation (การจองเครื่อง)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: การจองหนึ่งครั้งสามารถจองเครื่องเล่นได้หลายรอบ เช่น Roller Coaster 2 รอบ
- **Foreign Key**: `RideReservation.booking_id` → `Booking.id`
- **ON DELETE**: CASCADE
- **ตัวอย่าง**:
  ```
  Booking BK-20260315-001
    ├─ RideReservation 1: Roller Coaster 09:00 (2 seats)
    └─ RideReservation 2: Roller Coaster 09:30 (1 seat)
  ```

#### **8) RideRound ↔ RideReservation (1:N)**
```
RideRound (รอบเล่น) 1──* RideReservation (การจองเครื่อง)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: รอบเล่นแต่ละรอบสามารถจองได้หลายครั้ง
- **Foreign Key**: `RideReservation.ride_round_id` → `RideRound.id`
- **ON DELETE**: NO ACTION
- **Critical Constraint** (Seat Capacity):
  ```sql
  SUM(ride_reservations.seats WHERE ride_round_id = X) <= ride_rounds.capacity_per_round
  ```
  ใช้ `SELECT ... FOR UPDATE` ในการทำธุรกรรม (atomic transaction)
- **ตัวอย่าง**:
  ```
  RideRound (Roller Coaster 09:00)
    ├─ RideReservation 1: 2 seats (from BK-20260315-001)
    ├─ RideReservation 2: 3 seats (from BK-20260315-002)
    └─ RideReservation 3: 1 seat (from BK-20260315-003)
    Total reserved: 6 seats (Capacity: 20)
  ```

#### **9) Booking ↔ Payment (1:N)**
```
Booking (การจอง) 1──* Payment (การชำระเงิน)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: การจองอาจมีการชำระเงินหลายครั้ง (retry, split payment)
- **Foreign Key**: `Payment.booking_id` → `Booking.id`
- **ON DELETE**: CASCADE
- **Status**:
  - `pending`: กำลังรอการชำระเงิน
  - `success`: ชำระสำเร็จ
  - `failed`: ล้มเหลว
- **ตัวอย่าง**:
  ```
  Booking BK-20260315-001 (Total: 2,000฿)
    ├─ Payment 1: 2,000฿ @ 15:30 → failed
    └─ Payment 2: 2,000฿ @ 15:45 → success
  ```

#### **10) Booking ↔ TicketScan (1:N)**
```
Booking (การจอง) 1──* TicketScan (การสแกนตั๋ว)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: ตั๋วหนึ่งใบอาจสแกนได้ 1 ครั้ง (ตั้งชื่อ) หรือ 0 ครั้ง (ยังไม่ใช้)
- **Foreign Key**: `TicketScan.booking_id` → `Booking.id`
- **ON DELETE**: NO ACTION (เก็บประวัติการสแกน)
- **ตัวอย่าง**:
  ```
  Booking BK-20260315-001
    └─ TicketScan 1: @ 2026-03-15 09:15 by Staff "Niran" → valid
  ```

#### **11) User ↔ TicketScan (1:N)**
```
User (Staff) 1──* TicketScan (การสแกน)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: Staff ตรวจสแกนตั๋วได้หลายครั้ง
- **Foreign Key**: `TicketScan.staff_id` → `User.id`
- **ON DELETE**: SET NULL (หากลบ Staff ข้อมูลการสแกนยังคงเก็บไว้)
- **Constraint**: `User.role = 'staff' OR User.role = 'admin'`

#### **12) User ↔ OtpRecord (1:N)**
```
User (ผู้ใช้) 1──* OtpRecord (บันทึก OTP)
```
- **ความสัมพันธ์**: One-to-Many (1:N)
- **เหตุผล**: ผู้ใช้ขอ OTP ได้หลายครั้ง (เข้าสู่ระบบหลายครั้ง, ลืม OTP, ฯลฯ)
- **Foreign Key**: `OtpRecord.user_id` → `User.id`
- **ON DELETE**: CASCADE (ลบ User → ลบ OTP ด้วย)
- **Time Constraint**: `expires_at >= NOW()` (filter OTP ที่ยังไม่หมดอายุ)
- **ตัวอย่าง**:
  ```
  User "somchai@example.com"
    ├─ OtpRecord 1: OTP-REF-1001 (expired)
    └─ OtpRecord 2: OTP-REF-1002 (active, expires 14:35)
  ```

### 4.2.4 Entity Relationship Summary Matrix

| Entity A | Rel. | Entity B | ON DELETE A | ON DELETE B | ยังคง เบ็ต |
|----------|------|----------|-----------|-----------|----------|
| User | 1:1 | Profile | - | CASCADE | ✓ |
| Zone | 1:N | Ride | - | CASCADE | ✓ |
| Ride | 1:N | RideRound | - | CASCADE | ✓ |
| TicketType | 1:N | BookingItem | - | NO ACTION | ✓ |
| User | 1:N | Booking | - | NO ACTION | ✓ |
| Booking | 1:N | BookingItem | - | CASCADE | ✓ |
| Booking | 1:N | RideReservation | - | CASCADE | ✓ |
| RideRound | 1:N | RideReservation | - | NO ACTION | ✓ |
| Booking | 1:N | Payment | - | CASCADE | ✓ |
| Booking | 1:N | TicketScan | - | NO ACTION | ✓ |
| User (Staff) | 1:N | TicketScan | - | SET NULL | ✓ |
| User | 1:N | OtpRecord | - | CASCADE | ✓ |

---

## 4.3 โครงสร้างฐานข้อมูล (Data Dictionary)

### 4.3.1 ตาราง: **users** (ผู้ใช้งาน)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับผู้ใช้ |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | - | Email ใช้สำหรับ login |
| `encrypted_password` | VARCHAR(255) | NOT NULL | - | Bcrypt hashed password |
| `role` | VARCHAR(20) | - | 'member' | Role: member / staff / admin |
| `status` | VARCHAR(20) | - | 'active' | สถานะ: active / inactive / suspended |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create account |
| `last_sign_in_at` | TIMESTAMPTZ | - | NULL | วันเวลา login ล่าสุด |

**Index**:
- PRIMARY KEY: `id`
- UNIQUE: `email`

**ตัวอย่างข้อมูล**:
```
id: 550e8400-e29b-41d4-a716-446655440000
email: somchai@example.com
encrypted_password: $2b$12$...hashed...
role: member
status: active
created_at: 2026-03-01 10:30:00+07:00
last_sign_in_at: 2026-03-15 14:22:00+07:00
```

---

### 4.3.2 ตาราง: **profiles** (โปรไฟล์ผู้ใช้)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK, FK → users.id | - | User ID (references users) |
| `first_name` | VARCHAR(100) | - | NULL | ชื่อจริง |
| `last_name` | VARCHAR(100) | - | NULL | นามสกุล |
| `citizen_id` | VARCHAR(13) | - | NULL | เลขประจำตัวประชาชน (KYC verification) |
| `phone_number` | VARCHAR(20) | - | NULL | เบอร์โทรศัพท์ |
| `address` | TEXT | - | NULL | ที่อยู่ |
| `line_id` | VARCHAR(100) | - | NULL | LINE ID สำหรับการติดต่อ |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create profile |
| `updated_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา update profile ล่าสุด |

**Constraint**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `id` → `users(id)` ON DELETE CASCADE
- UNIQUE NULLABLE: `citizen_id` (ถ้ากรอก ต้องไม่ซ้ำกัน)
- CHECK: `citizen_id IS NULL OR LENGTH(citizen_id) = 13`

**Index**:
- PRIMARY KEY: `id`
- UNIQUE: `citizen_id` (ถ้าไม่ null)

**ตัวอย่างข้อมูล**:
```
id: 550e8400-e29b-41d4-a716-446655440000
first_name: สมชาย
last_name: ใจดี
citizen_id: 1234567890123
phone_number: 08x-xxx-xxxx
address: 123 ถนนสุขุมวิท ปทุมธานี
line_id: somchai123
created_at: 2026-03-01 10:30:00+07:00
updated_at: 2026-03-15 14:22:00+07:00
```

---

### 4.3.3 ตาราง: **zones** (พื้นที่/โซน)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับโซน |
| `name` | VARCHAR(100) | NOT NULL | - | ชื่อโซน เช่น "Adventure Zone" |
| `description` | TEXT | - | NULL | คำบรรยายโซน |
| `image_url` | VARCHAR(500) | - | NULL | URL รูปภาพโซน (CDN) |
| `status` | VARCHAR(20) | - | 'open' | สถานะ: open / closed |
| `price` | DECIMAL(10,2) | - | 0.00 | ราคาเข้าโซนพิเศษ (0 = general admission) |
| `open_time` | VARCHAR(10) | - | '09:00' | เวลาเปิด (HH:MM) |
| `close_time` | VARCHAR(10) | - | '18:00' | เวลาปิด (HH:MM) |
| `model_url` | VARCHAR(500) | - | NULL | URL 3D model ของโซน |
| `color` | VARCHAR(20) | - | '#3b82f6' | สีโซนในแผนที่ 3D |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create zone |
| `updated_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา update zone ล่าสุด |

**Index**:
- PRIMARY KEY: `id`
- REGULAR: `status` (filter by status)

**ตัวอย่างข้อมูล**:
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

### 4.3.4 ตาราง: **rides** (เครื่องเล่น)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับเครื่องเล่น |
| `zone_id` | UUID | FK → zones.id, NOT NULL | - | Zone ที่เครื่องเล่นนี้อยู่ |
| `name` | VARCHAR(100) | NOT NULL | - | ชื่อเครื่องเล่น เช่น "Roller Coaster" |
| `description` | TEXT | - | NULL | คำบรรยายเครื่องเล่น |
| `extra_price` | DECIMAL(10,2) | - | 0.00 | ราคาเพิ่มเติม (นอกจากค่าเข้าสวน) |
| `capacity_per_round` | INT | - | 0 | ที่นั่งต่อรอบ (0 = unlimited) |
| `duration` | VARCHAR(50) | - | NULL | ระยะเวลาการเล่น เช่น "20 min" |
| `status` | VARCHAR(20) | - | 'active' | สถานะ: active / inactive / maintenance |
| `model_3d_url` | VARCHAR(500) | - | NULL | URL 3D model ของเครื่องเล่น (CDN) |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create ride |
| `updated_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา update ride ล่าสุด |

**Constraint**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `zone_id` → `zones(id)` ON DELETE CASCADE
- CHECK: `capacity_per_round >= 0 AND extra_price >= 0`

**Index**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `zone_id`
- REGULAR: `status` (filter by status)

**ตัวอย่างข้อมูล**:
```
id: 750e8400-e29b-41d4-a716-446655440002
zone_id: 650e8400-e29b-41d4-a716-446655440001
name: Roller Coaster
description: เครื่องเล่นสุดระทึก สำหรับผู้ที่มีความกล้า
extra_price: 300.00
capacity_per_round: 20
duration: 2 min 15 sec
status: active
model_3d_url: https://cdn.payappark.com/3d/roller-coaster.glb
created_at: 2026-01-01 00:00:00+07:00
updated_at: 2026-03-15 00:00:00+07:00
```

**ประเภทเครื่องเล่น**:
- **General Admission** (ไม่จองรอบ): extra_price = 0, capacity_per_round = 0
- **Reservation Required** (จองรอบ): extra_price = 300, capacity_per_round = 20

---

### 4.3.5 ตาราง: **ride_rounds** (รอบการเล่น)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับรอบ |
| `ride_id` | UUID | FK → rides.id, NOT NULL | - | เครื่องเล่นที่รอบนี้เป็นของ |
| `start_time` | TIMESTAMPTZ | NOT NULL | - | เวลาเริ่มรอบ |
| `end_time` | TIMESTAMPTZ | NOT NULL | - | เวลาสิ้นสุดรอบ |
| `reserved_seats` | INT | - | 0 | **MUTEX Field**: จำนวนที่นั่งที่จองแล้ว |
| `status` | VARCHAR(20) | - | 'scheduled' | สถานะ: scheduled / in_progress / completed / cancelled |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create round |
| `updated_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา update round ล่าสุด |

**Constraint**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `ride_id` → `rides(id)` ON DELETE CASCADE
- CHECK: `start_time < end_time`
- CHECK: `reserved_seats >= 0`

**Index**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `ride_id`
- REGULAR: `start_time` (query rides at specific time)
- REGULAR: `status` (filter by status)

**⚠️ CRITICAL - Concurrency Control**:
- **MUST use `SELECT ... FOR UPDATE`** ในการจองเก้าอี้
- Backend MUST execute atomic transaction:
  ```sql
  BEGIN;
  SELECT reserved_seats, capacity_per_round FROM rides 
  WHERE id = ride_id FOR UPDATE;
  -- Check: reserved_seats + request <= capacity_per_round
  UPDATE ride_rounds 
  SET reserved_seats = reserved_seats + ? 
  WHERE id = ride_round_id;
  INSERT INTO ride_reservations (...);
  COMMIT;
  ```

**ตัวอย่างข้อมูล**:
```
id: 850e8400-e29b-41d4-a716-446655440003
ride_id: 750e8400-e29b-41d4-a716-446655440002
start_time: 2026-03-15 09:00:00+07:00
end_time: 2026-03-15 09:20:00+07:00
reserved_seats: 12
status: scheduled
created_at: 2026-03-01 10:00:00+07:00
updated_at: 2026-03-15 08:45:00+07:00
```

---

### 4.3.6 ตาราง: **ticket_types** (ประเภทตั๋ว)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับประเภทตั๋ว |
| `name` | VARCHAR(50) | NOT NULL | - | ชื่อประเภท เช่น "General (Adult)" |
| `price` | DECIMAL(10,2) | NOT NULL | - | ราคาตั๋ว |
| `min_age` | INT | - | NULL | อายุต่ำสุด |
| `max_age` | INT | - | NULL | อายุสูงสุด |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create type |
| `updated_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา update type ล่าสุด |

**Constraint**:
- PRIMARY KEY: `id`
- CHECK: `price >= 0 AND (min_age IS NULL OR max_age IS NULL OR min_age <= max_age)`

**ตัวอย่างข้อมูล**:
```
id: 950e8400-e29b-41d4-a716-446655440004
name: General (Adult)
price: 800.00
min_age: 12
max_age: NULL

id: 950e8400-e29b-41d4-a716-446655440005
name: Child
price: 400.00
min_age: 3
max_age: 11

id: 950e8400-e29b-41d4-a716-446655440006
name: Senior
price: 400.00
min_age: 60
max_age: NULL

id: 950e8400-e29b-41d4-a716-446655440007
name: Infant
price: 0.00
min_age: 0
max_age: 2
```

---

### 4.3.7 ตาราง: **bookings** (การจองตั๋ว)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับการจอง |
| `user_id` | UUID | FK → users.id, NOT NULL | - | ผู้ที่ทำการจอง |
| `booking_no` | VARCHAR(20) | UNIQUE, NOT NULL | - | เลขที่อ้างอิง เช่น "BK-20260315-001" |
| `total_amount` | DECIMAL(10,2) | NOT NULL | - | ยอดรวมที่ต้องชำระ |
| `status` | VARCHAR(20) | - | 'pending_payment' | สถานะ: pending_payment / paid / used / cancelled / expired |
| `payment_method` | VARCHAR(20) | - | NULL | วิธีชำระเงิน เช่น "promptpay" |
| `payment_proof_url` | VARCHAR(500) | - | NULL | URL สลิปการโอนเงิน |
| `qr_code_token` | VARCHAR(2000) | - | NULL | JWT token สำหรับตั๋ว QR |
| `visit_date` | DATE | NOT NULL | - | วันที่ที่ตั๋วสามารถใช้ได้ |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create booking |
| `updated_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา update booking ล่าสุด |

**Constraint**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `user_id` → `users(id)` ON DELETE NO ACTION
- UNIQUE: `booking_no`
- CHECK: `total_amount >= 0 AND visit_date >= CURRENT_DATE`

**Index**:
- PRIMARY KEY: `id`
- UNIQUE: `booking_no` (fast lookup by reference number)
- FOREIGN KEY: `user_id` (join with users)
- REGULAR: `status` (filter by payment status)
- REGULAR: `visit_date` (find bookings for specific date)

**Status Transition**:
```
pending_payment  →  paid  →  used (after scan)
         ↓                      
      cancelled  ←  expired
```

**ตัวอย่างข้อมูล**:
```
id: a50e8400-e29b-41d4-a716-446655440008
user_id: 550e8400-e29b-41d4-a716-446655440000
booking_no: BK-20260315-001
total_amount: 2000.00
status: paid
payment_method: promptpay
payment_proof_url: https://cdn.payappark.com/receipts/BK-20260315-001.jpg
qr_code_token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
visit_date: 2026-03-15
created_at: 2026-03-15 13:00:00+07:00
updated_at: 2026-03-15 13:45:00+07:00
```

---

### 4.3.8 ตาราง: **booking_items** (รายละเอียดตั๋วในการจอง)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับรายการ |
| `booking_id` | UUID | FK → bookings.id, NOT NULL | - | การจองที่รายการนี้เป็นส่วนหนึ่ง |
| `ticket_type_id` | UUID | FK → ticket_types.id, NOT NULL | - | ประเภทตั๋ว |
| `quantity` | INT | NOT NULL | - | จำนวนตั๋วในประเภทนี้ |
| `unit_price` | DECIMAL(10,2) | NOT NULL | - | ราคาต่อใบ (snapshot at booking time) |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create item |

**Constraint**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `booking_id` → `bookings(id)` ON DELETE CASCADE
- FOREIGN KEY: `ticket_type_id` → `ticket_types(id)` ON DELETE NO ACTION
- CHECK: `quantity > 0 AND unit_price >= 0`

**Index**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `booking_id` (fast lookup)
- FOREIGN KEY: `ticket_type_id`

**ตัวอย่างข้อมูล**:
```
Booking: BK-20260315-001 (Total: 2,000฿)

id: b50e8400-e29b-41d4-a716-446655440009
booking_id: a50e8400-e29b-41d4-a716-446655440008
ticket_type_id: 950e8400-e29b-41d4-a716-446655440004
quantity: 2
unit_price: 800.00
subtotal: 1600.00
created_at: 2026-03-15 13:00:00+07:00

id: b50e8400-e29b-41d4-a716-446655440010
booking_id: a50e8400-e29b-41d4-a716-446655440008
ticket_type_id: 950e8400-e29b-41d4-a716-446655440005
quantity: 1
unit_price: 400.00
subtotal: 400.00
created_at: 2026-03-15 13:00:00+07:00
```

---

### 4.3.9 ตาราง: **ride_reservations** (การจองเครื่องเล่น)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับการจองเครื่อง |
| `booking_id` | UUID | FK → bookings.id, NOT NULL | - | การจองที่ใช้ในการจองเครื่อง |
| `ride_round_id` | UUID | FK → ride_rounds.id, NOT NULL | - | รอบเวลาที่จอง |
| `seats` | INT | NOT NULL | - | จำนวนที่นั่งที่จอง |
| `status` | VARCHAR(20) | - | 'confirmed' | สถานะ: confirmed / cancelled |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create reservation |
| `updated_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา update reservation ล่าสุด |

**Constraint**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `booking_id` → `bookings(id)` ON DELETE CASCADE
- FOREIGN KEY: `ride_round_id` → `ride_rounds(id)` ON DELETE NO ACTION
- CHECK: `seats > 0`

**Index**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `booking_id`
- FOREIGN KEY: `ride_round_id`

**ตัวอย่างข้อมูล**:
```
id: c50e8400-e29b-41d4-a716-446655440011
booking_id: a50e8400-e29b-41d4-a716-446655440008
ride_round_id: 850e8400-e29b-41d4-a716-446655440003
seats: 2
status: confirmed
created_at: 2026-03-15 13:00:00+07:00
updated_at: 2026-03-15 13:00:00+07:00
```

---

### 4.3.10 ตาราง: **payments** (บันทึกการชำระเงิน)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับบันทึกการชำระ |
| `booking_id` | UUID | FK → bookings.id, NOT NULL | - | การจองที่เกี่ยวข้อง |
| `transaction_id` | VARCHAR(100) | UNIQUE, NOT NULL | - | ID จากแพลตฟอร์มชำระเงิน (Omise) |
| `amount` | DECIMAL(10,2) | NOT NULL | - | ยอดเงินที่ชำระ |
| `status` | VARCHAR(20) | - | 'pending' | สถานะ: pending / success / failed |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลา create payment record |

**Constraint**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `booking_id` → `bookings(id)` ON DELETE CASCADE
- UNIQUE: `transaction_id` (prevent duplicate processing)
- CHECK: `amount >= 0`

**Index**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `booking_id`
- UNIQUE: `transaction_id` (webhook lookup)

**ตัวอย่างข้อมูล**:
```
id: d50e8400-e29b-41d4-a716-446655440012
booking_id: a50e8400-e29b-41d4-a716-446655440008
transaction_id: omise_chg_4yq...
amount: 2000.00
status: success
created_at: 2026-03-15 13:45:00+07:00
```

---

### 4.3.11 ตาราง: **ticket_scans** (บันทึกการสแกนตั๋ว)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับบันทึกการสแกน |
| `booking_id` | UUID | FK → bookings.id, NOT NULL | - | การจองที่ถูกสแกน |
| `staff_id` | UUID | FK → users.id, NOT NULL | - | Staff ที่ทำการสแกน |
| `result` | VARCHAR(20) | NOT NULL | - | ผลการสแกน: valid / already_used / expired / invalid |
| `scanned_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลาการสแกน |

**Constraint**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `booking_id` → `bookings(id)` ON DELETE NO ACTION
- FOREIGN KEY: `staff_id` → `users(id)` ON DELETE SET NULL
- CHECK: `result IN ('valid', 'already_used', 'expired', 'invalid')`

**Index**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `booking_id`
- FOREIGN KEY: `staff_id`
- REGULAR: `scanned_at` (audit trail, time-range queries)

**Audit Purpose**:
- ติดตามการใช้ตั๋ว
- ตรวจสอบการสแกนซ้ำ
- รายงานสถิติการเข้าใจ

**ตัวอย่างข้อมูล**:
```
id: e50e8400-e29b-41d4-a716-446655440013
booking_id: a50e8400-e29b-41d4-a716-446655440008
staff_id: f50e8400-e29b-41d4-a716-446655440014
result: valid
scanned_at: 2026-03-15 09:15:00+07:00
```

---

### 4.3.12 ตาราง: **otp_records** (บันทึก OTP)

| Column | Type | Constraint | Default | Description |
|--------|------|-----------|---------|-------------|
| `id` | UUID | PK | gen_random_uuid() | Unique identifier สำหรับ OTP record |
| `user_id` | UUID | FK → users.id, NOT NULL | - | ผู้ใช้ที่ขอ OTP |
| `email` | VARCHAR(255) | NOT NULL | - | Email ที่ส่ง OTP ไป |
| `otp_hash` | VARCHAR(255) | NOT NULL | - | Bcrypt hash ของ OTP code (ไม่เก็บ plaintext) |
| `otp_ref` | VARCHAR(20) | UNIQUE, NOT NULL | - | Reference code ที่แสดงให้ผู้ใช้ (เช่น "OTP-REF-001") |
| `attempts` | INT | - | 0 | จำนวนครั้งที่พยายาม verify ที่ผิดพลาด |
| `expires_at` | TIMESTAMPTZ | NOT NULL | - | เวลาหมดอายุ OTP (created_at + 5 min) |
| `created_at` | TIMESTAMPTZ | NOT NULL | NOW() | วันเวลาสร้าง OTP |

**Constraint**:
- PRIMARY KEY: `id`
- FOREIGN KEY: `user_id` → `users(id)` ON DELETE CASCADE
- UNIQUE: `otp_ref`
- CHECK: `attempts >= 0 AND expires_at > created_at`

**Index**:
- PRIMARY KEY: `id`
- UNIQUE: `otp_ref` (lookup by reference)
- FOREIGN KEY: `user_id`
- REGULAR: `expires_at` (cleanup expired OTPs)

**Security Notes**:
- **Never store plaintext OTP** → Bcrypt hash ด้วย
- **OTP expires in 5 minutes** → ต้องมี job cleanup
- **Max 5 failed attempts** → lock out for 15 minutes
- **Rate limiting** → 3 OTP requests per 5 minutes per email

**ตัวอย่างข้อมูล**:
```
id: f50e8400-e29b-41d4-a716-446655440015
user_id: 550e8400-e29b-41d4-a716-446655440000
email: somchai@example.com
otp_hash: $2b$12$...bcrypt_hash...
otp_ref: OTP-REF-1001
attempts: 0
expires_at: 2026-03-15 14:35:00+07:00
created_at: 2026-03-15 14:30:00+07:00
```

---

## 4.4 สรุปจำนวน Records และ Storage Estimation

### 4.4.1 Expected Data Volume (ตามระดับการใช้งาน)

| Table | Est. Records (ปี 1) | Size per Record | Est. Total Size |
|-------|---------------------|-----------------|-----------------|
| users | 10,000 | 200 bytes | 2 MB |
| profiles | 10,000 | 300 bytes | 3 MB |
| zones | 7 | 500 bytes | 3.5 KB |
| rides | 15 | 500 bytes | 7.5 KB |
| ride_rounds | 15,000 (30 min intervals) | 100 bytes | 1.5 MB |
| ticket_types | 4 | 200 bytes | 800 bytes |
| bookings | 50,000 | 300 bytes | 15 MB |
| booking_items | 75,000 (avg 1.5 items/booking) | 80 bytes | 6 MB |
| ride_reservations | 25,000 (50% bookings) | 100 bytes | 2.5 MB |
| payments | 60,000 (include retries) | 150 bytes | 9 MB |
| ticket_scans | 45,000 (90% usage) | 100 bytes | 4.5 MB |
| otp_records | 100,000 (cleanup after 5 min) | 200 bytes | 20 MB |
| **TOTAL** | | | **~63.5 MB** |

### 4.4.2 Growth Projection

- **Year 1**: 63.5 MB (conservative estimate)
- **Year 2**: ~300 MB (5x growth, seasonal increase)
- **Year 3**: ~1.5 GB (scalability threshold)

**Recommendation**: 
- Implement **data archival** ของ OTP records หลังจาก 30 วัน
- Archive closed bookings > 1 ปี
- Keep recent 6 months of ticket_scans อย่างแอคทีฟ

---

## 4.5 Backup & Disaster Recovery Strategy

### 4.5.1 Backup Policy

| Item | Strategy | Frequency | Retention | Recovery Time |
|------|----------|-----------|-----------|----------------|
| **PostgreSQL Database** | Automated WAL + Full snapshots | Hourly | 30 days | < 1 hour |
| **CDN Assets** (3D models, images) | Cloud Storage replication | Daily | 90 days | < 5 min |
| **Secrets** (JWT keys, passwords) | Encrypted vault backup | Daily | 365 days | Manual |

### 4.5.2 Recovery Procedures

- **Partial data loss**: Restore from latest snapshot (< 1 hour old)
- **Full database loss**: Recover from 30-day archive
- **CDN loss**: Rebuild from backup storage
- **RTO (Recovery Time Objective)**: 1-2 hours
- **RPO (Recovery Point Objective)**: 1 hour

---

## 4.6 Data Privacy & Security Compliance

### 4.6.1 Personal Data Protection (PDPA - Thailand)

ฐานข้อมูลนี้เก็บข้อมูลส่วนบุคคลตามกฎหมาย PDPA ของประเทศไทย:

| ข้อมูล | ฟิลด์ | ระดับความเป็นส่วนตัว | การคุ้มครอง |
|--------|------|-----------------|-----------|
| Email | users.email | สูง | Unique + Bcrypt hash password |
| ชื่อ-นามสกุล | profiles.first_name, last_name | สูง | Encrypted in transit (HTTPS) |
| เลขประจำตัว | profiles.citizen_id | สูงมาก | Encrypted at rest (Supabase) |
| เบอร์โทร | profiles.phone_number | สูง | Encrypted at rest |
| ที่อยู่ | profiles.address | สูง | Encrypted at rest |

### 4.6.2 Data Retention Policy

| ข้อมูล | ระยะเวลาเก็บ | เหตุผล |
|--------|-----------|--------|
| users / profiles | ตราบเท่าที่ account active | บัญชีผู้ใช้ |
| bookings / payments | 7 ปี | Tax compliance (Thailand) |
| ticket_scans | 1 ปี | Audit trail + compliance |
| otp_records | 30 วัน | Security, then delete |

### 4.6.3 Encryption Standards

- **In Transit**: TLS 1.3 (HTTPS) บังคับใช้ทั้งหมด
- **At Rest**: Supabase native encryption + field-level encryption สำหรับ sensitive data
- **Passwords**: Bcrypt with salt (cost = 12)
- **OTP**: Bcrypt hash (never store plaintext)
- **JWT Tokens**: HMAC-SHA256 with strong secret (> 32 bytes)

---

## 4.7 Database Performance Optimization

### 4.7.1 Query Optimization Guidelines

1. **Always use indexes** สำหรับ:
   - Foreign keys
   - WHERE clause columns
   - ORDER BY / GROUP BY columns
   - Unique constraints

2. **Compound indexes** สำหรับ queries ที่มี multiple conditions:
   ```sql
   -- Example: bookings.status + bookings.visit_date
   CREATE INDEX idx_bookings_status_visit_date 
   ON bookings(status, visit_date DESC);
   ```

3. **Avoid N+1 queries** ใน ORM (Prisma):
   ```typescript
   // Good: eager loading
   const bookings = await prisma.booking.findMany({
     include: { booking_items: true, payments: true }
   });
   
   // Bad: triggers multiple queries
   const bookings = await prisma.booking.findMany();
   bookings.forEach(b => b.booking_items); // N queries!
   ```

4. **Partial indexes** สำหรับ filtered data:
   ```sql
   CREATE INDEX idx_bookings_paid 
   ON bookings(id) 
   WHERE status = 'paid';
   ```

### 4.7.2 Connection Pooling

- **Max connections**: 20 (Supabase free tier)
- **Connection pool**: PgBouncer (Supabase)
- **Idle timeout**: 60 seconds
- **Monitor**: Alert if pool exhausted

---

## 4.8 Conclusion

ระบบฐานข้อมูล Payap Theme Park ออกแบบให้:
- ✅ **Scalable**: UUID primary keys, proper indexing
- ✅ **Secure**: Bcrypt hashing, HTTPS, PDPA compliance
- ✅ **Reliable**: Referential integrity, transaction support
- ✅ **Maintainable**: Consistent naming, clear relationships
- ✅ **Auditable**: ticket_scans, otp_records for compliance

ทุกตารางเก็บ `created_at` และ `updated_at` เพื่อให้สามารถติดตาม data lineage ได้ ขณะที่ Concurrency Control ใช้ `SELECT ... FOR UPDATE` เพื่อป้องกันแข่งขันในการจองเก้าอี้เครื่องเล่น
