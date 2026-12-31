/* Living portrait: cursor tilt and click to the Gallery. The portrait image itself is static. */
(() => {
  const box = document.querySelector(".portrait.living"), frame = box.querySelector(".frame-btn");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const set = (x, y) => {
    const max = innerWidth > 1100 ? 4.5 : 2.5;
    frame.style.setProperty("--ry", `${x * max}deg`);
    frame.style.setProperty("--rx", `${-y * max}deg`);
  };
  const hero = document.querySelector("#home");
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || calm.matches || innerWidth <= 700) return;
    const r = box.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
    const near = Math.abs(x) < 0.8 && Math.abs(y) < 0.8;
    set(near ? Math.max(-1, Math.min(1, x * 2)) : 0, near ? Math.max(-1, Math.min(1, y * 2)) : 0);
  });
  hero.addEventListener("pointerleave", () => set(0, 0));
  let timer;
  frame.addEventListener("click", () => {
    const go = () => document.querySelector('#links a[href="#gallery"]').click(); // same path as the navbar
    clearTimeout(timer);
    if (calm.matches) return go();
    box.classList.remove("burst");
    void box.offsetWidth;
    box.classList.add("burst");
    timer = setTimeout(go, 550);
  });
})();
