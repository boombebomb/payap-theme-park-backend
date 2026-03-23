# Database Migration & Deployment Guide

> **สำหรับ DevOps / Database Administrator**

---

## 1. Pre-Deployment Checklist

### Database Preparation
- [ ] PostgreSQL 14+ version installed
- [ ] Supabase project initialized
- [ ] Connection pooling configured (max_connections ≥ 20)
- [ ] WAL archiving enabled for backups
- [ ] Replication slots created (if using read replicas)

### Access Control
- [ ] Database user role created: `payap_app`
- [ ] Service role has appropriate privileges
- [ ] Backup user role created: `payap_backup`
- [ ] Secrets stored in environment variables
- [ ] SSL certificates valid for production

### Monitoring Setup
- [ ] CloudWatch/Grafana dashboard created
- [ ] Slow query log enabled (log_min_duration_statement = 1000)
- [ ] Error alerts configured
- [ ] Backup verification automated

---

## 2. Initial Schema Deployment

### Step 1: Verify Database Connection
```bash
# Test connection (from your local environment)
psql -h $DATABASE_HOST -U postgres -d postgres -c "SELECT version();"

# Expected output: PostgreSQL 14.x on ...
```

### Step 2: Create Application User
```sql
-- Run as superuser
CREATE USER payap_app WITH PASSWORD 'secure_password_here';
ALTER ROLE payap_app SET statement_timeout = '30s';
```

### Step 3: Apply Schema via Prisma
```bash
# From api/ directory
cd api

# Ensure environment variables are set
export DATABASE_URL="postgresql://payap_app:password@host:5432/payappark"
export DIRECT_URL="postgresql://payap_app:password@host:5432/payappark"

# Generate Prisma Client
npx prisma generate

# Apply migrations (using schema.prisma)
npx prisma migrate deploy

# Seed initial data (optional)
npx prisma db seed
```

### Step 4: Verify Schema Creation
```bash
# List all tables
npx prisma studio

# Or use direct SQL
psql $DATABASE_URL -c "\dt"

# Expected tables (12 total):
# - users, profiles
# - zones, rides, ride_rounds
# - ticket_types
# - bookings, booking_items, ride_reservations
# - payments
# - ticket_scans
# - otp_records
```

---

## 3. Data Seeding

### Seed Master Data (Required)

#### A. Create Zones (7 zones)
```sql
INSERT INTO zones (id, name, description, status, price, open_time, close_time, color) VALUES
('z001', 'Adventure Zone', 'Thrill rides for adrenaline seekers', 'open', 0, '09:00', '18:00', '#dc2626'),
('z002', 'Kids Zone 1', 'Gentle rides for young children', 'open', 0, '09:00', '18:00', '#3b82f6'),
('z003', 'Kids Zone 2', 'Family-friendly attractions', 'open', 0, '09:00', '18:00', '#10b981'),
('z004', 'Roller Coaster Zone', 'Premium thrill rides (reservation required)', 'open', 0, '09:00', '18:00', '#f59e0b'),
('z005', '4D-3D Zone', 'Immersive cinema experience', 'open', 0, '10:00', '17:00', '#8b5cf6'),
('z006', 'Cafe Zone', 'Dining and refreshments', 'open', 0, '09:00', '18:00', '#ec4899'),
('z007', 'Show & Theater', 'Live performances and attractions', 'open', 0, '10:00', '17:00', '#06b6d4');
```

