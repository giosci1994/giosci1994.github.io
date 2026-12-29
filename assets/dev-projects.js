/* Pagina Dev: luce che segue il puntatore e inclinazione delle schede dei progetti (statiche e dinamiche).
   L'inclinazione usa la proprietà rotate, così non tocca il transform delle animazioni d'entrata. */
(function () {
  const scope = document.querySelector('.dev-zone');
  if (!scope) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = null;
  const rest = () => { if (last) last.style.rotate = ''; last = null; };

  scope.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const card = e.target.closest('.proj:not(.proj-empty)');
    if (card !== last) rest();
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--mx', x * 100 + '%');
    card.style.setProperty('--my', y * 100 + '%');
    if (reduce.matches) return;
    last = card;
    const ry = (x - 0.5) * 5 * Math.min(1.4, 700 / r.width), rx = (0.5 - y) * 5; // le schede larghe si inclinano meno
    const a = Math.hypot(rx, ry);
    card.style.rotate = a < 0.05 ? '' : `${(rx / a).toFixed(3)} ${(ry / a).toFixed(3)} 0 ${a.toFixed(2)}deg`;
  });
  scope.addEventListener('pointerleave', rest);
})();
