# دیکته — اپلیکیشن تمرین دیکته فارسی

<!-- Badges -->
[![PWA](https://img.shields.io/badge/PWA-Ready-brightgreen?style=flat-square)](https://web.dev/progressive-web-apps/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)
[![Build Status](https://img.shields.io/badge/Build-Stable-brightgreen?style=flat-square)]()

## Persian Dictation Practice App

A professional Persian (Farsi) dictation web application designed to help learners improve their spelling and writing skills through interactive practice sessions.

---

## 📖 Description | توضیحات

**دیکته** یک اپلیکیشن وب حرفه‌ای برای تمرین دیکته فارسی است. این برنامه با ارائه تمرینات تعاملی، بازخورد فوری و پیگیری پیشرفت، به شما کمک می‌کند تا مهارت‌های نوشتاری خود را بهبود بخشید.

**Dikte** is a professional web application for practicing Persian dictation. Through interactive exercises, instant feedback, and progress tracking, it helps learners improve their Persian spelling and writing skills.

## ✨ Features | ویژگی‌ها

| | |
|---|---|
| 🎧 | **دیکته واقعی** — جمله خوانده می‌شود و متن پنهان می‌ماند تا خودت بنویسی |
| 🖍️ | **تصحیح با خودکار قرمز** — مثل معلم: کلمه غلط خط می‌خورد، درستش بالای آن نوشته می‌شود |
| 🔤 | **حروف هم‌صدا** — توضیح اشتباه‌های ز/ذ/ض/ظ، س/ص/ث، ت/ط، ه/ح، ق/غ، ا/ع و «و»ی نانوشته |
| ➖ | **نیم‌فاصله** — «می‌روم» با «می روم» فرق دارد؛ نیم نمره کم می‌شود، نه یک نمره |
| 💯 | **نمره از ۲۰** — مثل مدرسه، با مهر قرمز |
| 🗺️ | **نقشه حروف من** — کدام حروف هم‌صدا را بیشتر جابه‌جا می‌نویسی |
| 📦 | **جعبه مرور (لایتنر)** — کلمه‌های غلط برمی‌گردند تا یاد بگیری |
| 🔥 | **زنجیره روزانه** — هدف هر روز یک دیکته، با بهترین رکورد |
| 📈 | **کارنامه و پیشرفت** — نمودار نمره‌ها، تقویم روزهای تمرین و میانگین |
| 📝 | **متن خودم** — هر متنی را بچسبان؛ جمله‌ها جدا و حروف سخت نشان داده می‌شوند |
| 🌙 | **حالت تاریک** و طراحی راست‌به‌چپ کامل |
| ⚡ | **PWA + آفلاین** — فونت‌ها و همه فایل‌ها روی دستگاه، قابل نصب |

## 🛠️ Tech Stack | فناوری‌ها

| فناوری | توضیح |
|---|---|
| **HTML + CSS + JavaScript (ES modules)** | بدون فریم‌ورک و بدون مرحله build |
| **Vazirmatn، Mirza، Lalezar** | فونت‌های فارسی، روی خود سایت (بدون CDN) |
| **PWA / Service Worker** | کارکرد آفلاین و نصب به عنوان اپلیکیشن |
| **localStorage** | همه داده‌ها فقط روی دستگاه کاربر |
| **Web Speech API** | خواندن جمله‌ها با صدای فارسی دستگاه |

طراحی (رنگ‌ها، فونت‌ها، حرکت‌ها و «هرگز نکن»ها) در [`Dikte_App/DESIGN.md`](Dikte_App/DESIGN.md) است.

## 🚀 Installation & Usage | نصب و استفاده

### استفاده آنلاین
پوشه `Dikte_App` را روی هر هاست ساده (مثل Netlify) بگذارید. نیازی به build نیست.

### نصب محلی

```bash
# کلون کردن پروژه
git clone https://github.com/Farzin-CS/Dikte.git
cd Dikte/Dikte_App

# اجرا با یک سرور محلی (باز کردن مستقیم فایل کار نمی‌کند، چون از ES module استفاده می‌شود)
npx serve .

# اجرای تست‌های بخش تصحیح
npm test
```

### نصب به عنوان PWA

1. سایت را در مرورگر باز کنید
2. در Chrome/Edge: روی آیکون نصب در نوار آدرس کلیک کنید
3. در Safari iOS: روی **اشتراک‌گذاری → افزودن به صفحه اصلی** بزنید

## 🤝 Contributing | مشارکت

برای مشارکت در این پروژه، لطفاً [CONTRIBUTING.md](CONTRIBUTING.md) را مطالعه کنید.

### نام‌گذاری branch‌ها
- `main` — شاخه اصلی
- `feature/*` — ویژگی‌های جدید
- `fix/*` — رفع اشکالات
- `docs/*` — مستندات

### سبک commit‌ها
```
docs: افزودن مستندات
feat: ویژگی جدید
ui: تغییرات رابط کاربری
fix: رفع اشکال
refactor: بازسازی کد
```

## 📄 License | مجوز

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.

---

