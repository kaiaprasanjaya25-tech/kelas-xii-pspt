const T = 75e4, END = new Date(2027, 4, 31), KEY = "pspt-wisuda", $ = (s) => document.querySelector(s);
let D = [];
try {
  D = JSON.parse(localStorage.getItem(KEY)) || [];
} catch (e) {
}
const rp = (n) => "Rp" + n.toLocaleString("id-ID"), sum = (s) => s.p.reduce((a, x) => a + x.n, 0), esc = (t) => String(t).replace(/[&<>"]/g, (c) => "&#" + c.charCodeAt(0) + ";");
const hari = /* @__PURE__ */ new Date(), today = [hari.getFullYear(), hari.getMonth() + 1, hari.getDate()].map((x) => String(x).padStart(2, "0")).join("-");
const bulan = Math.max(1, (END.getFullYear() - hari.getFullYear()) * 12 + END.getMonth() - hari.getMonth());
const roots = {};
function chart(id, el) {
  if (!window.Recharts || !window.ReactDOM) {
    $("#" + id).textContent = "Grafik gagal dimuat.";
    return;
  }
  (roots[id] = roots[id] || ReactDOM.createRoot($("#" + id))).render(el);
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(D));
  } catch (e) {
    alertMsg("Data gagal disimpan. Cadangkan sekarang.");
  }
  render();
}
function alertMsg(t) {
  $("#dl").textContent = t;
}
function render() {
  const total = D.reduce((a, s) => a + sum(s), 0), target = D.length * T, lunas = D.filter((s) => sum(s) >= T).length, pct = target ? Math.round(total / target * 100) : 0;
  $("#dl").textContent = hari > END ? "Batas 31 Mei 2027 sudah lewat." : `Rp750.000 per siswa, terkumpul paling lambat 31 Mei 2027. Sisa ${Math.ceil((END - hari) / 864e5)} hari.`;
  $("#stat").innerHTML = [["Total terkumpul", rp(total), `${pct}% dari ${rp(target)}`], ["Masih kurang", rp(target - total), D.length ? `Kelas perlu sekitar ${rp(Math.ceil((target - total) / bulan))} per bulan` : "Tambahkan nama dulu"], ["Siswa lunas", `${lunas} / ${D.length}`, "yang ikut wisuda"]].map(([a, b, c], i) => `<div class="card">${a}<b>${b}</b>${i ? "" : `<div class="bar"><i style="width:${pct}%"></i></div>`}${c}</div>`).join("");
  $("#pt").textContent = rp(total);
  const m = {};
  D.forEach((s) => s.p.forEach((x) => {
    const k = x.d.slice(0, 7);
    m[k] = (m[k] || 0) + x.n;
  }));
  let run = 0;
  const data = Object.keys(m).sort().map((k) => ({ b: (/* @__PURE__ */ new Date(k + "-02")).toLocaleDateString("id-ID", { month: "short", year: "2-digit" }), Masuk: m[k], Gabungan: run += m[k] }));
  if (window.Recharts) {
    const h = React.createElement, R = Recharts, box = (c) => h(R.ResponsiveContainer, { width: "100%", height: 240 }, c);
    chart("c1", data.length ? box(h(R.BarChart, { data }, h(R.XAxis, { dataKey: "b" }), h(R.Tooltip, { formatter: rp, contentStyle: { color: "#000" } }), h(R.Legend), h(R.Bar, { dataKey: "Masuk", fill: "#3157a8" }), h(R.Bar, { dataKey: "Gabungan", fill: "#1b8a5c" }))) : h("p", null, "Grafik muncul setelah ada pembayaran."));
    chart("c2", target ? box(h(R.PieChart, null, h(R.Pie, { data: [{ name: "Terkumpul", value: total }, { name: "Kurang", value: target - total }], dataKey: "value", innerRadius: 60, outerRadius: 95 }, h(R.Cell, { fill: "#1b8a5c" }), h(R.Cell, { fill: "#3157a8" })), h(R.Tooltip, { formatter: rp }), h(R.Legend))) : h("p", null, "Diagram muncul setelah ada nama."));
  } else chart("c1");
  table();
}
function table() {
  const q = $("#cari").value.toLowerCase();
  let rows = D.filter((s) => s.nama.toLowerCase().includes(q));
  if (window.TableCore) {
    const C = TableCore, t = C.createTable({ data: rows, columns: [{ id: "v", accessorFn: sum }], state: { sorting: [{ id: "v", desc: true }], columnPinning: { left: [], right: [] } }, onStateChange() {
    }, renderFallbackValue: null, getCoreRowModel: C.getCoreRowModel(), getSortedRowModel: C.getSortedRowModel() });
    rows = t.getRowModel().rows.map((r) => r.original);
  } else rows.sort((a, b) => sum(b) - sum(a));
  $("#tb").innerHTML = "<tr><th>Nama<th>Sudah bayar<th>Sisa<th>Per bulan<th></tr>" + (rows.map((s) => {
    const v = sum(s), k = T - v;
    return `<tr><td>${esc(s.nama)}<div class="bar"><i style="width:${v / T * 100}%"></i></div><td>${rp(v)}<td>${k ? rp(k) : "Lunas"}<td>${k ? rp(Math.ceil(k / bulan)) : "-"}<td><button data-s="${s.id}">Buka</button></tr>`;
  }).join("") || '<tr><td colspan="5">Belum ada nama.</tr>');
}
function sheet(id) {
  const d = $("#sheet"), s = D.find((x) => x.id === id);
  if (!D.length) {
    d.innerHTML = '<p>Tambahkan nama siswa dulu.</p><div class="row"><button data-x>Tutup</button></div>';
  } else if (!s) {
    d.innerHTML = "<h3>Pilih siswa</h3><ul>" + D.map((x) => `<li>${esc(x.nama)}<button data-s="${x.id}">Pilih</button></li>`).join("") + '</ul><div class="row"><button data-x>Tutup</button></div>';
  } else {
    const k = T - sum(s);
    d.innerHTML = `<h3>${esc(s.nama)}</h3><p>${k ? "Sisa " + rp(k) : "Sudah lunas"}</p>${k ? `<form id="pay" data-id="${s.id}"><div class="row"><input id="n" inputmode="numeric" placeholder="Nominal, contoh 150000" aria-label="Nominal" required><input id="tg" type="date" value="${today}" aria-label="Tanggal" required></div><p id="eja" aria-live="polite"></p><div class="row"><button class="pri">Simpan pembayaran</button></div></form>` : ""}<ul>${s.p.map((x, i) => `<li>${x.d}, ${rp(x.n)}<button data-h="${i}" data-id="${s.id}">Hapus</button></li>`).join("")}</ul><div class="row"><button data-x>Tutup</button><button data-del="${s.id}">Hapus nama</button></div>`;
  }
  if (!d.open) d.showModal();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const a = b.dataset;
  if (b.id === "fab") $("#nav").classList.toggle("open");
  if (a.go) {
    $("#nav").classList.remove("open");
    const el = $("#" + a.go);
    window.lenis ? lenis.scrollTo(el) : el.scrollIntoView({ behavior: "smooth" });
  }
  if (b.id === "bayar") sheet();
  if (a.s) sheet(a.s);
  if ("x" in a) $("#sheet").close();
  if (a.h !== void 0 || a.del) {
    if (!a.ok) {
      a.ok = 1;
      b.textContent = "Yakin hapus?";
      return;
    }
    if (a.del) {
      D = D.filter((s) => s.id !== a.del);
      $("#sheet").close();
      save();
    } else {
      D.find((s) => s.id === a.id).p.splice(+a.h, 1);
      save();
      sheet(a.id);
    }
  }
  if (b.id === "bk") {
    $("#sheet").innerHTML = '<h3>Cadangan data</h3><p>Salin teks ini dan simpan. Untuk memulihkan, tempel cadangan lalu tekan Pulihkan (data sekarang diganti).</p><textarea id="js" aria-label="Data cadangan"></textarea><div class="row"><button class="pri" id="load">Pulihkan</button><button data-x>Tutup</button></div><p id="msg"></p>';
    $("#js").value = JSON.stringify(D);
    $("#sheet").showModal();
  }
  if (b.id === "load") {
    try {
      const v = JSON.parse($("#js").value);
      if (!v.every((s) => typeof s.nama === "string" && /^\w+$/.test(s.id) && s.p.every((x) => Number.isInteger(x.n) && /^\d{4}-\d\d-\d\d$/.test(x.d)))) throw 0;
      D = v;
      save();
      $("#sheet").close();
    } catch (x) {
      $("#msg").textContent = "Teks cadangan tidak valid.";
    }
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "cari") table();
  if (e.target.id === "n") {
    const v = +e.target.value.replace(/\D/g, "");
    e.target.value = v ? v.toLocaleString("id-ID") : "";
    $("#eja").textContent = v ? rp(v) : "";
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  if (e.target.id === "add") {
    const n = $("#nama").value.trim();
    if (!n) return;
    if (D.some((s) => s.nama.toLowerCase() === n.toLowerCase())) {
      alertMsg("Nama itu sudah ada.");
      $("#nama").select();
      return;
    }
    D.push({ id: "s" + Date.now(), nama: n, p: [] });
    $("#nama").value = "";
    save();
  }
  if (e.target.id === "pay") {
    const s = D.find((x) => x.id === e.target.dataset.id), v = +$("#n").value.replace(/\D/g, "");
    if (!v || v > T - sum(s)) {
      $("#eja").textContent = "Isi nominal antara Rp1 dan " + rp(T - sum(s));
      return;
    }
    s.p.push({ n: v, d: $("#tg").value });
    save();
    sheet(s.id);
  }
});
render();
// Mode admin hanya di laptop sendiri (Live Server atau buka file langsung).
// Di GitHub Pages semua orang jadi pengunjung dan data dibaca dari data.json.
const ADMIN = ["localhost", "127.0.0.1", ""].includes(location.hostname);
if (!ADMIN) {
  document.body.classList.add("view");
  D = [];
  fetch("data.json", { cache: "no-store" })
    .then((r) => r.json())
    .then((v) => {
      D = v;
      render();
    })
    .catch(() => alertMsg("Data belum bisa dimuat. Coba muat ulang halaman."));
}
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
if (!calm) {
  if (window.Lenis) {
    window.lenis = new Lenis();
    const f = (t) => {
      lenis.raf(t);
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.lenis) lenis.on("scroll", ScrollTrigger.update);
    document.querySelectorAll(".words").forEach((h) => {
      h.innerHTML = h.textContent.split(" ").map((w) => `<span class="w">${w}</span>`).join(" ");
      gsap.from(h.children, { y: 40, opacity: 0, stagger: 0.15, scrollTrigger: { trigger: h, start: "top 90%" } });
    });
    gsap.to(".px", { y: 50, ease: "none", scrollTrigger: { trigger: "header", start: "top top", end: "bottom top", scrub: true } });
  }
  if (window.Motion) {
    document.querySelectorAll(".card").forEach((c) => Motion.inView(c, () => {
      Motion.animate(c, { opacity: [0, 1], y: [30, 0] }, { duration: 0.5 });
    }));
    ["mouseover", "mouseout"].forEach((ev) => document.addEventListener(ev, (e) => {
      const c = e.target.closest(".card");
      if (c && !c.contains(e.relatedTarget)) Motion.animate(c, { scale: ev === "mouseover" ? 1.02 : 1 }, { duration: 0.2 });
    }));
  }
}
$("h1").innerHTML = $("h1").textContent.split(" ").map((w, i) => `<span class="nw">${[...w].map((c, j) => `<span class="g" style="animation-delay:${2.1 + (i * 4 + j) * 0.042}s">${c}</span>`).join("")}</span>`).join(" ");
const LB = { siswa: "Siswa", spek: "Kas", grafik: "Bulanan", ringkas: "Total", tanya: "Tanya" };
document.querySelectorAll("section").forEach((s, i) => s.insertAdjacentHTML("afterbegin", `<div class="eb">0${i + 1} · ${LB[s.id]}</div>`));
const seen = /* @__PURE__ */ new Set(), io = new IntersectionObserver((es) => es.forEach((e) => seen[e.isIntersecting ? "add" : "delete"](e.target)));
const gl = $("#gl"), sp = $("#sp");
io.observe(gl);
io.observe(sp);
const G = gl.getContext("webgl");
let U;
if (G) {
  const P = G.createProgram();
  [[G.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}"], [G.FRAGMENT_SHADER, "precision mediump float;uniform float t;uniform vec2 r;void main(){vec2 u=gl_FragCoord.xy/r;vec3 c=vec3(.04);for(int i=0;i<3;i++){float f=float(i);float y=.55+.14*sin(u.x*4.+t*.5+f*2.)+.08*sin(u.x*9.-t*.7+f);vec3 k=i==0?vec3(.08,.2,.55):i==1?vec3(.05,.4,.26):vec3(.22,.24,.3);c+=k*smoothstep(.13,0.,abs(u.y-y));}gl_FragColor=vec4(c,1);}"]].forEach(([y, s]) => {
    const o = G.createShader(y);
    G.shaderSource(o, s);
    G.compileShader(o);
    G.attachShader(P, o);
  });
  G.linkProgram(P);
  G.useProgram(P);
  G.bindBuffer(G.ARRAY_BUFFER, G.createBuffer());
  G.bufferData(G.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), G.STATIC_DRAW);
  const a = G.getAttribLocation(P, "p");
  G.enableVertexAttribArray(a);
  G.vertexAttribPointer(a, 2, G.FLOAT, false, 0, 0);
  U = { t: G.getUniformLocation(P, "t"), r: G.getUniformLocation(P, "r") };
}
const fit = (c) => {
  if (c.width !== c.clientWidth || c.height !== c.clientHeight) {
    c.width = c.clientWidth;
    c.height = c.clientHeight;
  }
};
function frame(ms) {
  const t = calm ? 1 : ms / 1e3;
  if (seen.has(gl)) {
    fit(gl);
    if (G) {
      G.viewport(0, 0, gl.width, gl.height);
      G.uniform1f(U.t, t);
      G.uniform2f(U.r, gl.width, gl.height);
      G.drawArrays(G.TRIANGLES, 0, 3);
    } else {
      const x = gl.getContext("2d");
      x.clearRect(0, 0, gl.width, gl.height);
      x.lineWidth = 40;
      x.lineCap = "round";
      ["#14338c", "#0f6642", "#383d4d"].forEach((c, i) => {
        x.strokeStyle = c;
        x.beginPath();
        for (let p = 0; p <= gl.width; p += 12) x.lineTo(p, gl.height * (0.45 + 0.14 * Math.sin(p / gl.width * 4 + t * 0.5 + i * 2)));
        x.stroke();
      });
    }
  }
  if (seen.has(sp)) {
    fit(sp);
    const x = sp.getContext("2d"), W = sp.width, H = sp.height, all = D.length * T, f = all ? D.reduce((a, s) => a + sum(s), 0) / all : 0, on = Math.round(f * 72), w = W / 72;
    x.clearRect(0, 0, W, H);
    for (let i = 0; i < 72; i++) {
      const h = (H - 60) * (i < on ? 0.7 + 0.08 * Math.sin(t * 2 + i * 0.5) : 0.1 + 0.4 * Math.sin(Math.PI * i / 72) * Math.abs(Math.sin(t + i * 0.3)));
      x.fillStyle = i < on ? "#1b8a5c" : "#ffffff29";
      x.fillRect(i * w + 1, H - 20 - h, Math.max(1, w - 2), h);
    }
    if (on) {
      x.strokeStyle = "#fff";
      x.strokeRect(0.5, 20, on * w, H - 40);
    }
    x.fillStyle = "#fff";
    x.font = "12px monospace";
    x.fillText(Math.round(f * 100) + "% TERKUMPUL", 10, 15);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
