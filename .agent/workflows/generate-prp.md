---
description: Generate a PRP (Product Requirements Prompt) from a feature request in INITIAL.md
---

# Generate PRP for PayapPark

## Input
Read the feature request file (default: `INITIAL.md`). Understand what needs to be built, which service(s) are involved, and any examples/docs referenced.

## Steps

### 1. Read Context Files
// turbo
Read `CLAUDE.md` for project rules.
// turbo
Read `PLANNING.md` for architecture overview.
// turbo
Read `PAYAPPARK_BACKEND_CONTEXT.md` for full system context (schemas, flows, business rules).

### 2. Read the Feature Request
// turbo
Read `INITIAL.md` (or the specified feature file).

### 3. Research the Codebase
- Search for similar features/patterns in the existing codebase
- Check `examples/` folder for relevant patterns
- Identify files that need to be modified vs created
- Note existing conventions to follow
- Check test patterns for validation approach

### 4. External Research (if needed)
- Search for relevant library documentation
- Check for common pitfalls with the technologies involved
- Find implementation examples if the feature uses new libraries

### 5. Generate the PRP
Using `PRPs/templates/prp_base.md` as template:

**Critical context to include:**
- Documentation URLs with specific sections
- Code examples from `examples/` folder
- Gotchas and library quirks
- Existing patterns to follow
- Cross-service integration points (REST ↔ gRPC)

**Implementation blueprint:**
- Start with proto definition (if gRPC involved)
- Then database migration (if new tables)
- Then service-by-service implementation
- Include pseudocode for complex logic
- Reference business rules from PLANNING.md

**Validation gates (must be executable):**
```bash
# Node.js
cd services/api-gateway && npm run lint && npx tsc --noEmit

# Go
cd services/booking-service && go vet ./... && go test ./...

# Rust
cd services/inventory-service && cargo clippy && cargo test

# E2E
cd tests/e2e && npx playwright test
```

### 6. Save the PRP
Save as: `PRPs/{feature-name}.md`

### 7. Quality Check
Score the PRP on confidence level (1-10) for one-pass implementation success.

Checklist:
- [ ] All necessary context included
- [ ] Validation gates are executable
- [ ] References existing patterns from examples/
- [ ] Clear implementation path per service
- [ ] Error handling documented
- [ ] Cross-service integration points clear
- [ ] Business rules from PLANNING.md referenced
- [ ] Critical invariants from CLAUDE.md respected
