# 🚀 PayapPark MCP Server

Custom MCP server สำหรับจัดการ Supabase Database และ Storage

---

## ✅ Server Status

**Running on**: `http://localhost:3000`
**Health check**: `http://localhost:3000/health`

---

## 🛠️ Available Tools

### 1. `query_database`
รัน SQL query บน Supabase PostgreSQL

**Parameters**:
- `sql` (string): SQL query (SELECT, UPDATE, INSERT only)
- `params` (array, optional): Query parameters

**Example**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "query_database",
    "arguments": {
      "sql": "SELECT * FROM rides WHERE status = $1",
      "params": ["active"]
    }
  },
  "id": 1
}
```

---

### 2. `get_rides`
ดึงข้อมูล rides ทั้งหมดพร้อม zones และ 3D model URLs

**Parameters**: ไม่มี

**Response**:
```json
[
  {
    "id": "c1000000-0000-0000-0000-000000000001",
    "ride_name": "Carousel (ม้าหมุน)",
    "zone_name": "Kids Zone 1",
    "model_3d_url": null
  }
]
```

---

### 3. `update_ride_model`
อัปเดท 3D model URL สำหรับ ride

**Parameters**:
- `ride_id` (string): UUID ของ ride
- `model_url` (string): Public URL ของ 3D model

**Example**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "update_ride_model",
    "arguments": {
      "ride_id": "c1000000-0000-0000-0000-000000000001",
      "model_url": "https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/rides/carousel.glb"
    }
  },
  "id": 1
}
```

---

### 4. `create_storage_bucket`
สร้าง Supabase Storage bucket สำหรับเก็บ 3D models

**Parameters**:
- `bucket_name` (string, optional): ชื่อ bucket (default: `ride-3d-models`)

**Example**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "create_storage_bucket",
    "arguments": {
      "bucket_name": "ride-3d-models"
    }
  },
  "id": 1
}
```

---

### 5. `upload_3d_model`
อัปโหลดไฟล์ 3D model ไปยัง Supabase Storage

**Parameters**:
- `file_path` (string): Path ของไฟล์ในเครื่อง
- `storage_path` (string): Destination path ใน storage (เช่น `rides/coaster.glb`)

**Example**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "upload_3d_model",
    "arguments": {
      "file_path": "/home/boomer/payap_park-frontend/public/glb/ferris_wheel.glb",
      "storage_path": "rides/ferris-wheel.glb"
    }
  },
  "id": 1
}
```

**Response**:
```
✅ Uploaded: ferris_wheel.glb (6.80MB)
📦 Storage path: rides/ferris-wheel.glb
🔗 Public URL: https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/rides/ferris-wheel.glb
```

---

### 6. `list_storage_files`
แสดงรายการไฟล์ใน Supabase Storage

**Parameters**:
- `folder` (string, optional): โฟลเดอร์ที่ต้องการดู (default: root)

**Example**:
```json
{
  "method": "tools/call",
  "params": {
    "name": "list_storage_files",
    "arguments": {
      "folder": "rides"
    }
  },
  "id": 1
}
```

---

## 🎯 Complete Workflow: อัปโหลด 3D Models

### Step 1: สร้าง Storage Bucket
```bash
curl -X POST http://localhost:3000 \
  -H "Content-Type: application/json" \
  -d '{
    "method": "tools/call",
    "params": {
      "name": "create_storage_bucket"
    },
    "id": 1
  }'
```

### Step 2: อัปโหลดไฟล์
```bash
curl -X POST http://localhost:3000 \
  -H "Content-Type: application/json" \
  -d '{
    "method": "tools/call",
    "params": {
      "name": "upload_3d_model",
      "arguments": {
        "file_path": "/home/boomer/payap_park-frontend/public/glb/animated_kiddie-coaster.glb",
        "storage_path": "rides/kiddie-coaster.glb"
      }
    },
    "id": 1
  }'
```

### Step 3: อัปเดท Ride
```bash
curl -X POST http://localhost:3000 \
  -H "Content-Type: application/json" \
  -d '{
    "method": "tools/call",
    "params": {
      "name": "update_ride_model",
      "arguments": {
        "ride_id": "c1000000-0000-0000-0000-000000000007",
        "model_url": "https://hvdtdmgoeefpivhttudq.supabase.co/storage/v1/object/public/ride-3d-models/rides/kiddie-coaster.glb"
      }
    },
    "id": 1
  }'
```

### Step 4: Verify
```bash
curl -X POST http://localhost:3000 \
  -H "Content-Type: application/json" \
  -d '{
    "method": "tools/call",
    "params": {
      "name": "get_rides"
    },
    "id": 1
  }'
```

---

## 🔄 Using in Claude Code

MCP server นี้ถูก configured ใน `~/.claude/mcp_config.json` แล้ว

ใช้งานได้เลยผ่าน Claude Code:
```
Me: "ใช้ PayapPark MCP อัปโหลด 3D model ferris_wheel.glb ไปยัง Supabase Storage"
```

Claude จะเรียกใช้ tools อัตโนมัติ!

---

## 📊 MCP Config

```json
{
  "payappark": {
    "command": "node",
    "args": ["/home/boomer/payap-theme-park-backend/server.js"],
    "env": {}
  }
}
```

---

## 🔧 Troubleshooting

### Server ไม่ทำงาน
```bash
# Check if running
curl http://localhost:3000/health

# Check logs
node server.js

# Kill existing process
pkill -f "node server.js"
```

### Database connection error
- ตรวจสอบ `.env` ว่ามี `SUPABASE_URL` และ `SUPABASE_SERVICE_ROLE_KEY`
- ทดสอบ connection: `psql $SUPABASE_URL`

### Upload error "signature verification failed"
- ตรวจสอบ `SUPABASE_SERVICE_ROLE_KEY` ใน `.env`
- ลอง refresh key จาก Supabase Dashboard

---

## 🎉 Success!

ตอนนี้คุณสามารถ:
✅ Query database ผ่าน MCP
✅ อัปโหลด 3D models ผ่าน MCP
✅ อัปเดท rides อัตโนมัติ
✅ ใช้ใน Claude Code ได้เลย!
