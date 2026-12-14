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

const ground = box(60, 1, 200, 0xeef4ff, 0, -.5, -70);
const road = box(7, .02, 200, 0xc9b79c, 0, .01, -70);

const turkey = group();
ball(.6, 0x6b3f22, 0, 1, 0, turkey).scale.set(1, .9, 1.1);
for (let i = -3; i <= 3; i++) {
  const f = box(.24, .9, .08, i % 2 ? 0xd62839 : 0xe09f3e, Math.sin(i * .35) * .7, 1.2 + Math.cos(i * .35) * .5, .6, turkey);
  f.rotation.z = -i * .35;
}
const head = new THREE.Group();
turkey.add(head);
head.position.set(0, 1.75, -.45);
ball(.28, 0xb5651d, 0, 0, 0, head);
box(.14, .12, .25, 0xffd166, 0, -.03, -.3, head);
box(.1, .25, .1, 0xd62839, 0, -.2, -.25, head);
for (const x of [-.18, .18]) ball(.05, 0x111111, x, .08, -.18, head);
const legs = [-.25, .25].map(x => leg(turkey, .12, .55, 0xffa500, x, .55));

const farmer = group();
box(.9, 1.1, .5, 0x2a6f4e, 0, 1.45, 0, farmer);
ball(.38, 0xffd7ba, 0, 2.35, 0, farmer);
box(.9, .12, .9, 0x5a3420, 0, 2.65, 0, farmer);
box(.5, .3, .5, 0x5a3420, 0, 2.85, 0, farmer);
const arms = [-.6, .6].map(x => leg(farmer, .24, .9, 0x2a6f4e, x, 1.95));
const gun = new THREE.Group();
arms[0].add(gun);
box(.12, .9, .12, 0x333333, 0, -1.2, 0, gun);
box(.18, .35, .18, 0x8a5a33, 0, -.75, 0, gun);
const cleaver = new THREE.Group();
arms[1].add(cleaver);
box(.08, .3, .08, 0x8a5a33, 0, -.95, 0, cleaver);
const blade = box(.06, .45, .55, 0xbfc5cc, 0, -1.25, -.2, cleaver);
cleaver.visible = false;
const sight = new THREE.Group();
scene.add(sight);
const red = new THREE.MeshBasicMaterial({color: 0xff1020, depthTest: false});
for (const [w, h] of [[1.8, .08], [.08, 1.8]]) sight.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, .02), red));
sight.add(new THREE.Mesh(new THREE.TorusGeometry(.6, .06, 8, 32), red));
sight.visible = false;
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
  const o = {g, kind, lane, h: 0, len: 0};
  things.push(o);
  return o;
}

