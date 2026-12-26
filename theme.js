// Menu PillNav + tema halaman disamakan dengan tampilan pertama
(() => {
  const css = document.createElement("style");
  css.textContent = `
    /* Bagian setelah tampilan pertama */
    :root:root { --bg: #111; --card: #b19eef0f; --line: #b19eef33; }
    body { background: linear-gradient(to top right, #1d1233, #111 50%, #0e1730) fixed #111; }
    section h2, section h3, dialog h3 { font-family: "Roboto Flex", system-ui, sans-serif;
      font-weight: 800; text-transform: uppercase; }
    .eb, th, summary, footer, label { font-family: Inter, system-ui, sans-serif !important; }
    .eb { color: #b19eef; }
    .card { background: var(--card); }
    .bar i { background: #b19eef; }
    #sp { filter: hue-rotate(100deg) brightness(1.3); }
    .recharts-bar-rectangle path, .recharts-pie-sector path { fill: #b19eef; }
    .recharts-bar + .recharts-bar path, .recharts-pie-sector + .recharts-pie-sector path { fill: #4c3f7a; }

    /* Tombol: warna dan font disamakan */
    button, input, textarea { font-family: Inter, system-ui, sans-serif; }
    .pri, #pill button, #fab { background: #b19eef; color: #111; border-color: #b19eef; }
    #pill, .rad, section button:not(.pri), dialog button:not(.pri) {
      background: #1a1430; color: #fff; border: 1px solid #b19eef66; }

    /* PillNav */
    header .menu, #nav { display: none; }
    .pn { position: fixed; z-index: 7; top: calc(12px + env(safe-area-inset-top, 0px)); left: 50%;
      transform: translateX(-50%); display: flex; gap: 8px; align-items: center; font: 500 13px Inter, system-ui, sans-serif; }
    .pn-logo, .pn-burger { width: 48px; height: 48px; border-radius: 50%; padding: 0; border: 1px solid #b19eef66;
      background: #1a1430; color: #fff; display: grid; place-items: center; font: 700 13px Inter, sans-serif; cursor: pointer; }
    .pn-list { display: flex; gap: 6px; height: 48px; padding: 6px; border-radius: 99px; background: #1a1430; border: 1px solid #b19eef66; }
    .pn-list a { position: relative; overflow: hidden; display: flex; align-items: center; padding: 0 18px;
      border-radius: 99px; background: #111; color: #fff; text-decoration: none; text-transform: uppercase; white-space: nowrap; }
    .pn-list a.on::after { content: ""; position: absolute; left: calc(50% - 2px); bottom: 2px; width: 4px; height: 4px; border-radius: 50%; background: #b19eef; }
    .pn-logo:hover, .pn-burger:active { scale: 1.05; }
    .pn-c { position: absolute; left: 50%; border-radius: 50%; background: #b19eef; }
    .pn-t { position: relative; display: block; overflow: hidden; line-height: 18px; }
    .pn-t span { display: block; }
    .pn-t span + span { position: absolute; inset: 0; color: #111; }
    .pn-burger { display: none; }
    @media (max-width: 760px) {
      .pn { left: 12px; right: 12px; transform: none; justify-content: space-between; }
      .pn-burger { display: grid; }
      .pn-list { display: none; position: absolute; top: 56px; left: 0; right: 0; height: auto; flex-direction: column; border-radius: 20px; }
      .pn.open .pn-list { display: flex; }
      .pn-list a { min-height: 44px; justify-content: center; }
    }`;
  document.head.appendChild(css);

  const items = [["Beranda", "atas"], ["Siswa", "siswa"], ["Grafik", "grafik"], ["Total", "ringkas"], ["Tanya", "tanya"]];
  const nav = document.createElement("nav");
  nav.className = "pn";
  nav.setAttribute("aria-label", "Utama");
  nav.innerHTML = `<button class="pn-logo" aria-label="Ke atas"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.900-.100z"/><path d="m12 15-3-3a22 22 0 0 1 2-4A12.900 12.900 0 0 1 22 2c0 2.700-.8 7.500-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.5-3 2-4c1.600-1.100 5 0 5 0M12 15v5s3-.5 4-2c1.100-1.600 0-5 0-5"/></svg></button>
    <div class="pn-list">${items.map(([t, id]) =>
      `<a href="#${id}" data-to="${id}"><i class="pn-c"></i><span class="pn-t"><span>${t}</span><span aria-hidden="true">${t}</span></span></a>`).join("")}</div>
    <button class="pn-burger" aria-label="Buka menu" aria-expanded="false">☰</button>`;
  document.body.appendChild(nav);

  const logo = nav.querySelector(".pn-logo");
  const burger = nav.querySelector(".pn-burger");
  const links = [...nav.querySelectorAll("a")];
  const g = window.gsap;
  const go = (id) => {
    const el = document.getElementById(id);
    window.lenis ? window.lenis.scrollTo(el) : el.scrollIntoView({ behavior: "smooth" });
    nav.classList.remove("open");
    burger.textContent = "☰";
    burger.setAttribute("aria-expanded", "false");
  };
  burger.onclick = () => {
    const open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
    burger.textContent = open ? "✕" : "☰";
    if (open && g) g.fromTo(nav.querySelector(".pn-list"), { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" });
  };
  logo.onclick = () => go("atas");
  logo.onmouseenter = () => g && g.fromTo(logo, { rotate: 0 }, { rotate: 360, duration: 0.8, ease: "elastic.out(1,0.5)" });

  links.forEach((a) => {
    a.onclick = (e) => { e.preventDefault(); go(a.dataset.to); };
    const circle = a.querySelector(".pn-c");
    const [text, hover] = a.querySelectorAll(".pn-t span");
    if (!g) { circle.remove(); hover.remove(); return; }
    g.set(circle, { xPercent: -50, scale: 0 });
    g.set(hover, { y: 24 });
    let tl;
    a.onmouseenter = () => {
      if (!tl) {
        // lingkaran naik yang cukup besar untuk menutup pill
        const w = a.offsetWidth, h = a.offsetHeight;
        const R = ((w * w) / 4 + h * h) / (2 * h), D = Math.ceil(2 * R) + 2;
        const d = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
        g.set(circle, { width: D, height: D, bottom: -d, transformOrigin: `50% ${D - d}px` });
        tl = g.timeline({ paused: true, defaults: { duration: 0.4, ease: "power3.out" } })
          .to(circle, { scale: 1.2 }, 0).to(text, { y: -24 }, 0).to(hover, { y: 0 }, 0);
      }
      tl.play();
    };
    a.onmouseleave = () => tl && tl.reverse();
  });

  // tandai menu sesuai bagian yang sedang dilihat
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.dataset.to === e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  items.forEach(([, id]) => seen.observe(document.getElementById(id)));

  if (g && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    g.from([logo, ...links], { opacity: 0, x: -20, stagger: 0.05, delay: 2.2, clearProps: "opacity,x" });
})();
