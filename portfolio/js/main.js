const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } },
};
document.documentElement.classList.add("js");

/* Navigation and theme */
const menu = $("#menu");
function setMenu(open) {
  $("#links").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
$("#links").addEventListener("click", () => setMenu(false));
function setTheme(light) {
  document.documentElement.classList.toggle("light", light);
  $("#theme").setAttribute("aria-pressed", light);
  store.set("theme", light ? "light" : "dark");
}
setTheme(store.get("theme") === "light");
$("#theme").addEventListener("click", () => setTheme(!document.documentElement.classList.contains("light")));

/* Reveal on scroll and active link */
const revealer = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => e.target.classList.add("seen"));
});
$$(".reveal").forEach((section) => revealer.observe(section));
const spy = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach((e) => {
    $$("#links a").forEach((a) => a.classList.toggle("active", a.hash === `#${e.target.id}`));
  });
}, { rootMargin: "-45% 0px -54% 0px" });
$$("main section").forEach((section) => spy.observe(section));

/* Shared filter buttons */
function buildFilters(name, categories, render) {
  const box = $(`.filters[data-target="${name}"]`);
  ["All", ...categories].forEach((category) => {
    const button = document.createElement("button");
    button.textContent = category;
    button.setAttribute("aria-pressed", category === "All");
    button.addEventListener("click", () => {
      box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === button));
      render(category);
    });
    box.append(button);
  });
  render("All");
}

/* Skill palette: delete anything you do not actually know */
const skills = {
  Programming: ["Python", "Java", "JavaScript", "C#"],
  Data: ["SQL", "Data Processing", "Database Design"],
  Web: ["HTML5", "CSS3", "JavaScript"],
  Tools: ["Git", "GitHub", "Docker", "VS Code"],
};
const colors = { Programming: "#234f85", Data: "#2c7a87", Web: "#a8670f", Tools: "#6b7b45" };
buildFilters("skills", Object.keys(skills), (chosen) => {
  const seen = new Set();
  $("#palette").replaceChildren();
  Object.entries(skills).forEach(([category, names]) => {
    if (chosen !== "All" && chosen !== category) return;
    names.forEach((name) => {
      if (seen.has(name)) return;
      seen.add(name);
      const spot = document.createElement("button");
      spot.className = "spot";
      spot.textContent = name;
      spot.style.background = colors[category];
      spot.addEventListener("click", () => { $("#skill-info").textContent = `${name}: ${category} skill`; });
      $("#palette").append(spot);
    });
  });
});

/* Project gallery and modal */
const modal = $("#modal");
function openModal(title, html) {
  $("#modal-title").textContent = title;
  $("#modal-body").innerHTML = html;
  modal.showModal();
}
const artwork = (p) => p.image
  ? `<img src="${p.image}" alt="Screenshot of ${p.title}" loading="lazy">`
  : `<div class="art">${p.title}</div>`;
const link = (url, label) => url ? `<a class="btn" href="${url}" target="_blank" rel="noopener">${label}</a>` : `<p>${label}: not added yet</p>`;
buildFilters("projects", [...new Set(projects.map((p) => p.category))], (chosen) => {
  $("#works").replaceChildren(...projects.filter((p) => chosen === "All" || p.category === chosen).map((p) => {
    const card = document.createElement("button");
    card.className = "work";
    card.innerHTML = `${artwork(p)}<h3>${p.title}</h3><p>${p.description}</p><p><b>${p.technologies.join(", ")}</b></p>`;
    card.addEventListener("click", () => openModal(p.title,
      `${artwork(p)}<p>${p.description}</p><p><b>Technologies:</b> ${p.technologies.join(", ")}</p><p><b>My contribution:</b> ${p.contribution}</p>${link(p.github, "GitHub")}${link(p.demo, "Live demo")}`));
    card.addEventListener("pointermove", (e) => {
      if (reducedMotion || e.pointerType !== "mouse") return;
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    return card;
  }));
});

/* Easter egg: five clicks on the sunflower */
let clicks = 0;
$("#logo").addEventListener("click", () => {
  if (++clicks < 5) return;
  clicks = 0;
  openModal("The secret sunflower", '<p class="script">You looked closer. Good code, like a painting, rewards a second look.</p><p style="font-size:4rem">🌻🌌🌾</p>');
});

/* Contact form validation */
$("#form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  const status = $("#status");
  const fields = [...form.querySelectorAll("input, textarea")];
  const rules = {
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter an email such as name@example.com.",
    message: (v) => v.length >= 10 || "Write at least 10 characters.",
  };
  let firstError = "";
  fields.forEach((field) => {
    const value = field.value.trim();
    const result = !value ? `Fill in the ${field.name} field.` : (rules[field.name]?.(value) ?? true);
    field.setAttribute("aria-invalid", result !== true);
    if (result !== true && !firstError) { firstError = result; field.focus(); }
  });
  status.className = firstError ? "error" : "ok";
  status.textContent = firstError || "Your message passed the checks. It has not been sent: this site has no email service yet.";
});

$("#year").textContent = new Date().getFullYear();
