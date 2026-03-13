---
name: "PayapPark PRP Template — Context-Rich with Validation Loops"
description: |
  Template for creating comprehensive Product Requirements Prompts (PRPs) for the
  PayapPark multi-service backend (Node.js + Go + Rust). Ensures AI agents have full
  context, validation gates, and anti-patterns to achieve working code in one pass.
---

## Purpose
Template for AI agents to implement features with sufficient context and self-validation capabilities. Tailored for PayapPark's microservices architecture.

## Core Principles
1. **Context is King**: Include ALL necessary documentation, examples, and caveats
2. **Validation Loops**: Provide executable tests/lints the AI can run and fix
3. **Cross-Service Awareness**: Many features span Node.js ↔ Go ↔ Rust boundaries
4. **Progressive Success**: Start simple, validate, then enhance
5. **Global Rules**: Follow all rules in `CLAUDE.md`

---

## Goal
[What needs to be built — be specific about end state, which service(s), and user-visible behavior]

## Why
- [Business value and user impact]
- [Which existing user flow does this enhance or create?]
- [What problem does this solve?]

## What
[User-visible behavior and technical requirements]

### Success Criteria
- [ ] [Specific measurable outcome 1]
- [ ] [Specific measurable outcome 2]
- [ ] [All relevant tests pass]
- [ ] [gRPC contracts honored]
- [ ] [Database constraints enforced]

---

## All Needed Context

### Documentation & References
```yaml
# MUST READ — Include these in your context window
- file: PAYAPPARK_BACKEND_CONTEXT.md
  why: Full system context (schemas, API flows, business rules, proto definitions)

- file: PLANNING.md
  why: Architecture overview, service responsibilities, database schema summary

- file: protos/*.proto
  why: gRPC service and message definitions (source of truth for contracts)

# Service-specific docs
- url: https://docs.nestjs.com/
  section: [Specific NestJS section needed]

- url: https://docs.rs/tonic/latest/tonic/
  section: [Specific Tonic section needed]

- url: https://supabase.com/docs
  section: [Specific Supabase section needed]

# Example patterns
- file: examples/api-gateway/*.example.ts
  why: [Which pattern to follow]

- file: examples/booking-service/*.example.go
  why: [Which pattern to follow]

- file: examples/inventory-service/*.example.rs
  why: [Which pattern to follow]
```

### Current Codebase Tree
```bash
# Run: tree -I 'node_modules|target|vendor|.git' in project root
```

### Desired Codebase Tree (files to add)
```bash
# List new files and their responsibilities
```

### Known Gotchas — PayapPark Specific
```
# CRITICAL: Seat reservation MUST use SELECT FOR UPDATE in Rust (prevents overbooking)
# CRITICAL: QR tokens MUST be JWT-signed — never trust unsigned QR data
# CRITICAL: OTP MUST be bcrypt hashed — never store plaintext
# CRITICAL: All PKs are UUID — never auto-increment
# CRITICAL: Payment webhook MUST validate signature before processing
# CRITICAL: Booking status transitions are irreversible: pending_payment → paid → used
# CRITICAL: Proto files in protos/ are the single source of truth for gRPC contracts
# CRITICAL: Database naming is always snake_case
# CRITICAL: Max 20 seats per ride round — enforced at DB level with atomic transactions
```

---

## Implementation Blueprint

### Data Models & Structure
```
# Define models per service:
# - Node.js: DTOs (class-validator) + Entities
# - Go: Domain structs + Proto-generated types
# - Rust: Domain structs (serde) + Proto-generated types (prost)
```

### Task List (ordered)
```yaml
Task 1: [Proto contract definition]
  Service: protos/
  Action: CREATE/MODIFY proto file
  Details: [Define messages and RPCs]

Task 2: [Database migration]
  Service: supabase/migrations/
  Action: CREATE SQL migration
  Details: [Tables, indexes, constraints]

Task 3: [Rust/Go service implementation]
  Service: services/inventory-service/ or services/booking-service/
  Action: CREATE handler → service → repository → domain
  Details: [Layer-by-layer implementation]

Task 4: [API Gateway integration]
  Service: services/api-gateway/
  Action: CREATE module with controller → service → gRPC client
  Details: [REST endpoint + gRPC orchestration]

Task N: [Testing]
  Action: CREATE unit + E2E tests
  Details: [Test cases for each flow]
```

### Pseudocode per Task
```
# Task N pseudocode — include CRITICAL details, patterns, and gotchas
# Reference existing files for patterns: "MIRROR pattern from: services/..."
```

### Integration Points
```yaml
PROTO:
  - file: protos/[service].proto
  - changes: "Add RPC [method] with [Request/Response] messages"

DATABASE:
  - migration: supabase/migrations/NNN_description.sql
  - tables: [New or modified tables]
  - indexes: [Required indexes]

API GATEWAY:
  - module: services/api-gateway/src/modules/[module]/
  - endpoint: [HTTP method] /api/[path]
  - middleware: [Required guards/middleware]

gRPC:
  - client: services/api-gateway/src/grpc/[client].ts
  - server: services/[service]/[handler file]
```

---

## Validation Loop

### Level 1: Lint & Type Check
```bash
# Node.js (API Gateway)
cd services/api-gateway && npm run lint && npx tsc --noEmit

# Go (Booking Service)
cd services/booking-service && go vet ./... && golangci-lint run

# Rust (Inventory Service)
cd services/inventory-service && cargo clippy -- -D warnings && cargo check

# Expected: No errors. If errors, READ and FIX before proceeding.
```

### Level 2: Unit Tests
```bash
# Node.js
cd services/api-gateway && npm test -- --coverage

# Go
cd services/booking-service && go test ./... -v -cover

# Rust
cd services/inventory-service && cargo test -- --nocapture

# Minimum: 1 happy path, 1 edge case, 1 failure case per function
```

### Level 3: Integration Test
```bash
# Start all services
docker compose up -d

# Run E2E
cd tests/e2e && npx playwright test

# Test specific endpoint
curl -X POST http://localhost:3000/api/[endpoint] \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer [test-token]" \
  -d '{"key": "value"}'
```

---

## Final Validation Checklist
- [ ] All lint/type checks pass (Level 1)
- [ ] All unit tests pass with coverage (Level 2)
- [ ] Integration/E2E tests pass (Level 3)
- [ ] Proto contracts match implementation
- [ ] Database migrations run cleanly
- [ ] Error cases handled gracefully
- [ ] Business rules from `PLANNING.md` enforced
- [ ] Critical invariants from `CLAUDE.md` not violated
- [ ] Documentation updated if needed

## Anti-Patterns to Avoid
- ❌ Don't create new patterns when existing ones work — check `examples/`
- ❌ Don't skip validation because "it should work"
- ❌ Don't ignore failing tests — fix them
- ❌ Don't hardcode values that should be config/env vars
- ❌ Don't catch all exceptions — be specific per language
- ❌ Don't bypass gRPC contracts — always go through proto definitions
- ❌ Don't use sync DB calls in Rust async context
- ❌ Don't store plaintext secrets (OTP, passwords, API keys)
- ❌ Don't use auto-increment IDs — always UUID
