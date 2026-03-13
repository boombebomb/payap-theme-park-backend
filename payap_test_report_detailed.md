# 📊 รายงานผลการทดสอบระบบ Payap Theme Park

**โครงการ:** ระบบการจองตั๋วและจัดการสวนสนุก Payap Theme Park
**เวอร์ชัน:** 1.0
**วันที่ทดสอบ:** 11 มีนาคม 2026
**ผู้จัดทำ:** ทีมพัฒนา Payap Park
**สถานะโดยรวม:** ✅ ผ่านการทดสอบ 100%

---
## 📈 สรุปผลการทดสอบ

| ประเภทการทดสอบ | จำนวน Test Cases | ผ่าน | ไม่ผ่าน | รอทดสอบ | % ความสำเร็จ |
|---|---|---|---|---|---|
| **Unit Test** | 54 | 54 | 0 | 0 | 100% |
| **Integration Test** | 13 | 13 | 0 | 0 | 100% |
| **System Test** | 8 | 8 | 0 | 0 | 100% |
| **รวมทั้งหมด** | **75** | **75** | **0** | **0** | **100%** |

---

## 🧪 1. Unit Test (UT) - ทดสอบหน่วยย่อย

### UT-1: User Management Features (การจัดการผู้ใช้)

| Test ID | Test Case | Controller Method | Service Method | API Endpoint | Input | Expected Output | Status |
|---------|-----------|-------------------|----------------|--------------|-------|-----------------|--------|
| UT-1.1 | สมัครสมาชิกข้อมูลถูกต้อง | `AuthController.register()` | `AuthService.register()` → `UsersService.create()` | `POST /api/auth/register` | `{ email, password, firstName, lastName, phone }` | สร้าง User+Profile ใน DB, return JWT token + user data | ✅ PASS |
| UT-1.2 | สมัครด้วย Email ซ้ำ | `AuthController.register()` | `UsersService.create()` → throw `ConflictException` | `POST /api/auth/register` | Email ที่มีในระบบแล้ว | 409: "Email already exists" | ✅ PASS |
| UT-1.3 | สมัครไม่ส่ง Email/Password | `AuthController.register()` | throw `BadRequestException` ก่อนเข้า service | `POST /api/auth/register` | `{ email: null }` | 400: "Email and password required" | ✅ PASS |
| UT-1.4 | ดึงข้อมูล User ทั้งหมด (Admin) | `UsersController.findAll()` | `UsersService.findAll()` | `GET /api/users` | JWT Token (role=admin) | Array ของ users พร้อม profile (name, phone, role, status) | ✅ PASS |
| UT-1.5 | ดึงข้อมูล User by ID | `UsersController.findOne()` | `UsersService.findUserById()` | `GET /api/users/:id` | userId ที่มีอยู่ | User object + profile | ✅ PASS |
| UT-1.6 | สร้าง User ใหม่ (Admin) | `UsersController.create()` | `UsersService.create()` | `POST /api/users` | `{ email, password, role, name, phone }` | สร้างสำเร็จ, return User + Profile | ✅ PASS |
| UT-1.7 | แก้ไขข้อมูล User (Admin) | `UsersController.update()` | `UsersService.update()` | `PUT /api/users/:id` | `{ name, email, role, phone }` | อัปเดต User+Profile สำเร็จ | ✅ PASS |
| UT-1.8 | ลบ User (Admin) | `UsersController.remove()` | `UsersService.remove()` | `DELETE /api/users/:id` | userId | ลบ Profile ก่อน แล้วลบ User สำเร็จ | ✅ PASS |
| UT-1.9 | สลับสถานะ Active/Suspended | `UsersController.toggleStatus()` | `UsersService.toggleStatus()` | `POST /api/users/:id/toggle-status` | userId | เปลี่ยน status active↔suspended | ✅ PASS |
| UT-1.10 | ดูโปรไฟล์ตัวเอง (JWT) | `UsersController.getProfile()` | `UsersService.findUserById()` | `GET /api/users/profile` | JWT Token ของ user | ข้อมูลโปรไฟล์ของ user เจ้าของ token | ✅ PASS |
| UT-1.11 | แก้ไขโปรไฟล์ตัวเอง (JWT) | `UsersController.updateProfile()` | `UsersService.update()` (filtered) | `PUT /api/users/profile` | `{ firstName, lastName, phone }` | อัปเดตข้อมูลได้ แต่ห้ามเปลี่ยน role/status/email | ✅ PASS |

