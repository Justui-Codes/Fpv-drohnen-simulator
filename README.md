# FPV Drohnen-Simulator

Web-App (reines HTML/JS + three.js r128), gemacht für iPad mit Touch-Steuerung.

- `index.html` – fertige Einzeldatei (three.js von cdnjs). Auf jeden statischen Webspace legen, in Safari öffnen,
  „Zum Home-Bildschirm" für Vollbild.
- `src/` – Quellcode (Physik, Karten, Eingabe, UI). `python3 build.py` baut `index.html` neu.
- `vendor/three.min.js` – nur für lokale Tests (`index.local.html`).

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


## Language
The game is English. The earlier German version is the git tag `german-version`.
