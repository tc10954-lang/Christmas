// EDIT ME: your mates. One turns up as a boss every fifth wave.
const MATES = ['Semih', 'Saleh', 'Aurelian', 'Jay'];
let choosing = false, power, delay, scoopTime, maxAmmo, cool = 0;
const $ = id => document.getElementById(id);
const renderer = new THREE.WebGLRenderer({antialias: true});
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x14213d);
scene.fog = new THREE.Fog(0x14213d, 20, 60);
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, .1, 100);
camera.rotation.order = 'YXZ';

scene.add(new THREE.HemisphereLight(0xbdd4ff, 0x334466, .8));
const moon = new THREE.DirectionalLight(0xffffff, .7);
moon.position.set(15, 30, 10);
moon.castShadow = true;
Object.assign(moon.shadow.camera, {left: -35, right: 35, top: 35, bottom: -35});
moon.shadow.mapSize.set(2048, 2048);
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

// Yard, grotto, trees and snow walls
add(boxG(70, 1, 70), 0xeef4ff, 0, -.5, 0);
add(boxG(8, 4, 5), 0x8d5b4c, 0, 2, -20);
add(coneG(6.5, 3), 0xa33b3b, 0, 5.5, -20).rotation.y = Math.PI / 4;
add(boxG(2, 2.6, .2), 0xffd166, 0, 1.3, -17.4);
for (let i = 0; i < 40; i++) {
  const a = i / 40 * Math.PI * 2, r = 31 + (i % 3) * 2;
  add(coneG(2, 6), 0x1f7a47, Math.cos(a) * r, 3, Math.sin(a) * r);
}
const walls = [[-7, -5], [7, -5], [-10, 7], [10, 7], [0, 10]].map(([x, z]) => {
  add(boxG(4, 1.3, 1), 0xcfe0ff, x, .65, z);
  return {x, z};
});
const inWall = (x, y, z, pad) => y < 1.3 && walls.some(w => Math.abs(x - w.x) < 2 + pad && Math.abs(z - w.z) < .5 + pad);

const flakes = new THREE.BufferGeometry();
flakes.setAttribute('position', new THREE.Float32BufferAttribute(
  Array.from({length: 2400}, (_, i) => i % 3 === 1 ? Math.random() * 20 : Math.random() * 60 - 30), 3));
const snow = new THREE.Points(flakes, new THREE.PointsMaterial({color: 0xffffff, size: .08}));
scene.add(snow);

function makeElf() {
  const g = new THREE.Group();
  add(coneG(.55, 1.2), 0x2a9d5c, 0, .7, 0, g);
  add(ballG(.35), 0xffd7ba, 0, 1.5, 0, g);
  add(coneG(.3, .7), 0xd62839, 0, 2.05, 0, g);
  for (const x of [-.13, .13]) add(ballG(.07), 0xff0000, x, 1.55, .31, g);
  for (const x of [-.4, .4]) add(coneG(.1, .4), 0xffd7ba, x, 1.55, 0, g).rotation.z = x < 0 ? 1.57 : -1.57;
  scene.add(g);
  return g;
}

let playing = false, hp, ammo, wave, score, toSpawn, spawnIn, scoop, elves = [], balls = [], keys = {};

function makeBrute() {
  const g = new THREE.Group(), brown = 0xb5702e;
  add(boxG(.9, 1, .4), brown, 0, 1, 0, g);
  add(ballG(.42), brown, 0, 1.9, 0, g);
  for (const x of [-.25, .25]) add(boxG(.3, .6, .35), brown, x, .3, 0, g);
  for (const x of [-.7, .7]) add(boxG(.55, .28, .3), brown, x, 1.3, 0, g);
  for (const x of [-.15, .15]) add(ballG(.07), 0xffffff, x, 2, .39, g);
  for (const y of [.8, 1.2]) add(ballG(.09), 0xd62839, 0, y, .22, g);
  scene.add(g);
  return g;
}

function label(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  x.font = 'bold 72px Georgia'; x.textAlign = 'center'; x.fillStyle = '#ffd166';
  x.fillText(text, 256, 90, 500);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c)}));
  sprite.scale.set(2, .5, 1);
  sprite.position.y = 2.9;
  return sprite;
}

function spawn(kind) {
  const a = Math.random() * Math.PI * 2;
  const mesh = kind === 'elf' ? makeElf() : makeBrute();
  mesh.position.set(Math.cos(a) * 29, 0, Math.sin(a) * 29);
  const e = {mesh, hp: 1, speed: 2 + wave * .25 + Math.random(), damage: 10, hit: 0};
  if (kind === 'brute') { e.hp = 4; e.speed = 1.6 + wave * .08; e.damage = 20; mesh.scale.setScalar(1.2); }
  if (kind === 'boss') {
    e.hp = 10 + wave * 2; e.speed = 1.8; e.damage = 30;
    mesh.scale.setScalar(2);
    mesh.add(label(MATES[(wave / 5 - 1) % MATES.length]));
  }
  elves.push(e);
}

function choose(n) {
  if (n === 1) power++;
  if (n === 2) delay *= .75;
  if (n === 3) hp = Math.min(100, hp + 50);
  if (n === 4) { maxAmmo += 5; scoopTime *= .85; }
  choosing = false;
  $('shop').style.display = 'none';
  nextWave();
}

