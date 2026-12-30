/* Note visive sui piatti, senza attribuire una ricetta alla fotografia. */
(() => {
  const dishes = [
    ['Risotto', 'Tre ciuffi di spuma chiara e una foglia verde al centro.', 'Risotto', 'Three pale clouds of foam and a green leaf in the centre.'],
    ['Gamberi', 'Una diagonale rosa attraversa il bianco del piatto.', 'Prawns', 'A pink diagonal crosses a white plate.'],
    ['Pasta ripiena', 'Triangoli di pasta scura raccolti su una crema chiara.', 'Filled pasta', 'Dark pasta triangles gathered on a pale cream.'],
    ['Pennellata', 'Due tagli di carne su una pennellata dorata.', 'Brushstroke', 'Two cuts of meat on a golden brushstroke.'],
    ['In cerchio', 'Piccoli bocconi e foglie verdi seguono il bordo della crema.', 'In a circle', 'Bites and green leaves follow the edge of a circle of cream.'],
    ['Pesciolini', 'Piccoli pesci e foglie verdi in una ciotola di vetro.', 'Small fish', 'Small fish and green leaves in a clear glass bowl.'],
    ['Rosso vivo', 'Una diagonale dorata sopra un disco di salsa rosso intenso.', 'Deep red', 'A golden diagonal crosses a circle of deep red sauce.'],
    ['A strati', 'Una fogliolina verde sopra strati di marrone e arancio.', 'Layers', 'A green leaf crowns layers of brown and orange.'],
    ['Arrotolato', 'Una traccia di salsa circonda la composizione centrale.', 'Roulade', 'A trail of sauce circles the roll in the centre.'],
    ['Crosticina', 'Superficie dorata, dadini regolari e una base cremosa.', 'Golden crust', 'A golden surface, neat cubes and a creamy base.'],
    ['Turchese', 'Una fetta triangolare dentro un anello bianco.', 'Turquoise', 'A triangular slice inside a white ring.'],
    ['In equilibrio', 'Un disco dorato in verticale, con una piccola nuvola di spuma.', 'Balancing act', 'An upright golden disc topped with a little cloud of foam.'],
    ['Giallo oro', 'Piccoli bocconi gialli e una spolverata al centro.', 'Golden yellow', 'Small yellow bites with a dusting at the centre.'],
    ['Pasta lunga', 'Un nido di pasta con schizzi di salsa scura.', 'Long pasta', 'A nest of pasta with splashes of dark sauce.'],
    ['Bianco e oro', 'Una copertura sottile avvolge un cuore bianco, con foglie verdi.', 'White and gold', 'A thin golden layer over a white centre with green leaves.'],
    ['Spirale', 'Una spirale rosa sopra un cuore rosso, con piccoli frutti a lato.', 'Spiral', 'A pink spiral over a red centre with small fruits alongside.'],
    ['Ambra', 'Un ovale arancione su una polvere fine nel piatto scuro.', 'Amber', 'An orange oval on a fine powder in a dark bowl.'],
    ['Piccola pasticceria', 'Una cupola e tre bocconi con frutti rossi sul vassoio.', 'Petits fours', 'A dome and three little cakes with red berries on the tray.']
  ];
  document.querySelectorAll('.clip video').forEach(video => {
    const frame = video.closest('.clip-frame');
    video.addEventListener('timeupdate', () => {
      if (video.duration) frame.style.setProperty('--played', video.currentTime / video.duration);
    });
  });
  const box = document.querySelector('#plate-box');
  const links = Array.from(document.querySelectorAll('#plates .plate-link'));
  const picture = box.querySelector('.lb-img');
  const count = box.querySelector('.lb-count');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const captions = links.map((link, index) => {
    const cap = document.createElement('span');
    cap.className = 'plate-title';
    cap.dataset.number = String(index + 1).padStart(2, '0');
    cap.setAttribute('aria-hidden', 'true');
    const frame = document.createElement('span');
    frame.className = 'plate-frame';
    frame.append(link.querySelector('img'));
    link.append(frame, cap);
    return cap;
  });

  function description(i) {
    const offset = document.documentElement.lang === 'en' ? 2 : 0;
    return dishes[i].slice(offset, offset + 2);
  }

  function detail() {
    const index = Number(count.dataset.original);
    if (!dishes[index]) return;
    const [title, body] = description(index);
    picture.alt = title + '. ' + body;
    box.querySelector('.dish-note strong').textContent = title;
    box.querySelector('.dish-note span').textContent = body;
    if (!reduced.matches && picture.animate && box.open) {
      picture.animate([
        {clipPath:'circle(6% at 50% 50%)', transform:'scale(.96) rotate(-2deg)'},
        {clipPath:'circle(73% at 50% 50%)', transform:'none'}
      ], {duration:420, easing:'cubic-bezier(.22,1,.36,1)'});
    }
  }

  const grid = document.getElementById('plates');
  const sets = [
    ['Tutti','All',links.map((_, n) => n + 1)],
    ['Primi','First courses',[1,3,13,14]],
    ['Composizioni','Compositions',[2,4,5,6,7,8,9,10,11,12]],
    ['Dolci','Desserts',[15,16,17,18]]
  ];
  const filters = document.createElement('div');
  filters.className = 'dish-select';
  filters.setAttribute('role','group');
  filters.setAttribute('aria-labelledby','plates-title');
  const buttons = sets.map((set, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls','plates');
    button.dataset.size = set[2].length;
    button.addEventListener('click', () => filter(i));
    button.addEventListener('keydown', e => {
      const next = {Home:0, End:sets.length-1, ArrowLeft:(i+sets.length-1)%sets.length, ArrowRight:(i+1)%sets.length}[e.key];
      if (typeof next !== 'number') return;
      e.preventDefault();
      buttons[next].focus();
      filter(next);
    });
    filters.append(button);
    return button;
  });
  grid.before(filters);
  function filter(index) {
    const group = sets[index][2];
    buttons.forEach((b, n) => b.setAttribute('aria-pressed',String(n === index)));
    links.forEach((link,n) => {
      const card = link.closest('li');
      const pos = group.indexOf(n+1);
      card.hidden = pos < 0;
      if (card.hidden) return;
      const tail = group.length - (pos - pos%6) <= 4;
      const wide = pos%6 < 2 || tail;
      const lead = !tail && pos%3 === 0;
      card.classList.toggle('wide-dish',wide);
      card.classList.toggle('lead-dish',lead);
      link.querySelector('img').sizes = '(max-width: 760px) ' + (lead?'94vw':'44vw') + ', ' + (wide?'540px':'270px');
    });
  }
  filter(0);

  function translate() {
    const ix = document.documentElement.lang === 'en' ? 1 : 0;
    buttons.forEach((button,i) => {
      button.textContent = sets[i][ix];
      button.setAttribute('aria-label', sets[i][ix] + ' (' + sets[i][2].length + ')');
    });
    links.forEach((link, index) => {
      const [title, body] = description(index);
      captions[index].textContent = title;
      link.querySelector('img').alt = title + '. ' + body;
    });
    if (box.open) detail();
  }
  new MutationObserver(detail).observe(count, {childList:true});
  document.addEventListener('langchange', translate);
  translate();

  if ('IntersectionObserver' in window) {
    const place = new IntersectionObserver(items => {
      for (const {target, isIntersecting} of items) {
        if (!isIntersecting) continue;
        place.unobserve(target);
        if (!reduced.matches && target.animate) {
          target.animate([
            {clipPath:'circle(0% at 50% 50%)'},
            {clipPath:'circle(73% at 50% 50%)'}
          ], {duration:610, easing:'cubic-bezier(.22,1,.36,1)'});
        }
      }
    }, {threshold:.08});
    links.forEach(link => place.observe(link.querySelector('.plate-frame')));
  }
})();
