/* Living museum: scroll camera, painterly transitions, diary, stars, journey. */
(() => {
  const CONTACT_EMAIL = ""; // put your real email here to open a mail draft
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const q = (s) => document.querySelector(s);
  const make = (tag, cls, html = "") => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });

  const scenes = {
    about: ["light", "frame"], goals: ["road"], skills: [], journey: ["village", "lamp2", "lamp2", "lamp2"],
    projects: [], gallery: [], contact: Array(7).fill("flower"),
  };
  for (const [id, parts] of Object.entries(scenes)) {
    const scene = make("div", "scene", parts.map((c) => `<i class="${c}"></i>`).join(""));
    scene.setAttribute("aria-hidden", "true");
    q(`#${id}`).prepend(scene);
  }
  document.querySelectorAll(".lamp2").forEach((el, i) => (el.style.left = `${[30, 73, 91][i]}%`));
  document.querySelectorAll(".flower").forEach((el, i) => {
    el.style.left = `${i * 15 - 3}%`;
    el.style.animationDelay = `${-i * 0.8}s`;
  });

  /* One transition per room; t runs from 0 (entering) to 1 (arrived). */
  const enter = {
    about: (r) => `inset(${r * 8}% ${r * 12}% round 24px)`,            // through a picture frame
    goals: (r) => `circle(${150 - r * 110}% at 50% 0)`,                // golden light
    skills: (r) => `ellipse(${140 - r * 80}% ${140 - r * 80}% at 50% 40%)`, // paint drop
    journey: (r) => `polygon(0 0,${100 - r * 30}% 0,100% 35%,${100 - r * 45}% 65%,100% 100%,0 100%)`, // brush stroke
    projects: (r) => `inset(0 ${r * 28}% 0 round ${r * 400}px ${r * 400}px 0 0)`, // doorway
    gallery: (r) => `circle(${130 - r * 100}% at 75% 20%)`,             // spotlight moves
    contact: (r) => `polygon(0 ${r * 25}%,25% ${r * 10}%,50% ${r * 30}%,75% ${r * 8}%,100% ${r * 22}%,100% 100%,0 100%)`,
  };
  let queued = false;
  function camera() {
    queued = false;
    for (const id in enter) {
      const el = q(`#${id}`), box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) continue;
      el.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height))));
      const t = Math.min(1, (innerHeight - box.top) / (innerHeight * 0.6));
      el.style.clipPath = t >= 1 ? "" : enter[id](1 - t);
    }
  }
  if (!calm) {
    const request = () => { if (!queued) { queued = true; requestAnimationFrame(camera); } };
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    camera();
  }

  /* Artist's diary: two pages */
  const book = q("#about .split"), first = [...book.children];
  const second = make("div", "", `<h3>Beyond the classroom</h3><p><b>Personality:</b> [YOUR PERSONALITY]</p><p><b>Hobbies:</b> [YOUR HOBBIES]</p><p><b>What motivates me:</b> [YOUR LEARNING MOTIVATION]</p>`);
  second.style.gridColumn = "1 / -1";
  second.hidden = true;
  book.append(second);
  const pager = make("div", "pager", `<button type="button" class="btn">Turn the page</button><span aria-live="polite">Page 1 of 2</span>`);
  book.after(pager);
  pager.firstChild.addEventListener("click", () => {
    const open = second.hidden;
    book.classList.remove("flip"); void book.offsetWidth; book.classList.add("flip");
    second.hidden = !open;
    first.forEach((el) => (el.hidden = open));
    pager.lastChild.textContent = `Page ${open ? 2 : 1} of 2`;
    pager.firstChild.textContent = open ? "Turn back" : "Turn the page";
  });

  /* Goal stars: learning directions, not achievements */
  const goals = {
    SQL: "Query and shape data with confidence.", Python: "Automate and process data.",
    Database: "Model and store data reliably.", "Data Pipeline": "Move data from source to use.",
    Cloud: "Run data systems on cloud platforms.", "Data Architecture": "Design how the whole system fits together.",
  };
  const stars = make("div", "stars"), note = make("p", "note", "Choose a star to read the goal.");
  note.setAttribute("aria-live", "polite");
  Object.entries(goals).forEach(([name, text]) => {
    const b = make("button", "", `★ ${name}`);
    b.type = "button";
    b.addEventListener("click", () => {
      stars.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      note.textContent = `Learning goal, ${name}: ${text}`;
    });
    stars.append(b);
  });
  q("#goals").append(stars, note);

  /* Skills: list the projects that use the chosen skill */
  q("#palette").addEventListener("click", (e) => {
    const spot = e.target.closest(".spot");
    if (!spot) return;
    const used = projects.filter((p) => p.technologies.includes(spot.textContent)).map((p) => p.title);
    if (used.length) q("#skill-info").textContent += `. Used in: ${used.join(", ")}`;
  });

  /* Journey: previous and next stops */
  const stops = [...document.querySelectorAll(".timeline li")];
  const steps = make("div", "pager steps", `<button type="button">Previous stop</button><span aria-live="polite"></span><button type="button">Next stop</button>`);
  q(".timeline").after(steps);
  let at = 0;
  const go = (i, scroll) => {
    at = (i + stops.length) % stops.length;
    stops.forEach((s, n) => s.classList.toggle("now", n === at));
    steps.children[1].textContent = `${at + 1} of ${stops.length}`;
    if (scroll) stops[at].scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  };
  steps.firstChild.addEventListener("click", () => go(at - 1, true));
  steps.lastChild.addEventListener("click", () => go(at + 1, true));
  stops.forEach((s, i) => s.addEventListener("click", () => go(i)));
  go(0);

  /* Spotlight follows the painting in focus */
  ["pointerover", "focusin"].forEach((type) => q("#works").addEventListener(type, (e) => {
    const work = e.target.closest(".work");
    if (work) q("#projects").style.setProperty("--sx", `${((work.offsetLeft + work.offsetWidth / 2) / q("#projects").offsetWidth) * 100}%`);
  }));

  /* Runs after main.js has validated the form */
  q("#form").addEventListener("submit", (e) => {
    if (!CONTACT_EMAIL || q("#status").className !== "ok") return;
    const data = new FormData(e.target);
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(data.get("subject"))}&body=${encodeURIComponent(`${data.get("message")}\n\n${data.get("name")} (${data.get("email")})`)}`;
    q("#status").textContent = "Opening your email app. Press send there to deliver the message.";
  });
})();
