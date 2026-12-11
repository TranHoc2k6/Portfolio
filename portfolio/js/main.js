/* main.js: shared helpers (App namespace), boot loader and particle background.
   Classic scripts are used instead of ES modules so the site also works from file://. */
const App = window.App = {
  $: (s, el = document) => el.querySelector(s),
  $$: (s, el = document) => [...el.querySelectorAll(s)],
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  fine: matchMedia('(hover: hover) and (pointer: fine)').matches,
  small: matchMedia('(max-width: 900px)').matches,
  sleep: ms => new Promise(r => setTimeout(r, ms)),
  store: {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } }
  }
};

/* ---- Boot loader: short, skippable, never blocks the page ---- */
(() => {
  const { $ } = App, boot = $('#boot'), bar = $('#bootBar'), txt = $('#bootText');
  const steps = ['Mounting file system…', 'Loading developer profile…', 'Starting interface…'];
  let finished = false, p = 0, timer;
  const finish = () => {
    if (finished) return; finished = true; clearInterval(timer);
    boot.classList.add('done'); document.body.classList.add('ready');
    document.dispatchEvent(new Event('boot:done'));
  };
  $('#bootSkip').addEventListener('click', finish);
  if (App.reduce) return finish();
  timer = setInterval(() => {
    p = Math.min(100, p + 4 + Math.random() * 6);
    bar.style.width = p + '%'; txt.textContent = steps[Math.min(2, p / 34 | 0)];
    if (p >= 100) setTimeout(finish, 150);
  }, 50);
  setTimeout(finish, 3000); // safety net
})();

/* ---- Particle network (Canvas 2D). Fewer nodes on small screens, off for reduced motion ---- */
(() => {
  const { $ } = App, cv = $('#bg'), ctx = cv.getContext('2d'), root = document.documentElement;
  if (App.reduce) return;
  let W, H, pts = [], mouse = { x: -999, y: -999 }, green, cyan;
  const colors = () => { const s = getComputedStyle(root); green = s.getPropertyValue('--green').trim(); cyan = s.getPropertyValue('--cyan').trim(); };
  const resize = () => {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    pts = Array.from({ length: App.small ? 28 : 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  };
  addEventListener('resize', resize); addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  new MutationObserver(colors).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  const line = (a, b, d, max, col, alpha) => {
    ctx.globalAlpha = (1 - d / max) * alpha; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };
  const frame = () => {
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = green;
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.globalAlpha = .6; ctx.fillRect(p.x, p.y, 2, 2);
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 120) line(pts[i], pts[j], d, 120, green, .25);
      }
      const dm = Math.hypot(pts[i].x - mouse.x, pts[i].y - mouse.y);
      if (dm < 170) line(pts[i], mouse, dm, 170, cyan, .6);
    }
    requestAnimationFrame(frame);
  };
  colors(); resize(); requestAnimationFrame(frame);
})();
