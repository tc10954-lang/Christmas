const $ = id => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8ab6d6);
scene.fog = new THREE.Fog(0x8ab6d6, 30, 80);
const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, .1, 120);
camera.position.set(0, 4.2, 7);
camera.lookAt(0, 1, -4);
scene.add(new THREE.HemisphereLight(0xffffff, 0x667788, .8));
const sun = new THREE.DirectionalLight(0xfff0d0, .7);
sun.position.set(8, 20, 8);
sun.castShadow = true;
scene.add(sun);

function add(geo, colour, x, y, z, parent = scene) {
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({color: colour}));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const box = (w, h, d, c, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, p);
const ball = (r, c, x, y, z, p) => add(new THREE.SphereGeometry(r, 12, 10), c, x, y, z, p);
const group = () => { const g = new THREE.Group(); scene.add(g); return g; };
function leg(g, w, h, c, x, y) {
  const geo = new THREE.BoxGeometry(w, h, w);
  geo.translate(0, -h / 2, 0);
  return add(geo, c, x, y, 0, g);
}

box(60, 1, 200, 0xeef4ff, 0, -.5, -70);
box(7, .02, 200, 0xc9b79c, 0, .01, -70);

const turkey = group();
ball(.6, 0x6b3f22, 0, 1, 0, turkey).scale.set(1, .9, 1.1);
for (let i = -3; i <= 3; i++) {
  const f = box(.24, .9, .08, i % 2 ? 0xd62839 : 0xe09f3e, Math.sin(i * .35) * .7, 1.2 + Math.cos(i * .35) * .5, .6, turkey);
  f.rotation.z = -i * .35;
}
ball(.28, 0xb5651d, 0, 1.75, -.45, turkey);
box(.14, .12, .25, 0xffd166, 0, 1.72, -.75, turkey);
box(.1, .25, .1, 0xd62839, 0, 1.55, -.7, turkey);
const legs = [-.25, .25].map(x => leg(turkey, .12, .55, 0xffa500, x, .55));

const farmer = group();
box(.9, 1.1, .5, 0x2a6f4e, 0, 1.45, 0, farmer);
ball(.38, 0xffd7ba, 0, 2.35, 0, farmer);
box(.9, .12, .9, 0x5a3420, 0, 2.65, 0, farmer);
box(.5, .3, .5, 0x5a3420, 0, 2.85, 0, farmer);
box(.1, 1.6, .1, 0x8a5a33, .7, 1.9, 0, farmer);
box(.5, .4, .06, 0xbfc5cc, .7, 2.8, 0, farmer);
const boots = [-.25, .25].map(x => leg(farmer, .3, .9, 0x33415c, x, .9));

// Scenery that loops past: trees, barns and snowmen
const scenery = Array.from({length: 36}, (_, i) => {
  const g = group(), kind = i % 6;
  if (kind === 0) { box(4, 3, 4, 0xa33b3b, 0, 1.5, 0, g); add(new THREE.ConeGeometry(3.3, 2, 4), 0xffffff, 0, 4, 0, g).rotation.y = .785; }
  else if (kind === 3) { ball(.8, 0xffffff, 0, .7, 0, g); ball(.5, 0xffffff, 0, 1.8, 0, g); }
  else add(new THREE.ConeGeometry(1.4, 4, 9), 0x1f7a47, 0, 2, 0, g);
  g.position.set((i % 2 ? 1 : -1) * (7 + Math.random() * 6), 0, -i * 3);
  return g;
});

function obstacle(kind, lane, z) {
  const g = group();
  if (kind === 'fence') {
    for (const x of [-.8, 0, .8]) box(.18, .9, .18, 0x8a5a33, x, .45, 0, g);
    for (const y of [.35, .75]) box(1.9, .14, .1, 0xa9744f, 0, y, 0, g);
  } else if (kind === 'washing') {
    for (const x of [-1, 1]) box(.1, 2.4, .1, 0x555555, x, 1.2, 0, g);
    box(2, .06, .06, 0x333333, 0, 2.3, 0, g);
    [0xd62839, 0xffffff, 0x4ea8de].forEach((c, i) => box(.55, 1.2, .05, c, (i - 1) * .62, 1.65, 0, g));
  } else if (kind === 'tractor') {
    box(1.7, 1.1, 1.8, 0xd62839, 0, 1, 0, g);
    box(1.2, 1, .9, 0x9ad1d4, 0, 2, -.3, g);
    for (const x of [-.85, .85]) ball(.55, 0x222222, x, .55, .4, g).scale.x = .4;
  } else add(new THREE.ConeGeometry(.25, .8, 8), 0xffd166, 0, .8, 0, g);
  g.position.set(lane * 2.2, 0, z);
  things.push({g, kind, lane});
}

