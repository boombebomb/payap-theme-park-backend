-- =====================================================
-- PAYAP THEME PARK - Database Schema Definition (DDL)
-- Generated: 2026-03-15
-- Database: PostgreSQL 14+ (via Supabase)
-- =====================================================

-- =====================================================
-- 1. AUTHENTICATION & USER MANAGEMENT
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL UNIQUE,
    encrypted_password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'staff', 'admin')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_sign_in_at TIMESTAMPTZ,
    
    CONSTRAINT check_email_format CHECK (
        email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'
    )
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);

-- =====================================================

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    citizen_id VARCHAR(13) UNIQUE,
    phone_number VARCHAR(20),
    address TEXT,
    line_id VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_citizen_id_length CHECK (
        citizen_id IS NULL OR LENGTH(citizen_id) = 13
    )
);

CREATE INDEX idx_profiles_citizen_id ON profiles(citizen_id) WHERE citizen_id IS NOT NULL;

-- =====================================================
-- 2. INVENTORY MANAGEMENT (Zones & Rides)
-- =====================================================

CREATE TABLE IF NOT EXISTS zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'maintenance')),
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    open_time VARCHAR(10) DEFAULT '09:00',
    close_time VARCHAR(10) DEFAULT '18:00',
    model_url VARCHAR(500),
    color VARCHAR(20) DEFAULT '#3b82f6',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_price_positive CHECK (price >= 0),
    CONSTRAINT check_time_format CHECK (
        open_time ~ '^\d{2}:\d{2}$' AND close_time ~ '^\d{2}:\d{2}$'
    )
);

CREATE INDEX idx_zones_status ON zones(status);
CREATE INDEX idx_zones_name ON zones(name);

-- =====================================================

CREATE TABLE IF NOT EXISTS rides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    zone_id UUID NOT NULL REFERENCES zones(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    extra_price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    capacity_per_round INT NOT NULL DEFAULT 0,
    duration VARCHAR(50),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance', 'closed')),
    model_3d_url VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_capacity_positive CHECK (capacity_per_round >= 0),
    CONSTRAINT check_extra_price_positive CHECK (extra_price >= 0)
);

CREATE INDEX idx_rides_zone_id ON rides(zone_id);
CREATE INDEX idx_rides_status ON rides(status);
CREATE INDEX idx_rides_name ON rides(name);

-- =====================================================

CREATE TABLE IF NOT EXISTS ride_rounds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ride_id UUID NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    reserved_seats INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'scheduled' CHECK (
        status IN ('scheduled', 'in_progress', 'completed', 'cancelled')
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_time_order CHECK (start_time < end_time),
    CONSTRAINT check_reserved_seats_positive CHECK (reserved_seats >= 0)
);

CREATE INDEX idx_ride_rounds_ride_id ON ride_rounds(ride_id);
CREATE INDEX idx_ride_rounds_start_time ON ride_rounds(start_time DESC);
CREATE INDEX idx_ride_rounds_status ON ride_rounds(status);

-- =====================================================
-- 3. TICKET MANAGEMENT
-- =====================================================

CREATE TABLE IF NOT EXISTS ticket_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    min_age INT,
    max_age INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_price_positive CHECK (price >= 0),
    CONSTRAINT check_age_order CHECK (min_age IS NULL OR max_age IS NULL OR min_age <= max_age)
);

CREATE INDEX idx_ticket_types_name ON ticket_types(name);

-- =====================================================
-- 4. BOOKING & TRANSACTION MANAGEMENT
-- =====================================================

CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE NO ACTION,
    booking_no VARCHAR(20) NOT NULL UNIQUE,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending_payment' CHECK (
        status IN ('pending_payment', 'paid', 'used', 'cancelled', 'expired')
    ),
    payment_method VARCHAR(20),
    payment_proof_url VARCHAR(500),
    qr_code_token VARCHAR(2000),
    visit_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_total_amount_positive CHECK (total_amount >= 0),
    CONSTRAINT check_visit_date_future CHECK (visit_date >= CURRENT_DATE)
);

CREATE INDEX idx_bookings_booking_no ON bookings(booking_no);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_visit_date ON bookings(visit_date DESC);
CREATE INDEX idx_bookings_status_visit_date ON bookings(status, visit_date DESC) 
    WHERE status IN ('pending_payment', 'paid');

-- =====================================================

