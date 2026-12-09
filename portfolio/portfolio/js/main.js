/* ===== Portfolio main script (vanilla JS, no dependencies) ===== */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;

  /* ---- Theme toggle (persisted in localStorage) ---- */
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } }
  };
  const saved = store.get('theme');
  if (saved) root.dataset.theme = saved;
  else if (matchMedia('(prefers-color-scheme: light)').matches) root.dataset.theme = 'light';
  $('#themeToggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    store.set('theme', next);
  });

  /* ---- Navigation: scrolled state, mobile menu, active link ---- */
  const nav = $('#nav'), menu = $('#menu'), burger = $('#burger'), toTop = $('#toTop');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 30);
    toTop.classList.toggle('show', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  const links = $$('a', menu);
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---- Hero: split name into letters for staggered reveal ---- */
  $$('[data-split]').forEach(el => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = [...text].map((c, i) =>
      `<span class="ch" style="--i:${i}" aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  });

  /* ---- Scroll reveal (Intersection Observer) ---- */
  const revealObs = new IntersectionObserver((entries, obs) => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.reveal').forEach(el => revealObs.observe(el));

  /* ---- Timeline line grows with scroll ---- */
  const timelines = $$('.timeline');
  const updateTimelines = () => timelines.forEach(t => {
    const r = t.getBoundingClientRect();
    const p = (innerHeight * .7 - r.top) / r.height;
    t.style.setProperty('--progress', Math.min(1, Math.max(0, p)).toFixed(3));
  });
  addEventListener('scroll', updateTimelines, { passive: true }); updateTimelines();

  /* ---- Custom cursor (desktop only) ---- */
  const cursor = $('.cursor');
  if (finePointer && !reduceMotion) {
    document.body.classList.add('has-cursor');
    let x = 0, y = 0, cx = 0, cy = 0;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
    (function loop() {
      cx += (x - cx) * .18; cy += (y - cy) * .18;
      cursor.style.transform = `translate(${cx}px,${cy}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener('pointerover', e =>
      cursor.classList.toggle('big', !!e.target.closest('a,button,input,textarea,.project')));
  }

  /* ---- Project filtering ---- */
  const filters = $$('.filter'), projects = $$('.project');
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
    projects.forEach(p => p.classList.toggle('hide', btn.dataset.filter !== 'all' && p.dataset.cat !== btn.dataset.filter));
  }));

  /* ---- 3D tilt on project cards (desktop only) ---- */
  if (finePointer && !reduceMotion) {
    projects.forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateZ(6px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---- Project detail modal (native <dialog>) ---- */
  const modal = $('#modal');
  const openModal = card => {
    $('#mImg').src = $('img', card).src;
    $('#mImg').alt = $('img', card).alt;
    $('#mTitle').textContent = card.dataset.title;
    $('#mText').textContent = card.dataset.long;
    $('#mTech').textContent = 'Built with: ' + card.dataset.tech;
    $('#mLive').href = card.dataset.live;
    $('#mRepo').href = card.dataset.repo;
    modal.showModal();
  };
  $$('.open-modal').forEach(b => b.addEventListener('click', () => openModal(b.closest('.project'))));
  $('#mClose').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); }); // backdrop click

  /* ---- Contact form validation ---- */
  const form = $('#contactForm'), status = $('#formStatus');
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your name (at least 2 characters).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter a valid email, like name@example.com.',
    message: v => v.trim().length >= 10 || 'Write a message of at least 10 characters.'
  };
  const check = input => {
    const res = rules[input.name](input.value);
    const field = input.closest('.field');
    field.classList.toggle('invalid', res !== true);
    $('.err', field).textContent = res === true ? '' : res;
    input.setAttribute('aria-invalid', res !== true);
    return res === true;
  };
  const inputs = $$('input, textarea', form);
  inputs.forEach(i => { i.addEventListener('blur', () => check(i)); i.addEventListener('input', () => i.closest('.invalid') && check(i)); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = inputs.map(check).every(Boolean);
    status.className = 'status ' + (ok ? 'ok' : 'bad');
    if (!ok) { status.textContent = 'Fix the highlighted fields and send again.'; inputs.find(i => i.getAttribute('aria-invalid') === 'true').focus(); return; }
    // TODO: connect to a backend or a form service (e.g. Formspree). Currently simulated.
    status.textContent = 'Message sent. Thanks, I will reply soon.';
    form.reset();
  });

  $('#year').textContent = new Date().getFullYear();
})();