#### B. Create Rides (15 rides)
```sql
-- Adventure Zone
INSERT INTO rides (zone_id, name, extra_price, capacity_per_round, duration, status) VALUES
('z001', 'Viking Ship', 0, 0, '3 min', 'active'),
('z001', 'Drop Tower', 0, 0, '2 min', 'active');

-- Kids Zone 1
INSERT INTO rides (zone_id, name, extra_price, capacity_per_round, duration, status) VALUES
('z002', 'Carousel', 0, 0, '4 min', 'active'),
('z002', 'Ball House', 0, 0, '20 min', 'active');

-- Kids Zone 2
INSERT INTO rides (zone_id, name, extra_price, capacity_per_round, duration, status) VALUES
('z003', 'Mini Train', 0, 0, '8 min', 'active');

-- Roller Coaster Zone (requires reservation)
INSERT INTO rides (zone_id, name, extra_price, capacity_per_round, duration, status) VALUES
('z004', 'Roller Coaster', 300, 20, '2 min 15 sec', 'active');

-- 4D-3D Zone
INSERT INTO rides (zone_id, name, extra_price, capacity_per_round, duration, status) VALUES
('z005', '4D-3D Cinema', 0, 0, '15 min', 'active');

-- Add more as needed...
```

#### C. Create Ticket Types (4 types)
```sql
INSERT INTO ticket_types (id, name, price, min_age, max_age) VALUES
('tt001', 'General (Adult)', 800.00, 12, NULL),
('tt002', 'Child', 400.00, 3, 11),
('tt003', 'Senior', 400.00, 60, NULL),
('tt004', 'Infant', 0.00, 0, 2);
```

#### D. Create Test Users (Optional)
```sql
-- Staff account for testing
INSERT INTO users (id, email, encrypted_password, role, status) VALUES
('u001', 'staff@payappark.com', '$2b$12$...hash...', 'staff', 'active');

INSERT INTO profiles (id, first_name, last_name) VALUES
('u001', 'Park', 'Staff');

-- Admin account for testing
INSERT INTO users (id, email, encrypted_password, role, status) VALUES
('u002', 'admin@payappark.com', '$2b$12$...hash...', 'admin', 'active');

INSERT INTO profiles (id, first_name, last_name) VALUES
('u002', 'Park', 'Admin');
```

---

## 4. Production Deployment

### Pre-Production Checklist

```bash
# 1. Backup existing database (if upgrading)
pg_dump -h $DATABASE_HOST -U postgres -Fc > backup_$(date +%Y%m%d_%H%M%S).sql

# 2. Test schema migration on staging first
export DATABASE_URL=$STAGING_DATABASE_URL
npx prisma migrate deploy
npx npm run test

# 3. Verify performance on staging
# - Run load tests
# - Check query performance
# - Monitor connection pool

# 4. Get approval
# - Code review: SDD_SECTION_4_DATABASE_DESIGN.md
# - Schema review: DATABASE_SCHEMA_DDL.sql
# - Migration plan approved by PM/Tech Lead
```

### Production Migration Steps

```bash
# 1. Set production environment
export NODE_ENV=production
export DATABASE_URL=$PRODUCTION_DATABASE_URL
export DIRECT_URL=$PRODUCTION_DIRECT_URL

# 2. Scale up read replicas (if applicable)
# - Add temporary read replicas for load distribution

# 3. Run migration
npx prisma migrate deploy

# 4. Verify schema
npx prisma studio  # Visual verification
psql $DATABASE_URL -c "\dt"

# 5. Health check
npm run test:db  # Database connection test
npm run health:db  # Schema validation

# 6. Monitor
# - Watch connection pool
# - Check slow query log
# - Monitor disk space
# - Alert if replication lag > 5s
```

### Rollback Plan

```bash
# If migration fails:

# 1. Stop application
systemctl stop payappark-api

# 2. Restore from backup
pg_restore -h $DATABASE_HOST -U postgres \
  -d postgres -v backup_YYYYMMDD_HHMMSS.sql

# 3. Verify restore
psql $DATABASE_URL -c "SELECT COUNT(*) FROM users;"

# 4. Restart application
systemctl start payappark-api

# 5. Alert: Investigate and re-plan migration
```

---

## 5. Index Optimization

### After Initial Load, Analyze & Optimize

