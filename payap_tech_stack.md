# 🏗️ Tech Stack - ระบบ Payap Theme Park (รายละเอียดฉบับสมบูรณ์)

---

## 📐 สถาปัตยกรรมระบบ (System Architecture)

```
┌──────────────────────────┐         ┌──────────────────────────┐
│     Frontend (Client)     │  REST   │     Backend (Server)      │
│     Next.js 16 + React 19 │───API──▶│     NestJS 11 + Prisma 6  │
│     Vercel (Deploy)       │  JSON   │     Docker (Deploy)       │
└────────┬─────────────────┘         └─────────┬────────────────┘
         │                                      │
         │ Supabase JS SDK                      │ Prisma ORM
         ▼                                      ▼
┌──────────────────────────┐         ┌──────────────────────────┐
│   Supabase Storage       │         │   PostgreSQL 15 (Alpine) │
│   (รูปภาพ/ไอคอนโซน)      │         │   Supabase (Cloud DB)    │
└──────────────────────────┘         └──────────────────────────┘
                                              │
                                    ┌─────────┴──────────┐
                                    │   Omise (Payment)   │
                                    │   PromptPay QR      │
                                    └─────────────────────┘
                                              │
                                    ┌─────────┴──────────┐
                                    │   Nodemailer SMTP   │
                                    │   (OTP Email)       │
                                    └─────────────────────┘
```

**รูปแบบสถาปัตยกรรม:** Client-Server Architecture (RESTful API)

---

## 🖥️ 1. Frontend

