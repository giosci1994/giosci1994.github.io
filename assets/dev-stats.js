/* Pagina Dev: i numeri del profilo GitHub, disegnati nella pagina.
   I dati sono stats.json, che il workflow del repository giosci1994/giosci1994 rigenera
   ogni giorno sul branch output. Se il file non arriva la sezione resta nascosta. */
(function () {
  const SRC = 'https://raw.githubusercontent.com/giosci1994/giosci1994/output/stats.json';
  const PROFILE = 'https://github.com/giosci1994';
  const section = document.getElementById('numeri');
  const body = document.getElementById('stats-body');
  if (!section || !body || !window.fetch) return;

  const NS = 'http://www.w3.org/2000/svg';
  const t = (key, fallback) => (window.siteT && window.siteT(key)) || fallback;
  const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'it');
  const locale = () => (lang() === 'en' ? 'en-GB' : 'it-IT');
  const fmt = n => new Intl.NumberFormat(locale()).format(n);
  const pct = n => new Intl.NumberFormat(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n * 100) + '%';
  const day = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const dayFmt = () => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short' });
  const range = (a, b) => {
    const d1 = day(a), d2 = day(b);
    if (d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear()) {
      const m = new Intl.DateTimeFormat(locale(), { month: 'short' }).format(d2).replace('.', '');
      return `${d1.getDate()}–${d2.getDate()} ${m}`;
    }
    return dayFmt().format(d1) + ' – ' + dayFmt().format(d2);
  };

  let data = null;

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const sv = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  function tile(num, label, sub) {
    const d = el('div', 'stat');
    d.append(el('span', 'stat-num', num), el('span', 'stat-label', label));
    if (sub) d.append(el('span', 'stat-sub', sub));
    return d;
  }

  /* La città: ogni palazzo è una settimana, alto quanto i suoi contributi. */
  function city(weeks, W, H) {
    const base = H - 34, top = 40, pad = W < 600 ? 14 : 24, step = (W - pad * 2) / weeks.length;
    const max = Math.max(1, ...weeks.map(w => w.count));
    const bw = Math.max(3, step - (step > 12 ? 3 : 1.2));
    let seed = 5; // sempre le stesse finestre: la città non cambia a ogni ridisegno
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const f = v => v.toFixed(1);
    const svg = sv('svg', { class: 'skyline', viewBox: `0 0 ${W} ${H}`, role: 'img',
      'aria-label': fill(t('dev.st.aria', '{n}'), { n: fmt(weeks.reduce((a, w) => a + w.count, 0)) }) });
    const defs = sv('defs', {}, svg);
    const grad = sv('linearGradient', { id: 'city-wall', x1: 0, x2: 1 }, defs);
    sv('stop', { 'stop-color': '#1d3b36' }, grad);
    sv('stop', { offset: 1, 'stop-color': '#11231f' }, grad);
    sv('rect', { width: W, height: base }, sv('clipPath', { id: 'city-ground' }, defs));

    for (let i = 0; i < W / 9; i++) sv('circle', { cx: f(rnd() * W), cy: f(rnd() * base * 0.75), r: f(0.4 + rnd() * 0.8), fill: '#cfe8e0', opacity: (0.2 + rnd() * 0.5).toFixed(2) }, svg);
    const mr = W < 600 ? 16 : 26, mx = W * 0.3, my = base * 0.3;
    [[0, 0, 1, '#e9f1e4'], [-0.3, -0.2, 0.22, '#cfdccd'], [0.3, 0.32, 0.15, '#cfdccd']].forEach(([x, y, r, c]) =>
      sv('circle', { cx: f(mx + mr * x), cy: f(my + mr * y), r: f(mr * r), fill: c }, svg));

    const town = sv('g', { 'clip-path': 'url(#city-ground)' }, svg);
    weeks.forEach((w, i) => {
      if (!w.count) return;
      const x = pad + i * step, bh = Math.max(4, w.count / max * (base - top)), y = base - bh;
      const b = sv('g', { class: 'b', 'data-i': i, style: `--h:${Math.ceil(bh + 16)}px;transition-delay:${i * 14}ms` }, town);
      sv('rect', { class: 'wall', x: f(x), y: f(y), width: f(bw), height: f(bh + 1), fill: 'url(#city-wall)' }, b);
      const cols = Math.max(1, Math.floor((bw - 2) / 5)), cw = (bw - 2) / cols;
      for (let q = y + 4; q < base - 4; q += 7) for (let c = 0; c < cols; c++) {
        const n = rnd();
        if (n > 0.26) sv('rect', { x: f(x + 1 + c * cw + cw * 0.18), y: f(q), width: f(cw * 0.64), height: 3.4, fill: n > 0.85 ? '#ffc878' : '#34d399', opacity: (0.45 + n * 0.5).toFixed(2) }, b);
      }
      if (w.count === max) {
        sv('path', { d: `M${f(x + bw / 2)},${f(y)}v-12`, stroke: '#5fb3a6' }, b);
        sv('circle', { cx: f(x + bw / 2), cy: f(y - 13), r: 2, fill: '#ff7a6b' }, b);
      }
    });
    sv('path', { d: `M0,${base}H${W}`, stroke: '#34d399', 'stroke-opacity': 0.5 }, svg);

    const months = new Intl.DateTimeFormat(locale(), { month: 'short' });
    let month = day(weeks[0].start).getMonth(), shown = -99;
    weeks.forEach((w, i) => {
      const m = day(w.end).getMonth(), x = pad + (i + 0.5) * step;
      if (m === month) return;
      month = m;
      if (x - shown < 44 || x > W - 20) return;
      sv('text', { x: x.toFixed(0), y: base + 21, 'text-anchor': 'middle' }, svg).textContent = months.format(day(w.end)).replace('.', '');
      shown = x;
    });
    // il numero sopra i palazzi più alti, se non si pestano
    const peaks = [];
    weeks.map((w, i) => [w.count, i]).sort((a, b) => b[0] - a[0]).slice(0, 4).forEach(([n, i]) => {
      if (n < max * 0.4 || peaks.some(p => Math.abs(p - i) * step < 40)) return;
      peaks.push(i);
      const x = Math.min(W - pad - 14, Math.max(pad + 14, pad + i * step + bw / 2));
      sv('text', { class: 'peak', x: x.toFixed(0), y: (base - n / max * (base - top) - (n === max ? 21 : 8)).toFixed(0), 'text-anchor': 'middle' }, svg).textContent = fmt(n);
    });

    const at = e => Math.floor(((e.clientX - svg.getBoundingClientRect().left) / svg.clientWidth * W - pad) / step);
    return { svg, at };
  }

  function render() {
    if (!data) return;
    const c = data.contributions, s = data.streak.longest;
    body.textContent = '';

    const tiles = el('div', 'stat-tiles');
    tiles.append(
      tile(fmt(c.total), fill(t('dev.st.total', 'contributi dal {y}'), { y: c.since })),
      tile(fmt(c.thisYear), fill(t('dev.st.year', 'nel {y}'), { y: c.year })),
      tile(fmt(s.length), t('dev.st.streak', 'giorni di fila, il record'), s.length ? range(s.start, s.end) : ''),
      tile(fmt(data.repos), t('dev.st.repos', 'repository pubblici'))
    );

    const langs = el('figure', 'stat-panel langs');
    langs.append(el('figcaption', '', t('dev.st.langs', 'Linguaggi')));
    const barEl = el('div', 'lang-bar');
    const listEl = el('ul', 'lang-list');
    data.languages.forEach(l => {
      const name = l.name === 'Other' ? t('dev.st.other', 'Altri') : l.name;
      const color = l.color || 'var(--dark-muted)';
      const seg = el('span');
      seg.style.flexBasis = (l.share * 100) + '%';
      seg.style.background = color;
      barEl.append(seg);
      const li = el('li');
      const dot = el('i'); dot.style.background = color;
      li.append(dot, el('span', 'lang-name', name), el('span', 'lang-pct', pct(l.share)));
      listEl.append(li);
    });
    barEl.setAttribute('aria-hidden', 'true');
    langs.append(barEl, listEl);

    const total = data.weekly.reduce((a, w) => a + w.count, 0);
    const box = el('div', 'city');
    const head = el('div', 'city-top');
    const sum = el('p', 'city-sum'), big = el('b', '', fmt(total));
    sum.append(big, el('span', '', t('dev.st.weekly', 'contributi negli ultimi 12 mesi')));
    const hint = t('dev.st.tip', ''), tip = el('p', 'city-tip', hint);
    head.append(sum, tip);
    box.append(head);

    const foot = el('p', 'stats-foot');
    foot.append(fill(t('dev.st.updated', 'aggiornato il {d}'), {
      d: new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long', year: 'numeric' }).format(day(data.updated))
    }) + ' · ');
    const a = el('a', '', t('dev.st.profile', 'profilo GitHub') + ' ↗');
    a.href = PROFILE; a.target = '_blank'; a.rel = 'noreferrer';
    foot.append(a);

    body.append(tiles, box, langs, foot);

    // si disegna alla larghezza vera, così le scritte restano leggibili anche sul telefono
    const W = Math.max(260, Math.floor(box.clientWidth));
    const { svg, at } = city(data.weekly, W, W < 600 ? 250 : 330);
    box.append(svg);
    const clear = () => { const hot = svg.querySelector('.hot'); if (hot) hot.classList.remove('hot'); };
    const pick = e => {
      clear();
      const i = at(e), w = data.weekly[i];
      if (!w) { tip.textContent = hint; return; }
      tip.textContent = fill(t('dev.st.bar', '{d}: {n}'), { d: range(w.start, w.end), n: fmt(w.count) });
      const b = svg.querySelector(`[data-i="${i}"]`);
      if (b) b.classList.add('hot');
    };
    svg.addEventListener('pointermove', pick);
    svg.addEventListener('pointerdown', pick);
    svg.addEventListener('pointerleave', () => { clear(); tip.textContent = hint; });

    // la prima volta i palazzi salgono e il totale conta, quando la città entra in vista
    if (risen || !window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    svg.classList.add('wait');
    if (seen) seen.disconnect();
    seen = new IntersectionObserver(e => {
      if (!e[e.length - 1].isIntersecting) return;
      seen.disconnect();
      risen = true;
      requestAnimationFrame(() => svg.classList.remove('wait'));
      const t0 = performance.now();
      const count = now => {
        const p = Math.min(1, Math.max(0, now - t0) / 1300);
        big.textContent = fmt(Math.round(total * (1 - (1 - p) ** 4)));
        if (p < 1) requestAnimationFrame(count);
      };
      requestAnimationFrame(count);
    }, { threshold: 0.25 });
    seen.observe(svg);
  }

  let risen = false, seen = null;
  let lastWidth = 0;
  window.addEventListener('resize', () => {
    const w = body.clientWidth;
    if (data && Math.abs(w - lastWidth) > 8) { lastWidth = w; render(); }
  });
  document.addEventListener('langchange', render);

  fetch(SRC, { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(json => {
      if (!json || !json.contributions || !Array.isArray(json.weekly) || !json.weekly.length) throw new Error('stats.json incompleto');
      data = json;
      window.devStats = json;
      section.hidden = false;
      lastWidth = body.clientWidth;
      render();
      document.dispatchEvent(new CustomEvent('devstats', { detail: json }));
    })
    .catch(() => { /* niente dati, niente sezione */ });
})();
