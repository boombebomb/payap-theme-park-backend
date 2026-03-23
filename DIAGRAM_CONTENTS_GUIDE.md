# 🎨 แต่ละ Diagram ควรมี "ข้อมูล" อะไรบ้าง - Summary

---

## 📊 Diagram 1: DATABASE_ER_DIAGRAM.drawio

### ✅ ต้องมี
```
┌─────────────────────────────────────────────────────────┐
│ ER Diagram: All Tables & Relationships                  │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  🔵 LAYER 1: Authentication                             │
│  ┌──────────────┐    ┌──────────────┐                   │
│  │    users     │ 1─1│   profiles   │                   │
│  │  (PK: id)    │    │  (PK: id)    │                   │
│  │  email [UQ]  │    │  citizen_id  │                   │
│  │  password    │    │  first_name  │                   │
│  │  role        │    │  last_name   │                   │
│  │  created_at  │    │  phone_number│                   │
│  └──────────────┘    └──────────────┘                   │
│                                                          │
│  🟢 LAYER 2: Inventory                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  │    zones     │1─N │    rides     │1─N │ ride_rounds  │
│  │  (PK: id)    │    │  (PK: id)    │    │  (PK: id)    │
│  │  name        │    │  zone_id [FK]│    │  ride_id [FK]│
│  │  description │    │  name        │    │  start_time  │
│  │  status      │    │  description │    │  end_time    │
│  └──────────────┘    └──────────────┘    │  capacity[IDX]
│                                            │  reserved[MUTEX]⚠️
│  🟡 LAYER 3: Ticketing                    └──────────────┘
│  ┌──────────────┐                                        │
│  │ ticket_types │                                        │
│  │  (PK: id)    │                                        │
│  │  name        │                                        │
│  │  price       │                                        │
│  │  age_min     │                                        │
│  │  age_max     │                                        │
│  └──────────────┘                                        │
│                                                          │
│  🔴 LAYER 4: Transaction (MAIN HUB)                     │
│  ┌──────────────┐    ┌──────────────┐                   │
│  │   bookings   │1─N │booking_items │                   │
│  │  (PK: id)    │    │  (PK: id)    │                   │
│  │  user_id [FK]├────│  booking_id[FK,CASCADE]          │
│  │booking_no[UQ]│    │ticket_type_id[FK,NO_ACTION]      │
│  │ total_price  │    │  quantity    │                   │
│  │  status      │    │  unit_price  │                   │
│  │ visit_date   │    │  subtotal    │                   │
│  └──────────────┘    └──────────────┘                   │
│       │                                                  │
│       ├─1─N─┐                                            │
│       │     ├─ride_reservations                          │
│       │     │  (PK: id)                                  │
│       │     │  booking_id [FK, CASCADE]                  │
│       │     │  ride_round_id [FK, NO_ACTION]             │
│       │     │  seats                                     │
│       │     │  created_at                                │
│       │     └─ Relationship: 1 Booking → N Ride Rounds   │
│       │                                                  │
│       └─1─N─ payments                                    │
│            (PK: id)                                      │
│            booking_id [FK, CASCADE]                      │
│            amount                                        │
│            status                                        │
│            transaction_id [UQ-IDX]                       │
│            created_at                                    │
│                                                          │
│  🟣 LAYER 5: Audit                                       │
│  ┌──────────────────────────────────────────────────┐   │
│  │         ticket_scans                             │   │
│  │  (PK: id)                                        │   │
│  │  booking_id [FK, NO_ACTION]                      │   │
│  │  scanned_by_id [FK]                              │   │
│  │  result (valid|already_used|expired|invalid)     │   │
│  │  scanned_at [IDX]                                │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
│  ⚠️ User → OTP Records (1:N)                            │
│  ┌──────────────────────────────────────────────────┐   │
│  │         otp_records                              │   │
│  │  (PK: id)                                        │   │
│  │  user_id [FK, CASCADE]                           │   │
│  │  otp_hash (bcrypt)                               │   │
│  │  otp_ref                                         │   │
│  │  expires_at                                      │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
├─────────────────────────────────────────────────────────┤
│ LEGEND:                                                  │
│ [PK] = Primary Key      [FK] = Foreign Key               │
│ [UQ] = Unique          [IDX] = Indexed                   │
│ [CASCADE] = Delete cascade   [NO_ACTION] = Prevent       │
│ [MUTEX] = Mutual exclusion (SELECT...FOR UPDATE)         │
│ 1:1 = One-to-One  1:N = One-to-Many                      │
└─────────────────────────────────────────────────────────┘
```

