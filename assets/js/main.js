(() => {
  'use strict';
  const root = document.documentElement;
  const languageButton = document.getElementById('languageToggle');
  const menuButton = document.getElementById('menuToggle');
  const nav = document.getElementById('siteNav');

  const descriptions = {
    fa: 'طراحی و توسعه وب‌سایت، ساخت ربات تلگرام، دیباگ و انجام کارهای برنامه‌نویسی توسط Borhan_SK. برای ثبت سفارش پیام بدهید.',
    en: 'Website development, custom Telegram bots, debugging and focused coding tasks by Borhan_SK. Get in touch to discuss your project.'
  };
  const titles = {
    fa: 'Borhan_SK | طراحی سایت، ربات تلگرام و برنامه‌نویسی',
    en: 'Borhan_SK | Website & Telegram Bot Development'
  };

  function applyLanguage(language) {
    const lang = language === 'en' ? 'en' : 'fa';
    root.lang = lang;
    root.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.querySelectorAll('[data-fa][data-en]').forEach((element) => {
      element.innerHTML = lang === 'en' ? element.dataset.en : element.dataset.fa;
    });
    document.title = titles[lang];
    document.querySelector('meta[name="description"]')?.setAttribute('content', descriptions[lang]);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', descriptions[lang]);
    if (languageButton) {
      languageButton.textContent = lang === 'en' ? 'فا' : 'EN';
      languageButton.setAttribute('aria-label', lang === 'en' ? 'Switch language to Persian' : 'Switch language to English');
    }
    try { localStorage.setItem('borhansk-language', lang); } catch (_) { /* local storage is optional */ }
  }

  let preferredLanguage = 'fa';
  try { preferredLanguage = localStorage.getItem('borhansk-language') || 'fa'; } catch (_) { /* use Persian */ }
  applyLanguage(preferredLanguage);

  languageButton?.addEventListener('click', () => {
    applyLanguage(root.lang === 'fa' ? 'en' : 'fa');
  });

  menuButton?.addEventListener('click', () => {
    const isOpen = nav?.classList.toggle('is-open') ?? false;
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      menuButton?.setAttribute('aria-expanded', 'false');
      menuButton?.setAttribute('aria-label', 'Open menu');
    });
  });
})();
