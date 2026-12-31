[Markenhandbuch](README.md)

# Pflege und Freigabe

## Quellen und Zuständigkeit

Die Markenunterlagen werden hier im Website-Repository gepflegt. Wer einen Beitrag erstellt, ändert die Quellen und legt die erzeugten Dateien mit vor. Bei einer Änderung an Positionierung, Claim oder Zeichen sollten Gestaltung und technische Redaktion gemeinsam den neuen Einsatz prüfen. Das ist eine Rollenverteilung für die Arbeit im Projekt. Sie setzt keine bestimmte Teamgröße voraus.

| Änderung | Quelle | Nachgelagerte Prüfung |
| --- | --- | --- |
| Logo | [K-Zeichen der Website](../../src/home.html), [Buchstaben als Pfad](../../src/wordmark-path.txt), [SVG-Generator](../../tools/identity.mjs) | Helle und dunkle Variante, Favicon und Avatar ansehen. Raster, Vorschau, Banner, Buch und ZIP erneuern. |
| Palette | [Website-CSS](../../dist/site.css) mit der [Zuordnung der Namen](../../tools/identity.mjs) | Kontraste, Token-Dateien, Illustrationen, Wortmarke, Handbuch und PDF abgleichen. |
| Typografie | [Lokale Schriften](../../dist/assets/fonts/), [Website-CSS](../../dist/site.css) und [Markenseiten-CSS](../../dist/brand.css) | Beispiele in beiden Sprachen und die OFL-Hinweise prüfen. |
| Markenprofil oder Text | [Strategie](strategy.md), [Sprachregeln](voice.md), [Webtexte](../../tools/brand.mjs) | Aussage am aktuellen Kern-Programm nachstellen und die deutsche und englische Fassung vergleichen. |
| Neue Vorlagen | [Share-Bild](../../tools/share.cjs), [Banner](../../tools/repository.cjs), [PDF](../../tools/brandbook.py) | In Originalgröße und als kleine Vorschau prüfen. Neue Dateinamen gezielt in die [Packliste](../../tools/kit.py) aufnehmen. |

Die Buchstaben in `wordmark-path.txt` bilden den festgelegten Schriftzug „Kern“ als Kurven ab. Grundlage ist die lokale Manrope in Gewicht 800 mit 2000 Einheiten pro em. Die Laufweite ist um 94 Einheiten pro Zeichenabstand verringert. Der Generator setzt das Zeichen links daneben. Bei einer anderen Schrift erhält der neue Schriftzug eine eigene gestalterische Prüfung.

## HTML, Vektoren und Tokens

Ein normaler Build benötigt Node.js ab Version 20 und npm. Das Website-Repository enthält bereits die freigegebenen Binärdateien. Arbeite im Stammverzeichnis von `kern-website`.

```sh
npm run build
npm run verify
```

Der Build erzeugt die deutsche und englische Markenseite, alle Logo-SVGs, das Favicon und die beiden Token-Dateien. Die Prüfung vergleicht die erzeugten Ausgaben mit dem eingecheckten Stand. Bei einer neuen Domain auch die [Sitemap beider Hosts](../../README.md#website-und-auffindbarkeit) prüfen und die PDF-Links erneuern. Änderungen der eingebetteten Kern-Version erfordern zusätzlich [die Synchronisierung des Editors](../../README.md).

Bei Änderungen am Editor beide CI-Läufe prüfen. Kern testet die Offline-Datei, die Website prüft den eingebetteten Editor mit demselben Commit. Kontrolliere nach dem Hochladen die [veröffentlichte Seite](https://kern-artificial.dev/) in beiden Sprachen. Im Lernbeispiel müssen vier Tests bestehen. Die vorgeschlagene Änderung an der 50-MB-Grenze muss bei der Vorschau scheitern.

## Bild-, PDF- und ZIP-Exporte

Für neue Grafiken verwenden die optionalen Werkzeuge `sharp` und `@napi-rs/canvas`. Das PDF entsteht mit Python, ReportLab, FontTools und Brotli. Nutze eine lokale Umgebung außerhalb der öffentlichen Dateien. Die normalen Website-Besucher laden keine dieser Bibliotheken.

```sh
npm install --no-save --package-lock=false sharp@0.35.6 @napi-rs/canvas@0.1.100
python3 -m venv .venv
.venv/bin/python -m pip install reportlab fonttools brotli
npm run build
node tools/raster.cjs
node tools/repository.cjs
node tools/share.cjs
.venv/bin/python tools/brandbook.py
python3 tools/kit.py
python3 tools/kit.py --check
npm run verify
```

Unter Windows liegt der Python-Interpreter der Umgebung in `.venv/Scripts/python.exe`. Das Packskript nutzt nur die Python-Standardbibliothek und nimmt ausschließlich die festgelegten Dateien ins Archiv auf. Die Prüfung vergleicht jeden Eintrag mit seiner Quelle. Das PDF wird separat veröffentlicht. Öffne es nach dem Export, prüfe alle acht Seiten sowie Umlaute und Links. Kontrolliere die Bildausschnitte auf der Markenseite.

## Vor dem Push

- Prüfe das Logo auf Ink und Chalk sowie den Avatar im Kreis. Sind Zeichen und Punkt auch klein getrennt sichtbar?
- Prüfe Navigationslinks, Farbtasten und Downloads bei schmaler und breiter Ansicht mit Tastatur und Maus. Vergleiche die Begriffe mit dem [Wörterbuch](voice.md).
- Prüfe das öffentlich vorgesehene ZIP und das PDF. Nimm keine Betreiberdatei, internen Kontaktdaten oder lokalen Konfigurationsdateien auf.
- Hat sich der Banner geändert, übernimm `dist/assets/brand/repository.jpg` unverändert in das Sprach-Repository unter `docs/assets/kern-banner.jpg`. Prüfe dort `npm run docs:sync` und `npm run verify`. Gleiche die eingebettete Wortmarke im Datenflussdiagramm ab.
- Prüfe nach Veröffentlichung [die deutsche Seite](https://kern-artificial.dev/marke/) und [die englische Seite](https://kern-artificial.dev/en/brand/) ohne Anmeldung. Lade PDF und ZIP zum Vergleich mit den freigegebenen Dateien herunter.

## Ausgaben

**1.0 · 30. Dezember 2026.** Erste gemeinsame Fassung für Website und Sprach-Repository. Sie enthält die Zeichenfamilie, Druck- und Bildschirmvarianten, Farben, Typografie, Anwendungsbeispiele, Pressevorlagen, ein PDF und das Brand Kit. Dokumentiere künftige Änderungen mit dem geänderten Einsatz, den betroffenen Dateien und einem Hinweis, ob bereits veröffentlichtes Material ersetzt werden sollte.