```sql
-- 1. Analyze table statistics
ANALYZE users;
ANALYZE bookings;
ANALYZE ride_rounds;

-- 2. Check for missing indexes
SELECT 
  schemaname,
  tablename,
  attname,
  avg_width,
  n_distinct
FROM pg_stats
WHERE schemaname = 'public'
ORDER BY n_distinct DESC;

-- 3. Check index usage
SELECT 
  schemaname,
  tablename,
  indexname,
  idx_scan,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
WHERE idx_scan = 0  -- Unused indexes
ORDER BY pg_relation_size(indexrelid) DESC;

-- 4. Remove unused indexes
-- DROP INDEX idx_name_here;  -- Use with caution!

-- 5. Create new indexes based on query patterns
-- (Monitor slow query log and add indexes)
```

---

## 6. Maintenance Tasks

### Daily
- [ ] Verify backup completion
- [ ] Check database size growth
- [ ] Monitor connection pool usage
- [ ] Alert if slow queries detected

### Weekly
- [ ] Analyze and vacuum database
  ```sql
  ANALYZE;
  VACUUM ANALYZE;
  ```
- [ ] Review slow query log
- [ ] Check for unused indexes
- [ ] Test backup restoration

### Monthly
- [ ] Clean up expired OTP records
  ```sql
  DELETE FROM otp_records WHERE expires_at < NOW() - INTERVAL '30 days';
  ```
- [ ] Archive old bookings (optional)
  ```sql
  INSERT INTO bookings_archive 
  SELECT * FROM bookings 
  WHERE created_at < NOW() - INTERVAL '1 year';
  ```
- [ ] Update table statistics
  ```sql
  ANALYZE;
  ```
- [ ] Review and optimize indexes
- [ ] Capacity planning review

### Quarterly
- [ ] Full database backup verification
- [ ] Disaster recovery test
- [ ] Performance benchmarking
- [ ] Security audit

---

## 7. Performance Tuning

### Connection Pool Optimization
```ini
# postgresql.conf (Supabase settings)
max_connections = 100
max_prepared_transactions = 100
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
random_page_cost = 1.1
```

### PgBouncer Configuration
```ini
# pgbouncer.ini
[databases]
payappark = host=db.host port=5432 dbname=postgres

[pgbouncer]
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 20
min_pool_size = 5
reserve_pool_size = 5
reserve_pool_timeout = 3
```

### Query Optimization
```sql
-- Enable query plans
SET log_statement = 'all';
SET log_min_duration_statement = 1000;  -- Log queries > 1s

-- Explain query plans
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM bookings WHERE status = 'paid' AND visit_date = '2026-03-15';

-- Create composite indexes based on common patterns
CREATE INDEX idx_bookings_status_date ON bookings(status, visit_date DESC);
```

---

## 8. Monitoring & Alerts

### Key Metrics to Monitor

| Metric | Threshold | Action |
|--------|-----------|--------|
| Database size | > 500 MB | Plan migration |
| Connection pool exhaustion | > 80% | Scale up |
| Query latency (p99) | > 1000ms | Add index |
| Replication lag (if applicable) | > 5s | Investigate |
| Disk space | > 80% | Add storage |
| Backup failure | Any | Investigate immediately |

### CloudWatch Alerts

```bash
# CPU utilization
aws cloudwatch put-metric-alarm \
  --alarm-name db-cpu-high \
  --alarm-threshold 80 \
  --comparison-operator GreaterThanThreshold

# Database connections
aws cloudwatch put-metric-alarm \
  --alarm-name db-connections-high \
  --alarm-threshold 80 \
  --comparison-operator GreaterThanThreshold

# Backup status
aws cloudwatch put-metric-alarm \
  --alarm-name db-backup-failed \
  --alarm-threshold 0 \
  --comparison-operator LessThanThreshold
```

---

## 9. Common Issues & Solutions

### Issue: High Database CPU
**Symptoms**: Slow queries, connection timeouts
**Investigation**:
```sql
-- Find slow queries
SELECT query, calls, total_time, mean_time 
FROM pg_stat_statements 
ORDER BY mean_time DESC LIMIT 10;
```
**Solution**: Add indexes, optimize queries, increase resources

