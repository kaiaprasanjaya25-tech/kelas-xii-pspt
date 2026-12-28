// Efek TextPressure untuk judul di tampilan pertama
(() => {
  const JARAK = innerWidth <= 760 ? 130 : 260; // radius pengaruh (px), lebih kecil di HP

  const font = document.createElement("link");
  font.rel = "stylesheet";
  font.href = "https://fonts.googleapis.com/css2?family=Roboto+Flex:slnt,wdth,wght@-10..0,25..151,100..1000&display=swap";
  document.head.appendChild(font);

  const style = document.createElement("style");
  style.textContent = `
    header h1 { font-family: "Roboto Flex", system-ui, sans-serif; font-size: clamp(3.2rem, 12vw, 10rem);
      line-height: .95; letter-spacing: 0; max-width: 100%; text-transform: uppercase; }
    header h1 .g { font-variation-settings: "wght" 100, "wdth" 50, "slnt" 0; }
  `;
  document.head.appendChild(style);

  const header = document.querySelector("header");
  const letters = [...header.querySelectorAll("h1 .g")];
  const mouse = { x: 0, y: 0 };
  let lastMove = -1e9;
  const move = (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    lastMove = performance.now();
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", move, { passive: true });

  function frame(now) {
    requestAnimationFrame(frame);
    const box = header.querySelector("h1").getBoundingClientRect();
    if (box.bottom < 0) return;
    let { x, y } = mouse;
    // Tanpa sentuhan, "tekanan" berjalan sendiri (berguna di HP)
    if (now - lastMove > 2500) {
      x = box.left + box.width * (0.5 + 0.5 * Math.sin(now / 900));
      // di HP gelombangnya bergantian antara baris atas dan bawah
      y = box.top + box.height * (innerWidth <= 760 ? 0.5 + 0.25 * Math.sin(now / 1800) : 0.5);
    }
    // Baca semua posisi dulu, baru ubah tampilannya
    const power = letters.map((el) => {
      const r = el.getBoundingClientRect();
      return Math.max(0, 1 - Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / JARAK);
    });
    letters.forEach((el, i) => {
      const p = power[i];
      el.style.fontVariationSettings = `"wght" ${100 + 800 * p}, "wdth" ${50 + 50 * p}, "slnt" ${-10 * p}`;
    });
  }
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(frame);
})();
