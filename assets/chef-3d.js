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

  const links = document.querySelectorAll('a[href="#' + section.id + '"]');
  let proximity = null, requested = false;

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
    cancelWait();
    if (api) api.stop();
    api = null;
    if (sheet.open) sheet.close();
    sheet.remove(); nav.remove(); rules.remove();
    btns.splice(0).forEach((b) => b.remove());
    section.querySelectorAll('.gl').forEach((c) => c.remove());
    section.classList.remove('gl-on');
    window.removeEventListener('resize', reserveHeight);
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
        a: head[0].textContent, b: head[1].textContent, period: txt('.t-period'), months: s.querySelector('.t-period').dataset.months,
        role: txt('.t-role'), place: place + ' · ' + country, desc: txt('.t-desc')
      });
    });
  }

  // Arrows and a readable HTML transcript complement the perspective drawing.
  const nav = document.createElement('div');
  const sheet = document.createElement('dialog');
  const rules = document.createElement('style');
  rules.textContent = `
    .board-nav {
      position:absolute; z-index:3; top:max(12px,env(safe-area-inset-top)); left:50%;
      transform:translateX(-50%); display:flex; align-items:center;
      padding:4px; background:#271b11f5; color:#ffedd4; border-radius:32px;
      box-shadow:0 6px 22px #30140025; width:min(94%,365px);
    }
    .board-nav button,.board-sheet button {
      border:0; color:inherit; background:none; cursor:pointer; padding:0;
      min-height:44px; min-width:44px; border-radius:25px; font:22px/1 var(--font-mono);
    }
    .board-nav button:is(:hover,:focus-visible):enabled {background:#ffffff16}
    .board-nav button:disabled{opacity:.36;cursor:default}
    .board-nav button:nth-child(2){flex:1; font:600 14px/1.35 var(--font-serif);padding:3px 4px}
    .board-nav small{display:block;color:#ffcb90;font:11px/1.4 var(--font-mono)}
    .board-sheet {
      width:min(430px,93vw); max-height:85svh; border:0; margin:auto; padding:28px;
      background:#fffaf0;color:#2c1e11; border-top:5px solid #a96321;
      border-radius:3px;box-shadow:0 14px 90px #130a0299; text-align:left
    }
    .board-sheet::backdrop {background:#211006a8}
    .board-sheet small{font:13px/1.6 var(--font-mono); color:#754315}
    .board-sheet h3{margin:12px 0 6px; font:600 27px/1.18 var(--font-serif)}
    .board-sheet p{border-top:1px dashed #b19d7f; padding-top:16px; margin-top:16px; font:17px/1.55 var(--font-sans,sans-serif)}
    .board-sheet button{float:right; background:#f2e6d3; margin:-8px -8px 0 4px}
    @media(max-height:460px){
      .board-nav{top:3px; left:5px; transform:none; width:min(270px,95vw)}
      .journey.gl-on .hint{display:none}
      .journey.gl-on .rail-wrap{margin-bottom:3px}
    }`;
  nav.className = 'board-nav';
  nav.setAttribute('role','group');
  nav.innerHTML = '<button type="button">←</button><button type="button" aria-haspopup="dialog"><small></small><span></span></button><button type="button">→</button>';
  sheet.className = 'board-sheet';
  sheet.setAttribute('aria-labelledby','board-ticket-title');
  sheet.innerHTML = '<form method="dialog"><button>×</button></form><small></small><h3 id="board-ticket-title"></h3><strong></strong><p></p>';
  const [prev,read,next] = nav.querySelectorAll('button');
  let current = -1;
  function refreshNav() {
    const en = document.documentElement.lang === 'en';
    const index = Math.max(0, Math.min(current, items.length - 1));
    const data = items[index];
    nav.setAttribute('aria-label',en ? 'Career' : 'Percorso');
    prev.disabled = current < 0;
    next.disabled = current >= items.length;
    prev.setAttribute('aria-label',en ? 'Previous stop' : 'Tappa precedente');
    next.setAttribute('aria-label',en ? 'Next stop' : 'Tappa successiva');
    read.querySelector('small').textContent = String(index + 1).padStart(2,'0') + ' / ' + String(items.length).padStart(2,'0') + ' · ' + data.b;
    read.querySelector('span').textContent = data.period + (en ? ' · Read' : ' · Leggi');
    read.setAttribute('aria-label',(en ? 'Read ' : 'Leggi ') + data.place + ', ' + data.period);
    sheet.querySelector('button').setAttribute('aria-label',en ? 'Close' : 'Chiudi');
    sheet.querySelector('small').textContent = data.b + ' · ' + (data.months || data.period);
    sheet.querySelector('h3').textContent = data.role;
    sheet.querySelector('strong').textContent = data.place;
    sheet.querySelector('p').textContent = data.desc;
  }
  prev.onclick = () => api?.goTo(Math.max(-1,current-1));
  next.onclick = () => api?.goTo(Math.min(items.length,current+1));
  read.onclick = () => sheet.showModal();
  sheet.onclick = e => { if (e.target === sheet) sheet.close(); };

  function labelButtons() {
    refreshNav();
    btns.forEach((b, i) => {
      const d = items[i];
      b.setAttribute('aria-label', d.period + ', ' + d.role + ', ' + d.place);
    });
  }

  function onFrame(p, raw) {
    rail.style.setProperty('--p', p.toFixed(4));
    hint.classList.toggle('gone', p > 0.012);
    const now = Math.round(raw) - 1;
    if (now !== current) { current = now; refreshNav(); }
    btns.forEach((b, i) => {
      b.classList.toggle('passed', raw >= i + 0.76);
      if (i === now) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }

  function start() {
    if (flat) return;
    window.removeEventListener('resize', reserveHeight);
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
    host.querySelector('canvas.gl')?.addEventListener('webglcontextlost', useCssBoard, { once: true });
    api.setDark(dark.matches);
    document.head.append(rules);
    host.append(nav, sheet);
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
    if (!api || sheet.open || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const r = section.getBoundingClientRect();
    if (r.top > 1 || r.bottom < window.innerHeight - 1) return;
    e.preventDefault();
    api.goTo(Math.max(-1, Math.min(items.length, api.at() + (e.key === 'ArrowRight' ? 1 : -1))));
  });

  if (reduce.matches || !('WebGL2RenderingContext' in window)) {
    useCssBoard();
    return;
  }
  section.classList.add('gl-on');
  // stessa altezza che darà la scena: la pagina non salta quando arriva
  function reserveHeight() {
    section.style.height = Math.max(420, window.innerHeight * 0.85) * (stops.length + 1) + window.innerHeight + 'px';
  }
  reserveHeight();
  window.addEventListener('resize', reserveHeight);

  // Riserviamo lo spazio subito, ma scarichiamo la scena solo quando
  // si avvicina allo schermo o viene richiesta tramite un collegamento.
  function cancelWait() {
    proximity?.disconnect();
    links.forEach(link => link.removeEventListener('click', load));
  }
  function load() {
    if (flat || requested) return;
    requested = true;
    cancelWait();
    if (reduce.matches || !hasWebGL()) { useCssBoard(); return; }
    const s = document.createElement('script');
    s.src = 'assets/chef-scene.js';
    s.onload = start;
    s.onerror = useCssBoard;
    document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    proximity = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) load();
    }, {rootMargin:'64px 0px'});
    proximity.observe(section);
    links.forEach(link => link.addEventListener('click', load));
  } else load();
})();
