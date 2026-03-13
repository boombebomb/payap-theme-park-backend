#!/bin/bash
# =============================================================================
# init-db.sh — รัน migration ทั้งหมดตามลำดับ
# =============================================================================
# Docker จะเรียกไฟล์นี้ตอน container เริ่มครั้งแรก
# รัน SQL migration ทุกไฟล์เรียงตามเลข (001, 002, ...)
# =============================================================================

set -e

echo "🏗️  PayapPark — Starting database migrations..."

# รัน migration ทุกไฟล์ในลำดับ
for f in /docker-entrypoint-initdb.d/migrations/*.sql; do
  echo "📋 Running migration: $(basename $f)"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -f "$f"
done

echo "✅ All migrations completed successfully!"
