# 📊 Draw.io Diagrams - Database Design Visualizations

> **3 Interactive Draw.io Diagrams (.drawio format)**
> 
> พร้อมใช้งาน dengan Draw.io VS Code Extension

---

## 📁 Diagram Files

### 1. **DATABASE_ER_DIAGRAM.drawio** 🔴
- **ประเภท**: Entity Relationship Diagram (ER Diagram)
- **ครอบคลุม**:
  - 12 Entities (ตาราง)
  - 12 Relationships (FK connections)
  - All columns with data types
  - Primary Keys, Foreign Keys, Unique constraints
  - MUTEX field (ride_rounds.reserved_seats)
- **ประโยชน์**: Architecture overview, ออกแบบ discussions
- **ขนาด**: Full page (A4 landscape ready)

### 2. **BOOKING_FLOW_DIAGRAM.drawio** 🟢
- **ประเภท**: Process Flow Diagram
- **ครอบคลุม**:
  - 6-step booking process
  - SQL statements for each step
  - Concurrency control details (SELECT...FOR UPDATE)
  - Status transitions
  - QR ticket generation flow
  - Transaction timing
- **ประโยชน์**: Understanding booking logic, training developers
- **ขนาด**: Full page with explanations

### 3. **DATABASE_SCHEMA_LAYERS.drawio** 🔵
- **ประเภท**: Layered Architecture Diagram
- **ครอบคลุม**:
  - 5 Logical Layers:
    1. Authentication & User Management
    2. Inventory (Zones, Rides, Rounds)
    3. Ticketing (Catalog)
    4. Booking & Transaction (Main)
    5. Audit & Verification
  - All 12 tables positioned by layer
  - Dependency arrows
  - Design principles summary
- **ประโยชน์**: System design review, onboarding
- **ขนาด**: Full page with annotations

---

## 🚀 วิธีการใช้งาน

### วิธี 1: VS Code Draw.io Extension (ที่ถูกแนะนำ)
```bash
1. ติดตั้ง Extension: "Draw.io Integration" (jgraph.drawio-integration)
2. เปิด VS Code
3. ค้นหาไฟล์ .drawio ในโปรแกรม
4. Double-click → เปิดใน Draw.io Editor
5. Edit & Save ได้เลย (autosave to file)
```

### วิธี 2: Online Draw.io
```
1. ไปที่ https://app.diagrams.net/
2. File → Open from...
3. Choose "GitHub" หรือ "Upload"
4. Select file จาก workspace
5. Edit online (ไม่บันทึกอัตโนมัติ - Save ด้วยมือ)
```

### วิธี 3: Local Draw.io Desktop
```
1. Download: https://www.diagrams.net/
2. Extract & run
3. File → Open
4. Select .drawio file
5. Edit & Save
```

---

## 📋 Diagram Contents Detail

### DATABASE_ER_DIAGRAM.drawio

**Tables shown** (12 total):
```
Authentication Layer:
├─ users (blue)
├─ profiles (purple)
└─ otp_records (orange)

Inventory Layer:
├─ zones (green)
├─ rides (teal)
└─ ride_rounds (pink)

Catalog Layer:
└─ ticket_types (yellow)

Booking Layer:
├─ bookings (light green)
├─ booking_items (yellow)
├─ ride_reservations (lime)
└─ payments (teal)

Audit Layer:
└─ ticket_scans (purple)
```

**Relationships**:
- users 1:1 profiles
- zones 1:N rides
- rides 1:N ride_rounds
- users 1:N bookings
- bookings 1:N booking_items
- bookings 1:N ride_reservations
- bookings 1:N payments
- bookings 1:N ticket_scans
- bookings 1:N ticket_scans (staff relation)
- users 1:N otp_records
- (+ more as detailed in SDD)

**Color Coding**:
- 🔵 Blue = Authentication
- 🟢 Green = Inventory
- 🟡 Yellow = Transactions
- 🟣 Purple = Relations
- 🟠 Orange = Special/Mixed

---

### BOOKING_FLOW_DIAGRAM.drawio

