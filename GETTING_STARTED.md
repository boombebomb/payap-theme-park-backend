# 🚀 Getting Started — PayapPark Backend

วิธีเริ่มต้นใช้งาน PayapPark Backend System แบบ Step-by-Step

---

## ✅ สิ่งที่พร้อมใช้งานตอนนี้

### 1. API Gateway (Express.js) — **100% พร้อมใช้**

API Gateway สมบูรณ์แล้วและใช้งานได้ทันทีโดยไม่ต้องรอ gRPC services!

**Features ที่พร้อม:**
- ✅ Authentication & Authorization (JWT + OTP)
- ✅ Zones & Rides Management
- ✅ Booking System (create, calculate price, cancel)
- ✅ Payment (PromptPay QR, webhooks)
- ✅ QR Ticket Generation & Verification
- ✅ Rate Limiting & Security

### 2. Database (Supabase PostgreSQL) — **100% พร้อมใช้**

Schema สมบูรณ์พร้อม seed data:
- ✅ 4 ticket types (Adult, Child, Senior, Infant)
- ✅ 6 zones (Kids Zone 1&2, Adventure, Roller Coaster, 4D-3D, Cafe)
- ✅ 7 rides (6 general + 1 Roller Coaster ต้องจอง)
- ✅ 28 ride rounds (Roller Coaster วันนี้ + พรุ่งนี้)

### 3. Postman Collection — **พร้อมทดสอบ**

ไฟล์: `postman/PayapPark-API.postman_collection.json`

---

## 🏃 Quick Start (5 นาที)

### Step 1: Start API Gateway

```bash
cd /home/boomer/payap-theme-park-backend/services/api-gateway

# เช็คว่า .env มีครบแล้ว (มีอยู่แล้ว!)
cat .env

# รัน API Gateway
npm run start:dev
```

**คาดหวัง:** Server รันที่ `http://localhost:3000`

```
✅ Environment variables validated
🚀 PayapPark API Gateway running on :3000
📝 Environment: development
🔗 Booking Service: localhost:50051
🔗 ParkGuard Service: localhost:50052
```

### Step 2: Test ด้วย Postman

1. เปิด Postman
2. Import file: `postman/PayapPark-API.postman_collection.json`
3. ทดสอบตามลำดับ:

**Test Flow:**
```
1. Health Check          → ควรได้ 200 OK
2. Get Ticket Types      → เห็น 4 ประเภทตั๋ว
3. Get All Zones         → เห็น 6 โซน
4. Get All Rides         → เห็น 7 เครื่องเล่น
5. Register              → สร้าง user ใหม่, ได้ token
6. Get Ride Rounds       → เห็น 14 รอบ Roller Coaster
7. Calculate Price       → คำนวณราคา
8. Create Booking        → สร้างการจอง
9. Get My Bookings       → เห็นรายการจองของตัวเอง
10. Generate PromptPay QR → ได้ QR code สำหรับจ่ายเงิน
```

### Step 3: เช็ค Database

```bash
# เข้า Supabase Dashboard
https://supabase.com/dashboard/project/hvdtdmgoeefpivhttudq

# หรือใช้ psql
psql "postgresql://postgres.hvdtdmgoeefpivhttudq:q6CTSyPSGMmQPsXN@aws-1-us-east-1.pooler.supabase.com:6543/postgres"

-- ดู bookings ที่สร้างจาก Postman
SELECT * FROM booking.bookings ORDER BY created_at DESC LIMIT 5;

-- ดู booking items
SELECT * FROM booking.booking_items;
```

---

## 📊 สำหรับทำ SDD Documentation

ตอนนี้คุณมีทุกอย่างที่ต้องการสำหรับสร้าง SDD แล้ว:

### 1. ER Diagram — จาก Database Schema

**ไฟล์ที่ใช้:**
- `supabase/migrations/003_create_user_tables.sql` → profiles, otp_records
- `supabase/migrations/004_create_inventory_tables.sql` → zones, rides, ride_rounds
- `supabase/migrations/005_create_booking_tables.sql` → bookings, booking_items, ride_reservations, payments, ticket_scans

**Tables:**
```
auth (Supabase-managed)
  └─ users

public
  ├─ profiles
  └─ otp_records

attractions
  ├─ zones
  ├─ rides
  └─ ride_rounds

booking
  ├─ ticket_types
  ├─ bookings
  ├─ booking_items
  ├─ ride_reservations
  ├─ payments
  └─ ticket_scans
```

