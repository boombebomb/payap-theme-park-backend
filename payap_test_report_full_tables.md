# รายงานผลการทดสอบ Test Report

**โครงการ:** Payap Theme Park (ระบบการจองตั๋วและจัดการสวนสนุก รุ่น 1.0)
รายละเอียดผลการทดสอบเป็นไปตามไฟล์ Testcase ที่แนบมาประกอบกับเอกสารนี้

---
## 🔬 ผลการทดสอบ Unit Test

| ส่วนที่ทดสอบเรียบร้อย | ทั้งหมด | 24 |
|:---|:---|:---:|
| | ทดสอบสำเร็จ | 24 |
| | ทดสอบผิดพลาด | 0 |
| **ส่วนที่รอการทดสอบ** | | 0 |
| **ส่วนที่ทดสอบไม่เรียบร้อย** | | 0 |
| **ส่วนที่ไม่สามารถทดสอบได้** | | 0 |
| **ส่วนที่ทดสอบทั้งหมด** | | 24 |

<br>

| ชื่อการทดสอบ | UT 1: User Management Features |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบการจัดการบัญชีผู้ใช้** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **Register Function (Valid)** | ระบบสมัครสมาชิกสำเร็จเมื่อกรอกข้อมูลครบถ้วน | 100% | 100% | 0% | HIGH | |
| **Register Function (Invalid)** | ระบบปฏิเสธการสมัครหากใช้อีเมลซ้ำ | 100% | 100% | 0% | HIGH | |
| **Edit Profile Function (Valid)** | ผู้ใช้แก้ไขชื่อ, รูปภาพ หรือเบอร์โทรศัพท์สำเร็จ | 100% | 100% | 0% | MEDIUM | |

<br>

| ชื่อการทดสอบ | UT 2: Authentication Features |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบการยืนยันตัวตน** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **Login Function (Valid)** | ระบบอนุญาตเข้าสู่ระบบและสร้าง JWT สำเร็จ | 100% | 100% | 0% | MAXIMUM | |
| **Login Function (Invalid)** | ระบบบล็อกการล็อกอินหากรหัสผ่านผิด | 100% | 100% | 0% | HIGH | |
| **Generate OTP Function (Valid)** | ระบบสร้างและส่งรหัส OTP 6 หลักทางอีเมลได้ | 100% | 100% | 0% | HIGH | |
| **Verify OTP Function (Invalid)** | ระบบแจ้งเตือนหากกรอก OTP ผิด 5 ครั้งหรือหมดเวลา 5 นาที | 100% | 100% | 0% | HIGH | |

<br>

| ชื่อการทดสอบ | UT 3: Zone Management Features |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบการจัดการข้อมูลโซนสวนสนุก** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **Create Zone Function (Valid)** | ผู้ดูแลระบบสามารถสร้างข้อมูลโซนใหม่ได้ | 100% | 100% | 0% | MAXIMUM | |
| **Edit Zone Function (Valid)** | ผู้ดูแลระบบสามารถเปลี่ยนสถานะหรือชื่อโซนได้ | 100% | 100% | 0% | HIGH | |
| **Disable Zone Function (Valid)** | ระบบซ่อนโซนจากหน้าลูกค้าเมื่อสถานะเปลี่ยนเป็น Maintenance | 100% | 100% | 0% | HIGH | |

<br>

| ชื่อการทดสอบ | UT 4: Ride Management Features |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบการจัดการข้อมูลเครื่องเล่น** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **Create Ride Function (Valid)** | ผู้ดูแลระบบสามารถสร้างโมเดลเครื่องเล่นเพิ่มได้ | 100% | 100% | 0% | HIGH | |
| **Schedule Ride Function (Valid)** | ผู้ดูแลระบบสามารถกำหนดรอบเวลาและความจุเครื่องเล่นได้ | 100% | 100% | 0% | HIGH | |

<br>

| ชื่อการทดสอบ | UT 5: Seat Booking Features |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบการจองที่นั่งบนแบบจำลอง 3D** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **Check Seat Capacity (Invalid)** | ระบบป้องกันไม่ให้ผู้ใช้เลือกที่นั่งมากกว่าจำนวนตั๋วที่สั่ง | 100% | 100% | 0% | MAXIMUM | |
| **Lock Seat Request (Valid)** | ระบบเปลี่ยนสถานะที่นั่งบนฐานข้อมูลเป็นจองชั่วคราว | 100% | 100% | 0% | HIGH | |
| **Transaction Lock (Invalid)** | ระบบบล็อกหากมีผู้จองที่นั่งชนกันในเวลาเดียวกัน (Race Condition) | 100% | 100% | 0% | MAXIMUM | |

<br>

| ชื่อการทดสอบ | UT 6: Calculation Features |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบการทำงานของสูตรคำนวณราคา** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **Calculate Total Price (Valid)** | ระบบรวมยอดตามโปรไฟล์อายุ (ผู้ใหญ่, เด็ก, ผู้สูงอายุ) ได้ถูกต้อง | 100% | 100% | 0% | MAXIMUM | |
| **Calculate Total Price (Invalid)** | ระบบจัดการการประมวลผลเมื่อผู้ใช้พยายามกรอกค่าติดลบได้อย่างรัดกุม | 100% | 100% | 0% | HIGH | |

