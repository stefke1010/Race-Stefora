'use strict';
(function () {
if (!window.THREE) { document.getElementById('error').classList.remove('hidden'); return; }

const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- PODACI ---------- */
const CARS = [
  { name: 'Stefora GT',     price: 0,    color: 0xe0103d, top: 190, acc: 34, grip: 9,  armor: 1.0,  style: 'gt' },
  { name: 'Teo Coupe',      price: 150,  color: 0xff2fa0, top: 205, acc: 40, grip: 12, armor: 0.9,  style: 'coupe' },
  { name: 'Planinski Džip', price: 350,  color: 0x2e9e57, top: 185, acc: 36, grip: 10, armor: 1.8,  style: 'suv' },
  { name: 'Munja RS',       price: 700,  color: 0x1f6bff, top: 240, acc: 48, grip: 12, armor: 1.0,  style: 'gt' },
  { name: 'Zlatna Zvezda',  price: 1500, color: 0xffb81c, top: 275, acc: 56, grip: 14, armor: 1.3,  style: 'hyper' }
];
const COLORS = [0xe0103d, 0xff2fa0, 0xff7a18, 0xffb81c, 0x2e9e57, 0x17c3b2, 0x1f6bff, 0x7b2cbf, 0xf2f2f2, 0x17171f];
const DRIVERS = [
  { id: 'stefan',  name: 'Stefan',  perk: 'Brzi refleksi: +10% upravljanje', says: ['Idemooo!', 'Vidiš li ovo?', 'Lagano!', 'Puni gas!'] },
  { id: 'teodora', name: 'Teodora', perk: 'Kraljica nitra: nitro traje 30% duže', says: ['Drži se!', 'Sklanjajte se!', 'Ovo je moje!', 'Brže!'] }
];
const TRACKS = [
  { id: 'sunset', name: 'Zalazak sunca', sky: 0xff9a6b, fog: 0xffb08a, ground: 0x4f8f3a, sun: 0xffd2a0, amb: .75, scenery: 'trees' },
  { id: 'night',  name: 'Noćni grad',    sky: 0x0b1030, fog: 0x141a45, ground: 0x1a1d2e, sun: 0x8fa8ff, amb: .55, scenery: 'city' },
  { id: 'snow',   name: 'Snežna planina',sky: 0xbfdcf5, fog: 0xd4e8f8, ground: 0xeef4fb, sun: 0xffffff, amb: .7,  scenery: 'pines' }
];
const MODES = [
  { id: 'race',    name: 'Trka 2 km' },
  { id: 'endless', name: 'Beskrajna vožnja' }
];

/* ---------- IZGLED ---------- */
const opts = list => list.map(([id, name]) => ({ id, name }));
const BASE_LOOKS = {
  stefan:  { top: 'polo', topColor: 0x151a2b, pants: 0x23262e, shoes: 'patike', shoeColor: 0xf4f4f4, hair: 'bangs', face: 'classic' },
  teodora: { top: 'duga', topColor: 0xf8f6f4, pants: 0x7fa9d6, shoes: 'patike', shoeColor: 0xf4f4f4, hair: 'waves', face: 'classic' }
};
const LOOK_PARTS = id => [
  { key: 'face', title: 'Faca', list: opts([['classic', '🙂 Klasična'], ...(id === 'teodora' ? [['smile', '😊 Osmeh']] : []), ['big', '😁 Širok osmeh'], ['wink', '😉 Namig'], ['wow', '😮 Iznenađenje'], ['tongue', '😛 Plaženje'], ['serious', '😠 Ozbiljna']]) },
  { key: 'hair', title: 'Frizura', list: opts(id === 'stefan'
      ? [['bangs', 'Šiške'], ['up', 'Podignuta'], ['side', 'Razdeljak'], ['buzz', 'Kratko']]
      : [['waves', 'Talasasta'], ['straight', 'Ravna'], ['pony', 'Rep'], ['bun', 'Punđa'], ['bob', 'Kratka']]) },
  { key: 'top', title: 'Gornji deo', list: opts([id === 'stefan' ? ['polo', 'Polo majica'] : ['duga', 'Duge rukave'], ['majica', 'Majica'], ['duks', 'Duks'], ['jakna', 'Jakna']]) },
  { key: 'topColor', title: 'Boja gornjeg dela', colors: [BASE_LOOKS[id].topColor, 0xe0103d, 0x1f6bff, 0x2e9e57, 0xffb81c, 0x7b2cbf, 0xff7ab8, 0x55585f] },
  { key: 'pants', title: 'Pantalone', colors: [BASE_LOOKS[id].pants, 0x17171f, 0x3b5b8c, 0x8a6f4d, 0xe8e4da, 0x4d5b3a] },
  { key: 'shoes', title: 'Obuća', list: opts([['patike', 'Patike'], ['cizme', 'Čizme'], ['cipele', 'Cipele']]) },
  { key: 'shoeColor', title: 'Boja obuće', colors: [0xf4f4f4, 0x17171f, 0xe0103d, 0x1f6bff, 0x8a5a33, 0xffb81c] }
];
const lookOf = id => Object.assign({}, BASE_LOOKS[id], (save.looks || {})[id]);
let lookWho = 'stefan';

/* ---------- ČUVANJE ---------- */
const KEY = 'raceStefora_v1';
const DEFAULTS = () => ({
  coins: 0, owned: [0], car: 0, colors: {}, upgrades: {}, driver: 'stefan', track: 'sunset', mode: 'race',
  records: [], looks: {},
  settings: { sfx: true, music: true, volume: 60, quality: 'mid', sens: 100, auto: matchMedia('(pointer: coarse)').matches }
});
let save = DEFAULTS();
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s) save = Object.assign(save, s, { settings: Object.assign(save.settings, s.settings) });
} catch (e) { /* čuvanje nije dostupno */ }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const upg = i => save.upgrades[i] || (save.upgrades[i] = { engine: 0, nitro: 0, armor: 0 });
const carColor = i => save.colors[i] !== undefined ? save.colors[i] : CARS[i].color;

/* ---------- ZVUK (sintetizovan, bez fajlova) ---------- */
let AC, master, engine, engineGain, musicTimer, step = 0;
function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  AC = new C();
  master = AC.createGain(); master.connect(AC.destination);
  engine = AC.createOscillator(); engine.type = 'sawtooth';
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
  engineGain = AC.createGain(); engineGain.gain.value = 0;
  engine.connect(f); f.connect(engineGain); engineGain.connect(master); engine.start();
  applyVolume();
  const notes = [110, 110, 165, 220, 98, 98, 147, 196, 87, 87, 131, 175, 98, 147, 196, 247];
  musicTimer = setInterval(() => {
    if (!save.settings.music || document.hidden || state === 'paused') return;
    const n = notes[step++ % notes.length];
    tone(n, .16, 'triangle', .12);
    if (step % 2 === 0) tone(n * 4, .07, 'square', .025);
  }, 190);
}
function applyVolume() { if (master) master.gain.value = save.settings.volume / 100; }
function tone(freq, dur, type, vol, slide) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
}
const sfx = (...a) => { if (save.settings.sfx) tone(...a); };

/* ---------- THREE ---------- */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('canvas'), antialias: true }); }
catch (e) { $('error').classList.remove('hidden'); return; }
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, 1, .1, 600);
const hemi = new THREE.HemisphereLight(0xffffff, 0x445566, .7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, .9);
sun.position.set(14, 24, 10); sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 30, bottom: -30, far: 80 });
sun.shadow.bias = -.001;
scene.add(sun, sun.target);

const mats = {};
function mat(color, rough = .65, metal = 0, emissive = 0) {
  const k = [color, rough, metal, emissive].join();
  return mats[k] || (mats[k] = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).convertSRGBToLinear(), roughness: rough, metalness: metal,
    emissive: new THREE.Color(emissive).convertSRGBToLinear() }));
}
const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sph: new THREE.SphereGeometry(1, 20, 16),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 20),
  cone: new THREE.ConeGeometry(1, 1, 9),
  torus: new THREE.TorusGeometry(1, .14, 8, 24),
  plane: new THREE.PlaneGeometry(1, 1)
};
function mesh(parent, geo, m, pos, scale, rot, shadow = true) {
  const o = new THREE.Mesh(geo, m);
  if (pos) o.position.set(...pos);
  if (scale) o.scale.set(...scale);
  if (rot) o.rotation.set(...rot);
  o.castShadow = shadow; parent.add(o);
  return o;
}

