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
## ورود به سامانه

در ابتدای اجرای این سامانه وارد صفحه لاگین می شوید. برای بررسی امکانات سامانه در نقش های مختلف، می توانید با اطلاعات هر یک از کاربران زیر وارد سامانه شوید.

```json
[
  {"name":"آرمان وزیری","email":"arman.vaziri@example.com","password":"Arman2512","role":"admin"},
  {"name":"نیکا فرهادی","email":"nika.farhadi@example.com","password":"Nika#Admin82","role":"admin"},
  {"name":"تارا مهران","email":"tara.mehran@example.com","password":"Tara@Help31","role":"support_agent"},
  {"name":"آوا شریعتی","email":"ava.shariati@example.com","password":"Ava@Support53","role":"support_agent"},
  {"name":"پارسا نیک نام","email":"parsa.niknam@example.com","password":"Parsa!Agent64","role":"support_agent"},
  {"name":"درسا کمالی","email":"dorsa.kamali@example.com","password":"Dorsa#Care75","role":"support_agent"},
  {"name":"سامان رنجبر","email":"saman.ranjbar@example.com","password":"Saman@Help86","role":"support_agent"},
  {"name":"رها اعتمادی","email":"raha.etemadi@example.com","password":"Raha@Work11","role":"employee"},
  {"name":"مهدی یگانه","email":"mahdi.yeganeh@example.com","password":"Mahdi#Work22","role":"employee"},
  {"name":"الینا مرادی","email":"elina.moradi@example.com","password":"Elina@Office33","role":"employee"},
  {"name":"امیر پارسا","email":"amir.parsa@example.com","password":"Amir#Staff44","role":"employee"},
  {"name":"نگین سلطانی","email":"negin.soltani@example.com","password":"Negin@Work55","role":"employee"},
  {"name":"سینا بهرامی","email":"sina.bahrami@example.com","password":"Sina#Office66","role":"employee"},
  {"name":"یاسی خسروی","email":"yasi.khosravi@example.com","password":"Yasi@Staff77","role":"employee"},
  {"name":"نوید عظیمی","email":"navid.azimi@example.com","password":"Navid#Work88","role":"employee"},
  {"name":"هستی رحیمی","email":"hasti.rahimi@example.com","password":"Hasti@Office99","role":"employee"},
  {"name":"پویا صادقی","email":"pouya.sadeghi@example.com","password":"Pouya#Staff10","role":"employee"}
]
```

پس از ورود موفق به سامانه، امکانات داشبورد بر اساس نقش و سطح دسترسی کاربر نمایش داده می شود.

صفحه لاگین به این صورت است و Validator هایی برای فیلد ایمیل و پسورد در نظر گرفته شده است! همچنین دسترسی به صفحه بعد که در آدرس /dashboard قرار دارد با استفاده از گارد محافظت می شود.
<img width="1920" height="989" alt="Screenshot (4078)" src="https://github.com/user-attachments/assets/7cfcc0ae-d9fe-4397-b57b-6e4f3ee1bc76" />


## نقش ها و سطح دسترسی کاربران

سامانه دارای سه نقش کاربری اصلی است که هر کدام بر اساس سطح دسترسی خود امکانات متفاوتی دارند.

### 1. مدیر سیستم (Admin)

- مشاهده تمام تیکت های ثبت شده در سامانه
- فیلتر تیکت ها بر اساس وضعیت و اولویت
- مشاهده تیکت های تخصیص یافته و تخصیص نیافته
- اختصاص تیکت های جدید به کارشناسان پشتیبانی
- افزودن کاربران جدید
- مشاهده جزئیات کاربران
- حذف کاربران
- جستجوی کاربران بر اساس نام، نام خانوادگی، ایمیل و نقش

### 2. کارشناس پشتیبانی (Support Agent)

- مشاهده تیکت های جدید و تخصیص نیافته
- دریافت تیکت های جدید و اختصاص آن ها به خود
- مشاهده تیکت های اختصاص یافته به خود
- بررسی درخواست ها و ارسال پاسخ به کاربران
- تغییر وضعیت تیکت به در حال بررسی، منتظر پاسخ کاربر یا حل شده
- فیلتر تیکت ها بر اساس وضعیت و اولویت

### 3. کاربر عادی (Employee)

- ثبت درخواست پشتیبانی جدید
- مشاهده و پیگیری تیکت های ثبت شده توسط خود
- مشاهده مکالمات مربوط به هر تیکت
- ارسال پاسخ به کارشناس پشتیبانی در صورت درخواست پاسخ
- مشاهده وضعیت و اولویت درخواست ها
- فیلتر تیکت ها بر اساس وضعیت و اولویت

هدر و پروفایل کاربری

