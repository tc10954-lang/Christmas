// "Jingle Bells" (1857, public domain) played live as chiptune, so there are no sound files
let ac, muted = false, step = 0, due = 0;
const NOTE = {C: 523, D: 587, E: 659, F: 698, G: 784};
const TUNE = 'E.E.E...E.E.E...E.G.C.D.E.......F.F.F..FF.E.E.EEE.D.D.E.D...G...';
const BASS = [131,131,131,131, 131,131,131,131, 175,131,131,131, 147,147,196,196];

function tone(freq, when, len, type, vol) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, when);
  g.gain.exponentialRampToValueAtTime(.001, when + len);
  o.connect(g); g.connect(ac.destination);
  o.start(when); o.stop(when + len);
}
const sfx = f => { if (ac && !muted) tone(f, ac.currentTime, .12, 'square', .05); };

function startMusic() {
  if (ac) return ac.resume();
  ac = new AudioContext();
  setInterval(() => {
    const calm = mode !== 'wave', gap = calm ? .2 : .13;
    due = Math.max(due, ac.currentTime);
    while (due < ac.currentTime + .25) {
      const n = NOTE[TUNE[step % 64]];
      if (!muted) {
        if (n) tone(n, due, .25, calm ? 'triangle' : 'square', calm ? .07 : .03);
        if (step % 4 === 0) tone(BASS[step / 4 % 16], due, .3, 'triangle', .12);
        if (!calm && step % 2 === 0) tone(6000, due, .03, 'square', .012); // sleigh bells
      }
      step++; due += gap;
    }
  }, 100);
}
