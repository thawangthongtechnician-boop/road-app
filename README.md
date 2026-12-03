# ระบบข้อมูลทางหลวงท้องถิ่น — เทศบาลตำบลท่าวังทอง (v6.1)

เว็บแอปแบบ **PWA** ติดตั้งได้ทั้งคอมพิวเตอร์และโทรศัพท์ โฮสต์ฟรีบน **GitHub Pages**
ส่วนข้อมูลยังเก็บใน Google Sheets / Drive เหมือนเดิม โดยมี Google Apps Script เป็น API

```
GitHub Pages (index.html, app.js, PWA)  ──fetch──▶  Google Apps Script (apps-script/Code.gs)  ──▶  Sheets + Drive
```

## สิ่งที่เปลี่ยนจาก v6.0
- แก้ข้อ 3: ประวัติการทำงาน (Log) และคอลัมน์ User ของงานซ่อม บันทึก **Username ของผู้ที่ล็อกอินจริง** (ดึงจาก session token)
- เพิ่ม API (`doPost`) แทนการเปิดหน้าเว็บจาก Apps Script โดยตรง
- ส่วนอื่นคงเดิมทั้งหมด (สิทธิ์ผู้ใช้ รหัสผ่าน ฟังก์ชันต่าง ๆ)

## ขั้นตอนติดตั้ง

### 1) ตั้งค่า Google Apps Script (ฝั่งข้อมูล)
1. เปิด Google Sheets ที่ใช้เก็บข้อมูล → **ส่วนขยาย → Apps Script**
2. วางโค้ดจาก `apps-script/Code.gs` แทนไฟล์ Code.gs เดิม และ **ลบไฟล์ `index` (HTML) เดิมทิ้ง** (ไม่ใช้แล้ว)
3. (ถ้าต้องการ) เปิดการแสดง `appsscript.json` ใน Project Settings แล้ววางค่าจาก `apps-script/appsscript.json`
4. เลือกฟังก์ชัน `initSystem` กดรัน 1 ครั้ง เพื่ออนุญาตสิทธิ์และสร้างชีท/โฟลเดอร์
5. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**  (จำเป็น เพื่อให้เรียกจากเว็บบน GitHub ได้ — ระบบล็อกอินของแอปยังป้องกันข้อมูลอยู่)
6. คัดลอก URL ที่ลงท้ายด้วย `/exec`

> ทุกครั้งที่แก้ Code.gs ต้อง Deploy → Manage deployments → Edit → **New version** URL เดิมจึงใช้ต่อได้

### 2) อัปโหลดขึ้น GitHub
1. สร้าง repository ใหม่ (เช่น `road-app`) แล้วอัปโหลดไฟล์ทั้งหมดในโฟลเดอร์นี้ (หรือ `git push`)
2. ไปที่ **Settings → Pages → Build and deployment** เลือก **Deploy from a branch**, Branch: `main`, Folder: `/ (root)` → Save
3. รอ 1–2 นาที จะได้ลิงก์ `https://<ชื่อผู้ใช้>.github.io/road-app/`

### 3) ตั้งค่าที่อยู่ API
เลือกอย่างใดอย่างหนึ่ง
- เปิดแอปครั้งแรก จะมีหน้า **"ตั้งค่าการเชื่อมต่อ"** ให้วาง URL `/exec` (เก็บในเครื่องนั้น ๆ), หรือ
- แก้ `config.js` ใส่ `apiUrl` แล้ว commit (ทุกเครื่องใช้ร่วมกัน ไม่ต้องกรอกเอง) — แนะนำวิธีนี้

### 4) ติดตั้งลงเครื่อง
- **คอมพิวเตอร์ (Chrome / Edge):** เปิดลิงก์ → กดไอคอนติดตั้งที่แถบ URL (หรือเมนู ⋮ → *Install*)
- **Android (Chrome):** เมนู ⋮ → *ติดตั้งแอป / Add to Home screen*
- **iPhone / iPad (Safari):** ปุ่มแชร์ → *เพิ่มไปยังหน้าจอโฮม (Add to Home Screen)*

## บัญชีเริ่มต้น (เหมือนเดิม — ควรเปลี่ยนหลังติดตั้ง)
`admin / admin1234`, `tech / tech1234`, `view / view1234`

## โครงสร้างไฟล์
| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` | หน้าเว็บ + ตัวเชื่อม API + ตัวโหลดแอป |
| `app.js` | โค้ดหน้าเว็บหลัก (ของเดิม) |
| `config.js` | ตั้งค่า URL ของ API |
| `sw.js`, `manifest.json`, `icons/` | ส่วนของ PWA |
| `apps-script/Code.gs` | โค้ด Google Apps Script (v6.1) |

## หมายเหตุ
- ต้องมีอินเทอร์เน็ตจึงจะโหลด/บันทึกข้อมูลได้ (แคชเฉพาะตัวแอป ไม่แคชข้อมูล)
- ตอนอัปเดตแอป ปิดแล้วเปิดใหม่ 1–2 ครั้งเพื่อให้ Service Worker ใช้เวอร์ชันล่าสุด

## ถ้าไม่มีปุ่ม/ติดตั้งไม่ได้
- แอปมีปุ่ม **"ติดตั้งแอป"** มุมซ้ายล่างของหน้าจอ (ถ้าเบราว์เซอร์ติดตั้งอัตโนมัติไม่ได้ จะแสดงวิธีทำทีละขั้น)
- ต้องเปิดผ่าน **https** (ลิงก์ github.io) ด้วย **Chrome / Edge** (คอม, Android) หรือ **Safari** (iPhone)
- **อย่าเปิดจากในแอป LINE / Facebook** ให้เลือก "เปิดด้วยเบราว์เซอร์" ก่อน
- ตรวจว่าไฟล์ `manifest.json`, `sw.js` และโฟลเดอร์ `icons/` ขึ้นครบใน GitHub (เปิด `https://.../road-app/manifest.json` แล้วต้องเห็นข้อความ ไม่ใช่ 404)
- ลบแอปเวอร์ชันเก่าที่เคยติดตั้งไว้ แล้วล้างแคชของเว็บไซต์ก่อนลองใหม่
