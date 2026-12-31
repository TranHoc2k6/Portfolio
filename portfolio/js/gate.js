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

  function initializeIntro() {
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
    timeline = gsap.timeline()
      .from("#veil", { opacity: 1, duration: 0 })
      .fromTo("#veil", { opacity: 1 }, { opacity: 0, duration: 2 })
      .from(".star", { opacity: 0, scale: 0, transformOrigin: "50% 50%", stagger: 0.15, duration: 0.5 }, 0.4)
      .from("#world", { scale: 0.94, svgOrigin: "640 320", duration: 4, ease: "sine.out" }, 0)
      .from("#artist", { opacity: 0, x: -40, scale: 0.9, transformOrigin: "50% 100%", duration: 0.8 }, 1.8)
      .from(".parchment", { opacity: 0, y: 30, duration: 0.8 }, 3)
      .fromTo("#ember", { opacity: 1, scale: 0 }, { scale: 1, duration: 1 }, 0.2)
      .to("#ember", { opacity: 0, scale: 8, duration: 1.4 }, 1.2)
      .from("#gate-title", { opacity: 0, y: -20, duration: 1 }, 2.4);
  }

  function startChallenge() {
    lines.splice(0).forEach(clearTimeout);
    action.hidden = true;
    panel.hidden = false;
    speak("Every masterpiece begins with a little curiosity. Before you enter this world, solve two little puzzles.");
    renderQuestion();
  }

  function updateProgress() {
    el("#count").textContent = `${quiz.score} / 2`;
    gate.querySelectorAll(".symbol").forEach((s, i) => s.classList.toggle("lit", i < quiz.score));
  }

  function renderQuestion() {
    const q = quiz.getNextQuestion();
    updateProgress();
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
    if (!right) speak("“The paint smudged. Here is a fresh stroke.”");
    else if (quiz.score < 2) speak("“Beautiful! The first star on my gate is awake.”");
    else {
      timer = setTimeout(unlockGate, 900);
      return;
    }
    timer = setTimeout(renderQuestion, right ? 1400 : 500);
  }

  function unlockGate() {
    panel.hidden = true;
    gate.classList.add("unlocking");
    speak("Two secrets revealed. You have earned the right to enter. Welcome beyond the Starry Night.");
    setAction("Unlock the gate", playGateOpeningAnimation);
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
    const swirl = { amount: 0 };
    // middle of the archway on screen: the camera flies towards this point
    const box = el(".gate-portal").getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height * (290 / 540);
    const inWorld = new DOMPoint(x, y).matrixTransform(el("#world").getScreenCTM().inverse());
    el("#wall-image").setAttribute("filter", "url(#swirl)");
    timeline?.progress(1);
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
    outside.forEach((node) => { node.inert = false; });
    try { localStorage.setItem("gateSeen", "1"); } catch { /* storage blocked */ }
    el("#home h1").setAttribute("tabindex", "-1");
    el("#home h1").focus({ preventScroll: true });
  }
  const skipIntro = () => enterPortfolio(true);

  el("#skip").addEventListener("click", skipIntro);
  el("#replay").addEventListener("click", initializeIntro);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("gated")) skipIntro(); });
  if (root.classList.contains("gated")) initializeIntro();
})();