پس از ورود موفق به سامانه، هدر اصلی در صفحات داخلی نمایش داده می شود. در این بخش امکان دسترسی به پروفایل کاربری فراهم شده است. همچنین ایکون پروفایل بر اساس نقش کاربرها متفاوت در نظر گرفته شده است.

کاربر عادی:
<img width="1920" height="372" alt="Screenshot (4079)" src="https://github.com/user-attachments/assets/8174f5e6-256e-400b-b29b-06c9b889df61" />

کارشناس سیستم:
<img width="1920" height="369" alt="Screenshot (4080)" src="https://github.com/user-attachments/assets/35ac8192-150f-4bf0-be4c-9a9bdf2912f8" />

مدیر سیستم:
<img width="1920" height="367" alt="Screenshot (4081)" src="https://github.com/user-attachments/assets/00198c56-4675-4f66-800f-be0e6b3bc62c" />

پروفایل کاربری

با کلیک روی بخش پروفایل، پنجره اطلاعات کاربر نمایش داده می شود که شامل موارد زیر است:

نمایش نام و نام خانوادگی

نمایش ایمیل کاربر

نمایش نقش کاربری

امکان تغییر رمز عبور

امکان خروج از حساب کاربری (Logout)

تغییر رمز عبور
<img width="1920" height="968" alt="Screenshot (4082)" src="https://github.com/user-attachments/assets/f6317513-cea9-4ed3-8d9d-d6fd9a1ac8ba" />


کاربر می تواند از طریق پروفایل، رمز عبور خود را تغییر دهد. برای این کار باید رمز عبور فعلی، رمز عبور جدید و تکرار رمز عبور جدید را وارد کند. اعتبارسنجی فیلدها و حداقل طول رمز عبور نیز در نظر گرفته شده است.
<img width="1920" height="978" alt="Screenshot (4083)" src="https://github.com/user-attachments/assets/8622d499-dac2-4cb3-8652-f831ab6a2660" />


خروج از حساب کاربری

با انتخاب گزینه خروج، اطلاعات نشست کاربر حذف شده و کاربر به صفحه ورود هدایت می شود.

## داشبورد مدیر سیستم (Admin)

مدیر سیستم پس از ورود به سامانه، به تمامی تیکت های ثبت شده توسط کاربران دسترسی دارد.

در این صفحه امکانات زیر در نظر گرفته شده است:

- مشاهده تمامی تیکت ها به ترتیب تاریخ ثبت، از جدید به قدیم
- فیلتر تیکت ها بر اساس وضعیت
- فیلتر تیکت ها بر اساس اولویت
- امکان اعمال همزمان فیلتر وضعیت و اولویت
- حفظ فیلترهای انتخاب شده هنگام خروج از صفحه داشبورد و بازگشت به آن
- مشاهده جزئیات هر تیکت با کلیک روی کارت مربوطه
- اختصاص تیکت های جدید به کارشناسان پشتیبانی
- دسترسی به جدول کاربران
- افزودن کاربر جدید

در کارت هر تیکت، عنوان، وضعیت، اولویت، تاریخ ثبت و تاریخ آخرین بروزرسانی نمایش داده می شود.

<img width="1920" height="977" alt="Screenshot (4084)" src="https://github.com/user-attachments/assets/0d8882f1-7b94-47e2-a327-3047df8401be" />

### اختصاص تیکت به کارشناس پشتیبانی

مدیر سیستم با کلیک روی کارت هر تیکت وارد صفحه جزئیات آن می شود. در صورتی که تیکت هنوز به کارشناسی اختصاص داده نشده باشد، مدیر می تواند از میان کارشناسان پشتیبانی یک نفر را انتخاب کرده و تیکت را به او اختصاص دهد.

پس از اختصاص تیکت، وضعیت آن به «در حال بررسی» تغییر می کند و تیکت در داشبورد کارشناس مربوطه نمایش داده می شود.

مدیر سیستم همچنین می تواند جزئیات تیکت و تاریخچه مکالمات میان کاربر و کارشناس را مشاهده کند، اما امکان ارسال پیام و پاسخ به تیکت را ندارد.

مشاهده تیکتی که هنوز به کارشناسی اختصاص نیافته:

<img width="1920" height="977" alt="Screenshot (4085)" src="https://github.com/user-attachments/assets/f857de3d-381d-4823-a8ab-4a3560203a39" />

انتخاب کارشناس:

<img width="1920" height="951" alt="Screenshot (4086)" src="https://github.com/user-attachments/assets/3c5b396e-0e33-4239-bd6d-2bf40c0d5e89" />

ثبت کارشناس و تغییر وضعیت تیکت:

<img width="1920" height="1019" alt="Screenshot (4087)" src="https://github.com/user-attachments/assets/106e71cd-6fe5-4ce6-906a-763090c643f4" />





