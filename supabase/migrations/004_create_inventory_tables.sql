-- =============================================================================
-- Migration 004: สร้างตาราง attractions schema
-- =============================================================================
-- 3 ตาราง: zones → rides → ride_rounds
-- zones: โซนของสวนสนุก (Adventure Zone, Fantasy Zone ฯลฯ)
-- rides: เครื่องเล่นในแต่ละโซน (Roller Coaster, Ferris Wheel ฯลฯ)
-- ride_rounds: รอบเวลาของแต่ละเครื่องเล่น (reserved_seats = mutex field)
-- =============================================================================

-- โซนของสวนสนุก
CREATE TABLE IF NOT EXISTS attractions.zones (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(100) NOT NULL,
  description   TEXT,
  status        VARCHAR(20) DEFAULT 'open',  -- open / closed
  created_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at    TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- เครื่องเล่นในแต่ละโซน
CREATE TABLE IF NOT EXISTS attractions.rides (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id             UUID NOT NULL REFERENCES attractions.zones(id) ON DELETE CASCADE,
  name                VARCHAR(100) NOT NULL,
  extra_price         DECIMAL(10,2) DEFAULT 0,    -- ค่าเครื่องเล่นเพิ่ม (บาท)
  capacity_per_round  INT NOT NULL,                -- ที่นั่งสูงสุดต่อรอบ (เช่น 20)
  status              VARCHAR(20) DEFAULT 'active', -- active / inactive
  model_3d_url        VARCHAR(500),                -- URL โมเดล 3D (สำหรับ frontend)
  created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- รอบเวลาของเครื่องเล่น
-- reserved_seats = "mutex field" — อัพเดทด้วย SELECT FOR UPDATE เท่านั้น!
-- ป้องกัน race condition เมื่อหลายคนจองพร้อมกัน
CREATE TABLE IF NOT EXISTS attractions.ride_rounds (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id         UUID NOT NULL REFERENCES attractions.rides(id) ON DELETE CASCADE,
  start_time      TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time        TIMESTAMP WITH TIME ZONE NOT NULL,  -- เวลาจบรอบ (เช่น start_time + 10 min)
  reserved_seats  INT DEFAULT 0,  -- จำนวนที่จองแล้ว (CRITICAL: อัพเดทแบบ atomic เท่านั้น)
  status          VARCHAR(20) DEFAULT 'scheduled',  -- scheduled / in_progress / completed
  created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT ride_rounds_end_time_after_start_time CHECK (end_time > start_time)
);

-- Index สำหรับ query รอบเครื่องเล่นตาม ride_id + วันที่
CREATE INDEX IF NOT EXISTS idx_ride_rounds_ride_id ON attractions.ride_rounds(ride_id);
CREATE INDEX IF NOT EXISTS idx_ride_rounds_start_time ON attractions.ride_rounds(start_time);

-- Index สำหรับ query เครื่องเล่นตามโซน
CREATE INDEX IF NOT EXISTS idx_rides_zone_id ON attractions.rides(zone_id);
