/* Pagina Dev: il terminale nascosto.
   Si apre premendo ~ da qualsiasi punto della pagina, o col pulsante nell'intestazione.
   Si aggancia in basso e la pagina resta usabile: alcuni comandi muovono la casa in 3D (window.casa, da dev-3d.js).
   I comandi rispondono nella lingua scelta per il sito. */
(function () {
  const dlg = document.getElementById('term');
  const openBtn = document.getElementById('term-open');
  if (!dlg || typeof dlg.show !== 'function') return;

  const out = document.getElementById('term-out');
  const body = document.getElementById('term-body');
  const form = document.getElementById('term-form');
  const input = document.getElementById('term-in');
  const tips = document.getElementById('term-tips');
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'it');

  const TXT = {
    it: {
      welcome: 'Benvenuto. Scrivi help per vedere i comandi, esc per chiudere.',
      help: [
        'Comandi:',
        '  ls               i progetti pubblicati',
        '  neofetch         l’homelab in breve',
        '  whoami           chi sono',
        '  contatti         dove trovarmi',
        '  cd chef          l’altra metà del sito',
        '  luci off         spegne la casa (luci on, luci cucina off, luci auto)',
        '  notifica ciao    manda un messaggio al PC dello studio',
        '  mqtt             ascolta i messaggi della casa',
        '  docker ps        i container (docker restart ne riavvia uno)',
        '  lang it | en     cambia lingua',
        '  sudo make coffee prova',
        '  clear            pulisce lo schermo',
        '  exit             chiude il terminale'
      ],
      legend: '● pubblicato   ◐ in sviluppo',
      whoami: ['Giovanni La Cascia. Chef de partie di giorno, homelabber di notte.', 'Cucino fine dining italiano e scrivo software per la casa.'],
      contacts: 'contatti',
      host: 'Host', before: 'Prima', services: 'Servizi', projects: 'Progetti', contrib: 'Contributi', since: 'dal',
      langs: 'Linguaggi', day: 'Di giorno', dayJob: 'chef de partie',
      onPage: 'sulla pagina',
      coffeePwd: '[sudo] password per giovanni: ••••••••',
      coffee: 'Fatto. Moka sul fuoco, tre minuti.', coffeeNote: '(il caffè non si compila)',
      sudoNo: 'giovanni non è nel file sudoers. L’episodio verrà segnalato.',
      cdChef: '→ in cucina…', cdHome: '→ a casa…', cdNo: d => `cd: ${d}: qui ci sono solo chef e home`,
      lsNo: a => `ls: ${a}: file o directory inesistente`,
      langOk: l => `lingua: ${l}`, langNo: 'uso: lang it | lang en',
      noHouse: 'La casa 3D non è attiva su questo dispositivo: qui c’è solo la mappa.',
      lightsUse: ['uso: luci on | off | auto, oppure luci cucina off', 'stanze: cucina, soggiorno, camera, studio'],
      lightsTopic: r => `→ pubblico su casa/${r || 'tutte'}/luce/set`,
      lightsAuto: 'Le luci tornano a seguire lo scorrimento.',
      lightsOk: (r, on) => `${r ? 'Luce in ' + r : 'Tutte le luci'}: ${on ? 'on' : 'off'}`,
      notifyDefault: 'La moka è pronta', notifyTopic: '→ pubblico su casa/studio/pc/notifica', notifyOk: m => `Consegnata: “${m}”`,
      mqtt: 'in ascolto su casa/# (valori d’esempio)',
      dockerHead: ['NOME', 'STATO'], dockerUse: 'uso: docker ps | docker restart',
      restart: ['pi-hole: fermo…', 'pi-hole: di nuovo attivo, d2ha avvisa Home Assistant'],
      unknown: c => `${c}: comando non trovato. Prova help.`
    },
    en: {
      welcome: 'Welcome. Type help to see the commands, esc to close.',
      help: [
        'Commands:',
        '  ls               published projects',
        '  neofetch         the homelab at a glance',
        '  whoami           who I am',
        '  contact          where to find me',
        '  cd chef          the other half of the site',
        '  lights off       turns the house off (lights on, lights kitchen off, lights auto)',
        '  notify hello     sends a message to the study PC',
        '  mqtt             listens to the house messages',
        '  docker ps        the containers (docker restart restarts one)',
        '  lang it | en     switch language',
        '  sudo make coffee try it',
        '  clear            clear the screen',
        '  exit             close the terminal'
      ],
      legend: '● released   ◐ in progress',
      whoami: ['Giovanni La Cascia. Chef de partie by day, homelabber by night.', 'I cook Italian fine dining and write software for the house.'],
      contacts: 'contact',
      host: 'Host', before: 'Before', services: 'Services', projects: 'Projects', contrib: 'Contributions', since: 'since',
      langs: 'Languages', day: 'By day', dayJob: 'chef de partie',
      onPage: 'on the page',
      coffeePwd: '[sudo] password for giovanni: ••••••••',
      coffee: 'Done. Moka pot on the stove, three minutes.', coffeeNote: '(coffee does not compile)',
      sudoNo: 'giovanni is not in the sudoers file. This incident will be reported.',
      cdChef: '→ to the kitchen…', cdHome: '→ going home…', cdNo: d => `cd: ${d}: only chef and home live here`,
      lsNo: a => `ls: ${a}: no such file or directory`,
      langOk: l => `language: ${l}`, langNo: 'usage: lang it | lang en',
      noHouse: 'The 3D house is not running on this device: only the map is here.',
      lightsUse: ['usage: lights on | off | auto, or lights kitchen off', 'rooms: kitchen, living, bedroom, study'],
      lightsTopic: r => `→ publishing to home/${r || 'all'}/light/set`,
      lightsAuto: 'The lights follow the scroll again.',
      lightsOk: (r, on) => `${r ? 'Light in the ' + r : 'All lights'}: ${on ? 'on' : 'off'}`,
      notifyDefault: 'Coffee is ready', notifyTopic: '→ publishing to home/study/pc/notification', notifyOk: m => `Delivered: “${m}”`,
      mqtt: 'listening on home/# (example values)',
      dockerHead: ['NAME', 'STATUS'], dockerUse: 'usage: docker ps | docker restart',
      restart: ['pi-hole: stopped…', 'pi-hole: running again, d2ha tells Home Assistant'],
      unknown: c => `${c}: command not found. Try help.`
    }
  };
  const T = () => TXT[lang()];

  const projects = () => Array.from(document.querySelectorAll('#projects .proj, #projects-grid .proj:not(.proj-empty)')).map(p => {
    const h = p.querySelector('h3');
    return {
      name: h ? h.textContent.split(' — ')[0].trim() : 'Project',
      wip: !!p.querySelector('.p-badge.wip')
    };
  });

  function neofetch() {
    const x = T(), s = window.devStats;
    const fmt = n => new Intl.NumberFormat(lang() === 'en' ? 'en-GB' : 'it-IT').format(n);
    const info = [
      ['', 'giovanni@homelab'],
      ['faint', '────────────────'],
      ['', `${x.host}: mini PC Intel N150`],
      ['', `${x.before}: Raspberry Pi`],
      ['', `${x.services}: Docker · Home Assistant · MQTT · Traefik · Pi-hole · Nextcloud · WireGuard`],
      ['', `${x.projects}: ${projects().length} ${x.onPage}`]
    ];
    if (s && s.contributions) info.push(['', `${x.contrib}: ${fmt(s.contributions.total)} ${x.since} ${s.contributions.since}`]);
    if (s && s.languages && s.languages.length) info.push(['', `${x.langs}: ${s.languages.filter(l => l.name !== 'Other').slice(0, 3).map(l => l.name).join(' · ')}`]);
    info.push(['', `${x.day}: ${x.dayJob}`]);
    const logo = ['┌────────────┐', '│ ▪ ▪ ▪   ≡≡ │', '├────────────┤', '│ ▪ ▪ ▪   ≡≡ │', '├────────────┤', '│ ▪ ▪ ▪   ≡≡ │', '└────────────┘'];
    const rows = [];
    for (let i = 0; i < Math.max(logo.length, info.length); i++) {
      rows.push(['pair', ['ok', (logo[i] || '').padEnd(16, ' ') + '  '], info[i] || ['', '']]);
    }
    return rows;
  }

  /* ---------- la casa in 3D ---------- */
  const house = () => window.casa || null;
  const site = key => (window.siteT && window.siteT(key)) || '';
  const visit = step => { if (house() && window.devLab) window.devLab.goTo(step); };
  // nomi delle stanze accettati, in tutte e due le lingue
  const ROOMS = { cucina: 'cucina', kitchen: 'cucina', soggiorno: 'soggiorno', living: 'soggiorno', camera: 'camera', bedroom: 'camera', studio: 'studio', study: 'studio' };
  const toastEl = document.getElementById('house-toast');
  let toastTimer = 0;
  function showToast(text) {
    if (!toastEl) return;
    const from = document.createElement('small');
    from.textContent = 'PC-MQTT-Notifier';
    toastEl.replaceChildren(from, text);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4200);
  }

  const COMMANDS = {
    luci: arg => {
      const words = (arg || '').toLowerCase().split(/\s+/).filter(Boolean);
      const name = words.find(w => Object.hasOwn(ROOMS, w)), mode = words.find(w => /^(on|off|auto)$/.test(w));
      if (!mode || words.length !== (name ? 2 : 1) || (name && mode === 'auto')) return T().lightsUse.map((l, i) => [i ? 'faint' : 'warn', l]);
      if (!house()) return [['warn', T().noHouse]];
      if (mode === 'auto') house().auto(); else house().luci(mode === 'on', name && ROOMS[name]);
      visit(1);
      return [['muted', T().lightsTopic(name)], ['ok', mode === 'auto' ? T().lightsAuto : T().lightsOk(name, mode === 'on')]];
    },
    notifica: arg => {
      const text = (arg || T().notifyDefault).slice(0, 60);
      showToast(text);
      if (house()) { house().notifica(text); visit(4); }
      return [['muted', T().notifyTopic], ['ok', T().notifyOk(text)]];
    },
    mqtt: () => {
      visit(2);
      return [['muted', T().mqtt]].concat([1, 2, 3, 4].map(n => {
        const [topic, value] = site('dev.casa.m' + n).split(' ');
        return ['', topic.padEnd(28) + value];
      }));
    },
    docker: arg => {
      if (arg === 'ps') {
        return [['muted', T().dockerHead[0].padEnd(18) + T().dockerHead[1]]]
          .concat(['home-assistant', 'mqtt', 'd2ha', 'traefik', 'nextcloud', 'pi-hole', 'wireguard'].map(n => ['', n.padEnd(18) + site('dev.casa.on')]));
      }
      if (/^restart( pi-hole)?$/.test(arg || '')) {
        if (house()) { visit(3); house().riavvia(); }
        return T().restart.map((l, i) => [i ? 'ok' : 'muted', l]);
      }
      return [['warn', T().dockerUse]];
    },
    help: () => T().help.map((l, i) => [i ? '' : 'muted', l]),
    ls: arg => (!arg || /^(progetti|projects|\.|~)$/.test(arg))
      ? projects().map(p => ['', (p.wip ? '◐ ' : '● ') + p.name]).concat([['faint', T().legend]])
      : [['warn', T().lsNo(arg)]],
    neofetch,
    whoami: () => T().whoami.map((l, i) => [i ? 'muted' : '', l]),
    contatti: () => [
      ['', 'email     giovanni.lacascia@outlook.com'], // Public contact · controllo-dati: ok
      ['', 'github    github.com/giosci1994'],
      ['', 'linkedin  linkedin.com/in/giovannilacascia'],
      ['', 'instagram instagram.com/giovannilacascia']
    ],
    cd: arg => {
      if (arg === 'chef' || arg === 'chef.html') { setTimeout(() => { location.href = 'chef.html'; }, 450); return [['ok', T().cdChef]]; }
      if (!arg || arg === '~' || arg === '..' || arg === 'home' || arg === '/') { setTimeout(() => { location.href = 'index.html'; }, 450); return [['ok', T().cdHome]]; }
      return [['warn', T().cdNo(arg)]];
    },
    lang: arg => {
      const btn = document.getElementById(arg === 'en' ? 'lang-en' : arg === 'it' ? 'lang-it' : '');
      if (!btn) return [['warn', T().langNo]];
      btn.click();
      return [['ok', T().langOk(arg)]];
    },
    sudo: arg => (arg === 'make coffee'
      ? [['muted', T().coffeePwd], ['ok', T().coffee], ['faint', T().coffeeNote]]
      : [['warn', T().sudoNo]]),
    clear: () => { out.textContent = ''; return []; },
    exit: () => { setTimeout(close, 120); return []; }
  };
  COMMANDS.aiuto = COMMANDS.help;
  COMMANDS.contact = COMMANDS.contatti;
  COMMANDS.contacts = COMMANDS.contatti;
  COMMANDS.dir = COMMANDS.ls;
  COMMANDS.lights = COMMANDS.luci;
  COMMANDS.notify = COMMANDS.notifica;

  function print(rows) {
    rows.forEach(r => {
      const pre = document.createElement('pre');
      if (r[0] === 'pair') {
        const a = document.createElement('span'); a.className = r[1][0]; a.textContent = r[1][1];
        const b = document.createElement('span'); b.className = r[2][0]; b.textContent = r[2][1];
        pre.className = 'pair';
        pre.append(a, b);
      } else {
        if (r[0]) pre.className = r[0];
        pre.textContent = r[1];
      }
      out.appendChild(pre);
    });
  }

  const history = [];
  let hpos = 0;

  function run(line) {
    const clean = line.trim();
    const echo = document.createElement('pre');
    echo.className = 'cmd';
    echo.textContent = clean;
    out.appendChild(echo);
    if (clean) {
      history.push(clean);
      hpos = history.length;
      const [cmd, ...rest] = clean.split(/\s+/);
      const name = cmd.toLowerCase(), fn = Object.hasOwn(COMMANDS, name) ? COMMANDS[name] : null;
      print(fn ? fn(rest.join(' ')) : [['warn', T().unknown(cmd)]]);
    }
    body.scrollTop = body.scrollHeight;
  }

  form.addEventListener('submit', e => { e.preventDefault(); run(input.value); input.value = ''; });

  const COMPLETE = ['help', 'luci off', 'luci on', 'luci auto', 'lights off', 'lights on', 'lights auto', 'notifica ', 'notify ', 'mqtt', 'docker ps', 'docker restart', 'ls', 'neofetch', 'whoami', 'contatti', 'contact', 'cd chef', 'lang it', 'lang en', 'sudo make coffee', 'clear', 'exit'];
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault(); hpos = Math.max(0, hpos - 1); input.value = history[hpos];
    } else if (e.key === 'ArrowDown' && history.length) {
      e.preventDefault(); hpos = Math.min(history.length, hpos + 1); input.value = history[hpos] || '';
    } else if (e.key === 'Tab' && input.value) {
      const hit = COMPLETE.find(c => c.startsWith(input.value.toLowerCase()) && c !== input.value);
      if (hit) { e.preventDefault(); input.value = hit; }
    }
  });

  body.addEventListener('click', () => {
    if (!String(window.getSelection())) input.focus({ preventScroll: true });
  });

  const touch = window.matchMedia('(hover: none)');
  const TIPS = {
    it: ['luci off', 'luci on', 'notifica ciao', 'mqtt', 'docker restart', 'neofetch', 'ls', 'sudo make coffee', 'help'],
    en: ['lights off', 'lights on', 'notify hello', 'mqtt', 'docker restart', 'neofetch', 'ls', 'sudo make coffee', 'help']
  };
  function drawTips() {
    tips.replaceChildren(...TIPS[lang()].map(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = c;
      // sul telefono niente tastiera: coprirebbe la casa
      b.addEventListener('click', () => { run(c); if (!touch.matches) input.focus({ preventScroll: true }); });
      return b;
    }));
  }
  drawTips();
  document.addEventListener('langchange', drawTips);

  let started = false;
  function open() {
    if (dlg.open) return;
    dlg.show();
    if (!started) {
      started = true;
      print([['faint', T().welcome]]);
      run('neofetch');
    }
    if (!touch.matches) input.focus({ preventScroll: true }); else dlg.focus({ preventScroll: true });
    body.scrollTop = body.scrollHeight;
  }
  function close() {
    dlg.close();
    if (openBtn && dlg.contains(document.activeElement)) openBtn.focus({ preventScroll: true });
  }

  dlg.querySelector('.term-close').addEventListener('click', close);

  if (openBtn) {
    openBtn.hidden = false;
    openBtn.addEventListener('click', open);
  }

  document.addEventListener('keydown', e => {
    if (e.defaultPrevented) return;
    const tgt = e.target;
    if (dlg.open) {
      // Esc chiude sempre; ~ solo se non si sta scrivendo un comando
      if (e.key === 'Escape' || ((e.key === '~' || e.key === '`') && !(tgt === input && input.value))) { e.preventDefault(); close(); }
      return;
    }
    if (tgt && (tgt.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tgt.tagName))) return;
    const tilde = e.key === '~';
    const backquote = e.code === 'Backquote' && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (tilde || backquote) { e.preventDefault(); open(); }
  });
})();
