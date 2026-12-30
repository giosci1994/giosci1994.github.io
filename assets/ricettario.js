(() => {
  const book = document.querySelector('#ricettario');
  if (!book) return;
  const pages = Array.from(book.querySelectorAll('.rc-leaf'));
  const nav = book.querySelector('.rc-nav');
  const [back, next] = nav.querySelectorAll('button');
  const sheets = book.querySelector('.rc-sheets');
  let active = 0;
  function flip(direction) {
    active = (active + direction + pages.length) % pages.length;
    pages.forEach((p,i) => { p.hidden = i !== active; });
    nav.querySelector('output').textContent = (active+1) + ' / ' + pages.length;
    if (direction && pages[active].animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pages[active].animate([
        {transform:'rotateY(' + (direction * -14) + 'deg)', opacity:.55},
        {transform:'rotateY(0deg)',opacity:1}
      ],{duration:420,easing:'cubic-bezier(.15,.8,.2,1)'});
    }
  }
  back.onclick = () => flip(-1);
  next.onclick = () => flip(1);
  book.tabIndex = 0;
  book.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    e.stopPropagation();
    flip(e.key === 'ArrowLeft' ? -1 : 1);
  });
  let origin;
  sheets.addEventListener('pointerdown', e => { origin = e.isPrimary && e.pointerType !== 'mouse' ? e : null; });
  sheets.addEventListener('pointercancel', () => { origin = null; });
  sheets.addEventListener('pointerup', e => {
    if (!origin || origin.pointerId !== e.pointerId) return;
    const dx = e.clientX - origin.clientX, dy = e.clientY - origin.clientY;
    origin = null;
    if (Math.abs(dx) > Math.max(42,Math.abs(dy)*1.5)) flip(dx < 0 ? 1 : -1);
  });
  flip(0);
  nav.hidden = false;
})();
