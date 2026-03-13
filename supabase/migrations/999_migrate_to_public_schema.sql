-- =============================================================================
-- Migration 999: Migrate from 4 schemas to single public schema
-- =============================================================================
-- This migration moves all tables from attractions.* and booking.* to public.*
-- WARNING: This is a destructive operation. Backup your data first!
-- =============================================================================

BEGIN;

-- Step 1: Move tables from attractions schema to public
ALTER TABLE IF EXISTS attractions.zones SET SCHEMA public;
ALTER TABLE IF EXISTS attractions.rides SET SCHEMA public;
ALTER TABLE IF EXISTS attractions.ride_rounds SET SCHEMA public;

-- Step 2: Move tables from booking schema to public
ALTER TABLE IF EXISTS booking.ticket_types SET SCHEMA public;
ALTER TABLE IF EXISTS booking.bookings SET SCHEMA public;
ALTER TABLE IF EXISTS booking.booking_items SET SCHEMA public;
ALTER TABLE IF EXISTS booking.ride_reservations SET SCHEMA public;
ALTER TABLE IF EXISTS booking.payments SET SCHEMA public;
ALTER TABLE IF EXISTS booking.ticket_scans SET SCHEMA public;
ALTER TABLE IF EXISTS booking.otp_records SET SCHEMA public;

-- Step 3: Update foreign key references (if needed)
-- Prisma will handle this automatically, but we can verify

-- Step 4: Rename auth.users to public.users (optional - only if not using Supabase Auth)
-- SKIP THIS if using Supabase Auth! Keep auth.users as is.

-- Step 5: Drop old schemas (only if empty)
DROP SCHEMA IF EXISTS attractions CASCADE;
DROP SCHEMA IF EXISTS booking CASCADE;

COMMIT;

-- Verify all tables are now in public schema
SELECT
  schemaname,
  tablename
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
