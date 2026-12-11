/* interactions.js: theme, nav, scroll effects, cursor, tilt, magnetic buttons, form validation */
(() => {
  const { $, $$, reduce, fine, store } = App, root = document.documentElement;

  /* ---- Theme toggle (localStorage) ---- */
  const saved = store.get('theme');
  if (!saved && matchMedia('(prefers-color-scheme: light)').matches) root.dataset.theme = 'light';
  $('#themeToggle').addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; store.set('theme', root.dataset.theme);
  });

  /* ---- Mobile navigation ---- */
  const menu = $('#menu'), burger = $('#burger');
  const setMenu = open => {
    menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---- Scroll progress + sticky nav ---- */
  const bar = $('#progress'), nav = $('#nav');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`; nav.classList.toggle('scrolled', scrollY > 30);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---- Scroll reveal, active link, timeline progress ---- */
  const io = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); o.unobserve(e.target); } }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));
  const links = $$('a', menu), spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));
  const tl = $('.timeline'), updateTl = () => {
    const r = tl.getBoundingClientRect();
    tl.style.setProperty('--progress', Math.min(1, Math.max(0, (innerHeight * .7 - r.top) / r.height)).toFixed(3));
  };
  addEventListener('scroll', updateTl, { passive: true }); updateTl();

  /* ---- Desktop-only effects: cursor, hero light/parallax, card glow + tilt, magnetic buttons ---- */
  if (fine && !reduce) {
    const cursor = $('.cursor'), hero = $('.hero'), grid = $('.hero-grid');
    document.body.classList.add('has-cursor');
    let x = 0, y = 0, cx = 0, cy = 0;
    (function loop() { cx += (x - cx) * .2; cy += (y - cy) * .2; cursor.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', e.clientX - r.left + 'px'); hero.style.setProperty('--my', e.clientY - r.top + 'px');
      grid.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(2)); grid.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(2));
    });
    document.addEventListener('pointerover', e => cursor.classList.toggle('big', !!e.target.closest('a,button,input,textarea')));
    $$('.tilt').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--gx', px * 100 + '%'); el.style.setProperty('--gy', py * 100 + '%');
        el.style.transform = `perspective(900px) rotateY(${(px - .5) * 9}deg) rotateX(${(.5 - py) * 9}deg)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .12}px,${(e.clientY - r.top - r.height / 2) * .2}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---- Contact form: validation + honest mailto fallback (no backend, nothing is "sent") ---- */
  const form = $('#contactForm'), status = $('#formStatus'), inputs = $$('input, textarea', form);
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your name (at least 2 characters).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email, like name@example.com.',
    message: v => v.trim().length >= 10 || 'Write a message of at least 10 characters.'
  };
  const check = i => {
    const res = rules[i.name](i.value), f = i.closest('.field');
    f.classList.toggle('invalid', res !== true); $('.err', f).textContent = res === true ? '' : res; i.setAttribute('aria-invalid', res !== true);
    return res === true;
  };
  inputs.forEach(i => { i.addEventListener('blur', () => check(i)); i.addEventListener('input', () => i.closest('.invalid') && check(i)); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = inputs.map(check).every(Boolean);
    status.className = 'status ' + (ok ? 'ok' : 'bad');
    if (!ok) { status.textContent = 'Fix the highlighted fields and try again.'; inputs.find(i => i.getAttribute('aria-invalid') === 'true').focus(); return; }
    const [n, m, msg] = ['name', 'email', 'message'].map(k => form.elements[k].value.trim());
    location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent('Portfolio message from ' + n)}&body=${encodeURIComponent(msg + '\n\n' + n + ' (' + m + ')')}`;
    status.textContent = 'Your email app should open with the message ready. Nothing is sent until you press send there. (No backend is connected.)';
  });
  $('#year').textContent = new Date().getFullYear();
})();