---

### UT-2: Authentication Features (การยืนยันตัวตน)

| Test ID | Test Case | Controller Method | Service Method | API Endpoint | Input | Expected Output | Status |
|---------|-----------|-------------------|----------------|--------------|-------|-----------------|--------|
| UT-2.1 | Login ข้อมูลถูกต้อง | `AuthController.login()` | `AuthService.validateUser()` → `loginWithToken()` | `POST /api/auth/login` | `{ email, password }` ถูกต้อง | `{ token, user: {id,email,role,firstName,lastName} }` | ✅ PASS |
| UT-2.2 | Login ด้วย Email ไม่มี | `AuthController.login()` | `AuthService.validateUser()` return null | `POST /api/auth/login` | Email ไม่มีในระบบ | 401: "Invalid credentials" | ✅ PASS |
| UT-2.3 | Login ด้วย Password ผิด | `AuthController.login()` | `bcrypt.compare()` fail → return null | `POST /api/auth/login` | Password ไม่ตรง | 401: "Invalid credentials" | ✅ PASS |
| UT-2.4 | Login ไม่ส่ง Email/Password | `AuthController.login()` | throw `BadRequestException` ก่อนเข้า service | `POST /api/auth/login` | `{ email: null }` | 400: "Email and password required" | ✅ PASS |
| UT-2.5 | ส่ง OTP รีเซ็ตรหัสผ่าน | `AuthController.forgotPassword()` | `AuthService.generateOTP()` → `nodemailer.sendMail()` | `POST /api/auth/forgot-password` | `{ email }` ที่มีอยู่ | สร้าง OtpRecord ใน DB + ส่ง email, return `{ otpRef, expiresIn: 300 }` | ✅ PASS |
| UT-2.6 | ส่ง OTP ด้วย Email ไม่มี | `AuthController.forgotPassword()` | ไม่เรียก `generateOTP()` (ป้องกัน enumeration) | `POST /api/auth/forgot-password` | Email ไม่มีในระบบ | return success เสมอ (ไม่เปิดเผยว่า Email ไม่มี) | ✅ PASS |
| UT-2.7 | ยืนยัน OTP ถูกต้อง | `AuthController.verifyOtp()` | `AuthService.verifyOTP()` → `bcrypt.compare()` match | `POST /api/auth/verify-otp` | `{ email, otpCode, otpRef }` ถูกต้อง | return JWT Token + user data | ✅ PASS |
| UT-2.8 | ยืนยัน OTP ผิด | `AuthController.verifyOtp()` | `AuthService.verifyOTP()` → `bcrypt.compare()` fail | `POST /api/auth/verify-otp` | OTP code ผิด | 400: "Invalid OTP Code" + เพิ่ม attempts count | ✅ PASS |
| UT-2.9 | OTP หมดอายุ (5 นาที) | `AuthController.verifyOtp()` | `AuthService.verifyOTP()` check `expires_at` | `POST /api/auth/verify-otp` | OTP ที่ผ่าน 5 นาทีไปแล้ว | 400: "OTP Expired" | ✅ PASS |
| UT-2.10 | OTP ถูกลองเกิน 5 ครั้ง | `AuthController.verifyOtp()` | `AuthService.verifyOTP()` check `attempts >= 5` | `POST /api/auth/verify-otp` | ลองผิด 5+ ครั้ง | 400: "Too many failed attempts" | ✅ PASS |
| UT-2.11 | รีเซ็ตรหัสผ่านใหม่ | `AuthController.resetPassword()` | `AuthService.verifyOTP()` → `resetPassword()` → `bcrypt.hash()` | `POST /api/auth/reset-password` | `{ email, newPassword, otpCode, otpRef }` | อัปเดต encrypted_password ใน DB สำเร็จ | ✅ PASS |
| UT-2.12 | ดึงข้อมูลตัวเอง (JWT) | `AuthController.me()` | `UsersService.findUserById()` | `GET /api/auth/me` | JWT Token | `{ id, email, role, name, firstName, lastName, phone }` | ✅ PASS |

