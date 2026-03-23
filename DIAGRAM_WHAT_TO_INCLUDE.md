# 📋 สรุป: แต่ละ Diagram ควรมี "ข้อมูล" อะไร

> **ใช้เป็นอ้างอิงสำหรับการเพิ่มเติมข้อมูลในแต่ละ Diagram**

---

## 🎯 Quick Summary

### 1️⃣ DATABASE_ER_DIAGRAM.drawio
```
📌 ต้องแสดง:
  ✅ 12 ตาราง (tables)
  ✅ Column names + data types
  ✅ 12 ความสัมพันธ์ (relationships)
  ✅ Cardinality (1:1, 1:N)
  ✅ Constraints (PK, FK, UQ, IDX)

🎨 ต้องมี:
  ✅ Legend อธิบาย [PK], [FK], [UQ], [IDX]
  ✅ Color coding by layer (Blue/Green/Yellow/Red/Purple)
  ✅ ⚠️ Mark: ride_rounds.reserved_seats (MUTEX)
  ✅ Mark cascade/no_action relationships
```

### 2️⃣ BOOKING_FLOW_DIAGRAM.drawio
```
📌 ต้องแสดง:
  ✅ 6 sequential steps
  ✅ SQL code ใต้แต่ละ step
  ✅ Step 3 ⚠️ 🔴 RED (concurrency critical)
  ✅ SELECT...FOR UPDATE explained
  ✅ Performance timing (ms)
  ✅ Status transitions
  ✅ QR generation sub-flow (6 steps)

🎨 ต้องมี:
  ✅ Concurrency collision example
  ✅ Error handling paths (optional)
  ✅ Timeout scenario (Omise payment)
  ✅ Color: Green=success, Red=critical, Orange=error
```

### 3️⃣ DATABASE_SCHEMA_LAYERS.drawio
```
📌 ต้องแสดง:
  ✅ 5 logical layers (L1-L5)
  ✅ 12 tables positioned in layers
  ✅ Dependency arrows (solid/dashed)
  ✅ Cardinality on arrows
  ✅ Cascade/NO_ACTION marked

🎨 ต้องมี:
  ✅ 5 Design Principles listed
  ✅ Performance characteristics per layer
  ✅ Caching strategy notes
  ✅ Color legend (Blue/Green/Yellow/Red/Purple)
  ✅ Example queries for each layer
```

---

## 📊 Layer Breakdown for Schema Diagram

### L1: Authentication (🔵 Blue)
```
Tables:
  • users (email [UQ], password, role)
  • profiles (citizen_id [PDPA], phone_number, address)
  • otp_records (otp_hash [bcrypt], expires_at)

Characteristics:
  • Foundation layer (all users come from here)
  • Sensitive data (PDPA compliant)
  • Strict consistency required
```

### L2: Inventory (🟢 Green)
```
Tables:
  • zones (location, status)
  • rides (zone_id [FK], capacity)
  • ride_rounds (ride_id [FK], start_time, reserved_seats [MUTEX])

Characteristics:
  • Mostly static/cached data
  • Frequently read, rarely written
  • Availability queries heavy
```

### L3: Ticketing (🟡 Yellow)
```
Tables:
  • ticket_types (price, age_min, age_max)

Characteristics:
  • Reference data (static catalog)
  • Cache friendly
  • No archival needed
```

### L4: Transaction (🔴 Red - HOTTEST)
```
Tables:
  • bookings (booking_no [UQ], total_price, status)
  • booking_items (ticket_type_id [FK], qty, price)
  • ride_reservations (ride_round_id [FK], seats)
  • payments (transaction_id [UQ], amount, status)

Characteristics:
  • Most frequent reads/writes
  • Requires careful indexing
  • Connection pooling essential
  • Transaction safety critical
```

### L5: Audit (🟣 Purple)
```
Tables:
  • ticket_scans (result, scanned_at [IDX])

Characteristics:
  • Append-only (immutable)
  • Audit trail for compliance
  • Archive after 1 year
  • No real-time requirements
```