/* ---------- LIKOVI ---------- */
/* Teodorino lice se crta na platnu i obavija oko glave (prednja strana je na x=256) */
const teoMats = {};
function teodoraFace(face) {
  if (teoMats[face]) return teoMats[face];
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#eab595'; x.fillRect(0, 0, 1024, 512);
  const blob = (px, py, r, color) => {
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(235,150,130,0)');
    x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  };
  const path = (color, draw, width) => {
    x.beginPath(); draw();
    if (width) { x.strokeStyle = color; x.lineWidth = width; x.lineCap = 'round'; x.stroke(); }
    else { x.fillStyle = color; x.fill(); }
  };
  [-1, 1].forEach(s => {
    blob(256 + s * 68, 298, 42, 'rgba(225,105,105,.45)');
    x.save(); x.translate(256 + s * 57, 252); x.scale(s, 1); // +x je ka slepoočnici
    blob(3, -15, 36, 'rgba(150,80,55,.55)'); // senka na kapku
    const closed = face === 'wink' && s === 1;
    const eye = () => { x.moveTo(-28, 3); x.quadraticCurveTo(-5, -21, 29, -9); x.quadraticCurveTo(8, 17, -28, 3); };
    if (closed) path('#0b0608', () => { x.moveTo(-28, -2); x.quadraticCurveTo(0, 12, 30, -8); }, 7);
    else {
    path('#fff', eye);
    x.save(); x.beginPath(); eye(); x.clip();
    path('#4a2717', () => x.arc(1, -3, 14, 0, 7));
    path('#100705', () => x.arc(1, -3, 7, 0, 7));
    path('#fff', () => x.arc(6, -8, 3.5, 0, 7));
    x.restore();
    // ajlajner sa "krilcem" i trepavice
    path('#0b0608', () => { x.moveTo(-29, 3); x.quadraticCurveTo(-6, -24, 29, -11); x.lineTo(48, -25); x.lineTo(32, -4); x.quadraticCurveTo(-3, -16, -29, 3); });
    for (let i = 0; i < 6; i++) path('#0b0608', () => { const px = -10 + i * 8; x.moveTo(px, -15 + Math.abs(i - 3)); x.quadraticCurveTo(px + 3, -24, px + 10, -27 + i); }, 2.5);
    path('#3a1d14', () => { x.moveTo(-18, 9); x.quadraticCurveTo(6, 14, 27, -5); }, 2);
    }
    // obrve: podignute kod iznenađenja, spuštene kod ozbiljnog lica
    x.translate(0, face === 'wow' ? -9 : 0);
    if (face === 'serious') x.rotate(.12);
    // guste tamne obrve sa lukom
    path('#1d100d', () => { x.moveTo(-31, -30); x.lineTo(-27, -42); x.quadraticCurveTo(-2, -53, 18, -52); x.quadraticCurveTo(34, -47, 48, -35); x.quadraticCurveTo(28, -42, 14, -41); x.quadraticCurveTo(-8, -38, -31, -30); });
    x.restore();
  });
  // nos
  path('rgba(150,85,60,.45)', () => { x.moveTo(247, 262); x.quadraticCurveTo(245, 282, 241, 291); }, 3);
  path('rgba(150,85,60,.7)', () => { x.moveTo(243, 296); x.quadraticCurveTo(256, 305, 269, 296); }, 3);
  if (face === 'big' || face === 'tongue') { // širok osmeh
    path('#551a22', () => { x.moveTo(214, 322); x.quadraticCurveTo(256, 330, 298, 322); x.quadraticCurveTo(256, 382, 214, 322); });
    path('#fff', () => { x.moveTo(222, 326); x.quadraticCurveTo(256, 334, 290, 326); x.quadraticCurveTo(256, 348, 222, 326); });
    path('#a23f47', () => { x.moveTo(214, 322); x.quadraticCurveTo(256, 330, 298, 322); x.quadraticCurveTo(256, 382, 214, 322); }, 7);
    if (face === 'tongue') path('#e8697a', () => { x.moveTo(240, 350); x.quadraticCurveTo(238, 386, 256, 386); x.quadraticCurveTo(274, 386, 272, 350); });
  } else if (face === 'wow') {
    path('#551a22', () => x.ellipse(256, 338, 18, 24, 0, 0, 7));
    path('#a23f47', () => x.ellipse(256, 338, 18, 24, 0, 0, 7), 9);
  } else if (face === 'smile') {
    path('#a23f47', () => { x.moveTo(218, 322); x.quadraticCurveTo(256, 366, 294, 322); x.quadraticCurveTo(256, 340, 218, 322); });
    path('#551a22', () => { x.moveTo(218, 322); x.quadraticCurveTo(256, 344, 294, 322); }, 3);
  } else {
  // pune usne, tamna nijansa
  path('#8c3038', () => { x.moveTo(222, 331); x.quadraticCurveTo(240, 312, 250, 314); x.lineTo(256, 318); x.lineTo(262, 314); x.quadraticCurveTo(272, 312, 290, 331); x.quadraticCurveTo(256, 338, 222, 331); });
  path('#a23f47', () => { x.moveTo(222, 331); x.quadraticCurveTo(256, 337, 290, 331); x.quadraticCurveTo(275, 355, 256, 355); x.quadraticCurveTo(237, 355, 222, 331); });
  path('#551a22', () => { x.moveTo(222, 331); x.quadraticCurveTo(256, 338, 290, 331); }, 2.5);
  path('rgba(255,200,200,.5)', () => { x.moveTo(244, 345); x.quadraticCurveTo(256, 348, 268, 345); }, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
  return (teoMats[face] = new THREE.MeshStandardMaterial({ map: tex, roughness: .7 }));
}
/* kalota kose sa otvorom za lice i razdeljkom po sredini */
function hairCapGeo() {
  const base = new THREE.SphereGeometry(1, 64, 48).toNonIndexed();
  const src = base.attributes.position.array, out = [];
  for (let i = 0; i < src.length; i += 9) {
    const cx = (src[i] + src[i + 3] + src[i + 6]) / 3;
    const cy = (src[i + 1] + src[i + 4] + src[i + 7]) / 3;
    const cz = (src[i + 2] + src[i + 5] + src[i + 8]) / 3;
    const face = cz > .25 && Math.abs(cx) < .76 && cy < .76 - cx * cx * .75;
    if (!face && !(cy < -.55 && cz > -.2)) for (let k = 0; k < 9; k++) out.push(src[i + k]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  g.computeVertexNormals();
  return g;
}
function makeCharacter(id) {
  const girl = id === 'teodora', L = lookOf(id);
  const g = new THREE.Group();
  const skin = mat(girl ? 0xeeb995 : 0xe9b08c, .75);
  const hair = mat(girl ? 0xf2202a : 0x6b533c, girl ? .4 : .55, 0, girl ? 0x2a0002 : 0);
  const top = mat(L.topColor, .8), white = mat(0xf2f2f2), dark = mat(0x17171f, .6);
  const trim = L.topColor === 0xf2f2f2 || L.topColor === 0xf8f6f4 ? dark : white;
  const jacket = L.top === 'jakna', hoodie = L.top === 'duks';
  const longSleeve = jacket || hoodie || L.top === 'duga';
  // noge i obuća
  const shoe = mat(L.shoeColor, .55);
  [-.17, .17].forEach(x => {
    mesh(g, G.cyl, mat(L.pants), [x, .32, 0], [.13, .64, .13]);
    if (L.shoes === 'cizme') {
      mesh(g, G.cyl, shoe, [x, .18, 0], [.155, .32, .155]);
      mesh(g, G.box, shoe, [x, .06, .07], [.27, .13, .38]);
    } else if (L.shoes === 'cipele') {
      mesh(g, G.sph, shoe, [x, .06, .09], [.13, .08, .24]);
    } else {
      mesh(g, G.box, shoe, [x, .075, .06], [.24, .11, .38]);
      mesh(g, G.box, mat(L.shoeColor === 0xf4f4f4 ? 0xbfc3cc : 0xf4f4f4), [x, .022, .06], [.26, .045, .4]);
    }
  });
  // telo
  const wide = jacket || hoodie ? 1.1 : 1;
  mesh(g, G.cyl, top, [0, .97, 0], [(girl ? .27 : .33) * wide, .68, .22 * wide]);
  mesh(g, G.sph, top, [0, 1.3, 0], [(girl ? .32 : .4) * wide, .18, .24 * wide]);
  if (L.top === 'polo') {
    [-1, 1].forEach(s => mesh(g, G.box, trim, [s * .11, 1.42, .19], [.2, .045, .06], [0, 0, s * .5]));
    [1.25, 1.1].forEach(y => mesh(g, G.sph, trim, [0, y, .235], [.025, .025, .015]));
  } else if (hoodie) {
    mesh(g, G.sph, top, [0, 1.36, -.2], [.27, .18, .16]); // kapuljača
    mesh(g, G.box, top, [0, .84, .23], [.34, .17, .05]); // džep
    [-.07, .07].forEach(x => mesh(g, G.box, trim, [x, 1.22, .25], [.018, .24, .018]));
  } else if (jacket) {
    mesh(g, G.box, L.topColor === 0xf2f2f2 ? dark : white, [0, 1.05, .235], [.12, .52, .03]);
    [-1, 1].forEach(s => mesh(g, G.box, top, [s * .12, 1.34, .24], [.09, .24, .04], [0, 0, -s * .45]));
  }
  // ruke
  const arms = [-1, 1].map(s => {
    const a = new THREE.Group(); a.position.set(s * (girl ? .34 : .42) * wide, 1.3, 0);
    mesh(a, G.cyl, top, [0, longSleeve ? -.22 : -.12, 0], [.09, longSleeve ? .46 : .24, .09]);
    if (!longSleeve) mesh(a, G.cyl, skin, [0, -.36, 0], [.075, .28, .075]);
    mesh(a, G.sph, skin, [0, -.54, 0], [.09, .1, .09]);
    a.rotation.z = s * .14; g.add(a); return a;
  });
  // glava i izraz lica
  const head = new THREE.Group(); head.position.y = 1.88; g.add(head);
  mesh(head, G.sph, girl ? teodoraFace(L.face) : skin, [0, 0, 0], [.42, .47, .4]);
  mesh(g, G.cyl, skin, [0, 1.47, 0], [.11, .14, .11]);
  const surprised = L.face === 'wow';
  [-1, 1].forEach(s => {
    mesh(head, G.sph, skin, [s * .42, -.02, 0], [.06, .1, .07]);
    if (girl) { // biserne alke
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        mesh(head, G.sph, mat(0xfdf6ee, .2, .3, 0x333333), [s * .455, -.2 + Math.sin(a) * .085, .08 + Math.cos(a) * .085], [.022, .022, .022], null, false);
      }
      return;
    }
    if (L.face === 'wink' && s === 1) mesh(head, G.box, mat(0x17100d), [s * .15, .02, .39], [.15, .022, .03], [0, s * .3, 0]);
    else {
      const k = surprised ? 1.25 : 1;
      mesh(head, G.sph, mat(0xffffff, .3), [s * .15, .02, .36], [.09 * k, .06 * k, .05]);
      mesh(head, G.sph, mat(0x3b2013, .2), [s * .15, .02, .405], [.045, .048, .02]);
      mesh(head, G.sph, mat(0xffffff, .2, 0, 0xffffff), [s * .15 + .015, .04, .425], [.012, .012, .008], null, false);
    }
    const tilt = L.face === 'serious' ? s * .28 : s * .06;
    mesh(head, G.box, mat(0x17100d), [s * .16, surprised ? .18 : .13, .38], [.17, .04, .03], [0, s * .3, tilt]);
  });
  mesh(head, G.sph, skin, [0, -.085, .39], girl ? [.036, .052, .035] : [.055, .075, .065]);
  if (girl) teodoraHair(head, L.hair, hair);
  else {
    const lip = mat(0xa9524a), mouth = mat(0x4a1414, .6);
    if (L.face === 'big' || L.face === 'tongue') {
      mesh(head, G.sph, mouth, [0, -.22, .35], [.13, .075, .04]);
      mesh(head, G.box, white, [0, -.18, .385], [.17, .028, .015]);
      if (L.face === 'tongue') mesh(head, G.sph, mat(0xe8697a, .5), [0, -.27, .385], [.065, .08, .025]);
    } else if (surprised) mesh(head, G.sph, mouth, [0, -.23, .355], [.06, .08, .035]);
    else if (L.face === 'serious') mesh(head, G.box, lip, [0, -.22, .37], [.17, .025, .02]);
    else {
      const smile = G.smile || (G.smile = new THREE.TorusGeometry(1, .17, 8, 20, Math.PI));
      mesh(head, smile, lip, [0, -.2, .355], [.11, .08, .08], [0, 0, Math.PI], false);
    }
    stefanHair(head, L.hair, hair);
  }
  // prirodnije proporcije: duže noge i manja glava
  g.children.forEach(o => {
    if (o.position.y >= .8) o.position.y += .26;
    else if (o.position.y > .25) { o.position.y = .45; o.scale.y = .92; }
  });
  head.position.y = 2.13; head.scale.setScalar(.8);
  g.userData = { head, arms };
  return g;
}
function stefanHair(head, style, hair) {
  const sides = mat(0x3b2c20, .9);
  mesh(head, G.sph, sides, [0, .09, -.06], [.445, .44, .42]);
  if (style === 'buzz') { mesh(head, G.sph, sides, [0, .17, -.03], [.435, .36, .41]); return; }
  mesh(head, G.sph, hair, [0, .33, -.02], [.43, .23, .42]);
  if (style === 'up') { // podignuta frizura
    for (let i = -3; i <= 3; i++) {
      mesh(head, G.cone, hair, [i * .095, .52 - Math.abs(i) * .025, .2], [.1, .28, .1], [.35, 0, -i * .09]);
      mesh(head, G.cone, hair, [i * .095, .53 - Math.abs(i) * .025, -.02], [.1, .24, .1], [-.2, 0, -i * .09]);
    }
  } else if (style === 'side') { // razdeljak sa strane
    mesh(head, G.sph, hair, [.1, .39, .14], [.34, .15, .3], [0, 0, -.18]);
    mesh(head, G.sph, hair, [-.28, .36, .13], [.17, .11, .25], [0, 0, .5]);
  } else { // šiške
    for (let i = -4; i <= 4; i++) {
      mesh(head, G.cone, hair, [i * .075, .31 - Math.abs(i) * .008, .33 - Math.abs(i) * .022],
        [.065, .2, .045], [Math.PI - .35, 0, i * .03]);
    }
  }
}
function teodoraHair(head, style, bright) {
  const std = G.rootMat || (G.rootMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x8f0c18).convertSRGBToLinear(), roughness: .5, side: THREE.DoubleSide }));
  mesh(head, G.cap || (G.cap = hairCapGeo()), std, [0, .025, -.015], [.458, .505, .44]);
  const dim = mat(0xd3101f, .45);
  const tube = (key, pts, r, m) => {
    mesh(head, G[key] || (G[key] = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 44, r, 10)), m);
    mesh(head, G.sph, m, pts[pts.length - 1], [r * .9, r, r * .9]);
  };
  // [početak x, početak z, kraj x, kraj z, dužina, debljina]
  const long = [
    [.34, .2, .47, .12, 1.45, .075], [.4, .06, .56, .08, 1.6, .095], [.43, -.1, .53, -.12, 1.75, .12],
    [.36, -.26, .42, -.28, 1.85, .14], [.22, -.36, .26, -.35, 1.9, .15], [.07, -.4, .09, -.38, 1.95, .15],
    [.4, .14, .3, .33, 1.25, .06]
  ];
  const locks = list => [-1, 1].forEach(s => list.forEach(([x0, z0, x1, z1, len, r, wave], j) => {
    const pts = [[s * x0 * .35, .47, z0 * .45], [s * x0 * .95, .27, z0]];
    for (let i = 1; i <= 8; i++) {
      const k = i / 8, w = Math.sin(i * 1.75 + j * 1.3) * wave * Math.min(1, k * 2);
      pts.push([s * (x0 + (x1 - x0) * k + w), .27 - len * k, z0 + (z1 - z0) * k + w * .5]);
    }
    tube([style, s, j].join(), pts, r, j % 3 === 2 ? dim : bright);
  }));
  if (style === 'straight') locks(long.map(l => [...l, 0]));
  else if (style === 'bob') locks(long.slice(0, 6).map(l => [l[0], l[1], l[2] * .75, l[3], .62, l[5], 0]));
  else if (style === 'pony' || style === 'bun') {
    locks([[.38, .17, .43, .13, .55, .05, .05]]); // pramenovi uz lice
    mesh(head, G.torus, mat(0x17171f), style === 'bun' ? [0, .52, -.14] : [0, .38, -.4], [.14, .14, .14], [style === 'bun' ? 1.25 : .5, 0, 0]);
    if (style === 'bun') {
      mesh(head, G.sph, bright, [0, .64, -.16], [.24, .2, .23]);
      mesh(head, G.torus, dim, [0, .65, -.16], [.19, .19, .5], [1.2, .2, 0]);
    } else {
      [-.09, 0, .09].forEach((x, j) => tube('pony' + j,
        [[0, .38, -.4], [x, .5, -.62], [x * 2, .15, -.72], [x * 2.6, -.4, -.66], [x * 1.6, -.95, -.55]], .12, j === 1 ? dim : bright));
    }
  } else locks(long.map(l => [...l, .065]));
}

