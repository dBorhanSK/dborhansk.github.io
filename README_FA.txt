ابزار بررسی اتصال Borhan_SK به Appwrite و GitHub Pages

روش اجرا:
1) همه محتویات این ZIP را مستقیماً در ریشه پوشه پروژه سایت استخراج کن.
   باید فایل CHECK_APPWRITE.cmd کنار index.html قرار بگیرد.
2) CHECK_APPWRITE.cmd را دوبار کلیک کن.
3) اگر فایل .env.audit وجود نداشته باشد، ساخته می‌شود و در Notepad باز می‌شود.
4) یک API Key موقت فقط‌خواندنی را در APPWRITE_API_KEY قرار بده و ذخیره کن.
5) بعد از بستن Notepad، گزارش خودکار ساخته می‌شود.

Scopeهای موردنیاز API Key فقط‌خواندنی:
project.read
platforms.read
users.read
databases.read
tables.read
columns.read
indexes.read
buckets.read
functions.read

هیچ‌کدام از scopeهای write لازم نیست. اسکریپت فقط درخواست GET می‌فرستد و هیچ چیز را ایجاد، ویرایش یا حذف نمی‌کند.

کلید API را در چت نفرست و فایل .env.audit را به GitHub پوش نکن. بعد از گزارش می‌توانی کلید موقت را از Appwrite حذف کنی.

این بررسی، تنظیمات و وجود منابع را می‌سنجد؛ ورود واقعی مالک یا ثبت سفارش آزمایشی را انجام نمی‌دهد.
Appwrite Sites برای معماری فعلی الزامی نیست: GitHub Pages فرانت‌اند را میزبانی می‌کند و Appwrite بک‌اند است.
