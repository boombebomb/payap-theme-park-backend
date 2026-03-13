# สร้าง Test Users สำหรับ Development

เนื่องจาก Supabase จัดการ `auth.users` เอง เราไม่สามารถสร้าง users ผ่าน SQL migration ได้
ต้องสร้างผ่าน **Supabase Auth API** หรือ **Dashboard** แทน

---

## 🎯 **วิธีที่ 1: ใช้ Supabase Dashboard (แนะนำสำหรับ Development)**

### ขั้นตอน:

1. ไปที่ [Supabase Dashboard](https://supabase.com/dashboard)
2. เลือก Project ของคุณ
3. ไปที่ **Authentication → Users**
4. กด **"Add user"** และสร้าง 3 users:

| Email | Password | Role | จุดประสงค์ |
|-------|----------|------|-----------|
| `admin@payappark.com` | `password123` | admin | ทดสอบ admin dashboard |
| `staff@payappark.com` | `password123` | staff | ทดสอบ QR scanning |
| `member@payappark.com` | `password123` | member | ทดสอบ booking flow |

5. หลังจากสร้างแล้ว **copy User IDs** ของแต่ละ user
6. ไปที่ **SQL Editor** และรัน SQL ด้านล่าง (แทน UUIDs ด้วย IDs ที่ได้):

```sql
-- แทน <uuid-xxx> ด้วย User IDs ที่ได้จาก Dashboard
INSERT INTO public.profiles (id, first_name, last_name, phone_number, role) VALUES
  ('<uuid-from-admin>', 'Admin', 'PayapPark', '0812345678', 'admin'),
  ('<uuid-from-staff>', 'Staff', 'Gate-1', '0823456789', 'staff'),
  ('<uuid-from-member>', 'สมชาย', 'ใจดี', '0834567890', 'member')
ON CONFLICT DO NOTHING;
```

---

## 🎯 **วิธีที่ 2: ใช้ Supabase JS Client (สำหรับ Automated Seeding)**

สร้างไฟล์ `scripts/seed-users.ts`:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://hvdtdmgoeefpivhttudq.supabase.co',
  '<your-service-role-key>' // ใช้ service_role_key (ไม่ใช่ anon_key)
)

async function seedUsers() {
  const users = [
    { email: 'admin@payappark.com', password: 'password123', role: 'admin', firstName: 'Admin', lastName: 'PayapPark', phone: '0812345678' },
    { email: 'staff@payappark.com', password: 'password123', role: 'staff', firstName: 'Staff', lastName: 'Gate-1', phone: '0823456789' },
    { email: 'member@payappark.com', password: 'password123', role: 'member', firstName: 'สมชาย', lastName: 'ใจดี', phone: '0834567890' }
  ]

  for (const user of users) {
    // 1. สร้าง auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true // Auto-confirm email
    })

    if (authError) {
      console.error(`❌ Failed to create ${user.email}:`, authError.message)
      continue
    }

    console.log(`✅ Created auth user: ${user.email}`)

    // 2. สร้าง profile
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: authData.user.id,
        first_name: user.firstName,
        last_name: user.lastName,
        phone_number: user.phone,
        role: user.role
      })

    if (profileError) {
      console.error(`❌ Failed to create profile for ${user.email}:`, profileError.message)
    } else {
      console.log(`✅ Created profile for ${user.email} (${user.role})`)
    }
  }

  console.log('\n🎉 Done! Test users created.')
}

seedUsers()
```

### รันด้วย:

```bash
npx tsx scripts/seed-users.ts
```

---

## 🎯 **วิธีที่ 3: ใช้ Supabase CLI (Local Development)**

```bash
# สร้าง user ด้วย Supabase CLI
supabase auth users create admin@payappark.com --password password123
supabase auth users create staff@payappark.com --password password123
supabase auth users create member@payappark.com --password password123

# หลังจากนั้นรัน SQL เพื่อสร้าง profiles (copy UUIDs จาก output)
```

---

## 📋 **Test Users Summary**

หลังจากสร้างเสร็จ คุณจะมี test users ดังนี้:

| Email | Password | Role | Use Case |
|-------|----------|------|----------|
| admin@payappark.com | password123 | admin | ดู dashboard, จัดการ config, ดูรายงาน |
| staff@payappark.com | password123 | staff | Scan QR tickets ที่ประตู |
| member@payappark.com | password123 | member | จองตั๋ว, ดูประวัติ, รับ QR ticket |

---

## ⚠️ **IMPORTANT: Production Security**

สำหรับ **production**:

1. ❌ **ห้ามใช้ password เดียวกันกับ dev**
2. ✅ ใช้ strong password (ยาวอย่างน้อย 12 ตัว)
3. ✅ เปิด Email Confirmation
4. ✅ เปิด MFA (Multi-Factor Authentication)
5. ✅ ใช้ Row-Level Security (RLS) policies
6. ❌ อย่าเก็บ service_role_key ใน client-side code

---

## 🔗 **Resources**

- [Supabase Auth Admin API](https://supabase.com/docs/reference/javascript/auth-admin-createuser)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
