# Supabase Database Setup Prompt for AI Agent

> **Use this prompt with AI agents that have Supabase CLI/API access**
> Copy and paste this entire prompt to an AI agent (Claude, GPT-4, etc.) that can execute SQL commands on Supabase.

---

## 🎯 Task: Create PayapPark Database Schema

I need you to set up a PostgreSQL database on Supabase for the **PayapPark Theme Park Booking System**.

### **Requirements:**
- Use **single `public` schema** only (no custom schemas like `auth`, `attractions`, `booking`)
- All tables must use **UUID primary keys** with `gen_random_uuid()`
- All tables must have **`created_at`** and **`updated_at`** timestamps (except junction tables)
- Use **snake_case** for all table and column names
- Enable **Row Level Security (RLS)** on all tables
- Create appropriate **indexes** for foreign keys and frequently queried fields

---

## 📋 Database Schema to Create

### 1. **Users & Authentication**

```sql
-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  encrypted_password VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('member', 'staff', 'admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_sign_in_at TIMESTAMPTZ
);

-- Profiles table (1:1 with users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  citizen_id VARCHAR(13),
  phone_number VARCHAR(20),
  address TEXT,
  line_id VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- OTP Records
CREATE TABLE IF NOT EXISTS public.otp_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  otp_hash VARCHAR(255) NOT NULL,
  otp_ref VARCHAR(20) UNIQUE NOT NULL,
  attempts INTEGER DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_otp_records_user_id ON public.otp_records(user_id);
CREATE INDEX idx_otp_records_otp_ref ON public.otp_records(otp_ref);
CREATE INDEX idx_otp_records_expires_at ON public.otp_records(expires_at);
```

### 2. **Park Structure (Zones & Rides)**

```sql
-- Zones
CREATE TABLE IF NOT EXISTS public.zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rides
CREATE TABLE IF NOT EXISTS public.rides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES public.zones(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  extra_price DECIMAL(10, 2) DEFAULT 0,
  capacity_per_round INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  model_3d_url VARCHAR(500),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_rides_zone_id ON public.rides(zone_id);
CREATE INDEX idx_rides_status ON public.rides(status);

-- Ride Rounds (scheduled time slots)
CREATE TABLE IF NOT EXISTS public.ride_rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id UUID NOT NULL REFERENCES public.rides(id) ON DELETE CASCADE,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  reserved_seats INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ride_rounds_ride_id ON public.ride_rounds(ride_id);
CREATE INDEX idx_ride_rounds_start_time ON public.ride_rounds(start_time);
CREATE INDEX idx_ride_rounds_status ON public.ride_rounds(status);
```

### 3. **Ticketing**

```sql
-- Ticket Types
CREATE TABLE IF NOT EXISTS public.ticket_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  min_age INTEGER,
  max_age INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 4. **Booking & Reservations**

```sql
-- Bookings
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id),
  booking_no VARCHAR(20) UNIQUE NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'paid', 'used', 'cancelled', 'expired')),
  payment_method VARCHAR(20) CHECK (payment_method IN ('promptpay', 'credit_card', 'cash')),
  payment_proof_url VARCHAR(500),
  qr_code_token VARCHAR(2000),
  visit_date DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX idx_bookings_booking_no ON public.bookings(booking_no);
CREATE INDEX idx_bookings_status ON public.bookings(status);
CREATE INDEX idx_bookings_visit_date ON public.bookings(visit_date);

-- Booking Items (ticket line items)
CREATE TABLE IF NOT EXISTS public.booking_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  ticket_type_id UUID NOT NULL REFERENCES public.ticket_types(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_booking_items_booking_id ON public.booking_items(booking_id);

-- Ride Reservations
CREATE TABLE IF NOT EXISTS public.ride_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  ride_round_id UUID NOT NULL REFERENCES public.ride_rounds(id),
  seats INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ride_reservations_booking_id ON public.ride_reservations(booking_id);
CREATE INDEX idx_ride_reservations_ride_round_id ON public.ride_reservations(ride_round_id);
```

### 5. **Payments**

```sql
-- Payments
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  transaction_id VARCHAR(100) UNIQUE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('success', 'failed', 'pending')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_booking_id ON public.payments(booking_id);
CREATE INDEX idx_payments_transaction_id ON public.payments(transaction_id);
```

### 6. **Operations (Gate Scanning)**

```sql
-- Ticket Scans
CREATE TABLE IF NOT EXISTS public.ticket_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id),
  staff_id UUID NOT NULL REFERENCES public.users(id),
  result VARCHAR(20) NOT NULL CHECK (result IN ('valid', 'already_used', 'expired', 'invalid', 'wrong_date')),
  scanned_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ticket_scans_booking_id ON public.ticket_scans(booking_id);
CREATE INDEX idx_ticket_scans_staff_id ON public.ticket_scans(staff_id);
CREATE INDEX idx_ticket_scans_scanned_at ON public.ticket_scans(scanned_at);
```

---

## 🔐 Row Level Security (RLS) Policies

**Enable RLS on all tables:**

```sql
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ride_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ride_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_scans ENABLE ROW LEVEL SECURITY;
```

**Create basic policies (adjust based on auth strategy):**

```sql
-- Allow service role to bypass RLS
CREATE POLICY "Service role bypass" ON public.users FOR ALL USING (true);
CREATE POLICY "Service role bypass" ON public.profiles FOR ALL USING (true);
-- ... repeat for all tables

-- Example: Users can only read their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Example: Anyone can read zones and rides (public info)
CREATE POLICY "Anyone can view zones" ON public.zones
  FOR SELECT USING (true);

