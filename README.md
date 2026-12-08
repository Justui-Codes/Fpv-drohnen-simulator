# FPV Drohnen-Simulator

Web-App (reines HTML/JS + three.js r128), gemacht für iPad mit Touch-Steuerung.

- `index.html` – fertige Einzeldatei (three.js von cdnjs). Auf jeden statischen Webspace legen, in Safari öffnen,
  „Zum Home-Bildschirm" für Vollbild.
- `manifest.webmanifest`, `sw.js`, `icon-*.png` – Offline-Installation (PWA). `fpv-drohnen-simulator.zip` enthält alles für den eigenen Webspace.
- `crazygames/` + `crazygames.zip` – Build für CrazyGames.

## Steuerung
Touch: links Gas + Gieren, rechts Nicken + Rollen (Mode 1/2 umschaltbar). Tastatur: W/S Gas, A/D Gieren, Pfeile Nicken/Rollen,
R Reset, C Kamera, M Flugmodus, P Pause.

## Physik
Starrkörper mit 4 Motoren (Verzögerung, Schub ∝ ω²), Akku mit Spannungseinbruch, quadratischer Luftwiderstand je Achse,
Wind, Rate-PID im Betaflight-Stil (Acro), Angle- und Stabil-Modus, Kollisionen mit Drehimpuls und Reibung.
Profil „Nazgul XL5 ECO V1.1 6S": 245 mm Radstand, 2207 1800KV, ca. 652 g, Kamera-Uptilt 30° (einstellbar).

## Online mit Freunden
Peer-to-Peer über WebRTC (PeerJS, `src/10-online.js`). Einer erstellt einen Raum (4-stelliger Code), Freunde treten bei.
Der Host wählt Karte, Modus (Rennen/Freiflug) und Runden; alle starten gemeinsam mit Countdown. Geister-Drohnen mit Namen,
Rangliste im Rennen. Es wird nur der öffentliche PeerJS-Vermittlungsserver für den Verbindungsaufbau genutzt.
Funktioniert nur auf einer echten Webseite (z. B. GitHub Pages), nicht im Claude-Artifact (Netzwerk gesperrt).
Manche Mobilfunk-/Firmennetze blockieren P2P (kein TURN-Server eingerichtet).

## Werkstatt (eigener Copter)
Unter Einstellungen → Drohne → „Eigener Copter“: Radstand, Schub pro Motor, Zellenzahl, Kapazität, GoPro, Schutzring, LEDs und
vier Farben. Gewicht, Schub/Gewicht, Strom und Schwebezeit werden aus den Bauteilen berechnet (kalibriert an der Nazgul XL5 ECO).

## Sound, GoPro, LEDs
- Sound (`src/06-audio.js`): pro Motor Blattfrequenz, Motorpfeifen und Propellerrauschen, Doppler bei Außenkameras, Hall in der Halle,
  ESC-Töne beim Armieren, Akku-Buzzer, Aufprallsound.
- GoPro (`src/11-gopro.js`): erst montieren (+115 g), dann einrichten (Auflösung, FPS, Linse, Stabilisierung, Neigung, SD-Karte), dann REC.
  Eigene Kamera ohne OSD, mit Motorton; Akku und Speicher der GoPro werden verbraucht; Clips lassen sich ansehen und speichern/teilen.
- LEDs: Modus (Dauer, Blinken, Pulsieren, Regenbogen, Polizei), Farbe, Helligkeit; werfen echtes Licht.

## Handy-App für die LEDs
Im Flug sitzt ein kleines Handy am linken Bildschirmrand (Taste L). Tippen öffnet die „DroneLight“-App mit 31 Lichtmodi
(Blinken, Pulsieren, Regenbogen, Polizei, Feuer, Lauflicht, Navigationslichter, Verläufe …), 48 Farben, Farbton-Regler,
Helligkeit und Tempo. Jeder Arm leuchtet einzeln; die LEDs werfen echtes Licht. Das Spiel pausiert, die Kamera zeigt den Copter.

## Funksignal, Analogbild, Startpunkt, Codeaustausch
- Signal (LQ): fällt mit der Entfernung zum Startpunkt und mit fehlender Sichtverbindung (Gebäude, Hügel, Regale), berechnet per Strahltest.
- Analogbild: je schwächer das Signal, desto mehr Rauschbänder, Farbfehler, Schnee, Rollbalken, Wackeln, Unschärfe, Entsättigung und Aussetzer.
- Startpunkt: Landeplatte „H“ mit Leuchtsäule und Anzeige „START xx m“ am Bildschirmrand.
- Propeller im FPV-Bild: 3D-Rotorscheiben mit Shader (nicht in der GoPro-Aufnahme).
- RGB-Ringe um die Propeller (Pavo-Stil) + Streifen; sehr detailliertes Modell, starre Teile pro Material zusammengefasst.
- Online ohne Server: Einladungs-/Antwortcode per Messenger (WebRTC von Hand), Host + mehrere Freunde.

