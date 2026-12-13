// EDIT ME: your mates. One turns up as a boss every fifth wave.
const MATES = ['Semih', 'Saleh', 'Aurelian', 'Jay'];
// home: hits the grotto takes. gap and wind: seconds between hits, and before the first
const LEVELS = [
  {home: 7, speed: .8, dmg: .6, count: .7, price: .75, gap: 3.5, wind: 2.5, scoop: .9, brute: 3, boss: 8, heal: 75},
  {home: 5, speed: 1, dmg: 1, count: 1, price: 1, gap: 2.8, wind: 2, scoop: 1.2, brute: 4, boss: 12, heal: 50},
  {home: 2, speed: 1.25, dmg: 1.5, count: 1.35, price: 1.3, gap: 2.5, wind: 1.5, scoop: 1.4, brute: 6, boss: 18, heal: 30}
];
const WAVES = 6;
const $ = id => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x14213d);
scene.fog = new THREE.Fog(0x14213d, 20, 60);
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, .1, 100);
camera.rotation.order = 'YXZ';
camera.position.set(0, 1.7, 0);
scene.add(new THREE.HemisphereLight(0xbdd4ff, 0x334466, .8));
const moon = new THREE.DirectionalLight(0xffffff, .6);
moon.position.set(15, 30, 10);
moon.castShadow = true;
Object.assign(moon.shadow.camera, {left: -35, right: 35, top: 35, bottom: -35});
scene.add(moon);

const mat = c => new THREE.MeshLambertMaterial({color: c});
function add(geo, colour, x, y, z, parent = scene) {
  const m = new THREE.Mesh(geo, mat(colour));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const boxG = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const ballG = r => new THREE.SphereGeometry(r, 12, 10);
const coneG = (r, h) => new THREE.ConeGeometry(r, h, 10);

// Yard, grotto (with damage that appears as it takes hits), trees and snow walls
add(boxG(70, 1, 70), 0xeef4ff, 0, -.5, 0);
const house = add(boxG(8, 4, 5), 0x8d5b4c, 0, 2, -20);
const roof = add(coneG(6.5, 3), 0xa33b3b, 0, 5.5, -20);
roof.rotation.y = Math.PI / 4;
add(boxG(2, 2.6, .2), 0xffd166, 0, 1.3, -17.4);
const holes = [[-2.8,2.8],[2.5,1.2],[-2,.9],[3,3.1],[1.6,3.3],[-3.3,1.7]].map(([x, y]) => add(boxG(1.1, .9, .1), 0x1a0f0a, x, y, -17.45));
const rubble = Array.from({length: 14}, (_, i) => add(boxG(.7, .4, .5), 0x6b4034, i - 6.5, .2, -16.6 - (i % 3) * .4));
rubble.forEach((m, i) => m.rotation.y = i);
for (let i = 0; i < 40; i++) {
  const a = i / 40 * Math.PI * 2, r = 31 + (i % 3) * 2;
  add(coneG(2, 6), 0x1f7a47, Math.cos(a) * r, 3, Math.sin(a) * r);
}
const walls = [[-7, -5], [7, -5], [-10, 7], [10, 7], [0, 10]].map(([x, z]) => {
  add(boxG(4, 1.3, 1), 0xcfe0ff, x, .65, z);
  return {x, z};
});
const inWall = (x, y, z, pad) => y < 1.3 && walls.some(w => Math.abs(x - w.x) < 2 + pad && Math.abs(z - w.z) < .5 + pad);
const inHouse = (x, z, pad) => Math.abs(x) < 4 + pad && Math.abs(z + 20) < 2.5 + pad;
const flakes = new THREE.BufferGeometry();
flakes.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 2400}, (_, i) => i % 3 === 1 ? Math.random() * 20 : Math.random() * 60 - 30), 3));
scene.add(new THREE.Points(flakes, new THREE.PointsMaterial({size: .08})));

function label(text, y) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.font = 'bold 90px Georgia'; x.textAlign = 'center'; x.fillStyle = '#ffd166';
  x.fillText(text, 256, 95, 500);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c)}));
  sprite.scale.set(2, .5, 1);
  sprite.position.y = y;
  return sprite;
}