/* portreti likova za meni i HUD */
const faces = {};
let portraitR;
function renderPortraits() {
  if (!portraitR) {
    portraitR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    portraitR.setSize(256, 256); portraitR.outputEncoding = THREE.sRGBEncoding;
  }
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 20);
  cam.position.set(.35, 2.15, 3); cam.lookAt(0, 1.98, 0);
  DRIVERS.forEach(d => {
    const s = new THREE.Scene();
    s.background = new THREE.Color(d.id === 'stefan' ? 0x2a4fa8 : 0xa8285a);
    s.add(new THREE.HemisphereLight(0xffffff, 0x555566, .85));
    const l = new THREE.DirectionalLight(0xffffff, .65); l.position.set(2, 3, 4); s.add(l);
    s.add(makeCharacter(d.id));
    portraitR.render(s, cam);
    faces[d.id] = portraitR.domElement.toDataURL();
  });
}

/* ---------- AUTOMOBILI ---------- */
function extrude(points, width) {
  const s = new THREE.Shape();
  points.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]));
  const geo = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: true, bevelSize: .08, bevelThickness: .1, bevelSegments: 3 });
  geo.translate(0, 0, -width / 2); geo.rotateY(Math.PI / 2); // x profila -> -z (napred)
  return geo;
}
const bodyCache = {};
function makeCar(style, color, riders, open) {
  const car = new THREE.Group(), body = new THREE.Group(); car.add(body);
  const paint = mats['paint' + color] || (mats['paint' + color] = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color).convertSRGBToLinear(), metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .08 }));
  const black = mat(0x0c0d12, .5), chrome = mat(0xdde3ea, .2, .9);
  const suv = style === 'suv', low = style === 'hyper';
  const h = suv ? 1.05 : low ? .62 : .72;
  const key = style;
  const geo = bodyCache[key] || (bodyCache[key] = extrude(
    suv ? [[-1.9, .35], [2, .35], [2.05, .85], [1.2, 1.05], [-1.95, 1.05]]
        : [[-1.95, .32], [1.95, .32], [2.15, .55], [1, h], [.7, h + .08], [-1.1, h + .08], [-1.95, h + .02]], 1.7));
  mesh(body, geo, paint);
  const top = suv ? 1.12 : h + .16;
  if (open) { // otvoren krov da se vide vozači
    mesh(body, G.box, mat(0x9fd4ff, .05, .6), [0, top + .2, -.75], [1.55, .42, .05], [-.55, 0, 0]);
    mesh(body, G.box, black, [0, top + .02, .2], [1.45, .08, 1.3]);
    [-.45, .45].forEach(x => mesh(body, G.box, black, [x, top + .14, .65], [.55, .36, .14]));
    mesh(body, G.torus, black, [-.42, top + .28, -.4], [.22, .22, .22], [-.4, 0, 0]);
  } else {
    mesh(body, G.box, mat(0x14253d, .08, .7), [0, top + .2, .15], [1.5, .46, 1.7]);
    mesh(body, G.box, paint, [0, top + .46, .2], [1.42, .09, 1.45]);
  }
  riders.forEach((id, i) => {
    const c = makeCharacter(id);
    c.scale.setScalar(.66);
    c.position.set(i ? .45 : -.42, top - .55, .25);
    c.rotation.y = Math.PI; // gledaju napred
    c.userData.arms.forEach(a => { a.rotation.x = -1.15; });
    body.add(c);
    (car.userData.riders || (car.userData.riders = [])).push(c);
  });
  if (style === 'gt' || low) {
    [-.65, .65].forEach(x => mesh(body, G.box, black, [x, h + .25, 1.8], [.08, .3, .15]));
    mesh(body, G.box, low ? black : paint, [0, h + .42, 1.85], [1.9, .07, .42]);
  }
  if (suv) {
    [-.7, .7].forEach(x => mesh(body, G.box, chrome, [x, 1.2, 1.2], [.07, .07, 1.2]));
    mesh(body, G.cyl, black, [0, .85, 2.12], [.42, .25, .42], [Math.PI / 2, 0, 0]);
  }
  mesh(body, G.box, black, [0, .36, 0], [1.93, .16, 3.4]);
  [-.6, .6].forEach(x => {
    mesh(body, G.box, mat(0xfff6c8, .2, 0, 0xfff0a0), [x, h - .12, -2.13], [.4, .11, .08], null, false);
    mesh(body, G.box, mat(0xff1522, .2, 0, 0xaa0010), [x, h - .08, 2.06], [.5, .13, .08], null, false);
    mesh(body, G.cyl, chrome, [x * .8, .36, 2.05], [.1, .2, .1], [Math.PI / 2, 0, 0]);
  });
  const wheels = [];
  const r = suv ? .46 : .39;
  [[-.93, -1.3], [.93, -1.3], [-.93, 1.3], [.93, 1.3]].forEach(([x, z]) => {
    const hub = new THREE.Group(); hub.position.set(x, r, z); car.add(hub);
    const spin = new THREE.Group(); hub.add(spin);
    mesh(spin, G.cyl, black, [0, 0, 0], [r, .32, r], [0, 0, Math.PI / 2]);
    mesh(spin, G.cyl, chrome, [0, 0, 0], [r * .58, .34, r * .58], [0, 0, Math.PI / 2]);
    [0, 1.05, 2.1].forEach(a => mesh(spin, G.box, black, [0, 0, 0], [.36, r * 1.05, .07], [a, 0, 0]));
    wheels.push({ hub, spin, front: z < 0 });
  });
  car.userData.wheels = wheels;
  car.userData.body = body;
  car.userData.flames = [-.48, .48].map(x => {
    const f = mesh(car, G.cone, new THREE.MeshBasicMaterial({ color: 0x32e6ff, transparent: true, opacity: .85 }),
      [x, .36, 2.55], [.13, .9, .13], [Math.PI / 2, 0, 0], false);
    f.visible = false; return f;
  });
  return car;
}

/* ---------- SVET ---------- */
const ROAD_W = 12, LANES = [-4.2, -1.4, 1.4, 4.2], SEG = 8, NSEG = 40;
let world, segments = [], sceneryObjs = [], particles = [];
let track = TRACKS[0];
const dist2curve = d => Math.sin(d * .0085) * 26 + Math.sin(d * .0037 + 2) * 22;
let travelled = 0;
/* bočni pomak puta na rastojanju z ispred igrača (krivine) */
const curveAt = ahead => {
  const d = travelled;
  const slope = (dist2curve(d + 8) - dist2curve(d)) / 8;
  return dist2curve(d + ahead) - dist2curve(d) - slope * ahead;
};

function windowTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 64, 128);
  for (let i = 4; i < 60; i += 12) for (let j = 4; j < 124; j += 12) {
    if (Math.random() < .5) { x.fillStyle = pick(['#ffd36b', '#8fe8ff', '#fff1c1']); x.fillRect(i, j, 6, 7); }
  }
  return new THREE.CanvasTexture(c);
}
const cityMats = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ color: 0x151a30, emissive: 0xffffff, emissiveMap: windowTexture() }));

function makeScenery(kind) {
  const g = new THREE.Group();
  if (kind === 'city') {
    const h = rnd(8, 30);
    mesh(g, G.box, pick(cityMats), [0, h / 2, 0], [rnd(5, 8), h, rnd(5, 8)], null, false);
  } else if (kind === 'trees' && Math.random() < .7 || kind === 'pines') {
    const snow = kind === 'pines';
    mesh(g, G.cyl, mat(0x6b4428), [0, .9, 0], [.3, 1.8, .3]);
    [0, 1, 2].forEach(i => mesh(g, G.cone, mat(i === 2 && snow ? 0xffffff : snow ? 0x2f6b55 : 0x2f7d32),
      [0, 2.3 + i * 1.1, 0], [1.9 - i * .45, 2, 1.9 - i * .45]));
    g.scale.setScalar(rnd(.8, 1.5));
  } else {
    mesh(g, G.sph, mat(0x7d7f86, .95), [0, .6, 0], [rnd(1, 2.4), rnd(.7, 1.6), rnd(1, 2)]);
  }
  return g;
}
function makeLamp(side) {
  const g = new THREE.Group();
  mesh(g, G.cyl, mat(0x555a66, .4, .7), [0, 2.6, 0], [.09, 5.2, .09]);
  mesh(g, G.box, mat(0x555a66, .4, .7), [-side * .6, 5.2, 0], [1.3, .1, .1]);
  mesh(g, G.sph, mat(0xfff3c0, .4, 0, 0xffe28a), [-side * 1.2, 5.1, 0], [.25, .15, .25], null, false);
  return g;
}

