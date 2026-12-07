# Publish on CrazyGames

**Upload file:** `crazygames.zip` (`index.html`, `three.min.js`, `peerjs.min.js`; about 290 KB zipped, far below the 50 MB limit).
**Images:** folder `crazygames/media/` (covers 1920×1080 and 800×800, three screenshots).

The game is now **English by default**. The CrazyGames SDK v3 is built in (loading, gameplay start/stop, mid-roll ad after longer sessions, invite link for online rooms).
First-time players go straight into gameplay (Summer Meadow, beginner-friendly Stable mode) and get a 3-step coach: arm → take off → fly.

## Before-you-submit checklist
- Loads and plays in desktop Chrome within 20 s: tick after you opened it once yourself.
- Tested on mobile: tick only if you tried the build on your tablet/phone.
- Default language is English: yes.
- First minute is clear: yes (Quick start, auto-arm, step-by-step coach).
- Someone else played it: tick only after a friend has tested it.
- Not a template/clone, you own the rights: yes (own code and generated assets; three.js and PeerJS are MIT).

## Form suggestions
| Field | Entry |
|---|---|
| Title | FPV Drone Simulator |
| Short description | Fly a racing FPV drone with real physics: huge maps, race bots, mods and online multiplayer. |
| Description | Take off with a 6S freestyle quad and feel real FPV flight: rate-based Acro, Angle and Horizon modes, battery sag, wind and an analog video feed that breaks up with distance. Race through gates against up to 5 bots, explore a 3.5 km meadow with tunnels and barns you can fly through, or take on 8 delivery missions in story mode. Score trick combos in freestyle, chase the ghost of your best lap, fly at night or through storms, build and share your own tracks, and beat the daily challenge. Or lean back in spectator mode and direct the TV cameras while the bots race and crash. Customize your own copter, LEDs and GoPro. Play with friends online, use a gamepad or RC transmitter, and bend physics with mods like moon gravity, turbo and slow motion. |
| Instructions | Touch: left stick = throttle + yaw, right stick = pitch + roll. Keyboard: W/S throttle, A/D yaw, arrow keys pitch/roll, R reset, C camera, M flight mode, L phone, P pause (training tools, photo mode, blackbox), G GoPro, T turtle mode, V replay, E place gate (track builder). Gamepad / RC transmitter: plug it in and move a stick (Settings > Controller mode to map axes and buttons). |
| Tags | Simulation, Racing, Flying, 3D, Multiplayer, Drone, FPV, Physics |
| Devices | Desktop and mobile/tablet (touch controls built in) |
| Language | English (German selectable in Settings) |
| Multiplayer | Yes, rooms with a code or invite link (up to 8 players) |
| Cover | cover_16x9_1920x1080.png, cover_square_800x800.png |
| Screenshots | screenshot_*.png |
| Age / content | No violence, no blood, no purchases. All ages. |

## Risks
- The online mode uses public services (PeerJS signalling, Google STUN). If CrazyGames does not allow third-party servers, switch it off for the submission or ask them.
- CrazyGames reviews by hand and decides whether the game goes live.

## Progress save (form question)
Select **"Yes, using the Data Module from the CrazyGames SDK"**. Settings, story progress, best times and the leaderboard are saved in localStorage and mirrored to `CrazyGames.SDK.data`, and merged again on the next start.

## Leaderboard
Menu → Leaderboard: top 10 lap times per map (Race mode, mods off, one entry per pilot name). It is stored per player account/device through the Data Module, not a global server ranking.

## Invite links / private lobbies
Hosting a room shows the CrazyGames invite button (`showInviteButton({room})`). A friend who opens the invite link joins that room automatically; a party leader opening "play together" gets a new room created automatically (`isInstantMultiplayer`). Rooms are reachable only by their 4-letter code or the link, so you can tick **"The game supports private lobbies"**. Lobby size: 1–8 pilots.

## Notes (latest)
Default design is the light "Studio" theme (Settings → Look: Studio / Neon / Premium). Bots fly over solid obstacles instead of through them, and the camera button cycles through a "Bot view" (cockpit camera of each bot) when bots are on and you are landed or disarmed.

## Notes (new features)
Ghost of your best lap with gate splits, 60 s replay, freestyle mode with trick combos, time of day and weather (night, fog, rain, storm), propwash, prop damage, failsafe, turtle mode, rate curve editor, track builder with share codes, daily challenge, 33 achievements with unlockable liveries and parts, flight school (8 lessons) and gyro tilt steering on phones. All progress is saved through the Data Module like the rest.

Spectator mode (menu tile): watch 2–5 bots race with chase, cockpit, trackside TV, orbit, heli and free cameras and an auto director. Bots now dodge obstacles and crash like the player when they hit something.

## Notes (championship & more)
Championship (6 races vs. 5 rivals with personalities, unlockable drone and livery), mid-air bumps with bots, moving obstacles (traffic, forklifts, train, birds) and visible wind, tuning workshop (motor KV, prop size, PID) with a blackbox flight log, training tools (racing line, ghost trail, section practice), friend ghosts via share code, photo mode and replay video export, online modes (tag, freestyle battle, team relay, join as spectator) and a German language option. The CrazyGames build leaves out the PWA manifest, so no service worker is registered there.