// Limbs pivot at the top so they can swing while walking
function limb(g, w, h, colour, x, y) {
  const geo = boxG(w, h, w);
  geo.translate(0, -h / 2, 0);
  g.userData.limbs.push(add(geo, colour, x, y, 0, g));
}
function makeEnemy(kind) {
  const g = new THREE.Group(), elf = kind === 'elf';
  const body = elf ? 0x2a9d5c : 0xb5702e, skin = elf ? 0xffd7ba : 0xb5702e;
  g.userData.limbs = [];
  add(elf ? coneG(.45, .9) : boxG(.8, .9, .4), body, 0, 1.05, 0, g);
  add(ballG(.36), skin, 0, 1.7, 0, g);
  if (elf) add(coneG(.3, .7), 0xd62839, 0, 2.25, 0, g);
  for (const x of [-.13, .13]) add(ballG(.07), elf ? 0xff0000 : 0xffffff, x, 1.75, .32, g);
  limb(g, .22, .65, body, -.2, .65); limb(g, .22, .65, body, .2, .65);
  limb(g, .16, .65, skin, .48, 1.4); limb(g, .16, .65, skin, -.48, 1.4);
  scene.add(g);
  return g;
}

let mode = 'wave', playing = false, over = true, D = LEVELS[1];
let hp, homeHp, ammo, wave, score, coins, toSpawn, spawnIn, scoop, cool, buddyIn, lv, elves = [], balls = [], keys = {};

function spawn(kind) {
  const a = Math.random() * Math.PI * 2, mesh = makeEnemy(kind);
  mesh.position.set(Math.cos(a) * 23, 0, Math.sin(a) * 23);
  const e = {mesh, hp: 2, speed: 2.4 + wave * .15 + Math.random() * .6, dmg: 10, coins: 15, hit: 0, t: 0, angry: false};
  if (kind === 'brute') { Object.assign(e, {hp: D.brute, speed: 1.9, dmg: 20, coins: 40}); mesh.scale.setScalar(1.25); }
  if (kind === 'boss') {
    Object.assign(e, {hp: D.boss + wave, speed: 1.8, dmg: 30, coins: 150});
    mesh.scale.setScalar(2);
    mesh.add(label(MATES[(wave / 3 - 1) % MATES.length], 2.9));
  }
  e.speed *= D.speed; e.dmg *= D.dmg;
  elves.push(e);
}
function nextWave() {
  mode = 'wave'; wave++; spawnIn = 2;
  toSpawn = Math.round((3 + wave * 2) * D.count);
  if (wave % 3 === 0) spawn('boss');
}
function reset() {
  elves.forEach(e => scene.remove(e.mesh));
  balls.forEach(b => scene.remove(b.mesh));
  elves = []; balls = [];
  hp = 100; homeHp = D.home; ammo = 15; wave = score = coins = scoop = cool = buddyIn = 0; over = false;
  lv = {}; resetShop();
  camera.position.set(0, 1.7, 0); camera.rotation.set(0, 0, 0);
  damageHouse();
  nextWave();
}
function damageHouse() {
  const f = Math.max(0, homeHp / D.home);
  house.material.color.setHex(0x8d5b4c).multiplyScalar(.45 + .55 * f);
  holes.forEach((m, i) => m.visible = f < .9 - i * .13);
  rubble.forEach((m, i) => m.visible = f < .8 - i * .05);
  roof.rotation.z = f < .35 ? .18 : 0;
  roof.position.y = f < .35 ? 5 : 5.5;
}

function launch(from, v, helper, volley = new Set()) {
  const mesh = add(ballG(.15), 0xffffff, from.x, from.y, from.z);
  if (!helper) mesh.scale.setScalar(1 + (lv.big || 0) * .5);
  balls.push({mesh, v, helper, volley});
}
function throwBall() {
  if (mode !== 'wave' || ammo < 1 || cool > 0 || keys.KeyR) return;
  ammo--; cool = .5 * Math.pow(.75, lv.fast || 0); sfx(500);
  const dir = camera.getWorldDirection(new THREE.Vector3());
  const volley = new Set(); // a triple throw only counts once per enemy
  for (const a of lv.triple ? [-.09, 0, .09] : [0]) {
    const d = dir.clone().applyAxisAngle(camera.up, a);
    launch(camera.position.clone().addScaledVector(d, .6), d.multiplyScalar(28).setY(d.y + 1.5), false, volley);
  }
}

