// Pause, skippable deaths, music and a warning when he is close
let paused = false, hush = false, beat = 0;
const core = {update, hud, start};
update = (dt, t) => { if (!paused) core.update(dt, t); };
start = () => { paused = false; core.start(); };
hud = () => core.hud() + (gap < 2.2 ? '\nHE’S RIGHT BEHIND YOU. SPRINT!' : '');
addEventListener('keydown', e => {
  if (e.code === 'KeyM') hush = !hush;
  if (e.code === 'KeyP' && running) {
    paused = !paused;
    $('hud').textContent = paused ? 'Paused. Press P to carry on' : '';
  }
  if (e.code === 'Enter' && !running && dying && !dying.done && dying.t > .5) { dying.done = true; caught(); }
});
// "Jingle Bells" (1857, public domain)
const TUNE = 'E.E.E...E.E.E...E.G.C.D.E.......F.F.F..FF.E.E.EEE.D.D.E.D...G...';
const HZ = {C: 523, D: 587, E: 659, F: 698, G: 784};
setInterval(() => {
  if (!running || paused || hush || !ac) return;
  const f = HZ[TUNE[beat++ % 64]];
  if (!f) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = 'square'; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(.03, t); g.gain.exponentialRampToValueAtTime(.001, t + .2);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .2);
}, 130);
