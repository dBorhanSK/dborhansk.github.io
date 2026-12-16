# Borhan_SK — وب‌سایت یکپارچه برنامه‌نویسی

این مخزن نسخه یکپارچه وب‌سایت Borhan_SK است: طراحی برنامه‌نویسی، رزومه، خدمات، نمونه‌کارها، ثبت سفارش، گفت‌وگوی خصوصی مشتری با مالک، پیام‌های پشتیبانی، دیدگاه‌ها و پنل مدیریت.

## معماری نهایی

- **GitHub Pages:** میزبانی فایل‌های عمومی سایت با آدرس `https://dborhansk.github.io/`
- **Appwrite Cloud:** دیتابیس، ورود امن مالک، نشست مهمان مشتری، ذخیره فایل‌ها و توابع سمت سرور
- **Cloudflare:** در این نسخه لازم نیست؛ اضافه‌کردنش سرویس و تنظیمات تکراری ایجاد می‌کند.

GitHub Pages فقط فایل‌های استاتیک HTML/CSS/JavaScript را منتشر می‌کند. عملیات پویا و داده‌ها از طریق Appwrite انجام می‌شوند.

## امکانات سایت

- طراحی اختصاصی توسعه‌دهنده با فضای کدنویسی و ترمینال
- فارسی و انگلیسی با تغییر جهت خودکار RTL/LTR
- معرفی خدمات ساخت وب‌سایت، ربات تلگرام، اتوماسیون و دیباگ
- نمونه‌کارهای قابل مدیریت از پنل مالک
- لینک مستقیم ارتباط با `@Borhan_SK`
- لینک کانال نمونه‌کارها: `@Borhan_SK_bot`
- فرم ثبت سفارش با فایل پیوست
- گفت‌وگوی خصوصی مشتری و مالک برای هر سفارش
- فرم پیام و پشتیبانی
- دیدگاه‌ها با تأیید مالک پیش از انتشار
- پنل مالک برای مدیریت سفارش‌ها، خدمات، نمونه‌کارها، دیدگاه‌ها و اطلاعات سایت
- صفحه حریم خصوصی

## فایل‌های مهم

```text
index.html                     صفحه اصلی
owner.html                     پنل خصوصی مالک
privacy.html                   حریم خصوصی
404.html                       صفحه خطای GitHub Pages
assets/css/site.css            استایل اصلی
assets/css/brand-overrides.css هویت بصری Borhan_SK
assets/css/owner.css           استایل پنل مدیریت
assets/js/config.js            شناسه‌های عمومی Appwrite و لینک‌ها
assets/js/appwrite-compat.js   ارتباط سایت با Appwrite
assets/js/site.js              رفتار صفحه عمومی و فرم‌ها
assets/js/owner.js             رفتار پنل مالک
functions/                     توابع Appwrite
 tools/setup-appwrite.mjs       ابزار ساخت/تکمیل ساختار دیتابیس
```

## ۱. انتشار روی GitHub Pages

برای داشتن آدرس بدون مسیر اضافه، مخزن شخصی GitHub باید دقیقاً `dborhansk.github.io` نام داشته باشد و عمومی باشد.

1. در GitHub یک مخزن Public با نام `dborhansk.github.io` بساز.
2. محتویات این بسته را مستقیماً در ریشه مخزن قرار بده؛ یعنی `index.html` باید در ریشه باشد.
3. در `Settings → Pages` منبع را روی `Deploy from a branch`، شاخه `main` و پوشه `/(root)` بگذار.
4. آدرس سایت `https://dborhansk.github.io/` خواهد بود.

## ۲. اتصال دامنه به Appwrite

در Appwrite Console پروژه فعلی Borhan_SK را باز کن و در بخش **Add a platform → Web** hostname زیر را اضافه کن:

```text
dborhansk.github.io
```

برای توسعه محلی، `localhost` و `127.0.0.1` را هم اضافه کن. آدرس کامل شامل `https://` یا مسیر `/` را به‌عنوان hostname وارد نکن.

## ۳. تنظیم Appwrite

فایل `assets/js/config.js` شامل Endpoint، Project ID، Database ID، Bucket ID، Owner User ID و شناسه Functionهاست. شناسه‌های پروژه و مالک شناسه عمومی هستند و کلید API نیستند.

در این بسته، اطلاعات موجود در فایل آپلودشده حفظ شده‌اند. پیش از انتشار بررسی کن که Project ID و Owner User ID واقعاً متعلق به پروژه و حساب مالک خودت باشند.