### 🎨 Key Elements
- ✅ All 12 tables shown
- ✅ All columns + data types (VARCHAR, INT, TIMESTAMPTZ, UUID)
- ✅ All 12 relationships with arrows
- ✅ Color coded by layer (Blue/Green/Yellow/Red/Purple)
- ✅ Cardinality markers (1:1, 1:N)
- ✅ Constraint indicators ([PK], [FK], [UQ], [IDX])
- ✅ CASCADE/NO_ACTION marked
- ✅ ⚠️ Critical fields marked (reserved_seats, booking_no format)

---

## 🔄 Diagram 2: BOOKING_FLOW_DIAGRAM.drawio

### ✅ ต้องมี
```
BOOKING TRANSACTION FLOW (6 Steps + QR)
═══════════════════════════════════════════

┌─────────────────────────────────────────────────────────┐
│ T=0s: USER SUBMITS BOOKING REQUEST                      │
├─────────────────────────────────────────────────────────┤

┌─ STEP 1: CREATE BOOKING RECORD (50ms) ─────────────────┐
│                                                          │
│  SQL: INSERT INTO bookings                              │
│       (user_id, booking_no, total_price, status,        │
│        visit_date, created_at, updated_at)              │
│  VALUES (?, 'BK-20260315-001', 2000, 'pending_payment', │
│          '2026-03-15', NOW(), NOW())                    │
│                                                          │
│  Result: booking.id = UUID-123                          │
│  Status: ⏳ pending_payment                              │
│                                                          │
└──────────────────────────────────────────────────────────┘
                           ↓

┌─ STEP 2: CREATE BOOKING ITEMS (50ms) ──────────────────┐
│                                                          │
│  SQL: INSERT INTO booking_items                         │
│       (booking_id, ticket_type_id, quantity, unit_price)│
│  VALUES                                                  │
│    (UUID-123, ticket-adult, 2, 800),                    │
│    (UUID-123, ticket-child, 1, 400)                     │
│                                                          │
│  Result: booking_items count = 2                        │
│  Total: 2×800 + 1×400 = 2,000฿                          │
│                                                          │
└──────────────────────────────────────────────────────────┘
                           ↓

┌─ 🔴 STEP 3: RESERVE SEATS (CRITICAL!) (100ms) ─────────┐
│   ⚠️ SELECT...FOR UPDATE (LOCK MUTEX)                   │
│   ⚠️ HIGHEST CONCURRENCY RISK                           │
│                                                          │
│  BEGIN TRANSACTION:                                     │
│                                                          │
│  SQL: SELECT id, capacity, reserved_seats               │
│       FROM ride_rounds WHERE id = 'round-123'           │
│       FOR UPDATE  ← ⚠️ LOCKS THIS ROW                    │
│                                                          │
│  Check: reserved_seats (10) + seats_needed (3)          │
│         = 13 <= capacity (20)? ✅ YES, OK!               │
│                                                          │
│  SQL: UPDATE ride_rounds                                │
│       SET reserved_seats = reserved_seats + 3           │
│       WHERE id = 'round-123'                            │
│  Result: reserved_seats: 10 → 13                        │
│                                                          │
│  SQL: INSERT INTO ride_reservations                     │
│       (booking_id, ride_round_id, seats)                │
│  VALUES (UUID-123, 'round-123', 3)                      │
│                                                          │
│  COMMIT TRANSACTION:  ← Lock released                   │
│  Status: ✅ Seats reserved & locked                      │
│                                                          │
│  📈 CONCURRENCY SCENARIO:                                │
│  ┌─────────────────────────────────────────────────┐   │
│  │ T1: User A holds lock on ride_round             │   │
│  │ T2: User B waits... (blocked)                   │   │
│  │ T3: User A commits → releases lock              │   │
│  │ T4: User B acquires lock                        │   │
│  │ T5: User B checks seats → Full! ❌ Rollback    │   │
│  │ T6: User B tries different round                │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
└──────────────────────────────────────────────────────────┘
                           ↓

┌─ STEP 4: GENERATE PAYMENT RECORD (30ms) ───────────────┐
│                                                          │
│  SQL: INSERT INTO payments                              │
│       (booking_id, amount, status, transaction_id)      │
│  VALUES (UUID-123, 2000, 'pending',                     │
│          'omise_txn_xxx_' || UUID())                    │
│                                                          │
│  Result: payment.id = UUID-456                          │
│  Status: ⏳ pending                                      │
│  transaction_id: omise_txn_xxx_abc123 [UQ-IDX]          │
│                                                          │
└──────────────────────────────────────────────────────────┘
                           ↓

┌─ 🔵 STEP 5: EXTERNAL PAYMENT GATEWAY (2000ms) ─────────┐
│   ⚠️ TIMEOUT: 15 minutes (check for stale transactions) │
│                                                          │
│  External API Call:                                     │
│  POST https://api.omise.co/charges                      │
│  {                                                      │
│    "amount": 2000000,  ← Baht in satang (2000฿)         │
│    "currency": "THB",                                   │
│    "card": {token from frontend}                        │
│    "description": "Booking BK-20260315-001",            │
│    "metadata": {"booking_id": "UUID-123"}               │
│  }                                                      │
│                                                          │
│  Response Options:                                      │
│  ✅ Success: {"status": "successful", "id": "chrg_xxx"} │
│  ❌ Failed:  {"status": "failed", "error": "..."}       │
│  ⏳ Timeout: No response after 15s                       │
│                                                          │
│  Status: 🔄 processing                                  │
│                                                          │
└──────────────────────────────────────────────────────────┘
                           ↓

┌─ STEP 6: UPDATE BOOKING STATUS (40ms) ─────────────────┐
│                                                          │
│  IF payment.status == 'success':                        │
│                                                          │
│  SQL: UPDATE bookings                                   │
│       SET status = 'paid',                              │
│           paid_at = NOW(),                              │
│           updated_at = NOW()                            │
│       WHERE id = UUID-123                               │
│       AND status = 'pending_payment'  ← Prevent double-  │
│                                         charge          │
│                                                          │
│  SQL: UPDATE payments                                   │
│       SET status = 'success', webhook_sent = true       │
│       WHERE transaction_id = 'omise_txn_xxx_abc123'     │
│                                                          │
│  Result: ✅ Booking.status = paid                        │
│          ✅ Payment.status = success                     │
│                                                          │
│  ELSE IF payment.status == 'failed':                    │
│  → Mark payment as 'failed'                             │
│  → Booking stays 'pending_payment'                      │
│  → User can retry in 5 minutes (debounce)               │
│                                                          │
│  Status: ✅ Ready for QR generation                      │
│                                                          │
└──────────────────────────────────────────────────────────┘
                           ↓

┌─ 🎟️  STEP 6a-6f: QR CODE GENERATION (500ms total) ─────┐
│                                                          │
│  Step 6a: Generate ticket token                         │
│  token = sha256(booking_id + user_id + timestamp)       │
│  token_hash = bcrypt(token)  ← Store in DB              │
│                                                          │
│  Step 6b: Generate QR image                             │
│  QR_DATA = "https://gate.payap.co/verify?token=" + ..   │
│  QR_IMAGE = generateQRCode(QR_DATA)                     │
│                                                          │
│  Step 6c: Record ticket scan audit trail                │
│  SQL: INSERT INTO ticket_scans                          │
│       (booking_id, scanned_by_id, qr_token,             │
│        result, created_at)                              │
│  VALUES (UUID-123, NULL, token_hash,                    │
│          'pending', NOW())                              │
│                                                          │
│  Step 6d: Send QR to user                               │
│  Email: ticket_qr.png (attachment)                      │
│  SMS: "คุณได้จองตั๋วสำเร็จ..."                           │
│                                                          │
│  Step 6e: User receives QR                              │
│  User prints/screenshots QR code                        │
│  User saves to phone                                    │
│                                                          │
│  Step 6f: At entry gate (scan)                          │
│  SQL: SELECT * FROM ticket_scans WHERE qr_token = hash  │
│  IF match: UPDATE result = 'valid', scanned_at = NOW()  │
│  ELSE: result = 'invalid'                               │
│                                                          │
└──────────────────────────────────────────────────────────┘
                           ✅

TIMING BREAKDOWN:
═════════════════════════════════════════════════════════
Step 1: CREATE booking        →   50ms
Step 2: INSERT booking_items  →   50ms
Step 3: LOCK + RESERVE seats  →  100ms   ⚠️ CRITICAL!
Step 4: INSERT payment        →   30ms
Step 5: EXTERNAL API call     → 2000ms   ⚠️ TIMEOUT RISK!
Step 6: UPDATE status         →   40ms
─────────────────────────────────
Sub-total: T1-T6              → 2270ms (2.3 seconds)

Step 6a-6f: QR generation     →  500ms
─────────────────────────────────
TOTAL: ~2.8 seconds from submit to QR sent ✅

ERROR HANDLING:
═════════════════════════════════════════════════════════
❌ Step 3 Fails (seats full):
   → Rollback entire transaction
   → Refund payment (if already charged)
   → Return error: "Ride round full, try different time"

❌ Step 5 Fails (payment declined):
   → Payment.status = 'failed'
   → Booking stays 'pending_payment'
   → User sees: "Payment declined, try another card"
   → Retry allowed after 60 seconds (debounce)

❌ Step 5 Timeout (no response after 15s):
   → Mark as 'pending' (retry by webhook)
   → Check Omise API for actual status
   → If real success → update booking to 'paid'
   → If real fail → mark as 'failed', user retry
```