**Process Steps**:
1. **Create Booking Record** → users × booking_items count
2. **Add Booking Items** → ticket types + quantities
3. **Reserve Seats** → ride_rounds (with SELECT...FOR UPDATE)
4. **Generate Payment QR** → PricingService calculation
5. **Payment Success** → Webhook from gateway
6. **Generate QR Ticket** → JWT token creation

**Critical Section**: Step 3 Reserve Seats
- Shows concurrency control with SELECT...FOR UPDATE
- Demonstrates atomic transaction
- Explains why this is critical

**QR Flow**:
- Booking Paid → Generate JWT → QR Image
- User Scans → Verify JWT → Insert Scan Record
- Update status='used'

**Timing Analysis**:
- Included performance benchmarks
- SLA targets documented

---

### DATABASE_SCHEMA_LAYERS.drawio

**5 Logical Layers**:

**Layer 1: Authentication & User Management**
```
users → profiles (1:1)
    ↓
    └→ otp_records (1:N)
```
Foundation layer - all users start here

**Layer 2: Inventory Management**
```
zones → rides (1:N) → ride_rounds (1:N)
```
Independent from user layer
Defines available attractions

**Layer 3: Ticketing**
```
ticket_types (standalone)
```
Pricing catalog
Referenced by booking_items

**Layer 4: Booking & Transaction (MAIN)**
```
bookings (central hub)
├→ booking_items (to ticket_types)
├→ ride_reservations (to ride_rounds)
└→ payments
```
Main transaction layer
Connects all other layers

**Layer 5: Audit & Verification**
```
ticket_scans
├→ bookings (1:N)
└→ users (staff)
```
Audit trail layer

---

## 🎨 Customization Tips

### How to Edit in Draw.io

1. **Add new table**:
   - Right-click → Insert Shape → Rectangle
   - Format text: monospace font, 10pt
   - Add field names with types

2. **Add new relationship**:
   - Connector tool (looks like arrow)
   - Connect table to table
   - Right-click → Edit Style → Change arrow type (ERone, ERoneToMany)

3. **Change colors**:
   - Select shape
   - Format panel → Colors section
   - Update FillColor

4. **Export**:
   - File → Export → Choose format (PNG, SVG, PDF)
   - Use for presentations/documentation

---

## 📱 Export Options

### In Draw.io, you can export as:

1. **PNG** (Raster) - Good for: Presentations, Web, Quick sharing
2. **SVG** (Vector) - Good for: Web, Scaling, Printing
3. **PDF** - Good for: Documents, Reports, Archiving
4. **DrawIO** - Good for: Backup, Sharing with team
5. **HTML** - Good for: Embedded in web pages

### Example Export Commands:
```bash
# Export to PNG (if using Draw.io CLI)
draw.io -x DATABASE_ER_DIAGRAM.drawio -o ER_DIAGRAM.png

# Export multiple
for file in *.drawio; do
  draw.io -x "$file" -o "${file%.drawio}.png"
done
```

---

## 🔄 Keeping Diagrams Updated

### When schema changes:
1. Update SDD_SECTION_4_DATABASE_DESIGN.md
2. Update Prisma schema (api/prisma/schema.prisma)
3. **Update .drawio files**:
   - ER Diagram: Add/remove tables/relationships
   - Flow: Update SQL steps if DDL changes
   - Layers: Reorganize if layer structure changes

### Version Control:
```bash
# Add to Git
git add *.drawio

# Commit with message
git commit -m "docs: Update database diagrams for new booking flow"

# Track changes
git diff --name-only  # See which diagrams changed
```

---

## 💡 Usage Scenarios

### For Database Design Review
- Use: **DATABASE_ER_DIAGRAM.drawio**
- Explain: Table structure, relationships, constraints
- Stakeholders: PM, Tech Lead, Architects

### For Developer Training
- Use: **BOOKING_FLOW_DIAGRAM.drawio + DATABASE_SCHEMA_LAYERS.drawio**
- Explain: How bookings work, which tables involved
- Stakeholders: New developers, QA

### For System Architecture Documentation
- Use: All 3 diagrams
- Explain: Complete system, from inventory to transactions
- Stakeholders: Technical documentation, system design