### Issue: Connection Pool Exhaustion
**Symptoms**: "too many connections" error
**Solution**:
```sql
-- Check active connections
SELECT datname, count(*) FROM pg_stat_activity GROUP BY datname;

-- Increase max_connections in Supabase settings
-- Or reduce connection timeout in application
```

### Issue: Slow Booking Transactions
**Symptoms**: Ride reservation timeout
**Solution**:
```sql
-- Verify lock contention
SELECT * FROM pg_locks WHERE NOT granted;

-- Reduce transaction time with better indexing
EXPLAIN ANALYZE SELECT reserved_seats FROM ride_rounds 
WHERE id = 'uuid-here' FOR UPDATE;
```

### Issue: OTP Records Growing Uncontrolled
**Symptoms**: High disk usage
**Solution**:
```sql
-- Schedule cleanup job
DELETE FROM otp_records WHERE expires_at < NOW() - INTERVAL '1 day';

-- Or archive first
INSERT INTO otp_records_archive SELECT * FROM otp_records 
WHERE expires_at < NOW() - INTERVAL '1 day';
DELETE FROM otp_records WHERE expires_at < NOW() - INTERVAL '1 day';
```

---

## 10. Disaster Recovery

### Recovery Time Objectives (RTO)
- **RTO**: 1-2 hours (Restore from backup)
- **RPO**: 1 hour (Data loss acceptable)

### Recovery Procedures

#### Full Database Loss
```bash
# 1. Get latest backup
aws s3 cp s3://payappark-backups/latest.sql ./

# 2. Create new database
psql -h new-host -U postgres -c "CREATE DATABASE payappark;"

# 3. Restore backup
pg_restore -h new-host -U postgres -d payappark latest.sql

# 4. Verify integrity
psql -h new-host -d payappark -c "SELECT COUNT(*) FROM users;"

# 5. Point application to new database
export DATABASE_URL="postgresql://payap_app:password@new-host:5432/payappark"
systemctl restart payappark-api
```

#### Partial Data Corruption
```bash
# 1. Identify corrupted table
SELECT pg_catalog.pg_relation_check('bookings'::regclass);

# 2. REINDEX if needed
REINDEX TABLE bookings;

# 3. If REINDEX fails, restore single table from backup
# (More complex - requires manual dump/restore)
```

#### Point-in-Time Recovery
```bash
# 1. Contact Supabase support (managed service)
# 2. Specify desired timestamp
# 3. Wait for recovery (typically < 1 hour)
# 4. Test and verify before cutting over
```

---

## 11. Deployment Commands Reference

```bash
# Development environment
export DATABASE_URL="postgresql://dev:dev@localhost:5432/payappark_dev"
npx prisma migrate dev

# Staging environment
export DATABASE_URL=$STAGING_DATABASE_URL
npx prisma migrate deploy

# Production environment
export DATABASE_URL=$PRODUCTION_DATABASE_URL
export DIRECT_URL=$PRODUCTION_DIRECT_URL
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Open Prisma Studio (visual DB browser)
npx prisma studio

# Seed database
npx prisma db seed

# Format schema
npx prisma format

# Validate schema
npx prisma validate
```

---

## 12. Contacts & Escalation

| Issue | Contact | Response Time |
|-------|---------|----------------|
| Database down | DevOps Lead + DBA | 15 min |
| Slow queries | Backend Lead + DBA | 1 hour |
| High disk usage | DBA + DevOps | 2 hours |
| Backup failure | DevOps + DBA | 30 min |
| Schema change needed | PM + Tech Lead + DBA | 24 hours |

---

## 13. Sign-off Checklist

- [ ] Schema deployed successfully
- [ ] All tables created with correct indexes
- [ ] Master data seeded
- [ ] Test user accounts created
- [ ] Backup & restore tested
- [ ] Monitoring alerts configured
- [ ] Performance acceptable
- [ ] Security review passed
- [ ] PDPA compliance verified
- [ ] Documentation updated
- [ ] Team trained on new procedures
- [ ] Approval from PM & Tech Lead

**Deployment Date**: ________________
**Deployed By**: ________________
**Verified By**: ________________

