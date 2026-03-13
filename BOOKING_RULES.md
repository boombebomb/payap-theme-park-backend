# PayapPark — Booking System Rules & Logic

> **สำหรับ AI Agents**: เอกสารนี้อธิบายกฎระเบียบและ logic การจองตั๋วของ PayapPark แบบละเอียด
> **Version**: 1.0 | **Last Updated**: 2026-02-11

---

## 📋 **สรุประบบการจอง**

PayapPark มี **2 ประเภทตั๋ว**:

| ประเภท | ต้องจองรอบ? | ราคา | ใช้ได้กับ |
|--------|--------------|------|-----------|
| **General Admission** | ❌ ไม่ต้อง | 800฿ (Adult), 400฿ (Child/Senior), ฟรี (Infant) | เครื่องเล่นทั่วไป 6 เครื่อง + ทุกโซน |
| **Ride Reservation** | ✅ ต้องจอง | General Admission + 300฿/คน | Roller Coaster (รถไฟเหาะตีลังกา) |

---

## 1️⃣ **General Admission (ตั๋วเข้าสวน)**

### 📌 **คุณสมบัติ**

- ✅ ซื้อแล้วเข้าได้ทันที ไม่ต้องจองรอบเวลา
- ✅ เข้าเล่นได้ทุกโซน ยกเว้น Roller Coaster Zone
- ✅ ใช้ได้ทั้งวัน (ตามวันที่จอง)
- ✅ ไม่จำกัดจำนวนครั้งเล่นแต่ละเครื่อง

### 💰 **ราคาตามอายุ**

| กลุ่ม | อายุ | ราคา | `ticket_types.id` |
|------|------|------|-------------------|
| Adult | ≥ 12 ปี | 800฿ | `a1000000-...001` |
| Child | 3-11 ปี | 400฿ | `a1000000-...002` |
| Senior | ≥ 60 ปี | 400฿ | `a1000000-...003` |
| Infant | 0-2 ปี | ฟรี | `a1000000-...004` |

### 🎢 **เครื่องเล่นที่เข้าได้ (7 เครื่อง)**

#### **Kids Zone 1** (`b1000000-...001`)
- ✅ **Carousel (ม้าหมุน)** - `extra_price: 0฿, capacity: 0 (ไม่จำกัด)`
- ✅ **Ball House (บ้านบอล)** - `extra_price: 0฿, capacity: 0`

#### **Kids Zone 2** (`b1000000-...002`)
- ✅ **Mini Train (รถไฟรางจิ๋ว)** - `extra_price: 0฿, capacity: 0`

#### **Adventure Zone** (`b1000000-...003`)
- ✅ **Viking Ship (เรือไวกิ้ง)** - `extra_price: 0฿, capacity: 0`
- ✅ **Drop Tower (หอคอยทิ้งดิ่ง)** - `extra_price: 0฿, capacity: 0`

#### **4D-3D Zone** (`b1000000-...005`)
- ✅ **4D-3D Cinema (โรงภาพยนตร์)** - `extra_price: 0฿, capacity: 0`

#### **Cafe Zone** (`b1000000-...006`)
- ✅ ร้านอาหาร/เครื่องดื่ม (ไม่ใช่เครื่องเล่น)

---

## 2️⃣ **Ride Reservation (จองเครื่องเล่นพิเศษ)**

### 📌 **คุณสมบัติ**

- ⚠️ **ต้องจองรอบเวลาล่วงหน้า**
- ⚠️ **จำกัดที่นั่ง 20 คน/รอบ**
- ⚠️ **ต้องมีตั๋ว General Admission ก่อน**
- ⚠️ **จ่ายเพิ่ม 300฿/คน**

### 🎢 **เครื่องเล่นที่ต้องจอง (1 เครื่อง)**

#### **Roller Coaster Zone** (`b1000000-...004`)
- 🎢 **Roller Coaster (รถไฟเหาะตีลังกา)**
  - **ID**: `c1000000-0000-0000-0000-000000000007`
  - **Extra Price**: 300฿/คน
  - **Capacity**: 20 ที่นั่ง/รอบ
  - **รอบเวลา**: ทุก 30 นาที (10:00 - 17:00)
  - **ระบบ**: SELECT FOR UPDATE (Rust Service)

---

## 🔄 **Booking Flow สำหรับ Roller Coaster**

### **ขั้นตอนที่ 1: User เลือกรอบเวลา**

```
User → Frontend:
  - เลือกวันที่ (visit_date)
  - เลือกรอบเวลา (เช่น 10:00, 10:30, 11:00)
  - เลือกจำนวนที่นั่ง (seats)
```

### **ขั้นตอนที่ 2: Check Availability (Go Service)**