function reset() {
  choosing = false; power = 1; delay = .5; scoopTime = 1.2; maxAmmo = 15; cool = 0;
  $('shop').style.display = 'none';
  elves.forEach(e => scene.remove(e.mesh));
  balls.forEach(b => scene.remove(b.mesh));
  elves = []; balls = [];
  hp = 100; ammo = 12; wave = 0; score = 0; scoop = 0; toSpawn = 0;
  camera.position.set(0, 1.7, 0);
  camera.rotation.set(0, 0, 0);
}
function nextWave() { wave++; toSpawn = 3 + wave * 3; spawnIn = 2;
  if (wave % 5 === 0) spawn('boss'); }

function throwBall() {
  if (ammo < 1 || cool > 0 || choosing || keys.KeyR) return;
  ammo--;
  cool = delay;
  const dir = camera.getWorldDirection(new THREE.Vector3());
  const mesh = add(ballG(.15), 0xffffff, 0, 0, 0);
  mesh.scale.setScalar(1 + (power - 1) * .5);
  mesh.position.copy(camera.position).addScaledVector(dir, .6);
  balls.push({mesh, v: dir.multiplyScalar(28).add(new THREE.Vector3(0, 1.5, 0))});
}

function update(dt) {
  if (choosing) return;
  cool -= dt;
  const k = c => keys[c] ? 1 : 0;
  const f = k('KeyW') - k('KeyS'), r = k('KeyD') - k('KeyA');
  const yaw = camera.rotation.y, len = Math.hypot(f, r) || 1;
  const speed = (keys.KeyR ? 0 : 7) * dt / len;
  const p = camera.position;
  const nx = p.x + (-Math.sin(yaw) * f + Math.cos(yaw) * r) * speed;
  const nz = p.z + (-Math.cos(yaw) * f - Math.sin(yaw) * r) * speed;
  if (!inWall(nx, 0, p.z, .4)) p.x = Math.max(-27, Math.min(27, nx));
  if (!inWall(p.x, 0, nz, .4)) p.z = Math.max(-27, Math.min(27, nz));

  // Scooping is slow, and roots you to the spot
  scoop = keys.KeyR ? scoop + dt : 0;
  if (scoop > scoopTime) { scoop = 0; ammo = Math.min(maxAmmo, ammo + 1); }

  spawnIn -= dt;
  if (toSpawn > 0 && spawnIn <= 0) {
    toSpawn--;
    spawnIn = Math.max(.4, 1.8 - wave * .15);
    spawn(wave >= 3 && toSpawn % 4 === 0 ? 'brute' : 'elf');
  }

  for (const e of elves) {
    const q = e.mesh.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz);
    e.mesh.rotation.y = Math.atan2(dx, dz);
    e.hit -= dt;
    if (d > .8 + .5 * e.mesh.scale.x) {
      let mx = dx / d * e.speed * dt, mz = dz / d * e.speed * dt;
      // Sidestep along a wall instead of walking through it
      if (inWall(q.x + mx, 0, q.z + mz, .4)) { mx = (dx > 0 ? 1 : -1) * e.speed * dt; mz = 0; }
      q.x += mx; q.z += mz;
      q.y = Math.abs(Math.sin(performance.now() / 120 + e.speed * 9)) * .2;
    } else if (e.hit <= 0) {
      e.hit = 1; hp -= e.damage; $('hurt').style.opacity = .5;
    }
  }

  for (const b of balls) {
    const q = b.mesh.position;
    b.v.y -= 9.8 * dt;
    q.addScaledVector(b.v, dt);
    const e = elves.find(e => e.hp > 0 && Math.hypot(q.x - e.mesh.position.x, q.z - e.mesh.position.z) < .7 * e.mesh.scale.x + (power - 1) * .1 && q.y > 0 && q.y < 2.6 * e.mesh.scale.y);
    if (e) {
      e.hp -= power; b.done = true;
      if (e.hp <= 0) { score += 100; scene.remove(e.mesh); }
    } else if (q.y < 0 || inWall(q.x, q.y, q.z, .1)) b.done = true;
    if (b.done) scene.remove(b.mesh);
  }
  balls = balls.filter(b => !b.done);
  elves = elves.filter(e => e.hp > 0);

  if (hp <= 0) {
    hp = 0; playing = false;
    $('note').textContent = `Overrun on wave ${wave} with ${score} points`;
    document.exitPointerLock();
    $('menu').style.display = 'grid';
  } else if (!toSpawn && !elves.length) {
    choosing = true;
    $('shop').style.display = 'block';
  }
}

$('menu').onclick = () => renderer.domElement.requestPointerLock();
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  if (locked && (!hp || hp <= 0)) { reset(); nextWave(); }
  playing = locked;
  keys = {};
  $('menu').style.display = locked ? 'none' : 'grid';
});
addEventListener('mousemove', e => {
  if (!playing) return;
  camera.rotation.y -= e.movementX * .0022;
  camera.rotation.x = Math.max(-1.4, Math.min(1.4, camera.rotation.x - e.movementY * .0022));
});
addEventListener('mousedown', () => { if (playing) throwBall(); });
addEventListener('keydown', e => {
  keys[e.code] = true;
  const n = Number(e.key);
  if (playing && choosing && !e.repeat && n >= 1 && n <= 4) choose(n);
});
addEventListener('keyup', e => keys[e.code] = false);
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

camera.position.set(0, 1.7, 0);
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
    $('hp').textContent = `Health ${hp}`;
    $('wave').textContent = `Wave ${wave}  Score ${score}`;
    $('ammo').textContent = `Snowballs ${ammo}/${maxAmmo}`;
  }
  renderer.render(scene, camera);
});