## Story-Modus „SkyCourier“ (`src/13-story.js`)
8 Missionen mit Briefing, Zielmarkierungen (Leuchtsäule, Pfeil, Entfernung), Zeitlimit, Sternen und Speicherstand (localStorage):
Hovern und Gates, Pakete abholen und abliefern (auch auf Dächern), Fotos von Schornstein/Kühlturm/Halle, Wald-, Hallen- und Schluchtkurier.
Das Paket hat echtes Gewicht (Physik), zerbrechliche Pakete dürfen nicht hart landen.

## Controller-Modus (`src/14-pad.js`)
Gamepads (Xbox, PlayStation, 8BitDo …) und Funkfernsteuerungen (RadioMaster, Jumper, FrSky … im USB-/Bluetooth-Joystick-Modus).
Einstellungen → „Controller-Modus“: Automatik (Controller übernimmt beim Stickbewegen, Touch beim Berühren) / Immer an / Aus,
Gas direkt (Sender) oder haltend (Gamepad), Totzone, Achsen per „Erkennen“ zuordnen und umkehren, acht Aktionen frei auf Tasten legen
(ARM, Reset, Kamera, Flugmodus, Handy, GoPro-REC, Akku laden, Pause), Vibration bei Aufprall und ein Live-Test der Achsen und Tasten.

## Handy-Apps (`src/15-apps.js`)
Das Handy hat einen Startbildschirm mit acht Apps: DroneLight (LEDs), Karte (GPS, Startpunkt, Gates, Zoom), Flugdaten (Akku, Strom, Tempo, Signal),
Wetter (Windrichtung und -stärke, einstellbar), Rennen (Runden, Bestzeiten aller Karten), Galerie (GoPro-Clips), Kamera (Winkel, FOV, Analogbild)
und Einstellungen (Sound, Propeller-Effekt, Auto-ARM, Absturzfestigkeit, Akku laden). Der untere Balken geht zurück zum Startbildschirm.

## Bots und Mods (`src/16-bots.js`)
Einstellungen → „Mods & Bots“: bis zu 5 Bots (Falke, Blitz, Viper, Nova, Echo; Anfänger, Fortgeschritten oder Profi) fliegen den Kurs durch alle Tore,
bremsen vor Kurven, starten, sobald du ARM drückst, und erscheinen mit Namensschild und Rangliste im Rennen (nicht online und nicht im Story-Modus).
Mods: Schwerkraft 10–250 % (Mond/Jupiter), Motorschub 50–300 % (Turbo), Zeit 20–150 % (Zeitlupe), unendlich Akku, riesige Tore, Lichtspur.


## Neu: Ghost, Freestyle, Wetter, Realismus, Strecken-Editor, Tagesaufgabe, Flugschule
- **Ghost & Splits:** Im Rennen fliegt ein durchsichtiger Ghost deine beste Runde (pro Karte/Strecke gespeichert). An jedem Tor zeigt die Anzeige, ob du vorne (grün) oder hinten (rot) liegst.
- **Replay:** Taste V (oder Button) spielt die letzten 60 s ab – Kameras Verfolger/Kino/Orbit/FPV, Zeitlupe, Spulen.
- **Freestyle-Modus:** 90 s Lauf, Trick-Erkennung (Flip, Roll, Power Loop, Barrel Roll, Split-S, Yaw Spin, Rückenflug, Dive, Ground Skim, Gap) mit Kombo-Multiplikator bis ×10, Bestwert pro Karte.
- **Tageszeit & Wetter:** Tag, Sonnenuntergang, Nacht (Sterne, Mond, Scheinwerfer), Nebel, Regen und Gewitter mit Böen, Blitz und Donner.
- **Realismus:** Propwash, Propellerschäden nach harten Treffern (weniger Schub, Vibration), Failsafe bei LQ < 12, Turtle-Modus (Taste T) zum Umdrehen, Rates-Editor mit Kurve und Presets.
- **Strecken-Editor:** Auf jeder Karte Tore setzen (Taste E / „+ Gate“), testen, speichern und als Code `FPVT1.…` teilen; eigene Strecken auch online wählbar.
- **Tagesaufgabe:** Jeden Tag gleiche Karte, Drohne, Tageszeit und Wetter für alle, eine Runde, Serie und Verlauf.
- **Erfolge & Freischaltungen:** 33 Erfolge, Statistiken, Lackierungen und Teile (Antenne, Propeller, Akku).
- **Flugschule:** 8 Lektionen vom Schweben bis zum Power Loop.
- **Handy:** Neigungssteuerung (Gyro) mit Kalibrierung, Empfindlichkeit und Invertieren.

- **Zuschauermodus:** Menü → „Spectator mode“: Karte oder eigene Strecke, 2–5 Bots, Können und Runden wählen, dann zuschauen. Kameras Verfolger, Cockpit, TV (am Streckenrand), Orbit, Heli und frei fliegbar; der Auto-Regisseur schneidet auf Zweikämpfe und Crashes. Am Ende Ergebnis mit Zeiten, bester Runde und Crashes.
- **Bots crashen echt:** Bots prüfen Hindernisse, weichen aus (Anfänger reagieren öfter zu spät), prallen sonst ab, stürzen ab und starten am letzten Tor neu. Ihre Ideallinie geht durch die Tormitte und nie mehr durch Decken oder Wände.