/* teksture i nebo, sve se crta u kodu */
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
const grain = (base, tones, n) => canvasTex(256, 256, x => {
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { x.fillStyle = pick(tones); x.fillRect(Math.random() * 256, Math.random() * 256, rnd(1, 3), rnd(1, 4)); }
});
const asphaltTex = grain('#d8d8d8', ['#ffffff', '#a8a8a8', '#c0c0c0', '#8c8c8c'], 7000);
const groundTex = grain('#dddddd', ['#ffffff', '#b4b4b4', '#cacaca', '#9a9a9a'], 5000);
const SKIES = { sunset: ['#2f4a8a', '#c9719a', '#ffc08a'], night: ['#03040c', '#0b1236', '#26306a'], snow: ['#5b93d6', '#a9cdf0', '#e6f2fb'] };
let envTarget, groundMap;
function makeSky(id) {
  const tex = canvasTex(512, 256, x => {
    const [a, b, c] = SKIES[id], g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, a); g.addColorStop(.32, b); g.addColorStop(.48, c); g.addColorStop(1, c);
    x.fillStyle = g; x.fillRect(0, 0, 512, 256);
    if (id === 'night') for (let i = 0; i < 160; i++) { x.fillStyle = '#fff'; x.fillRect(Math.random() * 512, Math.random() * 110, 1, 1); }
  });
  if (scene.background && scene.background.isTexture) scene.background.dispose();
  scene.background = tex;
  const pm = new THREE.PMREMGenerator(renderer);
  if (envTarget) envTarget.dispose();
  envTarget = pm.fromEquirectangular(tex); scene.environment = envTarget.texture; pm.dispose();
}

function buildWorld(t) {
  track = t;
  if (world) {
    scene.remove(world);
    world.traverse(o => { if (o.userData.own) o.geometry.dispose(); });
  }
  world = new THREE.Group(); scene.add(world);
  segments = []; sceneryObjs = [];
  const lin = c => new THREE.Color(c).convertSRGBToLinear();
  // nebo i magla se ne konvertuju (r128 ih ne enkodira kao materijale)
  makeSky(t.id);
  scene.fog = new THREE.Fog(t.fog, 70, 270);
  hemi.intensity = t.amb * .55; sun.color.set(t.sun); sun.intensity = t.id === 'night' ? .5 : .95;
  const ground = mesh(world, G.plane, mat(t.ground, .95), [0, -.06, -130], [600, 420, 1], [-Math.PI / 2, 0, 0], false);
  ground.receiveShadow = true;
  if (groundMap) groundMap.dispose();
  groundMap = groundTex.clone(); groundMap.needsUpdate = true; groundMap.repeat.set(75, 52.5);
  ground.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(t.ground).convertSRGBToLinear(), map: groundMap, roughness: 1 });
  // planine na horizontu
  if (t.id !== 'night') for (let i = 0; i < 16; i++) {
    const x = (i % 2 ? 1 : -1) * (55 + (i >> 1) * 22), h = rnd(30, 65), z = -rnd(215, 250);
    mesh(world, G.cone, mat(t.id === 'snow' ? 0x8fa3bd : 0x56627a, 1), [x, h / 2 - 2, z], [h * .9, h, h * .5], null, false);
    mesh(world, G.cone, mat(0xf4f7fb, .9), [x, h * .84 - 2, z + .5], [h * .29, h * .32, h * .17], null, false);
  }
  // put kao traka čiji se vrhovi savijaju po krivini
  const strip = (x0, x1, color, y, dashed) => {
    for (let i = 0; i < (dashed ? 1 : 2); i++) {
      const geo = new THREE.PlaneGeometry(1, 1, 1, NSEG * (dashed ? 4 : 2));
      const m = mesh(world, geo, mat(Array.isArray(color) ? 0xffffff : color, .85), null, null, null, false);
      m.userData.own = true; m.receiveShadow = true; m.frustumCulled = false;
      segments.push({ m, x0, x1, y, dashed, curb: Array.isArray(color) ? color : null });
      break;
    }
  };
  strip(-ROAD_W / 2, ROAD_W / 2, t.id === 'snow' ? 0x565d6b : 0x34363f, 0);
  [-1, 1].forEach(s => {
    strip(s * (ROAD_W / 2), s * (ROAD_W / 2 + .8), [0xe02a35, 0xf4f4f4], .012);
    strip(s * (ROAD_W / 2 - .35), s * (ROAD_W / 2 - .2), 0xffffff, .014);
  });
  [-2.8, 0, 2.8].forEach(x => strip(x - .08, x + .08, x === 0 ? 0xffcc33 : 0xffffff, .016, true));
  segments[0].asphalt = true;
  segments.forEach(prepareStrip);
  // ograda, lampe, okolina
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1;
    const o = makeScenery(t.scenery);
    o.userData = { x: side * (t.scenery === 'city' ? rnd(15, 34) : rnd(11, 40)), d: i * 4.2 };
    world.add(o); sceneryObjs.push(o);
  }
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const o = makeLamp(side); o.userData = { x: side * 7.6, d: i * 25 };
    world.add(o); sceneryObjs.push(o);
  }
  for (let i = 0; i < 80; i++) {
    const side = i % 2 ? 1 : -1, o = new THREE.Group();
    mesh(o, G.box, mat(0xbfc5ce, .35, .8), [0, .55, 0], [.12, .28, 6.6], null, false);
    mesh(o, G.box, mat(0x70757f, .5, .5), [0, .3, 0], [.14, .6, .14], null, false);
    o.userData = { x: side * 7.2, d: Math.floor(i / 2) * 6.6, rail: true };
    world.add(o); sceneryObjs.push(o);
  }
  // kapija cilja
  const gate = new THREE.Group();
  [-6.9, 6.9].forEach(x => mesh(gate, G.box, mat(0x20264f), [x, 3, 0], [.5, 6, .5]));
  for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++)
    mesh(gate, G.box, mat((i + j) % 2 ? 0x111111 : 0xffffff), [-6.33 + i * .666, 5.4 + j * .6, 0], [.666, .6, .3]);
  gate.visible = false; world.add(gate); world.userData.gate = gate;
}
function prepareStrip(s) {
  const pos = s.m.geometry.attributes.position, rows = pos.count / 2;
  // bez indeksa, da bi svako polje imalo svoju boju
  const geo = new THREE.BufferGeometry();
  const verts = new Float32Array((rows - 1) * 6 * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  const normals = new Float32Array(verts.length);
  for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  if (s.curb) {
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(verts.length), 3));
    s.m.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 });
  }
  if (s.asphalt) {
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((rows - 1) * 12), 2));
    s.m.material = new THREE.MeshStandardMaterial({ color: s.m.material.color, map: asphaltTex, roughness: .8 });
  }
  s.m.geometry.dispose(); s.m.geometry = geo; s.rows = rows - 1;
}
function updateStrips() {
  const len = SEG * NSEG;
  const c = new THREE.Color();
  segments.forEach(s => {
    const geo = s.m.geometry, v = geo.attributes.position.array, step = len / s.rows;
    const off = travelled % step, base = Math.floor(travelled / step);
    const a = Math.min(s.x0, s.x1), b = Math.max(s.x0, s.x1);
    let k = 0;
    for (let i = 0; i < s.rows; i++) {
      const n = base + i;
      const d0 = i * step - off - 16;
      let d1 = d0 + step;
      if (s.dashed && n % 2) d1 = d0; // praznina između crtica
      const c0 = curveAt(d0), c1 = curveAt(d1);
      const quad = [[a + c0, d0], [b + c0, d0], [b + c1, d1], [a + c0, d0], [b + c1, d1], [a + c1, d1]];
      if (s.curb) c.set(s.curb[n % 2]).convertSRGBToLinear();
      quad.forEach(([x, d]) => {
        if (s.curb) geo.attributes.color.array.set([c.r, c.g, c.b], k);
        if (s.asphalt) geo.attributes.uv.array.set([x / 4, ((travelled + d) % 4000) / 4], k / 3 * 2);
        v[k] = x; v[k + 1] = s.y; v[k + 2] = -d; k += 3;
      });
    }
    geo.attributes.position.needsUpdate = true;
    if (s.asphalt) geo.attributes.uv.needsUpdate = true;
    if (s.curb) geo.attributes.color.needsUpdate = true;
  });
}
function updateScenery(moved) {
  groundMap.offset.y = (travelled / 8) % 1;
  sceneryObjs.forEach(o => {
    const u = o.userData;
    u.d -= moved;
    if (u.d < -25) u.d += u.rail ? 40 * 6.6 : u.x && Math.abs(u.x) === 7.6 ? 300 : 70 * 4.2;
    o.position.set(u.x + curveAt(u.d), 0, -u.d);
    if (u.rail) o.rotation.y = -Math.atan((curveAt(u.d + 3) - curveAt(u.d - 3)) / 6);
  });
}

/* ---------- ČESTICE ---------- */
function burst(x, y, z, color, n, power) {
  for (let i = 0; i < n; i++) {
    const p = mesh(scene, G.box, mat(color, .5, 0, color), [x, y, z], null, null, false);
    p.scale.setScalar(rnd(.08, .22));
    particles.push({ p, v: new THREE.Vector3(rnd(-1, 1) * power, rnd(.3, 1.4) * power, rnd(-1, 1) * power), life: rnd(.35, .8) });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const q = particles[i];
    q.life -= dt; q.v.y -= 18 * dt;
    q.p.position.addScaledVector(q.v, dt); q.p.rotation.x += dt * 9;
    if (q.life <= 0) { scene.remove(q.p); particles.splice(i, 1); }
  }
}

/* ---------- MENI SCENA ---------- */
let showcase, screen = 'menu', viewCar = save.car;
function buildShowcase() {
  if (showcase) scene.remove(showcase);
  showcase = new THREE.Group(); scene.add(showcase);
  const shown = screen === 'cars' ? viewCar : save.car;
  if (screen === 'look') { // samo lik koji se oblači
    const c = makeCharacter(lookWho);
    c.position.set(0, .2, 1.8); showcase.add(c);
    showcase.userData.chars = [c];
    mesh(showcase, G.cyl, mat(0x2a2f55, .3, .6), [0, .08, 1.8], [1.5, .16, 1.5]).receiveShadow = true;
    return;
  }
  const riding = screen === 'hang' && hang.act === 'ride';
  const car = makeCar(CARS[shown].style, carColor(shown), riding ? [save.driver, DRIVERS.find(d => d.id !== save.driver).id] : [], true);
  car.position.set(0, .2, -.6); showcase.add(car); showcase.userData.car = car;
  const other = DRIVERS.find(d => d.id !== save.driver).id;
  const chars = [save.driver, other].map((id, i) => {
    const c = makeCharacter(id);
    c.userData.id = id;
    c.position.set(i ? 2 : -2, .2, 1.8); c.rotation.y = i ? -.25 : .25;
    showcase.add(c); return c;
  });
  showcase.userData.chars = chars;
  const disc = mesh(showcase, G.cyl, mat(0x2a2f55, .3, .6), [0, .08, .4], [4.3, .16, 4.3]);
  disc.receiveShadow = true;
  mesh(showcase, G.torus, mat(0xff2d55, .4, 0, 0xff2d55), [0, .18, .4], [4.3, 4.3, .5], [Math.PI / 2, 0, 0], false);
}
function showScreen(name) {
  screen = name;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === 'scr-' + name));
  if (name === 'cars') viewCar = save.car;
  renderUI();
  if (name === 'hang') { hang.act = 'wave'; hang.t = 0; }
  if (state === 'menu') buildShowcase();
}

