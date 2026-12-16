(() => {
  const root = document.documentElement;
  const langToggle = document.getElementById('languageToggle');
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');

  const applyLanguage = (lang) => {
    const isEnglish = lang === 'en';
    root.lang = lang;
    root.dir = isEnglish ? 'ltr' : 'rtl';
    document.querySelectorAll('[data-fa][data-en]').forEach((element) => {
      element.innerHTML = isEnglish ? element.dataset.en : element.dataset.fa;
    });
    document.title = isEnglish
      ? 'Borhan_SK | Website & Telegram Bot Development'
      : 'Borhan_SK | طراحی سایت، ربات تلگرام و دیباگ';
    document.querySelector('meta[name="description"]')?.setAttribute('content', isEnglish
      ? 'Website development, custom Telegram bots and project debugging by Borhan_SK. Contact me to discuss your project.'
      : 'طراحی وب‌سایت، ساخت ربات تلگرام و رفع خطا و دیباگ پروژه‌ها توسط Borhan_SK. برای ثبت سفارش پیام بدهید.');
    if (langToggle) {
      langToggle.textContent = isEnglish ? 'فا' : 'EN';
      langToggle.setAttribute('aria-label', isEnglish ? 'تغییر زبان به فارسی' : 'Switch language to English');
    }
    try { localStorage.setItem('borhansk-language', lang); } catch (_) { /* storage may be unavailable */ }
  };

  let savedLanguage = 'fa';
  try { savedLanguage = localStorage.getItem('borhansk-language') || 'fa'; } catch (_) { /* use Persian default */ }
  applyLanguage(savedLanguage === 'en' ? 'en' : 'fa');

  langToggle?.addEventListener('click', () => {
    applyLanguage(root.lang === 'fa' ? 'en' : 'fa');
  });

  menuToggle?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });
})();
