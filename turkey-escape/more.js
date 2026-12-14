// Stamina, power-ups, balance rails, areas, missions and the hat shed
let stamina, gap, fly, magnet, boots2, helmet, items, itemIn, trainIn, railIn, rail, tilt, tiltV, area, blasts, rails, held = {}, note = '', noteT = 0;
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
let bank = load('bank', 0), hats = load('hats', []), worn = load('worn', ''), level = load('mission', 0);
const tell = t => { note = t; noteT = 2.5; };

// Balance rail over a freezing ditch
const ditch = group();
box(9, .05, 70, 0x1d4e89, 0, .06, -25, ditch);
const beam = box(.25, .25, 70, 0x8a5a33, 0, .2, -25, ditch);
ditch.visible = false;

const sight2 = sight.clone();
scene.add(sight2);

const AREAS = [
  ['The Farm', 0x8ab6d6, 0xeef4ff, 0xc9b79c],
  ['Christmas Village', 0x14213d, 0xcfd8ee, 0x555b6e],
  ['Frozen Lake', 0xbfe9f5, 0x9fd8ea, 0xdff6ff],
  ['The Dark Forest', 0x2b1d3f, 0x8d86a8, 0x4a3b32]
];
function setArea(n) {
  area = n;
  const [name, sky, snow, path] = AREAS[n % 4];
  scene.background.setHex(sky); scene.fog.color.setHex(sky);
  ground.material.color.setHex(snow); road.material.color.setHex(path);
  scenery.forEach((g, i) => {
    g.remove(...g.children);
    if (n % 4 === 1) {
      box(3, 3, 3, [0xa33b3b, 0x2a6f4e, 0x3a5a8c][i % 3], 0, 1.5, 0, g);
      add(new THREE.ConeGeometry(2.6, 1.8, 4), 0xffffff, 0, 3.9, 0, g).rotation.y = .785;
      for (const x of [-.7, .7]) box(.7, .7, .05, 0xffd166, x, 1.6, 1.52, g).material.emissive.setHex(0xaa7700);
    } else if (n % 4 === 2) add(new THREE.DodecahedronGeometry(1 + i % 3 * .6), 0xd7f3ff, 0, 1, 0, g);
    else if (n % 4 === 3) { box(.6, 3, .6, 0x3b2a20, 0, 1.5, 0, g); add(new THREE.ConeGeometry(1.8, 6, 7), 0x123d2a, 0, 5, 0, g); }
    else if (i % 6 === 0) { box(4, 3, 4, 0xa33b3b, 0, 1.5, 0, g); add(new THREE.ConeGeometry(3.3, 2, 4), 0xffffff, 0, 4, 0, g).rotation.y = .785; }
    else add(new THREE.ConeGeometry(1.4, 4, 9), 0x1f7a47, 0, 2, 0, g);
  });
  tell(name);
}

const POWERS = {magnet: [0xd62839, 'Corn magnet!'], wings: [0x4ea8de, 'Rocket wings!'], wellies: [0x2a9d5c, 'Super wellies!'], helmet: [0xbfc5cc, 'Saucepan helmet!']};
const MISSIONS = [['Eat 15 corn', () => corn >= 15], ['Survive 3 shotgun blasts', () => blasts >= 3], ['Cross 2 rails', () => rails >= 2], ['Run 1,500 metres', () => dist >= 1500], ['Eat 60 corn', () => corn >= 60]];
const total = () => Math.floor(dist + corn * 50) * (1 + level);

