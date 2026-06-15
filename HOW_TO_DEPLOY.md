# 🚀 คู่มือการติดตั้งและใช้งานระบบ (Deployment & User Guide)

> **⚠️ คำเตือนสำหรับผู้ดูแลระบบ:** เอกสารนี้แบ่งออกเป็น 2 ส่วนหลัก กรุณาเผยแพร่เฉพาะ **ส่วนที่ 1 (สำหรับผู้ใช้ทั่วไป)** ให้กับลูกค้าหรือผู้ใช้งานเท่านั้น **ห้าม** แจกจ่าย **ส่วนที่ 2 (ข้อมูลลับทางเทคนิค)** ให้กับบุคคลภายนอกโดยเด็ดขาด

---

## 📌 ส่วนที่ 1: คู่มือสำหรับผู้ใช้งานทั่วไป (Public User Guide)
*(ส่วนนี้สามารถแชร์ให้ลูกค้าหรือผู้ใช้งานทั่วไปได้)*

### 1. วิธีการเข้าใช้งานระบบ
1. เปิดเว็บเบราว์เซอร์ (Chrome, Edge, Safari)
2. พิมพ์ที่อยู่เว็บไซต์ (URL) ที่ผู้ดูแลระบบจัดให้ เช่น: `https://your-domain.com`
3. คุณจะพบกับหน้าแรกของร้านค้าออนไลน์

### 2. การเข้าสู่ระบบ (Login)
- คลิกที่ปุ่ม **"ลงชื่อเข้าใช้"** มุมขวาบน
- กรอก **ชื่อผู้ใช้** และ **รหัสผ่าน** ที่ได้รับจากผู้ดูแลระบบ
- คลิก **"เข้าสู่ระบบ"**

### 3. ฟีเจอร์หลักที่ผู้ใช้งานสามารถทำได้
- **เลือกซื้อสินค้า:** เรียกดูสินค้า เพิ่มลงในตะกร้า และตรวจสอบสต็อก
- **จัดการตะกร้าสินค้า:** ปรับจำนวนสินค้า หรือลบสินค้าออกก่อนชำระเงิน
- **ชำระเงินและสั่งซื้อ:** กรอกข้อมูลที่อยู่จัดส่งและยืนยันการสั่งซื้อ
- **ติดตามสถานะคำสั่งซื้อ:** 
  - คลิกที่ไอคอนโปรไฟล์ของคุณ มุมขวาบน
  - เลือกเมนู **"ประวัติการสั่งซื้อ"**
  - คลิกที่รายการสั่งซื้อเพื่อดูสถานะแบบ Real-time (รอชำระ, กำลังจัดส่ง, จัดส่งสำเร็จ)

### 4. การติดต่อสนับสนุน
หากพบปัญหาในการใช้งาน กรุณาติดต่อผู้ดูแลระบบผ่านทางช่องทางที่จัดไว้ให้

---

## 🔒 ส่วนที่ 2: คู่มือการติดตั้งและตั้งค่าระบบ (Internal DevOps Guide)
> **🚫 CONFIDENTIAL: ห้ามเผยแพร่ออกนอกองค์กร เอกสารนี้สำหรับทีมพัฒนาและผู้ดูแลระบบเท่านั้น**

