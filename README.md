# 🎄 Christmas Arcade

Two browser games for one festive group chat. Best played on a laptop. No installs.

## ⛄ Snowball Siege
The elves have turned. Protect the grotto for six waves.

| Action | Control |
|---|---|
| Aim / throw | Mouse / click |
| Move | WASD |
| Scoop snow (you can't move) | Hold R |
| Talk to Nutmeg at the counter | E |
| Shop: move / select / back | W and S / Z / X |
| Mute / pause | M / Esc |

- Elves go for the grotto until you hit them. Then they go for **you**.
- Between waves, walk into the grotto to shop. Walk back out to start the next wave.
- Difficulties: Cosy, Naughty, Nightmare.
- Bosses: Jay (wave 2), Semih (3), Saleh (4), Aurelian (6).

## 🦃 Turkey Escape
It is 24 December. Run.

| Action | Control |
|---|---|
| Change lane | A / D or ← → |
| Jump | W, ↑ or Space |
| Slide | S or ↓ |
| Sprint | Hold Shift |
| Balance on rails | A / D |
| Pause / mute music | P / M |
| Start, or skip a death | Enter |

- Corn refills your stamina and buys hats in the shed.
- Ramps get you onto trains. When the red sight locks on, change lane.
- Gems are power-ups: corn magnet, rocket wings, super wellies and a saucepan helmet.

**Heads up:** contains cartoon turkey gore.

## Files
```
index.html          arcade menu
snowball-siege/     Snowball Siege
turkey-escape/      Turkey Escape
```

## Tweaking
- Boss names and catchphrases: `BOSSES` and `LINES` in `snowball-siege/effects.js`
- Farmer's lines: `FARMER` in `turkey-escape/dialogue.js`

Built with [Three.js](https://threejs.org) (r128). Music is *Jingle Bells*, played by the browser.
