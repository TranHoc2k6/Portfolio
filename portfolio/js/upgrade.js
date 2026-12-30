/* Pointer depth, paint dabs and scroll progress. */
(() => {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bar = document.querySelector("#progress");
  const progress = () => { bar.style.scale = `${scrollY / Math.max(1, root.scrollHeight - innerHeight)} 1`; };
  addEventListener("scroll", progress, { passive: true });
  progress();
  document.querySelector("#wipe").addEventListener("animationend", (e) => {
    if (e.target.matches("i:nth-child(6)")) e.currentTarget.classList.remove("run");
  });
  const nav = document.querySelector(".nav"), art = document.querySelector("#painting");
  addEventListener("scroll", () => {
    nav.classList.toggle("solid", scrollY > innerHeight * 0.6);
    // the camera leans into the painting while the hero scrolls away
    if (!calm && innerWidth > 900 && !root.classList.contains("gated")) art.style.scale = 1 + Math.min(scrollY / innerHeight, 1) * 0.15;
  }, { passive: true });
  const bands = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && e.target.classList.add("seen")));
  document.querySelectorAll("main section:not(.hero)").forEach((s) => bands.observe(s));
  if (calm) return;
  function dab(x, y, splash) {
    const d = document.createElement("span");
    d.className = splash ? "dab splash" : "dab";
    d.style.cssText = `left:${x}px;top:${y}px`;
    if (splash) {
      d.style.setProperty("--dx", `${Math.random() * 100 - 50}px`);
      d.style.setProperty("--dy", `${Math.random() * 100 - 50}px`);
    }
    d.onanimationend = () => d.remove();
    document.body.append(d);
  }
  let last = 0;
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    root.style.setProperty("--mx", e.clientX / innerWidth - 0.5);
    root.style.setProperty("--my", e.clientY / innerHeight - 0.5);
    if (e.timeStamp - last > 70 && e.target.closest("#gate, #home")) { last = e.timeStamp; dab(e.clientX, e.clientY); }
  });
  document.querySelector(".explore").addEventListener("click", (e) => {
    for (let i = 0; i < 12; i++) dab(e.clientX, e.clientY, true);
  });
})();
