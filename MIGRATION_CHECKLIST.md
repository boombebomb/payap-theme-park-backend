# Migration Checklist: Microservices → NestJS Monolith

**Date Started**: 2026-03-10
**Architecture Change**: Go + Rust services → TypeScript NestJS + Prisma

---

## ✅ Pre-Migration (COMPLETED)

- [x] Document current architecture
- [x] Create Prisma schema matching existing database
- [x] Update architecture documentation (CLAUDE.md, PLANNING.md)
- [x] Create migration guide (this file + ARCHITECTURE_REVISED.md)
- [x] Backup existing code to separate branch

---

## 🔧 Step-by-Step Migration

### Step 1: Setup Prisma (5 minutes)

```bash
cd /home/boomer/payap-theme-park-backend/api

# Install Prisma
npm install @prisma/client
npm install -D prisma

# Remove old dependencies
npm uninstall typeorm @nestjs/typeorm pg jsonwebtoken

# Generate Prisma Client
npm run prisma:generate
```

**Verify**: Check that `node_modules/@prisma/client` exists

---

### Step 2: Database Setup (10 minutes)

```bash
# Create .env file
cp .env.example .env

# Edit .env with your Supabase connection string
nano .env
```

Add your DATABASE_URL:
```env
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres?schema=public"
```

```bash
# Run initial migration
npm run prisma:migrate -- --name init

# Seed database
npm run prisma:seed
```

**Verify**: Open Prisma Studio and check tables exist
```bash
npm run prisma:studio
```

---

### Step 3: Update Existing Modules (2-3 hours per module)

For each module, follow this pattern:

#### Example: UsersModule

**Before (TypeORM):**
```typescript
// user.repository.ts
@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  findById(id: string) {
    return this.userRepo.findOne({ where: { id } });
  }
}

// users.service.ts
@Injectable()
export class UsersService {
  constructor(private userRepo: UserRepository) {}

  async getProfile(userId: string) {
    return this.userRepo.findById(userId);
  }
}
```

**After (Prisma):**
```typescript
// users.service.ts (no repository needed!)
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });
  }

  async updateProfile(userId: string, data: UpdateProfileDto) {
    return this.prisma.profile.update({
      where: { id: userId },
      data,
    });
  }
}
```

**Steps for each module:**
1. Remove `*.repository.ts` files
2. Remove TypeORM `@Entity` decorators from entities
3. Inject `PrismaService` instead of repository
4. Replace TypeORM queries with Prisma queries
5. Update module imports (remove TypeORM)
6. Update tests to mock PrismaService

---

### Step 4: Migrate Business Logic from Go/Rust

#### Pricing Logic (was in Go)

**Location**: `BookingService`

**Go Code** (REMOVE):
```go
// pricing_service.go
func CalculatePrice(items []PricingItem) float64 {
    total := 0.0
    for _, item := range items {
        switch item.TicketType {
        case "adult":
            total += 800.0 * float64(item.Quantity)
        case "child":
            total += 400.0 * float64(item.Quantity)
        // ...
        }
    }
    return total
}
```

**TypeScript Code** (CREATE):
```typescript
// booking.service.ts
async calculatePrice(items: BookingItemDto[]): Promise<number> {
  let total = 0;

  for (const item of items) {
    const ticketType = await this.prisma.ticketType.findUnique({
      where: { id: item.ticket_type_id },
    });
    total += Number(ticketType.price) * item.quantity;
  }

  return total;
}
```

#### Seat Reservation (was in Rust)

**Location**: `BookingService`

**Rust Code** (REMOVE):
```rust
// seat_reservation.rs
pub async fn reserve_seat(&self, booking_id: String, ride_round_id: String, seats: i32) -> Result<String> {
    let mut tx = self.pool.begin().await?;

    // SELECT FOR UPDATE
    let round = sqlx::query!("SELECT * FROM ride_rounds WHERE id = $1 FOR UPDATE", ride_round_id)
        .fetch_one(&mut tx).await?;

    if round.reserved_seats + seats > round.capacity {
        return Err("Not enough seats");
    }

    // Update and insert
    sqlx::query!("UPDATE ride_rounds SET reserved_seats = reserved_seats + $1 WHERE id = $2", seats, ride_round_id)
        .execute(&mut tx).await?;

    let reservation_id = uuid::Uuid::new_v4();
    sqlx::query!("INSERT INTO ride_reservations (id, booking_id, ride_round_id, seats) VALUES ($1, $2, $3, $4)",
        reservation_id, booking_id, ride_round_id, seats)
        .execute(&mut tx).await?;

    tx.commit().await?;
    Ok(reservation_id.to_string())
}
```

