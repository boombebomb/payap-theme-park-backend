# เอกสารการทดสอบระบบตามมาตรฐาน IEEE 829-1998

## 1. บทนำ (Introduction)
เอกสารการทดสอบฉบับนี้ได้ใช้รูปแบบตามมาตรฐาน IEEE 829-1998 เพื่อนำมาใช้สำหรับการรวบรวมรายงานผลลัพธ์ที่ได้จากกระบวนการทดสอบระบบการจองตั๋วและจัดการสวนสนุก รุ่น 1.0 (มีชื่อระบบว่า Payap Theme Park System หรือเรียกย่อๆ ว่า Payap Park) ซึ่งเป็นเว็บแอปพลิเคชันสำหรับการจองตั๋วเข้าใช้งานสวนสนุก การจองเครื่องเล่นแบบระบุที่นั่งผ่านโมเดล 3 มิติ และระบบการชำระเงิน ให้แก่บริษัท พายัพปาร์ค จำกัด มีผู้ที่เกี่ยวข้องกับกระบวนการทดสอบซอฟต์แวร์ ประกอบด้วย นักพัฒนาซอฟต์แวร์ของโครงการ, นักทดสอบซอฟต์แวร์ของโครงการ, ผู้ควบคุมโครงการ และลูกค้าของโครงการ กระบวนการวางแผนการทดสอบซอฟต์แวร์ช่วยให้เกิดประโยชน์ คือช่วยให้ซอฟต์แวร์สามารถใช้งานได้จริง โดยมีข้อผิดพลาดน้อยที่สุด เพื่อลดโอกาสเกิดการสูญเสียทางธุรกิจ

## 2. วัตถุประสงค์ (Purpose)
การทดสอบถือเป็นส่วนหนึ่งของกิจกรรมในการประกันคุณภาพซอฟต์แวร์ โดยเป้าหมายเพื่อค้นหาความผิดพลาดที่จะเกิดขึ้นภายในระบบ และรายงานจำนวนข้อผิดพลาดที่พบให้มากที่สุดเท่าที่จะเป็นไปได้ เพื่อใช้สำหรับการปรับปรุงแก้ไขระบบให้มีประสิทธิภาพยิ่งขึ้น
เอกสารในการทดสอบระบบการจองตั๋วและจัดการสวนสนุกมีวัตถุประสงค์ดังต่อไปนี้
1. เพื่อช่วยรวบรวมผลลัพธ์ของการทดสอบระบบ ในรูปแบบเอกสาร
2. เพื่อช่วยให้การตรวจสอบการทดสอบซอฟต์แวร์ ว่าทดสอบครอบคลุมหรือไม่ เป็นไปโดยง่าย 
3. เพื่อช่วยให้ได้ระบบที่มีข้อผิดพลาดน้อย และสามารถใช้งานได้จริง

## 3. เอกสารอ้างอิง (Referenced Document)
[1] ทีมพัฒนา Payap Park, 2026. เอกสารความต้องการซอฟต์แวร์และแผนการทดสอบระบบการจองตั๋วและจัดการสวนสนุก (Payap Theme Park Booking & Management System). (11 มีนาคม 2026)

## 4. Test Item
### 4.1 รายการทดสอบ (Test Item: TI)
รายการทดสอบระบบการจองตั๋วและจัดการสวนสนุก ประกอบด้วยหมวดหมู่คุณสมบัติดังต่อไปนี้ 

**Unit Test (UT)**
UT 1: User Management Features
UT 2: Sign-in and Sign-out Features
UT 3: Zone Management Features
UT 4: Ride Management Features
UT 5: Ticket Type Management Features
UT 6: Seat Booking Features
UT 7: Payment Management Features
UT 8: Reporting Management Features

**Integration Test: (IntT)**
IntT 1: มีการทดสอบคุณสมบัติ UT 1: User Management Features และ UT 2: Sign-in and Sign-out Features
IntT 2: มีการทดสอบคุณสมบัติ UT 3: Zone Management Features, UT 4: Ride Management Features และ UT 5: Ticket Type Management Features
IntT 3: มีการทดสอบคุณสมบัติ UT 6: Seat Booking Features และ UT 7: Payment Management Features 

