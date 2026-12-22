# G1437: Coral Metronome

A 2D underwater rhythm-platformer built with zero-dependency **HTML5 Canvas** and **ES-module JavaScript**.

## Features
- **5 Playable Levels** with progressive difficulty:
  1. **Tidepool Pulse** (2 nodes, `84 BPM`, stable intro floor)
  2. **Anemone Alternation** (2 nodes, `98 BPM`, moving calcifying tide barrier & 2-second crumbling tiles)
  3. **Deep Sea Trio** (3 interconnected nodes, `108 BPM`, combined barriers & unstable tiles)
  4. **Storm-Lit Riptide** (storm-lit reef + flashes, 3 nodes, `78–158 BPM`)
  5. **Abyssal Symphony** (final reef, 3 nodes, `82–164 BPM`, 3 rapid barriers, victory screen)
- **Interactive Metronome Nodes**: Drag the swinging pendulum weights with the mouse or adjust them via keyboard (`Q/E`, `Z/C`, `1/2`).
- **Audio**: Shared Web Audio context with ambient underwater drone, synced metronome ticks, jump/pearl/fail/level-complete/victory SFX, autoplay unlock on first interaction, and unified mute toggle.
- **Progression & Save Data**: Sequential level unlocking, level-select grid (`✓` / `🔒`), and safe `localStorage` persistence for completed levels, unlocked count, and audio mute preference.

## Controls
- **Move**: `A` / `D` or `←` / `→`
- **Jump**: `W` / `↑` / `Space` (jump near a beat for a small boost)
- **Metronome Weights**: `Q`/`E` (Node A), `Z`/`C` (Node B), `1`/`2` (Node C), or drag with mouse
- **Pause**: `P` / `Esc`
- **Restart**: `R`
- **Mute / Unmute**: `M`

## Running Locally
Because the game uses ES modules, serve the folder over HTTP:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
