# Auf CrazyGames veröffentlichen

**Datei zum Hochladen:** `crazygames.zip` (enthält `index.html`, `three.min.js`, `peerjs.min.js`; rund 280 KB gepackt, deutlich unter 50 MB).
**Bilder:** Ordner `crazygames/media/` (Cover 1920×1080 und 800×800, drei Screenshots).

Das Spiel ist ein HTML5-Spiel. Das CrazyGames-SDK v3 (`sdk.crazygames.com`) ist in der Version in `crazygames/` schon eingebaut:
Es meldet Laden, Spielstart und Pause, zeigt nach längerem Fliegen im Menü gelegentlich eine Werbung (Sound aus währenddessen) und
nutzt den Einladungslink für den Online-Modus. Außerhalb von CrazyGames passiert nichts davon.

## Formular (Vorschläge – die Felder im Portal können anders heißen)
| Feld | Eintrag |
|---|---|
| Titel | FPV Drone Simulator |
| Kurzbeschreibung (EN) | Fly a racing FPV drone with real physics: huge maps, race bots, mods and online multiplayer. |
| Beschreibung (EN) | Take off with a 6S freestyle quad and feel real FPV flight: rate-based acro, angle and horizon modes, battery sag, wind and an analog video feed that breaks up with distance. Race through gates against up to 5 bots, explore a 3.5 km meadow with tunnels and barns you can fly through, or take on 8 delivery missions in story mode. Customize your own copter, LEDs and GoPro. Play with friends online, use a gamepad or RC transmitter, and bend physics with mods like moon gravity, turbo and slow motion. |
| Anleitung (EN) | Touch: left stick throttle + yaw, right stick pitch + roll. Keyboard: W/S throttle, A/D yaw, arrow keys pitch/roll, Space or the ARM button to arm, R reset, C camera, M flight mode, L phone, P pause. Gamepad / RC transmitter: plug it in and move a stick; map axes and buttons under Settings > Controller. |
| Kategorien / Tags | Simulation, Racing, Flying, 3D, Multiplayer, Drone, FPV, Physics |
| Geräte | Desktop und Mobile/Tablet (Touch-Steuerung ist eingebaut) |
| Sprache | Deutsch (die Oberfläche ist deutsch; eine englische Version gibt es noch nicht) |
| Multiplayer | Ja, Online-Räume mit Code oder Einladungslink (bis 8 Spieler) |
| Cover | `cover_16x9_1920x1080.png` und `cover_square_800x800.png` |
| Screenshots | `screenshot_*.png` |
| Alter / Inhalt | keine Gewalt, kein Blut, keine Käufe; Abstürze sind harmlos (Drohne). Alle Altersstufen. |

## Vorher wissen
- **Sprache:** CrazyGames ist stark englisch. Ohne englische Oberfläche sinken die Chancen auf eine Annahme und Reichweite.
- **Online-Modus:** Er braucht öffentliche Dienste (PeerJ-Vermittlung, Google-STUN). Wenn CrazyGames Fremdserver in Spielen nicht erlaubt, muss er dort aus bleiben oder über deren Mehrspieler-Dienste laufen. Das steht in der CrazyGames-Dokumentation, die ich nicht lesen konnte; bitte dort prüfen.
- **Rechte:** Alle Modelle und Töne sind selbst erzeugt, die Bibliotheken sind frei (three.js MIT, PeerJS MIT).
- **Prüfung:** CrazyGames entscheidet nach Test, ob und wie das Spiel erscheint. Basis-Start geht ohne SDK; Werbeeinnahmen setzen die SDK-Anbindung voraus (ist drin).
