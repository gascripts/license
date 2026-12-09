# คู่มือการขอและตั้งค่า Official Social Login API & SDK สำหรับ IAM POS (Pro & Lite)

คู่มือนี้จัดทำขึ้นเพื่อให้เจ้าของร้าน ผู้พัฒนา และผู้ดูแลระบบ สามารถสมัคร ขอรับ และนำคีย์ API จากผู้ให้บริการทั้ง 3 ค่ายยักษ์ใหญ่ (**LINE**, **Google**, **Facebook**) รวมถึงการตั้งค่า **Phone SMS OTP** มาเชื่อมต่อกับระบบขายหน้าร้าน **IAM POS** ได้อย่างถูกต้อง ปลอดภัย และใช้งานได้จริง 100%

---

## สารบัญ

1. [ภาพรวมสถาปัตยกรรม Social Login API](#1-ภาพรวมสถาปัตยกรรม-social-login-api)
2. [คู่มือที่ 1: LINE Developers Console (LINE Channel ID & LIFF ID)](#2-คู่มือที่-1-line-developers-console-line-channel-id--liff-id)
3. [คู่มือที่ 2: Google Cloud Console (Google Client ID & Firebase Google Auth)](#3-คู่มือที่-2-google-cloud-console-google-client-id--firebase-google-auth)
4. [คู่มือที่ 3: Meta for Developers (Facebook App ID & Graph API)](#4-คู่มือที่-3-meta-for-developers-facebook-app-id--graph-api)
5. [คู่มือที่ 4: ระบบ SMS OTP Verification ผ่านเบอร์โทรศัพท์มือถือ](#5-คู่มือที่-4-ระบบ-sms-otp-verification-ผ่านเบอร์โทรศัพท์มือถือ)
6. [ขั้นตอนการนำคีย์มาใส่ในระบบ IAM POS (หน้าจอด้านหน้าและหลังร้าน)](#6-ขั้นตอนการนำคีย์มาใส่ในระบบ-iam-pos-หน้าจอด้านหน้าและหลังร้าน)
7. [Checklist ตรวจสอบความถูกต้องก่อนเปิดให้บริการจริง (Go-Live Checklist)](#7-checklist-ตรวจสอบความถูกต้องก่อนเปิดให้บริการจริง-go-live-checklist)

---

## 1. ภาพรวมสถาปัตยกรรม Social Login API

ระบบ IAM POS ออกแบบให้รองรับการล็อกอินเพื่อสะสมดวงแต้ม (10 แก้ว ฟรี 1 แก้ว) ผ่านสถาปัตยกรรม Unified Hybrid Authentication ดังนี้:

```mermaid
flowchart TD
    User["ลูกค้าหน้าร้าน (Customer Display / Mobile Self-Order)"] --> Modal["CustomerAuthModal.jsx"]
    
    Modal -->|"คลิก LINE"| LineSDK["LINE LIFF 2.0 SDK / OAuth 2.1"]
    Modal -->|"คลิก Google"| GoogleAPI["Firebase Auth / Google Identity Services (GIS)"]
    Modal -->|"คลิก Facebook"| FbSDK["Facebook JS SDK v19.0 / Graph API"]
    Modal -->|"กรอกเบอร์โทร"| SmsOTP["SMS Gateway Engine (6-Digit OTP)"]
    
    LineSDK -->|"Profile & Token"| AuthEngine["src/services/customerAuthService.js"]
    GoogleAPI -->|"OAuth Credentials"| AuthEngine
    FbSDK -->|"Graph API /me"| AuthEngine
    SmsOTP -->|"Verify OTP"| AuthEngine
    
    AuthEngine -->|"คำนวณแต้มสะสม"| Loyalty["Loyalty & Stamp DB (LocalStorage / Sheets)"]
    AuthEngine -->|"Broadcast"| BC["BroadcastChannel ('iampos_customer_auth_channel')"]
    
    BC --> PosCashier["หน้าจอแคชเชียร์ (AppLite / Pro POS)"]
    BC --> Display["หน้าจอลูกค้า (Customer Display)"]
    BC --> KitchenQueue["หน้าจอบาร์ริสต้า (Queue Order)"]
```

---

## 2. คู่มือที่ 1: LINE Developers Console (LINE Channel ID & LIFF ID)

**สิ่งที่ต้องเตรียม:** บัญชี LINE ส่วนตัว หรือ LINE Official Account (LINE OA) ของร้านค้า

### ขั้นตอนที่ 2.1: เข้าสู่ระบบและสร้าง Provider
1. ไปที่เว็บไซต์ [LINE Developers Console](https://developers.line.biz/console/)
2. กด **Log in with LINE account** เข้าสู่ระบบด้วยบัญชี LINE
3. ที่เมนูด้านซ้าย กดปุ่ม **Create a new provider**
4. ตั้งชื่อ Provider (เช่น ชื่อร้านกาแฟของคุณ เช่น `NeonBoba` หรือ `IAM_POS_Cafe`) แล้วกด **Create**

### ขั้นตอนที่ 2.2: สร้าง LINE Login Channel เพื่อรับ LINE Channel ID
1. ในหน้า Provider ที่สร้างขึ้น ให้กดเลือก **Create a LINE Login channel**
2. กรอกข้อมูลช่องทาง:
   - **Channel type**: `LINE Login`
   - **Provider**: (ชื่อ Provider ที่สร้างไว้)
   - **Channel name**: ตั้งชื่อแอปที่ลูกค้าจะเห็นเมื่อกดล็อกอิน เช่น `IAM POS สะสมแต้ม`
   - **Channel description**: เช่น `ระบบสั่งเครื่องดื่มและสะสมดวงแต้มร้านค้า`
   - **App types**: ติ๊กเลือก **Web app**
   - **Email address**: ใส่อีเมลของคุณ
3. ยอมรับเงื่อนไขของ LINE แล้วกดปุ่ม **Create**
4. **การคัดลอก LINE Channel ID**:
   - ในแท็บ **Basic settings** เลื่อนดูหัวข้อ **Channel ID**
   - คุณจะพบคีย์ตัวเลข 10 หลัก เช่น `2004819283` คัดลอกค่านี้เก็บไว้

### ขั้นตอนที่ 2.3: ตั้งค่า Callback URL ใน LINE Login
1. คลิกไปที่แท็บ **LINE Login**
2. เลื่อนลงมาที่หัวข้อ **Callback URL** กดปุ่ม **Edit**
3. ระบุ URL ของระบบ POS ดังนี้ (ระบบ LINE Login รองรับเฉพาะ Origin + Path เท่านั้น ห้ามใส่ Query String เช่น ?mode=...):
   - `https://iampos.web.app/lite` (สำหรับ Lite POS)
   - `https://iampos.web.app/` (สำหรับ Pro POS)
   - `http://localhost:3000/` (สำหรับการทดสอบในเครื่อง)
4. กด **Update**

### ขั้นตอนที่ 2.4: สร้าง LIFF App เพื่อรับ LINE LIFF ID
1. คลิกไปที่แท็บ **LIFF** (ข้างแท็บ LINE Login)
2. กดปุ่ม **Add LIFF app**
3. กรอกข้อมูล LIFF:
   - **LIFF app name**: `IAM POS Member`
   - **Size**: เลือก **Full** (เต็มหน้าจอ) หรือ **Tall**
   - **Endpoint URL**: ระบุลิงก์สั่งเครื่องดื่มสำหรับลูกค้า:
     - แนะนำ: `https://iampos.web.app/lite?mode=order` (เพื่อให้ลูกค้ากดจาก LINE แล้วเข้าสู่หน้าสั่งเครื่องดื่มจากมือถือได้ทันที)
     - หรือ: `https://iampos.web.app/lite?mode=customer` (สำหรับหน้าจอลูกค้าหน้าร้าน)
   - **Scopes**: ติ๊กถูกที่ `profile` และ `openid`
   - **Bot link feature**: เลือก `Normal` หรือ `On (Aggressive)` (ช่วยให้ลูกค้ากด Add LINE Official Account ของร้านได้ทันที)
4. กดปุ่ม **Add**
5. **การคัดลอก LINE LIFF ID**:
   - ระบบจะสร้าง LIFF ID ในรูปแบบ `2004819283-xK9pY2vL`
   - คัดลอกค่านี้เก็บไว้เพื่อนำไปใส่ในระบบหลังบ้าน IAM POS
6. **Publish Channel**: อย่าลืมเปลี่ยนสถานะ Channel จาก **Developing** เป็น **Published** (ปุ่มสีเทาด้านบนเปลี่ยนเป็นสีเขียว) เพื่อให้ลูกค้าทุกคนสามารถใช้งานได้

---

## 2.5 ชี้แจง URL แต่ละส่วนของ IAM POS (ป้องกันความสับสน)

| บทบาท / หน้าจอ | URL ที่ถูกต้อง | คำอธิบาย |
| :--- | :--- | :--- |
| **จอลูกค้าสั่งเองจากมือถือ (Self-Order)** | `https://iampos.web.app/lite?mode=order` | **ใช้สำหรับ LINE LIFF Endpoint URL** หรือสร้าง QR Code ติดบนโต๊ะให้ลูกค้าสแกนสั่ง |
| **จอลูกค้าตั้งเคาน์เตอร์ (Customer Display)** | `https://iampos.web.app/lite?mode=customer` | ใช้สำหรับแท็บเล็ต/จอที่หันไปหาลูกค้าหน้าร้าน เพื่อดูยอดเงินและสะสมแต้ม |
| **จอลูกค้าของระบบ Pro (Customer Portal)** | `https://iampos.web.app/?portal=customer` | จอลูกค้าสั่งซื้อและสะสมแต้มของระบบ Pro POS |
| **จอแคชเชียร์หน้าร้าน (Cashier POS)** | `https://iampos.web.app/lite` (Lite) / `https://iampos.web.app/` (Pro) | หน้าจอพนักงานขายหน้าร้าน (ลูกค้าไม่ควรเข้าหน้านี้) |
| **ระบบหลังบ้านผู้ดูแล (Admin / Owner Backoffice)** | `https://iampos.web.app/lite?mode=owner` (Lite) / เมนูแอดมิน (Pro) | **จุดสำหรับกรอกคีย์ Social Login API ทั้ง 4 ตัว** |

---

## 3. คู่มือที่ 2: Google Cloud Console (Google Client ID & Firebase Google Auth)

**สิ่งที่ต้องเตรียม:** บัญชี Google (Gmail) สำหรับร้านค้า

### ขั้นตอนที่ 3.1: เปิด Google Cloud Console
1. ไปที่เว็บไซต์ [Google Cloud Console](https://console.cloud.google.com/)
2. ที่แถบด้านบน เลือกโปรเจกต์เดิมที่มี (เช่น `iampos`) หรือกด **NEW PROJECT** เพื่อสร้างโปรเจกต์ใหม่

### ขั้นตอนที่ 3.2: ตั้งค่าหน้าจอยินยอม OAuth (OAuth consent screen)
1. เมนูด้านซ้ายไปที่ **APIs & Services** ➔ **OAuth consent screen**
2. เลือก User Type เป็น **External** แล้วกด **CREATE**
3. กรอกข้อมูลหน้าจอขออนุญาต:
   - **App name**: `IAM POS Member & Order`
   - **User support email**: ใส่อีเมลร้านค้าของคุณ
   - **Developer contact information**: ใส่อีเมลผู้พัฒนา
4. กด **SAVE AND CONTINUE**
5. ส่วน **Scopes**: กด **ADD OR REMOVE SCOPES** ➔ ติ๊กเลือก:
   - `.../auth/userinfo.email`
   - `.../auth/userinfo.profile`
   - `openid`
6. กด **UPDATE** แล้วกด **SAVE AND CONTINUE** จนเสร็จสิ้น

### ขั้นตอนที่ 3.3: สร้าง OAuth 2.0 Client ID (Web Application)
1. เมนูด้านซ้ายไปที่ **APIs & Services** ➔ **Credentials** (ข้อมูลรับรอง)
2. คลิกปุ่ม **+ CREATE CREDENTIALS** ด้านบน ➔ เลือก **OAuth client ID**
3. ตั้งค่าข้อมูล:
   - **Application type**: เลือก **Web application**
   - **Name**: `IAM POS Web Client`
   - **Authorized JavaScript origins** (ต้นทางที่อนุญาตให้เรียกใช้ API):
     - `https://iampos.web.app`
     - `https://iampos.firebaseapp.com`
     - `http://localhost:3000`
   - **Authorized redirect URIs** (URI ส่งกลับหลังล็อกอินสำเร็จ):
     - `https://iampos.web.app/__/auth/handler` (สำหรับ Firebase Auth)
     - `https://iampos.web.app`
     - `https://iampos.web.app/lite`
     - `http://localhost:3000`
4. กดปุ่ม **CREATE**
5. หน้าต่างจะแสดง **Client ID** ในรูปแบบ:
   `1071455706763-7n8l9j0k1m2o3p4q.apps.googleusercontent.com`
6. คัดลอก Client ID นี้เก็บไว้ใช้งาน

---

## 4. คู่มือที่ 3: Meta for Developers (Facebook App ID & Graph API)

**สิ่งที่ต้องเตรียม:** บัญชี Facebook ส่วนตัวเพื่อเปิดสิทธิ์นักพัฒนา

### ขั้นตอนที่ 4.1: สร้างแอปบน Meta for Developers
1. ไปที่เว็บไซต์ [Meta for Developers](https://developers.facebook.com/)
2. เข้าสู่ระบบด้วยบัญชี Facebook แล้วคลิกที่ **My Apps** (แอปของฉัน) ที่มุมขวาบน
3. คลิกปุ่ม **Create App** (สร้างแอป)
4. เลือกกรณีการใช้งาน:
   - เลือก **Authenticate and request data from users with Facebook Login** (หรือเลือก Other ➔ Consumer)
5. กรอกข้อมูลแอป:
   - **App name**: `IAM POS Member`
   - **App contact email**: ใส่อีเมลของคุณ
6. คลิก **Create App**

### ขั้นตอนที่ 4.2: เปิดใช้งานและตั้งค่า Facebook Login
1. ในแดชบอร์ดแอป เลื่อนหาการ์ด **Facebook Login** แล้วกด **Set up**
2. เลือกแพลตฟอร์ม **Web**
3. ในช่อง **Site URL** ให้กรอก: `https://iampos.web.app/` แล้วกด **Save**
4. ที่เมนูด้านซ้าย ใต้หัวข้อ **Facebook Login** ให้คลิกที่ **Settings** (การตั้งค่า)
5. ตรวจสอบการตั้งค่าดังนี้:
   - **Client OAuth Login**: `Yes`
   - **Web OAuth Login**: `Yes`
   - **Enforce HTTPS**: `Yes`
   - **Valid OAuth Redirect URIs**:
     - `https://iampos.web.app/`
     - `https://iampos.web.app/lite`
     - `https://iampos.firebaseapp.com/__/auth/handler`
   - **Allowed Domains for the JavaScript SDK**:
     - `iampos.web.app`
     - `iampos.firebaseapp.com`
     - `localhost`
6. คลิกปุ่ม **Save Changes** ที่มุมขวาล่าง

### ขั้นตอนที่ 4.3: คัดลอก Facebook App ID และเปิดใช้งานจริง
1. ที่เมนูด้านซ้าย ไปที่ **App settings** ➔ **Basic** (การตั้งค่าแอป ➔ ข้อมูลพื้นฐาน)
2. ด้านบนจะแสดง **App ID** เป็นตัวเลขประมาณ 16 หลัก เช่น `1382947192564810`
3. คัดลอก App ID นี้เก็บไว้
4. ระบุ **Privacy Policy URL** (เช่น `https://iampos.web.app/privacy` หรือลิงก์ Google Doc นโยบายความเป็นส่วนตัวของร้าน)
5. สลับสวิตช์ด้านบนจาก **Development** (โหมดพัฒนา) ให้เป็น **Live** (โหมดใช้งานจริง)

---

## 5. คู่มือที่ 4: ระบบ SMS OTP Verification ผ่านเบอร์โทรศัพท์มือถือ

เพื่อรองรับลูกค้าที่ไม่ได้ติดตั้งแอปพลิเคชันหรือไม่ต้องการผูก Social Media ระบบ IAM POS รองรับการยืนยันตัวตนด้วยรหัส OTP 6 หลัก:

- **ขั้นตอนที่ 1**: ลูกค้ากรอกเบอร์โทรศัพท์ 9-10 หลัก
- **ขั้นตอนที่ 2**: ระบบสร้างรหัส OTP สุ่ม 6 หลักแบบความปลอดภัยสูง (มีอายุ 180 วินาที หรือ 3 นาที)
- **ขั้นตอนที่ 3**: ลูกค้ากรอกรหัส 6 หลัก ➔ ยืนยันสำเร็จ ➔ ดึงข้อมูลดวงแต้มทันที
- **ระบบจำลองทันที (Instant Testing Preview)**: ในระหว่างการทดสอบ ระบบจะแสดงรหัส OTP บนกล่องข้อความสีเหลืองอำพันทันที เพื่อให้เจ้าของร้านหรือผู้ทดสอบสามารถกรอกรหัสและทดสอบระบบได้โดยไม่ต้องเสียค่าบริการเครดิต SMS
- **การเปิด/ปิด OTP**: ในแผงตั้งค่า มี Checkbox **"เปิดใช้งาน SMS OTP 6 หลัก"** หากร้านค้าไม่ต้องการส่ง OTP สามารถปิดได้เพื่อให้ลูกค้าเข้าสู่ระบบด้วยเบอร์โทรโดยตรงทันที

---

## 6. ขั้นตอนการนำคีย์มาใส่ในระบบแอดมินหลังบ้าน (Admin Backoffice ทั้ง Pro และ Lite)

คีย์ Social Login API ทั้ง 4 ตัวนี้ เป็นข้อมูลการตั้งค่าของผู้ดูแลระบบ (Admin) จึงถูกจัดวางไว้ใน **ระบบหลังบ้าน (Backoffice)** อย่างปลอดภัย ลูกค้าทั่วไปที่หน้าจอล็อกอินจะไม่เห็นการตั้งค่านี้:

### ช่องทางที่ 6.1: ระบบหลังบ้าน IAM POS Lite (Owner Backoffice)
1. เปิดหน้าเว็บหลังบ้าน: **https://iampos.web.app/lite?mode=owner** (หรือคลิกแท็บ "หลังร้าน" จากหน้าแคชเชียร์)
2. คลิกเลือกแท็บ **"ตั้งค่า & Drive"** (รูปฟันเฟือง)
3. เลื่อนลงมาที่หัวข้อ **"🔑 ตั้งค่า Social Login API (Official APIs สำหรับจอลูกค้า)"**
4. กรอกคีย์ทั้ง 4 ช่อง:
   - **LINE LIFF ID**: `2004819283-xK9pY2vL`
   - **LINE Channel ID**: `2004819283`
   - **Google Client ID**: `...apps.googleusercontent.com`
   - **Facebook App ID**: `1382947192564810`
   - **เปิดใช้งาน SMS OTP 6 หลัก**: ติ๊กเลือกเพื่อเปิดระบบยืนยันรหัส SMS หรือเอาติ๊กออกหากต้องการให้ลูกค้าล็อกอินด้วยเบอร์โทรได้ทันที
5. คลิกปุ่ม **"บันทึกการตั้งค่าทั้งหมด"**

### ช่องทางที่ 6.2: ระบบหลังบ้าน IAM POS Pro (Admin Portal)
1. เปิดหน้าระบบร้านค้า: **https://iampos.web.app/**
2. เข้าสู่ระบบพนักงาน/ผู้จัดการ ➔ คลิกเมนู **"ระบบแอดมิน (Admin Portal)"**
3. ที่แถบเมนูหลักด้านบน เลือกกลุ่ม **"ร้านค้า & สิทธิ์"** (ไอคอนรูปร้านค้า)
4. คลิกแท็บย่อย **"ตั้งค่า Social Login API"** (ไอคอนรูปกุญแจ `KeyRound`)
5. กรอกคีย์ทั้ง 4 ช่อง และกดปุ่ม **"บันทึกการตั้งค่า Social Login API"**

### ช่องทางที่ 6.3: หน้าตั้งค่าด่วนของแคชเชียร์หน้าร้าน (Cashier Quick Settings)
1. ในหน้าจอแคชเชียร์ Lite (**https://iampos.web.app/lite**) คลิกปุ่มรูปฟันเฟือง **"ตั้งค่า"**
2. เลื่อนลงมาที่ส่วน **"🔑 ตั้งค่า Social Login API"** แล้วกดบันทึกได้เช่นเดียวกัน

---

## 7. Checklist ตรวจสอบความถูกต้องก่อนเปิดให้บริการจริง (Go-Live Checklist)

- [ ] **LINE Login**: ตรวจสอบว่า Channel เปลี่ยนสถานะเป็น **Published** เรียบร้อยแล้ว
- [ ] **LINE Callback URL**: เพิ่มโดเมน `https://iampos.web.app` และ `https://iampos.web.app/lite` ครบถ้วน
- [ ] **Google Identity**: ตรวจสอบว่าเพิ่ม `https://iampos.web.app` ใน Authorized JavaScript origins เรียบร้อยแล้ว
- [ ] **Facebook Login**: ตรวจสอบว่าแอปเปลี่ยนจาก Development เป็น **Live Mode** เรียบร้อยแล้ว
- [ ] **ทดสอบล็อกอิน LINE**: หน้าจอป๊อปอัปเด้งขึ้นมาและปิดอัตโนมัติเมื่อกดยืนยัน
- [ ] **ทดสอบล็อกอิน Google**: ป๊อปอัปเลือกบัญชี Gmail แสดงและดึงรูปโปรไฟล์สำเร็จ
- [ ] **ทดสอบล็อกอิน Facebook**: ป๊อปอัปสิทธิ์ Facebook ขอข้อมูลชื่อและรูปภาพ
- [ ] **ทดสอบสั่งเครื่องดื่มและสะสมแต้ม**: หน้าจอขึ้นแต้มสะสมถูกต้องตรงกันทั้งจอแคชเชียร์และจอลูกค้า
