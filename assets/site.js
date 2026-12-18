/* 趁手剪贴板官网 · 共享脚本：语言切换、顶栏、滚动入场、光斑跟随、目录高亮 */
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}
(() => {
  const root = document.documentElement;
  const titles = { zh: root.dataset.titleZh, en: root.dataset.titleEn };

  function isZhHans(v) {
    return /^zh(?:-(?:hans|cn|sg)(?:-|$)|$)/.test(String(v || '').trim().toLowerCase().replace(/_/g, '-'));
  }
  function resolveInitialLang() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q) return isZhHans(q) ? 'zh' : 'en';
    } catch (e) {}
    try {
      const s = localStorage.getItem('hc-lang') || localStorage.getItem('hs-lang');
      if (s) return isZhHans(s) ? 'zh' : 'en';
    } catch (e) {}
    return isZhHans(navigator.language) ? 'zh' : 'en';
  }
  function setLang(l, save) {
    const lang = l === 'en' ? 'en' : 'zh';
    root.lang = lang === 'en' ? 'en' : 'zh-CN';
    if (titles[lang]) document.title = titles[lang];
    document.querySelectorAll('a[data-href-zh][data-href-en]').forEach(a => {
      a.href = lang === 'en' ? a.dataset.hrefEn : a.dataset.hrefZh;
    });
    if (save) {
      try {
        localStorage.setItem('hc-lang', lang);
        localStorage.setItem('hs-lang', lang);
      } catch (e) {}
      try {
        if (location.protocol !== 'file:' && typeof history.replaceState === 'function') {
          const u = new URL(location.href);
          if (u.searchParams.has('lang')) {
            u.searchParams.set('lang', lang);
            history.replaceState(null, '', u.pathname + u.search + u.hash);
          }
        }
      } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }
  window.hcLang = () => (root.lang === 'en' ? 'en' : 'zh');
  setLang(resolveInitialLang());

  document.querySelectorAll('.lang').forEach(b => b.addEventListener('click', () => setLang(window.hcLang() === 'en' ? 'zh' : 'en', true)));

  const mobileMenu = document.getElementById('mobile-nav');
  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      if (typeof mobileMenu.hidePopover === 'function' && mobileMenu.matches(':popover-open')) mobileMenu.hidePopover();
    }));
  }

  const nav = document.querySelector('.nav');
  if (nav) {
    const on = () => nav.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', on, { passive: true }); on();
  }

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    e.target.dispatchEvent(new Event('reveal'));
  }), { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  document.querySelectorAll('.card,.tile,.c-card').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px');
    el.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  const toc = [...document.querySelectorAll('.toc a[href^="#"]')];
  if (toc.length) {
    const map = new Map(toc.map(a => [a.getAttribute('href').slice(1), a]));
    const tio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { toc.forEach(a => a.classList.remove('on')); map.get(e.target.id)?.classList.add('on'); }
    }), { rootMargin: '-20% 0px -70% 0px' });
    map.forEach((a, id) => { const s = document.getElementById(id); if (s) tio.observe(s); });
  }
})();
