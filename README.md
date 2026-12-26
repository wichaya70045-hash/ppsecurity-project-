# บริษัทรักษาความปลอดภัย อินเตอร์การ์ด จำกัด (ppsecurity)

เว็บไซต์แนะนำบริษัทแบบหน้าเดียว (One-page) สร้างด้วย HTML, CSS และ JavaScript บริสุทธิ์ (ไม่มี framework หรือ dependency ส่วนเกิน)

## ไฟล์ในโปรเจกต์
- `index.html` — โครงสร้างหน้าเว็บภาษาไทยครบทั้ง 7 ส่วนตามข้อมูลที่ยืนยันแล้ว (ซ่อน Proof/Portfolio และ FAQ ในเวอร์ชันแรก)
- `styles.css` — Design tokens และเลย์เอาต์รองรับ Desktop / Mobile
- `script.js` — เมนูมือถือ, กล่องแจ้งเตือนสถานะ LINE, และแบบฟอร์มสอบถามพร้อม validation
- `assets/`
  - `interguard-logo.png` — โลโก้ Mockup (รอไฟล์จริงจากเจ้าของ)
  - `hero-security-guard.png` — ภาพประกอบ Mockup ส่วน Hero (รอภาพจริงจากเจ้าของ)
  - `facility-security-view.png` — ภาพประกอบ Mockup ส่วน About Us (รอภาพจริงจากเจ้าของ)

## รายการที่ติดป้าย `[รอข้อมูลจากเจ้าของ]`
1. LINE Official / LINE ID สำหรับปุ่ม "ทัก LINE" และข้อมูลติดต่อ
2. Google Sheets / Apps Script Web App URL (ตั้งค่าในตัวแปร `FORM_ENDPOINT` ในไฟล์ `script.js`)
3. ไฟล์โลโก้และภาพถ่ายปฏิบัติงานจริงของบริษัท

## การเปิดดูในเครื่อง
```bash
python3 -m http.server 8000
```
จากนั้นเปิด `http://localhost:8000`