// A train's position is its front end. The ramp, if it has one, sticks out ahead
function train(lane, ramp) {
  const o = obstacle('train', lane, -80), g = o.g, cars = 2 + Math.floor(Math.random() * 2);
  g.remove(...g.children);
  o.len = cars * 8; o.ramp = ramp;
  const colour = [0xa33b3b, 0x2a6f4e, 0x3a5a8c][Math.floor(Math.random() * 3)];
  for (let i = 0; i < cars; i++) {
    box(1.9, 1.8, 7.6, colour, 0, 1, -4 - i * 8, g);
    box(2, .15, 7.6, 0xffffff, 0, 1.93, -4 - i * 8, g);
    box(1.95, .5, 5, 0xffd166, 0, 1.3, -4 - i * 8, g);
  }
  if (ramp) box(1.9, .15, 6.32, 0xa9744f, 0, 1, 3, g).rotation.x = .322;
  busy[lane + 1] = 80 + o.len + 10;
  const c = obstacle('corn', lane, -80 - o.len / 2);
  c.h = 2; c.g.position.y = 2;
}
// Height of whatever is under the turkey in a lane
function surface(lane) {
  let h = 0;
  for (const o of things) {
    if (o.kind !== 'train' || o.lane !== lane) continue;
    const z = o.g.position.z;
    if (z >= 0 && z <= o.len) h = 2;
    else if (o.ramp && z < 0 && z > -6) h = 2 * (z + 6) / 6;
  }
  return h;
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

let running = false, dying = null, things = [], blood = [], busy, lane, y, vy, slide, dist, corn, speed, next, danger, safe, aimIn, aim, best = 0;
try { best = Number(localStorage.getItem('turkeyBest')) || 0; } catch (e) {}

function start() {
  things.forEach(o => scene.remove(o.g));
  things = []; lane = y = vy = slide = dist = corn = safe = 0;
  speed = 22; next = 25; danger = 3; running = true; dying = null;
  busy = [0, 0, 0]; aimIn = 9; aim = null; sight.visible = false; cleaver.visible = false; gun.visible = true;
  blood.forEach(b => scene.remove(b.m)); blood = [];
  turkey.add(head); head.position.set(0, 1.75, -.45); head.rotation.set(0, 0, 0);
  head.children.filter(m => m.userData.gore).forEach(m => head.remove(m));
  turkey.rotation.set(0, 0, 0); turkey.scale.y = 1; turkey.position.set(0, 0, 0);
  farmer.rotation.y = 0; farmer.position.set(1.8, 0, 2.8);
  arms.forEach(a => a.rotation.set(0, 0, 0));
  camera.position.set(0, 4.2, 7); camera.lookAt(0, 1, -4);
  turkey.position.x = 0;
  $('menu').style.display = 'none';
  ac = ac || new AudioContext();
  noise(400, 900, .3);
  resetMore();
}
function row() {
  const free = Math.floor(Math.random() * 3) - 1;
  for (const l of [-1, 0, 1]) {
    if (busy[l + 1] > 0) continue;
    const r = Math.random(), trains = busy.filter(b => b > 0).length;
    // Never wall off all three lanes: a second train always has a ramp
    if (r < .18 && trains < 2) train(l, trains === 1 || Math.random() < .6);
    else if (r < .35) obstacle('fence', l, -80);
    else if (r < .52) obstacle('washing', l, -80);
    else if (r < .66 && l !== free && !trains) obstacle('tractor', l, -80);
    else if (r < .85) obstacle('corn', l, -80);
  }
}

function splat(at, n, spread) {
  for (let i = 0; i < n; i++) {
    const m = ball(.05 + Math.random() * .07, 0xb00010, at.x, at.y, at.z);
    blood.push({m, v: new THREE.Vector3((Math.random() - .5) * spread, Math.random() * spread, (Math.random() - .5) * spread)});
  }
}
function die(kind) {
  if (!running || helmetSave()) return;
  ditch.visible = sight2.visible = false; rail = tilt = 0; turkey.rotation.z = 0;
  items.forEach(o => scene.remove(o.m)); items = [];
  running = false;
  things.forEach(o => scene.remove(o.g)); things = [];
  sight.visible = false;
  turkey.position.y = 0; turkey.scale.y = 1;
  const x = turkey.position.x;
  farmer.position.set(x - 4, 0, 0); farmer.rotation.y = -Math.PI / 2;
  const pool = add(new THREE.CircleGeometry(1, 24), 0x8a000c, x, .04, 0);
  pool.rotation.x = -Math.PI / 2; pool.scale.setScalar(.01);
  blood.push({m: pool, pool: true});
  dying = {kind, t: 0, x, done: false};
  if (kind === 'shot') {
    for (let i = 0; i < 7; i++) ball(.09, 0x9b000e, (Math.random() - .5) * .4, (Math.random() - .5) * .4, -.2, head).userData.gore = true;
    splat(head.getWorldPosition(new THREE.Vector3()), 50, 6);
    noise(900, 40, .5);
  } else noise(900, 1400, .4);
}
// The saucepan takes one hit, including a train to the face
function helmetSave() {
  if (!helmet) return false;
  helmet = 0; safe = 1.5; gap = Math.max(gap, 2.8); tell('The saucepan saved you!');
  things.filter(o => o.kind === 'train' && o.lane === lane).forEach(o => { scene.remove(o.g); o.lane = 9; });
  return true;
}
function cutscene(dt) {
  const d = dying, x = d.x, was = d.t, t = d.t += dt;
  const ease = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
  const hit = at => was < at && t >= at;
  camera.position.lerp(new THREE.Vector3(x + .5, 2.6, 5), dt * 4);
  camera.lookAt(x - .3, 1.3, 0);
  const pool = blood.find(b => b.pool).m;
  const walk = d.kind === 'shot' ? ease(1.2, 2.4) : ease(0, 1);
  farmer.position.x = x - 4 + walk * 2.8;
  const stride = walk > 0 && walk < 1 ? Math.sin(t * 12) * .7 : 0;
  boots.forEach((l, i) => l.rotation.x = i ? stride : -stride);
  if (d.kind === 'grab') {
    turkey.position.y = ease(1, 1.8) * .7;
    arms[0].rotation.x = ease(1, 1.8) * 1.5;
    cleaver.visible = t > 1.6;
    arms[1].rotation.x = t < 2.8 ? ease(1.8, 2.6) * 2.9 : 2.9 - ease(2.8, 2.95) * 1.7;
    if (hit(2.95)) {
      d.headV = new THREE.Vector3(1.5, 4, 1);
      scene.attach(head);
      splat(head.position, 70, 5);
      noise(200, 40, .4);
    }
    if (d.headV) {
      if (head.position.y > .25) { d.headV.y -= 12 * dt; head.position.addScaledVector(d.headV, dt); head.rotation.x += 9 * dt; }
      if (t < 4.2 && Math.random() < .7) splat(new THREE.Vector3(x, turkey.position.y + 1.6, -.4), 2, 2);
      pool.scale.setScalar(.01 + ease(3, 4.5) * 1.4);
    }
  } else {
    const lift = ease(2.4, 3);
    turkey.rotation.z = -ease(0, .4) * 1.5 * (1 - lift);
    turkey.rotation.x = lift * Math.PI;
    turkey.position.y = lift * 2.2;
    arms[1].rotation.x = lift * 1.6;
    pool.scale.setScalar(.01 + ease(.2, 2) * 1.2);
    if (t < 3.5 && Math.random() < .4) splat(head.getWorldPosition(new THREE.Vector3()), 1, 1);
    if (t > 3.2) {
      farmer.rotation.y = Math.PI / 2;
      farmer.position.x -= (t - 3.2) * 1.6;
      turkey.position.x = farmer.position.x + 1;
      boots.forEach((l, i) => l.rotation.x = Math.sin(t * 9 + i * Math.PI) * .6);
    }
  }
  if (t > 5 && !d.done) { d.done = true; caught(); }
}
function caught() {
  const score = total();
  bank += corn; save('bank', bank); shed();
  best = Math.max(best, score);
  try { localStorage.setItem('turkeyBest', best); } catch (e) {}
  const rank = score < 300 ? 'Already Basted' : score < 900 ? 'Plucky' : score < 2000 ? 'Free Range Legend' : 'Vegetarian’s Hero';
  $('note').textContent = `${dying.kind === 'shot' ? 'Blasted' : 'Chopped'}! ${score} points. Rank: ${rank}. Best: ${best}`;
  $('menu').style.display = 'grid';
}

addEventListener('keydown', e => {
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (!running) { if (e.code === 'Enter' && (!dying || dying.done)) start(); return; }
  if (e.repeat || (rail && rail < 5.5)) return;
  if (['ArrowLeft', 'KeyA'].includes(e.code)) change(-1);
  if (['ArrowRight', 'KeyD'].includes(e.code)) change(1);
  if (['ArrowUp', 'KeyW', 'Space'].includes(e.code) && y <= surface(lane) + .05) { vy = boots2 > 0 ? 13 : 9; slide = 0; noise(300, 700); }
  if (['ArrowDown', 'KeyS'].includes(e.code)) { slide = .7; if (y > 0) vy = -14; noise(250, 120); }
});
// Running into the side of a train bounces you back and brings the farmer closer
function change(dir) {
  const to = Math.max(-1, Math.min(1, lane + dir));
  if (surface(to) > y + .6) {
    stumble();
  } else lane = to;
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

function update(dt, t) {
  speed = Math.min(45, speed + dt * .4);
  const v = speed * more(dt);
  if (!running) return;
  dist += v * dt / 2;
  slide -= dt; safe -= dt; danger -= dt;
  const floor = surface(lane);
  if (floor > y + 1) return die('grab'); // ran into the front of a train
  vy -= 25 * dt; y = Math.max(floor, y + vy * dt); if (y === floor) vy = 0;
  if (fly > 0) { y += (4 - y) * Math.min(1, dt * 6); vy = 0; }
  busy = busy.map(b => b - v * dt);
  turkey.position.x += (lane * 2.2 - turkey.position.x) * Math.min(1, dt * 14);
  turkey.position.y = y;
  turkey.rotation.z = -tilt * .7;
  turkey.scale.y = slide > 0 && y <= floor + .05 ? .5 : 1;
  legs.forEach((l, i) => l.rotation.x = Math.sin(t * speed + i * Math.PI) * .9);
  boots.forEach((l, i) => l.rotation.x = Math.sin(t * 11 + i * Math.PI) * .7);
  farmer.position.x += (turkey.position.x + (lane > 0 ? -1.8 : 1.8) - farmer.position.x) * dt * 3; // beside, so he never hides the turkey
  farmer.position.z += (gap - farmer.position.z) * dt * 3;

  // The shotgun: the sight locks onto your lane, then fires. Only when no trains are about
  aimIn -= dt;
  if (!aim && !rail && fly <= 0 && aimIn <= 0 && busy.every(b => b <= 0)) { aim = {lane, t: 1.4, other: dist > 700 ? (lane + 2 + (Math.random() < .5)) % 3 - 1 : null}; noise(1200, 1200, .1); }
  if (aim) {
    aim.t -= dt;
    sight.position.set(aim.lane * 2.2, 1.2, -1);
    sight.visible = aim.t > .4 ? Math.sin(aim.t * 20) > -.4 : true;
    sight.scale.setScalar(1 + Math.max(0, aim.t - .4));
    sight2.visible = aim.other !== null && sight.visible;
    if (aim.other !== null) sight2.position.set(aim.other * 2.2, 1.2, -1);
    if (aim.t <= 0) {
      noise(1000, 30, .4);
      sight.visible = sight2.visible = false;
      const hit = [aim.lane, aim.other].some(l => l !== null && Math.abs(turkey.position.x - l * 2.2) < 1.1);
      aim = null; aimIn = Math.max(2.5, 7 - dist / 250) + Math.random() * 3;
      if (hit) return die('shot');
      blasts++;
    }
  }
  next -= v * dt;
  if (!rail && next <= 0) { row(); next = Math.max(16, speed * .95); }
  for (const s of scenery) { s.position.z += v * dt; if (s.position.z > 10) s.position.z -= 108; }
  for (const o of things) {
    const was = o.g.position.z;
    o.g.position.z += (v + (o.extra || 0)) * dt;
    if (was < 0 && o.g.position.z >= 0 && o.kind !== 'train' && ((magnet > 0 && o.kind === 'corn') || Math.abs(turkey.position.x - o.lane * 2.2) < 1.2) && (!o.h || Math.abs(y - o.h) < 1.2)) {
      if (o.kind === 'corn') { corn++; stamina = Math.min(100, stamina + 12); o.done = true; noise(800, 1600, .1); }
      else if (safe <= 0 && y < 1.5 && (o.kind === 'tractor' || (o.kind === 'fence' ? y < .8 : slide <= 0 || y > 0))) {
        o.done = true;
        if (stumble()) return;
      }
    }
    if (o.g.position.z - o.len > 10) o.done = true;
    if (o.done) scene.remove(o.g);
  }
  things = things.filter(o => !o.done);
  $('hud').textContent = hud();
}

farmer.position.z = 10;
let last = 0;
renderer.setAnimationLoop(now => {
  const dt = Math.min(.033, (now - last) / 1000);
  last = now;
  if (running) update(dt, now / 1000);
  else if (dying && !dying.done) cutscene(dt);
  for (const b of blood) {
    if (b.pool || b.m.position.y <= .05) continue;
    b.v.y -= 12 * dt; b.m.position.addScaledVector(b.v, dt);
    if (b.m.position.y < .05) { b.m.position.y = .05; b.m.scale.set(1.8, .2, 1.8); }
  }
  renderer.render(scene, camera);
});