/* ---------- DRUŽENJE ---------- */
const WHO = [{ id: 'both', name: 'Oboje' }, { id: 'stefan', name: 'Stefan' }, { id: 'teodora', name: 'Teodora' }];
const ACTS = [
  { id: 'wave', name: '👋 Mahanje' }, { id: 'dance', name: '💃 Ples' }, { id: 'jump', name: '🤸 Skakanje' },
  { id: 'five', name: '🙌 Baci pet' }, { id: 'walk', name: '🚶 Šetnja' }, { id: 'ride', name: '🚗 Krug autom' },
  { id: 'horn', name: '📢 Truba' }, { id: 'fire', name: '🎆 Vatromet' }
];
const hang = { who: 'both', act: 'wave', t: 0, next: 0 };
function honk() { sfx(370, .45, 'square', .18); sfx(466, .45, 'square', .18); }
function doAct(id) {
  initAudio(); hang.act = id; hang.t = 0; hang.next = 0;
  buildShowcase();
  if (id === 'horn') honk();
  else sfx(660, .15, 'triangle', .2, 990);
}
function animateHang(dt) {
  const { car, chars } = showcase.userData, t = hang.t += dt;
  const act = hang.act, both = act === 'five' || act === 'ride';
  car.rotation.y = .5;
  chars.forEach((c, i) => {
    const u = c.userData, side = i ? 1 : -1;
    const active = both || hang.who === 'both' || hang.who === u.id;
    c.position.set(side * 2, .2, 1.8); c.rotation.set(0, -side * .25, 0);
    u.head.rotation.set(0, 0, 0);
    u.arms.forEach((a, j) => a.rotation.set(0, 0, (j ? 1 : -1) * .14));
    if (!active) return;
    const beat = Math.sin(t * 7 + i);
    if (act === 'wave' || act === 'horn') {
      u.arms[i].rotation.z = side * (2.4 + beat * .3);
      u.arms[i].rotation.x = Math.sin(t * 7 + i) * .25;
      u.head.rotation.y = Math.sin(t * 2 + i) * .12;
    }
    else if (act === 'dance') {
      c.rotation.y += Math.sin(t * 3.5 + i * 3) * .7; c.position.y += Math.abs(beat) * .18;
      u.arms.forEach((a, j) => { a.rotation.z = (j ? 1 : -1) * (1.7 + Math.sin(t * 7 + j * 3) * .9); });
      u.head.rotation.z = beat * .15;
    } else if (act === 'jump' || act === 'fire') {
      const h = Math.abs(Math.sin(t * 4 + i * .6));
      c.position.y += h * (act === 'jump' ? 1 : .25);
      u.arms.forEach((a, j) => { a.rotation.z = (j ? 1 : -1) * (1 + h * 1.7); });
      if (act === 'fire') u.head.rotation.x = -.3;
    } else if (act === 'five') {
      const k = Math.min(1, t / 1.2) * (1 - clamp((t - 2.2) / .8, 0, 1));
      c.position.x = side * (2 - 1.35 * k); c.rotation.y = -side * (.25 + 1.1 * k);
      // Obe unutrašnje ruke podižu se ka sredini da se jasno vidi petica.
      const innerArm = u.arms[i ? 0 : 1];
      innerArm.rotation.z = -side * (1.9 * k);
      innerArm.rotation.x = -1.15 * k;
      u.head.rotation.y = -side * .3 * k;
    } else if (act === 'walk') {
      const a = t * .8 + i * .55;
      c.position.set(Math.sin(a) * 3.2, .2 + Math.abs(Math.sin(t * 7)) * .05, .4 + Math.cos(a) * 2.6);
      c.rotation.y = Math.atan2(Math.cos(a) * 3.2, -Math.sin(a) * 2.6);
      u.arms.forEach((arm, j) => { arm.rotation.x = Math.sin(t * 7 + j * Math.PI) * .6; });
    }
  });
  chars.forEach(c => { c.visible = act !== 'ride'; });
  if (act === 'ride') { // auto sa vozačem i suvozačem pravi krug
    const a = t * 1.3;
    car.position.set(Math.sin(a) * 2.4, .2, .4 + Math.cos(a) * 2);
    car.rotation.y = Math.atan2(-Math.cos(a) * 2.4, Math.sin(a) * 2);
    car.userData.wheels.forEach(w => { w.spin.rotation.x -= dt * 8; });
  }
  if (act === 'fire' && (hang.next -= dt) <= 0) {
    hang.next = .35;
    burst(rnd(-5, 5), rnd(3.5, 6), rnd(-3, 0), pick([0xff2d55, 0xffcc33, 0x32e6ff, 0x7dff6a, 0xd86bff]), 28, 5);
    sfx(rnd(300, 900), .25, 'triangle', .15, 80);
  }
}

/* ---------- UI ---------- */
function choiceButtons(el, list, current, onPick) {
  el.textContent = '';
  list.forEach(item => {
    const b = document.createElement('button');
    b.className = 'choice' + (item.id === current ? ' sel' : '');
    b.textContent = item.name;
    b.onclick = () => { onPick(item.id); persist(); renderUI(); };
    el.appendChild(b);
  });
}
function statRow(label, value) {
  return `<div class="stat"><span>${label}</span><i><u style="width:${clamp(value, 5, 100)}%"></u></i></div>`;
}
function stats(i) {
  const c = CARS[i], u = upg(i);
  return { top: c.top + u.engine * 8, acc: c.acc + u.engine * 3, grip: c.grip, armor: c.armor + u.armor * .25, nitro: 1 + u.nitro * .25 };
}
function renderUI() {
  document.querySelectorAll('.coinCount').forEach(e => { e.textContent = save.coins; });
  choiceButtons($('trackList'), TRACKS, save.track, id => { save.track = id; buildWorld(TRACKS.find(t => t.id === id)); });
  choiceButtons($('modeList'), MODES, save.mode, id => { save.mode = id; });

  renderLook();
  choiceButtons($('whoList'), WHO, hang.who, id => { hang.who = id; });
  choiceButtons($('actList'), ACTS, hang.act, doAct);

  const dl = $('driverList'); dl.textContent = '';
  DRIVERS.forEach(d => {
    const b = document.createElement('button');
    b.className = 'choice' + (d.id === save.driver ? ' sel' : '');
    b.innerHTML = `<img src="${faces[d.id]}" alt="${d.name}">${d.name}<small>${d.perk}</small>`;
    b.onclick = () => { save.driver = d.id; persist(); renderUI(); buildShowcase(); };
    dl.appendChild(b);
  });

  const owned = save.owned.includes(viewCar), c = CARS[viewCar], st = stats(viewCar);
  $('carName').textContent = c.name;
  $('carStats').innerHTML = statRow('Brzina', st.top / 3) + statRow('Ubrzanje', st.acc * 1.5) +
    statRow('Upravljanje', st.grip * 6.5) + statRow('Izdržljivost', st.armor * 45);
  const act = $('carAction');
  act.textContent = !owned ? `Otključaj: ${c.price} novčića` : viewCar === save.car ? 'Izabran ✓' : 'Izaberi';
  act.disabled = owned ? viewCar === save.car : save.coins < c.price;

  $('garageCar').textContent = CARS[save.car].name;
  const cl = $('colorList'); cl.textContent = '';
  COLORS.forEach(col => {
    const b = document.createElement('button');
    b.className = 'swatch' + (col === carColor(save.car) ? ' sel' : '');
    b.style.background = '#' + col.toString(16).padStart(6, '0');
    b.setAttribute('aria-label', 'Boja ' + b.style.background);
    b.onclick = () => { save.colors[save.car] = col; persist(); renderUI(); buildShowcase(); };
    cl.appendChild(b);
  });
  const ul = $('upgradeList'); ul.textContent = '';
  [['engine', 'Motor (brzina i ubrzanje)'], ['nitro', 'Nitro (duže traje)'], ['armor', 'Oklop (manja šteta)']].forEach(([k, label]) => {
    const lvl = upg(save.car)[k], price = 80 * (lvl + 1);
    const row = document.createElement('div'); row.className = 'upg';
    row.innerHTML = `<span>${label}<br><b>${'★'.repeat(lvl)}${'☆'.repeat(3 - lvl)}</b></span>`;
    const b = document.createElement('button'); b.className = 'btn';
    b.textContent = lvl >= 3 ? 'MAKS' : price + ' 🪙';
    b.disabled = lvl >= 3 || save.coins < price;
    b.onclick = () => { save.coins -= price; upg(save.car)[k]++; persist(); renderUI(); sfx(660, .2, 'square', .15, 1320); };
    row.appendChild(b); ul.appendChild(row);
  });

  $('recordList').innerHTML = save.records.length
    ? '<table><tr><th>#</th><th>Vozač</th><th>Bodovi</th><th>Staza</th><th>Vreme</th></tr>' +
      save.records.map((r, i) => `<tr><td>${i + 1}</td><td>${r.driver}</td><td><b>${r.score}</b></td><td>${r.track}</td><td>${r.time}</td></tr>`).join('') + '</table>'
    : '<p class="hint">Još nema rekorda. Odvozi prvu trku!</p>';

  const s = save.settings;
  $('setSfx').checked = s.sfx; $('setMusic').checked = s.music; $('setVolume').value = s.volume;
  $('setQuality').value = s.quality; $('setSens').value = s.sens; $('setAuto').checked = s.auto;
}
function setLook(key, value) {
  save.looks[lookWho] = Object.assign(lookOf(lookWho), { [key]: value });
  persist(); renderPortraits(); renderUI(); buildShowcase(); sfx(760, .1, 'triangle', .2);
}
function renderLook() {
  choiceButtons($('lookWhoList'), DRIVERS, lookWho, id => { lookWho = id; buildShowcase(); });
  const box = $('lookParts'), look = lookOf(lookWho); box.textContent = '';
  LOOK_PARTS(lookWho).forEach(part => {
    const h = document.createElement('h3'); h.textContent = part.title;
    const row = document.createElement('div'); row.className = part.colors ? 'colors' : 'choices';
    (part.colors || part.list).forEach(item => {
      const value = part.colors ? item : item.id;
      const b = document.createElement('button');
      b.className = (part.colors ? 'swatch' : 'choice') + (look[part.key] === value ? ' sel' : '');
      if (part.colors) {
        b.style.background = '#' + item.toString(16).padStart(6, '0');
        b.setAttribute('aria-label', part.title + ' ' + b.style.background);
      } else b.textContent = item.name;
      b.onclick = () => setLook(part.key, value);
      row.appendChild(b);
    });
    box.append(h, row);
  });
}
function applyQuality() {
  const q = save.settings.quality;
  renderer.setPixelRatio(Math.min(devicePixelRatio, q === 'high' ? 2 : q === 'mid' ? 1.5 : 1));
  renderer.shadowMap.enabled = q !== 'low';
  const size = q === 'high' ? 2048 : 1024;
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  sun.shadow.mapSize.set(size, size);
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  resize();
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}

/* ---------- TRKA ---------- */
let state = 'menu', R = null;
const RACE_LEN = 2000;
const keys = {};
let shake = 0, flash = 0;