1. در Appwrite بخش **Auth → Users** حساب مالک را بساز یا حساب موجود را باز کن و مقدار `$id` آن را با `appwriteOwnerUserId` در `config.js` تطبیق بده.
2. در **Auth → Settings** نشست‌های ناشناس (Anonymous sessions) را فعال کن؛ مشتری برای پیگیری سفارش از این نشست استفاده می‌کند.
3. در بخش **Add a platform → Web**، hostname `dborhansk.github.io` را اضافه کن تا درخواست‌های مرورگر از دامنه سایت مجاز باشند.

**هرگز API Key یا Secret را در فایل‌های داخل سایت، HTML یا JavaScript قرار نده.**

### دیتابیس و Bucket

ساختار موردنیاز شامل جدول‌های زیر است:

- `site_profile`
- `services`
- `projects`
- `orders`
- `order_messages`
- `order_admin`
- `feedback_inbox`
- `feedback_admin`
- `public_feedback`
- `contact_messages`
- `message_admin`

Bucket موردنیاز: `client_files`

اگر این ساختار را قبلاً با همین پروژه ساخته‌ای، لازم نیست دوباره دیتابیس جدید بسازی. در غیر این صورت، از `.env.example` یک فایل `.env` محلی بساز، مقادیر Appwrite و یک API Key موقت با scopeهای موردنیاز را قرار بده و اجرا کن:

```bash
node tools/setup-appwrite.mjs
```

پس از اجرای موفق، کلید موقت ساخت دیتابیس را حذف کن. فایل `.env` را به GitHub ارسال نکن.

## ۴. توابع Appwrite

این نسخه برای گفت‌وگوی سفارش و لینک امن فایل به دو Function نیاز دارد:

- `order_chat`
- `delivery_link`

مراحل ساخت، Runtime، متغیرهای محیطی و Scopeها در ادامه همین README انگلیسی و در توضیحات فایل‌های پوشه `functions/` آمده است. قبل از استفاده واقعی از سفارش‌ها، هر دو Function را در Appwrite بساز و Deploy کن و شناسه‌هایشان را در `config.js` با شناسه‌های واقعی همان Functionها تطبیق بده.

## ۵. ساخت و انتشار Functionهای Appwrite

### Function لینک امن فایل (`delivery_link`)

1. در Appwrite بخش **Functions** یک Function با شناسه `delivery_link` بساز.
2. Runtime را روی Node.js 22 یا نسخه جدیدتر موجود بگذار؛ Entrypoint برابر `src/main.js` و Build command برابر `npm install` باشد.
3. محتویات `functions/create-delivery-link/` را Deploy کن.
4. Scope موردنیاز: `tokens.write`
5. Execute access را فقط برای `user:APPWRITE_OWNER_USER_ID` مجاز کن.
6. متغیرهای محیطی را تنظیم کن: `BORHAN_OWNER_USER_ID` برابر شناسه مالک و `BORHAN_BUCKET_ID` برابر `client_files`.

### Function گفت‌وگوی سفارش (`order_chat`)

1. Function دیگری با شناسه `order_chat` بساز.
2. Runtime روی Node.js 22 یا بالاتر، Entrypoint برابر `src/main.js` و Build command برابر `npm install` باشد.
3. پوشه `functions/order-chat/` را Deploy کن؛ فایل `functions/order-chat-function.zip` نیز برای همین Function در بسته قرار دارد.
4. Scopeها: `rows.read`، `rows.write`، `files.read` و `tokens.write`
5. Execute access روی `Any` باشد؛ کد Function شناسه مشتری/مالک و مجوز سفارش را بررسی می‌کند.
6. متغیرهای محیطی: `BORHAN_OWNER_USER_ID`، `BORHAN_DATABASE_ID=borhan_sk` و `BORHAN_BUCKET_ID=client_files`.

شناسه واقعی هر Function باید با مقدار متناظر در `assets/js/config.js` یکی باشد. هیچ API Key را در فایل‌های عمومی قرار نده.

## ۶. لینک‌های برند

- ارتباط مستقیم و ثبت سفارش از تلگرام: `https://t.me/Borhan_SK`
- کانال معرفی نمونه‌کارها: `https://t.me/Borhan_SK_bot`
- سازنده: Borhan_SK

## محدودیت نشست مهمان

مشتری برای ثبت سفارش حساب معمولی نمی‌سازد؛ سایت برای او نشست مهمان Appwrite ایجاد می‌کند. برای دیدن دوباره گفت‌وگوی همان سفارش باید همان مرورگر و نشست حفظ شود. پاک‌شدن داده‌های مرورگر یا پایان نشست مهمان ممکن است بازیابی تاریخچه را ناممکن کند. بازیابی چنددستگاهی در این نسخه فعال نیست.
