/* Pagina Chef: avvia il tagliere. Scena 3D (assets/chef-scene.js, caricata solo se serve);
   senza WebGL, con il movimento ridotto o se la scena non parte, il tagliere in CSS (chef-board.js). */
(function () {
  const section = document.getElementById('journey');
  if (!section || !window.chefBoard) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  const host = section.querySelector('.journey-sticky');
  const railWrap = section.querySelector('.rail-wrap');
  const rail = document.getElementById('journey-rail');
  const hint = document.getElementById('journey-hint');
  const stops = [...section.querySelectorAll('.stop')];
  const btns = [];
  let api = null;
  let flat = false;

  function hasWebGL() {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return false;
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return true;
    } catch (e) { return false; }
  }

  function useCssBoard() {
    if (flat) return;
    flat = true;
    if (api) api.stop();
    api = null;
    btns.splice(0).forEach((b) => b.remove());
    section.querySelectorAll('.gl').forEach((c) => c.remove());
    section.classList.remove('gl-on');
    section.style.height = '';
    railWrap.setAttribute('aria-hidden', 'true');
    window.chefBoard();
  }

  // I testi delle comande vengono dall'HTML, già nella lingua scelta.
  const items = stops.map(() => ({}));
  function readItems() {
    stops.forEach((s, i) => {
      const txt = (q) => s.querySelector(q).textContent.trim().replace(/\s+/g, ' ');
      const head = s.querySelectorAll('.t-head span');
      const country = txt('.t-country');
      const place = txt('.t-place').slice(0, -country.length).trim();
      Object.assign(items[i], {
        a: head[0].textContent, b: head[1].textContent, period: txt('.t-period'),
        role: txt('.t-role'), place: place + ' · ' + country, desc: txt('.t-desc')
      });
    });
  }

  function labelButtons() {
    btns.forEach((b, i) => {
      const d = items[i];
      b.setAttribute('aria-label', d.period + ', ' + d.role + ', ' + d.place);
    });
  }

  function onFrame(p, raw) {
    rail.style.setProperty('--p', p.toFixed(4));
    hint.classList.toggle('gone', p > 0.012);
    const now = Math.round(raw) - 1;
    btns.forEach((b, i) => {
      b.classList.toggle('passed', raw >= i + 0.76);
      if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }

  function start() {
    if (flat) return;
    readItems();
    try {
      api = window.Tagliere.start({
        section, host, items, onFrame,
        woodURL: document.querySelector('#board-wood image').getAttribute('href'),
        since: () => document.getElementById('board-mark-since').textContent
      });
    } catch (err) {
      useCssBoard();
      return;
    }
    api.setDark(dark.matches);
    railWrap.removeAttribute('aria-hidden');
    items.forEach((d, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'stopbtn';
      b.style.left = ((i + 1) / api.steps) * 100 + '%';
      const year = document.createElement('span');
      year.textContent = d.period.slice(0, 4);
      b.appendChild(year);
      b.addEventListener('click', () => { if (api) api.goTo(i); });
      rail.appendChild(b);
      btns.push(b);
    });
    labelButtons();
    // i caratteri del canvas vanno caricati a mano, poi le comande si ridisegnano
    if (document.fonts) {
      Promise.all(['italic 400 18px Fraunces', 'italic 600 18px Fraunces', '600 25px Fraunces', '400 15px Inter', '500 15px Inter', '600 11px "JetBrains Mono"']
        .map((f) => document.fonts.load(f))).then(() => { if (api) api.redraw(); }, () => {});
    }
  }

  document.addEventListener('langchange', () => {
    if (!api) return;
    readItems();
    labelButtons();
    api.redraw();
  });
  dark.addEventListener('change', () => { if (api) api.setDark(dark.matches); });
  reduce.addEventListener('change', () => { if (reduce.matches) useCssBoard(); });

  // Frecce sinistra e destra: tappa per tappa, solo mentre il tagliere riempie lo schermo.
  window.addEventListener('keydown', (e) => {
    if (!api || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const r = section.getBoundingClientRect();
    if (r.top > 1 || r.bottom < window.innerHeight - 1) return;
    e.preventDefault();
    api.goTo(Math.max(-1, Math.min(items.length, api.at() + (e.key === 'ArrowRight' ? 1 : -1))));
  });

  if (reduce.matches || !hasWebGL()) {
    useCssBoard();
    return;
  }
  section.classList.add('gl-on');
  // stessa altezza che darà la scena: la pagina non salta quando arriva
  section.style.height = Math.max(420, window.innerHeight * 0.85) * (stops.length + 1) + window.innerHeight + 'px';
  const s = document.createElement('script');
  s.src = 'assets/chef-scene.js';
  s.onload = start;
  s.onerror = useCssBoard;
  document.head.appendChild(s);
})();
