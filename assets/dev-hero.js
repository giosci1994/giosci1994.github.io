/* Pagina Dev: messaggi che corrono sulla griglia dell'intestazione fino all'avatar.
   Solo decorazione: con il movimento ridotto la griglia resta ferma. */
(function () {
  const hero = document.querySelector('.page-hero');
  const cv = document.getElementById('hero-net');
  const av = hero && hero.querySelector('.portrait');
  if (!cv || !av || !window.ResizeObserver || !window.IntersectionObserver) return;
  const g = cv.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const light = window.matchMedia('(prefers-color-scheme: light)');
  const G = 40, TAIL = 110, N = 14;
  let w, h, k, cx, cy, rad, main, alt, packs = [], rings = [], live = false, prev = 0, next = 0;

  function fit() {
    k = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * k; cv.height = h * k;
    const a = av.getBoundingClientRect(), b = cv.getBoundingClientRect();
    cx = a.left - b.left + a.width / 2; cy = a.top - b.top + a.height / 2; rad = a.width / 2;
    main = getComputedStyle(document.body).getPropertyValue('--green-rgb').trim().replace(/\s+/g, ',');
    alt = light.matches ? '165,107,33' : '217,169,94';
  }
  const snap = v => Math.round(v / G) * G;
  function spawn() {
    const left = Math.random() < 0.5;
    const y0 = G * (1 + Math.floor(Math.random() * (h / G - 1))), y1 = snap(cy + (Math.random() - 0.5) * 80);
    const f = 0.2 + Math.random() * 0.5, turn = snap(left ? cx * f : w - (w - cx) * f);
    const pts = [[left ? -10 : w + 10, y0], [turn, y0], [turn, y1], [cx + (left ? -rad : rad), y1]];
    let len = 0;
    const cum = pts.map((p, i) => (len += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
    packs.push({ pts, cum, len, d: 0, v: 190 + Math.random() * 130, c: Math.random() < 0.22 ? alt : main });
  }
  function pos(p, d) {
    d = Math.max(0, Math.min(p.len, d));
    let i = 1;
    while (i < 3 && d > p.cum[i]) i++;
    const t = (d - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1] || 1), a = p.pts[i - 1], b = p.pts[i];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  function tick(now) {
    if (!live) return;
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (now > next && packs.length < 8) { spawn(); next = now + 260 + Math.random() * 520; }
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w, h);
    g.lineCap = 'round';
    packs = packs.filter(p => {
      p.d += p.v * dt;
      g.lineWidth = 1.6;
      for (let i = 0; i < N; i++) {
        g.strokeStyle = `rgba(${p.c},${0.75 * (1 - i / N) ** 2})`;
        g.beginPath(); g.moveTo(...pos(p, p.d - TAIL * i / N)); g.lineTo(...pos(p, p.d - TAIL * (i + 1) / N)); g.stroke();
      }
      if (p.d < p.len) { g.fillStyle = `rgb(${p.c})`; g.beginPath(); g.arc(...pos(p, p.d), 2.6, 0, 7); g.fill(); }
      else if (!p.hit) { p.hit = true; rings.push({ t: 0, c: p.c }); }
      return p.d < p.len + TAIL;
    });
    rings = rings.filter(r => {
      r.t += dt * 1.3;
      if (r.t >= 1) return false;
      g.strokeStyle = `rgba(${r.c},${0.5 * (1 - r.t)})`; g.lineWidth = 2;
      g.beginPath(); g.arc(cx, cy, rad + 1 + r.t * 44, 0, 7); g.stroke();
      return true;
    });
  }
  let seen = false;
  function update() {
    const on = seen && !reduce.matches;
    if (on && !live) { live = true; prev = performance.now(); requestAnimationFrame(tick); }
    if (!on) { live = false; if (reduce.matches) { packs = []; rings = []; g.clearRect(0, 0, cv.width, cv.height); } }
  }
  new ResizeObserver(fit).observe(hero);
  light.addEventListener('change', fit);
  reduce.addEventListener('change', update);
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; update(); }).observe(hero);
})();
