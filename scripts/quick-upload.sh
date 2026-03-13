#!/bin/bash

# Quick upload using curl to Supabase Storage API
# Requires: SUPABASE_PROJECT_URL and SUPABASE_SERVICE_ROLE_KEY

set -e

SUPABASE_URL="https://hvdtdmgoeefpivhttudq.supabase.co"
SUPABASE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2ZHRkbWdvZWVmcGl2aHR0dWRxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczNzk3ODcxNywiZXhwIjoyMDUzNTU0NzE3fQ.cxK9xF_yPEo5nwYBzJmOg8MR7OaPPL0rNJmHJBdZqWc"
BUCKET_NAME="ride-3d-models"

echo "🚀 Uploading 3D Models to Supabase Storage..."
echo ""

# Function to upload file
upload_file() {
    local file_path=$1
    local storage_path=$2

    echo "📤 Uploading: $storage_path"

    curl -X POST \
        "${SUPABASE_URL}/storage/v1/object/${BUCKET_NAME}/${storage_path}" \
        -H "Authorization: Bearer ${SUPABASE_KEY}" \
        -H "Content-Type: model/gltf-binary" \
        -F "file=@${file_path}" \
        --silent --show-error

    echo " ✅"
}

# Upload models
upload_file "sample-3d-models/roller-coaster/model.glb" "roller-coaster/model.glb"
upload_file "sample-3d-models/ferris-wheel/model.glb" "ferris-wheel/model.glb"
upload_file "sample-3d-models/carousel/model.glb" "carousel/model.glb"
upload_file "sample-3d-models/water-splash/model.glb" "water-splash/model.glb"

echo ""
echo "🎉 Upload complete!"
echo ""
echo "Public URLs:"
echo "- Roller Coaster: ${SUPABASE_URL}/storage/v1/object/public/${BUCKET_NAME}/roller-coaster/model.glb"
echo "- Ferris Wheel: ${SUPABASE_URL}/storage/v1/object/public/${BUCKET_NAME}/ferris-wheel/model.glb"
echo "- Carousel: ${SUPABASE_URL}/storage/v1/object/public/${BUCKET_NAME}/carousel/model.glb"
echo "- Water Splash: ${SUPABASE_URL}/storage/v1/object/public/${BUCKET_NAME}/water-splash/model.glb"