function say(list) {
  $('hSay').textContent = pick(list);
  R.sayT = 1.6;
}
function startRace() {
  initAudio();
  clearRace();
  buildWorld(TRACKS.find(t => t.id === save.track));
  travelled = 0;
  if (showcase) { scene.remove(showcase); showcase = null; }
  const st = stats(save.car);
  const drv = DRIVERS.find(d => d.id === save.driver);
  if (drv.id === 'stefan') st.grip *= 1.1; else st.nitro *= 1.3;
  const other = DRIVERS.find(d => d !== drv);
  const car = makeCar(CARS[save.car].style, carColor(save.car), [drv.id, other.id], true);
  scene.add(car);
  R = {
    car, st, drv, mode: save.mode, x: 1.4, vx: 0, speed: 0, health: 100, nitro: 60, coins: 0, score: 0,
    time: 0, jumpY: 0, jumpV: 0, fly: null, planetAt: 300, goal: RACE_LEN, count: 3.6, inv: 0, sayT: 0, shield: 0, magnet: 0, things: [], next: 60, passed: 0, rivals: [], over: false
  };
  if (R.mode === 'race') {
    [[-4.2, 6, 29], [-1.4, 14, 33], [4.2, 9, 31], [1.4, 24, 35.5], [-4.2, 30, 37]].forEach(([x, d, v], i) => {
      const m = makeCar(pick(['gt', 'coupe', 'suv']), COLORS[(i * 3 + 2) % COLORS.length], [], false);
      scene.add(m);
      m.position.set(x, 0, -d);
      R.rivals.push({ m, x, lane: x, d, progress: d, v: v * (.92 + CARS[save.car].top / 2400), speed: 0 });
    });
  }
  state = 'count';
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  ['pause', 'end'].forEach(i => $(i).classList.add('hidden'));
  $('hud').classList.remove('hidden');
  $('hFace').src = faces[drv.id]; $('hSay').textContent = '';
  $('hProgWrap').classList.toggle('hidden', R.mode !== 'race');
  $('hPosLabel').textContent = R.mode === 'race' ? 'MESTO' : 'PRETICANJA';
  releaseKeys();
  camera.position.set(0, 4.2, 8.5);
}
function clearRace() {
  if (R) {
    if (R.fly) { scene.remove(R.fly.clouds); if (R.fly.wings) scene.remove(R.fly.wings); }
    scene.remove(R.car);
    R.things.forEach(t => scene.remove(t.m));
    R.rivals.forEach(r => scene.remove(r.m));
    R = null;
  }
  particles.forEach(q => scene.remove(q.p)); particles = [];
  shake = flash = 0; $('flash').style.opacity = 0; $('bigText').textContent = '';
}
function toMenu() {
  clearRace(); state = 'menu'; travelled = 0;
  ['pause', 'end', 'hud'].forEach(i => $(i).classList.add('hidden'));
  if (engineGain) engineGain.gain.value = 0;
  showScreen('menu');
}
function setPause(p) {
  if (p && (state === 'run' || state === 'count')) {
    R.resume = state; state = 'paused'; releaseKeys();
    if (engineGain) engineGain.gain.value = 0;
    $('pause').classList.remove('hidden');
  } else if (!p && state === 'paused') {
    state = R.resume; $('pause').classList.add('hidden');
  }
}

/* ---------- PLANETA, LET I KRILA ---------- */
const FLY_TIME = 30, FLY_ALT = 14;
function makePlanet() {
  const g = new THREE.Group(), p = new THREE.Group(); p.position.y = 2; g.add(p);
  mesh(p, G.sph, mat(0x3a7bff, .5, .1, 0x102a80), null, [1.5, 1.5, 1.5]);
  [[.5, .9, 1.05], [-.9, .1, 1.1], [.6, -.6, 1.15], [-.3, 1.2, -.8], [1.2, .2, -.8]].forEach(v =>
    mesh(p, G.sph, mat(0x49d67a, .7, 0, 0x0c4a22), v, [.42, .34, .42]));
  mesh(p, G.torus, mat(0xffcc33, .3, .5, 0xaa7700), null, [2.3, 2.3, .6], [1.25, .2, 0]);
  mesh(p, G.torus, mat(0xff5ad0, .3, .5, 0x991a77), null, [2.75, 2.75, .35], [1.25, .2, 0]);
  return g;
}
function makeWings() {
  const g = new THREE.Group();
  g.userData.sides = [-1, 1].map(s => {
    const w = new THREE.Group(); w.position.set(s * .9, 1, .4); g.add(w);
    for (let i = 0; i < 9; i++) {
      const len = 2.5 - i * .18;
      mesh(w, G.sph, mat(i % 2 ? 0xffffff : 0xffe6a0, .4, .2, i % 2 ? 0x555555 : 0x664400),
        [s * len * .48, .55 - i * .13, i * .09], [len * .52, .13, .09], [0, 0, s * (.42 - i * .075)]);
    }
    mesh(w, G.sph, mat(0xffcc33, .3, .6, 0x553300), [s * .55, .42, -.05], [.75, .17, .13], [0, 0, s * .45]);
    return w;
  });
  return g;
}
function flapWings(w, t) {
  w.userData.sides.forEach((side, i) => { side.rotation.z = (i ? 1 : -1) * Math.sin(t * 7) * .35; });
}
function takeOff() {
  while (R.things.length) removeThing(0);
  R.jumpY = R.jumpV = 0;
  const clouds = new THREE.Group(); scene.add(clouds);
  for (let i = 0; i < 16; i++) {
    const c = new THREE.Group();
    [[0, 0, 2], [-1.8, -.3, 1.4], [1.9, -.2, 1.5]].forEach(([x, y, r]) => mesh(c, G.sph, mat(0xffffff, 1, 0, 0x777788), [x, y, 0], [r, r * .65, r], null, false));
    c.position.set((i % 2 ? 1 : -1) * rnd(9, 26), rnd(9, 20), -20 - i * 13);
    clouds.add(c);
  }
  R.fly = { t: 0, alt: 0, wings: null, wingD: 0, land: 0, coinIn: 40, clouds };
  R.slip = 0; R.score += 1000;
  burst(R.x, 1.5, -1, 0x6fd0ff, 40, 9);
  sfx(180, 1.4, 'sawtooth', .3, 1400);
  say(['LETIMOOO!', 'Uuu, letimo!']);
  banner('LETIMO!', 2);
}
function banner(text, secs) { $('bigText').textContent = text; R.goT = secs; }
function updateFlight(dt, moved) {
  const f = R.fly;
  f.t += dt;
  f.clouds.children.forEach(c => { c.position.z += moved * .6; if (c.position.z > 12) c.position.z -= 208; });
  if (f.t < FLY_TIME) {
    f.alt += (FLY_ALT - f.alt) * Math.min(1, dt * 1.6);
    f.coinIn -= moved;
    if (f.coinIn <= 0 && f.t < FLY_TIME - 3) {
      const lane = pick(LANES);
      for (let i = 0; i < 5; i++) { addThing('coin', lane, 120 + i * 4); R.things[R.things.length - 1].y = FLY_ALT; }
      f.coinIn = 55;
    }
  } else if (!f.wings) {
    f.wings = makeWings(); scene.add(f.wings); f.wingD = 80;
    banner('KRILA!', 2); sfx(600, .8, 'triangle', .3, 1500);
  } else if (f.wings.parent === scene) {
    // krila lete ka autu i sama se zakače
    f.wingD -= 34 * dt;
    f.wings.position.set(R.x * clamp(1 - f.wingD / 80, 0, 1) + curveAt(Math.max(0, f.wingD)), f.alt, -f.wingD);
    if (f.wingD <= 0) {
      R.car.add(f.wings); f.wings.position.set(0, 0, 0);
      burst(R.x, f.alt + 1.5, 0, 0xffe6a0, 30, 7); sfx(520, .6, 'triangle', .35, 1560);
      say(['Imamo krila!']);
    }
  } else {
    f.land += dt;
    const k = clamp((f.land - 1) / 4, 0, 1); // sekunda jedrenja, pa 4 sekunde spuštanja
    f.alt = FLY_ALT * (1 - k * k * (3 - 2 * k));
    if (k >= 1) return land();
  }
  if (f.wings) flapWings(f.wings, R.time);
  R.car.position.y = f.alt + Math.sin(R.time * 3) * .15 * (f.alt / FLY_ALT);
  R.car.rotation.x = f.t < 2 ? .22 * (1 - f.t / 2) : f.land > 1 && f.alt > .5 ? -.08 : 0;
}
function land() {
  R.car.remove(R.fly.wings);
  scene.remove(R.fly.clouds);
  R.fly = null;
  R.car.position.y = 0; R.car.rotation.x = 0; R.inv = 2.5;
  while (R.things.length) removeThing(0);
  R.next = 90;
  R.planetAt = R.mode === 'race' ? Infinity : travelled + 1500;
  // Sletanje ne teleportuje protivnike i ne menja veštački plasman.
  R.rivals.forEach(r => { r.speed = Math.min(r.v, Math.max(r.speed, R.speed * .6)); });
  burst(R.x, .4, 0, 0xd8d8d8, 30, 6); shake = .35;
  sfx(120, .4, 'sine', .4, 50);
  banner('SLETELI SMO!', 2.5);
  say(['Bezbedno smo sleteli!', 'Nastavljamo trku!']);
}

/* prepreke, saobraćaj, novčići i pojačanja */
function addThing(type, x, d) {
  let m, speed = 0, w = 1.2, l = 1.2;
  if (type === 'planet') {
    m = makePlanet(); w = 3; l = 3;
  } else if (type === 'traffic') {
    const style = pick(['coupe', 'suv', 'gt']);
    m = makeCar(style, pick(COLORS), [], false); speed = rnd(12, 22); w = 1.8; l = 4;
  } else {
    m = new THREE.Group();
    if (type === 'cone') {
      mesh(m, G.cone, mat(0xff6a00), [0, .6, 0], [.42, 1.2, .42]);
      mesh(m, G.cyl, mat(0xffffff), [0, .58, 0], [.25, .18, .25]);
      mesh(m, G.box, mat(0x222222), [0, .05, 0], [.95, .1, .95]);
    } else if (type === 'barrier') {
      w = 2.3; l = .8;
      [-.9, .9].forEach(px => mesh(m, G.box, mat(0x333333), [px, .4, 0], [.14, .8, .4]));
      for (let i = 0; i < 6; i++) mesh(m, G.box, mat(i % 2 ? 0xffffff : 0xe02a35), [-.95 + i * .38, .75, 0], [.38, .42, .18]);
    } else if (type === 'oil') {
      w = 2; l = 2;
      mesh(m, G.cyl, mat(0x07070a, .08, .7), [0, .03, 0], [1.1, .03, 1.1], null, false);
    } else if (type === 'coin') {
      mesh(m, G.cyl, mat(0xffc629, .25, .8, 0x664400), [0, 1, 0], [.48, .1, .48], [Math.PI / 2, 0, 0]);
      mesh(m, G.torus, mat(0xfff0a0, .3, .7, 0x886600), [0, 1, 0], [.4, .4, .4]);
    } else {
      const col = { nitro: 0x32e6ff, shield: 0xb14dff, magnet: 0xff2d55, repair: 0x4dff88 }[type];
      mesh(m, G.sph, mat(col, .2, .3, col), [0, 1.1, 0], [.48, .48, .48]);
      mesh(m, G.torus, mat(0xffffff, .3, .5, 0x888888), [0, 1.1, 0], [.75, .75, .75], [1.2, 0, 0]);
    }
  }
  scene.add(m);
  R.things.push({ type, m, x, d, speed, w, l });
}
function spawnRow(d) {
  const diff = Math.min(1, R.time / 90);
  const lanes = [0, 1, 2, 3].sort(() => Math.random() - .5);
  const roll = Math.random();
  // bar jedna traka uvek ostaje slobodna
  const count = 1 + (Math.random() < .25 + diff * .4 ? 1 : 0) + (diff > .6 && Math.random() < .25 ? 1 : 0);
  for (let i = 0; i < count; i++) {
    const t = Math.random();
    const type = t < .5 ? 'traffic' : t < .7 ? 'cone' : t < .87 ? 'barrier' : 'oil';
    addThing(type, LANES[lanes[i]], d + (type === 'traffic' ? rnd(0, 6) : 0));
  }
  const free = LANES[lanes[3]];
  if (roll < .1) addThing(pick(['nitro', 'shield', 'magnet', 'repair']), free, d);
  else if (roll < .8) for (let i = 0; i < 5; i++) addThing('coin', free, d - 6 + i * 3);
}
function removeThing(i) { scene.remove(R.things[i].m); R.things.splice(i, 1); }

