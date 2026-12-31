/* Starry Night / Golden Day. One value, sky.day (0 night to 1 day), drives CSS, WebGL and particles. */
(() => {
  const root = document.documentElement, button = document.querySelector("#theme");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const sky = (window.sky = { day: 0 });
  let light = false, tween;
  try { light = localStorage.getItem("theme") === "light"; } catch {}
  const apply = () => {
    root.style.setProperty("--day", sky.day.toFixed(3));
    root.classList.toggle("light", sky.day > 0.5); // text flips halfway through
    dispatchEvent(new Event("skychange"));
  };
  const label = () => {
    button.title = light ? "Enter the Starry Night" : "Return to Golden Day";
    button.setAttribute("aria-label", button.title);
    button.setAttribute("aria-pressed", light);
  };
  button.addEventListener("click", () => {
    light = !light;
    try { localStorage.setItem("theme", light ? "light" : "dark"); } catch {}
    label();
    tween?.kill();
    if (calm.matches || !window.gsap) { sky.day = +light; apply(); return; }
    tween = gsap.to(sky, { day: +light, duration: 2.2, ease: "sine.inOut", onUpdate: apply });
  });
  sky.day = +light;
  label();
  apply();
})();