**Tools:**
- dbdiagram.io - วาง SQL แล้วได้ ER Diagram ทันที
- draw.io - วาดเอง
- pgAdmin - Auto-generate ER จาก database

### 2. Class Diagram — จาก TypeScript Code

**ไฟล์ที่ใช้:**
```
services/api-gateway/src/
├── types/index.ts          → Interfaces (User, Booking, Payment, etc.)
├── services/*.service.ts   → Business Logic Classes
├── repositories/*.repo.ts  → Data Access Classes
└── routes/*.routes.ts      → Controller Layer
```

**Classes ที่สำคัญ:**
- `AuthService`, `AuthRepository`
- `BookingService`, `BookingRepository`
- `PaymentService`, `PaymentRepository`
- `TicketService`, `TicketRepository`
- `ZoneService`, `RideService`

**Tools:**
- tplant (TypeScript → PlantUML)
- Visual Paradigm
- draw.io

### 3. Sequence Diagrams — จาก API Flows

**Flows ที่ต้องวาด:**

#### Flow 1: User Registration & Login
```
User → API Gateway → Supabase Auth → Database (profiles)
1. POST /api/auth/register
2. Supabase creates user
3. Insert profile
4. Generate JWT token
5. Return token to user
```

#### Flow 2: Booking Creation (with Roller Coaster)
```
User → API Gateway → Database
1. GET /api/tickets/types (ดูราคา)
2. GET /api/rides/.../rounds?date=... (ดูรอบว่าง)
3. POST /api/bookings/calculate (คำนวณราคา)
4. POST /api/bookings (สร้างจอง)
   → Insert bookings
   → Insert booking_items
   → Insert ride_reservations
   → Return booking
```

#### Flow 3: Payment & QR Ticket
```
User → API Gateway → Payment Gateway → Database
1. POST /api/payments/promptpay (ได้ QR code)
2. User จ่ายเงินผ่าน PromptPay
3. POST /api/payments/webhook (webhook จาก gateway)
   → Verify signature
   → Update booking status = 'paid'
   → Generate QR ticket (JWT)
   → Update qr_code_token
4. Email QR ticket to user
```

#### Flow 4: QR Ticket Verification (Gate)
```
Staff → API Gateway → Database
1. POST /api/tickets/verify (scan QR)
   → Verify JWT
   → Check visit_date
   → Check if already used
   → Insert ticket_scans
   → Update booking status = 'used'
2. Show "Valid" or "Invalid" on staff app
```

**Tools:**
- PlantUML
- Mermaid.js
- draw.io / Lucidchart
- Visual Paradigm

---

## 🔧 Advanced: ถ้าอยากลอง gRPC Services (Optional)

### Booking Service (Go)

```bash
# 1. Install protoc
sudo apt-get install -y protobuf-compiler

# 2. Install Go plugins
go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest

# 3. Generate proto code
make proto-gen

# 4. Start service
make start-booking
```

### ParkGuard Service (Rust)

```bash
# ⚠️ ยังไม่ได้ implement - ต้องสร้างโครงสร้าง Rust project ก่อน
```

---

## 📝 Recommended Next Steps

### สำหรับ SDD Documentation (ทำได้เลยตอนนี้!)

1. ✅ **ER Diagram** - ใช้ migration files
2. ✅ **Class Diagram** - ใช้ TypeScript code
3. ✅ **Sequence Diagrams** - ใช้ API flows ที่อธิบายข้างบน
4. ✅ **Test with Postman** - ใช้ collection ที่สร้างไว้แล้ว

### สำหรับ Production (ทำทีหลังได้)

1. ⏳ Complete Booking Service (Go + gRPC)
2. ⏳ Complete ParkGuard Service (Rust + gRPC)
3. ⏳ Integrate gRPC clients in API Gateway
4. ⏳ Deploy all services
5. ⏳ Add monitoring & logging

---

## 🎯 คุณพร้อมแล้วสำหรับ:

- ✅ ทดสอบ API ทั้งหมดด้วย Postman
- ✅ สร้าง ER Diagram จาก database schema
- ✅ สร้าง Class Diagram จาก TypeScript code
- ✅ สร้าง Sequence Diagram จาก API flows
- ✅ เขียน SDD documentation
- ✅ Demo ระบบให้อาจารย์ดู

**System ใช้งานได้เต็มรูปแบบสำหรับ MVP!** 🎉
