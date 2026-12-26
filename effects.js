// Spotlight card, scroll reveal, dan animasi diagram (tampilan pertama tidak disentuh)
(() => {
  const css = document.createElement("style");
  css.textContent = `
    section .card { background-image: radial-gradient(320px circle at var(--mx, -400px) var(--my, -400px),
      #b19eef40, transparent 65%); transition: border-color .3s; }
    section .card:hover { border-color: #b19eef; }
  `;
  document.head.appendChild(css);

  // Spotlight: cahaya mengikuti kursor di dalam kartu
  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest("section .card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  }, { passive: true });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Scroll reveal dengan GSAP ScrollTrigger
  if (window.gsap && window.ScrollTrigger) {
    document.querySelectorAll("section .eb, section .row, section .scroll, footer").forEach((el) => {
      gsap.from(el, { opacity: 0, y: 40, duration: 0.8, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 95%", once: true } });
    });
    window.addEventListener("load", () => ScrollTrigger.refresh());
  }

  // Animasi diagram dengan Motion
  if (window.Motion) {
    ["#c1", "#c2", "#sp"].forEach((id) => {
      const el = document.querySelector(id);
      if (!el) return;
      Motion.inView(el, () => {
        Motion.animate(el, { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }, { duration: 1, ease: "easeOut" });
      }, { amount: 0.3 });
    });
  }
})();