### For Troubleshooting
- Use: **DATABASE_ER_DIAGRAM.drawio**
- Trace: FK relationships, find where data lives
- Context: Developer debugging an issue

### For Presentations
- Export to PNG/PDF
- Use in slide presentations
- Print for physical design reviews

---

## 🔍 Quality Checks

### Before sharing diagrams:
- [ ] All 12 tables present
- [ ] All FK relationships shown
- [ ] Correct cardinality (1:1, 1:N)
- [ ] Color coding consistent
- [ ] Labels clear and readable
- [ ] No overlapping elements
- [ ] Grid aligned properly
- [ ] Legend/notes included

---

## 📞 Quick Reference

### What's in each file?

| Diagram | Best For | Audience | Export Format |
|---------|----------|----------|----------------|
| ER_DIAGRAM | Architecture | Architects | SVG for printing |
| BOOKING_FLOW | Training | Developers | PNG for slides |
| SCHEMA_LAYERS | Overview | Everyone | PDF for docs |

---

## 🚨 Important Notes

### Concurrency Control (in BOOKING_FLOW)
- ⚠️ **Critical**: ride_rounds.reserved_seats MUST use SELECT...FOR UPDATE
- Shown in Step 3 of booking flow
- Never skip this - prevents overbooking

### Color Scheme Meanings
- 🔵 Blue = Authentication/User data
- 🟢 Green = Inventory/Attractions
- 🔴 Red = Critical/Concurrency
- 🟡 Yellow = Transactions/Money
- 🟣 Purple = Relationships/Connections

---

## 📥 Importing to Your Projects

### If creating presentations:
```
1. Export diagrams to PNG (1920×1080)
2. Insert into Keynote/PowerPoint
3. Resize as needed (usually 50% of slide)
4. Add annotations on slides
```

### If embedding in documentation:
```markdown
## System Architecture

![ER Diagram](DATABASE_ER_DIAGRAM.png)

The system consists of 12 tables...
```

### If printing for design review:
```bash
# Export to high-res PDF
# Print on A3 landscape paper
# Bring to design review meeting
```

---

## ✅ Checklist: Using Diagrams

- [ ] Installed Draw.io VS Code Extension
- [ ] Opened one diagram to test
- [ ] Reviewed all 3 diagrams
- [ ] Understood relationships
- [ ] Bookmarked file locations
- [ ] Know how to export
- [ ] Shared with team
- [ ] Got feedback

---

## 🎓 Learning with Diagrams

### Day 1: Understand Structure
```
Open: DATABASE_ER_DIAGRAM.drawio
Study: Table positions and colors
Learn: 12 entities and relationships
```

### Day 2: Understand Flow
```
Open: BOOKING_FLOW_DIAGRAM.drawio
Study: Each step (1-6)
Learn: SQL operations, concurrency control
```

### Day 3: Understand Design
```
Open: DATABASE_SCHEMA_LAYERS.drawio
Study: 5 layers
Learn: Independence, modularity, scalability
```

---

## 🔗 Cross-Reference

**Related Documents**:
- SDD_SECTION_4_DATABASE_DESIGN.md (Referenced by diagrams)
- DATABASE_SCHEMA_DDL.sql (Implementations of diagrams)
- ER_DIAGRAM_DETAILED.md (Mermaid version of ER diagram)

---

## 📞 Support

### Issues?
- **Diagram won't open**: Make sure Draw.io extension installed
- **Can't edit**: Check file permissions
- **Export failed**: Try different format
- **Need changes**: See "Customization Tips" section

### Questions?
- Check SDD section 4.2 for relationship definitions
- See DATABASE_SCHEMA_DDL.sql for actual SQL
- Review BOOKING_RULES.md for business logic

---

## ✨ Features

All .drawio files include:
- ✅ Full diagram with all tables/relationships
- ✅ Color coding for easy understanding
- ✅ Monospace font for code-like look
- ✅ Proper cardinality indicators (1:1, 1:N)
- ✅ Legend/annotations
- ✅ Layering & organization
- ✅ Ready for export/printing
- ✅ Editable for future changes

---

**Created**: 2026-03-15  
**Version**: 1.0  
**Status**: ✅ Ready to Use

Happy diagramming! 🎨📊