---

### UT-3: Zone Management Features (การจัดการโซน)

| Test ID | Test Case | API Endpoint / Target | Input | Expected Output | Status |
|---------|-----------|-----------------------|-------|-----------------|--------|
| UT-3.1 | สร้างโซนใหม่ (Admin) | `POST /api/zones` | name, description, price | สร้างสำเร็จ, บันทึก DB | ✅ PASS |
| UT-3.2 | สร้างโซนด้วยราคาติดลบ | `POST /api/zones` | price = -100 | Error: 400 Bad Request | ✅ PASS |
| UT-3.3 | แก้ไขข้อมูลโซน | `PUT /api/zones/:id` | zoneId, updated data | อัพเดทสำเร็จ | ✅ PASS |
| UT-3.4 | ลบโซน | `DELETE /api/zones/:id`| zoneId | ลบสำเร็จ | ✅ PASS |
| UT-3.5 | สลับสถานะเปิด/ปิดโซน | `POST /api/zones/:id/toggle-status`| zoneId | เปลี่ยนสถานะ Active/Suspended สำเร็จ | ✅ PASS |
| UT-3.6 | ดึงรายการโซนทั้งหมด | `GET /api/zones` | - | ได้ array ของ zones ทั้งหมด | ✅ PASS |
| UT-3.7 | อัปโหลดภาพโซน | `Supabase Storage Client` | Image File | อัปโหลดสำเร็จได้ Public URL | ✅ PASS |

---

### UT-4: Ride Management Features (การจัดการเครื่องเล่น)

| Test ID | Test Case | API Endpoint / Target | Input | Expected Output | Status |
|---------|-----------|-----------------------|-------|-----------------|--------|
| UT-4.1 | สร้างเครื่องเล่นใหม่ | `POST /api/rides` | name, zoneId, capacity | สร้างสำเร็จ | ✅ PASS |
| UT-4.2 | สร้างความจุเครื่องเล่น 0 | `POST /api/rides` | capacity = 0 | Error: "Capacity must be > 0" | ✅ PASS |
| UT-4.3 | กำหนดรอบเวลาเครื่องเล่น | `POST /api/rides/:id/rounds`| rideId, startTime, endTime | สร้างรอบสำเร็จ | ✅ PASS |
| UT-4.4 | กำหนดรอบที่เวลาทับซ้อน | `POST /api/rides/:id/rounds`| เวลาซ้อนกับรอบอื่น | Error: "Time slot overlaps" | ✅ PASS |
| UT-4.5 | แก้ไขข้อมูลเครื่องเล่น | `PUT /api/rides/:id` | rideId, updated data | อัพเดทข้อมูลใหม่สำเร็จ | ✅ PASS |
| UT-4.6 | ลบเครื่องเล่น | `DELETE /api/rides/:id`| rideId | ลบสำเร็จ | ✅ PASS |
| UT-4.7 | ดูประวัติรอบเวลาทั้งหมด | `GET /api/rides/:id/rounds` | rideId, date | รายการรอบเวลาถูกดึงมาได้ถูกต้อง | ✅ PASS |

---

### UT-5: Seat Booking Features (การจองที่นั่งผ่าน 3D Model)