| หมวด | เทคโนโลยี | เวอร์ชัน | รายละเอียด |
|------|-----------|---------|-----------|
| **Framework** | Next.js | 16.1.6 | React Framework สำหรับ SSR/CSR, App Router |
| **UI Library** | React | 19.2.3 | Component-based UI Library |
| **DOM** | React DOM | 19.2.3 | React rendering for web |
| **Language** | JavaScript (JSX) | ES2023+ | ไฟล์หน้าเว็บเป็น [.js](file:///home/boomer/payap_park-frontend/src/app/page.js) / [.jsx](file:///home/boomer/payap_park-frontend/src/components/Footer.jsx) |
| **Type System** | TypeScript | (config, hooks) | ใช้ใน config, hooks, tests |
| **CSS** | Tailwind CSS | 4.x | Utility-first CSS framework |
| **3D Rendering** | Three.js | 0.183.1 | 3D WebGL rendering engine |
| **3D React** | @react-three/fiber | 9.5.0 | React renderer สำหรับ Three.js |
| **3D Helpers** | @react-three/drei | 10.7.7 | Collection of useful helpers สำหรับ R3F |
| **Storage Client** | @supabase/supabase-js | 2.99.0 | Supabase SDK สำหรับอัปโหลดรูปและจัดการ Storage |
| **Linting** | ESLint | 9.x | Code quality checker |
| **Testing** | Playwright | 1.58.2 | Browser automation testing (E2E) |
| **Deploy** | Vercel | - | Hosting platform สำหรับ Next.js |

### Frontend Components สำคัญ:
| Component | ไฟล์ | คำอธิบาย |
|-----------|------|---------|
| [ZonePickerModal](file:///home/boomer/payap_park-frontend/src/components/ZonePickerModal.jsx#5-136) | [ZonePickerModal.jsx](file:///home/boomer/payap_park-frontend/src/components/ZonePickerModal.jsx) | Modal สำหรับเลือกโซนสวนสนุก (แสดง 5 โซน Grid 3+2) |
| [ZoneModal](file:///home/boomer/payap_park-frontend/src/components/ZoneModal.jsx#41-1125) | [ZoneModal.jsx](file:///home/boomer/payap_park-frontend/src/components/ZoneModal.jsx) | รายละเอียดโซน จองตั๋ว เลือกรอบ เลือกที่นั่ง |
| [CoasterModel](file:///home/boomer/payap_park-frontend/src/components/Three/CoasterModel.jsx#94-201) | [Three/CoasterModel.jsx](file:///home/boomer/payap_park-frontend/src/components/Three/CoasterModel.jsx) | 3D Model รถไฟเหาะ (Three.js) พร้อมเลือกที่นั่ง |
| [PaymentModal](file:///home/boomer/payap_park-frontend/src/components/PaymentModal.jsx#7-561) | [PaymentModal.jsx](file:///home/boomer/payap_park-frontend/src/components/PaymentModal.jsx) | Modal ชำระเงินผ่าน PromptPay QR Code |
| `TicketModal` | [TicketModal.jsx](file:///home/boomer/payap_park-frontend/src/components/TicketModal.jsx) | แสดง E-Ticket หลังชำระเงินสำเร็จ |
| `CartSidebar` | [CartSidebar.jsx](file:///home/boomer/payap_park-frontend/src/components/CartSidebar.jsx) | ตะกร้าสินค้า (Sidebar) |
| `AdminSidebar` | [AdminSidebar.jsx](file:///home/boomer/payap_park-frontend/src/components/AdminSidebar.jsx) | เมนู Admin Dashboard |
| `ARViewer` | [ARViewer.jsx](file:///home/boomer/payap_park-frontend/src/components/ARViewer.jsx) | แสดง 3D Model ในรูปแบบ AR Viewer |
| `AuthContext` | [context/AuthContext.js](file:///home/boomer/payap_park-frontend/src/context/AuthContext.js) | Context สำหรับจัดการ Authentication State (JWT) |
| `api.config` | [config/api.config.ts](file:///home/boomer/payap_park-frontend/src/config/api.config.ts) | Configuration กลางของ API Endpoints ทั้งหมด |

---

## ⚙️ 2. Backend

| หมวด | เทคโนโลยี | เวอร์ชัน | รายละเอียด |
|------|-----------|---------|-----------|
| **Framework** | NestJS | 11.0.1 | Progressive Node.js framework (Modular, DI) |
| **Language** | TypeScript | 5.7.3 | Strongly-typed JavaScript |
| **Runtime** | Node.js | 18 (Alpine) | JavaScript runtime |
| **ORM** | Prisma | 6.19.2 | Type-safe database ORM |
| **Database** | PostgreSQL | 15 (Alpine) | Relational database |
| **Auth - JWT** | @nestjs/jwt | 11.0.2 | JSON Web Token สำหรับ authentication |
| **Auth - Passport** | @nestjs/passport + passport-jwt | 11.0.5 / 4.0.1 | Authentication middleware (Bearer Token) |
| **Password Hash** | bcrypt | 6.0.0 | Password hashing (salt 10 rounds) |
| **Email** | Nodemailer | 8.0.2 | SMTP email สำหรับส่ง OTP |
| **Payment Gateway** | Omise | 1.1.0 | PromptPay QR Code payment |
| **Validation** | class-validator + class-transformer | 0.15.1 / 0.5.1 | DTO validation & transformation |
| **Config** | @nestjs/config | 4.0.3 | Environment variables management |
| **Async** | RxJS | 7.8.1 | Reactive programming |

### Backend Modules:
| Module | Controller | Service | API Prefix | คำอธิบาย |
|--------|-----------|---------|-----------|---------|
| **AuthModule** | [AuthController](file:///home/boomer/payap-theme-park-backend/api/src/auth/auth.controller.ts#6-198) | [AuthService](file:///home/boomer/payap-theme-park-backend/api/src/auth/auth.service.ts#8-146) | `/api/auth` | Login, Register, OTP, Reset Password |
| **UsersModule** | [UsersController](file:///home/boomer/payap-theme-park-backend/api/src/users/users.controller.ts#6-90) | [UsersService](file:///home/boomer/payap-theme-park-backend/api/src/users/users.service.ts#6-172) | `/api/users` | CRUD ผู้ใช้, Profile, Toggle Status |
| **ZonesModule** | [ZonesController](file:///home/boomer/payap-theme-park-backend/api/src/zones/zones.controller.ts#7-49) | [ZonesService](file:///home/boomer/payap-theme-park-backend/api/src/zones/zones.service.ts#4-81) | `/api/zones` | CRUD โซน, Toggle Status |
| **RidesModule** | [RidesController](file:///home/boomer/payap-theme-park-backend/api/src/rides/rides.controller.ts#7-54) | [RidesService](file:///home/boomer/payap-theme-park-backend/api/src/rides/rides.service.ts#4-114) | `/api/rides` | CRUD เครื่องเล่น, จัดการรอบเวลา |
| **BookingModule** | [BookingController](file:///home/boomer/payap-theme-park-backend/api/src/booking/booking.controller.ts#7-71) | [BookingService](file:///home/boomer/payap-theme-park-backend/api/src/booking/booking.service.ts#6-319) | `/api/booking` | คำนวณราคา, สร้าง Booking, ประวัติ |
| **PaymentsModule** | [PaymentsController](file:///home/boomer/payap-theme-park-backend/api/src/payments/payments.controller.ts#4-31) | [PaymentsService](file:///home/boomer/payap-theme-park-backend/api/src/payments/payments.service.ts#5-138) | `/api/payments` | Omise Webhook, PromptPay QR |
| **TicketsModule** | `TicketsController` | [TicketsService](file:///home/boomer/payap-theme-park-backend/api/src/tickets/tickets.service.ts#6-142) | `/api/tickets` | สร้าง E-Ticket (JWT QR), Verify |
| **AdminModule** | [AdminController](file:///home/boomer/payap-theme-park-backend/api/src/admin/admin.controller.ts#6-22) | [AdminService](file:///home/boomer/payap-theme-park-backend/api/src/admin/admin.service.ts#3-24) | `/api/admin` | Dashboard Stats, Recent Bookings |
| **PrismaModule** | - | `PrismaService` | - | Database connection service |

### Auth Guards:
| Guard | ไฟล์ | คำอธิบาย |
|-------|------|---------|
| `JwtAuthGuard` | [jwt-auth.guard.ts](file:///home/boomer/payap-theme-park-backend/api/src/auth/jwt-auth.guard.ts) | บังคับ Login (Bearer Token required) |
| `OptionalJwtAuthGuard` | [optional-jwt-auth.guard.ts](file:///home/boomer/payap-theme-park-backend/api/src/auth/guards/optional-jwt-auth.guard.ts) | Optional Login (Guest ก็ได้) |
| `RolesGuard` + `@Roles()` | [role.guard.ts](file:///home/boomer/payap-theme-park-backend/api/src/auth/guards/role.guard.ts) | ตรวจ Role (ADMIN/STAFF/MEMBER) |

---

## 🗄️ 3. Database Schema (Prisma Models)

| Model | Table Name | คำอธิบาย | Relations |
|-------|-----------|---------|-----------|
| [User](file:///home/boomer/payap_park-frontend/src/services/admin.service.ts#98-107) | `users` | ผู้ใช้งาน (email, password, role, status) | → Profile, Booking[], OtpRecord[], TicketScan[] |
| [Profile](file:///home/boomer/payap-theme-park-backend/api/src/users/users.controller.ts#73-77) | `profiles` | โปรไฟล์ผู้ใช้ (ชื่อ, นามสกุล, เบอร์, ID) | → User (1:1) |
| [Zone](file:///home/boomer/payap_park-frontend/src/services/rides.service.ts#9-15) | `zones` | โซนสวนสนุก (ชื่อ, รูป, สถานะ) | → Ride[] |
| [Ride](file:///home/boomer/payap_park-frontend/src/services/rides.service.ts#16-26) | `rides` | เครื่องเล่น (ชื่อ, ราคาเพิ่ม, ความจุ, 3D URL) | → Zone, RideRound[] |
| [RideRound](file:///home/boomer/payap_park-frontend/src/services/rides.service.ts#27-34) | `ride_rounds` | รอบเวลาเครื่องเล่น (เริ่ม, จบ, จำนวนจอง) | → Ride, RideReservation[] |
| `RideReservation` | `ride_reservations` | การจองรอบเครื่องเล่น | → Booking, RideRound |
| [Booking](file:///home/boomer/payap_park-frontend/src/services/booking.service.ts#24-40) | `bookings` | การจองตั๋ว (เลขจอง, ยอด, สถานะ, QR Token) | → User, BookingItem[], Payment[], RideReservation[], TicketScan[] |
| [BookingItem](file:///home/boomer/payap_park-frontend/src/services/booking.service.ts#9-13) | `booking_items` | รายการตั๋วใน Booking | → Booking, TicketType |
| `TicketType` | `ticket_types` | ประเภทตั๋ว (ชื่อ, ราคา, อายุ) | → BookingItem[] |
| [Payment](file:///home/boomer/payap_park-frontend/src/components/PaymentModal.jsx#7-561) | `payments` | รายการชำระเงิน (transaction_id, สถานะ) | → Booking |
| `TicketScan` | `ticket_scans` | บันทึกการสแกนตั๋ว (ผล, พนักงาน) | → Booking, User(staff) |
| `OtpRecord` | `otp_records` | OTP สำหรับ Reset Password (hash, ref, หมดอายุ) | → User |

**Database Index ที่สำคัญ:** booking_no, status, user_id, visit_date, transaction_id, otp_ref, ride_id, start_time

---

## 🧪 4. Testing Stack

| เครื่องมือ | ใช้ที่ | คำอธิบาย |
|-----------|-------|---------|
| **Jest** 30.0 | Backend | Unit Test + Integration Test (NestJS) |
| **ts-jest** 29.2.5 | Backend | TypeScript transform สำหรับ Jest |
| **Supertest** 7.0 | Backend | HTTP request testing |
| **@nestjs/testing** 11.0.1 | Backend | NestJS testing utilities |
| **Playwright** 1.58.2 | Frontend | E2E Browser testing (Chromium) |

---

## 🐳 5. DevOps & Infrastructure

| หมวด | เทคโนโลยี | รายละเอียด |
|------|-----------|-----------|
| **Containerization** | Docker + Docker Compose v3.8 | Containerize Backend + DB |
| **Backend Container** | `node:18-alpine` | Lightweight Node.js image |
| **DB Container** | `postgres:15-alpine` | PostgreSQL with auto-migration |
| **Frontend Deploy** | Vercel | Auto deploy จาก Git |
| **Cloud Database** | Supabase (PostgreSQL) | Managed PostgreSQL + Storage |
| **File Storage** | Supabase Storage | Bucket `icon` สำหรับรูปโซน |
| **Migration** | Prisma Migrate | Database schema versioning |

---

## 🔐 6. Security

| หมวด | รายละเอียด |
|------|-----------|
| **Authentication** | JWT Bearer Token (HS256) ผ่าน Passport.js Strategy |
| **Password Storage** | bcrypt hash (10 salt rounds) |
| **OTP** | 6 หลัก + bcrypt hash + หมดอายุ 5 นาที + ล็อก 5 ครั้ง |
| **CORS** | เปิด `origin: true` + `credentials: true` |
| **Role-Based Access** | 3 roles: `admin`, `staff`, `member` ผ่าน `RolesGuard` |
| **HTTP Headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection` |
| **API Global Prefix** | `/api` prefix สำหรับทุก endpoint |
| **Email Enumeration Prevention** | Forgot Password ส่งคืน success เสมอ (ไม่เปิดเผย Email ไม่มี) |

---

## 🔌 7. External Services & APIs

| Service | ใช้สำหรับ | Integration |
|---------|---------|-------------|
| **Omise** | ชำระเงิน PromptPay QR Code | `omise` npm package → `PaymentsService.generatePromptPay()` |
| **Supabase** | Cloud PostgreSQL + File Storage | `@supabase/supabase-js` SDK (Frontend) + Direct URL (Backend) |
| **SMTP (Gmail)** | ส่ง OTP Email | `nodemailer` → `AuthService.generateOTP()` |
| **Vercel** | Frontend Hosting | Auto-deploy + Edge Network |

---

## 📁 8. Project Structure

```
payap-theme-park-backend/
├── api/
│   ├── src/
│   │   ├── admin/          # AdminController, AdminService
│   │   ├── auth/           # AuthController, AuthService, Guards, JWT Strategy
│   │   ├── booking/        # BookingController, BookingService
│   │   ├── payments/       # PaymentsController, PaymentsService (Omise)
│   │   ├── prisma/         # PrismaService (DB Connection)
│   │   ├── rides/          # RidesController, RidesService
│   │   ├── tickets/        # TicketsController, TicketsService
│   │   ├── users/          # UsersController, UsersService
│   │   ├── zones/          # ZonesController, ZonesService
│   │   ├── app.module.ts   # Root Module
│   │   └── main.ts         # Bootstrap (Port 4000, CORS, /api prefix)
│   ├── prisma/
│   │   ├── schema.prisma   # 12 Models (DB Schema)
│   │   └── seed.ts         # Seed data
│   ├── Dockerfile          # node:18-alpine
│   └── package.json
├── docker-compose.yml      # PostgreSQL 15 + NestJS API
└── supabase/
    └── migrations/         # SQL Migration files

payap_park-frontend/
├── src/
│   ├── app/
│   │   └── page.js         # Main page (Landing + Booking UI)
│   ├── components/
│   │   ├── Three/          # 3D Components (CoasterModel, etc.)
│   │   ├── admin/          # Admin Dashboard Components
│   │   ├── ZonePickerModal.jsx
│   │   ├── ZoneModal.jsx
│   │   ├── PaymentModal.jsx
│   │   ├── TicketModal.jsx
│   │   ├── CartSidebar.jsx
│   │   └── ...
│   ├── config/
│   │   └── api.config.ts   # API Endpoints Configuration
│   ├── context/
│   │   └── AuthContext.js   # JWT Auth State Management
│   ├── data/
│   │   └── zones.js        # Zone data definitions
│   └── services/
│       └── api.service.ts   # API Service Layer
├── tests/
│   ├── page.spec.ts
│   ├── booking.spec.ts
│   └── booking-flow.spec.ts
├── vercel.json             # Vercel deployment config
└── package.json
```

---

## 📊 สรุปเวอร์ชันหลัก

| Stack | เทคโนโลยี | เวอร์ชัน |
|-------|-----------|---------|
| Frontend Framework | Next.js | **16.1.6** |
| UI Library | React | **19.2.3** |
| 3D Engine | Three.js | **0.183.1** |
| Backend Framework | NestJS | **11.0.1** |
| Database ORM | Prisma | **6.19.2** |
| Database | PostgreSQL | **15** |
| Language | TypeScript | **5.7.3** |
| Runtime | Node.js | **18** |
| Payment | Omise | **1.1.0** |
| Testing (E2E) | Playwright | **1.58.2** |
| Testing (Unit) | Jest | **30.0.0** |