```typescript
// Node.js API Gateway เรียก Go gRPC
POST /api/booking/check-availability

→ BookingService.CheckAvailability(rideRoundId, seats)

Go Service:
  1. ค้นหา ride_round จาก ride_rounds table
  2. เช็ค: reserved_seats + seats <= capacity_per_round (20)
  3. Return: { available: true/false, remaining: number }
```

### **ขั้นตอนที่ 3: Calculate Price (Go Service)**

```typescript
POST /api/booking/calculate-price

→ PricingService.Calculate(items[])

items = [
  { ticket_type_id: 'adult', quantity: 2 },  // 800 * 2 = 1600
  { ticket_type_id: 'child', quantity: 1 }   // 400 * 1 = 400
]

Go Service:
  1. คำนวณราคาตั๋วเข้าสวน: 1600 + 400 = 2000฿
  2. เพิ่ม extra_price ของ Roller Coaster: 300 * 3 = 900฿
  3. Return: { total: 2900, breakdown: [...] }
```

### **ขั้นตอนที่ 4: Reserve Seat (Rust Service - CRITICAL)**

```typescript
POST /api/booking/confirm

→ InventoryService.ReserveSeat(bookingId, rideRoundId, seats)

Rust Service (Tonic gRPC):
  1. BEGIN TRANSACTION
  2. SELECT * FROM ride_rounds WHERE id = $1 FOR UPDATE  -- ล็อคแถว
  3. ตรวจสอบ: reserved_seats + seats <= capacity_per_round
  4. UPDATE ride_rounds SET reserved_seats = reserved_seats + seats
  5. INSERT INTO ride_reservations (booking_id, ride_round_id, seats)
  6. COMMIT

  ถ้าเกิน capacity:
    - ROLLBACK
    - Return error: "ที่นั่งเต็มแล้ว"
```

**เหตุผลที่ใช้ SELECT FOR UPDATE**:
- ป้องกัน **race condition** เมื่อ 2+ คนจองพร้อมกัน
- ตัวอย่าง:
  ```
  สถานการณ์: เหลือที่นั่ง 2 ที่, User A และ User B จองพร้อมกัน อย่างละ 2 ที่

  ❌ ไม่มี Lock:
    User A: SELECT reserved_seats → 18 (เหลือ 2)
    User B: SELECT reserved_seats → 18 (เหลือ 2)
    User A: UPDATE reserved_seats = 20 ✅
    User B: UPDATE reserved_seats = 20 ✅  ← ผิด! ควรเป็น 22 (overbooking)

  ✅ มี FOR UPDATE:
    User A: SELECT ... FOR UPDATE → ล็อคแถว
    User B: รอ...
    User A: UPDATE reserved_seats = 20, COMMIT → ปลดล็อค
    User B: SELECT ... FOR UPDATE → reserved_seats = 20 (เต็มแล้ว)
    User B: ROLLBACK → แจ้ง "ที่นั่งเต็ม"
  ```

### **ขั้นตอนที่ 5: Generate PromptPay QR (Node.js)**

```typescript
Node.js:
  1. สร้าง PromptPay QR code (amount=2900)
  2. บันทึก booking record
     - status: 'pending_payment'
     - total_amount: 2900
     - visit_date: '2024-03-25'
  3. Return QR code + expiresIn: 15min
```

### **ขั้นตอนที่ 6: Payment Confirmation (Webhook)**

```typescript
PaymentGateway → POST /api/payment/webhook

Node.js:
  1. ตรวจสอบ webhook signature
  2. เรียก PaymentService.ConfirmPayment(bookingId, txnId, amount)

Go Service:
  1. ตรวจสอบ amount ตรงกับ booking.total_amount
  2. UPDATE bookings SET status = 'paid'
  3. INSERT INTO payments (booking_id, transaction_id, amount, status='success')

Node.js:
  3. เรียก QrTicketService.GenerateTicket(bookingId)

Rust Service:
  1. สร้าง JWT token:
     {
       "sub": "booking_id",
       "booking_no": "BK-20240325-001",
       "valid_date": "2024-03-25",
       "zone_access": "Roller Coaster Zone",
       "guest_name": "สมชาย ใจดี"
     }
  2. สร้าง QR code image (Base64)
  3. UPDATE bookings SET qr_code_token = <jwt>

Node.js:
  4. ส่ง email พร้อม QR ticket
```

---

## 🚨 **Business Rules (จาก PAYAPPARK_BACKEND_CONTEXT.md)**

| Rule ID | Rule | Implementation |
|---------|------|----------------|
| **BR-BOOK-1** | Visit date ต้องเป็นอนาคต | `visit_date > today()` validation |
| **BR-BOOK-2** | Roller Coaster: max 20 seats/round | `SELECT FOR UPDATE` in Rust |
| **BR-BOOK-3** | Pricing: Adult(12+)=800, Child(3-11)=400, Infant(<3)=0 | Go PricingService |
| **BR-PAY-1** | ต้องจ่ายภายใน 15 นาที | Cron job ยกเลิก bookings หมดเวลา |
| **BR-QR-1** | QR valid เฉพาะวันที่จอง | `valid_date == today()` check |
| **BR-QR-2** | QR ใช้ได้ครั้งเดียว | Set `status='used'` after scan |

