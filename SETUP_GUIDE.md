# PayapPark Backend - Setup Guide

**Updated for NestJS + Prisma Architecture** (2026-03-10)

---

## 📋 Prerequisites

- **Node.js**: v20+ (LTS recommended)
- **npm**: v10+
- **PostgreSQL**: 14+ (or Supabase account)
- **Git**: Latest version

---

## 🚀 Quick Start

### 1. Clone Repository

```bash
git clone https://github.com/your-org/payap-theme-park-backend.git
cd payap-theme-park-backend/api
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
```

**For Supabase:**
1. Go to your Supabase project
2. Settings → Database → Connection String
3. Copy "Connection pooling" string (for production) or "Direct connection" (for development)

### 4. Generate Prisma Client

```bash
npm run prisma:generate
```

This creates TypeScript types from your Prisma schema.

### 5. Run Database Migrations

```bash
npm run prisma:migrate
```

When prompted for migration name, use: `init`

### 6. Seed Database

```bash
npm run prisma:seed
```

This creates:
- 5 Zones (Adventure, Kids, Roller Coaster, 4D)
- 7 Rides (including Roller Coaster with 20-seat limit)
- Ride rounds for next 7 days
- 4 Ticket types (Adult, Child, Senior, Infant)
- 4 Test users (admin, staff, 2 members)

**Test Credentials:**
```
Admin:  admin@payappark.com / password123
Staff:  staff@payappark.com / password123
Member: somchai@example.com / password123
Member: suda@example.com / password123
```

### 7. Start Development Server

```bash
npm run start:dev
```

Server runs on `http://localhost:3000`

---

## 🗄️ Database Management

### View Database (Prisma Studio)

```bash
npm run prisma:studio
```

Opens at `http://localhost:5555` - Visual editor for your database

### Create New Migration

```bash
npm run prisma:migrate -- --name migration_name
```

Example:
```bash
npm run prisma:migrate -- --name add_discount_field
```

### Reset Database (⚠️ Deletes all data)

```bash
npm run prisma:reset
```

### Deploy Migrations (Production)

```bash
npm run prisma:migrate:deploy
```

---

## 📦 Project Structure

```
api/
├── prisma/
│   ├── schema.prisma          # Database schema (single source of truth)
│   ├── migrations/            # Migration history
│   └── seed.ts                # Database seeding script
├── src/
│   ├── main.ts                # Application entry point
│   ├── app.module.ts          # Root module
│   ├── prisma/                # Prisma Service (Global)
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── common/                # Shared utilities
│   │   ├── guards/            # AuthGuard, RoleGuard
│   │   ├── decorators/        # @CurrentUser, @Public
│   │   └── filters/           # Exception filters
│   ├── auth/                  # Authentication
│   ├── users/                 # User management
│   ├── zones/                 # Park zones
│   ├── rides/                 # Rides & rounds
│   ├── tickets/               # Ticket types
│   ├── booking/               # Booking logic
│   ├── payments/              # Payments
│   └── admin/                 # Admin dashboard
├── test/                      # E2E tests
└── package.json
```

---

## 🧪 Testing

### Run Unit Tests

```bash
npm test
```

### Run E2E Tests

```bash
npm run test:e2e
```

### Test Coverage

```bash
npm run test:cov
```

---

## 🐳 Docker Setup (Optional)

### Using Docker Compose

```bash
# From project root
docker-compose up -d
```

This starts:
- PostgreSQL database
- Adminer (database UI at http://localhost:8080)

### Connect to Docker PostgreSQL

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/payappark?schema=public"
```

---

## 🔐 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `JWT_SECRET` | Secret key for JWT signing | Random 32+ character string |
| `JWT_EXPIRES_IN` | JWT token expiry | `30m`, `1h`, `7d` |
| `BCRYPT_ROUNDS` | bcrypt hashing rounds | `10` (default) |
| `SMTP_*` | Email configuration for OTP | Gmail/SendGrid credentials |
| `PORT` | Server port | `3000` (default) |

---

## 🛠️ Development Workflow

### 1. Create New Feature

```bash
# Generate module
nest g module feature-name

# Generate controller
nest g controller feature-name

# Generate service
nest g service feature-name
```

### 2. Add Database Model

Edit `prisma/schema.prisma`:

```prisma
model FeatureName {
  id         String   @id @default(uuid()) @db.Uuid
  name       String   @db.VarChar(100)
  created_at DateTime @default(now())

  @@map("feature_names")
}
```

Then run:

```bash
npm run prisma:migrate -- --name add_feature_name
npm run prisma:generate
```

### 3. Use in Service

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FeatureService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.featureName.findMany();
  }
}
```

---

## 📚 Useful Commands

| Command | Description |
|---------|-------------|
| `npm run start:dev` | Start development server with hot reload |
| `npm run start:debug` | Start with debug mode |
| `npm run build` | Build for production |
| `npm run start:prod` | Run production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm run prisma:studio` | Open Prisma Studio |

---

## 🐛 Troubleshooting

### "Prisma Client did not initialize yet"

Run: `npm run prisma:generate`

### Migration Conflicts

```bash
npm run prisma:migrate:reset  # ⚠️ Deletes all data
npm run prisma:migrate
```

### Database Connection Error

1. Check `DATABASE_URL` in `.env`
2. Verify PostgreSQL is running
3. Check firewall/network settings

### Port Already in Use

Change port in `.env`:
```env
PORT=3001
```

Or kill process:
```bash
# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Run Production Server

```bash
npm run start:prod
```

### Deploy Migrations

```bash
# Set production DATABASE_URL
export DATABASE_URL="postgresql://..."

# Deploy migrations
npm run prisma:migrate:deploy

# Generate Prisma Client
npm run prisma:generate
```

---

## 📖 Further Reading

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Supabase Documentation](https://supabase.com/docs)

---

## 🆘 Need Help?

1. Check [CLAUDE.md](./CLAUDE.md) for architecture rules
2. Read [PLANNING.md](./PLANNING.md) for system overview
3. See [ARCHITECTURE_REVISED.md](./ARCHITECTURE_REVISED.md) for migration details
4. Open an issue on GitHub