### 🎨 Key Elements
- ✅ 6 sequential steps (1→2→3→4→5→6)
- ✅ SQL code shown for each step
- ✅ Step 3 highlighted in RED (concurrency critical)
- ✅ SELECT...FOR UPDATE explained (lock mechanism)
- ✅ Timing metrics (ms)
- ✅ Status transitions shown
- ✅ QR generation sub-flow (6a-6f)
- ✅ Error scenarios included
- ✅ Concurrency collision example
- ✅ Timeout handling documented

---

## 🏗️ Diagram 3: DATABASE_SCHEMA_LAYERS.drawio

### ✅ ต้องมี
```
5-LAYER DATABASE ARCHITECTURE
═══════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────┐
│ 🟣 LAYER 5: AUDIT & VERIFICATION (Append-only)         │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ ticket_scans (audit trail, immutable)              │ │
│  │ • PK: id                                           │ │
│  │ • FK: booking_id → bookings (NO_ACTION)            │ │
│  │ • FK: scanned_by_id → users (NO_ACTION)            │ │
│  │ • result: valid|already_used|expired|invalid       │ │
│  │ • scanned_at [IDX] - for fast queries              │ │
│  │ • created_at [auto-timestamp]                      │ │
│  │                                                     │ │
│  │ Purpose: Immutable audit trail for compliance       │ │
│  │ Characteristics: Write-once, archived after 1 year  │ │
│  └────────────────────────────────────────────────────┘ │
│                           ↑                             │
│                    reads ticket history                │
│                    (dashed dependency)                 │
└─────────────────────────────────────────────────────────┘
                           ↑
          ┌────────────────┴────────────────┐
          │                                 │
          │                                 │
┌─────────────────────────────────────────────────────────┐
│ 🔴 LAYER 4: TRANSACTION (Main Hub - Complex)            │
│     ⚠️ HOTTEST LAYER - Most reads/writes                │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ bookings (master record)                           │ │
│  │ • PK: id [UUID]                                    │ │
│  │ • FK: user_id → users (NO_ACTION)                  │ │
│  │ • booking_no: "BK-YYYYMMDD-NNN" [UQ-IDX] ✅       │ │
│  │ • total_price (calculated from items)              │ │
│  │ • status: pending_payment|paid|used|expired        │ │
│  │ • visit_date [IDX] - for querying by date          │ │
│  │ • paid_at, created_at, updated_at                  │ │
│  │                                                     │ │
│  │ Relationships:                                     │ │
│  │ ├─ 1:N booking_items    (CASCADE on delete) ✅     │ │
│  │ ├─ 1:N ride_reservations (CASCADE on delete) ✅    │ │
│  │ ├─ 1:N payments         (CASCADE on delete) ✅     │ │
│  │ └─ 1:N ticket_scans     (NO_ACTION) - audit        │ │
│  └────────────────────────────────────────────────────┘ │
│                         │                               │
│           ┌─────────────┼─────────────┐                 │
│           ↓             ↓             ↓                 │
│  ┌─────────────┐ ┌──────────────┐ ┌──────────────┐    │
│  │booking_items│ │ride_reserv.  │ │  payments    │    │
│  │(detail rows)│ │ (pivot table) │ │ (tx records) │    │
│  │ PK: id      │ │ PK: id       │ │ PK: id       │    │
│  │ FK: booking │ │ FK: booking  │ │ FK: booking  │    │
│  │ FK: ticket  │ │ FK: ride_rnd │ │amount, status│    │
│  │ qty, price  │ │ seats        │ │transaction_id│    │
│  │             │ │              │ │[UQ-IDX]      │    │
│  └─────────────┘ │              │ │              │    │
│                  │              │ │              │    │
│                  │              │ └──────────────┘    │
│                  │              │   ↑                 │
│                  │              │   │ (payment result)│
│                  │              │   │ (Omise webhook) │
│                  └──────────────┘   │                 │
│                                     │                 │
│  Layer 4 Characteristics:            │                 │
│  • Most frequent reads/writes        │                 │
│  • Requires careful indexing         │                 │
│  • Needs connection pooling          │                 │
│  • Transaction safety critical       │                 │
│                                      │                 │
└──────────────────────────────────────┼────────────────┘
                                       │
                  ┌────────────────────┴────────────────┐
                  │                                     │
                  ↓                                     ↑
┌─────────────────────────────────────────────────────────┐
│ 🟢 LAYER 2: INVENTORY + 🟡 LAYER 3: TICKETING         │
│     (Mix of static + quasi-static data)                │
│                                                          │
│  🟢 zones (mostly static)  ─────────────────────────┐   │
│     ├─ PK: id                                       │   │
│     ├─ name, description                            │   │
│     ├─ status: active|inactive                      │   │
│     ├─ 1:N ─→ rides                                │   │
│     └─ Cache: Memory/Redis (rarely changes) ✅      │   │
│                                      │              │   │
│     🟢 rides (quasi-static)          │              │   │
│     ├─ PK: id                        │              │   │
│     ├─ FK: zone_id ←────────────────┘              │   │
│     ├─ name, description                            │   │
│     ├─ status: active|inactive|closed               │   │
│     ├─ capacity_per_round, duration                 │   │
│     ├─ 1:N ─→ ride_rounds                          │   │
│     └─ Cache: Daily refresh                         │   │
│                                      │              │   │
│     🟢 ride_rounds (frequently accessed)            │   │
│     ├─ PK: id                        │              │   │
│     ├─ FK: ride_id ←────────────────┘              │   │
│     ├─ start_time, end_time [IDX]                  │   │
│     ├─ capacity_per_round                           │   │
│     ├─ reserved_seats [MUTEX] ⚠️ CRITICAL          │   │
│     │  └─ Requires: SELECT...FOR UPDATE in L4       │   │
│     ├─ 1:N ─→ ride_reservations (FK in L4)         │   │
│     └─ Index strategy: (status, start_time)         │   │
│                                                      │   │
│  🟡 ticket_types (static reference)                 │   │
│     ├─ PK: id                                       │   │
│     ├─ name (General, Child, Senior, Infant)        │   │
│     ├─ price, age_min, age_max                      │   │
│     ├─ 1:N ─→ booking_items (FK in L4)             │   │
│     └─ Cache: Daily, very stable data               │   │
│                                                      │   │
│  Layer 2 & 3 Characteristics:                        │   │
│  • Mostly reads, rarely writes                       │   │
│  • Good caching candidates                          │   │
│  • Index strategy: availability queries              │   │
│  • No strict consistency requirement                 │   │
│                                                      │   │
└─────────────────────────────────────────────────────────┘
                           ↑
                           │
                           │ user_id FK
                           │
┌─────────────────────────────────────────────────────────┐
│ 🔵 LAYER 1: AUTHENTICATION & USER (Foundational)       │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ users (PK entities)                                │ │
│  │ • PK: id [UUID]                                    │ │
│  │ • email [UQ-IDX] for login                         │ │
│  │ • password (bcrypt hash, never plaintext)          │ │
│  │ • role: member|staff|admin                         │ │
│  │ • 1:1 ─→ profiles (CASCADE on delete)             │ │
│  │ • 1:N ─→ bookings (NO_ACTION - keep history)      │ │
│  │ • 1:N ─→ otp_records (CASCADE on delete)          │ │
│  │ • 1:N ─→ ticket_scans (NO_ACTION - audit)         │ │
│  │ • created_at, updated_at [auto-update triggers]    │ │
│  │                                                     │ │
│  │ Foreign key: Email [UQ] is crucial for 2FA/password│ │
│  │ reset (recovery_email column in profiles)          │ │
│  │                                                     │ │
│  │ ⚠️ NEVER expose: passwords, password_resets       │ │
│  │ ⚠️ ALWAYS: hash passwords before storage (Bcrypt)  │ │
│  └────────────────────────────────────────────────────┘ │
│         │         │                                      │
│         │1:1      │1:N                                    │
│         ↓         ↓                                      │
│  ┌────────────────────────────────────────────────────┐ │
│  │ profiles (denormalized user details)               │ │
│  │ • PK: id [matches user.id]                         │ │
│  │ • FK: user_id → users (1:1, CASCADE)              │ │
│  │ • first_name, last_name                            │ │
│  │ • citizen_id [encrypted at rest] ⚠️ PDPA sensitive │ │
│  │ • phone_number, address                            │ │
│  │ • birthdate                                         │ │
│  │ • created_at, updated_at                           │ │
│  │                                                     │ │
│  │ Purpose: Separate sensitive data from auth         │ │
│  │ Benefit: Can limit profile data access by role     │ │
│  │ Cache: User session cache (invalidate on update)   │ │
│  └────────────────────────────────────────────────────┘ │
│         │                                                │
│         │1:N otp_records                                │
│         ↓                                                │
│  ┌────────────────────────────────────────────────────┐ │
│  │ otp_records (ephemeral security data)              │ │
│  │ • PK: id                                            │ │
│  │ • FK: user_id → users (1:N, CASCADE)              │ │
│  │ • otp_hash (bcrypt of actual OTP) ⚠️ Never plain   │ │
│  │ • otp_ref (public reference) - email subject       │ │
│  │ • expires_at [IDX] - cleanup query                 │ │
│  │ • attempts (rate limit: max 5)                     │ │
│  │ • created_at [auto-timestamp]                      │ │
│  │                                                     │ │
│  │ Lifecycle:                                         │ │
│  │ • Create when: forgot password, 2FA signup         │ │
│  │ • TTL: 5 minutes (expires_at)                      │ │
│  │ • Delete: after verified OR expired                │ │
│  │ • Archive: after 30 days (then purge)              │ │
│  │                                                     │ │
│  │ Query: SELECT * WHERE user_id=? AND expires_at>NOW │ │
│  │ Cleanup: DELETE WHERE expires_at < NOW() - 30 days │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  Layer 1 Characteristics:                                │
│  • Foundational for all other layers                     │
│  • Strict consistency (especially passwords)             │ 
│  • Sensitive data (PDPA compliant)                       │
│  • Cache carefully (security implications)               │
│  • Audit all access (compliance)                         │
│                                                          │
└─────────────────────────────────────────────────────────┘

DEPENDENCY FLOW:
═════════════════════════════════════════════════════════
L5 (ticket_scans) 
   ↑ depends on (reads)
L4 (bookings, booking_items, ride_reservations, payments)
   ↑ depends on (reads + writes)
L2 (zones, rides, ride_rounds) + L3 (ticket_types)
   ↑ depends on (reads)
L1 (users, profiles, otp_records)
   = Foundation (all users come from here)

SCALABILITY STRATEGY:
═════════════════════════════════════════════════════════
✅ L1 (Auth):
   • Partition by region (sharding on user_id)
   • Cache: Redis session store
   • Backup: Critical + encrypted

✅ L2/L3 (Inventory):
   • Replicate read-only (geo-distributed)
   • Cache: Memory (24h TTL)
   • Archive: No archival (always reference)

✅ L4 (Transaction - HOTTEST):
   • Connection pooling: Essential
   • Indexes: Multiple (status, date, user_id)
   • Sharding: By booking_id range (if growth)
   • Monitoring: Query performance critical

✅ L5 (Audit):
   • Append-only (no updates)
   • Archive: To cold storage after 6 months
   • Compress: GZIP historical data
   • Partition: By month (date_trunc)

QUERY PATTERN EXAMPLES:
═════════════════════════════════════════════════════════
❓ "Show all bookings for user X"
   L1 (users) → L4 (bookings WHERE user_id=X)
   Performance: O(1) with index on bookings.user_id

❓ "Check ride availability for March 15"
   L2 (ride_rounds WHERE visit_date='2026-03-15')
   → L4 (SUM(reserved_seats) per ride_round)
   Performance: O(n rides * m rounds) - cacheable

❓ "Generate audit trail for booking"
   L4 (booking WHERE id=X) + L5 (ticket_scans WHERE booking_id=X)
   Performance: O(log n) with indexes

❓ "Revenue report for zone"
   L4 (bookings WHERE status='paid' AND visit_date BETWEEN X,Y)
   → L2 (zone WHERE id=X)
   Performance: Needs aggregate index

```

