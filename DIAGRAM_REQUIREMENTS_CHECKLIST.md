# 📋 Diagram Requirements Checklist

> **บอกรายละเอียดว่าแต่ละ Diagram ควรมี "ข้อมูล" อะไรบ้าง**

---

## 🎯 Diagram 1: DATABASE_ER_DIAGRAM.drawio

### ✅ ต้องมี (Critical)
- [x] **12 Tables** ทั้งหมด
  - [x] users
  - [x] profiles
  - [x] zones
  - [x] rides
  - [x] ride_rounds
  - [x] ticket_types
  - [x] bookings
  - [x] booking_items
  - [x] ride_reservations
  - [x] payments
  - [x] ticket_scans
  - [x] otp_records

- [x] **Column Names & Data Types** สำหรับแต่ละตาราง
  - [x] ชื่อคอลัมน์ (column names)
  - [x] ประเภทข้อมูล (UUID, VARCHAR, INT, TIMESTAMPTZ ฯลฯ)
  - [x] Constraints (PK, FK, UNIQUE, NOT NULL)

- [x] **12 Relationships** พร้อม Cardinality
  - [x] User ↔ Profile (1:1)
  - [x] User ↔ Booking (1:N)
  - [x] User ↔ TicketScan (1:N)
  - [x] User ↔ OtpRecord (1:N)
  - [x] Zone ↔ Ride (1:N)
  - [x] Ride ↔ RideRound (1:N)
  - [x] TicketType ↔ BookingItem (1:N)
  - [x] Booking ↔ BookingItem (1:N) - **CASCADE**
  - [x] Booking ↔ RideReservation (1:N) - **CASCADE**
  - [x] Booking ↔ Payment (1:N) - **CASCADE**
  - [x] Booking ↔ TicketScan (1:N)
  - [x] RideRound ↔ RideReservation (1:N)

### 📌 ต้องเพิ่ม / ตรวจสอบ

- [ ] **Legend/Key** ที่อธิบาย:
  - Symbols: PK (Primary Key), FK (Foreign Key), UQ (Unique), IDX (Indexed)
  - Colors: ตีความความหมาย (Auth layer, Inventory layer, Transaction layer ฯลฯ)
  
- [ ] **Color Coding by Layer**:
  - 🔵 **Blue**: Authentication (users, profiles, otp_records)
  - 🟢 **Green**: Inventory (zones, rides, ride_rounds)
  - 🟡 **Yellow**: Ticketing (ticket_types)
  - 🔴 **Red**: Transactions (bookings, booking_items, ride_reservations, payments)
  - 🟣 **Purple**: Audit (ticket_scans)

- [ ] **Index Markers**: 
  - ทุก FK ต้องมี index (ทำเครื่องหมาย [IDX])
  - booking_no, email, transaction_id ต้องทำเครื่องหมาย [UQ-IDX]

- [ ] **CRITICAL Constraint Notation**:
  - ⚠️ ride_rounds.reserved_seats (MUTEX field)
  - ⚠️ SELECT...FOR UPDATE required for booking logic

- [ ] **Table Statistics** (Optional but nice):
  - Est. Records: 50,000+ bookings/year
  - Key Fields: booking_no format "BK-YYYYMMDD-NNN"

---

## 🎯 Diagram 2: BOOKING_FLOW_DIAGRAM.drawio

### ✅ ต้องมี (Critical)

- [x] **6 Sequential Steps** ของ Booking Process
  - [x] **Step 1**: CREATE Booking
    - SQL: `INSERT INTO bookings (user_id, booking_no, total_price, status, visit_date) VALUES (...)`
  
  - [x] **Step 2**: INSERT BookingItems
    - SQL: `INSERT INTO booking_items (booking_id, ticket_type_id, quantity, unit_price) VALUES (...)`
  
  - [x] **Step 3**: CRITICAL - Reserve Seats (WITH LOCK)
    - SQL: `SELECT * FROM ride_rounds WHERE id = ? FOR UPDATE`
    - SQL: Check: `SUM(reserved_seats) + new_seats <= capacity_per_round`
    - SQL: `UPDATE ride_rounds SET reserved_seats = reserved_seats + ? WHERE id = ?`
    - SQL: `INSERT INTO ride_reservations (booking_id, ride_round_id, seats) VALUES (...)`
  
  - [x] **Step 4**: Generate Payment Record
    - SQL: `INSERT INTO payments (booking_id, amount, status, transaction_id) VALUES (...)`
  
  - [x] **Step 5**: External Payment Gateway
    - External call: POST to Omise/Stripe API
    - Status: pending → success/failed
  
  - [x] **Step 6**: Update Booking Status
    - SQL: `UPDATE bookings SET status = 'paid' WHERE id = ? AND status = 'pending_payment'`
    - SQL: `UPDATE payments SET status = 'success' WHERE transaction_id = ?`

- [x] **Concurrency Control** (Highlighted in RED)
  - ⚠️ Explain: Why Step 3 needs `SELECT...FOR UPDATE`
  - ⚠️ Explain: Race condition scenario (2 users booking same seat)
  - ⚠️ Explain: Lock duration

