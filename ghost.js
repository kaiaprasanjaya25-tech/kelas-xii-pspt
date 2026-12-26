// Efek GhostCursor (versi JavaScript biasa) untuk tampilan pertama
(() => {
  const WARNA = [177, 158, 239]; // #B19EEF, ganti angka RGB ini untuk warna lain
  const N = 20; // panjang jejak asap

  const style = document.createElement("style");
  style.textContent = `
    header { justify-content: center; align-items: center; text-align: center;
      background: linear-gradient(to top right, #1d1233, #111 50%, #0e1730); }
    header #gl, header .veil, header > svg { display: none; }
    header h1, header p { margin-inline: auto; }
    #ghost { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; mix-blend-mode: screen; }
  `;
  document.head.appendChild(style);

  const header = document.querySelector("header");
  const canvas = document.createElement("canvas");
  canvas.id = "ghost";
  canvas.setAttribute("aria-hidden", "true");
  header.prepend(canvas);
  const hint = document.createElement("p");
  hint.textContent = "Gerakkan kursor atau sentuh layar";
  hint.style.cssText = "position:relative;color:#9ca3af;font-size:14px";
  document.getElementById("dl").after(hint);

  const gl = canvas.getContext("webgl", { premultipliedAlpha: false });
  if (!gl) return;

  const vs = "attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }";
  const fs = `
    precision mediump float;
    uniform float t, fade; uniform vec2 res; uniform vec2 trail[${N}]; uniform vec3 base;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float v=0., a=.5;
      for(int i=0;i<4;i++){ v+=a*noise(p); p=mat2(.88,.48,-.48,.88)*p*2.; a*=.5; } return v; }
    void main(){
      vec2 asp = vec2(res.x/res.y, 1.);
      vec2 uv = (gl_FragCoord.xy/res*2.-1.)*asp;
      vec2 q = vec2(fbm(uv+t*.1), fbm(uv+vec2(5.2,1.3)+t*.1));
      float smoke = pow(fbm(uv+q*1.5+t*.15), 2.5);
      float a = 0.;
      for(int i=0;i<${N};i++){
        float k = 1.-float(i)/${N}.;
        a += smoke*k*k*(1.-smoothstep(0., .8, length(uv-(trail[i]*2.-1.)*asp)));
      }
      float grain = (hash(gl_FragCoord.xy+t)-.5)*.05;
      gl_FragColor = vec4(base*(1.2+grain), clamp(a*fade, 0., 1.));
    }`;

  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  });
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const uT = u("t"), uFade = u("fade"), uRes = u("res"), uTrail = u("trail");
  gl.uniform3f(u("base"), ...WARNA.map((v) => v / 255));

  const trail = new Float32Array(N * 2).fill(0.5);
  const mouse = [0.5, 0.5], target = [0.5, 0.5];
  let lastMove = -1e9, visible = true;
  const move = (e) => {
    const r = header.getBoundingClientRect();
    target[0] = (e.clientX - r.left) / r.width;
    target[1] = 1 - (e.clientY - r.top) / r.height;
    lastMove = performance.now();
  };
  header.addEventListener("pointermove", move, { passive: true });
  header.addEventListener("pointerdown", move, { passive: true });
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(header);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function draw(now) {
    if (!calm) requestAnimationFrame(draw);
    if (!visible) return;
    const s = now / 1000;
    // Kalau tidak disentuh, asap bergerak pelan sendiri (berguna di HP)
    if (now - lastMove > 2500) {
      target[0] = 0.5 + 0.3 * Math.sin(s * 0.7);
      target[1] = 0.5 + 0.2 * Math.sin(s * 1.3);
    }
    mouse[0] += (target[0] - mouse[0]) * 0.25;
    mouse[1] += (target[1] - mouse[1]) * 0.25;
    trail.copyWithin(2, 0);
    trail.set(mouse, 0);
    const w = Math.max(1, canvas.clientWidth >> 1), h = Math.max(1, canvas.clientHeight >> 1);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform1f(uT, s);
    gl.uniform1f(uFade, 0.7);
    gl.uniform2f(uRes, w, h);
    gl.uniform2fv(uTrail, trail);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(draw);
})();
