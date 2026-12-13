// Inside the grotto (built far away from the yard) and Nutmeg's shop
const IN = 200;
const buddy = new THREE.Group();
[[.7,.6],[.5,1.5],[.35,2.2]].forEach(([r, y]) => add(ballG(r), 0xffffff, 0, y, 0, buddy));
add(coneG(.08, .4), 0xf4a261, 0, 2.2, .45, buddy).rotation.x = 1.57;
buddy.position.set(4, 0, -15);
scene.add(buddy);

const room = (w, h, d, c, x, y, z) => add(boxG(w, h, d), c, IN + x, y, z);
room(12, .2, 12, 0x7a4a2b, 0, -.1, 0);
room(12, .2, 12, 0x4a2c1d, 0, 4, 0);
room(.2, 4, 12, 0x8d5b4c, -6, 2, 0); room(.2, 4, 12, 0x8d5b4c, 6, 2, 0);
room(12, 4, .2, 0x8d5b4c, 0, 2, -6); room(12, 4, .2, 0x8d5b4c, 0, 2, 6);
room(2, 2.8, .1, 0xffd166, 0, 1.4, 5.85);          // door
room(5, .02, 4, 0xa33b3b, 0, .01, 1);              // rug
room(4, 1.1, .8, 0x5a3420, 0, .55, -3.4);          // counter
room(.6, 2.4, 3, 0x888888, -5.6, 1.2, 0);          // fireplace
room(.1, 1.2, 1.6, 0x111111, -5.28, .7, 0);
const flame = add(coneG(.4, .9), 0xff8c1a, IN - 5.1, .6, 0);
flame.material.emissive.setHex(0xff5500);
[-.8, 0, .8].forEach((z, i) => room(.15, .5, .3, i % 2 ? 0x2a9d5c : 0xd62839, -5.2, 1.8, z)); // stockings
[[1.4,1.2],[1.1,1.9],[.8,2.5]].forEach(([r, y]) => add(coneG(r, 1.1), 0x1f7a47, IN + 4.3, y, -4.3));
for (let i = 0; i < 14; i++) add(ballG(.11), [0xd62839, 0xffd166, 0x4ea8de][i % 3], IN + 4.3 + Math.cos(i * 2.4) * (1.1 - i * .06), 1 + i * .13, -4.3 + Math.sin(i * 2.4) * (1.1 - i * .06));
[[3.2,-3,0x4ea8de],[5,-2.6,0xd62839],[3.6,-2.2,0x2a9d5c]].forEach(([x, z, c]) => { room(.7, .6, .7, c, x, .3, z); room(.72, .62, .15, 0xffd166, x, .3, z); });
room(1.4, .5, 1.4, 0x2a6f4e, -3.5, .4, 2.5); room(1.4, 1.4, .4, 0x2a6f4e, -3.5, 1, 3.2); // armchair
room(1.6, .12, 1.6, 0x5a3420, 3.8, .9, 2); room(.2, .9, .2, 0x5a3420, 3.8, .45, 2); // table
add(ballG(.2), 0xd9a45b, IN + 3.8, 1.1, 2);
const fire = new THREE.PointLight(0xff9944, 1.2, 16);
fire.position.set(IN - 4, 2, 0);
scene.add(fire);

// Nutmeg, drawn as pixel art
const PIXELS = ['.....rr.......','....rrrr......','...rrrrrr.....','..rrrrrrrr....','..wwwwwwwwww..','..wssssssssw..','..skksssskks..','.sskessssekss.','..sspsssspss..','..ssssmmssss..','...ssmmmmss...','....ssssss....','...gggwwggg...','..ggggggggggg.','.sggyyyyyyggs.','..gggggggggg..'];
const COL = {r: '#d62839', w: '#ffffff', s: '#e8b48c', k: '#222222', e: '#222222', p: '#e56b6f', m: '#7a2e2e', g: '#2a9d5c', y: '#ffd166'};
const face = $('face').getContext('2d');
PIXELS.forEach((row, y) => [...row].forEach((c, x) => { if (COL[c]) { face.fillStyle = COL[c]; face.fillRect(x, y, 1, 1); } }));
const tex = new THREE.CanvasTexture($('face'));
tex.magFilter = THREE.NearestFilter;
const nutmeg = new THREE.Sprite(new THREE.SpriteMaterial({map: tex}));
nutmeg.scale.set(1.7, 1.95, 1);
nutmeg.position.set(IN, 1.8, -4.2);
scene.add(nutmeg);