- [x] **Status Transitions** shown
  - Booking: pending_payment → paid → used
  - Payment: pending → success (or failed → retry)
  - RideRound: scheduled → in_progress → completed

- [x] **Timing & Performance**
  - Step 1-2: ~50ms (local DB)
  - Step 3: ~100ms (lock + capacity check)
  - Step 4: ~30ms (local DB)
  - Step 5: ~2000ms (external API)
  - Step 6: ~40ms (local DB)
  - **Total**: ~2.2 seconds average

### 📌 ต้องเพิ่ม / ตรวจสอบ

- [ ] **Error Handling Paths**:
  - What if Step 5 fails? → Mark payment as 'failed', stay in 'pending_payment'
  - What if Step 3 fails (seats full)? → Reject booking with error code
  - Retry logic: Up to 3 times with exponential backoff

- [ ] **QR Code Generation** (6-step sub-flow):
  - After Step 6 (paid status)
  - Step 6a: Generate unique token
  - Step 6b: Create QR code image
  - Step 6c: Store QR in ticket_scans with status='pending'
  - Step 6d: Send QR to user email/SMS
  - Step 6e: User prints/screenshots QR
  - Step 6f: At gate: Scan QR → Update ticket_scans.result='valid'

- [ ] **Database Constraints** annotated:
  - booking_no UNIQUE: "BK-YYYYMMDD-NNN" auto-generate
  - booking.total_price > 0
  - ride_reservations.seats > 0 AND <= capacity_per_round
  - payment.amount == booking.total_price

- [ ] **Atomic Transaction Boundaries**:
  - BEGIN TRANSACTION at Step 1
  - Checkpoint after Step 2 (can still rollback)
  - CRITICAL LOCK at Step 3 (SELECT...FOR UPDATE)
  - COMMIT after Step 6

- [ ] **Concurrency Collision Example**:
  ```
  Timeline:
  T0: User A & B both start booking same ride_round (5 seats left)
  T1: User A locks ride_round (SELECT...FOR UPDATE)
  T2: User B waits on lock
  T3: User A books 3 seats (lock held)
  T4: User A releases lock (COMMIT)
  T5: User B acquires lock
  T6: User B tries 4 seats → FAIL (only 2 left, capacity 20 full)
  T7: User B rolls back or tries different time slot
  ```

---

## 🎯 Diagram 3: DATABASE_SCHEMA_LAYERS.drawio

### ✅ ต้องมี (Critical)

- [x] **5 Logical Layers** properly separated
  - [x] **Layer 1 - Authentication & User**
    - Tables: users, profiles, otp_records
    - Color: 🔵 Blue
    
  - [x] **Layer 2 - Inventory**
    - Tables: zones, rides, ride_rounds
    - Color: 🟢 Green
    
  - [x] **Layer 3 - Ticketing Catalog**
    - Tables: ticket_types
    - Color: 🟡 Yellow
    
  - [x] **Layer 4 - Transaction (MAIN)**
    - Tables: bookings, booking_items, ride_reservations, payments
    - Color: 🔴 Red
    - Note: This is the "hub" - most complex layer
    
  - [x] **Layer 5 - Audit & Verification**
    - Tables: ticket_scans
    - Color: 🟣 Purple

- [x] **12 Tables** positioned in correct layers

- [x] **Dependency Arrows** showing relationships
  - ✅ Solid arrows: Direct FK relationships
  - ✅ Dashed arrows: Business logic dependencies

- [x] **Design Principles** annotated:
  - Principle 1: Separation of Concerns (each layer has specific role)
  - Principle 2: Dependency Flow (L5 depends on L4, L4 depends on L2/L3 ฯลฯ)
  - Principle 3: Data Isolation (no cross-layer updates except cascades)
  - Principle 4: Audit Trail (L5 captures all L4 activities)
  - Principle 5: Scalability (each layer can be optimized independently)

- [x] **Key Table Highlights**:
  - 🔑 Primary keys marked as PK
  - 🔗 Critical relationships marked
  - ⚠️ ride_rounds.reserved_seats flagged as MUTEX

### 📌 ต้องเพิ่ม / ตรวจสอบ

- [ ] **Data Flow Direction** (arrows showing dependencies):
  ```
  L5 (ticket_scans)
    ↑ depends on
  L4 (bookings, payments, ride_reservations, booking_items)
    ↑ depends on
  L2 (zones, rides, ride_rounds) + L3 (ticket_types)
    ↑ depends on
  L1 (users, profiles, otp_records)
  ```

- [ ] **Cardinality Notation** on each arrow:
  - 1:1, 1:N labels visible

- [ ] **Cascade Rules** shown:
  - Solid arrow = CASCADE (child deleted when parent deleted)
  - Dashed arrow = NO ACTION or SET NULL

- [ ] **Performance Impact Notes**:
  - L4 is "hot" (most frequent reads/writes)
  - L5 is "append-only" (good for audit)
  - L2 is "mostly static" (good caching opportunity)

