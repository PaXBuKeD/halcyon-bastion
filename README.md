# Halcyon Bastion

เว็บสำหรับสร้าง วาดผัง และจัดการ Bastion ของแคมเปญ The Halcyon Chronicles ตามกฎหน้า R06 และ R06.1

- ทุกคนเปิดดู Bastion ของคนอื่นได้โดยไม่ต้องล็อกอิน
- สร้างและแก้ต้องล็อกอินด้วย Discord และต้องอยู่ในเซิร์ฟเวอร์ Halcyon แก้ได้เฉพาะของตัวเอง ส่วน role DM แก้แทนและลบได้
- เว็บคิด DT และ GP ที่ต้องใช้ให้ แต่ไม่แตะ Sheet ของตัวละคร
- Tally สร้าง thread ใน forum Bastion ให้ตอนสร้างฐาน แก้หัวโพสต์พร้อมภาพผังทุกครั้งที่บันทึก และโพสต์การก่อสร้าง, Bastion turn และเหตุการณ์ผีสิงลง thread เอง

เปิด `?demo` ท้ายลิงก์เพื่อใช้**โหมดทดลอง** ข้อมูลอยู่ในเบราว์เซอร์เครื่องนั้นเท่านั้น ไม่ต้องล็อกอิน

## ตั้งค่าครั้งแรก

### 1. หน้าเว็บ (GitHub Pages)
Settings → Pages → Deploy from a branch → `main` / `(root)`

### 2. ฐานข้อมูลและ Worker (Cloudflare)
1. Storage & Databases → D1 → Create database ชื่อ `halcyon-bastion` (ไม่ต้องสร้างตารางเอง)
2. Workers & Pages → Create → Connect GitHub → เลือก repo นี้ → Build command `npm run build` → Deploy ชื่อ Worker, ฐานข้อมูล และค่าที่ไม่ลับอยู่ใน `wrangler.toml` แล้ว ทุกครั้งที่ push ขึ้น `main` Worker อัปเดตเอง
3. หน้า Worker → Settings → Variables and Secrets ใส่ 3 ค่าที่เป็น Secret ในตาราง ค่าอื่นมีให้แล้วใน `wrangler.toml` ยกเว้นที่บอกว่าไม่ใส่ก็ได้

| ชื่อ | ชนิด | ค่า |
|---|---|---|
| `DISCORD_CLIENT_ID` | Text | Application ID ของแอป Discord |
| `DISCORD_CLIENT_SECRET` | Secret | Client Secret จากหน้า OAuth2 |
| `SESSION_SECRET` | Secret | ข้อความสุ่มยาว 40 ตัวอักษรขึ้นไป |
| `DISCORD_WEBHOOK` | Secret | ลิงก์ webhook ของ forum Bastion (ดูข้อ 3) ไม่ใส่ก็ได้ เว็บจะไม่โพสต์ลง Discord |
| `SITE_URL` | Text | ลิงก์หน้าเว็บ ลงท้ายด้วย `/` |
| `GUILD_ID` | Text | ID เซิร์ฟเวอร์ Discord |
| `DM_ROLE_ID` | Text | ID ของ role DM (ไม่ใส่ก็ได้) |
| `TAG_SOLO` `TAG_SHARED` `TAG_ABANDONED` `TAG_MOBILE` `TAG_HAUNTED` | Text | ID ของแท็กใน forum Bastion เว็บติดให้ตามสภาพของฐาน |
| `BOT_TOKEN` | Secret | Bot token ของ Tally ไม่ใส่ก็ได้ ใส่แล้วแท็กและชื่อ thread เปลี่ยนตามฐาน บอทต้องมีสิทธิ์ Manage Threads ใน forum Bastion |

### 3. Webhook ของ Tally
1. ใน Discord: forum Bastion → Edit Channel → Integrations → Webhooks → New Webhook
2. ตั้งชื่อ `Tally` และใส่รูปของ Tally
3. Copy Webhook URL แล้ววางเป็น Secret ชื่อ `DISCORD_WEBHOOK` ใน Cloudflare เท่านั้น ใครมีลิงก์นี้โพสต์ใน forum ในชื่อ Tally ได้