<br>

| ชื่อการทดสอบ | UT 7: Payment & Ticketing Features |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบระบบชำระเงิน ตั๋ว QR** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **Generate QR Payment (Valid)** | ระบบแปลงยอดหนี้และส่งข้อมูลรวมภาษีออกเป็น QR ให้พร้อมสแกน | 100% | 100% | 0% | HIGH | |
| **Checkout Timeout (Invalid)** | ระบบยกเลิกการจองและลบสถานะคืน หากลูกค้ารอจ่ายเงินเลย 15 นาที | 100% | 100% | 0% | HIGH | |
| **Generate QR Ticket (Valid)** | สร้างตั๋วเข้ารหัส JWT เป็นรูปภาพสำหรับเตรียมเข้าเกต (Ticket Number Gen) | 100% | 100% | 0% | HIGH | |
| **Verify QR Code (Invalid)** | พนักงานสแกนตั๋ว 1 ใบซ้ำสองครั้ง ระบบขึ้นแจ้งเตือนไม่อนุญาตให้เข้า | 100% | 100% | 0% | MAXIMUM | |

<br>

| ชื่อการทดสอบ | UT 8: Reporting Features |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบระบบจัดการรายงานสถิติ** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **Export Excel/CSV (Valid)** | แอดมินเลือกระยะเวลารายเดือน และบันทึกยอดขายออกเป็นไฟล์ Excel สำเร็จ | 100% | 100% | 0% | MEDIUM | |

---
## 🔗 ผลการทดสอบ Integration Test

| ส่วนที่ทดสอบเรียบร้อย | ทั้งหมด | 10 |
|:---|:---|:---:|
| | ทดสอบสำเร็จ | 10 |
| | ทดสอบผิดพลาด | 0 |
| **ส่วนที่รอการทดสอบ** | | 0 |
| **ส่วนที่ทดสอบไม่เรียบร้อย** | | 0 |
| **ส่วนที่ไม่สามารถทดสอบได้** | | 0 |
| **ส่วนที่ทดสอบทั้งหมด** | | 10 |

<br>

| ชื่อการทดสอบ | IntT 1: UT 1 และ UT 2 (User Management & Auth) |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบการเรียกใช้ API ของผู้ใช้ ยืนยันใน Database และออก Token** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **POST /api/auth/register** | API รับ JSON สร้าง User/Guest พร้อมพ่นข้อมูลกลับ HTTP 201 | 100% | 100% | 0% | HIGH | |
| **POST /api/auth/login** | API เข้าสู่ระบบและส่งมอบ JWT Token (Bearer) พร้อมเช็ค Session | 100% | 100% | 0% | MAXIMUM | |
| **PATCH /api/users/profile** | ผู้ใช้อัปเดตเบอร์โทร/ชื่อผ่าน API และตรวจสอบใน Prisma Studio | 100% | 100% | 0% | MEDIUM | |

<br>

| ชื่อการทดสอบ | IntT 2: UT 3 และ UT 4 (Zone & Ride Management) |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบระดับการเชื่อมต่อโครงสร้างสถานที่สวนสนุกจาก Admin** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **POST /api/admin/zones** | API สามารถรับคำสั่งสร้างโซนแล้วเชื่อมโยง Relation กับ Rides ได้ | 100% | 100% | 0% | HIGH | |
| **GET /api/admin/zones** | เรียกดูโซน/เครื่องเล่นและเวลาทำการรวมกันได้ทั้งหมด (Admin Only) | 100% | 100% | 0% | HIGH | |

<br>

| ชื่อการทดสอบ | IntT 3: UT 5, 6, 7 (Booking, Calculation & Payment) |
|:---|:---|
| **จุดมุ่งหมาย** | **ทดสอบกระบวนการจองที่นั่งและสื่อสารข้าม Service Payment** |

| Function | Description | % Expected | % Pass | % Pending | Priority | Remark |
|:---:|:---|:---:|:---:|:---:|:---:|:---|
| **POST /api/booking** | หน้ากดยืนยันสั่งจองที่นั่ง API สร้างบิลใหม่และบันทึกลงใน Booking Table | 100% | 100% | 0% | MAXIMUM | |
| **POST /api/payment/webhook** | Omise แจ้งเตือน Webhook `successful` -> API เคลียร์ยอดหนี้อัตโนมัติ | 100% | 100% | 0% | MAXIMUM | |
| **GET /api/booking/tickets** | API ส่ง E-Ticket แนบอีเมล์และส่งออก JWT string ลง Database ได้ | 100% | 100% | 0% | HIGH | |

---
*(ตาราง System Test ใช้งานแบบทดสอบพฤติกรรมผู้ใช้ SysT 1 และ SysT 2 แบบ E2E ตาม Flow ของลูกค้าและแอดมิน)*