CREATE POLICY "Anyone can view rides" ON public.rides
  FOR SELECT USING (true);
```

---

## 🌱 Seed Data

### **Insert Zones:**

```sql
INSERT INTO public.zones (id, name, description, status) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Adventure Zone', 'โซนผจญภัย สำหรับผู้กล้าที่ชอบความตื่นเต้น', 'open'),
  ('a0000000-0000-0000-0000-000000000002', 'Kids Zone 1', 'โซนเด็กเล็ก เหมาะสำหรับเด็กอายุ 3-8 ปี', 'open'),
  ('a0000000-0000-0000-0000-000000000003', 'Kids Zone 2', 'โซนเด็ก เครื่องเล่นสนุกสำหรับน้อง ๆ', 'open'),
  ('a0000000-0000-0000-0000-000000000004', 'Roller Coaster Zone', 'โซนรถไฟเหาะ ความเร็วและความตื่นเต้นสุดขีด', 'open'),
  ('a0000000-0000-0000-0000-000000000005', '4D-3D Zone', 'โซนภาพยนตร์ 4D-3D ประสบการณ์แบบเสมือนจริง', 'open')
ON CONFLICT (id) DO NOTHING;
```

### **Insert Rides:**

```sql
INSERT INTO public.rides (zone_id, name, description, extra_price, capacity_per_round, status) VALUES
  ('a0000000-0000-0000-0000-000000000002', 'Carousel (ม้าหมุน)', 'ม้าหมุนคลาสสิก เหมาะสำหรับเด็กเล็ก', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000002', 'Ball House (บ้านบอล)', 'บ้านบอลขนาดใหญ่ ปลอดภัย สนุกสนาน', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000003', 'Mini Train (รถไฟรางจิ๋ว)', 'รถไฟน้อยวิ่งรอบสวน', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000001', 'Viking Ship (เรือไวกิ้ง)', 'เรือไวกิ้งแกว่งสูง', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000001', 'Drop Tower (หอคอยทิ้งดิ่ง)', 'หอคอยทิ้งดิ่งจากความสูง', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000005', '4D-3D Cinema', 'โรงภาพยนตร์ 4 มิติ', 0, 0, 'active'),
  ('a0000000-0000-0000-0000-000000000004', 'Roller Coaster (รถไฟเหาะ)', 'รถไฟเหาะความเร็วสูง - ต้องจองล่วงหน้า', 300, 20, 'active');
```

### **Insert Ticket Types:**

```sql
INSERT INTO public.ticket_types (id, name, price, min_age, max_age) VALUES
  ('a1000000-0000-0000-0000-000000000001', 'General (Adult)', 800, 12, 59),
  ('a1000000-0000-0000-0000-000000000002', 'Child', 400, 3, 11),
  ('a1000000-0000-0000-0000-000000000003', 'Senior', 400, 60, NULL),
  ('a1000000-0000-0000-0000-000000000004', 'Infant', 0, 0, 2)
ON CONFLICT (id) DO NOTHING;
```

### **Insert Test Users (bcrypt hash for "password123"):**

```sql
INSERT INTO public.users (email, encrypted_password, role) VALUES
  ('admin@payappark.com', '$2b$10$XqYN8sQm5fKk5P.RZ.V6xOZN8sQm5fKk5P.RZ.V6xO', 'admin'),
  ('staff@payappark.com', '$2b$10$XqYN8sQm5fKk5P.RZ.V6xOZN8sQm5fKk5P.RZ.V6xO', 'staff'),
  ('somchai@example.com', '$2b$10$XqYN8sQm5fKk5P.RZ.V6xOZN8sQm5fKk5P.RZ.V6xO', 'member')
ON CONFLICT (email) DO NOTHING;

-- Note: You'll need to generate proper bcrypt hashes
-- Use: bcrypt.hash('password123', 10) in Node.js
```

---

## ✅ Verification Steps

After running all SQL commands, verify:

1. **Check all tables exist:**
   ```sql
   SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;
   ```

2. **Verify foreign keys:**
   ```sql
   SELECT
     tc.table_name,
     kcu.column_name,
     ccu.table_name AS foreign_table_name,
     ccu.column_name AS foreign_column_name
   FROM information_schema.table_constraints AS tc
   JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
   JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
   WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_schema = 'public'
   ORDER BY tc.table_name;
   ```

3. **Check indexes:**
   ```sql
   SELECT tablename, indexname, indexdef
   FROM pg_indexes
   WHERE schemaname = 'public'
   ORDER BY tablename, indexname;
   ```

4. **Count records in each table:**
   ```sql
   SELECT 'zones' as table_name, COUNT(*) as count FROM public.zones
   UNION ALL
   SELECT 'rides', COUNT(*) FROM public.rides
   UNION ALL
   SELECT 'ticket_types', COUNT(*) FROM public.ticket_types;
   ```

---

## 🎯 Expected Result

After completion, you should have:
- ✅ 12 tables in `public` schema
- ✅ All foreign keys properly set up
- ✅ Indexes on all FK columns and frequently queried fields
- ✅ RLS enabled on all tables
- ✅ 5 zones, 7 rides, 4 ticket types seeded
- ✅ 3 test users created

**Connection String Format:**
```
postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres?schema=public
```

---

## 📝 Response Format

Please respond with:
1. Confirmation that all tables were created successfully
2. List of any errors encountered
3. Table count and row counts for seed data
4. The connection string I should use (without sensitive data)
5. Confirmation that RLS is enabled

---

**Project**: PayapPark Theme Park Booking System
**Database**: PostgreSQL 14+ (Supabase)
**Schema**: Single `public` schema
**Purpose**: Ticket booking, seat reservation, QR ticketing, payment processing