---

## 🔄 6-Step Booking Flow Details

For BOOKING_FLOW_DIAGRAM, include these 6 steps with SQL:

### Step 1: CREATE Booking (50ms)
```sql
INSERT INTO bookings 
  (user_id, booking_no, total_price, status, visit_date, created_at)
VALUES (?, 'BK-YYYYMMDD-NNN', ?, 'pending_payment', ?, NOW())
```
Result: `booking.id = UUID`

### Step 2: INSERT BookingItems (50ms)
```sql
INSERT INTO booking_items 
  (booking_id, ticket_type_id, quantity, unit_price)
VALUES (?, ?, ?, ?)
```
Result: Multiple rows, total price calculated

### Step 3: 🔴 CRITICAL - LOCK & RESERVE (100ms)
```sql
BEGIN TRANSACTION;
  SELECT * FROM ride_rounds WHERE id = ? FOR UPDATE;  ← LOCKS!
  
  -- Check: reserved_seats + new_seats <= capacity
  IF check_passed:
    UPDATE ride_rounds SET reserved_seats = reserved_seats + ?
    INSERT INTO ride_reservations (booking_id, ride_round_id, seats)
    COMMIT;
  ELSE:
    ROLLBACK; ← Seats full!
```
⚠️ Explain: Race condition, lock mechanism, MUTEX

### Step 4: Generate Payment (30ms)
```sql
INSERT INTO payments 
  (booking_id, amount, status, transaction_id)
VALUES (?, ?, 'pending', 'omise_' || uuid())
```
Result: `payment.id = UUID`, status pending

### Step 5: External Gateway (2000ms)
```
POST https://api.omise.co/charges
{
  "amount": 2000000,  (baht in satang)
  "currency": "THB",
  "card": {token},
  "metadata": {"booking_id": UUID}
}

Response: success/failed/timeout
```
⚠️ Timeout after 15 min

### Step 6: Update Booking (40ms)
```sql
UPDATE bookings SET status = 'paid', paid_at = NOW()
  WHERE id = ? AND status = 'pending_payment'
UPDATE payments SET status = 'success'
  WHERE transaction_id = ?
```
Result: Booking ready for QR

---

## 🎟️ QR Code Sub-flow (Optional Detail)

After Step 6, add QR generation:

### 6a: Generate Token (50ms)
```
token = sha256(booking_id + user_id + timestamp)
```

### 6b: Create QR Image (100ms)
```
QR_DATA = "https://gate.payap.co/verify?token=..."
QR_IMAGE = generateQRCode(QR_DATA)
```

### 6c: Record in Audit (50ms)
```sql
INSERT INTO ticket_scans 
  (booking_id, qr_token, result, created_at)
VALUES (?, hash(token), 'pending', NOW())
```

### 6d: Send to User (100ms)
```
Email: ticket_qr.png (attachment)
SMS: "คุณได้จองตั๋วสำเร็จ..."
```

### 6e: User Receives QR (Manual)
```
User prints/screenshots QR
```

### 6f: At Gate - Scan QR (Real-time)
```sql
SELECT * FROM ticket_scans WHERE qr_token_hash = ?
UPDATE result = 'valid', scanned_at = NOW()
```

---

## ⚠️ Critical Sections to Highlight

### In ER Diagram:
```
🔴 Highlight these:
  1. ride_rounds.reserved_seats (MUTEX) - needs SELECT...FOR UPDATE
  2. booking_no format - must be BK-YYYYMMDD-NNN (UNIQUE)
  3. All timestamps - TIMESTAMPTZ with auto-update
  4. All passwords/tokens - must be bcrypted (never plaintext)
```

### In Booking Flow:
```
🔴 Highlight these (in RED):
  1. Step 3: SELECT...FOR UPDATE (LOCK)
  2. Race condition scenario (2 users, same seat)
  3. Timeout handling (15 min max)
  4. Retry logic (exponential backoff)
```