### 🎨 Key Elements
- ✅ 5 layers clearly separated (L1-L5)
- ✅ All 12 tables positioned in correct layers
- ✅ Color coding (Blue/Green/Yellow/Red/Purple)
- ✅ Relationships with arrows (solid/dashed)
- ✅ FK dependencies shown
- ✅ CASCADE/NO_ACTION marked
- ✅ 5 design principles listed
- ✅ Performance characteristics noted
- ✅ Caching strategy mentioned
- ✅ Scalability considerations included

---

## 🎯 Summary Table

| Feature | ER Diagram | Booking Flow | Schema Layers |
|---------|-----------|--------------|---------------|
| **12 Tables** | ✅ All shown | N/A | ✅ All positioned |
| **SQL Code** | N/A | ✅ 6 steps | N/A |
| **Relationships** | ✅ 12 arrows | N/A | ✅ Dependency arrows |
| **Color Coding** | ✅ By layer | ✅ Success/Error/Lock | ✅ By layer |
| **Timing** | N/A | ✅ Performance ms | N/A |
| **Concurrency** | ✅ Noted | ✅ 🔴 RED critical | N/A |
| **Constraints** | ✅ Marked | ✅ Validation | ✅ Cascade/No Action |
| **Audit Trail** | N/A | ✅ QR flow | ✅ L5 append-only |

---

**Status**: ✅ Ready for implementation  
**Created**: 2026-03-15  
**Purpose**: Guide what to add to each diagram

