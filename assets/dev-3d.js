/* Pagina Dev: avvia la casa in 3D (assets/dev-scene.js, caricata solo se serve).
   Senza WebGL, con il movimento ridotto o se la scena non parte resta la mappa piatta di dev-lab.js,
   che in ogni caso gestisce i passi e lo scorrimento. */
(function () {
  const section = document.getElementById('lab');
  const lab = window.devLab;
  if (!section || !lab) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hint = document.getElementById('lab-hint');
  const t = key => (window.siteT && window.siteT(key)) || '';
  let api = null, flat = false, step = 0;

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

  function useMap() {
    if (flat) return;
    flat = true;
    cancelWait();
    if (api) api.stop();
    api = null;
    window.casa = null;
    section.classList.remove('gl-on', 'twin');
    document.getElementById('casa-tags').textContent = '';
    lab.relayout();
  }

  const showHint = () => { hint.textContent = t(step === 1 ? 'dev.casa.tap' : 'dev.casa.drag'); };

  async function start() {
    // i caratteri servono prima di disegnare i nomi sui container
    const fonts = document.fonts
      ? Promise.all(['700 66px "JetBrains Mono"', '600 32px Inter'].map(f => document.fonts.load(f))).catch(() => {})
      : null;
    await Promise.race([fonts, new Promise(r => setTimeout(r, 1500))]);
    if (flat) return;
    try {
      api = window.DevScene.start({
        box: section, t, onLost: useMap,
        canvas: document.getElementById('casa3d'), tagsEl: document.getElementById('casa-tags')
      });
      window.casa = api; // la usa il terminale
    } catch (err) {
      useMap();
    }
  }

  document.addEventListener('labstep', e => { step = e.detail; showHint(); });
  document.addEventListener('langchange', () => { showHint(); if (api) api.redraw(); });
  reduce.addEventListener('change', () => { if (reduce.matches) useMap(); });

  if (reduce.matches || !('WebGL2RenderingContext' in window)) { flat = true; return; }
  // altezza definitiva da subito: la pagina non salta quando arriva la scena
  section.classList.add('gl-on');
  lab.relayout();
  showHint();

  // Riserviamo lo spazio subito, ma scarichiamo la scena solo quando
  // si avvicina allo schermo o viene richiesta tramite un collegamento.
  function cancelWait() {
    proximity?.disconnect();
    links.forEach(link => link.removeEventListener('click', load));
    document.getElementById('term')?.removeEventListener('focusin', load);
  }
  function load() {
    if (flat || requested) return;
    requested = true;
    cancelWait();
    if (reduce.matches || !hasWebGL()) { useMap(); return; }
    const s = document.createElement('script');
    s.src = 'assets/dev-scene.js';
    s.onload = start;
    s.onerror = useMap;
    document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    proximity = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) load();
    }, {rootMargin:'64px 0px'});
    proximity.observe(section);
    links.forEach(link => link.addEventListener('click', load));
    // Anche i comandi del terminale possono pilotare la casa.
    document.getElementById('term')?.addEventListener('focusin', load);
  } else load();
})();