function crash(damage, slow) {
  if (R.inv > 0) return;
  R.inv = 1.1;
  burst(R.x, 1, -1.5, 0xffa020, 18, 7);
  if (R.shield > 0) { R.shield = 0; sfx(500, .3, 'sine', .3, 100); say(['Štit me spasao!']); return; }
  R.health -= damage / R.st.armor;
  R.speed *= slow;
  shake = .6; flash = .7;
  burst(R.x, 1.2, -1, 0x8a8f99, 14, 5);
  sfx(160, .45, 'sawtooth', .45, 40);
  if (navigator.vibrate) navigator.vibrate(120);
  say(['Au!', 'Pazi!', 'Uh, to je blizu!', 'Ups!']);
}

function updateRace(dt) {
  if (state === 'count') {
    const before = Math.ceil(R.count);
    R.count -= dt;
    const now = Math.ceil(R.count);
    if (now !== before && now <= 3) sfx(now > 0 ? 440 : 880, .25, 'square', .2);
    $('bigText').textContent = R.count > 0 ? Math.min(3, now) : 'KRENI!';
    if (R.count <= 0) { state = 'run'; R.goT = .8; say(R.drv.says); }
    return;
  }
  R.time += dt;
  if (R.goT > 0 && (R.goT -= dt) <= 0) $('bigText').textContent = '';
  const u = R.car.userData;
  const gas = keys.gas || (save.settings.auto && !keys.brake && !keys.hand);
  const boosting = keys.nitro && R.nitro > 0;
  const topMs = R.st.top / 3.6 * (boosting ? 1.3 : 1);
  if (boosting) {
    R.nitro = Math.max(0, R.nitro - 30 / R.st.nitro * dt);
    R.speed += R.st.acc * 1.4 * dt;
    if (!R.wasBoost) sfx(200, .6, 'sawtooth', .15, 900);
  } else R.nitro = Math.min(100, R.nitro + 4 * dt);
  R.wasBoost = boosting;
  if (gas) R.speed += R.st.acc * .55 * dt * Math.max(.15, 1 - R.speed / (topMs * 1.05));
  else R.speed -= 6 * dt;
  if (keys.brake) R.speed -= 38 * dt;
  if (keys.hand) R.speed -= 24 * dt;
  if (R.speed > topMs) R.speed = Math.max(topMs, R.speed - 25 * dt);
  R.speed = Math.max(0, R.speed);

  // volan: ručna kočnica daje drift (oštrije skretanje)
  const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const drift = !R.fly && keys.hand && dir && R.speed > 12;
  const steer = dir * R.st.grip * (save.settings.sens / 100) * clamp(R.speed / 18, 0, 1) * (drift ? 1.55 : 1);
  R.vx += (steer - R.vx) * Math.min(1, dt * (R.slip > 0 ? 1.2 : drift ? 4 : 9));
  if (R.slip > 0) R.slip -= dt;
  // centrifugalna sila u krivini
  const bend = curveAt(30);
  R.x += (R.vx - (R.fly ? 0 : bend * .045 * R.speed / 30)) * dt;
  if (Math.abs(R.x) > ROAD_W / 2 - .9) {
    R.x = Math.sign(R.x) * (ROAD_W / 2 - .9);
    R.vx *= -.25;
    if (R.speed > 20 && !R.fly) { R.speed -= 18 * dt; R.health -= 3 * dt / R.st.armor; burst(R.x + Math.sign(R.x), .5, 0, 0xffd060, 1, 3); }
  }
  if (drift) {
    R.nitro = Math.min(100, R.nitro + 18 * dt);
    R.score += 40 * dt;
    if (Math.random() < .6) burst(R.x + rnd(-.8, .8), .15, 1.6, 0xd8d8d8, 1, 1.5);
  }

  const moved = R.speed * dt;
  travelled += moved;
  R.score += moved * (boosting ? 2 : 1);

  // u vazduhu auto sam održava brzinu
  if (R.fly) R.speed = Math.max(R.speed, R.st.top / 3.6 * .85);
  if (keys.horn && !R.wasHorn) { honk(); say(['Biiip!', 'Sklanjaj se!']); }
  R.wasHorn = keys.horn;
  if (!R.fly) {
    if (keys.jump && !R.wasJump && R.jumpY === 0) { R.jumpV = 9.5; sfx(300, .35, 'sine', .25, 800); }
    if (R.jumpY > 0 || R.jumpV > 0) {
      R.jumpV -= 22 * dt; R.jumpY = Math.max(0, R.jumpY + R.jumpV * dt);
      if (R.jumpY === 0) { R.jumpV = 0; burst(R.x, .2, 1, 0xd8d8d8, 8, 3); }
    }
    R.car.position.y = R.jumpY;
  }
  R.wasJump = keys.jump;
  R.car.position.x = R.x;
  R.car.rotation.y = -R.vx * .025 - (drift ? dir * .22 : 0);
  u.body.rotation.z = R.vx * .009;
  u.body.position.y = Math.sin(R.time * 30) * .008 * clamp(R.speed / 30, 0, 1);
  u.wheels.forEach(w => { w.spin.rotation.x -= moved / .4; if (w.front) w.hub.rotation.y = -dir * .35; });
  u.flames.forEach(f => { f.visible = !!boosting; f.scale.y = rnd(.8, 1.7); });
  (u.riders || []).forEach((c, i) => {
    c.userData.head.rotation.y = i ? Math.sin(R.time * 1.3) * .5 : -dir * .35;
    c.userData.head.rotation.z = Math.sin(R.time * 6 + i) * .04;
    c.userData.arms[1].rotation.x = i && boosting ? -2.9 : -1.15; // suvozač diže ruku na nitru
  });
  R.car.visible = R.inv <= 0 || Math.floor(R.inv * 14) % 2 === 0;
  R.inv -= dt; R.shield = Math.max(0, R.shield - dt); R.magnet = Math.max(0, R.magnet - dt);

  if (R.fly) updateFlight(dt, moved);
  else if (travelled >= R.planetAt && (R.mode !== 'race' || R.goal - travelled > 450)) {
    addThing('planet', pick(LANES.slice(1, 3)), 190);
    R.planetAt = travelled + 600; // ako je promašiš, pojaviće se opet
    R.next = 260;
    banner('PLANETA! Prođi kroz nju!', 2.5);
  }

  // stvaranje reda prepreka
  R.next -= moved;
  if (R.next <= 0 && !R.fly) {
    if (R.mode !== 'race' || travelled < R.goal - 200) spawnRow(190);
    R.next = rnd(26, 40) - Math.min(8, R.time / 12);
  }

  for (let i = R.things.length - 1; i >= 0; i--) {
    const t = R.things[i];
    t.d -= (R.speed - t.speed) * dt;
    if (t.d < -18 || t.d > 260) { removeThing(i); continue; }
    if (t.type === 'coin') {
      t.m.rotation.y += dt * 4;
      if (R.magnet > 0 && t.d < 22 && t.d > -2) { t.x += (R.x - t.x) * Math.min(1, dt * 7); t.d -= 18 * dt; }
    }
    if (t.type === 'planet') t.m.children[0].rotation.y += dt * 1.5;
    t.m.position.set(t.x + curveAt(t.d), t.y || 0, -t.d);
    if (t.speed) {
      t.m.rotation.y = -Math.atan((curveAt(t.d + 2) - curveAt(t.d - 2)) / 4);
      t.m.userData.wheels.forEach(w => { w.spin.rotation.x -= t.speed * dt / .4; });
      if (!t.passed && t.d < -3) {
        t.passed = true; R.passed++;
        if (Math.abs(t.x - R.x) < 3) { R.score += 150; R.nitro = Math.min(100, R.nitro + 12); say(['Za dlaku! +150']); sfx(900, .15, 'sine', .2, 1400); }
      }
    }
    const hit = Math.abs(t.x - R.x) < (t.w + 1.75) / 2 && Math.abs(t.d) < (t.l + 3.8) / 2;
    // u letu se skupljaju samo novčići na nebu
    if (!hit || (R.fly && !t.y) || (!R.fly && t.y)) continue;
    if (t.type === 'planet') { takeOff(); break; }
    if (R.jumpY > .8 && ['cone', 'barrier', 'oil'].includes(t.type)) {
      if (!t.used) { t.used = true; R.score += 100; say(['Preskočili smo! +100']); }
      continue;
    }
    if (t.type === 'coin') {
      R.coins++; R.score += 25; sfx(988, .12, 'square', .12, 1480); burst(R.x, (t.y || 0) + 1.3, -1, 0xffcc33, 5, 3); removeThing(i);
    } else if (t.type === 'nitro') { R.nitro = 100; powerUp(i, 'Pun nitro!'); }
    else if (t.type === 'shield') { R.shield = 8; powerUp(i, 'Štit uključen!'); }
    else if (t.type === 'magnet') { R.magnet = 10; powerUp(i, 'Magnet za novčiće!'); }
    else if (t.type === 'repair') { R.health = Math.min(100, R.health + 35); powerUp(i, 'Auto popravljen!'); }
    else if (t.type === 'oil') {
      if (!t.used) { t.used = true; R.slip = 1.1; R.vx += pick([-6, 6]); sfx(300, .4, 'sine', .2, 90); say(['Klizaaa!']); }
    } else if (R.inv <= 0) {
      if (t.type === 'traffic') crash(30, .45);
      else crash(t.type === 'barrier' ? 22 : 10, t.type === 'barrier' ? .4 : .75);
      removeThing(i);
    }
  }

  // protivnici
  R.rivals.forEach(r => {
    r.speed = Math.min(r.v, r.speed + 16 * dt);
    r.progress += r.speed * dt;
    r.d += (r.speed - R.speed) * dt;
    // rival koji mnogo zaostane ostaje u igri i drži tempo
    const abs = travelled + r.d;
    if (r.d < -60) r.d += 3 * dt;
    if (r.d > 160) r.d -= 3 * dt;
    const block = R.things.find(t => t.type !== 'coin' && t.d > r.d && t.d - r.d < 16 && Math.abs(t.x - r.lane) < 1.6);
    if (block) r.lane = pick(LANES.filter(l => l !== r.lane && Math.abs(l - r.lane) < 3));
    r.x += clamp(r.lane - r.x, -5 * dt, 5 * dt);
    r.abs = abs;
    r.m.position.set(r.x + curveAt(r.d), 0, -r.d);
    r.m.visible = r.d > -15 && r.d < 230;
    r.m.rotation.y = -Math.atan((curveAt(r.d + 2) - curveAt(r.d - 2)) / 4);
    r.m.userData.wheels.forEach(w => { w.spin.rotation.x -= r.speed * dt / .4; });
    if (!R.fly && Math.abs(r.x - R.x) < 1.75 && Math.abs(r.d) < 3.8 && R.inv <= 0) {
      r.speed *= .7; R.vx += R.x > r.x ? 5 : -5; crash(12, .8);
    }
  });

  if (R.sayT > 0 && (R.sayT -= dt) <= 0) $('hSay').textContent = '';
  const place = 1 + R.rivals.filter(r => r.progress > travelled).length;
  $('hScore').textContent = Math.floor(R.score);
  $('hCoins').textContent = R.coins;
  $('hPos').textContent = R.mode === 'race' ? `${place}/${R.rivals.length + 1}` : R.passed;
  $('hSpeed').textContent = Math.round(R.speed * 3.6);
  $('hHealth').style.width = clamp(R.health, 0, 100) + '%';
  $('hNitro').style.width = R.nitro + '%';
  $('hProg').style.width = clamp(travelled / R.goal * 100, 0, 100) + '%';
  $('hPower').textContent = (R.fly && R.fly.t < FLY_TIME ? `🪐 LET ${Math.ceil(FLY_TIME - R.fly.t)}s ` : '') + (R.shield > 0 ? `🛡 ${Math.ceil(R.shield)}s ` : '') + (R.magnet > 0 ? `🧲 ${Math.ceil(R.magnet)}s` : '');

  const gate = world.userData.gate, left = R.goal - travelled;
  gate.visible = R.mode === 'race' && !R.fly && left < 250;
  if (gate.visible) gate.position.set(curveAt(left), 0, -left);

  if (R.health <= 0) finish(false, place);
  else if (R.mode === 'race' && !R.fly && left <= 0) finish(true, place);
}
function powerUp(i, text) {
  removeThing(i); R.score += 50; say([text]); sfx(520, .35, 'triangle', .3, 1560); burst(R.x, 1.4, -1, 0x9fefff, 10, 4);
}
function finish(reached, place) {
  state = 'end';
  if (engineGain) engineGain.gain.value = 0;
  const bonus = reached ? [60, 40, 25, 10, 5, 0][place - 1] : 0;
  if (reached) R.score += (7 - place) * 500 + Math.round(R.health) * 5;
  const score = Math.floor(R.score);
  const mm = Math.floor(R.time / 60), ss = (R.time % 60).toFixed(1).padStart(4, '0');
  const rec = { driver: R.drv.name, score, track: track.name, time: `${mm}:${ss}` };
  const best = !save.records.length || score > save.records[0].score;
  save.records.push(rec);
  save.records.sort((a, b) => b.score - a.score);
  save.records.length = Math.min(8, save.records.length);
  save.coins += R.coins + bonus;
  persist();
  $('endTitle').textContent = !reached ? 'Auto je razbijen' : place === 1 ? '🏆 Pobeda!' : `${place}. mesto`;
  $('endText').textContent = (best ? 'Novi rekord! ' : '') + (place === 1 && reached ? `${R.drv.name} je šampion!` : `${R.drv.name}, probaj ponovo!`);
  $('endStats').innerHTML = `<table><tr><td>Bodovi</td><td>${score}</td></tr><tr><td>Vreme</td><td>${rec.time}</td></tr>` +
    `<tr><td>Novčići</td><td>${R.coins}</td></tr><tr><td>Nagrada za mesto</td><td>${bonus}</td></tr></table>`;
  $('bigText').textContent = '';
  $('end').classList.remove('hidden');
  sfx(reached ? 523 : 200, .8, 'triangle', .35, reached ? 1046 : 60);
}