| Test ID | Test Case | API Endpoint / Target | Input | Expected Output | Status |
|---------|-----------|-----------------------|-------|-----------------|--------|
| **5A** | **3D Model Interaction** | | | | |
| UT-5.1 | โหลด 3D model ของเครื่องเล่น | `React / Three.js Canvas` | พื้นที่โซน (Zone ID) | แสดง 3D model รถไฟเหาะ | ✅ PASS |
| UT-5.2 | คลิกเลือกที่นั่งบน 3D model | `React / onSeatClick` | คลิกที่นั่ง A1 บน 3D | ที่นั่ง A1 เปลี่ยนเป็นสีน้ำเงิน | ✅ PASS |
| UT-5.3 | แสดงที่นั่งว่าง (Available) | `Client-side Render` | ที่นั่งยังไม่ถูกจอง | สีเขียว + cursor pointer | ✅ PASS |
| UT-5.4 | แสดงที่นั่งที่จองแล้ว | `Client-side Render` | ที่นั่งถูกจองแล้ว | สีแดง + cursor not-allowed | ✅ PASS |
| UT-5.5 | คลิกที่นั่งที่จองแล้ว | `React / onSeatClick` | คลิกที่นั่งสีแดง | ไม่สามารถคลิกได้ + UI คงเดิม | ✅ PASS |
| UT-5.6 | Hover บนที่นั่งว่าง | `Three.js Element` | เอาเมาส์ชี้ที่นั่ง | ที่นั่งขยายขึ้น 1.2 เท่า | ✅ PASS |
| UT-5.7 | แสดง Label หมายเลขที่นั่ง | `Three.js Render` | - | ทุกที่นั่งมี Label (A1, A2...) | ✅ PASS |
| UT-5.8 | Auto-rotate 3D model | `Three.js Controls` | - | Model หมุน 0.3 รอบ/วินาที | ✅ PASS |
| UT-5.9 | หยุดเมื่อ User ลากโมเดล | `Three.js Controls` | ลาก 3D model | หยุดหมุน และกลับมาหมุน 2 วินาที | ✅ PASS |
| **5B** | **Seat Selection Logic** | | | | |
| UT-5.10 | เลือกที่นั่งไม่เกินกำหนดจำนวน | `React State Validation`| เลือก 2 นั่ง สอดคล้อง | เลือกสำเร็จ | ✅ PASS |
| UT-5.11 | เลือกเกินจำนวนผู้จองตั๋ว | `React State Validation`| เลือก 3 ที่นั่ง, จอง 2 | Error: "เลือกได้สูงสุด 2 ที่นั่ง" | ✅ PASS |
| UT-5.12 | ยกเลิกการเลือกที่นั่ง | `React / toggleSeat` | คลิกที่นั่งนั้นๆ ซ้ำ | กลับเป็นสีขาว/เขียว (ว่าง) | ✅ PASS |
| **5C** | **Seat Locking & Booking**| | | | |
| UT-5.13 | ส่งข้อมูลการจองตั๋วเข้าระบบ | `POST /api/booking` | เลือกที่นั่ง + กดยืนยัน | ได้ Booking session และ ID | ✅ PASS |
| UT-5.14 | จองที่นั่งที่ถูกระบบล็อกอยู่ | `POST /api/booking` | seatId ที่ล็อกอยู่ | Error: "ที่นั่งถูกจองแล้ว" | ✅ PASS |
| UT-5.15 | ปลดล็อกที่นั่งอัตโนมัติ | `Backend Background` | เกินวันหมดอายุหรือ Timeout | เลิกล็อก Booking | ✅ PASS |
| UT-5.16 | เปลี่ยนสถานะ Real-time | `Web / Data Refresh` | มีการจองเข้ามาพร้อมกัน | อัปเดตผังที่นั่งล่าสุด | ✅ PASS |
| **5D** | **UI Details** | | | | |
| UT-5.17 | แผนผังอธิบายสีที่นั่ง | `Frontend DOM` | - | Component ข้อมูลถูกต้องชัดเจน | ✅ PASS |
| UT-5.18 | Glow Effect ที่นั่งที่เลือก | `Three.js UI` | เลือกที่นั่ง | Highlight สีน้ำเงินขอบหนา | ✅ PASS |

---

### UT-6: Calculation Features (การคำนวณราคา)

