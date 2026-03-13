# 🚀 Vercel Deployment Guide — PayapPark Backend (NestJS)

## Overview

Backend API ถูกออกแบบมาเพื่อ deploy เป็น **Vercel Serverless Function** ซึ่งจะแปลง NestJS app ทั้งหมดเป็น function เดียวที่ scale อัตโนมัติ

---

## 📁 ไฟล์ที่เกี่ยวข้อง

| ไฟล์ | หน้าที่ |
|------|--------|
| `vercel.json` | Config หลักของ Vercel (routing, memory, build) |
| `api/index.ts` | Serverless entry point — wrap NestJS เป็น Express handler |
| `prisma/schema.prisma` | Prisma schema สำหรับ generate client ตอน build |

---

## 🔧 Prerequisites

1. **Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Vercel Account** — ลงทะเบียนที่ [vercel.com](https://vercel.com)

3. **Supabase Database** — ต้องมี connection string พร้อมใช้งาน

---

## 🌍 Environment Variables

ตั้งค่าใน **Vercel Dashboard → Project → Settings → Environment Variables**:

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Supabase PostgreSQL connection string | `postgresql://postgres:xxx@db.xxx.supabase.co:5432/postgres?schema=public` |
| `JWT_SECRET` | Secret key สำหรับ JWT authentication | `your-super-secret-key-256-bits` |
| `CORS_ORIGIN` | URL ของ frontend (comma-separated) | `https://payap-park.vercel.app` |
| `NODE_ENV` | Environment mode | `production` |
| `BCRYPT_ROUNDS` | bcrypt hashing rounds | `10` |

---

## 📦 Deploy Steps

### 1. Login to Vercel
```bash
vercel login
```

### 2. Deploy (Preview)
```bash
cd payap-theme-park-backend/api
vercel
```
- เลือก project scope (team/personal)
- ตอบ `Y` เพื่อ link project ใหม่
- **Root directory**: `.` (current — `api/`)
- Vercel จะตรวจจับ framework อัตโนมัติ

### 3. Deploy (Production)
```bash
vercel --prod
```

---

## 🏗 Build Process

Vercel จะทำตาม `vercel.json`:

1. `npm install` — ติดตั้ง dependencies
2. `npx prisma generate` — สร้าง Prisma Client จาก schema
3. `nest build` — compile TypeScript เป็น JavaScript ใน `dist/`
4. Deploy `api/index.ts` เป็น Serverless Function

---

## 🔄 Routing

`vercel.json` ได้กำหนดให้ทุก request rewrite ไปที่ `/api` ซึ่งเป็น serverless function:

```
GET  /zones        → api/index.ts handler → NestJS /zones
POST /auth/login   → api/index.ts handler → NestJS /auth/login
POST /booking      → api/index.ts handler → NestJS /booking
```

---

## 🐛 Troubleshooting

| ปัญหา | วิธีแก้ |
|--------|---------|
| `PrismaClientInitializationError` | ตรวจสอบ `DATABASE_URL` ว่าถูกต้อง |
| `CORS error` บน frontend | เพิ่ม URL frontend ใน `CORS_ORIGIN` |
| Function timeout (>30s) | เพิ่ม `maxDuration` ใน `vercel.json` (Pro plan: สูงสุด 60s) |
| Cold start ช้า | ปกติของ Serverless ครั้งแรก ~2-4 วินาที |

---

## 📋 API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/login` | ❌ | Login ด้วย email/password |
| `POST` | `/auth/verify-otp` | ❌ | ยืนยัน OTP |
| `POST` | `/auth/register` | ❌ | สมัครสมาชิก |
| `GET` | `/zones` | ❌ | ดึงข้อมูลโซนทั้งหมด |
| `GET` | `/rides` | ❌ | ดึงข้อมูลเครื่องเล่นทั้งหมด |
| `POST` | `/booking` | ✅ JWT | สร้างการจอง |
| `GET` | `/booking/history` | ✅ JWT | ดูประวัติการจอง |
| `POST` | `/payments/webhook` | ❌ | Payment webhook |
