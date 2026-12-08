# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A browser FPV drone simulator built with plain HTML/JS and three.js r128. It is made for touch on iPad/phones and also supports keyboard, gamepad and RC transmitters. The whole game is **one file: `index.html`** (~7.1k lines: CSS, HTML and one classic `<script>`). There is no bundler, no lint and no test suite. The only server-side code is `server/server.js` (dependency-free Node ≥ 18 multiplayer relay + static file server; `package.json` only has `npm start`). The in-game language is English (German selectable in settings via `I18n`); the README is German. The older German build is the git tag `german-version`.

The README mentions `src/`, `build.py` and `vendor/`. Those no longer exist: edit `index.html` directly.

## Running it

three.js loads from cdnjs. Serve the folder over HTTP (a `file://` page cannot load the local CrazyGames copy of three.js):

```bash
python3 -m http.server 8765
```

Or run the multiplayer server, which also serves the game: `node server/server.js` (port 8080, `PORT=` to change). Protocol: client ops `host`, `join`, `leave`, `list`, `meta`, `to`/`all`/`kick` (host → guests), `up` (guest → host); server ops `hello`, `hosted`, `peer`, `from`, `gone`, `joined`, `nojoin`, `down`, `closed`, `rooms`. Deploy files: `render.yaml`, `Dockerfile`.

To check things automatically, Playwright/Chromium can drive the page. `window.__sim` exposes internals (`state`, `drone`, `settings`, `startMap`, `stepSim`, `SIM_H`, `passGate`, `race`, `world`, `camera`, `setCam`, …). Use it to start a map, inject input and take screenshots. Collect `pageerror`/console errors: a startup exception usually means a TDZ error (see below).

## Release artifacts (regenerate after every change to `index.html`)

- `crazygames/index.html` is generated from `index.html` with exactly four substitutions:
  1. remove `<link rel="apple-touch-icon" href="icon-180.png">` and `<link rel="manifest" href="manifest.webmanifest">` (no manifest = `Pwa` registers no service worker)
  2. replace the cdnjs three.js `<script>` with `<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>` + `<script src="three.min.js"></script>`
  3. `const PEER_SRC = '…jsdelivr…peerjs.min.js'` → `const PEER_SRC = 'peerjs.min.js'`
- `crazygames.zip` = `crazygames/{index.html,three.min.js,peerjs.min.js}` (flat, no folder)
- `fpv-drohnen-simulator.zip` = `index.html`, `icon-180/192/512.png`, `manifest.webmanifest`, `sw.js` (bump `CACHE` in `sw.js` when cached files change)
- `CRAZYGAMES.md` holds the submission form text (description, controls). Update it when controls or features change.

## Architecture (inside `index.html`'s script)

The script is one classic script. Top-level `const`/`class` declarations share one global lexical scope. Modules are IIFEs that return objects (`const X = (() => { …; return {…}; })()`). Code runs top to bottom, so **startup code that calls a module declared further down throws a TDZ ReferenceError**. Example: `applyDrone()`/`rebuildModel()` run early and need livery/parts data. Early code that needs later data uses hoisted `function` declarations (`achHas`, `liveryList`, `liveryApply`, `partList`, `curParts`). Shared mutable state such as `curOpts` is declared early in the game-logic section.