CREATE TABLE IF NOT EXISTS booking_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    ticket_type_id UUID NOT NULL REFERENCES ticket_types(id) ON DELETE NO ACTION,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_quantity_positive CHECK (quantity > 0),
    CONSTRAINT check_unit_price_positive CHECK (unit_price >= 0)
);

CREATE INDEX idx_booking_items_booking_id ON booking_items(booking_id);
CREATE INDEX idx_booking_items_ticket_type_id ON booking_items(ticket_type_id);

-- =====================================================

CREATE TABLE IF NOT EXISTS ride_reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    ride_round_id UUID NOT NULL REFERENCES ride_rounds(id) ON DELETE NO ACTION,
    seats INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_seats_positive CHECK (seats > 0)
);

CREATE INDEX idx_ride_reservations_booking_id ON ride_reservations(booking_id);
CREATE INDEX idx_ride_reservations_ride_round_id ON ride_reservations(ride_round_id);
CREATE INDEX idx_ride_reservations_status ON ride_reservations(status);

-- =====================================================

CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    transaction_id VARCHAR(100) NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_amount_positive CHECK (amount >= 0)
);

CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_payments_transaction_id ON payments(transaction_id);
CREATE INDEX idx_payments_status ON payments(status);

-- =====================================================
-- 5. AUDIT & VERIFICATION
-- =====================================================

CREATE TABLE IF NOT EXISTS ticket_scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE NO ACTION,
    staff_id UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    result VARCHAR(20) NOT NULL CHECK (result IN ('valid', 'already_used', 'expired', 'invalid')),
    scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ticket_scans_booking_id ON ticket_scans(booking_id);
CREATE INDEX idx_ticket_scans_staff_id ON ticket_scans(staff_id);
CREATE INDEX idx_ticket_scans_scanned_at ON ticket_scans(scanned_at DESC);
CREATE INDEX idx_ticket_scans_result ON ticket_scans(result);

-- =====================================================

CREATE TABLE IF NOT EXISTS otp_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    otp_ref VARCHAR(20) NOT NULL UNIQUE,
    attempts INT NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    CONSTRAINT check_otp_expiry CHECK (expires_at > created_at),
    CONSTRAINT check_otp_attempts_positive CHECK (attempts >= 0),
    CONSTRAINT check_otp_ref_length CHECK (LENGTH(otp_ref) >= 5)
);

CREATE INDEX idx_otp_records_user_id ON otp_records(user_id);
CREATE INDEX idx_otp_records_otp_ref ON otp_records(otp_ref);
CREATE INDEX idx_otp_records_expires_at ON otp_records(expires_at);
CREATE INDEX idx_otp_records_email ON otp_records(email);

-- =====================================================
-- 6. VIEWS FOR REPORTING
-- =====================================================

CREATE OR REPLACE VIEW v_booking_summary AS
SELECT 
    b.id,
    b.booking_no,
    b.user_id,
    p.first_name,
    p.last_name,
    b.total_amount,
    b.status,
    b.visit_date,
    COUNT(DISTINCT bi.id) as item_count,
    COUNT(DISTINCT rr.id) as ride_count,
    b.created_at
FROM bookings b
JOIN profiles p ON b.user_id = p.id
LEFT JOIN booking_items bi ON b.id = bi.booking_id
LEFT JOIN ride_reservations rr ON b.id = rr.booking_id
GROUP BY b.id, b.booking_no, b.user_id, p.first_name, p.last_name, 
         b.total_amount, b.status, b.visit_date, b.created_at;

-- =====================================================

CREATE OR REPLACE VIEW v_ride_availability AS
SELECT 
    r.id,
    r.name,
    z.name as zone_name,
    rr.start_time,
    rr.end_time,
    r.capacity_per_round,
    rr.reserved_seats,
    (r.capacity_per_round - rr.reserved_seats) as available_seats,
    ROUND(100.0 * rr.reserved_seats / NULLIF(r.capacity_per_round, 0), 1) as occupancy_percent,
    rr.status
FROM rides r
JOIN zones z ON r.zone_id = z.id
JOIN ride_rounds rr ON r.id = rr.ride_id
WHERE r.status = 'active' AND z.status = 'open';

-- =====================================================

CREATE OR REPLACE VIEW v_daily_revenue AS
SELECT 
    DATE(b.created_at) as transaction_date,
    COUNT(DISTINCT b.id) as booking_count,
    COUNT(DISTINCT b.user_id) as unique_customers,
    SUM(b.total_amount) as total_revenue,
    AVG(b.total_amount) as avg_booking_value,
    COUNT(CASE WHEN b.status = 'paid' THEN 1 END) as paid_bookings,
    COUNT(CASE WHEN b.status = 'used' THEN 1 END) as used_bookings