**System Test (SysT)**
SysT 1: มีการทดสอบคุณสมบัติของทั้งระบบพร้อมกันโดย เริ่มตั้งแต่ flow การทำงานแรกเริ่มสุดของระบบ (สมัครสมาชิก แจ้งเตือน เลือกรอบจอง และเลือกที่นั่ง 3D) ไปจนถึงการทำงานสุดท้ายของการชำระเงินสำเร็จ ตลอดจนการทำงานของระบบฝั่งพนักงานแอดมิน

### 4.2 คุณสมบัติที่ทดสอบ (Tested Features)
คุณสมบัติที่ทดสอบ (Tested Features) ของระบบการจองตั๋วและจัดการสวนสนุก ประกอบด้วย 8 คุณสมบัติหลัก ตามที่ได้กำหนดไว้ใน Software Quality Assurance การกำหนดคุณภาพซอฟต์แวร์ (Software Quality) ดังต่อไปนี้
SQ1: ความน่าเชื่อถือ (Reliability)
SQ2: ประสิทธิภาพ (Performance)
SQ3: ความปลอดภัย (Security)
SQ4: ความใช้งานง่าย (Usability)
SQ5: ความคงทน (Maintainability)
SQ6: ความสามารถในการทดสอบ (Testability)
SQ7: ความสามารถในการประยุกต์ใช้ (Applicability)
SQ8: ความสามารถในการสร้าง (Scalability)
SQ9: ความสามารถในการทำงานร่วมกัน (Interoperability)

**ตารางแสดงความสัมพันธ์ระหว่างกรณีทดสอบซอฟต์แวร์และคุณภาพซอฟต์แวร์**

|   | SQ1 | SQ2 | SQ3 | SQ4 | SQ5 | SQ6 | SQ7 | SQ8 | SQ9 |
|---|---|---|---|---|---|---|---|---|---|
| UT 1 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| UT 2 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | ✓ |
| UT 3 | ✓ | ✓ | | ✓ | ✓ | ✓ | | ✓ | |
| UT 4 | ✓ | ✓ | | ✓ | ✓ | ✓ | | ✓ | |
| UT 5 | ✓ | ✓ | | ✓ | ✓ | ✓ | | ✓ | |
| UT 6 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| UT 7 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | | ✓ | ✓ |
| UT 8 | ✓ | ✓ | | ✓ | ✓ | ✓ | ✓ | | ✓ |
| IntT 1 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| IntT 2 | ✓ | ✓ | | ✓ | ✓ | ✓ | | ✓ | |
| IntT 3 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| SysT 1 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

### 4.3 Test Method
การทดสอบระบบทีมงานจะทดสอบเอง (Manual Testing) และการทดสอบอัตโนมัติ (Automated Testing) เพื่อใช้ในการทดสอบคุณภาพ และการทำงานของระบบ ด้วยวิธี Black Box Testing, White Box Testing ดังนี้

#### 4.3.1 Black Box Testing (BBT) ประกอบด้วยการทดสอบดังต่อไปนี้
1) Input Domain Testing
เป็นการทดสอบข้อมูลที่นำเข้าสู่ระบบตามเงื่อนไขที่ได้กำหนดไว้โดยมีลักษณะการทดสอบดังต่อไปนี้
- ทดสอบความถูกต้องของข้อมูลที่นำเข้า (เช่น การอัปโหลดไฟล์รูปลง Supabase) 
- ทดสอบการกำหนดค่าของตัวแปร
- ทดสอบการรับค่าของอินพุต