function move(dt) {
  const k = c => keys[c] ? 1 : 0;
  const f = k('KeyW') - k('KeyS'), r = k('KeyD') - k('KeyA'), yaw = camera.rotation.y;
  const s = (keys.KeyR ? 0 : 7 + (lv.boots || 0) * 1.2) * dt / (Math.hypot(f, r) || 1);
  const p = camera.position;
  const nx = p.x + (-Math.sin(yaw) * f + Math.cos(yaw) * r) * s;
  const nz = p.z + (-Math.cos(yaw) * f - Math.sin(yaw) * r) * s;
  if (mode === 'inside') return moveInside(nx, nz);
  if (!inWall(nx, 0, p.z, .4) && !inHouse(nx, p.z, .4)) p.x = Math.max(-27, Math.min(27, nx));
  if (!inWall(p.x, 0, nz, .4) && !inHouse(p.x, nz, .4)) p.z = Math.max(-27, Math.min(27, nz));
  if (mode === 'calm' && Math.abs(p.x) < 1.5 && p.z < -16.4) enterGrotto();
}

function update(dt) {
  if (mode === 'shop') return;
  move(dt);
  if (mode !== 'wave') return;
  cool -= dt;
  const p = camera.position;
  scoop = keys.KeyR ? scoop + dt : 0;
  if (scoop > D.scoop * Math.pow(.8, lv.mitts || 0)) { scoop = 0; ammo = Math.min(15 + (lv.pockets || 0) * 5, ammo + 1); }

  spawnIn -= dt;
  if (toSpawn > 0 && spawnIn <= 0) {
    toSpawn--; spawnIn = Math.max(.5, 1.2 - wave * .08);
    spawn(wave >= 2 && toSpawn % 4 === 0 ? 'brute' : 'elf');
  }

  // Snowman buddy lobs at the nearest enemy
  buddyIn -= dt;
  if (lv.buddy && buddyIn <= 0 && elves.length) {
    buddyIn = 3 / lv.buddy;
    const from = buddy.position.clone().setY(1.5);
    const e = elves.reduce((a, b) => a.mesh.position.distanceTo(from) < b.mesh.position.distanceTo(from) ? a : b);
    const to = e.mesh.position.clone().setY(1.2).sub(from), t = to.length() / 20;
    launch(from, to.divideScalar(t).setY(to.y + 4.9 * t), true);
  }

  for (const e of elves) {
    const q = e.mesh.position;
    // Calm enemies head for the nearest bit of the grotto; angry ones head for you
    const tx = e.angry ? p.x : Math.max(-4, Math.min(4, q.x)), tz = e.angry ? p.z : Math.max(-22.5, Math.min(-17.5, q.z));
    const dx = tx - q.x, dz = tz - q.z, d = Math.hypot(dx, dz), walking = d > .8 + .5 * e.mesh.scale.x;
    e.mesh.rotation.y = Math.atan2(dx, dz);
    e.hit -= dt;
    if (walking) {
      e.hit = e.angry ? .4 : D.wind;
      let mx = dx / d * e.speed * dt, mz = dz / d * e.speed * dt;
      if (inWall(q.x + mx, 0, q.z + mz, .4) || inHouse(q.x + mx, q.z + mz, .4)) {
        if (Math.abs(q.z + 20) < 3.5 && Math.abs(q.x) > 4) { mx = 0; mz = e.speed * dt; }
        else { mx = (q.x > 0 ? 1 : -1) * e.speed * dt; mz = 0; }
      }
      q.x += mx; q.z += mz;
      e.t += dt * e.speed * 4;
    } else if (e.hit <= 0) {
      e.hit = e.angry ? 1 : D.gap;
      if (e.angry) { hp -= e.dmg; $('hurt').style.opacity = .5; }
      else { homeHp--; damageHouse(); sfx(90); }
    }
    const swing = walking ? Math.sin(e.t) * .8 : 0;
    e.mesh.userData.limbs.forEach((l, i) => l.rotation.x = i < 2 ? (i ? -swing : swing) : (walking ? (i === 2 ? -swing : swing) : -1.5 + Math.sin(e.hit * 6)));
    e.mesh.rotation.z = swing * .1;
    q.y = Math.abs(swing) * .12;
  }

  for (const b of balls) {
    const q = b.mesh.position;
    b.v.y -= 9.8 * dt;
    q.addScaledVector(b.v, dt);
    const e = elves.find(e => e.hp > 0 && Math.hypot(q.x - e.mesh.position.x, q.z - e.mesh.position.z) < .6 * e.mesh.scale.x + (lv.big || 0) * .1 && q.y > 0 && q.y < 2.6 * e.mesh.scale.y);
    if (e) {
      b.done = true; sfx(250);
      // Elves always take two hits. Packed snowballs only hurt the big ones more
      if (!b.volley.has(e)) e.hp -= !b.helper && e.coins > 15 ? 1 + (lv.big || 0) : 1;
      b.volley.add(e);
      if (!b.helper && !e.angry) { e.angry = true; e.mesh.add(label('!', 3.3)); }
      if (e.hp <= 0) { score += e.coins * 10; coins += e.coins; scene.remove(e.mesh); }
    } else if (q.y < 0 || inWall(q.x, q.y, q.z, .1) || (q.y < 4 && inHouse(q.x, q.z, 0))) b.done = true;
    if (b.done) scene.remove(b.mesh);
  }
  balls = balls.filter(b => !b.done);
  elves = elves.filter(e => e.hp > 0);

  if (hp <= 0 || homeHp <= 0) {
    $('note').textContent = `${hp <= 0 ? 'You were flattened' : 'The grotto fell'} on wave ${wave} with ${score} points`;
    over = true;
    document.exitPointerLock();
  } else if (!toSpawn && !elves.length && wave === WAVES) {
    $('note').textContent = `Christmas is saved! You scored ${score}`;
    over = true;
    document.exitPointerLock();
  } else if (!toSpawn && !elves.length) {
    mode = 'calm';
    balls.forEach(b => scene.remove(b.mesh)); balls = [];
  }
}