FROM bookings b
GROUP BY DATE(b.created_at)
ORDER BY transaction_date DESC;

-- =====================================================
-- 7. FUNCTIONS & TRIGGERS
-- =====================================================

-- Auto-update timestamp on profile changes
CREATE OR REPLACE FUNCTION update_profile_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION update_profile_timestamp();

-- =====================================================

-- Auto-update timestamp on booking changes
CREATE OR REPLACE FUNCTION update_booking_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_bookings_updated_at
BEFORE UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION update_booking_timestamp();

-- =====================================================

-- Auto-update timestamp on ride round changes
CREATE OR REPLACE FUNCTION update_ride_round_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_ride_rounds_updated_at
BEFORE UPDATE ON ride_rounds
FOR EACH ROW
EXECUTE FUNCTION update_ride_round_timestamp();

-- =====================================================

-- Auto-update timestamp on ride reservation changes
CREATE OR REPLACE FUNCTION update_ride_reservation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_ride_reservations_updated_at
BEFORE UPDATE ON ride_reservations
FOR EACH ROW
EXECUTE FUNCTION update_ride_reservation_timestamp();

-- =====================================================
-- 8. COMMENTS & DOCUMENTATION
-- =====================================================

COMMENT ON TABLE users IS 'Core user accounts with authentication credentials';
COMMENT ON COLUMN users.id IS 'Unique identifier (UUID)';
COMMENT ON COLUMN users.email IS 'Login email, must be unique';
COMMENT ON COLUMN users.role IS 'User role: member (customer), staff (gate operator), admin';
COMMENT ON COLUMN users.status IS 'Account status: active, inactive, or suspended';

COMMENT ON TABLE profiles IS 'Extended user information (1:1 with users)';
COMMENT ON COLUMN profiles.citizen_id IS 'Thai national ID for KYC verification';

COMMENT ON TABLE zones IS '7 theme park zones (Adventure, Kids Zone 1, etc.)';
COMMENT ON COLUMN zones.price IS 'Special zone entry fee (0 = general admission)';

COMMENT ON TABLE rides IS 'Attractions within zones (15 total)';
COMMENT ON COLUMN rides.extra_price IS 'Additional fee for ride (0 for general admission)';
COMMENT ON COLUMN rides.capacity_per_round IS '0 = unlimited, >0 = requires reservation';

COMMENT ON TABLE ride_rounds IS 'Scheduled ride sessions (every 30 min)';
COMMENT ON COLUMN ride_rounds.reserved_seats IS 'CRITICAL: Must use SELECT...FOR UPDATE for updates';

COMMENT ON TABLE bookings IS 'Main transaction record for ticket bookings';
COMMENT ON COLUMN bookings.status IS 'Transition: pending_payment → paid → used';
COMMENT ON COLUMN bookings.qr_code_token IS 'JWT token for gate entry QR code';

COMMENT ON TABLE booking_items IS 'Line items: ticket type + quantity per booking';

COMMENT ON TABLE ride_reservations IS 'Seat reservations for specific ride rounds';

COMMENT ON TABLE payments IS 'Payment records from Omise gateway';
COMMENT ON COLUMN payments.transaction_id IS 'Reference from payment gateway (must be unique)';

COMMENT ON TABLE ticket_scans IS 'Audit trail of ticket verifications at gate';

COMMENT ON TABLE otp_records IS 'One-time passwords for user verification';
COMMENT ON COLUMN otp_records.otp_hash IS 'Bcrypt hash only (never store plaintext)';
COMMENT ON COLUMN otp_records.expires_at IS 'OTP valid for 5 minutes from creation';

-- =====================================================
-- 9. CLEANUP & MAINTENANCE JOBS
-- =====================================================

-- Example: DELETE expired OTPs daily at 3 AM
-- SELECT cron.schedule('cleanup-expired-otps', '0 3 * * *', 
--   'DELETE FROM otp_records WHERE expires_at < NOW() - INTERVAL ''1 day''');

-- Example: Archive old bookings (>= 1 year old) to separate table
-- INSERT INTO bookings_archive SELECT * FROM bookings 
-- WHERE created_at < NOW() - INTERVAL '1 year';

-- =====================================================
-- END OF SCHEMA DEFINITION
-- =====================================================
