# Türchen 19: Blumen für dich

Eigenständige statische Seite. Keine Installation, kein Framework und kein Build-Schritt.

| Ändern | Datei |
|---|---|
| Texte, Erklärungen, Schritte und Karte | `index.html` |
| Farben, Größen und Handy-Layout | `styles.css` |
| Blumennamen, Klickflächen, Plattenspieler, Strauß und PNG-Export | `app.js` |
| Fassade und die aktuelle Theke mit einer Reihe aus zehn Eimern | `assets/fassade.webp`, `assets/theke.webp` |
| Blumengrafiken, Rosenfarben, Schleifen und Musik | `assets/` |

## Lokal testen

Im entpackten Ordner `blumenladen` einen lokalen Webserver starten, z. B. `python -m http.server 8000`, und die Seite über `http://localhost:8000/` öffnen. Über HTTP bleiben die Bilddateien beim PNG-Export im selben Ursprung. Nicht direkt per Doppelklick auf die HTML testen.

## In den Adventskalender einbauen

Den gesamten Inhalt des Ordners `blumenladen` in den zum Repository passenden statischen Ordner für Türchen 19 kopieren, etwa `tuerchen/19/`. Türchen 19 relativ auf dessen `index.html` verlinken; keine anderen Türchen verändern. Alle Dateien zusammen und die Asset-Pfade relativ lassen. Bei einer Version für ein öffentliches Repository die Musik und die vorgesehene Sichtbarkeit zuerst mit Max klären.

Wenn die Theke erneut ausgetauscht wird, die zehn Trefferflächen in `app.js` unter `locations` auf die neue Bildanordnung setzen. Jeder Eintrag ist `[x, y, Breite, Höhe]` in Prozent des Thekenbilds. Eine andere MP3 in `assets/` ablegen, im Mapping `song` den Pfad und in `index.html` den angezeigten Titel ändern. Musik startet ausdrücklich erst nach Antippen.

## Kurztest nach Änderungen

Handybreite prüfen. Tür öffnen, Klingel, Platte starten und stoppen, Rosenfarbe und zwei andere Blumen wählen, einen Stiel entfernen, Papier und Schleife wählen, Strauß binden und PNG öffnen.

## Aufbau (clean weiß, Schritt für Schritt)

Start → Schritt 1 Blumen (Theke oder Kacheln, Rosenfarbe als Sheet) → Schritt 2 Papier & Schleife → Schritt 3 Karte + Bild speichern. Musik startet beim Betreten und lässt sich oben aus- und anschalten.
