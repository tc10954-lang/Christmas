// Hit effects and mate bosses
const BOSSES = {2: 'Jay', 3: 'Semih', 4: 'Saleh', 6: 'Aurelian'};
const LINES = {
  Jay: ['Well, actually...', 'Um, fun fact!', 'ERM HEHEHE?'],
  Semih: ['ICH BIN SEMIH', 'OMG everything is blocked!', 'Just five more minutes'],
  Saleh: ['I am anime demon', 'Stay cool', 'Watch this arc'],
  Aurelian: ['Too slow', 'Nice try', 'Im not on crack, I swear?']
};
let bits = [], shots = [], shake = 0;

function say(e, text) {
  if (e.bubble) e.mesh.remove(e.bubble);
  e.mesh.add(e.bubble = label(text, 3.7));
}
function makeMate(e) {
  e.name = BOSSES[wave]; e.clock = e.talk = e.dodge = 0;
  e.mesh.add(label(e.name, 2.9));
  say(e, LINES[e.name][0]);
}
function burst(at, colour, n) {
  for (let i = 0; i < n; i++) {
    const m = add(boxG(.12, .12, .12), colour, at.x, at.y, at.z);
    bits.push({m, life: .6, v: new THREE.Vector3(Math.random() * 6 - 3, Math.random() * 5, Math.random() * 6 - 3)});
  }
}
function squeak(from, to) {
  if (!ac || muted) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + .15);
  g.gain.setValueAtTime(.08, t); g.gain.exponentialRampToValueAtTime(.001, t + .18);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .2);
}
function onHit(e, at) {
  burst(at, 0xffffff, 8);
  squeak(900, 1500);
  $('aim').style.transform = 'scale(3)';
  setTimeout(() => $('aim').style.transform = '', 90);
  if (e.hp > 0) return;
  // Semih refuses to log off: one respawn
  if (e.name === 'Semih' && !e.respawned) {
    e.respawned = true; e.hp = Math.ceil((D.boss + wave) / 2);
    say(e, 'RESPAWN!'); e.talk = 0; squeak(200, 1200);
    return;
  }
  burst(at, e.coins > 15 ? 0xb5702e : 0x2a9d5c, 24);
  squeak(600, 80);
  shake = e.name ? .5 : .15;
}

function fling(e, size, speed, dmg) {
  const from = e.mesh.position.clone().setY(2.4);
  const m = add(ballG(size), size > .3 ? 0x4ea8de : 0xcfe0ff, from.x, from.y, from.z);
  shots.push({m, size, dmg: dmg * D.dmg, v: camera.position.clone().sub(from).normalize().multiplyScalar(speed)});
  squeak(300, 150);
}
function mateMoves(e, dt) {
  const q = e.mesh.position, p = camera.position;
  const side = new THREE.Vector3(p.z - q.z, 0, q.x - p.x).normalize();
  const slide = d => { const n = q.clone().addScaledVector(side, d); if (!inHouse(n.x, n.z, .4)) q.copy(n); };
  e.clock += dt; e.talk += dt;
  if (e.talk > (e.name === 'Jay' ? 2 : 5)) {
    e.talk = 0; say(e, LINES[e.name][Math.floor(Math.random() * 3)]);
  }
  if (e.name === 'Jay') slide(Math.sin(e.clock * 4) * 4 * dt); // annoyingly hard to hit
  if (e.name === 'Saleh') {
    if (e.clock > 5 && !e.charging) { e.charging = true; e.talk = 0; say(e, 'FINAL FORM!'); squeak(100, 900); }
    if (e.clock > 6.5) { fling(e, .7, 10, 25); e.clock = 0; e.charging = false; }
  }
  if (e.name === 'Aurelian') {
    // Sidesteps incoming snowballs, but needs a breather between dodges
    e.dodge -= dt;
    if (e.dodge < -1.2 && balls.some(b => !b.helper && b.mesh.position.distanceTo(q) < 7)) e.dodge = .35;
    if (e.dodge > 0) slide(6 * dt);
    if (e.clock > 3) { fling(e, .2, 18, 12); e.clock = 0; }
  }
}

function clearExtras() {
  [...bits, ...shots].forEach(o => scene.remove(o.m));
  bits = []; shots = [];
}
function updateExtras(dt) {
  if (mode === 'wave') {
    elves.forEach(e => e.name && mateMoves(e, dt));
    for (const s of shots) {
      s.m.position.addScaledVector(s.v, dt);
      const q = s.m.position;
      if (q.distanceTo(camera.position) < s.size + .5) { hp -= s.dmg; s.done = true; shake = .3; $('hurt').style.opacity = .5; }
      else if (q.y < 0 || inWall(q.x, q.y, q.z, s.size)) s.done = true;
      if (s.done) scene.remove(s.m);
    }
    shots = shots.filter(s => !s.done);
  } else { shots.forEach(s => scene.remove(s.m)); shots = []; }
  for (const b of bits) {
    b.life -= dt; b.v.y -= 12 * dt; b.m.position.addScaledVector(b.v, dt);
    if (b.life <= 0) scene.remove(b.m);
  }
  bits = bits.filter(b => b.life > 0);
  shake = Math.max(0, shake - dt);
  renderer.domElement.style.transform = shake ? `translate(${(Math.random() - .5) * shake * 30}px, ${(Math.random() - .5) * shake * 30}px)` : '';
}
