/* i18n condiviso + boot (lang switch, reveal, anno) — zero build step */
(function () {
  const I18N = {
    it: {
      // --- hero / chooser ---
      'chef.kicker': 'di giorno',
      'chef.title': 'Chef',
      'chef.tagline': "Cerco lavoro come chef a Copenaghen. Le mie specialità sono la pasta fresca fatta a mano e la griglia a carbone Josper.",
      'chef.cta': "Il mio percorso",
      'dev.kicker': '// di notte',
      'dev.title': 'Dev',
      'dev.tagline': "Nel tempo libero sviluppo software per la domotica. A casa uso Home Assistant e Docker per collegare sensori, luci e servizi.",
      'dev.cta': './progetti',
      'hero.sub': 'chef di professione · dev per passione',
      // --- nav ---
      'nav.home': '← Home',
      'nav.tochef': 'Chef →',
      'nav.todev': 'Dev →',
      // --- chef page ---
      'chef.s.kicker': 'La cucina',
      'chef.s.title': "Dieci anni in cucina",
      'chef.s.lead': "Mi sono laureato in Arti Culinarie al Cordon Bleu di Firenze. Ho lavorato in ristoranti di alta cucina, hotel a cinque stelle e resort in Italia, nel Regno Unito e in Danimarca.",
      'chef.t1': "Ho lavorato agli antipasti, ai primi e ai secondi. Preparavo pasta fresca toscana e cuocevo carne, pesce e verdure alla griglia Josper.",
      'chef.t2': "Gestivo i primi per la mezza pensione e il servizio alla carta. Aiutavo anche con antipasti, dolci, buffet e banchetti.",
      'chef.t3': "Ho lavorato come capo partita e turnante nel resort.",
      'chef.momentum': 'Cuoco al Momentum Wellness Bio-Resort di Selinunte.',
      'chef.t4': "Sous chef in una cucina italiana a Birmingham.",
      'chef.t5': "Gestivo la cucina, preparavo i menù e coordinavo la brigata.",
      'chef.t5b': "Capo partita per antipasti e secondi di pesce.",
      'chef.r5b': "Cuoco",
      'chef.t6': "Cuoco nella cucina di un hotel a cinque stelle a Roma.",
      'chef.r6': 'Cuoco',
      // --- tagliere delle comande ---
      'chef.board.school': 'Scuola',
      'chef.board.since': 'DAL 2016',
      'chef.board.hint': 'Scorri',
      'chef.city.firenze': 'Firenze',
      'chef.city.roma': 'Roma',
      'chef.edu.role': 'Laurea in Arti Culinarie',
      'chef.edu.place': 'Accademia Italiana di Cucina “Cordon Bleu”',
      'chef.edu.ticket': 'EQF 6, accreditata EABHES. Masterclass con chef stellati, gastronomia molecolare, lievito madre, pasticceria e cioccolateria.',
      'chef.contact.title': 'Contatti',
      'chef.contact.text': "Cerchi uno chef per la tua brigata? Scrivimi per parlare della posizione e del servizio.",
      'chef.spec.title': 'Specialità',
      'chef.c1': 'Pasta fresca', 'chef.c2': 'Griglia Josper', 'chef.c3': 'Fine dining',
      'chef.c4': 'Gastronomia molecolare', 'chef.c5': 'Lievito madre', 'chef.c6': 'HACCP',
      'chef.ig': 'I piatti su Instagram',
      'chef.plates.kicker': 'Dal pass',
      'chef.plates.title': "I piatti",
      'chef.plates.lead': "Dalla scuola di cucina al servizio al ristorante, ho raccolto qui 18 dei miei piatti. Seleziona una foto per ingrandirla.",
      'chef.behind.title': 'Dietro le quinte',
      'chef.behind.lead': "Tre video di preparazione, dal taglio della carne alla sfilettatura del pesce.",
      'chef.v1': "Sezionare una mezzena di maiale",
      'chef.v2': 'Dal cosciotto allo spezzatino',
      'chef.v3': 'Sfilettare un pesce intero',
      'chef.plate.alt': 'Un piatto di Giovanni La Cascia',
      'chef.clip.play': 'Riproduci',
      'chef.clip.pause': 'Metti in pausa',
      'chef.lb.close': 'Chiudi',
      'chef.lb.prev': 'Foto precedente',
      'chef.lb.next': 'Foto successiva',
      // --- dev page ---
      'dev.s.title': 'Homelab, domotica e open source',
      'dev.s.lead': "Ho iniziato con un Raspberry Pi. Oggi il mio laboratorio gira su un mini PC Intel N150, dove provo i progetti che sviluppo nel tempo libero.",
      'dev.p1': "Con d2ha controllo i container Docker dal browser e li collego a Home Assistant tramite MQTT Discovery. È il progetto principale di Arborae.",
      'dev.p2': "Ho fondato Arborae con Baldo per sviluppare e documentare insieme progetti open source.",
      'dev.gym': "Una piattaforma per gestire la palestra sul proprio server, con app web, bot Telegram, assistente IA e raccolta automatica dei dati. Licenza PolyForm Noncommercial 1.0.0.",
      'dev.floor3d': "La mia versione di floor3d-card per Home Assistant mostra la casa in 3D con luce solare, ombre, animazioni e colori che cambiano al variare dei sensori.",
      'dev.site': 'Sito',
      'dev.more.title': 'Altri progetti',
      'dev.more.lead': "Qui trovi i miei repository pubblici contrassegnati con il tag showcase su GitHub.",
      'dev.more.filters.label': 'Filtra gli altri progetti per categoria',
      'dev.more.all': 'Tutti',
      'dev.more.live': 'Live',
      'dev.more.repo': 'Repo',
      'dev.more.loading': 'Caricamento progetti…',
      'dev.more.no_desc': 'Nessuna descrizione disponibile.',
      'dev.more.empty.title': 'Nessun progetto trovato',
      'dev.more.empty.desc': 'Ogni repository pubblico contrassegnato con il topic showcase comparirà qui automaticamente.',
      'dev.more.error': 'Impossibile caricare i progetti in questo momento.',
      'dev.cat.Gaming': 'Giochi',
      'dev.term.open': 'apri il terminale',
      'dev.term.title': 'Terminale',
      'dev.term.close': 'Chiudi il terminale',
      'dev.term.input': 'Comando',
      'dev.lab.title': "Come funziona la mia casa",
      'dev.lab.lead': "Scorri per seguire i messaggi MQTT dal mini PC ai servizi di casa e vedere come funzionano le automazioni.",
      'dev.lab.s1.t': 'Il mini PC',
      'dev.lab.s1': 'Un Intel N150 acceso giorno e notte, con ogni servizio nel suo container Docker. Tutto è partito da un Raspberry Pi.',
      'dev.lab.s2': "Home Assistant legge i sensori, controlla le luci e avvia le automazioni.",
      'dev.lab.s3.t': 'Broker MQTT',
      'dev.lab.s3': "Il broker riceve i messaggi e li inoltra ai servizi iscritti all’argomento corrispondente.",
      'dev.lab.s4': "Con d2ha, Home Assistant rileva i container Docker via MQTT. Dalla dashboard posso controllare i consumi, avviare i container e fermarli.",
      'dev.lab.s5': "Sul PC Windows vedo le notifiche di casa anche mentre uso altre applicazioni.",
      'dev.lab.s6': "Nella dashboard di Home Assistant i colori delle stanze cambiano in base ai dati dei sensori.",
      'dev.lab.s7.t': 'Traefik e il tunnel',
      'dev.lab.s7': 'Il tunnel Cloudflare porta i servizi fuori casa senza aprire porte sul router. Traefik smista ogni richiesta al container giusto, Nextcloud compreso.',
      'dev.lab.s8': 'Pi-hole filtra pubblicità e tracker per tutta la rete di casa. WireGuard è la VPN per rientrare quando sono fuori.',
      'dev.lab.dots': 'Passi della mappa',
      'dev.lab.step': 'Passo',
      'dev.lab.n.floor': 'la casa in 3D',
      'dev.lab.n.net': 'tunnel Cloudflare',
      'dev.lab.n.nextcloud': 'i file di casa',
      'dev.lab.n.pihole': 'filtro DNS',
      'dev.lab.n.ha': 'il cervello',
      'dev.lab.n.mqtt.t': 'Broker MQTT',
      'dev.lab.n.mqtt': 'il postino',
      'dev.lab.n.casa.t': 'Casa',
      'dev.lab.n.casa': 'sensori e luci',
      'dev.lab.n.rpi': 'dov’è iniziato',
      'dev.casa.aria': 'Casa in 3D di notte, vista dall’alto: cucina, soggiorno, camera e studio con il mini PC. Scorrendo si accende e mostra come viaggiano i dati.',
      'dev.casa.live': '● dal vivo',
      'dev.casa.note': 'Casa e valori sono d’esempio.',
      'dev.casa.tap': 'Tocca una stanza per accendere o spegnere la luce.',
      'dev.casa.drag': 'Trascina di lato per girarci intorno.',
      'dev.casa.r.cucina': 'cucina',
      'dev.casa.r.soggiorno': 'soggiorno',
      'dev.casa.r.camera': 'camera',
      'dev.casa.r.studio': 'studio',
      'dev.casa.m1': 'casa/cucina/temperatura 23.1',
      'dev.casa.m2': 'casa/soggiorno/presenza on',
      'dev.casa.m3': 'casa/camera/umidita 48',
      'dev.casa.m4': 'casa/finestra chiusa',
      'dev.casa.on': 'attivo',
      'dev.casa.restart': 'riavvio…',
      'dev.casa.d2ha': 'pubblica su MQTT',
      'dev.casa.blocked': 'pubblicità bloccata',
      'dev.casa.phone': 'telefono',
      'dev.casa.away': 'fuori casa',
      'dev.casa.toast1': 'Lavatrice finita',
      'dev.casa.toast2': 'Puoi stendere',
      'dev.casa.fromterm': 'dal terminale',
      'dev.casa.dec': ',',
      'dev.st.title': 'Un anno di commit',
      'dev.st.tip': 'tocca un palazzo per i numeri',
      'dev.st.lead': 'I numeri del mio profilo GitHub, aggiornati ogni giorno. Ogni palazzo è una settimana: più contributi, più piani.',
      'dev.st.total': 'contributi dal {y}',
      'dev.st.year': 'nel {y}',
      'dev.st.streak': 'giorni di fila, il record',
      'dev.st.repos': 'repository pubblici',
      'dev.st.langs': 'Linguaggi',
      'dev.st.other': 'Altri',
      'dev.st.weekly': 'contributi negli ultimi 12 mesi',
      'dev.st.updated': 'aggiornato il {d}',
      'dev.st.profile': 'profilo GitHub',
      'dev.st.bar': '{d}: {n} contributi',
      'dev.st.aria': 'Contributi a settimana negli ultimi 12 mesi: {n} in totale.',
      // --- footer / meta ---
      '_meta.title.home': 'Giovanni La Cascia — Chef & Dev',
      '_meta.title.chef': 'Giovanni La Cascia — Chef',
      '_meta.title.dev': 'Giovanni La Cascia — Dev',
      '_meta.desc.home': "Giovanni La Cascia, chef a Copenaghen con la passione per la domotica e il software open source.",
      '_meta.desc.chef': "Giovanni La Cascia cerca lavoro come chef a Copenaghen. Esperienze e piatti. CV in inglese su richiesta.",
      '_meta.desc.dev': 'I progetti di Giovanni La Cascia: homelab, domotica e software open source.'
    },
    en: {
      'chef.kicker': 'by day',
      'chef.title': 'Chef',
      'chef.tagline': "I’m looking for a chef position in Copenhagen. I specialise in handmade pasta and cooking over charcoal on a Josper grill.",
      'chef.cta': "My culinary journey",
      'dev.kicker': '// by night',
      'dev.title': 'Dev',
      'dev.tagline': "I build home automation software in my spare time. I use Home Assistant and Docker to connect sensors, lights and services at home.",
      'dev.cta': './projects',
      'hero.sub': 'chef by trade · dev by passion',
      'nav.home': '← Home',
      'nav.tochef': 'Chef →',
      'nav.todev': 'Dev →',
      'chef.s.kicker': 'The kitchen',
      'chef.s.title': "Ten years in the kitchen",
      'chef.s.lead': "I earned my degree in Culinary Arts at Cordon Bleu in Florence. I’ve worked in fine dining restaurants, five-star hotels and resorts in Italy, the UK and Denmark.",
      'chef.t1': "I worked across starters, pasta and mains. I made fresh Tuscan pasta and cooked meat, fish and vegetables on the Josper grill.",
      'chef.t2': "I ran the pasta and risotto station for half-board and à la carte guests and helped with starters, desserts, buffets and banquets.",
      'chef.t3': "I worked as a chef de partie and covered other stations as a tournant at the resort.",
      'chef.momentum': 'Cook at Momentum Wellness Bio-Resort in Selinunte.',
      'chef.t4': "Sous chef in an Italian kitchen in Birmingham.",
      'chef.t5': "I ran the kitchen, planned menus and led the team.",
      'chef.t5b': "In charge of starters and fish main courses.",
      'chef.r5b': "Cook",
      'chef.t6': "Cook in a five-star hotel kitchen in Rome.",
      'chef.r6': 'Cook',
      'chef.board.school': 'School',
      'chef.board.since': 'SINCE 2016',
      'chef.board.hint': 'Scroll',
      'chef.city.firenze': 'Florence',
      'chef.city.roma': 'Rome',
      'chef.edu.role': 'Bachelor’s in Culinary Arts',
      'chef.edu.place': 'Italian Culinary Academy “Cordon Bleu”',
      'chef.edu.ticket': 'EQF 6, EABHES accredited. Masterclasses with Michelin-starred chefs, molecular gastronomy, sourdough, pastry and artisanal chocolate.',
      'chef.contact.title': 'Contact',
      'chef.contact.text': "Looking for a chef to join your team? Email me to discuss the role and how your kitchen runs.",
      'chef.spec.title': 'Specialities',
      'chef.c1': 'Fresh pasta', 'chef.c2': 'Josper grill', 'chef.c3': 'Fine dining',
      'chef.c4': 'Molecular gastronomy', 'chef.c5': 'Sourdough', 'chef.c6': 'HACCP',
      'chef.ig': 'My dishes on Instagram',
      'chef.plates.kicker': 'From the pass',
      'chef.plates.title': "My dishes",
      'chef.plates.lead': "These 18 dishes span my time at culinary school and in restaurant kitchens. Select a photo for a closer look.",
      'chef.behind.title': 'Behind the scenes',
      'chef.behind.lead': "Three prep videos covering butchery and fish filleting.",
      'chef.v1': "Breaking down a side of pork",
      'chef.v2': 'From leg to stew',
      'chef.v3': 'Filleting a whole fish',
      'chef.plate.alt': 'A dish by Giovanni La Cascia',
      'chef.clip.play': 'Play',
      'chef.clip.pause': 'Pause',
      'chef.lb.close': 'Close',
      'chef.lb.prev': 'Previous photo',
      'chef.lb.next': 'Next photo',
      'dev.s.title': 'Homelab, home automation & open source',
      'dev.s.lead': "I started with a Raspberry Pi. Today my homelab runs on an Intel N150 mini PC, where I test the projects I build in my spare time.",
      'dev.p1': "I use d2ha to manage Docker containers in a browser and connect them to Home Assistant through MQTT Discovery. It’s Arborae’s flagship project.",
      'dev.p2': "Baldo and I founded Arborae to build and document open-source projects together.",
      'dev.gym': "A self-hosted gym management platform with a web app, a Telegram bot, an AI assistant and automated data collection. Licensed under PolyForm Noncommercial 1.0.0.",
      'dev.floor3d': "My fork of floor3d-card for Home Assistant shows a 3D model of the home with sunlight, shadows, animations and colours that change with sensor readings.",
      'dev.site': 'Website',
      'dev.more.title': 'More projects',
      'dev.more.lead': "These are my public GitHub repositories tagged with the showcase topic.",
      'dev.more.filters.label': 'Filter more projects by category',
      'dev.more.all': 'All',
      'dev.more.live': 'Live',
      'dev.more.repo': 'Repo',
      'dev.more.loading': 'Loading projects…',
      'dev.more.no_desc': 'No description provided.',
      'dev.more.empty.title': 'No projects found',
      'dev.more.empty.desc': 'Every public repository tagged with the showcase topic will appear here automatically.',
      'dev.more.error': 'Unable to load projects right now.',
      'dev.cat.Gaming': 'Gaming',
      'dev.term.open': 'open the terminal',
      'dev.term.title': 'Terminal',
      'dev.term.close': 'Close the terminal',
      'dev.term.input': 'Command',
      'dev.lab.title': "How my smart home works",
      'dev.lab.lead': "Scroll to follow MQTT messages between the mini PC and the services that power my home automation.",
      'dev.lab.s1.t': 'The mini PC',
      'dev.lab.s1': 'An Intel N150 running day and night, with every service in its own Docker container. It all started on a Raspberry Pi.',
      'dev.lab.s2': "Home Assistant reads the sensors, controls the lights and triggers automations.",
      'dev.lab.s3.t': 'MQTT broker',
      'dev.lab.s3': "The broker receives each message and passes it on to services subscribed to that topic.",
      'dev.lab.s4': "With d2ha, Home Assistant discovers Docker containers via MQTT. I can check resource usage and start or stop containers from one dashboard.",
      'dev.lab.s5': "Home notifications appear on my Windows desktop, even when I’m using other apps.",
      'dev.lab.s6': "On the Home Assistant dashboard, each room changes colour as its sensor readings change.",
      'dev.lab.s7.t': 'Traefik and the tunnel',
      'dev.lab.s7': 'The Cloudflare tunnel takes the services outside the house without opening ports on the router. Traefik routes every request to the right container, Nextcloud included.',
      'dev.lab.s8': 'Pi-hole blocks ads and trackers for the whole home network. WireGuard is the VPN that gets me back in when I’m away.',
      'dev.lab.dots': 'Map steps',
      'dev.lab.step': 'Step',
      'dev.lab.n.floor': 'the house in 3D',
      'dev.lab.n.net': 'Cloudflare tunnel',
      'dev.lab.n.nextcloud': 'home files',
      'dev.lab.n.pihole': 'DNS filter',
      'dev.lab.n.ha': 'the brain',
      'dev.lab.n.mqtt.t': 'MQTT broker',
      'dev.lab.n.mqtt': 'the postman',
      'dev.lab.n.casa.t': 'Home',
      'dev.lab.n.casa': 'sensors and lights',
      'dev.lab.n.rpi': 'where it began',
      'dev.casa.aria': 'The house in 3D at night, seen from above: kitchen, living room, bedroom and study with the mini PC. As you scroll it lights up and shows how the data travels.',
      'dev.casa.live': '● live',
      'dev.casa.note': 'The house and its values are examples.',
      'dev.casa.tap': 'Tap a room to switch its light on or off.',
      'dev.casa.drag': 'Drag sideways to look around.',
      'dev.casa.r.cucina': 'kitchen',
      'dev.casa.r.soggiorno': 'living room',
      'dev.casa.r.camera': 'bedroom',
      'dev.casa.r.studio': 'study',
      'dev.casa.m1': 'home/kitchen/temperature 23.1',
      'dev.casa.m2': 'home/living/presence on',
      'dev.casa.m3': 'home/bedroom/humidity 48',
      'dev.casa.m4': 'home/window closed',
      'dev.casa.on': 'running',
      'dev.casa.restart': 'restarting…',
      'dev.casa.d2ha': 'publishes to MQTT',
      'dev.casa.blocked': 'ads blocked',
      'dev.casa.phone': 'phone',
      'dev.casa.away': 'away from home',
      'dev.casa.toast1': 'Laundry is done',
      'dev.casa.toast2': 'Time to hang it out',
      'dev.casa.fromterm': 'from the terminal',
      'dev.casa.dec': '.',
      'dev.st.title': 'A year of commits',
      'dev.st.tip': 'touch a building for its numbers',
      'dev.st.lead': 'The numbers from my GitHub profile, refreshed every day. Each building is a week: more contributions, more floors.',
      'dev.st.total': 'contributions since {y}',
      'dev.st.year': 'in {y}',
      'dev.st.streak': 'days in a row, my record',
      'dev.st.repos': 'public repositories',
      'dev.st.langs': 'Languages',
      'dev.st.other': 'Other',
      'dev.st.weekly': 'contributions in the last 12 months',
      'dev.st.updated': 'updated {d}',
      'dev.st.profile': 'GitHub profile',
      'dev.st.bar': '{d}: {n} contributions',
      'dev.st.aria': 'Contributions per week over the last 12 months: {n} in total.',
      '_meta.title.home': 'Giovanni La Cascia — Chef & Dev',
      '_meta.title.chef': 'Giovanni La Cascia — Chef',
      '_meta.title.dev': 'Giovanni La Cascia — Dev',
      '_meta.desc.home': "Giovanni La Cascia, a Copenhagen-based chef with a passion for home automation and open-source software.",
      '_meta.desc.chef': "Giovanni La Cascia is looking for a chef position in Copenhagen. Explore his experience and dishes. English CV available on request.",
      '_meta.desc.dev': 'Giovanni La Cascia’s projects: homelab, home automation and open-source software.'
    }
  };

  const HTML_KEYS = new Set([]);
  const getLang = () => (document.documentElement.lang === 'en' ? 'en' : 'it');
  const translate = key => {
    const dict = I18N[getLang()] || I18N.it;
    return key in dict ? dict[key] : (I18N.it[key] || key);
  };
  // per gli script di pagina che compongono testi al volo (es. Riproduci/Pausa)
  window.siteT = key => (I18N[getLang()] || I18N.it)[key];
  window.siteI18n = { getLang, t: translate };
  const PAGE = document.body.dataset.page || 'home';

  function setLang(lang) {
    const resolved = lang in I18N ? lang : 'it';
    const dict = I18N[resolved];
    document.documentElement.lang = resolved;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (!(key in dict)) return;
      if (HTML_KEYS.has(key)) el.innerHTML = dict[key];
      else el.textContent = dict[key];
    });
    // testi alternativi ed etichette per i lettori di schermo
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const key = el.getAttribute('data-i18n-alt');
      if (key in dict) el.setAttribute('alt', dict[key]);
    });
    document.querySelectorAll('[data-i18n-label]').forEach(el => {
      const key = el.getAttribute('data-i18n-label');
      if (key in dict) el.setAttribute('aria-label', dict[key]);
    });
    document.title = dict['_meta.title.' + PAGE];
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', dict['_meta.desc.' + PAGE]);
    const bIt = document.getElementById('lang-it');
    const bEn = document.getElementById('lang-en');
    if (bIt) bIt.classList.toggle('active', resolved === 'it');
    if (bEn) bEn.classList.toggle('active', resolved === 'en');
    try { localStorage.setItem('lang', resolved); } catch (e) { }
    // chi ha testi che cambiano misura (il tagliere della pagina Chef) si ricalcola
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: resolved } }));
    window.dispatchEvent(new CustomEvent('site:langchange', { detail: { lang: resolved } }));
  }

  const bIt = document.getElementById('lang-it');
  const bEn = document.getElementById('lang-en');
  if (bIt) bIt.addEventListener('click', () => setLang('it'));
  if (bEn) bEn.addEventListener('click', () => setLang('en'));

  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) { }
  if (saved === 'en') setLang('en');

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('visible'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(el => io.observe(el));
  }
})();
