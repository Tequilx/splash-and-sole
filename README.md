# Splash&Sole

เว็บไซต์ static (HTML / CSS / JavaScript ล้วน ไม่มี build step) ของแบรนด์รองเท้า Splash&Sole
ประกอบด้วยหน้าแรกสำหรับแนะนำแบรนด์และคอลเลกชัน และหน้า Design สำหรับออกแบบลายรองเท้าด้วยปากกา แปรง ยางลบ และสติกเกอร์

## โครงสร้างไฟล์

```
splash-and-sole/
├── index.html          # หน้าแรก
├── style.css           # สไตล์ของหน้าแรก
├── script.js           # สคริปต์ของหน้าแรก
├── design.html         # หน้าออกแบบรองเท้า
├── design-style.css    # สไตล์ของหน้า Design
├── design-script.js    # สคริปต์ของหน้า Design (รวมรายการสติกเกอร์)
├── img/                # รูปภาพประกอบเว็บไซต์
├── stickers/           # สติกเกอร์สัตว์สำหรับหน้า Design
└── icons/              # ไอคอนเคอร์เซอร์ของเครื่องมือวาด
```

## วิธีเปิดดูในเครื่อง

วิธีที่ง่ายที่สุดคือดับเบิลคลิกไฟล์ `index.html` เพื่อเปิดในเบราว์เซอร์

หรือรันเซิร์ฟเวอร์ในเครื่อง (แนะนำ เพราะใกล้เคียงกับตอนขึ้น Vercel มากกว่า):

```bash
python3 -m http.server 8000
```

จากนั้นเปิด <http://localhost:8000>

> หมายเหตุ: เว็บใช้ฟอนต์และไอคอนจาก CDN (Google Fonts, Font Awesome, Boxicons) และ Instagram embed จึงต้องต่ออินเทอร์เน็ตตอนเปิดดู

## Deploy

ใช้ Vercel เชื่อมกับ repo นี้ เลือก Framework Preset เป็น **Other** ไม่ต้องใส่ Build Command และตั้ง Output Directory เป็น `.` (root)
ทุกครั้งที่ push เข้า branch `main` Vercel จะ deploy ให้อัตโนมัติ