const lock = () => { startMusic(); renderer.domElement.requestPointerLock(); };
document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { D = LEVELS[b.dataset.d]; over = true; lock(); });
$('resume').onclick = lock;
document.addEventListener('pointerlockchange', () => {
  playing = document.pointerLockElement === renderer.domElement;
  if (playing && over) reset();
  keys = {};
  $('menu').style.display = playing ? 'none' : 'grid';
  $('levels').hidden = !over;
  $('resume').hidden = over;
});
addEventListener('mousemove', e => {
  if (!playing || mode === 'shop') return;
  camera.rotation.y -= e.movementX * .0022;
  camera.rotation.x = Math.max(-1.4, Math.min(1.4, camera.rotation.x - e.movementY * .0022));
});
addEventListener('mousedown', () => { if (playing) throwBall(); });
addEventListener('keydown', e => {
  if (e.code === 'KeyM') muted = !muted;
  if (!playing) return;
  keys[e.code] = true;
  if (!e.repeat) shopKey(e.code);
});
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

let last = 0;
renderer.setAnimationLoop(now => {
  const dt = Math.min(.033, (now - last) / 1000);
  last = now;
  if (playing) {
    update(dt);
    $('hurt').style.opacity = Math.max(0, $('hurt').style.opacity - dt * 2);
    const a = flakes.attributes.position;
    for (let i = 0; i < a.count; i++) a.setY(i, (a.getY(i) - dt * 1.5 + 20) % 20);
    a.needsUpdate = true;
    animateGrotto(now);
    $('hp').textContent = `You ${Math.max(0, Math.round(hp))}`;
    $('home').textContent = `Grotto ${Math.max(0, homeHp)}/${D.home}`;
    $('wave').textContent = `Wave ${wave}/${WAVES}  Coins ${coins}`;
    $('ammo').textContent = `Snowballs ${ammo}`;
    $('msg').textContent = mode === 'calm' ? 'Wave cleared! Go inside the grotto' : mode === 'inside' ? (atCounter() ? 'Press E to talk to Nutmeg' : 'Visit the counter. Walk out the door for the next wave') : '';
  }
  renderer.render(scene, camera);
});