// [key, name, base price, max level, description]
const ITEMS = [
  ['big', 'Packed snowballs', 60, 3, 'Easier to hit with. Hurts brutes and bosses more.'],
  ['fast', 'Elbow grease', 50, 3, 'Throw faster.'],
  ['pockets', 'Deep pockets', 40, 3, 'Carry 5 more snowballs.'],
  ['mitts', 'Scoopy mitts', 40, 3, 'Scoop a bit quicker.'],
  ['boots', 'Snow boots', 50, 2, 'Run faster.'],
  ['triple', 'Three-finger throw', 200, 1, 'Three snowballs for the price of one.'],
  ['buddy', 'Snowman buddy', 150, 3, 'He guards the door and throws for you.'],
  ['cocoa', 'Hot cocoa', 30, 99, 'Warms you up. Restores some health.'],
  ['repair', 'Repair kit', 50, 99, 'Repairs one hit on the grotto.']
];
const CHAT = [
  'Elves used to be lovely. Then someone cut their biscuit break.',
  'Hit one and it takes it personally. Leave it be and it goes for my house.',
  'The big ones are gingerbread. Do not ask where I got the dough.',
  'Every third night, one of your mates turns up. Huge. I have no explanation.',
  'I have run this shop for 300 years. You are my first customer with mittens.'
];
let menu = 'main', pick = 0, line = '', chat = 0;

function resetShop() { buddy.visible = false; $('shop').hidden = true; }
const atCounter = () => camera.position.z < -1.6 && Math.abs(camera.position.x - IN) < 2.5;
function enterGrotto() { mode = 'inside'; camera.position.set(IN, 1.7, 3); camera.rotation.set(0, 0, 0); }
function moveInside(x, z) {
  camera.position.x = Math.max(IN - 4.6, Math.min(IN + 4.6, x));
  camera.position.z = Math.max(-2.4, Math.min(5.5, z));
  if (camera.position.z > 5.2 && Math.abs(camera.position.x - IN) < 1.2) {
    camera.position.set(0, 1.7, -15); camera.rotation.set(0, Math.PI, 0); nextWave();
  }
}
const price = it => Math.round(it[2] * D.price * (it[3] === 99 ? 1 : (lv[it[0]] || 0) + 1));

function drawShop() {
  const rows = menu === 'main' ? ['Buy', 'Talk'] : ITEMS.map(it => (lv[it[0]] || 0) >= it[3] ? `${it[1]} (sold out)` : `${it[1]}  ${price(it)}c`);
  $('list').textContent = rows.map((r, i) => (i === pick ? '♥ ' : '  ') + r).join('\n') + `\n\nCoins: ${coins}`;
  $('say').textContent = (menu === 'buy' ? ITEMS[pick][4] + '\n\n' : '') + '* ' + line + `\n\nW/S move, Z select, X ${menu === 'main' ? 'leave' : 'back'}`;
}
function shopKey(code) {
  if (mode === 'inside' && code === 'KeyE' && atCounter()) {
    mode = 'shop'; menu = 'main'; pick = 0; line = 'Alright, poppet? Mind the carpet.';
    $('shop').hidden = false; return drawShop();
  }
  if (mode !== 'shop') return;
  const n = menu === 'main' ? 2 : ITEMS.length;
  if (code === 'KeyW' || code === 'ArrowUp') pick = (pick + n - 1) % n;
  if (code === 'KeyS' || code === 'ArrowDown') pick = (pick + 1) % n;
  if (code === 'KeyX') {
    if (menu === 'main') { mode = 'inside'; $('shop').hidden = true; keys = {}; return; }
    menu = 'main'; pick = 0; line = 'Anything else?';
  }
  if (['KeyZ', 'Enter', 'KeyE'].includes(code)) {
    if (menu === 'main') {
      if (pick === 0) { menu = 'buy'; line = 'No refunds.'; }
      else line = CHAT[chat++ % CHAT.length];
    } else buy(ITEMS[pick]);
  }
  drawShop();
}
function buy(it) {
  const [key, , , max] = it, cost = price(it);
  if ((lv[key] || 0) >= max) return line = 'Sold out, love.';
  if (coins < cost) return line = 'You are skint. Go and clobber some elves.';
  coins -= cost; lv[key] = (lv[key] || 0) + 1; line = 'Lovely jubbly.'; sfx(900);
  if (key === 'cocoa') hp = Math.min(100, hp + D.heal);
  if (key === 'repair') { homeHp = Math.min(D.home, homeHp + 1); damageHouse(); }
  if (key === 'buddy') buddy.visible = true;
}
function animateGrotto(t) {
  flame.scale.y = 1 + Math.sin(t / 90) * .2;
  fire.intensity = 1.2 + Math.sin(t / 70) * .15;
}
