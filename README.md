# บริษัทรักษาความปลอดภัย อินเตอร์การ์ด จำกัด (ppsecurity)

เว็บไซต์แนะนำบริษัทแบบหน้าเดียว (One-page) สร้างด้วย HTML, CSS และ JavaScript บริสุทธิ์ (ไม่มี framework หรือ dependency ส่วนเกิน)

## ไฟล์ในโปรเจกต์
- `index.html` — โครงสร้างหน้าเว็บภาษาไทยครบทั้งส่วน Hero, ปัญหาที่กังวล, เกี่ยวกับเรา, 2 บริการหลัก, มาตรฐานการดูแล 3 ขั้นตอน (Accordion), 4 พื้นที่ที่ดูแล (พร้อมปุ่มเลือกพื้นที่เข้าฟอร์ม), จุดเด่น 4 ข้อ, แถบ CTA กลางหน้า, FAQ 4 ข้อ (Accordion), Contact + ฟอร์มสอบถามพร้อม PDPA, Floating Quick-Action Bar, และ Footer
- `styles.css` — Design tokens และเลย์เอาต์รองรับ Desktop / Mobile พร้อม Header สีน้ำเงินกรมท่า `#0B2545`, `scroll-margin-top`, และแถบปุ่มติดต่อลอย
- `script.js` — เมนูมือถือ, ScrollSpy, Accordion, ปุ่มเลือกพื้นที่เข้าฟอร์มอัตโนมัติ, Copy-to-Clipboard, กล่อง `<dialog>` สถานะ LINE, และ validation ฟอร์มสอบถามพร้อม PDPA
- `assets/`
  - `interguard-logo.png` — โลโก้ Mockup (PNG โปร่งใส 37.1 KB, รอไฟล์จริงจากเจ้าของ)
  - `hero-security-guard.webp` — ภาพประกอบ Mockup ส่วน Hero (WebP 104.8 KB, รอภาพจริงจากเจ้าของ)
  - `facility-security-view.webp` — ภาพประกอบ Mockup ส่วน About Us (WebP 149.1 KB, รอภาพจริงจากเจ้าของ)

## รายการที่ติดป้าย `[รอข้อมูลจากเจ้าของ]`
1. LINE Official / LINE ID สำหรับปุ่ม "ทัก LINE" และข้อมูลติดต่อ
2. Google Sheets / Apps Script Web App URL (ตั้งค่าในตัวแปร `FORM_ENDPOINT` ในไฟล์ `script.js`)
3. เลขที่ตั้งสำนักงานฉบับเต็ม
4. ไฟล์โลโก้และภาพถ่ายปฏิบัติงานจริงของบริษัท

## การเปิดดูในเครื่อง
```bash
python3 -m http.server 8000
```
จากนั้นเปิด `http://localhost:8000`