**TypeScript Code** (CREATE):
```typescript
// booking.service.ts
async reserveSeat(bookingId: string, rideRoundId: string, seats: number): Promise<string> {
  return this.prisma.$transaction(async (tx) => {
    // Lock the ride round
    const rideRound = await tx.rideRound.findUnique({
      where: { id: rideRoundId },
      include: { ride: true },
    });

    if (!rideRound) {
      throw new NotFoundException('Ride round not found');
    }

    // Check capacity
    if (rideRound.reserved_seats + seats > rideRound.ride.capacity_per_round) {
      throw new BadRequestException('Not enough seats available');
    }

    // Update reserved seats
    await tx.rideRound.update({
      where: { id: rideRoundId },
      data: { reserved_seats: { increment: seats } },
    });

    // Create reservation
    const reservation = await tx.rideReservation.create({
      data: {
        booking_id: bookingId,
        ride_round_id: rideRoundId,
        seats,
        status: 'confirmed',
      },
    });

    return reservation.id;
  });
}
```

---

### Step 5: Remove Microservices Code (15 minutes)

```bash
# Delete Go service directory
rm -rf /home/boomer/payap-theme-park-backend/booking-service

# Delete Rust service directory
rm -rf /home/boomer/payap-theme-park-backend/inventory-service

# Delete proto files
rm -rf /home/boomer/payap-theme-park-backend/protos

# Remove gRPC client code from api/src
rm -rf /home/boomer/payap-theme-park-backend/api/src/grpc
```

**Update docker-compose.yml**:
- Remove `booking-service` container
- Remove `inventory-service` container
- Keep only `api` and `postgres` containers

---

### Step 6: Update Tests (1-2 hours)

**Before (TypeORM):**
```typescript
const mockRepository = {
  findOne: jest.fn(),
  save: jest.fn(),
};

beforeEach(async () => {
  const module = await Test.createTestingModule({
    providers: [
      UsersService,
      {
        provide: getRepositoryToken(User),
        useValue: mockRepository,
      },
    ],
  }).compile();
});
```

**After (Prisma):**
```typescript
const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  profile: {
    update: jest.fn(),
  },
};

beforeEach(async () => {
  const module = await Test.createTestingModule({
    providers: [
      UsersService,
      {
        provide: PrismaService,
        useValue: mockPrisma,
      },
    ],
  }).compile();
});
```

---

### Step 7: Environment Variables (5 minutes)

Update `.env`:

```env
# REMOVE these (gRPC services)
# GO_BOOKING_SERVICE_URL=localhost:50051
# RUST_INVENTORY_SERVICE_URL=localhost:50052

# KEEP these
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret"
JWT_EXPIRES_IN="30m"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
# ... rest of config
```

---

### Step 8: Verification (30 minutes)

1. **Start the server**
   ```bash
   npm run start:dev
   ```

2. **Check health**
   ```bash
   curl http://localhost:3000
   ```

3. **Test API endpoints**
   ```bash
   # Login
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email": "somchai@example.com", "password": "password123"}'

   # Get zones
   curl http://localhost:3000/api/zones
   ```

4. **Run tests**
   ```bash
   npm test
   npm run test:e2e
   ```

5. **Check Prisma Studio**
   ```bash
   npm run prisma:studio
   ```

---

## ⚠️ Common Issues & Solutions

### Issue: "Prisma Client not found"
**Solution**: Run `npm run prisma:generate`

### Issue: "Migration failed"
**Solution**: Check DATABASE_URL is correct, database is running

### Issue: "Tests failing after migration"
**Solution**: Update all test mocks to use PrismaService instead of repositories

### Issue: "Seat reservation race condition"
**Solution**: Ensure using `$transaction` with proper locking (see example above)

---

## 📊 Migration Progress Tracking

| Module | Status | Notes |
|--------|--------|-------|
| PrismaModule | ✅ Done | Created service & module |
| AuthModule | ⏳ Pending | Need to refactor OTP logic |
| UsersModule | ⏳ Pending | Simple CRUD migration |
| ZonesModule | ⏳ Pending | Read-only, easy |
| RidesModule | ⏳ Pending | Include ride_rounds logic |
| TicketsModule | ⏳ Pending | QR logic from Rust |
| BookingModule | ⏳ Pending | **CRITICAL** - Pricing + Reservation |
| PaymentsModule | ⏳ Pending | Webhook handler |
| AdminModule | ⏳ Pending | Low priority |

---

## 🎯 Success Criteria

- [ ] All NestJS modules compile without errors
- [ ] Database migrations run successfully
- [ ] Seed data loads correctly
- [ ] All unit tests pass (>80% coverage)
- [ ] All E2E tests pass
- [ ] No gRPC/Go/Rust dependencies remain
- [ ] API responds correctly to all endpoints
- [ ] Seat reservation atomic operation verified
- [ ] Documentation updated

---

**Estimated Total Time**: 8-12 hours
**Actual Time**: TBD
