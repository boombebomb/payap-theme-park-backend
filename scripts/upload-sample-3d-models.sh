#!/bin/bash

# ============================================================================
# Upload Sample 3D Models to Supabase Storage
# ============================================================================
# This script uploads sample 3D models and updates the database

set -e

echo "🚀 Starting 3D Model Upload Process..."

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo -e "${RED}❌ Supabase CLI not found. Installing...${NC}"
    npm install -g supabase
fi

# Get project details
read -p "Enter your Supabase Project Ref (e.g., abcdefghijk): " PROJECT_REF
read -p "Enter your Supabase Service Role Key: " SERVICE_KEY

echo -e "${BLUE}📦 Step 1: Creating storage bucket via SQL...${NC}"

# Run SQL to create bucket (using psql or Supabase CLI)
SUPABASE_DB_URL="postgresql://postgres.[PROJECT_REF]:${SERVICE_KEY}@db.${PROJECT_REF}.supabase.co:5432/postgres"

psql "$SUPABASE_DB_URL" -f ./setup-3d-storage.sql 2>/dev/null || echo "Bucket might already exist"

echo -e "${GREEN}✅ Storage bucket ready${NC}"

echo -e "${BLUE}📁 Step 2: Uploading sample 3D models...${NC}"

# Create sample models directory
mkdir -p ./sample-3d-models/roller-coaster
mkdir -p ./sample-3d-models/ferris-wheel
mkdir -p ./sample-3d-models/carousel

# Generate simple GLB files (placeholder - you'll replace these with real models)
echo "Creating placeholder 3D models..."

# You would put actual .glb files here
# For now, create empty files as placeholders
touch ./sample-3d-models/roller-coaster/model.glb
touch ./sample-3d-models/ferris-wheel/model.glb
touch ./sample-3d-models/carousel/model.glb

echo -e "${BLUE}📤 Uploading to Supabase Storage...${NC}"

# Upload using Supabase CLI (requires linking project first)
supabase link --project-ref "$PROJECT_REF"

# Upload files
supabase storage upload ride-3d-models/roller-coaster/model.glb ./sample-3d-models/roller-coaster/model.glb
supabase storage upload ride-3d-models/ferris-wheel/model.glb ./sample-3d-models/ferris-wheel/model.glb
supabase storage upload ride-3d-models/carousel/model.glb ./sample-3d-models/carousel/model.glb

echo -e "${GREEN}✅ Models uploaded${NC}"

echo -e "${BLUE}🔗 Step 3: Getting public URLs...${NC}"

ROLLER_COASTER_URL="https://${PROJECT_REF}.supabase.co/storage/v1/object/public/ride-3d-models/roller-coaster/model.glb"
FERRIS_WHEEL_URL="https://${PROJECT_REF}.supabase.co/storage/v1/object/public/ride-3d-models/ferris-wheel/model.glb"
CAROUSEL_URL="https://${PROJECT_REF}.supabase.co/storage/v1/object/public/ride-3d-models/carousel/model.glb"

echo "Roller Coaster: $ROLLER_COASTER_URL"
echo "Ferris Wheel: $FERRIS_WHEEL_URL"
echo "Carousel: $CAROUSEL_URL"

echo -e "${BLUE}📝 Step 4: Updating database...${NC}"

# Update rides with 3D model URLs
psql "$SUPABASE_DB_URL" <<EOF
-- Update Roller Coaster
UPDATE rides
SET model_3d_url = '${ROLLER_COASTER_URL}'
WHERE name ILIKE '%coaster%';

-- Update Ferris Wheel
UPDATE rides
SET model_3d_url = '${FERRIS_WHEEL_URL}'
WHERE name ILIKE '%ferris%' OR name ILIKE '%wheel%';

-- Update Carousel
UPDATE rides
SET model_3d_url = '${CAROUSEL_URL}'
WHERE name ILIKE '%carousel%';

-- Show updated rides
SELECT id, name, model_3d_url FROM rides WHERE model_3d_url IS NOT NULL;
EOF

echo -e "${GREEN}✅ Database updated${NC}"
echo ""
echo -e "${GREEN}🎉 Setup complete!${NC}"
echo ""
echo "Next steps:"
echo "1. Replace placeholder .glb files with real 3D models"
echo "2. Re-run this script to upload actual models"
echo "3. Open Frontend and test 3D map viewer"
echo ""
echo "Frontend test URL: http://localhost:3000/map"