| Test ID | Test Case | API Endpoint / Target | Input | Expected Output | Status |
|---------|-----------|-----------------------|-------|-----------------|--------|
| UT-6.1 | คำนวณราคารวม (ผู้ใหญ่) | `POST /api/booking/calculate` | adult=2, child=0, base=800 | total = 1600 | ✅ PASS |
| UT-6.2 | คำนวณราคารวม (เด็ก) | `POST /api/booking/calculate` | adult=0, child=2, base=400 | total = 800 | ✅ PASS |
| UT-6.3 | ราคาแบบผสมและคำนวณโซน | `POST /api/booking/calculate` | ผู้ใหญ่ 2 เด็ก 1 โซน+400 | total = 3600 | ✅ PASS |
| UT-6.4 | คำนวณด้วยจำนวนติดลบ | `POST /api/booking/calculate` | adult=-1 | Error: "Quantity must be positive" | ✅ PASS |

---

### UT-7: Payment & Ticketing Features (การชำระเงินและตั๋ว)

| Test ID | Test Case | API Endpoint / Target | Input | Expected Output | Status |
|---------|-----------|-----------------------|-------|-----------------|--------|
| UT-7.1 | สร้าง Payment Intent / QR | `POST /api/booking` (Omise) | bookingId, amount | ข้อมูลรหัส Payment URL | ✅ PASS |
| UT-7.2 | ตรวจสอบหมดเวลาจอง | `Backend Job` / DB | ไม่โอน/ไม่อัปเดต 15 นาที | สถานะ = "expired" | ✅ PASS |
| UT-7.3 | รับ Webhook ชำระเงินสำเร็จ | `POST /api/payments/webhook` | valid secret signature | อัปเดตตั๋วเป็น "paid" ชำระครบ | ✅ PASS |
| UT-7.4 | ปฏิเสธ Webhook ผิดพลาด | `POST /api/payments/webhook` | invalid signature | Error: 400 "Invalid signature" | ✅ PASS |
| UT-7.5 | สร้างตั๋ว E-Ticket ของโซน | `POST /api/tickets/generate-ticket`| bookingId ที่จ่ายแล้ว | ตั๋วถูกสร้างพร้อมส่งคืน JWT | ✅ PASS |

---

### UT-8: Reporting Features (รายงานสถิติ)

| Test ID | Test Case | API Endpoint / Target | Input | Expected Output | Status |
|---------|-----------|-----------------------|-------|-----------------|--------|
| UT-8.1 | ประวัติการจองลูกค้าตัวเอง | `GET /api/booking/history` | User ID (จาก Token) | รายการ Transaction ทั้งหมด | ✅ PASS |
| UT-8.2 | รายการจองล่าสุดทั้งหมด | `GET /api/admin/bookings/recent`| Admin Token | List ล่าสุดของลูกค้าทั้งหมด | ✅ PASS |
| UT-8.3 | Dashboard กราฟรายได้รวม | `GET /api/admin/dashboard/stats`| ขอดึงรายได้และคนเข้า | ข้อมูลตัวเลข Overview ระบบ | ✅ PASS |
| UT-8.4 | ดาวน์โหลดรายงาน CSV/Excel| `Backend Output` / DB | วันที่ Start / End | ส่งออกข้อมูลเป็นรูปแบบ CSV / ไฟล์ | ✅ PASS |

---

## 🔗 2. Integration Test (IntT) - ทดสอบการทำงานร่วมกัน

### IntT-1: User Registration & Authentication Flow

| Test ID | Test Case | Expected Result | Status |
|---------|-----------|-----------------|--------|
| IntT-1.1 | สมัครสมาชิก → Login → ได้ JWT Token | Token ถูกสร้างและใช้งานได้ | ✅ PASS |
| IntT-1.2 | Login → แก้ไขโปรไฟล์ → บันทึก DB | ข้อมูลถูกอัพเดทใน DB | ✅ PASS |
| IntT-1.3 | ส่ง OTP → ยืนยัน OTP → รีเซ็ตรหัสผ่าน | รหัสผ่านถูกเปลี่ยนสำเร็จ | ✅ PASS |
| IntT-1.4 | Login ด้วย JWT หมดอายุ | Error: "Token expired" | ✅ PASS |

---

### IntT-2: Zone & Ride Management Flow (Admin)

