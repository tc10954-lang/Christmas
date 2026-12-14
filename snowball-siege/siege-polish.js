// Radar, end-of-game awards and a saved best score
const radar = document.createElement('canvas');
radar.width = radar.height = 150;
radar.style.cssText = 'position:fixed;right:14px;bottom:14px;background:#000a;border-radius:50%';
document.body.insertBefore(radar, $('menu'));
const rx = radar.getContext('2d');
requestAnimationFrame(function sweep() {
  requestAnimationFrame(sweep);
  rx.clearRect(0, 0, 150, 150);
  radar.hidden = mode !== 'wave';
  const p = camera.position, c = Math.cos(camera.rotation.y), s = Math.sin(camera.rotation.y);
  const dot = (x, z, colour, r) => {
    const dx = x - p.x, dz = z - p.z;
    let u = (dx * c - dz * s) * 2.2, v = (dx * s + dz * c) * 2.2;
    const far = Math.max(1, Math.hypot(u, v) / 68);
    rx.fillStyle = colour; rx.fillRect(75 + u / far - r, 75 + v / far - r, r * 2, r * 2);
  };
  dot(0, -20, '#ffd166', 7);
  elves.forEach(e => dot(e.mesh.position.x, e.mesh.position.z, e.angry ? '#ff3344' : '#6dff8f', e.name ? 6 : 3));
  dot(p.x, p.z, '#fff', 3);
});

let volleys = [];
const basic = {launch, reset};
launch = (from, v, helper, volley = new Set()) => { if (!helper && !volleys.includes(volley)) volleys.push(volley); basic.launch(from, v, helper, volley); };
reset = () => { volleys = []; basic.reset(); };
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement || !over || !wave) return;
  const acc = volleys.length ? Math.round(100 * volleys.filter(v => v.size).length / volleys.length) : 0;
  const award = acc < 30 ? 'Worst Aim at the North Pole' : acc > 70 ? 'Suspiciously Good' : 'Respectable Chucker';
  $('note').textContent += `. Accuracy ${acc}%: ${award}`;
  try { localStorage.setItem('siegeBest', Math.max(score, Number(localStorage.getItem('siegeBest')) || 0)); } catch (e) {}
});