### 1. สิ่งที่ต้องเตรียม (Prerequisites)
- Server (VPS) ที่ติดตั้ง Ubuntu 20.04/22.04 หรือใหม่กว่า (แนะนำ RAM ขั้นต่ำ 1GB, CPU 1 Core)
- Node.js (v18 หรือ v20)
- PM2 (สำหรับจัดการ Process)
- SQLite (สำหรับเริ่มระบบ) หรือ PostgreSQL/MySQL (แนะนำสำหรับ Production)
- Domain Name และ SSL Certificate (Let's Encrypt)

### 2. แนะนำทางเลือกเซิร์ฟเวอร์และงบประมาณโดยประมาณ (Internal)
> **หมายเหตุ:** ราคาโดยประมาณอาจเปลี่ยนแปลงตามอัตราแลกเปลี่ยนและโปรโมชั่นของผู้ให้บริการ

| ระดับการใช้งาน | ผู้ให้บริการแนะนำ (ตัวอย่าง) | สเปคขั้นต่ำที่แนะนำ | ค่าใช้จ่ายโดยประมาณ (ต่อเดือน) |
| :--- | :--- | :--- | :--- |
| **เริ่มต้น / ทดสอบ** | Hetzner, DigitalOcean, NIPA Cloud (ไทย) | 1 vCPU, 1GB RAM, 25GB SSD | 150 - 300 บาท |
| **ใช้งานจริง (เล็ก-กลาง)** | AWS Lightsail, Linode, KBTG Cloud (ไทย) | 2 vCPU, 2GB RAM, 50GB SSD | 600 - 1,200 บาท |
| **Domain Name** | Namecheap, Cloudflare, THNIC (.th) | 1 Domain | 300 - 1,000 บาท **(ต่อปี)** |
| **SSL Certificate** | Let's Encrypt (Certbot) | - | **ฟรี** |

**💡 คำแนะนำเพิ่มเติม:**
- หากกลุ่มลูกค้าหลักอยู่ในประเทศไทย การเลือกผู้ให้บริการที่มี Data Center ในไทย (เช่น NIPA, KBTG) จะช่วยลดความหน่วง (Latency) ของเครือข่ายและปฏิบัติตาม PDPA ได้ง่ายขึ้น
- สำหรับระบบนี้ซึ่งใช้ Next.js และ NestJS พร้อมฐานข้อมูล SQLite ขนาดเล็ก สเปค **2 vCPU / 2GB RAM** ถือว่าเพียงพอและมีความเสถียรสูงสำหรับผู้ใช้งานพร้อมกันระดับร้อยถึงพันคนต่อวัน

### 3. โครงสร้างการ Deploy (Architecture)
```text
[Internet] 
    ↓ (HTTPS: 443)
[Nginx Reverse Proxy + SSL Termination] ← (Hidden from User)
    ↓ (Internal Port)
├── [Frontend: Next.js] (Port 3000)
└── [Backend: NestJS + Prisma] (Port 3001)
```

### 4. ขั้นตอนการติดตั้ง (Step-by-Step)

#### ขั้นตอนที่ 4.1: เตรียม Server และ Clone โค้ด
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nodejs npm git
sudo npm install -g pm2
git clone <repository-url> /opt/warehouse-app
cd /opt/warehouse-app
```

#### ขั้นตอนที่ 4.2: ติดตั้ง Backend
```bash
cd backend
npm install
# สร้างไฟล์ .env (ห้าม commit ไฟล์นี้ขึ้น Git)
echo "DATABASE_URL=\"file:./dev.db\"" > .env
echo "JWT_SECRET=\"your-super-secret-jwt-key-change-in-production\"" >> .env
npx prisma generate
npx prisma db push
npm run build
pm2 start dist/main.js --name "warehouse-backend"
```

#### ขั้นตอนที่ 4.3: ติดตั้ง Frontend
```bash
cd ../frontend
npm install
# สร้างไฟล์ .env.local
echo "NEXT_PUBLIC_API_URL=\"https://your-domain.com/api\"" > .env.local
npm run build
pm2 start npm --name "warehouse-frontend" -- start
pm2 save
pm2 startup
```

#### ขั้นตอนที่ 4.4: ตั้งค่า Nginx (Hidden Configuration)
> **หมายเหตุ:** ผู้ใช้งานทั่วไปจะไม่เห็นส่วนนี้ ระบบจะจัดการ Routing ให้โดยอัตโนมัติ
สร้างไฟล์ `/etc/nginx/sites-available/warehouse`:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$host$request_uri; # Force HTTPS
}

server {
    listen 443 ssl;
    server_name your-domain.com;

    # SSL Configuration (ใช้ Certbot)
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # Backend API Routing
    location /api/ {
        proxy_pass http://localhost:3001/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Frontend Routing
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```
เปิดใช้งานและรีสตาร์ท Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/warehouse /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 5. Checklist ความปลอดภัย (Security Checklist)
- [ ] เปลี่ยน `JWT_SECRET` ใน `.env` ของ Backend เป็นค่าสุ่มที่แข็งแรง
- [ ] ตรวจสอบว่าไฟล์ `.env` และ `dev.db` (หรือ Production DB) ไม่อยู่ใน Public Directory
- [ ] ปิดการเข้าถึง Port 3000 และ 3001โดยตรงจาก Firewall (อนุญาตเฉพาะ localhost)
  ```bash
  sudo ufw allow 80/tcp
  sudo ufw allow 443/tcp
  sudo ufw allow 22/tcp
  sudo ufw enable
  ```
- [ ] ตั้งค่า HTTPS ด้วย Let's Encrypt (Certbot)

---
*เอกสารนี้สร้างขึ้นเมื่อ: 2026-06-13*
*เวอร์ชัน: 1.0.0*