let ac;
function noise(from, to, len = .15) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + len);
}

let running = false, things = [], lane, y, vy, slide, dist, corn, speed, next, danger, safe, best = 0;
try { best = Number(localStorage.getItem('turkeyBest')) || 0; } catch (e) {}

function start() {
  things.forEach(o => scene.remove(o.g));
  things = []; lane = y = vy = slide = dist = corn = safe = 0;
  speed = 14; next = 25; danger = 3; running = true;
  turkey.position.x = 0;
  $('menu').style.display = 'none';
  ac = ac || new AudioContext();
  noise(400, 900, .3);
}
function row() {
  const free = Math.floor(Math.random() * 3) - 1; // this lane never gets a tractor
  for (const l of [-1, 0, 1]) {
    const r = Math.random();
    if (r < .25) obstacle('fence', l, -80);
    else if (r < .45) obstacle('washing', l, -80);
    else if (r < .65 && l !== free) obstacle('tractor', l, -80);
    else if (r < .85) obstacle('corn', l, -80);
  }
}
function caught() {
  running = false;
  const score = Math.floor(dist) + corn * 50;
  best = Math.max(best, score);
  try { localStorage.setItem('turkeyBest', best); } catch (e) {}
  const rank = score < 300 ? 'Already Basted' : score < 900 ? 'Plucky' : score < 2000 ? 'Free Range Legend' : 'Vegetarian’s Hero';
  $('note').textContent = `Caught! ${score} points. Rank: ${rank}. Best: ${best}`;
  $('menu').style.display = 'grid';
  noise(500, 60, .7);
}

addEventListener('keydown', e => {
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (!running) { if (e.code === 'Enter') start(); return; }
  if (e.repeat) return;
  if (['ArrowLeft', 'KeyA'].includes(e.code)) lane = Math.max(-1, lane - 1);
  if (['ArrowRight', 'KeyD'].includes(e.code)) lane = Math.min(1, lane + 1);
  if (['ArrowUp', 'KeyW', 'Space'].includes(e.code) && y === 0) { vy = 9; slide = 0; noise(300, 700); }
  if (['ArrowDown', 'KeyS'].includes(e.code)) { slide = .7; if (y > 0) vy = -14; noise(250, 120); }
});
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

function update(dt, t) {
  speed = Math.min(32, speed + dt * .25);
  dist += speed * dt / 2;
  slide -= dt; safe -= dt; danger -= dt;
  vy -= 25 * dt; y = Math.max(0, y + vy * dt); if (!y) vy = 0;
  turkey.position.x += (lane * 2.2 - turkey.position.x) * Math.min(1, dt * 14);
  turkey.position.y = y;
  turkey.scale.y = slide > 0 && !y ? .5 : 1;
  legs.forEach((l, i) => l.rotation.x = Math.sin(t * speed + i * Math.PI) * .9);
  boots.forEach((l, i) => l.rotation.x = Math.sin(t * 11 + i * Math.PI) * .7);
  farmer.position.x += (turkey.position.x + (lane > 0 ? -1.8 : 1.8) - farmer.position.x) * dt * 3; // beside, so he never hides the turkey
  farmer.position.z += ((danger > 0 ? 2.8 : 10) - farmer.position.z) * dt * 3;

  next -= speed * dt;
  if (next <= 0) { row(); next = Math.max(16, speed * .95); }
  for (const s of scenery) { s.position.z += speed * dt; if (s.position.z > 10) s.position.z -= 108; }
  for (const o of things) {
    const was = o.g.position.z;
    o.g.position.z += speed * dt;
    if (was < 0 && o.g.position.z >= 0 && Math.abs(turkey.position.x - o.lane * 2.2) < 1.2) {
      if (o.kind === 'corn') { corn++; o.done = true; noise(800, 1600, .1); }
      else if (safe <= 0 && (o.kind === 'tractor' || (o.kind === 'fence' ? y < .8 : slide <= 0 || y > 0))) {
        o.done = true;
        if (danger > 0) return caught();
        danger = 6; safe = .8; noise(700, 200, .3);
      }
    }
    if (o.g.position.z > 10) o.done = true;
    if (o.done) scene.remove(o.g);
  }
  things = things.filter(o => !o.done);
  $('hud').textContent = `Score ${Math.floor(dist) + corn * 50}   Corn ${corn}   Best ${best}${danger > 0 ? '   The farmer is on you!' : ''}`;
}

farmer.position.z = 10;
let last = 0;
renderer.setAnimationLoop(now => {
  const dt = Math.min(.033, (now - last) / 1000);
  last = now;
  if (running) update(dt, now / 1000);
  renderer.render(scene, camera);
});

