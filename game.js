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

function reset() {
  elves.forEach(e => scene.remove(e.mesh));
  balls.forEach(b => scene.remove(b.mesh));
  elves = []; balls = [];
  hp = 100; ammo = 12; wave = 0; score = 0; scoop = 0; toSpawn = 0;
  camera.position.set(0, 1.7, 0);
  camera.rotation.set(0, 0, 0);
}
function nextWave() { wave++; toSpawn = 3 + wave * 3; spawnIn = 2; }

function throwBall() {
  if (ammo < 1) return;
  ammo--;
  const dir = camera.getWorldDirection(new THREE.Vector3());
  const mesh = add(ballG(.15), 0xffffff, 0, 0, 0);
  mesh.position.copy(camera.position).addScaledVector(dir, .6);
  balls.push({mesh, v: dir.multiplyScalar(28).add(new THREE.Vector3(0, 1.5, 0))});
}

function update(dt) {
  const k = c => keys[c] ? 1 : 0;
  const f = k('KeyW') - k('KeyS'), r = k('KeyD') - k('KeyA');
  const yaw = camera.rotation.y, len = Math.hypot(f, r) || 1;
  const speed = (keys.KeyR ? 2 : 7) * dt / len;
  const p = camera.position;
  const nx = p.x + (-Math.sin(yaw) * f + Math.cos(yaw) * r) * speed;
  const nz = p.z + (-Math.cos(yaw) * f - Math.sin(yaw) * r) * speed;
  if (!inWall(nx, 0, p.z, .4)) p.x = Math.max(-27, Math.min(27, nx));
  if (!inWall(p.x, 0, nz, .4)) p.z = Math.max(-27, Math.min(27, nz));

  // Hold R to scoop one snowball every 0.2 seconds
  scoop = keys.KeyR ? scoop + dt : 0;
  if (scoop > .2) { scoop = 0; ammo = Math.min(20, ammo + 1); }

  spawnIn -= dt;
  if (toSpawn > 0 && spawnIn <= 0) {
    toSpawn--;
    spawnIn = Math.max(.4, 1.8 - wave * .15);
    const a = Math.random() * Math.PI * 2;
    const mesh = makeElf();
    mesh.position.set(Math.cos(a) * 29, 0, Math.sin(a) * 29);
    elves.push({mesh, hp: wave > 2 && Math.random() < .3 ? 2 : 1, speed: 2 + wave * .25 + Math.random(), hit: 0});
    if (elves[elves.length - 1].hp === 2) mesh.scale.setScalar(1.35);
  }

  for (const e of elves) {
    const q = e.mesh.position, dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz);
    e.mesh.rotation.y = Math.atan2(dx, dz);
    e.hit -= dt;
    if (d > 1.3) {
      let mx = dx / d * e.speed * dt, mz = dz / d * e.speed * dt;
      // Sidestep along a wall instead of walking through it
      if (inWall(q.x + mx, 0, q.z + mz, .4)) { mx = (dx > 0 ? 1 : -1) * e.speed * dt; mz = 0; }
      q.x += mx; q.z += mz;
      q.y = Math.abs(Math.sin(performance.now() / 120 + e.speed * 9)) * .2;
    } else if (e.hit <= 0) {
      e.hit = 1; hp -= 10; $('hurt').style.opacity = .5;
    }
  }

  for (const b of balls) {
    const q = b.mesh.position;
    b.v.y -= 9.8 * dt;
    q.addScaledVector(b.v, dt);
    const e = elves.find(e => e.hp > 0 && Math.hypot(q.x - e.mesh.position.x, q.z - e.mesh.position.z) < .7 && q.y > 0 && q.y < 2.6 * e.mesh.scale.y);
    if (e) {
      e.hp--; b.done = true;
      if (!e.hp) { score += 100; scene.remove(e.mesh); }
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
    hp = Math.min(100, hp + 25);
    nextWave();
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
addEventListener('keydown', e => keys[e.code] = true);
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
    $('ammo').textContent = `Snowballs ${ammo}`;
  }
  renderer.render(scene, camera);
});