2) Functional Testing
Functional Testing เป็นการทดสอบการทำงานของฟังก์ชันในระบบ โดยอ้างอิงตามขอบเขตของความต้องการที่ได้กำหนดไว้ เป็นการทดสอบการทำงานของฟังก์ชันในระบบ โดยอ้างอิงตามขอบเขตของ SRS และที่กำหนดไว้ในหัวข้อ 4.2 คุณสมบัติที่ทดสอบ ที่ได้กำหนดไว้ประกอบด้วยฟังก์ชันดังต่อไปนี้

BBT-FE 1: User Management Features
BBT-FE 1.1: Create User Account Function
BBT-FE 1.2: Edit User Account Function
BBT-FE 1.3: Deactivate User Account Function (Ban User)

BBT-FE 2: Sign-in and Sign-out Features
BBT-FE 2.1: Sign-in Function
BBT-FE 2.2: Reset Password Function
BBT-FE 2.3: Sign-out Function

BBT-FE 3: Zone Management Features
BBT-FE 3.1: Create Zone Data Function
BBT-FE 3.2: Edit Zone Data Function (Including Supabase Upload)
BBT-FE 3.3: Suspend Zone Status Function (Maintenance)

BBT-FE 4: Ride Management Features
BBT-FE 4.1: Create Ride Data Function
BBT-FE 4.2: Edit Ride Data Function
BBT-FE 4.3: Toggle Ride Status Function
BBT-FE 4.4: Dynamic Ride Round Adding Function

BBT-FE 5: Ticket Type Management Features
BBT-FE 5.1: Create Ticket Type Function
BBT-FE 5.2: Edit Ticket Type Function
BBT-FE 5.3: Delete/Disable Ticket Type Function

BBT-FE 6: Booking Features
BBT-FE 6.1: Seat Selection Function (3D View Interface)
BBT-FE 6.2: Calculate Booked Seats Price Function
BBT-FE 6.3: Booking Transaction Function
BBT-FE 6.4: Booking Session Timeout Function (15 mins)

BBT-FE 7: Payment Features
BBT-FE 7.1: Omise Payment Link Function
BBT-FE 7.2: Generate E-Ticket JWT Function

BBT-FE 8: Reporting Management Features
BBT-FE 8.1: Reporting Dashboard Value Function
BBT-FE 8.2: Export to Spreadsheet Format

#### 4.3.2 White Box Testing (WBT) มีเป้าหมายเพื่อทดสอบการทำงานภายในของระบบ กำหนดฟังก์ชันที่จะทดสอบดังต่อไปนี้
WBT-FE 1: User Management Features
WBT-FE 1.1: Create User Account Logic Method
WBT-FE 1.2: Edit User Profile Service Method
WBT-FE 1.3: Update User Status Query Logic

WBT-FE 2: Sign-in and Sign-out Features
WBT-FE 2.1: JWT Authentication & Validation Logic
WBT-FE 2.2: OTP Send & Verify Mechanism
WBT-FE 2.3: Token Clear Logic

WBT-FE 3: Zone Management Features
WBT-FE 3.1: Zone Creation Prisma Transaction Logic
WBT-FE 3.2: Zone Edit Query Logic
WBT-FE 3.3: Image URL mapping Logic

WBT-FE 4: Ride Management Features
WBT-FE 4.1: Ride Entity Insertion Logic
WBT-FE 4.2: Update Ride Information Logic
WBT-FE 4.3: Ride Round Collision Detection Logic

WBT-FE 5: Ticket Type Management Features
WBT-FE 5.1: Save Ticket Variant Rules Logic
WBT-FE 5.2: Update Age Rules & Prices

WBT-FE 6: Booking Features
WBT-FE 6.1: Seat Concurrency Locking & Rollback Logic (Transaction)
WBT-FE 6.2: Free Locked Seats (Cron Task/Timeout Job)
WBT-FE 6.3: Dynamic Price Formula

WBT-FE 7: Payment Management Features
WBT-FE 7.1: Omise Verify Signature Processing
WBT-FE 7.2: Database Commit Upon Payment Webhook Receive
WBT-FE 7.3: Issue Cryptographic JWT E-Ticket Backend Function
