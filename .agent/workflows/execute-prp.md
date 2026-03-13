---
description: Execute a PRP to implement a feature end-to-end
---

# Execute PRP for PayapPark

## Input
The PRP file to execute (e.g., `PRPs/booking-creation.md`).

## Steps

### 1. Load Context
// turbo
Read the specified PRP file completely.
// turbo
Read `CLAUDE.md` for project rules and critical invariants.
// turbo
Read `PLANNING.md` for architecture reference.

Ensure you understand:
- All context and requirements in the PRP
- Which services are involved
- The implementation order
- Success criteria

### 2. Plan
Think carefully before executing. Break down the implementation:
- Create a detailed task list in `TASK.md`
- Identify implementation patterns from `examples/`
- Determine the correct order (proto → migration → service → gateway → tests)
- Note any additional research needed

### 3. Execute (in order)

#### 3a. Proto Contracts (if applicable)
- Create/modify `.proto` files in `protos/`
- Ensure request/response messages match the PRP specification

#### 3b. Database Migrations (if applicable)
- Create SQL migration files in `supabase/migrations/`
- Follow snake_case naming convention
- Use UUID for all primary keys

#### 3c. Service Implementation
For each service involved, follow the layered architecture:
1. **Domain models** (entities, value objects)
2. **Repository** (database access)
3. **Service** (business logic)
4. **Handler/Controller** (request handling)

Reference examples:
- `examples/api-gateway/` for Node.js patterns
- `examples/booking-service/` for Go patterns
- `examples/inventory-service/` for Rust patterns

#### 3d. Integration
- Wire up gRPC clients in API Gateway
- Register new modules/routes
- Update configuration if needed

### 4. Validate

#### Level 1: Lint & Type Check
```bash
# Node.js
cd services/api-gateway && npm run lint && npx tsc --noEmit

# Go
cd services/booking-service && go vet ./...

# Rust
cd services/inventory-service && cargo clippy -- -D warnings
```

#### Level 2: Unit Tests
```bash
# Node.js
cd services/api-gateway && npm test

# Go
cd services/booking-service && go test ./... -v

# Rust
cd services/inventory-service && cargo test
```

#### Level 3: Integration
```bash
# Start services
docker compose up -d

# Run E2E tests
cd tests/e2e && npx playwright test
```

Fix any failures. Re-run until all pass. Never mock to pass.

### 5. Complete
- Mark all tasks as completed in `TASK.md`
- Verify all success criteria from the PRP are met
- Re-read the PRP to ensure nothing was missed
- Run final validation suite

### 6. Critical Checks
Before finishing, verify:
- [ ] No critical invariants violated (see `CLAUDE.md`)
- [ ] Business rules enforced (see `PLANNING.md`)
- [ ] All files under 500 lines
- [ ] Snake_case in database, proper naming per language
- [ ] UUIDs for all primary keys
- [ ] Error handling at every layer