function resetMore() {
  (items || []).forEach(o => scene.remove(o.m));
  items = []; stamina = 100; gap = 3.5; fly = magnet = boots2 = helmet = blasts = rails = rail = tilt = tiltV = 0;
  itemIn = 6; trainIn = 14; railIn = 22; sight2.visible = false; ditch.visible = false;
  setArea(0);
}
function stumble() {
  if (helmet) { helmet = 0; safe = 1; tell('The saucepan saved you!'); noise(900, 900, .3); return false; }
  stamina = Math.max(0, stamina - 20); gap -= 1.2;
  if (danger > 0 || gap <= 1.3) { die('grab'); return true; }
  danger = 6; safe = .8; noise(700, 200, .3);
  return false;
}
// Runs every frame and returns how fast the turkey is going
function more(dt) {
  noteT -= dt; fly -= dt; magnet -= dt; boots2 -= dt;
  const sprint = (held.ShiftLeft || held.ShiftRight) && stamina > 0;
  stamina = Math.max(0, stamina - (sprint ? 20 : 2.5) * dt);
  gap = Math.min(4.6, gap + (sprint ? .5 : stamina ? -.04 : -.35) * dt);
  if (gap <= 1.3) { die('grab'); if (!running) return 1; }
  if (Math.floor(dist / 500) !== area) setArea(Math.floor(dist / 500));

  itemIn -= dt;
  if (itemIn <= 0 && !rail) {
    const kind = Object.keys(POWERS)[Math.random() * 4 | 0], l = (Math.random() * 3 | 0) - 1;
    const m = add(new THREE.OctahedronGeometry(.45), POWERS[kind][0], l * 2.2, 1, -80);
    items.push({m, kind, l}); itemIn = 9;
  }
  for (const o of items) {
    o.m.position.z += speed * dt; o.m.rotation.y += 4 * dt;
    if (Math.abs(o.m.position.z) < 1.2 && o.l === lane) {
      if (o.kind === 'magnet') magnet = 8;
      if (o.kind === 'wings') fly = 6;
      if (o.kind === 'wellies') boots2 = 10;
      if (o.kind === 'helmet') helmet = 1;
      tell(POWERS[o.kind][1]); noise(500, 1500, .3); o.done = true;
    }
    if (o.done || o.m.position.z > 10) { o.done = true; scene.remove(o.m); }
  }
  items = items.filter(o => !o.done);

  // Oncoming trains
  const clear = !rail && busy.every(b => b <= 0);
  trainIn -= dt;
  if (trainIn <= 0 && clear) {
    const l = (Math.random() * 3 | 0) - 1;
    things.filter(o => o.lane === l).forEach(o => { scene.remove(o.g); o.gone = true; });
    things = things.filter(o => !o.gone);
    train(l, false);
    scene.remove(things.pop().g); // no corn on this one
    things[things.length - 1].extra = 12;
    tell('HONK! Train coming!'); noise(220, 210, .8);
    trainIn = 12 + Math.random() * 8;
  }

  // Balance rail
  railIn -= dt;
  if (!rail && railIn <= 0 && busy.every(b => b <= 0)) {
    rail = 7; tilt = .15; tiltV = 0; tell('Rail! Balance with A and D');
    things.forEach(o => scene.remove(o.g)); things = [];
  }
  if (rail) {
    rail -= dt;
    const left = held.KeyA || held.ArrowLeft, right = held.KeyD || held.ArrowRight;
    if (rail < 5.5) { // first moments are a warning
      ditch.visible = true; beam.position.x = lane * 2.2;
      tiltV += (tilt * 1.5 + (Math.random() - .5) * 8 + (right ? 3.5 : 0) - (left ? 3.5 : 0)) * dt;
      tiltV *= 1 - dt; tilt += tiltV * dt;
    }
    if (Math.abs(tilt) > 1 && fly <= 0) { rail = 0; tell('Splash!'); ditch.visible = false; railIn = 25; next = 30; stumble(); }
    else if (rail <= 0) { rail = 0; rails++; ditch.visible = false; railIn = 25; next = 30; tell('Nice balance!'); }
    if (!rail) tilt = 0;
  }
  if (level < MISSIONS.length && MISSIONS[level][1]()) { level++; save('mission', level); tell(`Mission done! Score x${level + 1}`); }
  return sprint ? 1.3 : stamina ? 1 : .75;
}
function hud() {
  const bar = '█'.repeat(Math.ceil(stamina / 10)).padEnd(10, '░');
  const balance = rail ? `\nBalance ${[...Array(11)].map((_, i) => i === Math.round(5 + Math.max(-1, Math.min(1, tilt)) * 5) ? '🦃' : '·').join('')}` : '';
  const mission = level < MISSIONS.length ? `Mission: ${MISSIONS[level][0]}` : 'All missions done';
  return `Score ${total()}  x${level + 1}   Corn ${corn}   Best ${best}\nStamina ${bar} (hold Shift)\n${mission}${helmet ? '\nHelmet on' : ''}${balance}${noteT > 0 ? '\n' + note : ''}`;
}

// The shed: spend banked corn on hats
const HATS = {santa: ['Santa hat', 30, 0xd62839, .5], top: ['Top hat', 80, 0x222222, .45], crown: ['Tiny crown', 150, 0xffd166, .25]};
const hat = new THREE.Group();
head.add(hat);
function wear() {
  hat.remove(...hat.children);
  if (!worn) return;
  const [, , colour, h] = HATS[worn];
  add(new THREE.CylinderGeometry(worn === 'santa' ? 0 : .18, .22, h, worn === 'crown' ? 6 : 12), colour, 0, .25 + h / 2, 0, hat);
}
function shed() {
  $('shed').innerHTML = `Shed (${bank} corn): ` + Object.entries(HATS).map(([k, [n, c]]) => `<button data-h="${k}">${n}${worn === k ? ' ✓' : hats.includes(k) ? '' : ` ${c}`}</button>`).join(' ');
}
$('shed').onclick = e => {
  const k = e.target.dataset && e.target.dataset.h;
  if (!k) return;
  if (!hats.includes(k)) {
    if (bank < HATS[k][1]) return;
    bank -= HATS[k][1]; hats.push(k); save('bank', bank); save('hats', hats);
  }
  worn = k; save('worn', worn); wear(); shed(); e.target.blur();
};
wear(); shed();
addEventListener('keydown', e => held[e.code] = true);
addEventListener('keyup', e => held[e.code] = false);
addEventListener('blur', () => held = {});
