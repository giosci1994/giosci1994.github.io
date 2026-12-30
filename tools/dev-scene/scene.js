/* Scena 3D della casa (pagina Dev): sorgente. Si compila in assets/dev-scene.js (comando nel README).
   Tutto dipende da `s`, la posizione nello scorrimento, un'unità per ogni passo della pagina:
   0-1 mini PC · 1-2 Home Assistant · 2-3 MQTT · 3-4 d2ha · 4-5 PC Windows ·
   5-6 Traefik e il tunnel · 6-7 Pi-hole e WireGuard · 7-8 gemello digitale (floor3d-card).
   La avvia assets/dev-3d.js; i testi arrivano da assets/i18n.js attraverso t(). */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const STEPS = 8;

export function start({ box: labBox, canvas, tagsEl, t: tr, onLost }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 120);

  /* ---------- utilità ---------- */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const win = (a, b, c, d, v) => ss(a, b, v) * (1 - ss(c, d, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const tex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.g = g;
    return t;
  };
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Raccoglie i pezzi fermi in poche mesh, così il telefono non fatica
  const compact = canvas.clientWidth <= 760;
  const bucket = { matte: [], gloss: [], wood: [] }, outline = [];
  function put(geo, color, x, y, z, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    if (o.rx) g.rotateX(o.rx); if (o.ry) g.rotateY(o.ry); if (o.rz) g.rotateZ(o.rz);
    g.translate(x, y, z);
    const c = new T.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3));
    bucket[o.wood ? 'wood' : o.gloss ? 'gloss' : 'matte'].push(g);
    if (o.line) outline.push(new T.EdgesGeometry(new T.BoxGeometry(...o.line)).translate(x, y, z));
  }
  // y = base del pezzo
  function box(color, x, y, z, w, h, d, r = 0.03, o = {}) {
    const g = r ? new RoundedBoxGeometry(w, h, d, compact || r <= .02 ? 1 : 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)) : new T.BoxGeometry(w, h, d);
    put(g, color, x, y + h / 2, z, o.edge ? { ...o, line: [w, h, d] } : o);
  }
  const cyl = (color, x, y, z, r1, r2, h, o = {}) => put(new T.CylinderGeometry(r1, r2, h, compact && r1<.15 ? 12 : 24), color, x, y + h / 2, z, o);
  const E = { edge: 1 };

  /* ---------- casa ---------- */
  const WALL = '#c4ccc2', LOW = 0.95, HI = 2.7;
  box('#1a2422', 0, -0.42, 0, 10.7, 0.4, 7.7, 0.12, E);
  box('#22302d', 0, -0.62, 0, 10.2, 0.2, 7.2, 0.08);
  // pavimenti: cucina a piastrelle, il resto a doghe
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++)
    box((i + j) % 2 ? '#9fb0aa' : '#5f726c', -4.78 + i * 0.46, -0.02, -3.24 + j * 0.5, 0.445, 0.03, 0.485, 0);
  const planks = (x0, x1, z0, z1, tones) => {
    for (let z = z0 + 0.12; z < z1; z += 0.24) for (let x = x0 - rnd() * 1.2; x < x1; x += 1.5) {
      const a = Math.max(x, x0), b = Math.min(x + 1.485, x1); if (b - a < 0.05) continue;
      box(tones[Math.floor(rnd() * tones.length)], (a + b) / 2, -0.02, z, b - a, 0.03, 0.228, 0, {wood:true});
    }
  };
  planks(-0.85, 5, -3.5, 0, ['#6b4f3a', '#745640', '#624733']);
  planks(-5, 1.2, 0, 3.5, ['#9a7350', '#a47c57', '#8f6a49']);
  planks(1.2, 5, 0, 3.5, ['#80634d', '#8a6b53', '#775b46']);
  // muri: alti dietro, bassi davanti, così si vede dentro
  const wall = (x, z, w, d, h) => box(WALL, x, 0, z, w, h, d, 0.02, E);
  wall(-3.95, -3.56, 2.1, 0.14, HI); wall(-1.6, -3.56, 0.4, 0.14, HI); // finestra cucina fra i due
  box(WALL, -2.35, 0, -3.56, 1.1, 1.15, 0.14, 0.01); box(WALL, -2.35, 2.2, -3.56, 1.1, 0.5, 0.14, 0.01);
  wall(1.8, -3.56, 6.4, 0.14, HI);
  wall(-5.06, -2.4, 0.14, 2.3, HI); wall(-5.06, 2.55, 0.14, 1.9, HI);
  box(WALL, -5.06, 0, 0.2, 0.14, 0.7, 2.9, 0.01); box(WALL, -5.06, 2.25, 0.2, 0.14, 0.45, 2.9, 0.01);
  box('#dfe8e5', -5.06, 0.7, 0.2, 0.18, 0.05, 2.9, 0.01); box('#dfe8e5', -5.06, 0.7, 0.2, 0.08, 1.55, 0.05, 0.01);
  box('#dfe8e5', -2.35, 1.13, -3.56, 1.16, 0.05, 0.2, 0.01); box('#dfe8e5', -2.35, 1.15, -3.56, 0.04, 1.05, 0.06, 0.01);
  wall(-0.85, -2.5, 0.1, 2.0, LOW); wall(-0.85, -0.2, 0.1, 0.4, LOW);
  wall(-3.6, 0, 2.8, 0.1, LOW); wall(-0.6, 0, 0.6, 0.1, LOW); wall(2.9, 0, 4.1, 0.1, LOW);
  wall(1.2, 2.6, 0.1, 1.8, LOW); wall(1.2, 0.2, 0.1, 0.4, LOW);
  wall(5.06, 0, 0.14, 7.1, 0.28); wall(-3.2, 3.56, 3.7, 0.14, 0.28); wall(2.6, 3.56, 4.9, 0.14, 0.28);
  box('#3c4b47', -0.6, -0.4, 4.0, 1.3, 0.2, 0.7, 0.05); // gradino d'ingresso

  /* cucina: qui ci lavora un cuoco */
  box('#23413b', -3.2, 0, -3.13, 3.4, 0.86, 0.68, 0.03, E); box('#d6ddd9', -3.2, 0.86, -3.12, 3.46, 0.07, 0.74, 0.02);
  for (let i = 0; i < 5; i++) { box('#2d5149', -4.55 + i * 0.68, 0.08, -2.78, 0.62, 0.72, 0.03, 0.01); box('#d9a95e', -4.55 + i * 0.68, 0.7, -2.76, 0.22, 0.03, 0.03, 0.01); }
  box('#0c1211', -3.75, 0.93, -3.1, 0.85, 0.02, 0.56, 0.01, { gloss: 1 });
  cyl('#c46b3c', -3.95, 0.95, -3.12, 0.17, 0.16, 0.17, { gloss: 1 }); cyl('#3d2414', -3.95, 1.1, -3.12, 0.15, 0.15, 0.025);
  box('#c9d2cf', -3.95, 1.06, -2.86, 0.04, 0.03, 0.26, 0.01, { gloss: 1 });
  cyl('#1c2423', -3.52, 0.95, -3.05, 0.2, 0.16, 0.06, { gloss: 1 }); box('#1c2423', -3.3, 0.99, -2.84, 0.05, 0.03, 0.32, 0.01, { ry: 0.7 });
  box('#b8c3bf', -3.75, 1.9, -3.25, 0.95, 0.14, 0.5, 0.03, { gloss: 1 }); box('#b8c3bf', -3.75, 2.04, -3.35, 0.34, 0.66, 0.28, 0.02, { gloss: 1 });
  box('#a8804f', -2.5, 0.93, -3.02, 0.52, 0.04, 0.34, 0.02);
  for (const [x, z, c] of [[-2.62, -3.0, '#d8412f'], [-2.46, -3.09, '#d8412f'], [-2.38, -2.95, '#5a8f3c']]) put(new T.SphereGeometry(0.065, 14, 10), c, x, 1.03, z);
  box('#dce4e1', -4.62, 0, -2.0, 0.72, 1.95, 0.78, 0.05, E); box('#7b8a86', -4.24, 1.0, -2.28, 0.03, 0.7, 0.04, 0.01);
  box('#8b6442', -2.3, 0.84, -1.35, 1.7, 0.07, 0.85, 0.03, E); box('#23413b', -2.3, 0, -1.35, 1.45, 0.84, 0.62, 0.03);
  for (const x of [-2.75, -1.9]) { cyl('#a47c57', x, 0.58, -0.7, 0.19, 0.19, 0.05); for (const a of [0, 2.1, 4.2]) cyl('#2b3634', x + Math.cos(a) * 0.12, 0, -0.7 + Math.sin(a) * 0.12, 0.018, 0.018, 0.58); }
  cyl('#eef4f2', -2.55, 0.91, -1.35, 0.21, 0.14, 0.025); cyl('#eef4f2', -1.95, 0.91, -1.3, 0.21, 0.14, 0.025); cyl('#d9a95e', -1.95, 0.935, -1.3, 0.1, 0.12, 0.03);

  /* studio */
  box('#8b6442', 0.5, 0.74, -3.0, 2.1, 0.06, 0.86, 0.02, E);
  for (const x of [-0.45, 1.45]) box('#1a2321', x, 0, -3.0, 0.06, 0.74, 0.7, 0.01);
  cyl('#1a2321', 0.5, 0.8, -3.14, 0.2, 0.22, 0.025); box('#1a2321', 0.5, 0.8, -3.2, 0.08, 0.36, 0.05, 0.01);
  box('#111817', 0.5, 1.08, -3.15, 1.46, 0.86, 0.06, 0.03, { gloss: 1 });
  box('#dfe6e3', 0.42, 0.8, -2.78, 0.62, 0.025, 0.2, 0.01); box('#dfe6e3', 0.92, 0.8, -2.78, 0.09, 0.03, 0.14, 0.012);
  cyl('#d9a95e', 1.32, 0.8, -2.82, 0.06, 0.05, 0.12);
  cyl('#1a2321', -0.15, 0.04, -2.0, 0.3, 0.32, 0.05); cyl('#1a2321', -0.15, 0.05, -2.0, 0.03, 0.03, 0.4);
  box('#2d5149', -0.15, 0.44, -2.0, 0.6, 0.11, 0.58, 0.05); box('#2d5149', -0.15, 0.6, -1.71, 0.56, 0.68, 0.09, 0.045);
  box('#4a3627', 3.35, 0, -3.02, 2.9, 0.74, 0.88, 0.02, E); box('#8b6442', 3.35, 0.74, -3.02, 3.0, 0.05, 0.94, 0.02);
  for (let i = 0; i < 3; i++) { box('#5b4431', 2.4 + i * 0.95, 0.08, -2.57, 0.89, 0.58, 0.03, 0.01); box('#d9a95e', 2.4 + i * 0.95, 0.54, -2.54, 0.2, 0.03, 0.03, 0.01); }
  // Raspberry Pi, da dove è partito tutto
  box('#1f6b45', 4.42, 0.8, -2.85, 0.44, 0.02, 0.3, 0.005); box('#0c1211', 4.38, 0.82, -2.86, 0.1, 0.025, 0.1, 0.004); box('#b8c3bf', 4.58, 0.82, -2.93, 0.13, 0.08, 0.09, 0.005, { gloss: 1 }); box('#b8c3bf', 4.58, 0.82, -2.8, 0.13, 0.08, 0.09, 0.005, { gloss: 1 }); box('#d9a95e', 4.36, 0.82, -2.985, 0.26, 0.03, 0.03, 0.002);
  cyl('#c98a63', 4.55, 0, -0.6, 0.24, 0.18, 0.36);
  for (let i = 0; i < 9; i++) put(new T.SphereGeometry(0.2, 10, 8).scale(0.45, 1.7, 0.45), i % 2 ? '#2f7d58' : '#3d966b', 4.55 + Math.cos(i * 0.7) * 0.2, 0.72 + (i % 3) * 0.12, -0.6 + Math.sin(i * 0.7) * 0.2, { rz: 0 });

  /* soggiorno */
  box('#1f3d38', -1.9, 0.0, 1.85, 2.6, 0.02, 1.9, 0.01); box('#2d5149', -1.9, 0.012, 1.85, 2.35, 0.02, 1.65, 0.01);
  box('#c98f4e', -3.95, 0.1, 1.8, 0.95, 0.32, 2.3, 0.1, E); box('#b87f41', -4.35, 0.3, 1.8, 0.28, 0.58, 2.3, 0.1);
  for (const z of [0.72, 2.88]) box('#b87f41', -3.95, 0.2, z, 0.95, 0.44, 0.24, 0.09);
  for (const z of [1.35, 2.25]) box('#d9a15f', -3.86, 0.4, z, 0.78, 0.14, 0.86, 0.06);
  box('#2f8f83', -4.1, 0.55, 2.45, 0.16, 0.38, 0.4, 0.07, { rz: 0 });
  box('#8b6442', -2.15, 0.26, 1.85, 0.72, 0.06, 1.15, 0.03, E); for (const [x, z] of [[-2.42, 1.4], [-1.88, 1.4], [-2.42, 2.3], [-1.88, 2.3]]) box('#2b3634', x, 0, z, 0.04, 0.27, 0.04, 0);
  box('#eef4f2', -2.2, 0.32, 1.65, 0.24, 0.03, 0.32, 0.005); cyl('#5fb3a6', -2.05, 0.32, 2.15, 0.055, 0.045, 0.1);
  box('#4a3627', 0.85, 0, 1.5, 0.4, 0.42, 1.35, 0.02); box('#0c1211', 0.95, 0.46, 1.5, 0.06, 0.74, 1.25, 0.02, { gloss: 1 });
  cyl('#1a2321', -4.6, 0, 0.42, 0.16, 0.18, 0.03); cyl('#1a2321', -4.6, 0, 0.42, 0.018, 0.018, 1.5);

  /* camera */
  box('#4a3627', 3.3, 0.08, 2.1, 2.45, 0.24, 1.9, 0.04, E); box('#e4ebe8', 3.32, 0.3, 2.1, 2.3, 0.2, 1.8, 0.08); box('#2f8f83', 2.95, 0.34, 2.1, 1.62, 0.2, 1.88, 0.08); box('#38a294', 3.68, 0.4, 2.1, 0.24, 0.16, 1.88, 0.06);
  box('#5b4431', 4.62, 0.1, 2.1, 0.12, 0.95, 1.95, 0.04); for (const z of [1.65, 2.55]) box('#f4f7f6', 4.22, 0.48, z, 0.4, 0.14, 0.66, 0.07);
  box('#8b6442', 4.45, 0, 0.72, 0.5, 0.46, 0.46, 0.03, E); cyl('#d9a95e', 4.45, 0.46, 0.72, 0.05, 0.08, 0.18);
  box('#5b4431', 2.3, 0, 0.36, 1.5, 1.05, 0.5, 0.03, E); for (let i = 0; i < 3; i++) box('#6d5440', 2.3, 0.06 + i * 0.33, 0.62, 1.4, 0.3, 0.03, 0.01);

  // Arredi in scala. Geometrie fisse aggregate con il resto della stanza.
  const ledStrips = [];
  function strip(x,y,z,w,h,d,shade) {
    const g = new T.BoxGeometry(w,h,d).toNonIndexed().translate(x,y,z);
    const c = new T.Color(shade);
    const a = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3),3);
    for(let i=0;i<a.count;i++) a.setXYZ(i,c.r,c.g,c.b);
    g.setAttribute('color',a);
    ledStrips.push(g);
  }
  // Sottobase sospesa e battiscopa.
  strip(0,-.432,0,10.24,.019,7.24,'#36968a');
  box('#88624a',0,.02,-3.472,10,.095,.032,0);
  box('#88624a',-4.98,.02,0,.03,.095,7,0);
  // Pannello fonoassorbente e profili in ottone dietro la scrivania.
  box('#1c2429',2.03,0,-3.47,5.86,2.69,.035,0);
  for(let n=0;n<49;n++){
    box(n%3===0?'#976a46':'#785339',-.83+n*.119,.07,-3.425,.078,2.62,.052,0);
  }
  strip(2.04,2.61,-3.385,5.76,.022,.024,'#ffd3a0');
  strip(.5,.8,-3.385,2,.014,.024,'#63ceff');
  strip(3.35,.8,-3.385,2.98,.014,.024,'#88fce9');
  // Mensole, riviste e ceramiche.
  function books(x,y,z,count){
    const tones=['#39656b','#ca703f','#e3c194','#5b7771','#a14531','#99643e'];
    for(let n=0;n<count;n++){
      const h=.24+rnd()*.12;
      box(tones[n%6],x+n*.069,y,z,.063,h,.19,0);
      box('#dfc397',x+n*.069,y+h*.68,z+.096,.05,.011,.003,0);
    }
  }
  box('#273733',.32,2.19,-3.28,1.97,.055,.32,.01);
  books(-.54,2.245,-3.26,7);
  box('#be8852',2.28,1.08,.32,1.58,.045,.58,.012);
  books(1.69,1.125,.36,5);
  // Foglie, terriccio e vasi in gres.
  function plant(x,y,z,scale,col){
    const h=.31*scale;
    cyl(col,x,y,z,.225*scale,.16*scale,h);
    cyl('#312821',x,y+h,z,.207*scale,.203*scale,.012);
    for(let n=0;n<11;n++){
      const a=n*2.4, l=.17+.16*rnd(), offset=.15*n/11;
      const geo=new T.SphereGeometry(1,7,5).scale(.077*scale,l*scale,.033*scale)
        .rotateZ(-.22-.92*n/11).rotateY(a);
      put(geo,['#488364','#256d53','#71a865'][n%3],x+offset*scale*Math.cos(a),
          y+h+(.21-.011*n)*scale,z-offset*scale*Math.sin(a));
    }
  }
  plant(.98,2.245,-3.25,.51,'#e5e3d1');
  plant(2.9,1.125,.31,.64,'#c57648');
  plant(-4.33,.012,3.16,1.3,'#ebd3a6');
  plant(-1.76,.93,-3.12,.62,'#d7a47f');
  plant(1.84,.012,-.57,.96,'#ce8662');
  // Porte e contatti dorati della scheda di sviluppo accanto al mini PC.
  for(let n=0;n<11;n++){
    box('#e4bf64',4.246+n*.023,.848,-2.985,.009,.031,.009,0,{gloss:1});
  }
  for(const z of [-2.8,-2.93]){
    box('#102228',4.648,.83,z,.009,.054,.072,0);
    box('#268896',4.655,.857,z,.01,.011,.061,0);
  }
  for(const x of [4.23,4.6])for(const z of [-2.73,-2.966]){
    cyl('#b49b69',x,.821,z,.018,.018,.004,{gloss:1});
  }
  // Casse acustiche e tastiera.
  for(const x of [-.35,1.36]){
    box('#141c20',x,.805,-3.15,.18,.3,.2,.018);
    for(const [yy,r] of [[.895,.06],[1.038,.036]]){
      put(new T.CylinderGeometry(r,r,.017,16),'#a8926e',x,yy,-3.047,{rx:Math.PI/2});
      put(new T.CylinderGeometry(r*.81,r*.81,.017,16),'#172323',x,yy,-3.038,{rx:Math.PI/2});
    }
  }
  box('#173031',.56,.801,-2.81,1.23,.006,.39,0);
  for(let row=0;row<4;row++)for(let col=0;col<13;col++){
    box(row===3 && col===12?'#db8156':'#465054',.15+.045*col,.826,-2.85+.046*row,.039,.006,.036,0);
  }
  // Poltrona con braccioli.
  for(const x of [-.48,.18]){
    box('#171f22',x,.37,-2,.036,.33,.06,0);
    box('#905737',x,.7,-2,.068,.046,.33,.015);
  }
  // Veneziane e tende.
  for(const z of [-1.12,1.27])for(let n=0;n<5;n++){
    box(n%2?'#918877':'#d7c6a9',-4.89+n%2*.035,.1,z+n*.079,.093,2.32,.08,.008);
  }
  for(let n=0;n<4;n++)box('#d8cabc',-2.35,2.11-.073*n,-3.48,1.11,.018,.1,0);
  // Piastrelle smaltate e mensola delle spezie.
  for(let j=0;j<3;j++)for(let n=0;n<9;n++){
    box((j+n)%3?'#3d8176':'#5c9985',-4.68+n*.19,.965+j*.145,-3.473,.181,.137,.03,0,{gloss:1});
  }
  box('#a06f45',-3.78,1.46,-3.395,1.54,.04,.16,0);
  for(let n=0;n<6;n++){
    const x=-4.38+.139*n;
    cyl(n%2?'#a56231':'#ddd6b3',x,1.5,-3.38,.05,.055,.132);
    cyl('#c08d53',x,1.632,-3.38,.053,.053,.026,{gloss:1});
  }
  strip(-3.76,1.89,-3.06,.83,.021,.12,'#ffc68c');
  // Ottone spazzolato e dessert.
  cyl('#c78741',-2.3,1.974,-1.35,.078,.36,.225,{gloss:1});
  cyl('#b57335',-2.3,2.199,-1.35,.04,.04,.095,{gloss:1});
  for(const x of [-2.82,-2.27,-1.67])box('#c7beb0',x,.914,-1.35,.028,.012,.27,0,{gloss:1});
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    put(new T.SphereGeometry(.044,8,7),i%2?'#b83621':'#f39b45',-2.55+.078*Math.cos(a),.969,-1.35+.078*Math.sin(a));
  }
  // Legno e tessuti.
  for(let i=0;i<13;i++)box('#bc895e',4.538,.21,1.213+i*.148,.058,.79,.119,.012);
  box('#b75d38',2.38,.538,2.1,.38,.037,1.9,.016);
  for(const x of [2.235,2.275,2.493,2.533])box('#ffd093',x,.576,2.1,.013,.004,1.87,0);
  for(const z of [1.32,1.64,1.96,2.28,2.6,2.92])box('#2b7569',3.015,.54,z,1.14,.005,.012,0);
  for(const [x,z,r] of [[-1.42,2.13,.42],[-1.42,1.28,.29],[-2.63,1.73,.46]]){
    cyl('#bfa572',x,.033,z,r,r,.003);
    cyl('#3b746c',x,.036,z,r-.028,r-.028,.002);
  }
  for(const z of [.96,2.63])box('#f5d6a9',-4.03,.557,z,.25,.35,.32,.096,{rz:-.28});
  // Stampa in soggiorno.
  box('#ad7e44',-4.97,1.12,2.54,.075,1.24,1.28,.02);
  box('#ead8ad',-4.922,1.16,2.54,.029,1.16,1.19,0);
  put(new T.CylinderGeometry(.285,.285,.018,32),'#cd633e',-4.9,1.89,2.54,{rz:Math.PI/2});
  for(let i=0;i<4;i++)box('#204d48',-4.89,1.27+i*.074,2.54,.018,.022,.95-i*.105,0);
  const ledTrim=new T.Mesh(mergeGeometries(ledStrips),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  scene.add(ledTrim);

  // Venature procedurali in un'unica texture, condivisa da tutte le doghe.
  const oak = tex(512, 96, (g,w,h) => {
    g.fillStyle = '#f4e9df'; g.fillRect(0,0,w,h);
    for(let i=0;i<180;i++){
      const y = rnd()*h;
      g.strokeStyle = i%3 ? 'rgba(80,41,20,.11)' : 'rgba(255,255,255,.52)';
      g.lineWidth = rnd()*.8+.2;
      g.beginPath(); g.moveTo(0,y);
      g.bezierCurveTo(150,y+8*rnd(),260,y-6*rnd(),w,y+2); g.stroke();
    }
  });
  const parquet = new T.Mesh(mergeGeometries(bucket.wood), new T.MeshStandardMaterial({
    vertexColors:true, map:oak, roughness:0.39, metalness:0.04
  }));
  parquet.receiveShadow = true; scene.add(parquet);
  // Finestra sul quartiere. Due pannelli illuminati condividono la stessa veduta.
  const skyline = tex(512,256,(g,w,h)=>{
    const sky = g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#09162d'); sky.addColorStop(.7,'#3f6b8c'); sky.addColorStop(1,'#e39768');
    g.fillStyle=sky; g.fillRect(0,0,w,h);
    for(let i=0;i<68;i++){g.fillStyle='rgba(190,230,255,.6)'; g.fillRect(w*rnd(),h*rnd(),1.7,1.7);}
    for(let layer=0;layer<2;layer++)for(let x=0;x<w;){
      const size=28+Math.floor(rnd()*48),top=90+layer*55+rnd()*72;
      g.fillStyle=layer?'#0c1825':'#253953';g.fillRect(x,top,size,h);
      g.beginPath();g.moveTo(x,top);g.lineTo(x+size/2,top-size*.52);g.lineTo(x+size,top);g.fill();
      for(let j=x+6;j<x+size-5;j+=11)for(let y=top+10;y<h;y+=15){
        g.fillStyle=rnd()>.72?'#f5b475':'#27394b';g.fillRect(j,y,5,8);
      }
      x+=size;
    }
  });
  const glass=new T.MeshBasicMaterial({map:skyline,toneMapped:false,side:T.DoubleSide});
  for(const [x,y,z,w,h,angle] of [[-2.35,1.675,-3.6,1.1,1.06,0],[-5.1,1.475,.2,2.9,1.56,Math.PI/2]]){
    const pane=new T.Mesh(new T.PlaneGeometry(w,h),glass);
    pane.position.set(x,y,z);pane.rotation.y=angle;scene.add(pane);
  }
  const matte = new T.Mesh(mergeGeometries(bucket.matte), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }));
  const gloss = new T.Mesh(mergeGeometries(bucket.gloss), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.25 }));
  for (const m of [matte, gloss]) { m.castShadow = m.receiveShadow = true; scene.add(m); }
  for(const parts of Object.values(bucket)) parts.length = 0;
  const lines = new T.LineSegments(mergeGeometries(outline), new T.LineBasicMaterial({ color: '#34d399', transparent: true, opacity: 0, depthWrite: false }));
  scene.add(lines); outline.length=0;

  /* ---------- luce ---------- */
  const glowTex = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const glow = (color, size, p) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); m.scale.setScalar(size); m.position.copy(p); scene.add(m); return m; };
  const hemi = new T.HemisphereLight('#7fb8c4', '#0a1412', 0.55); scene.add(hemi);
  const moon = new T.DirectionalLight('#a9d4e6', 1.5); moon.position.set(-7, 11, 7); moon.castShadow = true;
  const shadowSize = compact ? 1024 : 2048;
  moon.shadow.mapSize.set(shadowSize, shadowSize); Object.assign(moon.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 32 }); moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.03; moon.shadow.radius = 4; scene.add(moon);
  // Ombre di contatto statiche in una sola mesh, senza passaggi di rendering aggiuntivi.
  const contactPlanes=[];
  for(const [x,y,z,w,d] of [
    [-3.88,.013,-3,3.8,2],[-2.25,.013,-1.34,2.9,1.42],[3.3,.013,-2.87,4.7,1.7],
    [-.16,.014,-2,1.64,1.41],[3.26,.013,2.1,3.72,2.83],[-3.97,.04,1.79,1.9,3.37],
    [-2.15,.04,1.85,1.45,1.97],[.48,.81,-3,1.78,.82],[3,.792,-3,2.4,1.15],
    [4.5,.015,-.58,1.2,1.1],[2.25,.013,.37,2.7,1.3],[-1.95,.913,-1.31,.73,.68],[-2.55,.913,-1.35,.73,.68]
  ]) contactPlanes.push(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2).translate(x,y,z));
  const contact=new T.Mesh(mergeGeometries(contactPlanes),new T.MeshBasicMaterial({
    map:glowTex,color:'#09090c',transparent:true,opacity:.84,depthWrite:false,toneMapped:false
  }));
  scene.add(contact);
  // alone verde sotto la base
  { const m = new T.Mesh(new T.PlaneGeometry(26, 21), new T.MeshBasicMaterial({ map: glowTex, color: '#137073', transparent: true, opacity: 0.68, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = -0.75; m.renderOrder = -2; scene.add(m); }

  const STANDBY = [.52,.35,.41,.38];
  const ROOMS = [
    { k: 'cucina', x: -2.95, z: -1.75, w: 4.1, d: 3.4, lamp: V(-2.3, 1.95, -1.35), t: 23.1, heat: 0.95, kind: 'pend' },
    { k: 'soggiorno', x: -1.9, z: 1.78, w: 6.1, d: 3.4, lamp: V(-4.6, 1.62, 0.42), t: 21.4, heat: 0.55, kind: 'shade' },
    { k: 'camera', x: 3.13, z: 1.78, w: 3.75, d: 3.4, lamp: V(4.45, 0.8, 0.72), t: 19.2, heat: 0.12, kind: 'shade' },
    { k: 'studio', x: 2.1, z: -1.75, w: 5.7, d: 3.4, lamp: V(1.72, 2.25, -3.3), t: 22.0, heat: 0.72, kind: 'wall' }
  ];
  const heatCol = (v) => new T.Color('#0f8f96').lerp(new T.Color('#e07a2a'), v);
  const roomTex = tex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 10, 128, 128, 178); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,.35)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  for (const r of ROOMS) {
    r.user = null; r.lv = STANDBY[ROOMS.indexOf(r)];
    r.light = new T.PointLight('#ffbf7a', 0, 5.2, 1.5); r.light.position.copy(r.lamp); if (r.kind === 'wall') r.light.position.z += 1.3; if (r.kind === 'shade') { r.light.position.y += 0.25; r.light.position.x += r.k === 'camera' ? -0.3 : 0.3; } scene.add(r.light);
    r.mat = new T.MeshStandardMaterial({ color: '#efe3cf', emissive: '#ffb765', emissiveIntensity: 0, roughness: 0.7, side: T.DoubleSide });
    const sh = new T.Mesh(r.kind !== 'shade' ? new T.SphereGeometry(0.17, 24, 16) : new T.CylinderGeometry(0.15, 0.24, 0.3, 28, 1, true), r.mat); sh.position.copy(r.lamp); scene.add(sh);
    if (r.kind === 'pend') { const w = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.75), new T.MeshBasicMaterial({ color: '#41504c' })); w.position.copy(r.lamp).y += 0.52; scene.add(w); }
    r.halo = glow('#ffad57', 1.9, r.lamp);
    r.floor = new T.Mesh(new T.PlaneGeometry(r.w, r.d), new T.MeshBasicMaterial({ map: roomTex, color: heatCol(r.heat), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); r.floor.rotation.x = -Math.PI / 2; r.floor.position.set(r.x, 0.045, r.z); scene.add(r.floor);
    r.hit = new T.Mesh(new T.BoxGeometry(r.w, 1.2, r.d), new T.MeshBasicMaterial()); r.hit.position.set(r.x, 0.6, r.z); r.hit.updateMatrixWorld(); r.hit.room = r;
  }
  // sensori: dischetti bianchi con un led
  const SENS = [V(-0.86, 0.99, -2.0), V(-3.2, 0.99, 0), V(3.4, 0.99, 0), V(-4.95, 1.75, 2.6)].map((p, i) => {
    const m = new T.Mesh(new T.CylinderGeometry(0.1, 0.12, 0.07, 24), new T.MeshStandardMaterial({ color: '#f4f7f6', roughness: 0.4 })); m.position.copy(p); if (i === 3) m.rotation.z = -Math.PI / 2; scene.add(m);
    return { p, g: glow('#34d399', 0.6, p.clone().add(V(0, 0.06, 0))) };
  });

  /* ---------- mini PC e container ---------- */
  const PCX = 3.0, PCZ = -2.98, TOP = 0.79, PCH = 0.36;
  const front = (w, h, draw) => new T.MeshStandardMaterial({ map: tex(w, h, draw), roughness: 0.5, metalness: 0.2 });
  const pcMat = new T.MeshStandardMaterial({ color: '#79949c', roughness: 0.28, metalness: 0.42 });
  const pc = new T.Mesh(new RoundedBoxGeometry(1.6, PCH, 0.78, 4, 0.06), pcMat); pc.position.set(PCX, TOP + PCH / 2 + 0.02, PCZ); pc.castShadow = pc.receiveShadow = true; scene.add(pc);
  const pcFace = new T.Mesh(new T.PlaneGeometry(1.48, 0.28), front(1184, 224, (g, w, h) => {
    g.fillStyle = '#141c1a'; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill();
    g.fillStyle = '#060a09'; for (let i = 0; i < 17; i++) { g.beginPath(); g.roundRect(560 + i * 26, 46, 12, 132, 6); g.fill(); }
    for (const x of [170, 270]) { g.fillStyle = '#4d5f5a'; g.fillRect(x, 88, 76, 44); g.fillStyle = '#060a09'; g.fillRect(x + 6, 94, 64, 32); g.fillStyle = '#5fb3a6'; g.fillRect(x + 12, 98, 52, 9); }
    g.fillStyle = '#9db3ad'; g.font = '600 38px "JetBrains Mono", monospace'; g.fillText('N150', 412, 126);
    g.strokeStyle = '#41504c'; g.lineWidth = 5; g.beginPath(); g.arc(86, 112, 34, 0, 7); g.stroke();
  })); pcFace.position.set(PCX, TOP + PCH / 2 + 0.02, PCZ + 0.392); scene.add(pcFace);
  const pcLed = new T.Mesh(new T.CircleGeometry(0.022, 20), new T.MeshBasicMaterial({ color: '#17352b' })); pcLed.position.set(PCX - 0.633, TOP + PCH / 2 + 0.02, PCZ + 0.397); scene.add(pcLed);
  const pcGlow = glow('#34d399', 0.5, pcLed.position.clone().add(V(0, 0, 0.03)));
  const underLight = new T.PointLight('#a5efd2', 0, 3, 1.6); underLight.position.set(PCX, 1.5, -1.75); scene.add(underLight);

  const CW = 0.74, CH = 0.32, CD = 0.34;
  function container(name, color, x, y, z, delay) {
    const c = new T.Color(color), dark = '#' + c.clone().multiplyScalar(0.62).getHexString(), lite = '#' + c.clone().lerp(new T.Color('#fff'), 0.16).getHexString();
    const ribs = (g, w, h, step) => { g.fillStyle = color; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += step) { g.fillStyle = lite; g.fillRect(i, 0, step * 0.32, h); g.fillStyle = dark; g.fillRect(i + step * 0.52, 0, step * 0.24, h); } };
    const frame = (g, w, h, b) => { g.strokeStyle = lite; g.lineWidth = b; g.strokeRect(b / 2, b / 2, w - b, h - b); };
    const side = front(592, 256, (g, w, h) => {
      ribs(g, w, h, 28); frame(g, w, h, 18);
      if (name) { let fs = 66; g.font = `700 ${fs}px "JetBrains Mono", monospace`; while (g.measureText(name).width > 470) g.font = `700 ${--fs}px "JetBrains Mono", monospace`;
        const tw = g.measureText(name).width; g.fillStyle = color; g.fillRect(w / 2 - tw / 2 - 22, h / 2 - 52, tw + 44, 104); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, h / 2 + 4); }
    });
    const top = front(256, 128, (g, w, h) => { ribs(g, w, h, 16); frame(g, w, h, 8); });
    const end = front(128, 128, (g, w, h) => { ribs(g, w, h, 32); frame(g, w, h, 8); g.fillStyle = dark; g.fillRect(62, 0, 4, h); });
    const m = new T.Mesh(new T.BoxGeometry(CW, CH, CD), [end, end, top, top, side, side]); m.castShadow = m.receiveShadow = true;
    const led = new T.Mesh(new T.SphereGeometry(0.02, 12, 10), new T.MeshBasicMaterial({ color: '#34d399' })); led.position.set(CW / 2 - 0.06, CH / 2 - 0.05, CD / 2 + 0.005); m.add(led);
    const g = glow('#34d399', 0.3, V(0, 0, 0)); m.add(g); g.position.copy(led.position).z += 0.03;
    scene.add(m);
    return { m, led, g, x, y, z, delay, name };
  }
  const y1 = TOP + 0.02 + PCH + CH / 2, y2 = y1 + CH;
  const CT = [
    container('TRAEFIK', '#5d6d68', PCX - 0.38, y1, PCZ - 0.18, 0.42), container('NEXTCLOUD', '#2f5fb0', PCX + 0.38, y1, PCZ - 0.18, 0.47),
    container('HOME ASSISTANT', '#1f8fc4', PCX - 0.38, y1, PCZ + 0.18, 0.54), container('MQTT', '#b9782f', PCX + 0.38, y1, PCZ + 0.18, 0.61),
    container('PI-HOLE', '#a04040', PCX - 0.38, y2, PCZ - 0.14, 0.66), container('WIREGUARD', '#7a5a86', PCX + 0.38, y2, PCZ - 0.14, 0.7),
    container('D2HA', '#12966b', PCX + 0.05, y2, PCZ + 0.18, 0.76)
  ];
  const [TK, NC, HA, MQ, PH, WG, D2] = CT;
  // dove vanno quando si aprono a ventaglio: tre file, nessuno davanti a un altro
  const FAN = new Map([[HA, [2.41, 1.45, -2.68]], [MQ, [3.59, 1.45, -2.68]], [TK, [2.12, 2.02, -3.0]], [D2, [3.02, 2.02, -2.8]], [NC, [3.92, 2.02, -3.0]], [PH, [2.52, 2.55, -3.0]], [WG, [3.5, 2.55, -3.0]]]);
  const fanned = (c, dx = 0, dy = 0) => { const p = FAN.get(c); return V(p[0] + dx, p[1] + dy, p[2] + CD / 2); };
  const at = (c) => c.m.position;

  /* ---------- schermo del PC Windows ---------- */
  let custom = null;
  const toastText = () => (custom ? [custom, tr('dev.casa.fromterm')] : [tr('dev.casa.toast1'), tr('dev.casa.toast2')]);
  const scr = tex(1024, 588, () => {});
  function drawScreen(k, power) {
    const g = scr.g, w = 1024, h = 588;
    const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#0b2b3c'); b.addColorStop(0.5, '#0f4a48'); b.addColorStop(1, '#0a1d2a'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(52,211,153,.13)'; g.beginPath(); g.ellipse(430, 420, 420, 190, -0.4, 0, 7); g.fill(); g.fillStyle = 'rgba(65,189,245,.13)'; g.beginPath(); g.ellipse(690, 300, 380, 150, 0.5, 0, 7); g.fill();
    g.fillStyle = '#0c1413'; g.beginPath(); g.roundRect(64, 60, 500, 380, 14); g.fill(); g.fillStyle = '#1a2624'; g.beginPath(); g.roundRect(64, 60, 500, 40, [14, 14, 0, 0]); g.fill();
    const cs = ['#5fb3a6', '#eef4f2', '#d9a95e', '#7d918b']; let q = 5; for (let i = 0; i < 12; i++) { let x = 92 + (i % 4 ? 28 : 0) + (i % 4 === 2 ? 28 : 0); for (let j = 0; j < 3; j++) { q = (q * 31 + 7) % 97; const l = 40 + q; if (x + l > 530) break; g.fillStyle = cs[(i + j) % 4]; g.globalAlpha = 0.75; g.fillRect(x, 126 + i * 25, l, 9); x += l + 12; } } g.globalAlpha = 1;
    g.fillStyle = 'rgba(8,14,13,.82)'; g.fillRect(0, h - 48, w, 48); for (let i = 0; i < 6; i++) { g.fillStyle = ['#41bdf5', '#eef4f2', '#d9a95e', '#34d399', '#5fb3a6', '#9db3ad'][i]; g.beginPath(); g.roundRect(396 + i * 40, h - 37, 26, 26, 6); g.fill(); }
    if (k > 0) {
      const x = w - 474 * k + 20 * (1 - k), y = 356; g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 34; g.fillStyle = '#101917'; g.beginPath(); g.roundRect(x, y, 446, 152, 20); g.fill(); g.restore();
      g.strokeStyle = '#34d399'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, 446, 152, 20); g.stroke();
      g.fillStyle = '#1f8fc4'; g.beginPath(); g.roundRect(x + 24, y + 34, 84, 84, 20); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + 66, y + 50); g.lineTo(x + 94, y + 76); g.lineTo(x + 86, y + 76); g.lineTo(x + 86, y + 102); g.lineTo(x + 46, y + 102); g.lineTo(x + 46, y + 76); g.lineTo(x + 38, y + 76); g.fill();
      g.textAlign = 'left'; g.fillStyle = '#eef4f2'; g.font = '600 32px Inter, sans-serif'; g.fillText(toastText()[0], x + 130, y + 70, 296); g.fillStyle = '#9db3ad'; g.font = '400 25px Inter, sans-serif'; g.fillText(toastText()[1], x + 130, y + 108, 296);
    }
    scr.needsUpdate = true;
  }
  const screenMat = new T.MeshBasicMaterial({ map: scr, toneMapped: false });
  const screen = new T.Mesh(new T.PlaneGeometry(1.38, 0.79), screenMat); screen.position.set(0.5, 1.51, -3.115); scene.add(screen);
  const screenLight = new T.PointLight('#5fd0c4', 0, 3, 1.6); screenLight.position.set(0.5, 1.5, -2.5); scene.add(screenLight);

  /* ---------- messaggi: archi di luce ---------- */
  const flow = [];
  function arc(a, b, lift, color, vis, o = {}) {
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y = Math.max(a.y, b.y) + lift;
    const c = new T.QuadraticBezierCurve3(a, mid, b);
    const mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      uniforms: { t: { value: 0 }, on: { value: 0 }, c: { value: new T.Color(color) }, sp: { value: o.speed || 0.45 }, ph: { value: flow.length * 0.37 } },
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float t,on,sp,ph;uniform vec3 c;varying vec2 u;
        void main(){float f=fract(u.x*1.4-t*sp-ph);float comet=pow(f,7.);float head=smoothstep(.965,.99,f)*(1.-smoothstep(.992,1.,f));
        float cut=1.-smoothstep(on*1.05-.04,on*1.05,u.x);gl_FragColor=vec4(c*(.2+comet*1.7)+vec3(head*1.3),1.)*cut;}`
    });
    const m = new T.Mesh(new T.TubeGeometry(c, 48, o.r || 0.017, 7), mat); m.renderOrder = 3; scene.add(m);
    // Scia emissiva dello stesso colore del pacchetto, senza un pass di bloom.
    const spark = glow(color,.46,a); spark.renderOrder=4;
    flow.push({ m, mat, vis, c, spark });
    return c;
  }
  const haP = V(HA.x, y1 + 0.1, HA.z + 0.1), mqP = V(MQ.x, y1 + 0.1, MQ.z + 0.1), d2P = V(D2.x, y2 + CH / 2, D2.z);
  const vHA = (s) => win(1.3, 1.65, 1.95, 2.15, s), vMQ = (s) => win(2.2, 2.6, 2.98, 3.12, s);
  ROOMS.forEach((r) => arc(haP, r.lamp, 1.1, '#41bdf5', vHA));
  // La rete in apertura parte dal mini PC e raggiunge le stanze.
  for(const [i,r] of ROOMS.entries()){
    if(r.k==='studio')continue;
    arc(V(PCX,TOP+PCH,PCZ+.38), r.lamp, 1.45+i*.12,
        '#4ff5d0', s=>1-ss(.2,.38,s), {r:.024,speed:.23+i*.049});
  }
  const topics = SENS.map((q) => arc(q.p, mqP, 1.35, '#34d399', vMQ));
  arc(mqP, haP, 0.75, '#e0a04c', (s) => win(2.35, 2.7, 2.98, 3.12, s), { speed: 0.8 });
  arc(mqP, V(0.5, 1.95, -3.05), 0.55, '#34d399', (s) => win(4.1, 4.4, 4.97, 5.1, s), { r: 0.012, speed: 0.6 });
  SENS.forEach((q) => arc(q.p, haP, 1.7, '#34d399', (s) => ss(7.35, 7.8, s) * 0.55));

  /* ---------- fuori casa: Internet e il telefono ---------- */
  const NET = V(4.85, 3.2, -3.9), PHONE = V(6.2, 1.7, -0.9);
  const vNet = (s) => win(5.1, 5.35, 6.93, 7.08, s), vTun = (s) => win(5.3, 5.62, 5.97, 6.1, s), vDns = (s) => win(6.25, 6.6, 6.95, 7.08, s);
  const globe = new T.LineSegments(new T.WireframeGeometry(new T.IcosahedronGeometry(0.34, 2)), new T.LineBasicMaterial({ color: '#7fd8ff', transparent: true, opacity: 0, depthWrite: false }));
  globe.position.copy(NET); scene.add(globe);
  const netGlow = glow('#41bdf5', 1.7, NET);
  const phone = new T.Group(); phone.position.copy(PHONE); phone.rotation.set(-0.35, -0.35, 0.1); scene.add(phone);
  phone.add(new T.Mesh(new RoundedBoxGeometry(0.34, 0.66, 0.05, 3, 0.024), new T.MeshStandardMaterial({ color: '#26312f', roughness: 0.4, metalness: 0.4 })));
  { const m = new T.Mesh(new T.PlaneGeometry(0.29, 0.6), new T.MeshBasicMaterial({ toneMapped: false, map: tex(145, 300, (g, w, h) => {
    const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#0f4a48'); b.addColorStop(1, '#0a1d2a'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#34d399'; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, h * 0.42, 20, Math.PI, 0); g.stroke(); g.fillStyle = '#34d399'; g.beginPath(); g.roundRect(w / 2 - 32, h * 0.42, 64, 50, 9); g.fill();
  }) })); m.position.z = 0.027; phone.add(m); }
  const phoneGlow = glow('#34d399', 1.4, PHONE);
  arc(NET, fanned(TK, 0, 0.12), 0.35, '#41bdf5', vTun, { r: 0.034, speed: 0.6 });
  arc(fanned(TK, 0.2, 0.1), fanned(NC, -0.2, 0.1), 0.3, '#34d399', vTun, { speed: 0.7 });
  arc(fanned(TK, -0.25, -0.1), fanned(HA, -0.25, 0.12), 0.05, '#34d399', vTun, { speed: 0.7 });
  arc(V(0.5, 1.95, -3.05), fanned(PH, -0.2, 0), 0.6, '#34d399', vDns);
  arc(V(1.0, 1.15, 1.5), fanned(PH, 0, -0.05), 1.1, '#34d399', vDns);
  arc(NET, fanned(PH, 0.2, 0.12), 0.4, '#ff6b5e', vDns, { speed: 0.7 }); // pubblicità e tracker: si fermano qui
  arc(PHONE, fanned(WG, 0.2, 0), 0.7, '#5fd0c4', vDns, { r: 0.03, speed: 0.6 });

  /* ---------- etichette HTML agganciate alla scena ---------- */
  const tags = [];
  const tag = (html, pos, vis, cls = '') => { const d = document.createElement('div'); d.className = 'tag ' + cls; d.innerHTML = html(); tagsEl.appendChild(d); tags.push({ d, html, pos, vis, on: null }); return d; };
  const up = (p, y) => () => V(p.x, p.y + y, p.z);
  const room = (r) => tr('dev.casa.r.' + r.k), sub = (name, key, cls = '') => () => `${name}<i class="${cls}">${tr(key)}</i>`;
  tag(sub('Raspberry Pi', 'dev.lab.n.rpi'), up(V(4.42, 0.9, -2.75), 0.14), (s) => win(0.5, 0.62, 0.95, 1.05, s));
  ROOMS.forEach((r, i) => tag(() => room(r), up(r.lamp, 0.42), (s) => win(1.45 + i * 0.06, 1.55 + i * 0.06, 1.95, 2.05, s), 'warm'));
  // «argomento valore», come nel terminale
  [1, 2, 3, 4].forEach((n, i) => tag(() => tr('dev.casa.m' + n).replace(/ (\S+)$/, ' <b>$1</b>'), () => topics[i].getPoint([0.36, 0.42, 0.2, 0.2][i]), (s) => win(2.42 + i * 0.05, 2.52 + i * 0.05, 2.93, 3, s), 'mono' + (i % 2 ? ' opt' : '')));
  const under = (c) => () => at(c).clone().add(V(0, -CH / 2 - 0.12, CD / 2)), over = (c) => () => at(c).clone().add(V(0, CH / 2 + 0.15, CD / 2));
  const v4 = (i) => (s) => win(3.4 + i * 0.04, 3.5 + i * 0.04, 3.9, 3.98, s);
  tag(sub('home-assistant', 'dev.casa.on', 'ok'), under(HA), v4(0), 'opt');
  tag(sub('mqtt', 'dev.casa.on', 'ok'), under(MQ), v4(1), 'opt');
  tag(sub('d2ha', 'dev.casa.d2ha', 'ok'), under(D2), v4(2), 'opt');
  const exTag = tag(sub('pi-hole', 'dev.casa.on', 'ok'), over(PH), v4(3));
  tag(sub('Internet', 'dev.lab.n.net'), up(NET, 0.55), (s) => win(5.3, 5.42, 5.95, 6.05, s));
  tag(() => 'traefik<i>reverse proxy</i>', () => at(TK).clone().add(V(-0.1, -CH / 2 - 0.12, CD / 2)), (s) => win(5.4, 5.5, 5.95, 6.05, s));
  tag(sub('nextcloud', 'dev.lab.n.nextcloud'), under(NC), (s) => win(5.5, 5.6, 5.95, 6.05, s));
  tag(sub('pi-hole', 'dev.casa.blocked', 'ok'), () => at(PH).clone().add(V(-0.75, 0.42, 0)), (s) => win(6.4, 6.5, 6.94, 7.03, s));
  tag(() => 'wireguard<i>VPN</i>', () => at(WG).clone().add(V(0.35, 0.5, 0)), (s) => win(6.45, 6.55, 6.94, 7.03, s), 'opt');
  tag(() => `${tr('dev.casa.phone')}<i>${tr('dev.casa.away')}</i>`, up(PHONE, -0.6), (s) => win(6.5, 6.6, 6.94, 7.03, s));
  ROOMS.forEach((r) => tag(() => `${room(r)}<b>${r.t.toFixed(1).replace('.', tr('dev.casa.dec'))}°</b>`, () => V(r.x, 0.5, r.z), (s) => ss(7.45, 7.6, s), 'temp'));

  /* ---------- regia ---------- */
  // t: punto guardato, d: direzione, w/h: quanto spazio deve stare in vista
  const K = [
    { s: 0, t: V(0, 0.3, 0), d: V(0.62, 0.78, 1), w: 16.6, h: 10.4 },
    { s: 0.22, t: V(0, 0.3, 0), d: V(0.6, 0.79, 1), w: 15.8, h: 10.1 },
    { s: 0.5, t: V(3.1, 1.35, -2.9), d: V(0.42, 0.3, 1), w: 3.5, h: 2.3 },
    { s: 1.0, t: V(3.1, 1.32, -2.9), d: V(0.16, 0.26, 1), w: 3.3, h: 2.2 },
    { s: 1.5, t: V(0, 0.5, 0), d: V(0.42, 0.82, 1), w: 14.6, h: 9.4 },
    { s: 2.0, t: V(0, 0.5, 0), d: V(0.3, 0.86, 1), w: 14.2, h: 9.2 },
    { s: 2.5, t: V(0.3, 1.0, -0.9), d: V(0.12, 0.62, 1), w: 13.6, h: 8 },
    { s: 3.0, t: V(0.5, 1.0, -1.0), d: V(-0.02, 0.58, 1), w: 13, h: 7.8 },
    { s: 3.42, t: V(3.02, 1.72, -2.9), d: V(-0.34, 0.2, 1), w: 3.5, h: 2.7 },
    { s: 4.0, t: V(3.02, 1.72, -2.9), d: V(-0.16, 0.16, 1), w: 3.4, h: 2.6 },
    { s: 4.42, t: V(0.55, 1.45, -3.1), d: V(0.3, 0.16, 1), w: 2.3, h: 1.6 },
    { s: 5.0, t: V(0.6, 1.48, -3.1), d: V(0.12, 0.1, 1), w: 1.95, h: 1.35 },
    { s: 5.42, t: V(3.3, 2.12, -3), d: V(0.12, 0.2, 1), w: 5, h: 3.7 },
    { s: 6.0, t: V(3.3, 2.12, -3), d: V(-0.03, 0.17, 1), w: 4.9, h: 3.6 },
    { s: 6.45, t: V(3.2, 1.65, -2.2), d: V(-0.12, 0.46, 1), w: 7.8, h: 5 },
    { s: 7.0, t: V(3.2, 1.65, -2.2), d: V(0.05, 0.5, 1), w: 7.6, h: 4.9 },
    { s: 7.55, t: V(0, 0.1, 0), d: V(0.55, 1.15, 1), w: 16, h: 11.4 },
    { s: 8, t: V(0, 0.1, 0), d: V(0.75, 1.3, 1), w: 16.6, h: 11.8 }
  ];
  K.forEach((k) => k.d.normalize());
  let W = 1, H = 1, phoneView = false, dpr = 1, s = 0, goal = 0, orbit = 0, orbitGoal = 0, tiltX = 0, tiltGoal = 0;
  const P = V(0, 0, 0), D = V(0, 0, 1), Y = V(0, 1, 0);
  function aim() {
    let i = 0; while (i < K.length - 2 && s > K[i + 1].s) i++;
    const a = K[i], b = K[i + 1], e = ss(a.s, b.s, s);
    P.lerpVectors(a.t, b.t, e); D.lerpVectors(a.d, b.d, e).normalize();
    const fw = phoneView ? 0.99 : 0.655, fh = phoneView ? 0.56 : 0.92, tn = Math.tan(camera.fov * Math.PI / 360);
    const need = (k) => Math.max(k.w * (phoneView && k.w > 9 ? 0.86 : 1) / (2 * tn * camera.aspect * fw), k.h / (2 * tn * fh));
    const dist = Math.exp(mix(Math.log(need(a)), Math.log(need(b)), e));
    D.applyAxisAngle(Y, orbit + tiltX * 0.09);
    camera.position.copy(P).addScaledVector(D, dist); camera.lookAt(P);
    if (phoneView) camera.setViewOffset(W, H, 0, H * 0.185, W, H); else camera.setViewOffset(W, H, -W * 0.165, 0, W, H);
  }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
    phoneView = W <= 760; camera.aspect = W / H;
    dpr = Math.min(devicePixelRatio || 1, phoneView ? 1.5 : 1.85, dprCap); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
  }
  let dprCap = 2;

  let clock = 0, last = 0, running = false, toast = 0, toastShown = -1, moved = true, restart = -1, slow = 0;
  function readScroll() {
    const st = labBox.querySelector('.lab-sticky'), r = labBox.getBoundingClientRect();
    goal = clamp(-r.top / Math.max(1, labBox.offsetHeight - st.offsetHeight)) * STEPS;
  }
  const led = new T.Color(), OK = new T.Color('#34d399'), OFF = new T.Color('#1b3a30'), WARN = new T.Color('#ffb347');

  // A riposo si aggiornano a bassa frequenza solo LED e pacchetti.
  // Lo scorrimento e gli input riattivano subito il rendering a piena frequenza.
  let activeUntil=0, pending=0, idleTimer=0, lastShadow=-Infinity;
  function wake(){
    if(!running)return;
    activeUntil=performance.now()+800;
    clearTimeout(idleTimer);
    if(!pending)pending=requestAnimationFrame(frame);
  }
  function pause(){
    running=false;clearTimeout(idleTimer);cancelAnimationFrame(pending);pending=0;
  }
  function frame(now) {
    if (!running) return;
    pending=0;
    const resting=now>activeUntil&&!drag&&Math.abs(goal-s)<.002&&Math.abs(orbit)<.002;
    if(resting){
      idleTimer=setTimeout(()=>{if(running&&!pending)pending=requestAnimationFrame(frame)},phoneView?90:60);
    }else pending=requestAnimationFrame(frame);
    const raw=(now-last)/1000,dt=Math.min(.12,raw); last=now; clock+=dt;
    // se il dispositivo fatica, meno pixel
    if (!resting && raw < 0.4) slow = raw > (phoneView ? 0.045 : 0.03) ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 40 && dprCap > 1) { dprCap = Math.max(1, dpr - 0.35); slow = 0; resize(); }
    readScroll();
    if (Math.abs(goal - s) > 1.6) s = goal; // salto da un menu: niente viaggio attraverso i muri
    s += (goal - s) * (1 - Math.exp(-dt * 7));
    orbit += (orbitGoal - orbit) * (1 - Math.exp(-dt * 8)); if (!drag) orbitGoal *= Math.exp(-dt * 0.9);
    tiltX += (tiltGoal - tiltX) * (1 - Math.exp(-dt * 4));
    const twin = ss(7.08, 7.5, s);
    aim();

    // luci di stanza
    ROOMS.forEach((r, i) => {
      const standby = STANDBY[i];
      const auto = mix(standby, 1, ss(1.34 + i * 0.08, 1.42 + i * 0.08, s));
      const want = (r.user === null ? auto : r.user) * (1 - twin * 0.93);
      r.lv += (want - r.lv) * (1 - Math.exp(-dt * 9));
      const f = r.lv; r.light.intensity = f * (r.k === 'camera' ? 7 : r.k === 'studio' ? 8 : 12); r.mat.emissiveIntensity = f * 2.2; r.halo.material.opacity = f * 0.55;
      r.floor.material.opacity = twin * (0.8 + 0.1 * Math.sin(clock * 1.6 + i * 1.7));
    });
    hemi.intensity = mix(1.05, 0.44, twin); moon.intensity = mix(1.7, 0.9, twin);
    lines.material.opacity = twin * 0.6; lines.visible = twin > 0.01;

    // mini PC
    const on = mix(.55,1,ss(0.3, 0.42, s)); pcLed.material.color.lerpColors(OFF, OK, on); pcGlow.material.opacity = on * (0.6 + 0.3 * Math.sin(clock * 3));
    underLight.intensity = on * Math.max(win(-.3, 0, 4.0, 4.3, s), win(5.05, 5.35, 6.95, 7.15, s)) * 1.6;

    // container: calati in posizione, poi aperti a ventaglio per d2ha
    const fanD = win(3.12, 3.46, 3.94, 4.14, s), fan = Math.max(fanD, win(5.06, 5.4, 6.94, 7.14, s));
    if (restart >= 0) { restart += dt; if (restart > 3.4) restart = -1; }
    const cyc = restart >= 0 ? restart : (fanD > 0.9 ? (clock % 5.2) : 0);
    const down = win(0.5, 0.7, 2.1, 2.3, cyc);
    CT.forEach((c, i) => {
      const e = ss(c.delay - 0.16, c.delay, s), drop = 1 - (1 - (1 - e)) ** 3;
      c.m.visible = e > 0.001;
      const p = FAN.get(c);
      c.m.position.set(mix(c.x, p[0], fan), mix(c.y, p[1], fan) + drop * 1.7 + Math.sin(clock * 1.4 + i * 1.3) * 0.016 * fan, mix(c.z, p[2], fan));
      c.m.rotation.y = drop * 0.5 + Math.sin(clock * 0.8 + i) * 0.03 * fan;
      const stop = c === PH ? down : 0; if (stop) c.m.position.y -= stop * 0.07;
      led.lerpColors(OK, WARN, stop); c.led.material.color.copy(led); c.g.material.color.copy(led);
      c.g.material.opacity = 0.45 + 0.4 * Math.sin(clock * (stop ? 14 : 2.5) + i * 1.9);
      for (const m of c.m.material) { m.emissive ??= new T.Color(); m.color.setScalar(1 - stop * 0.6); }
    });
    if (exTag.state !== (down > 0.5)) { exTag.state = down > 0.5; const e = exTag.lastChild; e.textContent = tr(exTag.state ? 'dev.casa.restart' : 'dev.casa.on'); e.className = exTag.state ? 'wait' : 'ok'; }
    if (Math.abs(goal - s) > 0.0005 && (s < 1.2 || (s > 3 && s < 4.3) || (s > 5 && s < 7.3))) moved = true;

    // Internet e il telefono, solo quando servono
    const net = vNet(s), away = vDns(s);
    globe.visible = net > 0.004; globe.material.opacity = net * 0.6; globe.rotation.y = clock * 0.35; netGlow.material.opacity = net * 0.5;
    phone.visible = away > 0.004; phone.scale.setScalar(Math.max(0.001, away)); phone.position.y = PHONE.y + Math.sin(clock * 1.3) * 0.03; phoneGlow.material.opacity = away * 0.4;

    // schermo
    toast += ((s > 4.45 && s < 5.06 ? 1 : 0) - toast) * (1 - Math.exp(-dt * 6));
    const k = Math.round(toast * 60) / 60, brightness = ss(1.5, 1.62, s);
    if (k !== toastShown) { toastShown = k; drawScreen(k); }
    screenMat.color.setScalar(mix(0.7, 0.95, brightness) * (1 - twin * 0.5)); screenLight.intensity = (0.46 + brightness) * 1.1 * (1-twin);

    // messaggi e sensori
    flow.forEach((f) => { const v = f.vis(s); f.m.visible = v > 0.004; f.mat.uniforms.on.value = v; f.mat.uniforms.t.value = clock;
      const u=f.mat.uniforms;
      f.spark.visible=f.m.visible;
      if(f.m.visible){
        const p=(u.t.value*u.sp.value+u.ph.value)%1;
        f.c.getPoint(p/1.4,f.spark.position);
        f.spark.material.opacity=.85*ss(0,.08,p)*(1-ss(.88,1,p))*(1-ss(v-.05,v,p/1.4));
      }
    });
    const sens = Math.max(win(2.1, 2.3, 3, 3.1, s), twin);
    SENS.forEach((q, i) => { q.g.material.opacity = sens * (0.5 + 0.5 * Math.sin(clock * 3 + i * 1.6)); q.g.scale.setScalar(0.5 + 0.3 * sens); });

    if (moved && (!compact || now-lastShadow>90)) {
      renderer.shadowMap.needsUpdate=true;
      lastShadow=now; moved=false;
    }
    renderer.render(scene, camera);

    // etichette
    for (const t of tags) {
      const v = t.vis(s);
      if (v < 0.02) { if (t.on !== 0) { t.d.style.visibility = 'hidden'; t.on = 0; } continue; }
      const p = t.pos().project(camera), half = t.d.offsetWidth / 2 + 8;
      const x = clamp((p.x + 1) / 2 * W, half, W - half), y = (1 - p.y) / 2 * H;
      t.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; t.d.style.opacity = v.toFixed(2);
      if (t.on !== 1) { t.d.style.visibility = 'visible'; t.on = 1; }
    }
    labBox.classList.toggle('twin', s > 7.4);
  }
  let stopped = false;
  const play = () => { if (running || stopped) return; running = true; last = performance.now(); wake(); };
  const inView = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting && !document.hidden) play(); else pause(); }, { rootMargin: '120px' });
  const sizes = new ResizeObserver(() => { resize(); wake(); });
  addEventListener('scroll',wake,{passive:true});
  canvas.addEventListener('pointermove',wake,{passive:true});
  canvas.addEventListener('pointerdown',wake,{passive:true});

  /* ---------- mani: trascina per girare, tocca una stanza per la luce ---------- */
  let drag = null;
  const ray = new T.Raycaster(), ptr = new T.Vector2();
  const roomAt = (e) => { const b = canvas.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(ptr, camera); return ray.intersectObjects(ROOMS.map((r) => r.hit))[0]?.object.room; };
  const canTap = () => s > 1.3 && s < 3.05 || s < 0.15;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, o: orbitGoal, far: false }; });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') tiltGoal = e.clientX / innerWidth * 2 - 1;
    if (drag) { const dx = e.clientX - drag.x; if (Math.abs(dx) > 6) drag.far = true; if (drag.far) orbitGoal = clamp(drag.o - dx * 0.0045, -0.7, 0.7); }
    else if (e.target === canvas) canvas.style.cursor = canTap() && roomAt(e) ? 'pointer' : 'grab';
  }, { passive: true });
  const drop = () => { drag = null; };
  addEventListener('pointercancel', drop);
  addEventListener('pointerup', () => { setTimeout(drop); });
  canvas.addEventListener('click', (e) => { if (drag?.far || !canTap()) return; const r = roomAt(e); if (r) r.user = r.lv > 0.12 ? 0 : 1; });
  canvas.addEventListener('webglcontextlost', () => { onLost(); });

  function stop() { pause(); removeEventListener('scroll',wake); canvas.removeEventListener('pointermove',wake); canvas.removeEventListener('pointerdown',wake); stopped = true; inView.disconnect(); sizes.disconnect(); renderer.dispose(); }

  resize(); readScroll(); s = goal; drawScreen(0);
  inView.observe(labBox); sizes.observe(canvas);
  document.addEventListener('visibilitychange', () => { const r = labBox.getBoundingClientRect(); if (document.hidden) pause(); else if (r.bottom > 0 && r.top < innerHeight) play(); });

  /* ---------- comandi: per la pagina e per il terminale ---------- */
  return {
    stop,
    // la lingua è cambiata: si riscrivono etichette e notifica
    redraw() { for (const q of tags) q.d.innerHTML = q.html(); exTag.state = undefined; toastShown = -1; },
    rooms: ROOMS.map((r) => r.k),
    luci(on, name) { ROOMS.filter((r) => !name || r.k === name).forEach((r) => { r.user = on ? 1 : 0; }); },
    auto() { ROOMS.forEach((r) => { r.user = null; }); },
    notifica(text) { custom = text; toastShown = -1; },
    riavvia() { restart = 0; }
  };
}