/* ---------- KONTROLE ---------- */
const KEYMAP = {
  ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right', Space: 'hand', KeyJ: 'jump', KeyH: 'horn', ShiftLeft: 'nitro', ShiftRight: 'nitro', KeyN: 'nitro'
};
function releaseKeys() {
  Object.keys(keys).forEach(k => { keys[k] = false; });
  document.querySelectorAll('[data-key]').forEach(b => b.classList.remove('on'));
  resetJoystick();
}
addEventListener('keydown', e => {
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { setPause(state !== 'paused'); return; }
  const k = KEYMAP[e.code];
  if (k && (state === 'run' || state === 'count')) { keys[k] = true; e.preventDefault(); }
});
addEventListener('keyup', e => {
  const k = KEYMAP[e.code];
  if (k) { keys[k] = false; if (state === 'run' || state === 'count') e.preventDefault(); }
});
document.querySelectorAll('[data-key]').forEach(b => {
  const set = v => { keys[b.dataset.key] = v; b.classList.toggle('on', v); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); set(true); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, () => set(false)));
  b.addEventListener('contextmenu', e => e.preventDefault());
});

// Roblox-style analogni joystick za skretanje.
const joy = $('joystick'), joyKnob = $('joyKnob');
let joyPointer = null;
function resetJoystick() {
  joyPointer = null;
  keys.left = false; keys.right = false;
  if (joyKnob) joyKnob.style.transform = 'translate(0px,0px)';
}
function moveJoystick(e) {
  if (!joy || joyPointer !== e.pointerId) return;
  const base = joy.querySelector('.joy-base');
  const rect = base.getBoundingClientRect();
  const max = rect.width * .29;
  const dx = clamp(e.clientX - (rect.left + rect.width / 2), -max, max);
  const dy = clamp(e.clientY - (rect.top + rect.height / 2), -max, max);
  joyKnob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  keys.left = dx < -max * .13;
  keys.right = dx > max * .13;
}
if (joy) {
  joy.addEventListener('pointerdown', e => {
    if (joyPointer !== null) return;
    e.preventDefault();
    joyPointer = e.pointerId;
    try { joy.setPointerCapture(e.pointerId); } catch (_) {}
    moveJoystick(e);
  });
  joy.addEventListener('pointermove', moveJoystick);
  ['pointerup','pointercancel','lostpointercapture'].forEach(n => joy.addEventListener(n, resetJoystick));
  joy.addEventListener('contextmenu', e => e.preventDefault());
}
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true });
addEventListener('blur', () => { releaseKeys(); setPause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden) setPause(true); });
addEventListener('resize', resize);

document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
  initAudio(); sfx(600, .08, 'square', .1); showScreen(b.dataset.go);
}));
$('startBtn').onclick = startRace;
$('againBtn').onclick = startRace;
$('restartBtn').onclick = startRace;
$('resumeBtn').onclick = () => setPause(false);
$('pauseBtn').onclick = () => { $('pauseBtn').blur(); setPause(true); };
$('quitBtn').onclick = toMenu;
$('menuBtn').onclick = toMenu;
$('prevCar').onclick = () => { viewCar = (viewCar + CARS.length - 1) % CARS.length; renderUI(); buildShowcase(); };
$('nextCar').onclick = () => { viewCar = (viewCar + 1) % CARS.length; renderUI(); buildShowcase(); };
$('carAction').onclick = () => {
  if (!save.owned.includes(viewCar)) {
    if (save.coins < CARS[viewCar].price) return;
    save.coins -= CARS[viewCar].price; save.owned.push(viewCar);
    sfx(520, .5, 'square', .2, 1560);
  }
  save.car = viewCar; persist(); renderUI(); buildShowcase();
};
const bindSetting = (id, key, prop, after) => $(id).addEventListener('input', e => {
  initAudio(); save.settings[key] = prop === 'checked' ? e.target.checked : key === 'quality' ? e.target.value : +e.target.value;
  persist(); if (after) after();
});
bindSetting('setSfx', 'sfx', 'checked', () => sfx(700, .15, 'square', .2));
bindSetting('setMusic', 'music', 'checked');
bindSetting('setVolume', 'volume', 'value', applyVolume);
bindSetting('setQuality', 'quality', 'value', applyQuality);
bindSetting('setSens', 'sens', 'value');
bindSetting('setAuto', 'auto', 'checked');
let resetArmed = false;
$('resetBtn').onclick = () => {
  const b = $('resetBtn');
  if (!resetArmed) {
    resetArmed = true; b.textContent = 'Klikni ponovo za potvrdu';
    setTimeout(() => { resetArmed = false; b.textContent = 'Obriši sav napredak'; }, 3000);
    return;
  }
  resetArmed = false; b.textContent = 'Obriši sav napredak';
  save = DEFAULTS(); persist(); viewCar = 0;
  renderPortraits(); applyQuality(); applyVolume(); buildWorld(TRACKS[0]); showScreen('settings');
};

/* ---------- TELEFON: CEO EKRAN I VODORAVNO ---------- */
const isPhone = matchMedia('(pointer: coarse)').matches;
async function goFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  try {
    if (req && !document.fullscreenElement && !document.webkitFullscreenElement) await req.call(el, { navigationUI: 'hide' });
    // zaključavanje u vodoravni položaj (Android); iPhone to ne dozvoljava
    if (screen_.orientation && screen_.orientation.lock) await screen_.orientation.lock('landscape');
  } catch (e) { /* browser ne dozvoljava; ostaje poruka "Okreni telefon" */ }
}
const screen_ = window.screen;
if (isPhone) {
  $('enter').classList.remove('hidden');
  $('enterBtn').onclick = () => { initAudio(); goFullscreen(); $('enter').classList.add('hidden'); };
  // ako se izađe iz celog ekrana, sledeći dodir na dugme ga vraća
  document.addEventListener('click', e => { if (e.target.closest('button') && e.target.id !== 'enterBtn') goFullscreen(); });
  const portrait = matchMedia('(orientation: portrait)');
  addEventListener('resize', () => { if (portrait.matches) { releaseKeys(); setPause(true); } });
}

/* ---------- GLAVNA PETLJA ---------- */
const h500 = () => innerHeight <= 500;
let last = performance.now(), clock = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (state !== 'paused') clock += dt;
  const before = travelled;
  if (state === 'run' || state === 'count') updateRace(dt);

  if (state === 'menu') {
    travelled += dt * 6;
    const narrow = camera.aspect < .9;
    const wide = innerWidth > innerHeight;
    camera.position.set(0, 3.6, narrow ? 13 : h500() ? 11.5 : 9.6);
    camera.lookAt(0, 1.2, 0);
    // pomeri prikaz tako da panel ne prekriva likove
    const w = innerWidth, h = innerHeight;
    if (wide) camera.setViewOffset(w, h, -w * (h <= 500 ? .25 : .2), 0, w, h);
    else camera.setViewOffset(w, h, 0, h * .27, w, h);
    if (screen === 'look') { // kamera bliže liku
      camera.position.set(0, 2.1, narrow ? 9.5 : 7); camera.lookAt(0, 1.55, 1.8);
      if (showcase) showcase.userData.chars[0].rotation.y = Math.sin(clock * .8) * .5;
    } else if (showcase && screen === 'hang') animateHang(dt);
    else if (showcase) {
      showcase.userData.car.rotation.y = clock * .5;
      showcase.userData.chars.forEach((c, i) => {
        c.position.y = .2 + Math.abs(Math.sin(clock * 2 + i)) * .06;
        c.userData.head.rotation.y = Math.sin(clock * 1.2 + i * 2) * .25;
        c.userData.arms[i].rotation.z = (i ? 1 : -1) * (2.3 + Math.sin(clock * 7) * .3); // mahanje
      });
    }
    sun.position.set(14, 24, 10); sun.target.position.set(0, 0, 0);
  } else if (R) {
    camera.clearViewOffset();
    if (state !== 'paused') {
      const boost = R.wasBoost && state === 'run';
      const back = camera.aspect < .9 ? 10.5 : 8.2;
      camera.position.x += (R.x * .75 - camera.position.x) * Math.min(1, dt * 6);
      const alt = R.car.position.y;
      camera.position.y = (camera.aspect < .9 ? 5.4 : 4.3) + alt;
      camera.position.z += (back + (boost ? 1.2 : 0) - camera.position.z) * Math.min(1, dt * 4);
      shake = Math.max(0, shake - dt * 1.6);
      camera.position.x += rnd(-shake, shake) * .5; camera.position.y += rnd(-shake, shake) * .5;
      camera.lookAt(R.x * .5 + curveAt(30) * .35, 1.4 + alt * .85, -12);
      const fov = (camera.aspect < .9 ? 74 : 62) + (boost ? 14 : R.speed * .08);
      camera.fov += (fov - camera.fov) * Math.min(1, dt * 5); camera.updateProjectionMatrix();
      flash = Math.max(0, flash - dt * 1.8); $('flash').style.opacity = flash;
      if (engine && AC) {
        engine.frequency.value = 45 + (R.speed % 18) * 4 + R.speed * 1.4;
        engineGain.gain.value = save.settings.sfx && state !== 'end' ? .07 : 0;
      }
    }
  }
  if (state === 'menu') { camera.fov = 50; camera.updateProjectionMatrix(); }
  if (state !== 'paused') {
    updateParticles(dt);
    updateStrips();
    updateScenery(Math.max(0, travelled - before));
  }
  renderer.render(scene, camera);
}

renderPortraits();
buildWorld(TRACKS.find(t => t.id === save.track) || TRACKS[0]);
applyQuality();
showScreen('menu');
requestAnimationFrame(frame);
})();