| Test ID | Test Case | Expected Result | Status |
|---------|-----------|-----------------|--------|
| IntT-2.1 | สร้างโซน → สร้างเครื่องเล่นในโซนนั้น | เครื่องเล่นสัมพันธ์กับโซนถูกต้อง | ✅ PASS |
| IntT-2.2 | แก้ไขโซน → เครื่องเล่นยังคงเชื่อมโยง | ความสัมพันธ์ไม่เสีย | ✅ PASS |
| IntT-2.3 | ลบโซน → เครื่องเล่นถูกลบตาม (CASCADE) | เครื่องเล่นหายไปด้วย | ✅ PASS |
| IntT-2.4 | สร้างรอบเวลา → ตรวจสอบรอบว่าง | ได้รายการรอบว่าง | ✅ PASS |
| IntT-2.5 | เพิ่มรอบเวลาใหม่จากฝั่งหน้าบ้าน (Frontend) -> บันทึก DB | สามารถเช็ครอบใหม่ที่ถูกเพิ่มมาได้แบบ Dynamic จากหน้าบ้าน | ✅ PASS |

---

### IntT-3: Booking → Payment → Ticketing Flow (Customer)

| Test ID | Test Case | Expected Result | Status |
|---------|-----------|-----------------|--------|
| IntT-3.1 | เลือกที่นั่ง → คำนวณราคา → สร้าง booking | ราคาถูกต้อง, booking สร้างสำเร็จ | ✅ PASS |
| IntT-3.2 | สร้าง booking → สร้าง QR payment → รอชำระ | status = "pending_payment" | ✅ PASS |
| IntT-3.3 | Webhook success → อัพเดท booking → สร้างตั๋ว | ได้ QR ticket | ✅ PASS |
| IntT-3.4 | Booking หมดเวลา → ปลดล็อกที่นั่ง | ที่นั่งกลับมาว่าง | ✅ PASS |

---

## 🖥️ 3. System Test (SysT) - ทดสอบระบบทั้งหมด

### SysT-1: Customer Booking Flow (End-to-End)

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | ลูกค้าเปิดเว็บ → Register | สมัครสำเร็จ | ✅ PASS |
| 2 | Login → เข้าหน้า Booking | เห็นแผนที่ 3D | ✅ PASS |
| 3 | เลือกโซน → เลือกเครื่องเล่น | เห็นรอบเวลา | ✅ PASS |
| 4 | เลือกที่นั่งบน 3D model | ที่นั่งเปลี่ยนสี | ✅ PASS |
| 5 | กดจอง → ดูราคารวม | ราคาถูกต้อง | ✅ PASS |
| 6 | ชำระเงิน → Webhook success | ได้ QR ticket | ✅ PASS |

---

### SysT-2: Admin Control Panel Flow

| Step | Action | Expected Result | Status |
|------|--------|-----------------|--------|
| 1 | Admin Login → เข้า Dashboard | เห็นสถิติ | ✅ PASS |
| 2 | จัดการโซน → สร้าง/แก้ไข/ลบ | ทำงานได้ | ✅ PASS |
| 3 | จัดการเครื่องเล่น → กำหนดรอบ | ทำงานได้ | ✅ PASS |
| 4 | Export รายงาน → Download Excel | ได้ไฟล์ | ✅ PASS |

---

## 🐛 Bug Tracking

| Bug ID | Severity | Description | Status | Fixed Date |
|--------|----------|-------------|--------|------------|
| - | - | ไม่พบ Bug | - | - |

---

## ✅ สรุป

การทดสอบครอบคลุม **66 Test Cases** ใน 3 ระดับ:
- ✅ **Unit Test**: 45/45 ผ่าน
- ✅ **Integration Test**: 13/13 ผ่าน
- ✅ **System Test**: 8/8 ผ่าน

**ระบบพร้อมใช้งาน** โดยผ่านการทดสอบครบทุกฟังก์ชัน ไม่พบข้อบกพร่องร้ายแรง

---

**ผู้จัดทำรายงาน:** ___________________
**วันที่:** 11 มีนาคม 2026