Order, roughly:
- **Storage**: `Store` mirrors localStorage keys (`fpv.*`) to the CrazyGames SDK Data Module. Always write through `Store.set`. `Board` is the per-map top-10 leaderboard.
- **Physics/world**: collision primitives (`WBox`, `WCyl`, `WSph`, `Heightfield`, `World`), drone `PROFILES`, `Drone` class. Body frame: `w.x` pitch, `w.y` yaw, `w.z` roll. `QX/QZ/YS` is the quad mixer. `Drone.step` runs at fixed `SIM_H = 1/480` substeps from `stepSim`. It models battery sag, propwash, prop damage (`dmg[]`) and turtle mode (`inp.turtle`).
- **Maps**: `Geo`, `MapBuilder` (gates via `addGate`, with `g.boxes`/`g.legMesh` so they can be removed), `MAPS` list.
- **Input / Sound**: `Input.read()` merges touch, keyboard, `Pad` and `Gyro`. `Sound` uses WebAudio synthesis (motors, rain, thunder).
- **Game loop & globals**: `state` (`menu | loading | play | pause | replay`), `settings` (+ `saveSettings`), `startMap(id, opts)` / `toMenu()`, `resetRace`, `passGate`, `stepSim`, `renderFrame`, `frame`. `opts` sets the session type (`online`, `story`, `daily`, `edit`, `track`, …). Helpers: `mods()` / `modsFair()` (mods are ignored for best times), and `trackKey()` (best-time/ghost key: `map`, `map~trackId` or `daily.<date>`).
- **UI**: `UI` handles screens (`UI.show(id)`), HUD and the settings builder. Feature panels hook into `buildSettings` through `Extra.*Panel(…, H)`, where `H` holds the field/seg/slider helpers.
- **Bots** follow a precomputed Catmull-Rom racing line (`buildPath`/`liftOver`: lifted over obstacles but never through ceilings, back to the gate centre at every gate, narrow gaps flown on the centre line), plus reactive dodging (`lineBlocked`/`planDodge`) and crash physics (`startCrash`/`crashStep`/`relaunch`). Gate boxes are ignored when dodging.
- **Feature modules**: `Online` (rooms up to 8 players over three transports: own server via WebSocket `VConn` when `srvUrl()` is set or auto-detected (a `<meta name="fpv-server">` tag the server injects, or `PUBLIC_SERVER` = the Render deploy `fpv-multiplayer.onrender.com` on `*.github.io`), PeerJS, or manual WebRTC code exchange `RawConn`; all three look like PeerJS DataConnections), `GoPro`, `Phone`/`PhoneApps`, `Story` (`MISSIONS` + flight-school `SCHOOL`), `Pad`, `Bots` (only in solo sessions), `CG` (CrazyGames SDK wrapper), `Coach`.
- **Late extras**: `Ach`, `Result`, `Ghost`, `Replay` (60 s ring buffer), `Tricks` (freestyle scoring), `Env` (time of day/weather), `Turtle`, `Tracks` (share codes `FPVT1.<base64url>`), `Editor`, `Daily`, `Gyro`, `Extra`, `Spectate` (spectator mode: runs instead of `stepSim` when `Spectate.on`, own cameras and render path), `Champ` (championship, `fpv.champ`), `Movers` (moving bodies in `world.dyn`, skipped while bots build their path via `world.skipDyn`; flags/windsock/dust), `Blackbox` (120 Hz ring buffer fed from `stepSim`, PID panel; `drone.tune` = `settings.tune`), `Train` (racing line from `Bots.line()`, ghost trail, section practice hooks `passGate` via `Train.gate()`), `FGhost` (friend ghosts, `FPVG1.` deflate codes, `fpv.fghost.<trackKey>`), `Photo` (photo mode inside the replay; `Replay` also exports video), `OnModes` (online tag/battle/relay/spectators; messages pass through `Online.send` and `handle` → `OnModes.msg`), `Pwa`, `I18n` (German via DOM translation: `DE` dictionary + regex patterns + MutationObserver; OSD, `#lb`, `.tag` and textareas are skipped; English needs a reload) and `Fx`. `Fx` is the glue: the core loop calls `Fx.begin/end/update/render/hud/onGate/onLap/onCrash/onRespawn`. `Fx.init()` wires the menu tiles.

## Conventions

- Keyboard map: W/S throttle, A/D yaw, arrows pitch/roll, R reset, C camera, M flight mode, L phone, P pause, G GoPro, T turtle, V replay, E place gate (editor), Backspace undo gate.
- Settings: `settings = Object.assign({defaults}, saved fpv.settings)`. A new top-level key gets its default in that literal. A new nested object (like `settings.mods`, `.bots`, `.real`, `.gyro`, `.parts`) needs its own `settings.x = Object.assign({defaults}, settings.x)` line, so older saves get the new fields.
- New UI text is English; add a German entry to `I18n`'s `DE` dictionary (or a pattern for composed strings).
- Keep everything in the single file (plus the PWA files). No new external dependencies besides three.js r128, PeerJS and the CrazyGames SDK.
