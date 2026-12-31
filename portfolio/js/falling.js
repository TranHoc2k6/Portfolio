/* Falling art: sunflower petals, star dust and paint drops on one canvas, one loop. */
(() => {
  const CONFIG = {
    count: 46,            // particles on desktop
    mobileCount: 20,      // particles under 700px
    mix: { petal: 0.4, star: 0.45, drop: 0.15 },
    fallSpeed: 34,        // px per second
    windStrength: 18,
    rotationSpeed: 0.9,
    opacity: 0.85,
    glowIntensity: 0.55,
    interactionRadius: 110,
    interactionForce: 260,
    scrollBoost: 1.6,     // max extra speed while scrolling
    strokeSeconds: 1.3,   // brush stroke between sections
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  const canvas = Object.assign(document.createElement("canvas"), { id: "falling" });
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:15";
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  const rand = (a, b) => a + Math.random() * (b - a);

  /* Sprites are painted once, so each frame only copies images. */
  function sprite(paint) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    g.translate(32, 32);
    paint(g);
    return c;
  }
  const petal = (light, dark) => sprite((g) => {
    const fill = g.createLinearGradient(0, -28, 0, 28);
    fill.addColorStop(0, light);
    fill.addColorStop(1, dark);
    g.fillStyle = fill;
    g.beginPath();                       // uneven, curled tip
    g.moveTo(-2, 28);
    g.bezierCurveTo(-17, 12, -13, -12, 3, -29);
    g.bezierCurveTo(5, -18, 16, -8, 11, 8);
    g.bezierCurveTo(9, 18, 3, 23, -2, 28);
    g.fill();
    g.strokeStyle = "#9a650f88";
    g.lineWidth = 1.5;
    for (const bend of [-5, 3]) {
      g.beginPath(); g.moveTo(-1, 24); g.quadraticCurveTo(bend, 0, 2, -20); g.stroke();
    }
  });
  const star = sprite((g) => {
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, 30);
    glow.addColorStop(0, "#fff6c4");
    glow.addColorStop(0.12, "#ffd95a");
    glow.addColorStop(0.3, `rgba(244,201,93,${CONFIG.glowIntensity * 0.5})`);
    glow.addColorStop(1, "rgba(244,201,93,0)");
    g.fillStyle = glow;
    g.fillRect(-32, -32, 64, 64);
  });
  const drop = sprite((g) => {
    g.fillStyle = "#e5a72d";
    g.beginPath();
    g.moveTo(3, -27);
    g.bezierCurveTo(4, -10, 17, 3, 12, 16);
    g.bezierCurveTo(7, 29, -13, 27, -13, 12);
    g.bezierCurveTo(-13, 0, 0, -9, 3, -27);
    g.fill();
    g.strokeStyle = "#fff0a8aa";
    g.lineWidth = 3;
    g.beginPath(); g.arc(-1, 12, 8, 1.7, 3.3); g.stroke();
  });
  const petals = [petal("#ffe58a", "#e5a72d"), petal("#fff1b0", "#f4c95d"), petal("#f7c844", "#b97c14")];

  let w = 0, h = 0, items = [], splashes = [], frame = 0, last = 0, time = 0;
  let boost = 0, scrolled = 0, lastY = scrollY, stroke = 1, room = null;
  const mouse = { x: -999, y: -999 };

  function spawn(p, anywhere) {
    const roll = Math.random();
    p.type = roll < CONFIG.mix.petal ? "petal" : roll < CONFIG.mix.petal + CONFIG.mix.star ? "star" : "drop";
    p.z = rand(0.45, 1);                 // depth: size, speed and parallax
    p.x = rand(-40, w + 40);
    p.y = anywhere ? rand(0, h) : rand(-h * 0.35, -30);
    p.size = { petal: rand(20, 36), star: rand(12, 28), drop: rand(11, 19) }[p.type] * p.z;
    p.speed = CONFIG.fallSpeed * { petal: 1, star: 0.45, drop: 1.7 }[p.type] * rand(0.7, 1.35);
    p.angle = rand(-3, 3);
    p.spin = rand(-1, 1) * CONFIG.rotationSpeed;
    p.phase = rand(0, 6.3);
    p.sway = rand(0.4, 1.2);
    p.img = p.type === "petal" ? petals[Math.floor(rand(0, 3))] : p.type === "star" ? star : drop;
    p.vx = p.vy = 0;
    return p;
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = w < 700 ? CONFIG.mobileCount : CONFIG.count;
    if (items.length !== count) items = Array.from({ length: count }, () => spawn({}, true));
  }

  const curve = (u) => [u * (w + 120) - 60, h * 0.55 - Math.sin(u * Math.PI * 2) * h * 0.14 - u * h * 0.1];

  function paintStroke() {
    const alpha = Math.sin(stroke * Math.PI) * 0.22;
    const head = Math.min(1, stroke * 1.6);
    ctx.strokeStyle = "#f4c95d";
    ctx.lineCap = "round";
    for (let bristle = -3; bristle <= 3; bristle++) {
      ctx.globalAlpha = alpha * (1 - Math.abs(bristle) / 5);
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let u = 0; u <= head; u += 0.04) {
        const [x, y] = curve(u);
        ctx.lineTo(x, y + bristle * 5 + Math.sin(u * 30 + bristle) * 2);
      }
      ctx.stroke();
    }
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
    last = now; time += dt;
    boost += (Math.min(Math.abs(scrolled) / 90, CONFIG.scrollBoost) - boost) * Math.min(1, dt * 4);
    const gust = Math.sin(time * 0.23) + Math.sin(time * 0.61 + 2) * 0.5;
    if (stroke < 1) stroke = Math.min(1, stroke + dt / CONFIG.strokeSeconds);
    const pull = stroke < 1 ? Math.sin(stroke * Math.PI) : 0;
    ctx.clearRect(0, 0, w, h);
    if (pull) paintStroke();

    const day = window.sky ? window.sky.day : 0;
    items.forEach((p, i) => {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, dist = Math.hypot(dx, dy);
      if (dist < CONFIG.interactionRadius && dist > 1) {
        const push = (1 - dist / CONFIG.interactionRadius) * CONFIG.interactionForce * dt;
        p.vx += (dx / dist) * push;
        p.vy += (dy / dist) * push;
      }
      const damp = Math.exp(-2.2 * dt);
      p.vx *= damp; p.vy *= damp;
      p.x += (gust * CONFIG.windStrength * p.z + Math.sin(time * p.sway + p.phase) * 14 + p.vx) * dt;
      p.y += (p.speed * p.z * (1 + boost) + p.vy) * dt;
      p.angle += p.spin * (1 + boost) * dt;
      if (p.type === "petal") p.y -= Math.max(-60, Math.min(60, scrolled)) * p.z * 0.12; // carried by the camera
      if (pull) {
        const [tx, ty] = curve(i / items.length);
        const k = pull * Math.min(1, dt * 3);
        p.x += (tx - p.x) * k;
        p.y += (ty - p.y) * k;
      }
      if (p.type === "drop" && p.y > h - 6 && !pull) {
        if (splashes.length < 6) splashes.push({ x: p.x, age: 0, seed: rand(0, 6) });
        spawn(p);
      } else if (p.y > h + 40 || p.y < -h * 0.5) spawn(p);
      if (p.x < -60) p.x = w + 50;
      if (p.x > w + 60) p.x = -50;

      // by day stars are quiet gold dust; by night petals thin out
      let twinkle = 1;
      if (p.type === "star") twinkle = day * 0.45 + (1 - day) * (0.55 + 0.45 * Math.sin(time * 1.4 + p.phase));
      if (p.type === "petal" && i % 3 === 0) twinkle = 0.15 + 0.85 * day;
      ctx.save();
      ctx.globalAlpha = CONFIG.opacity * twinkle * (0.45 + p.z * 0.55);
      ctx.translate(p.x, p.y);
      if (p.type !== "star") ctx.rotate(p.type === "drop" ? Math.sin(p.angle) * 0.25 : p.angle);
      // petals flutter by narrowing as they turn
      const flat = p.type === "petal" ? 0.45 + 0.55 * Math.abs(Math.cos(time * p.sway + p.phase)) : 1;
      ctx.drawImage(p.img, (-p.size * flat) / 2, -p.size / 2, p.size * flat, p.size);
      ctx.restore();
    });

    splashes = splashes.filter((s) => (s.age += dt) < 0.9);
    ctx.strokeStyle = "#e5a72d";
    for (const s of splashes) {
      const grow = 1 - (1 - s.age / 0.9) ** 3;
      ctx.globalAlpha = CONFIG.opacity * (1 - s.age / 0.9);
      ctx.lineWidth = 4 * (1 - grow) + 1;
      for (let n = -2; n <= 2; n++) {
        const reach = grow * (16 + Math.abs(Math.sin(s.seed + n)) * 18);
        ctx.beginPath();
        ctx.moveTo(s.x, h - 3);
        ctx.quadraticCurveTo(s.x + n * reach * 0.4, h - reach, s.x + n * reach * 0.8, h - reach * 0.35);
        ctx.stroke();
      }
    }
    scrolled = 0;
    frame = requestAnimationFrame(tick);
  }

  /* One place decides whether the loop runs, so there is never a second loop. */
  function sync() {
    const run = !document.hidden && !calm.matches && !root.classList.contains("gated");
    canvas.dataset.running = run;
    if (run && !frame) { last = performance.now(); lastY = scrollY; frame = requestAnimationFrame(tick); }
    if (!run) { cancelAnimationFrame(frame); frame = 0; ctx.clearRect(0, 0, w, h); }
  }

  addEventListener("resize", resize);
  addEventListener("scroll", () => { scrolled += scrollY - lastY; lastY = scrollY; }, { passive: true });
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  const leave = () => { mouse.x = mouse.y = -999; };
  root.addEventListener("pointerleave", leave);
  addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") leave(); });
  addEventListener("pointercancel", leave);
  document.addEventListener("visibilitychange", sync);
  calm.addEventListener("change", sync);
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ["class"] });

  const watcher = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting || e.target === room) return;
    if (room) stroke = 0;
    room = e.target;
  }), { rootMargin: "-50% 0px -50% 0px" });
  document.querySelectorAll("main section").forEach((s) => watcher.observe(s));

  resize();
  sync();
})();