ข้อจำกัด: webhook ติดแท็กได้เฉพาะตอนสร้าง thread ถ้าไม่ใส่ `BOT_TOKEN` แท็กและชื่อ thread จะไม่เปลี่ยนตามฐานหลังจากนั้น / ลบฐานในเว็บแล้ว thread ยังอยู่

### 4. ล็อกอิน (Discord Developer Portal)
OAuth2 → Redirects → เพิ่ม `https://<ลิงก์ Worker>/auth/callback` (ต้องตรงทุกตัวอักษร)

### 5. เชื่อมเว็บกับ Worker
ใส่ลิงก์ Worker ใน `js/config.js` ช่อง `WORKER` (ไม่มี `/` ท้าย)

ฐานตัวอย่าง "Holloway House" (`js/sample.js`) ขึ้นในโหมดทดลอง และในเว็บจริงหลัง DM กดโพสต์วิธีใช้

อย่าใส่ Secret ลงในไฟล์ใด ๆ ของ repo นี้

## แก้กฎ
- ห้องและ Order: `js/rooms.js`
- เครื่องมือผัง: `js/editor.js` / แบบเส้น พื้นที่ รูปทรง และของตกแต่ง: `js/art.js` (เพิ่มชนิดใหม่ในไฟล์นี้ได้เลย ไม่ต้องแก้ Worker)
- พื้นที่แบบลงช่อง ถมทั้งบริเวณ และการยืด/ตัดเมื่อลากขอบแผ่นผัง: `js/land.js` / ขอบแผ่นผัง: `frameOf` ใน `js/plan.js` เก็บเป็น `fr` ของชั้นพื้นดิน
- Hireling, ประวัติของห้อง และภาพการเติบโตของฐาน: `js/story.js` (หน้าจอของภาพการเติบโต: `js/growview.js`) ภาพเก็บวันละ 1 ภาพ สูงสุด 60 ภาพต่อฐาน ในตาราง `growth` ของ D1 ซึ่ง Worker สร้างให้เอง
- ประตูและหน้าต่าง: แบบอยู่ที่ `OPEN` ใน `js/art.js` การดูดเข้าผนังอยู่ที่ `js/open.js`
- ของที่ "จัดของในห้อง" ใส่ให้แต่ละห้อง, บันไดเชื่อมชั้น และกล่องต้องแก้: `js/layout.js`
- ค่าก่อสร้าง จำนวนห้องตาม Level และข้อความสรุป: `js/rules.js`
- ถ้าแก้ R05, R06 หรือ R06.1 ใน Notion ต้องแก้ไฟล์เหล่านี้ด้วย
- เหตุการณ์ผีสิงและการทำ turn: `js/turn.js` / ที่ตั้งและระยะทาง: `js/places.js`
- แก้ `worker/` หรือ `rooms.js`, `rules.js`, `turn.js`, `places.js` แล้วต้องรัน `npm run build` และวาง `worker/dist.js` ใน Cloudflare ใหม่ เพราะเซิร์ฟเวอร์ใช้กฎชุดเดียวกัน

ทดสอบ: `node tests/run.mjs` (Node 22 ขึ้นไป) / เปิดดูในเครื่อง: `python3 -m http.server` แล้วเข้า `http://localhost:8000`
- เมนูเลือกของใน Order: `js/picker.js` รายการอยู่ใน `js/items.js` สร้างด้วย `node scripts/make_items.mjs <โฟลเดอร์ data> <โฟลเดอร์หนังสือ partner>` อย่าแก้ด้วยมือ
- จัดผังทั้งหลัง (บ้าน คฤหาสน์ ปราสาท เรือ ฯลฯ): `js/arrange.js` เพิ่มแบบใหม่ที่ `STYLES` กับ `MAKE`
- สุ่มภูมิประเทศ: `js/scene.js` ลักษณะที่ดินของแต่ละที่ตั้งอยู่ที่ `LAND` ใน `js/places.js`

## โพสต์วิธีใช้ใน Discord
ข้อความอยู่ใน `js/guide.js` ใช้ทั้งหน้า "วิธีใช้" ของเว็บและโพสต์ปักหมุดใน forum Bastion DM กด "โพสต์วิธีใช้ใน Discord" ในหน้านั้น Tally จะเปิดโพสต์พร้อมฐานตัวอย่าง (`js/sample.js`) แก้ข้อความแล้วกดซ้ำเพื่ออัปเดตโพสต์เดิม