Tasten: T Turtle, V Replay, E Tor setzen (Editor), Rücktaste Tor zurücknehmen.

## Neu: Meisterschaft, Training, Tuning, Online-Modi
- **Meisterschaft:** 6 Rennen gegen 5 Rivalen mit Charakter (Viper und Blitz aggressiv, Falke und Nova sauber, Echo beständig), Punkte 25-18-15-12-10-8, Anfänger/Profi. Der Saisonsieg schaltet den Apex 5″ und die Champion-Lackierung frei.
- **Bots mit Persönlichkeit und Kontakt:** Bots rempeln sich gegenseitig und dich an; bei hoher Relativgeschwindigkeit stürzen beide ab.
- **Bewegte Hindernisse & sichtbarer Wind:** Autoverkehr in der Stadt, Gabelstapler in der Halle, Güterzug auf dem Fabrik-Viadukt, Vogelschwärme. Fahnen und Windsack am Start sowie treibender Staub zeigen den Wind.
- **Tuning-Werkstatt & Blackbox:** Eigener Copter mit Motor-KV und Propellergröße (Schub, Strom und Rahmen-Check werden berechnet), PID-Regler (P, I, D) mit Presets. Pause → Blackbox zeigt Sollwert und Gyro für Rollen/Nicken/Gieren sowie Gas und Motoren der letzten 20 s mit Tuning-Tipp.
- **Trainingswerkzeuge (Pause → Training):** Ideallinie (Farbe = Tempo), Geister-Spur der besten Runde und Abschnittstraining von Tor A nach Tor B mit eigener Bestzeit.
- **Freundes-Geister:** Beste Runde als Code `FPVG1.…` teilen (bei eigenen Strecken samt Strecke); die pinke Drohne mit Namensschild fliegt die Runde deines Freundes.
- **Fotomodus & Videoexport:** Pause → Fotomodus oder in der Wiederholung „📷 Foto“: freie Kamera, Filter, Belichtung, Vignette, Speichern als PNG. „⏺ Video“ exportiert die Wiederholung als Videodatei.
- **Online-Modi:** Fangen (3 Min., wer am kürzesten „dran“ ist, gewinnt), Freestyle-Battle (90 s Trick-Punkte), Team-Staffel (Orange gegen Blau, Staffelübergabe nach jeder Runde) und Beitritt als Zuschauer.
- **Offline-App (PWA):** `manifest.webmanifest` + `sw.js`; „Als App installieren“ im Menü, danach auch offline spielbar (nur Web-Version, nicht im CrazyGames-Build).
- **Sprache:** Einstellungen → Aussehen → Sprache: English oder Deutsch. Das OSD im Flug bleibt englisch wie bei echten Brillen.

## Eigener Multiplayer-Server
`server/server.js` ist ein kleiner Node.js-Server ohne npm-Pakete (Node ≥ 18). Er liefert das Spiel aus und vermittelt die Online-Räume über WebSocket (`/ws`). Das funktioniert auch in Netzen, die Peer-to-Peer blockieren, und im Online-Menü erscheint eine Liste offener Räume.

```bash
node server/server.js          # Port 8080, dann http://localhost:8080 öffnen
PORT=3000 node server/server.js
```

- Wird das Spiel vom Server geladen, erkennt es ihn automatisch (`/healthz`). Sonst die Adresse im Online-Menü unter „Own multiplayer server“ eintragen (z. B. `wss://mein-server.onrender.com`) oder `?server=wss://…` an den Link hängen.
- Ohne Server bleiben PeerJS und der Codeaustausch wie bisher.
- Öffentlicher Server: **https://fpv-multiplayer.onrender.com** (Render, Free-Plan, deployt automatisch bei jedem Push aus dem GitHub-Repo). Dort läuft auch das Spiel; die GitHub-Pages-Version verbindet sich automatisch damit. Der Free-Plan schläft nach 15 Minuten ohne Besucher ein; der erste Aufruf danach dauert bis zu einer Minute.
- Hosting: `render.yaml` (Render Blueprint, Free-Plan), `Dockerfile` (jeder Docker-Host) oder `npm start` auf einem eigenen Rechner. Endpunkte: `/` Spiel, `/ws` WebSocket, `/healthz` Status, `/rooms` offene Räume.
- Grenzen (per Umgebungsvariable): `MAX_ROOMS` (500), `MAX_PER_IP` (24 Verbindungen), 8 Piloten pro Raum, 64 KB pro Nachricht, Flutschutz pro Verbindung.
- Der Host-Spieler bleibt der „Schiedsrichter“ (gleiches Protokoll wie Peer-to-Peer); der Server leitet nur weiter und kennt keine Spielinhalte.

## Language
The game is English by default; German can be switched on in the settings. The older German-only build is the git tag `german-version`.
