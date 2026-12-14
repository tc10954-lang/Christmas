// What the farmer has to say. Add your own lines to any list
const FARMER = {
   start: ['Morning, dinner!', 'Oi! Get back in the oven!', 'I’ve already peeled the spuds!'],
  idle: ['You can’t run forever!', 'Think of the gravy!', 'My knees are not what they were.', 'The in-laws arrive at two!', 'It’s you or a nut roast!'],
  stumble: ['Ha! Butterfingers!', 'Got you now!', 'Mind your drumsticks!'],
  aim: ['Hold still…', 'Gobble gobble', 'Don’t you move…'],
  miss: ['Blast it!', 'Stop wriggling!', 'I need new glasses.'],
  tired: ['Running out of puff?', 'Slowing down, are we?'],
  grab: ['WAHAHAHA.', 'Hold still, this won’t take long.'],
  shot: ['Right in the giblets.', 'That’s Christmas sorted.']
};
const bubble = document.getElementById('bubble');
let talkFor = 0, quiet = 6, wasAiming = false, seenBlasts = 0;

function chat(kind) {
  const lines = FARMER[kind];
  bubble.textContent = lines[Math.floor(Math.random() * lines.length)];
  talkFor = 2.5; quiet = 6 + Math.random() * 5;
}

// Listen in on the game by wrapping its functions
const plain = {reset: resetMore, run: more, trip: stumble, end: die};
resetMore = () => { plain.reset(); wasAiming = false; seenBlasts = 0; chat('start'); };
stumble = () => { const dead = plain.trip(); if (!dead) chat('stumble'); return dead; };
die = kind => { const was = running; plain.end(kind); if (was && !running) { chat(kind); talkFor = 5; } };
more = dt => {
  quiet -= dt;
  if (aim && !wasAiming) chat('aim');
  if (blasts > seenBlasts) chat('miss');
  wasAiming = !!aim; seenBlasts = blasts;
  if (quiet <= 0) chat(stamina < 20 ? 'tired' : 'idle');
  return plain.run(dt);
};

// Keep the speech bubble over his hat
let then = 0;
requestAnimationFrame(function follow(now) {
  talkFor -= Math.min(.1, (now - then) / 1000); then = now;
  const p = farmer.position.clone().setY(3.3).project(camera);
  bubble.style.display = talkFor > 0 && (running || dying && !dying.done) ? 'block' : 'none';
  bubble.style.left = Math.max(15, Math.min(85, (p.x + 1) * 50)) + '%';
  bubble.style.top = Math.max(12, Math.min(85, (1 - p.y) * 50)) + '%';
  requestAnimationFrame(follow);
});
