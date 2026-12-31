/* The Starry Gate: scenes and animation. Quiz rules live in quiz.js. */
(() => {
  const el = (s) => document.querySelector(s);
  const root = document.documentElement;
  const gate = el("#gate"), say = el("#say"), panel = el("#quiz"), action = el("#action");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const outside = ["header", "main", "footer"].map(el);
  let quiz, timeline, timer, sparkFrame;
  const lines = [];
  const animate = () => window.gsap && !calm.matches;

  // Small synthesised sounds; silent until the visitor switches them on.
  let ac, wind, sound = false;
  function hiss(dur, freq, vol, loop) {
    if (!sound) return;
    const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (loop ? 1 : Math.sin(Math.PI * i / d.length));
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; s.loop = !!loop; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(ac.destination); s.start();
    return s;
  }
  function chime() {
    if (!sound) return;
    [880, 1320].forEach((hz, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.12;
      o.frequency.value = hz; g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.2);
    });
  }
  function setSound(on) {
    sound = on;
    try { wind?.stop(); } catch {}
    wind = null;
    if (on) { ac = ac || new AudioContext(); ac.resume(); wind = hiss(3, 350, 0.05, true); hiss(1.2, 2500, 0.08); }
    el("#mute").textContent = on ? "Sound on" : "Sound off";
    el("#mute").setAttribute("aria-pressed", on);
  }
  const pose = (p) => { if (p) gate.dataset.pose = p; else delete gate.dataset.pose; };

  function speak(text) { say.textContent = text; }
  function setAction(label, run) {
    action.textContent = label;
    action.className = label.startsWith("Unlock") ? "btn unlock" : "btn begin";
    action.onclick = run;
    action.hidden = false;
    action.focus({ preventScroll: true });
  }
  function reset() {
    clearTimeout(timer);
    lines.splice(0).forEach(clearTimeout);
    pose();
    gate.classList.remove("focus", "ring", "rumble");
    gate.querySelectorAll(".fly").forEach((n) => n.remove());
    el("#cast path").removeAttribute("d");
    if (window.gsap) gsap.set(".gate-brush, .parchment, #strokes path, #cast path", { clearProps: "all" });
    document.querySelector("#wipe").classList.remove("run");
    cancelAnimationFrame(sparkFrame);
    timeline?.kill();
    timeline = null;
    if (window.gsap) gsap.set("#gate, #gate *", { clearProps: "transform,opacity,visibility" });
    el("#wall-image").removeAttribute("filter");
    el("#warp").setAttribute("scale", 0);
    el("#sparks").width = 0;
    gate.classList.remove("unlocking", "open");
    gate.querySelectorAll(".symbol").forEach((s) => s.classList.remove("lit"));
    window.paintingSwirl = 0;
    panel.hidden = action.hidden = true;
  }

  function initializeIntro(event) {
    let seen = false;
    try { seen = !event && !!localStorage.getItem("gateSeen"); } catch {}
    reset();
    quiz = createQuiz();
    scrollTo({ top: 0, behavior: "instant" });
    root.classList.add("gated");
    outside.forEach((node) => { node.inert = true; });
    speak("“Welcome, traveler.”");
    ["“Every masterpiece hides a secret.”", "“Can you solve two little puzzles to enter my world?”"]
      .forEach((line, i) => lines.push(setTimeout(speak, 2200 * (i + 1), line)));
    setAction("Begin the challenge", startChallenge);
    if (!animate()) return;
    timeline = gsap.timeline({ defaults: { ease: "power2.out" } })
      .fromTo("#veil", { opacity: 1 }, { opacity: 0, duration: 2.4, ease: "sine.inOut" }, 1.2)
      .fromTo("#ember", { opacity: 1, scale: 0 }, { scale: 1, duration: 0.8 }, 0.2)
      .to("#ember", { opacity: 0, scale: 8, duration: 1.2 }, 1)
      .to("#strokes path", { strokeDashoffset: 0, duration: 1.8, stagger: 0.25, ease: "sine.inOut" }, 0.8)
      .to("#strokes path", { opacity: 0, duration: 1 }, 3.4)
      .from(".star", { opacity: 0, scale: 0, transformOrigin: "50% 50%", stagger: { each: 0.18, from: "random" }, duration: 0.7 }, 2)
      .from("#world", { scale: 1.08, svgOrigin: "640 320", duration: 6, ease: "sine.out" }, 0)
      .fromTo(".gate-brush", { clipPath: "inset(100% -20% -20% -20%)" }, { clipPath: "inset(-20% -20% -20% -20%)", duration: 1.6, ease: "sine.inOut" }, 2.6)
      .from("#artist", { opacity: 0, x: -30, duration: 1.3 }, 3.6)
      .from("#stage", { scale: 1.12, transformOrigin: "50% 60%", duration: 1.8, ease: "sine.inOut" }, 3.6)
      .from("#gate-title", { opacity: 0, y: -16, duration: 1.1 }, 4.6)
      .from(".parchment", { opacity: 0, y: 30, clipPath: "inset(0 0 100% 0)", duration: 1, clearProps: "clipPath" }, 5.2);
    if (seen) timeline.timeScale(3.5);
  }

  function startChallenge() {
    lines.splice(0).forEach(clearTimeout);
    action.hidden = true;
    panel.hidden = false;
    timeline?.progress(1);
    gate.classList.add("focus");
    pose("ask");
    speak("Every masterpiece begins with a little curiosity. Before you enter this world, solve two little puzzles.");
    renderQuestion();
  }

  function updateProgress() {
    el("#count").textContent = "★".repeat(quiz.score) + "☆".repeat(2 - quiz.score);
    el("#count").setAttribute("aria-label", `${quiz.score} of 2`);
    el("#quiz").style.setProperty("--p", `${4 + quiz.score * 48}%`);
    gate.querySelectorAll(".symbol").forEach((s, i) => s.classList.toggle("lit", i < quiz.score));
  }

  function renderQuestion() {
    const q = quiz.getNextQuestion();
    updateProgress();
    pose("ask");
    gate.classList.remove("ring");
    el("#step").textContent = `Secret 0${quiz.score + 1} / 02`;
    el("#heading").textContent = quiz.score ? "One more secret remains" : "The artist’s challenge";
    el("#question").textContent = q.question;
    el("#options").replaceChildren(...q.options.map((text, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `${"ABCD"[i]}. ${text}`;
      button.onclick = () => handleAnswer(i, button);
      return button;
    }));
    el("#options button").focus({ preventScroll: true });
  }

  function handleAnswer(index, button) {
    el("#options").querySelectorAll("button").forEach((b) => { b.disabled = true; });
    const right = quiz.handleAnswer(index);
    button.className = right ? "right" : "wrong";
    updateProgress();
    pose(right ? "right" : "wrong");
    if (right) { chime(); gate.classList.add("ring"); }
    if (!right) speak("“The paint smudged. Here is a fresh stroke.”");
    else if (quiz.score < 2) speak("“Beautiful! The first star on my gate is awake.”");
    else {
      timer = setTimeout(unlockGate, 900);
      return;
    }
    timer = setTimeout(renderQuestion, right ? 1400 : 500);
  }

  function unlockGate() {
    gate.classList.remove("focus");
    gate.classList.add("unlocking", "rumble");
    pose("cast");
    speak("Two secrets revealed. You have earned the right to enter. Welcome beyond the Starry Night.");
    if (!animate()) return setAction("Unlock the gate", playGateOpeningAnimation);
    gsap.to(".parchment", { opacity: 0, scale: 0.94, filter: "blur(9px) saturate(2)", duration: 1 });
    // one golden stroke from the painter's brush to the gate
    const a = el(".tip").getBoundingClientRect(), g = el(".gate-portal").getBoundingClientRect();
    const x = g.left + g.width / 2, y = g.top + g.height / 2, path = el("#cast path");
    path.setAttribute("d", `M${a.right} ${a.top}Q${(a.right + x) / 2} ${y - g.height / 2} ${x} ${y}`);
    const len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.3, delay: 0.6, ease: "sine.inOut" });
    timer = setTimeout(playGateOpeningAnimation, 2000);
  }

  // Golden particles rising from the gateway
  function sparks() {
    const canvas = el("#sparks"), ctx = canvas.getContext("2d");
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    const dots = Array.from({ length: 90 }, () => ({ a: Math.random() * 6.283, d: Math.random() * 200, v: 1 + Math.random() * 3 }));
    (function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#ffdc78";
      dots.forEach((p) => {
        p.d = (p.d + p.v) % (Math.max(canvas.width, canvas.height) * 0.7);
        ctx.fillRect(canvas.width / 2 + Math.cos(p.a) * p.d, canvas.height * 0.4 + Math.sin(p.a) * p.d, p.v, p.v * 1.6);
      });
      sparkFrame = requestAnimationFrame(draw);
    })();
  }

  function playGateOpeningAnimation() {
    action.hidden = true;
    if (!animate()) return enterPortfolio(true);
    hiss(2.5, 220, 0.3);
    const swirl = { amount: 0 };
    // middle of the archway on screen: the camera flies towards this point
    const box = el(".gate-portal").getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height * (290 / 540);
    const inWorld = new DOMPoint(x, y).matrixTransform(el("#world").getScreenCTM().inverse());
    el("#wall-image").setAttribute("filter", "url(#swirl)");
    timeline?.progress(1);
    const stars = Array.from({ length: innerWidth > 700 ? 18 : 8 }, () => {
      const n = gate.appendChild(document.createElement("span"));
      n.className = "fly"; n.style.left = `${x}px`; n.style.top = `${y}px`; n.style.opacity = 0;
      return n;
    });
    gsap.to(stars, { keyframes: [{ opacity: 1, duration: 0.3 }, { opacity: 0, duration: 1.3, delay: 0.5 }], delay: 1.8, stagger: 0.06 });
    gsap.to(stars, { x: () => (Math.random() - 0.5) * innerWidth * 1.3, y: () => (Math.random() - 0.6) * innerHeight, scale: 3.5, duration: 2.1, delay: 1.8, stagger: 0.06, ease: "power2.in" });
    gsap.to("#cast path", { opacity: 0, duration: 0.8, delay: 1.2 });
    timeline = gsap.timeline({ onComplete: () => enterPortfolio() })
      .to("#door-frame", { x: 3, duration: 0.06, repeat: 13, yoyo: true })
      .to("#glow", { opacity: 1, duration: 0.8 }, 0.2)
      .to(".star", { scale: 1.5, transformOrigin: "50% 50%", duration: 1, stagger: 0.07 }, 0.3)
      .fromTo("#painting", { scale: 1 }, { scale: 1.3, duration: 2.6, ease: "power3.in" }, 3)
      .add(() => document.querySelector("#wipe").classList.add("run"), 4.4)
      .to("#artist", { x: -45, duration: 0.9 }, 0.5)
      .add(() => { gate.classList.add("open"); sparks(); }, 1)
      .to("#door-left", { scaleX: 0.06, skewY: -8, svgOrigin: "470 520", duration: 1.5, ease: "power2.inOut" }, 1)
      .to("#door-right", { scaleX: 0.06, skewY: 8, svgOrigin: "810 520", duration: 1.5, ease: "power2.inOut" }, 1)
      .to(swirl, { amount: 1, duration: 2, onUpdate: () => {
        el("#warp").setAttribute("scale", swirl.amount * 45);
        window.paintingSwirl = swirl.amount;
      } }, 1)
      .to(".parchment, #gate-title", { opacity: 0, duration: 0.5 }, 2)
      .add(() => el("#wall-image").removeAttribute("filter"), 3)
      // The camera flies through the archway; the live hero behind it fills the screen.
      .to("#world", { scale: 8.5, svgOrigin: `${inWorld.x} ${inWorld.y}`, duration: 2.6, ease: "power3.in" }, 3)
      .to("#stage", { scale: 16, transformOrigin: `${x}px ${y - el("#stage").offsetTop}px`, duration: 2.6, ease: "power3.in" }, 3)
      .to("#glow, #sparks", { opacity: 0, duration: 1 }, 4.4)
      .to(swirl, { amount: 0, duration: 1, onUpdate: () => { window.paintingSwirl = swirl.amount; } }, 4.6);
  }

  function enterPortfolio(skipped) {
    const wipe = document.querySelector("#wipe"), keep = !skipped && wipe.classList.contains("run");
    reset();
    if (keep) wipe.classList.add("run");
    if (window.gsap) gsap.set("#painting", { clearProps: "transform" });
    root.classList.remove("gated");
    setSound(false);
    outside.forEach((node) => { node.inert = false; });
    try { localStorage.setItem("gateSeen", "1"); } catch { /* storage blocked */ }
    el("#home h1").setAttribute("tabindex", "-1");
    el("#home h1").focus({ preventScroll: true });
  }
  const skipIntro = () => enterPortfolio(true);

  el("#mute").addEventListener("click", () => setSound(!sound));
  el("#skip").addEventListener("click", skipIntro);
  el("#replay").addEventListener("click", initializeIntro);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("gated")) skipIntro(); });
  if (root.classList.contains("gated")) initializeIntro();
})();