- [ ] **Cross-Layer Query Examples**:
  - Example 1: Find all bookings for a user → L1 + L4
  - Example 2: Check ride availability → L2 + L4
  - Example 3: Audit trail → L4 + L5
  - Example 4: Generate revenue report → L4 + L2 + L3

- [ ] **Scaling Considerations** noted:
  - L1: Can horizontally scale (partition by region)
  - L2: Can cache (changes rarely)
  - L4: Needs careful indexing and connection pooling
  - L5: Can be archived/partitioned by date

---

## 📊 Summary Matrix

| Diagram | Must Have | Optional But Recommended | Current Status |
|---------|-----------|--------------------------|-----------------|
| **ER Diagram** | 12 Tables, 12 FK, Constraints, Color Legend | Index markers, Statistics | ✅ 90% Complete |
| **Booking Flow** | 6 Steps, SQL, Concurrency (RED), Timing | Error paths, QR flow, Collision example | ✅ 85% Complete |
| **Schema Layers** | 5 Layers, 12 Tables, Arrows, Principles | Data flow, Performance notes, Query examples | ✅ 90% Complete |

---

## 🎨 Recommended Enhancements

### For ER Diagram
```
ADD:
1. Legend box (top-left):
   [PK] = Primary Key (orange circle)
   [FK] = Foreign Key (blue arrow)
   [UQ] = Unique Constraint
   [IDX] = Indexed for performance
   
2. Color code tables:
   - Blue: users, profiles, otp_records
   - Green: zones, rides, ride_rounds
   - Yellow: ticket_types
   - Red: bookings, booking_items, ride_reservations, payments
   - Purple: ticket_scans
   
3. Highlight critical constraints:
   ⚠️ ride_rounds.reserved_seats (SELECT...FOR UPDATE needed)
   ⚠️ booking_no format: BK-YYYYMMDD-NNN
   ⚠️ All timestamps TIMESTAMPTZ with auto-update triggers
```

### For Booking Flow
```
ADD:
1. Red highlighting for Step 3 concurrency control
2. Timestamp showing: T0, T1, T2... for race condition example
3. Error path boxes (Orange) showing failure scenarios
4. QR generation sub-flow (6 steps) in separate swimlane
5. Performance metrics under each step (ms)
6. Legend: 
   Green box = success path
   Red box = critical section
   Orange box = error handling
   Blue box = external API
```

### For Schema Layers
```
ADD:
1. Arrows showing data flow direction
2. Legend explaining:
   Solid arrow = CASCADE relationship
   Dashed arrow = NO ACTION / SET NULL
3. Layer characteristics box:
   L1: Authentication (reads rare, writes rare)
   L2: Inventory (reads frequent, writes rare) → cache!
   L4: Transaction (reads/writes frequent) → optimize!
   L5: Audit (writes only, append) → archive!
4. Example queries for each layer
5. Caching strategy diagram (if applicable)
```

---

## ✅ Checklist: Ready to Share?

### Before presenting to team, verify:

**ER Diagram**:
- [ ] All 12 tables visible
- [ ] All columns listed
- [ ] All 12 relationships drawn
- [ ] Color legend present
- [ ] PK/FK/UQ marked
- [ ] Cardinality labeled (1:1, 1:N)
- [ ] No overlapping elements
- [ ] Clear and readable fonts

**Booking Flow**:
- [ ] 6 sequential steps numbered
- [ ] SQL code under each step
- [ ] Step 3 highlighted in RED
- [ ] Lock/concurrency explained
- [ ] Timing metrics shown
- [ ] Status transitions visible
- [ ] Error paths shown (optional)
- [ ] QR flow included (optional)

**Schema Layers**:
- [ ] 5 layers clearly separated
- [ ] All 12 tables positioned
- [ ] Dependency arrows visible
- [ ] Color coding consistent
- [ ] Principles listed
- [ ] Design notes included
- [ ] No overlapping elements
- [ ] Legend present

---

## 🎯 Priority Order (What to fix first)

### High Priority (Must fix)
1. ✅ ER Diagram: Add legend explaining symbols
2. ✅ Booking Flow: Highlight Step 3 in RED for concurrency
3. ✅ Schema Layers: Add dependency arrows between layers

### Medium Priority (Should fix)
1. ER Diagram: Add performance/statistics notes
2. Booking Flow: Add QR generation sub-flow details
3. Schema Layers: Add example cross-layer queries

### Low Priority (Nice to have)
1. ER Diagram: Add storage estimation per table
2. Booking Flow: Add error handling paths with retry logic
3. Schema Layers: Add caching strategy recommendations

---

## 📝 Next Steps

1. **Review** this checklist against each diagram
2. **Identify** what's missing or needs enhancement
3. **Update** each .drawio file with missing elements
4. **Verify** against checklist again
5. **Export** to PNG/PDF for sharing
6. **Present** to team with notes

---

**Status**: 📋 Ready to enhance based on this checklist
**Last Updated**: 2026-03-15
**Version**: 1.0

