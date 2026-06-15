# 🚀 Secret Deployment & Production Guide

เอกสารนี้จัดทำขึ้นสำหรับผู้ดูแลระบบ (System Administrator) หรือผู้ที่มีสิทธิ์เข้าถึงข้อมูลภายในเท่านั้น

---

## 📦 1. Production Prerequisites

ก่อนการ Deploy ขึ้น Production Server (VPS/Cloud) โปรดตรวจสอบให้แน่ใจว่าคุณมีสิ่งต่อไปนี้:
- **Server**: Ubuntu 22.04 LTS หรือใหม่กว่า (RAM 2GB+, CPU 2 Core+)
- **Tools**: Docker, Docker Compose, Git
- **Domain**: โดเมนเนมที่ชี้ IP มายังเซิร์ฟเวอร์แล้ว (เช่น `api.yourdomain.com`, `app.yourdomain.com`)
- **SSL**: เตรียมการตั้งค่า SSL (ใช้ Let's Encrypt ผ่าน Nginx Proxy Manager หรือ Traefik)

---

## 🔧 2. Server Setup (Ubuntu)

รันคำสั่งต่อไปนี้บนเซิร์ฟเวอร์เป้าหมาย:

```bash
# 1. อัปเดตระบบและติดตั้ง Docker
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# 2. ติดตั้ง Docker Compose Plugin
sudo apt install docker-compose-plugin -y

# 3. ตรวจสอบการติดตั้ง
docker --version
docker compose version
```
*(หลังจากนั้นให้ Log out และ Log in ใหม่เพื่อให้สิทธิ์ Docker มีผล)*

---

## 🛠️ 3. Deployment Steps

1. **Clone โปรเจกต์** ลงในเซิร์ฟเวอร์:
   ```bash
   git clone https://github.com/your-username/warehouse-for-you.git
   cd warehouse-for-you
   ```

2. **ตั้งค่า Environment Variables ที่ปลอดภัย**:
   สร้างไฟล์ `.env` ในโฟลเดอร์ `backend` (หรือแก้ไขใน `docker-compose.yml` โดยตรงสำหรับ Production):
   ```env
   DATABASE_URL="postgresql://postgres:SuperSecretPassword123@db:5432/warehouse?schema=public"
   JWT_SECRET="your-very-long-and-random-secret-key-here-DO-NOT-USE-THIS-ONE"
   PORT=3001
   ```

3. **Build และ Start Services**:
   ```bash
   docker compose up -d --build
   ```

4. **รัน Database Migration และ Seed (ครั้งแรกเท่านั้น)**:
   ```bash
   docker compose exec backend npx prisma migrate deploy
   docker compose exec backend npx prisma db seed
   ```

5. **ตรวจสอบสถานะ**:
   ```bash
   docker compose ps
   docker compose logs -f backend
   ```

---

## 🌐 4. Reverse Proxy (Nginx Setup)

เพื่อให้ใช้งานโดเมนและ HTTPS ได้ ให้สร้างไฟล์ Nginx Config สำหรับ Frontend และ Backend:

**ตัวอย่าง: `/etc/nginx/sites-available/warehouse-app`**
```nginx
# Frontend
server {
    listen 80;
    server_name app.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```
*หลังจากนั้นรัน `sudo ln -s /etc/nginx/sites-available/warehouse-app /etc/nginx/sites-enabled/` และ `sudo nginx -s reload`*
*(แนะนำให้ใช้ Certbot สำหรับเปิดใช้งาน HTTPS: `sudo certbot --nginx`)*

---

## 🔒 5. Security Checklist (Production Ready)

- [x] เปลี่ยน `JWT_SECRET` ให้เป็นค่าสุ่มที่ยาวและซับซ้อน
- [x] เปลี่ยนรหัสผ่าน PostgreSQL ใน `docker-compose.yml` 
- [x] ปิดพอร์ต 3000, 3001, 5432, 6379 ไม่ให้เข้าถึงจากภายนอก (ใช้ UFW Firewall: `sudo ufw allow 'Nginx Full'`)
- [x] ตั้งค่า CORS ใน Backend (`@nestjs/common`) ให้ยอมรับเฉพาะ `https://app.yourdomain.com`
- [x] เปิดใช้ HTTPS (SSL/TLS) สำหรับทุก Endpoint

---

## 📞 6. Maintenance & Monitoring

- **ดู Logs**: `docker compose logs -f --tail=100 backend`
- **Restart Service**: `docker compose restart backend`
- **อัปเดตระบบ**: 
  ```bash
  git pull origin main
  docker compose up -d --build
  docker compose exec backend npx prisma migrate deploy
  ```

---
*เอกสารนี้จัดเป็นข้อมูลความลับของระบบ (Internal Use Only)*