---

## 📊 **Database Tables ที่เกี่ยวข้อง**

### **attractions.zones** (6 zones)
```sql
SELECT * FROM attractions.zones ORDER BY name;
-- b1000000-...001  Kids Zone 1
-- b1000000-...002  Kids Zone 2
-- b1000000-...003  Adventure Zone
-- b1000000-...004  Roller Coaster Zone
-- b1000000-...005  4D-3D Zone
-- b1000000-...006  Cafe Zone
```

### **attractions.rides** (7 rides)
```sql
-- General Admission Rides (capacity=0, extra_price=0)
SELECT * FROM attractions.rides WHERE extra_price = 0;

-- Ride Reservation (capacity=20, extra_price=300)
SELECT * FROM attractions.rides WHERE extra_price > 0;
-- c1000000-...007  Roller Coaster  300.00  20
```

### **attractions.ride_rounds** (Roller Coaster only)
```sql
-- รอบเวลา Roller Coaster
SELECT * FROM attractions.ride_rounds
WHERE ride_id = 'c1000000-0000-0000-0000-000000000007'
ORDER BY start_time;

-- Structure:
-- id | ride_id | start_time | reserved_seats (0-20) | status
```

### **booking.ride_reservations**
```sql
-- การจองที่นั่งของแต่ละ booking
SELECT * FROM booking.ride_reservations
WHERE booking_id = '<uuid>';

-- Structure:
-- id | booking_id | ride_round_id | seats | status
```

---

## 🎯 **ตัวอย่าง Booking จริง**

### **กรณีที่ 1: ครอบครัว 4 คน (General Admission อย่างเดียว)**

```
Input:
  - Adult (30 ปี) x 2 คน
  - Child (8 ปี) x 1 คน
  - Infant (2 ปี) x 1 คน
  - visit_date: 2024-03-25

Calculation:
  800 * 2 = 1600
  400 * 1 = 400
  0 * 1 = 0
  Total: 2000฿

Access:
  ✅ ทุกโซน (ยกเว้น Roller Coaster Zone)
  ✅ เครื่องเล่นทั้งหมด 6 เครื่อง
  ❌ ไม่สามารถเข้า Roller Coaster
```

### **กรณีที่ 2: คู่รัก 2 คน + Roller Coaster**

```
Input:
  - Adult (25 ปี) x 2 คน
  - Ride Reservation: Roller Coaster รอบ 14:00 x 2 ที่นั่ง
  - visit_date: 2024-03-25

Calculation:
  General Admission: 800 * 2 = 1600฿
  Roller Coaster Extra: 300 * 2 = 600฿
  Total: 2200฿

Flow:
  1. CheckAvailability(ride_round_14:00, seats=2) → OK
  2. Calculate(items) → 2200฿
  3. ReserveSeat(booking_id, round_14:00, seats=2)
     - UPDATE ride_rounds SET reserved_seats = reserved_seats + 2
     - INSERT ride_reservations
  4. Generate PromptPay QR (2200฿)
  5. User จ่ายเงิน
  6. Generate QR Ticket พร้อม Roller Coaster slot

Access:
  ✅ ทุกโซน
  ✅ เครื่องเล่นทั้งหมด 6 เครื่อง
  ✅ Roller Coaster รอบ 14:00 (จองแล้ว)
```

---

## ⚠️ **Error Cases**

| Error | สถานการณ์ | Response |
|-------|----------|----------|
| `RIDE_FULL` | ที่นั่ง Roller Coaster เต็ม | `{ error: "ที่นั่งเต็มแล้ว กรุณาเลือกรอบอื่น" }` |
| `PAYMENT_EXPIRED` | จ่ายเงินเกิน 15 นาที | `{ error: "หมดเวลาชำระเงิน การจองถูกยกเลิก" }` |
| `QR_ALREADY_USED` | Scan QR ซ้ำ | `{ error: "QR ticket นี้ถูกใช้งานแล้ว" }` |
| `QR_WRONG_DATE` | Scan QR ไม่ตรงวันที่ | `{ error: "QR ticket ใช้ได้เฉพาะวันที่ 2024-03-25" }` |

---

## 📚 **References**

- [PAYAPPARK_BACKEND_CONTEXT.md](./PAYAPPARK_BACKEND_CONTEXT.md) - Full system context
- [supabase/migrations/006_seed_data.sql](./supabase/migrations/006_seed_data.sql) - Seed data
- SDD v1.0 - Software Design Document
- SRS v1.1 - Software Requirements Specification
