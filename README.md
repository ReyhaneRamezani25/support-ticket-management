سیستم مدیریت درخواست های پشتیبانی

## فرانت‌ اند
**نسخه فریم‌ ورک:** Angular 20

## بک‌ اند

**زبان برنام ه‌نویسی:** Python

**فریم‌ ورک:** FastAPI

**پایگاه داده:** SQLite

### مراحل راه‌ اندازی بک‌ اند

1. ورود به پوشه بک‌ اند:

```bash
cd backend
```

2. ایجاد محیط مجازی:

```bash
python -m venv .venv
```

3. فعال‌ سازی محیط مجازی در PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

4. نصب وابستگی‌ های پروژه:

```bash
pip install -r requirements.txt
```

5. اجرای سرور:

```bash
python -m uvicorn app.main:app --reload
```

**آدرس سرور:**

http://127.0.0.1:8000

**مستندات API (Swagger):**

http://127.0.0.1:8000/docs

### پایگاه داده

فایل `support.db` شامل اطلاعات نمونه کاربران، تیکت‌ ها و پیام‌ ها است و همراه پروژه در مخزن قرار دارد. نیازی به نصب یا راه‌ اندازی جداگانه پایگاه داده نیست.
ورود به سامانه
در ابتدای اجرای این سامانه وارد صفحه لاگین می شوید. برای بررسی امکانات سامانه در نقش های مختلف، می توانید با اطلاعات هر یک از کاربران آزمایشی زیر وارد سامانه شوید.
[
  {
    "fullName": "آرمان وزیری",
    "email": "arman.vaziri@example.com",
    "password": "Arman2512",
    "role": "admin"
  },
  {
    "fullName": "نیکا فرهادی",
    "email": "nika.farhadi@example.com",
    "password": "Nika#Admin82",
    "role": "admin"
  },
  {
    "fullName": "تارا مهران",
    "email": "tara.mehran@example.com",
    "password": "Tara@Help31",
    "role": "support_agent"
  },
  {
    "fullName": "آوا شریعتی",
    "email": "ava.shariati@example.com",
    "password": "Ava@Support53",
    "role": "support_agent"
  },
  {
    "fullName": "پارسا نیک نام",
    "email": "parsa.niknam@example.com",
    "password": "Parsa!Agent64",
    "role": "support_agent"
  },
  {
    "fullName": "درسا کمالی",
    "email": "dorsa.kamali@example.com",
    "password": "Dorsa#Care75",
    "role": "support_agent"
  },
  {
    "fullName": "سامان رنجبر",
    "email": "saman.ranjbar@example.com",
    "password": "Saman@Help86",
    "role": "support_agent"
  },
  {
    "fullName": "رها اعتمادی",
    "email": "raha.etemadi@example.com",
    "password": "Raha@Work11",
    "role": "employee"
  },
  {
    "fullName": "مهدی یگانه",
    "email": "mahdi.yeganeh@example.com",
    "password": "Mahdi#Work22",
    "role": "employee"
  },
  {
    "fullName": "الینا مرادی",
    "email": "elina.moradi@example.com",
    "password": "Elina@Office33",
    "role": "employee"
  },
  {
    "fullName": "امیر پارسا",
    "email": "amir.parsa@example.com",
    "password": "Amir#Staff44",
    "role": "employee"
  },
  {
    "fullName": "نگین سلطانی",
    "email": "negin.soltani@example.com",
    "password": "Negin@Work55",
    "role": "employee"
  },
  {
    "fullName": "سینا بهرامی",
    "email": "sina.bahrami@example.com",
    "password": "Sina#Office66",
    "role": "employee"
  },
  {
    "fullName": "یاسی خسروی",
    "email": "yasi.khosravi@example.com",
    "password": "Yasi@Staff77",
    "role": "employee"
  },
  {
    "fullName": "نوید عظیمی",
    "email": "navid.azimi@example.com",
    "password": "Navid#Work88",
    "role": "employee"
  },
  {
    "fullName": "هستی رحیمی",
    "email": "hasti.rahimi@example.com",
    "password": "Hasti@Office99",
    "role": "employee"
  },
  {
    "fullName": "پویا صادقی",
    "email": "pouya.sadeghi@example.com",
    "password": "Pouya#Staff10",
    "role": "employee"
  }
]
