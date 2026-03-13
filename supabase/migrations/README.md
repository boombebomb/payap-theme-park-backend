# PayapPark Database Migrations

## 📋 Migration Files Order

| File | Description | Status |
|------|-------------|--------|
| `001_create_schemas.sql` | สร้าง schemas: public, booking, attractions | ✅ Required |
| ~~`002_create_auth_tables.sql`~~ | ~~สร้าง auth.users~~ | ❌ **Removed** - Supabase manages `auth` schema |
| `003_create_public_tables.sql` | สร้าง `public.profiles` | ✅ Required |
| `004_create_inventory_tables.sql` | สร้าง `attractions.zones/rides/ride_rounds` | ✅ Required |
| `005_create_booking_tables.sql` | สร้าง `booking.*` tables | ✅ Required |
| `006_seed_data.sql` | ข้อมูลเริ่มต้น (ticket types, zones, rides) | ✅ Required |
| `007_create_otp_and_scans.sql` | สร้าง `booking.otp_records` + `ticket_scans` | ✅ Required |
| `008_rename_inventory_to_attractions.sql` | Rename schema inventory → attractions | ⚠️ **Skip if using fresh install** |
| `009_fix_foreign_keys_after_rename.sql` | แก้ไข FK หลัง rename | ⚠️ **Skip if using fresh install** |

---

## 🔐 **Authentication Schema (`auth`)**

### ⚠️ **IMPORTANT: ห้ามสร้าง `auth.users` เอง!**

Supabase **จัดการ `auth` schema ให้อัตโนมัติ** ซึ่งรวมถึง:

- ✅ `auth.users` - User accounts (email, password, metadata)
- ✅ Authentication methods (Email/Password, OAuth, Magic Link)
- ✅ Session management
- ✅ JWT token generation

### 📖 **วิธีใช้งาน Supabase Auth**

#### **1. สร้าง User ผ่าน Supabase Client:**

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'secure-password'
})

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'secure-password'
})
```

#### **2. ตาราง `public.profiles` จะ Sync กับ `auth.users` อัตโนมัติ:**

ใช้ trigger หรือ foreign key constraint:

```sql
-- ใน migration 003_create_public_tables.sql
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  -- ... fields อื่นๆ
);
```

---

## 🚀 **วิธี Run Migrations**

### **สำหรับ Fresh Install (ติดตั้งใหม่):**

```bash
# รัน migrations ตามลำดับ (ยกเว้น 002, 008, 009)
001 → 003 → 004 → 005 → 006 → 007
```

### **สำหรับ Existing Database (มี inventory schema อยู่แล้ว):**

```bash
# รัน migrations ทั้งหมด (ยกเว้น 002)
001 → 003 → 004 → 005 → 006 → 007 → 008 → 009
```

---

## 🔧 **Connection String**

```env
# Supabase Database URL (Transaction Pooler)
DATABASE_URL=postgresql://postgres.hvdtdmgoeefpivhttudq:q6CTSyPSGMmQPsXN@aws-1-us-east-1.pooler.supabase.com:6543/postgres

# Supabase API
SUPABASE_URL=https://hvdtdmgoeefpivhttudq.supabase.co
SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

---

## 📚 **Schema Overview**

```
┌─────────────────────────────────────────────────┐
│ auth (Managed by Supabase)                      │
│  └─ users                                       │
├─────────────────────────────────────────────────┤
│ public                                          │
│  └─ profiles (extends auth.users 1:1)          │
├─────────────────────────────────────────────────┤
│ attractions                                     │
│  ├─ zones                                       │
│  ├─ rides                                       │
│  └─ ride_rounds                                 │
├─────────────────────────────────────────────────┤
│ booking                                         │
│  ├─ ticket_types                                │
│  ├─ bookings                                    │
│  ├─ booking_items                               │
│  ├─ ride_reservations                           │
│  ├─ payments                                    │
│  ├─ ticket_scans                                │
│  └─ otp_records                                 │
└─────────────────────────────────────────────────┘
```

---

## ⚠️ **Common Errors & Solutions**

### 1. `permission denied for schema auth`

**สาเหตุ:** พยายามสร้าง/แก้ไข `auth` schema
**วิธีแก้:** ใช้ Supabase Auth API แทน ห้ามสร้าง `auth.users` เอง

### 2. `schema "inventory" does not exist`

**สาเหตุ:** รัน migration ที่อ้างอิง `inventory` หลังจาก rename เป็น `attractions`
**วิธีแก้:** รัน migration 009 เพื่อแก้ไข FK constraints

### 3. `relation "otp_records" already exists`

**สาเหตุ:** รัน migration 007 ซ้ำ
**วิธีแก้:** Skip migration นั้น หรือใช้ `DROP TABLE IF EXISTS` ก่อน

---

## 📞 **Support**

หากมีปัญหาเกี่ยวกับ migrations:
1. ตรวจสอบ error log จาก Supabase SQL Editor
2. ดูคู่มือที่ `PAYAPPARK_BACKEND_CONTEXT.md`
3. ตรวจสอบ schema ปัจจุบันด้วย:
   ```sql
   SELECT schema_name FROM information_schema.schemata;
   ```