### In Schema Layers:
```
🔴 Highlight these:
  1. L4 is HOTTEST layer (most reads/writes)
  2. L5 is append-only (audit trail)
  3. L2 is cache-friendly (reference data)
  4. L1 is foundation (all depends on)
```

---

## 📈 Performance Metrics to Include

### In Booking Flow:
```
Step 1: 50ms   (create booking)
Step 2: 50ms   (insert items)
Step 3: 100ms  (lock + reserve) ← CRITICAL
Step 4: 30ms   (insert payment)
Step 5: 2000ms (external API) ← TIMEOUT RISK
Step 6: 40ms   (update status)
────────────────
Total: ~2.3 seconds (+ QR: +0.5s)
```

### In Schema Layers:
```
L1: Reads/writes: Rare (authentication only)
L2: Reads: Frequent (availability queries) - CACHE
L3: Reads: Frequent (ticket price lookup) - CACHE
L4: Reads/writes: Very frequent (bookings) - MONITOR
L5: Writes: Frequent (audit trail) - APPEND-ONLY
```

---

## 🎨 Color Scheme Recommendation

```
🔵 Blue:       Authentication layer (L1)
🟢 Green:      Inventory layer (L2)
🟡 Yellow:     Ticketing layer (L3)
🔴 Red:        Transaction layer (L4) + Critical sections
🟣 Purple:     Audit layer (L5)

Legend colors:
  Green arrow:   Success path
  Red arrow:     Error/critical
  Orange box:    Warning/attention needed
  Blue box:      Information/metadata
```

---

## 📋 Validation Checklist

Before finalizing each diagram:

### ER Diagram
- [ ] 12 tables all present
- [ ] All columns listed
- [ ] All 12 relationships drawn
- [ ] Cardinality marked (1:1, 1:N)
- [ ] Legend present (PK, FK, UQ, IDX)
- [ ] Cascade/NO_ACTION marked
- [ ] Color coding consistent
- [ ] ⚠️ ride_rounds.reserved_seats marked

### Booking Flow
- [ ] 6 steps numbered 1-6
- [ ] SQL code shown
- [ ] Step 3 in RED
- [ ] Concurrency control explained
- [ ] Timing shown (ms)
- [ ] Status transitions visible
- [ ] QR flow included
- [ ] Error scenarios noted

### Schema Layers
- [ ] 5 layers separated
- [ ] 12 tables positioned
- [ ] Dependency arrows
- [ ] Cascade/NO_ACTION marked
- [ ] 5 principles listed
- [ ] Performance notes
- [ ] Caching strategy
- [ ] Color legend

---

## 📚 Reference Files

These files contain full details:

1. **DIAGRAM_REQUIREMENTS_CHECKLIST.md** (13 KB)
   - Detailed requirements per diagram
   - Must-have vs. optional elements
   - Priority order

2. **DIAGRAM_CONTENTS_GUIDE.md** (40 KB)
   - ASCII art showing exactly what should appear
   - Full SQL code examples
   - Detailed flow diagrams

3. **SDD_SECTION_4_DATABASE_DESIGN.md** (49 KB)
   - Complete database schema details
   - Data dictionary (12 tables)
   - Concurrency control explanation
   - PDPA compliance notes

4. **DATABASE_SCHEMA_DDL.sql** (17 KB)
   - Production-ready SQL
   - All constraints and indexes
   - Auto-update triggers

5. **DATABASE_QUICK_REFERENCE.md** (13 KB)
   - Developer quick lookup
   - Query patterns
   - Concurrency control examples

---

## 🚀 Next Steps

1. ✅ Open each .drawio file in VS Code with Draw.io Extension
2. 📋 Compare current diagram against this guide
3. ➕ Add missing elements (tables, SQL, arrows, colors, etc.)
4. 🎨 Apply color coding consistently
5. ✔️ Validate against checklist
6. 📤 Export to PNG/PDF for sharing
7. 🔄 Commit to Git

---

**Created**: 2026-03-15  
**Status**: 📋 Quick reference guide  
**Purpose**: What to include in each diagram

