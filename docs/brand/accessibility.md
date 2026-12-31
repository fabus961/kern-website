[Markenhandbuch](README.md)

# Lesbarkeit und Bedienung

Kann jemand den Grenzfall bei 50 MB finden, den Wert auf 51 ändern und das Ergebnis nachvollziehen, wenn die Maus ausfällt oder die Seite stark vergrößert ist? An diesem Ablauf prüfen wir die Gestaltung. Die [Oberflächenbeschreibung](interface.md) dokumentiert die Komponenten und ihre Größen.

## Farbkontraste

Die Werte beruhen auf den sRGB-Farben im [Stylesheet](../../dist/site.css). Für die Gestaltung dienen 4,5 zu 1 für normalen Text und 3 zu 1 für wesentliche grafische Grenzen als Orientierungswerte. Entscheidend ist immer die Kombination, die an der jeweiligen Stelle tatsächlich sichtbar ist.

| Anwendung | Vordergrund | Hintergrund | Verhältnis |
| --- | --- | --- | ---: |
| Helle Überschrift auf Grundfläche | `#F6FAF9` | `#060909` | 19,00 ∶ 1 |
| Fließtext auf Grundfläche | `#A9B3B4` | `#060909` | 9,32 ∶ 1 |
| Hinweis unter dem Playground | `#8D999A` | `#090D0E` | 6,65 ∶ 1 |
| Primäraktion | `#08241B` | `#86F5C5` | 12,42 ∶ 1 |
| Primäraktion bei Hover | `#08241B` | `#ACFBD7` | 13,71 ∶ 1 |
| Zweitaktion | `#F6FAF9` | `#101414` | 17,63 ∶ 1 |
| Aktives Beispiel | `#86F5C5` | `#19322A` | 10,37 ∶ 1 |
| Zahlenfeld | `#86F5C5` | `#070A0C` | 15,01 ∶ 1 |
| Feldkontur zur umgebenden Fläche | `#647777` | `#0E1314` | 3,96 ∶ 1 |
| Feldkontur zur Eingabefläche | `#647777` | `#070A0C` | 4,20 ∶ 1 |
| Quelltext | `#E1E6E8` | `#090D0F` | 15,51 ∶ 1 |
| Zeilennummern | `#728182` | `#090D0F` | 4,81 ∶ 1 |
| Ergebnis und Fokus auf der Bedienfläche | `#86F5C5` | `#0E1314` | 14,16 ∶ 1 |
| Eingabefehler oder abgelehnter Patch | `#FFAF98` | `#0E1314` | 10,55 ∶ 1 |
| Pine auf hellem Material | `#0A674E` | `#F6FAF9` | 6,52 ∶ 1 |

**Berechnung.** Teile jeden RGB-Kanal durch 255. Linearisierte Kanäle ergeben sich bis einschließlich 0,04045 durch Division durch 12,92, darüber durch `((c + 0.055) / 1.055) ** 2.4`. Bilde für beide Farben die relative Leuchtdichte `L = 0.2126 R + 0.7152 G + 0.0722 B` aus den linearen Werten. Teile den helleren Wert plus 0,05 durch den dunkleren Wert plus 0,05. Erst das Ergebnis wird gerundet.

**Grenzen der Berechnung.** Die Tabelle vergleicht deckende Farbflächen. Kontrolliere den Textverlauf im Titel, den transparenten Kopfbereich, das Motiv und native Regler an der gerenderten Stelle. Die aktive Hintergrundfläche der Beispielwahl hebt sich mit nur 1,36 ∶ 1 von der Grundfläche der Gruppe ab. Die durchgehende 2-px-Linie unter der aktiven Option markiert die Wahl auch in Graustufen. Behalte das deutliche Textsignal und `aria-pressed` bei. Die kleinen Zeilennummern haben wenig Reserve für weitere Abdunklung.

## Mit der Tastatur prüfen

Starte mit der [deutschen Startseite](../../dist/index.html) über einen lokalen Webserver. Wiederhole die Schritte auf der [englischen Seite](../../dist/en/index.html). Die folgende Tabelle beschreibt die erwartete Bedienung und dient als Prüfplan.

| Schritt | Erwartung |
| --- | --- |
| Neu laden, Tab und dann Eingabe drücken | **Zum Inhalt** wird sichtbar und führt am Kopfbereich vorbei zum Hauptinhalt. |
| Bei 390 px Breite das Menü mit der Tastatur öffnen | Der Schalter meldet den aufgeklappten Zustand. Der Fokus springt auf den ersten Navigationslink. Tab führt zu den nächsten Einträgen. Escape schließt das Menü und setzt den Fokus zurück auf den Schalter. |
| Mit Tab und Umschalt+Tab durch den Playground gehen | Der Fokus bleibt sichtbar. Die Wahl des Beispiels und der Ansicht funktioniert mit Leertaste oder Eingabe. Die gedrückte Schaltfläche ist erkennbar. |
| **Trace** wählen, anschließend in den Quellbereich wechseln | Pfeil- oder Bildtasten bewegen den Inhalt im fokussierten Bereich. Tab führt wieder heraus. Der Fokusrahmen bleibt auch an den Rändern sichtbar. |
| 50 MB einstellen, am Regler Pfeil rechts drücken | Feld und Regler zeigen 51. Das Ergebnis nennt sechs Teile. Der Fokus bleibt am Regler. |
| In **Dateistapel** erst `9,,11`, dann `9,10,11` eingeben | Zuerst erscheinen ein Korrekturhinweis und `aria-invalid="true"`. Danach wechselt der Zustand zurück und die Summe beträgt vier. |
| Die beiden Patch-Varianten aktivieren | „Abgelehnt“ und „Angenommen“ erklären die Wirkung in Worten. Plus und Minus unterscheiden die beiden Codezeilen. |
| Eine Frage unter FAQ aufklappen und wieder schließen | Überschrift und Öffnungszustand sind zugänglich. Der Fokus bleibt bei der Frage. |
| **Operationen** öffnen, nach `gt` suchen und Eingabe drücken | Der Fokus erreicht die Überschrift `gt`. Bei 390 px lässt sich die Suche über **Operation wählen** öffnen. Ein Sprachwechsel behält `gt` bei. |
| In `div` den Divisor auf 0 und danach auf 2 setzen | Das Feld meldet den Fehler. Nach der Korrektur erscheint für 51 das Ergebnis `25.5`. **Zurücksetzen** stellt den ersten Testfall wieder her. |
| In `fold` den Testfall mit `[]` auswählen und **Programm** öffnen | Das Ergebnis beträgt 50. Der Quellbereich lässt sich per Tastatur lesen. Die Schaltfläche zum Kopieren benennt das Programm auch bei schmaler Ansicht. |

Der sichtbare Tastaturfokus erhält eine 2 px starke Mintkontur mit 4 px Abstand. Im Quellbereich und in den Codeblöcken der Leseseiten liegt die Kontur mit `outline-offset: -3px` innen. Prüfe an den Übergängen zwischen 840 und 841 px Breite auch, ob ein geöffnetes Menü beim Wechsel des Layouts schließt.

Prüfe ergänzend mit einem Screenreader. Das Zahlenfeld braucht den sichtbaren Namen und den Hinweis aus `aria-describedby`. Die Live-Bereiche für Ergebnis und Patch-Bewertung verwenden `aria-live="polite"`. Achte bei schnellem Tippen auf überholte Ansagen. Die Kopierbestätigung erscheint über `role="status"`. Bei verweigertem Zwischenablagezugriff soll die Auswahl nach der Meldung mit Strg+C oder ⌘C kopierbar bleiben.

Bei 51 MB **Im Editor weiterarbeiten** wählen. Prüfe, dass sechs Blöcke erscheinen. Ändere die Eingaben, drücke Escape und kontrolliere den Fokus auf dem auslösenden Link. Beim erneuten Öffnen muss die Änderung erhalten sein. In einer offenen Patchvorschau schließt das erste Escape nur die Vorschau. Die englische Bedienung beginnt mit **Continue in editor**.

Öffne den Editor und ersetze das Programm durch eine einzelne öffnende geschweifte Klammer. Nach **Ausführen** soll die Sprachausgabe die Fehlerposition einmal nennen. Die Statuszeile behält den Text sichtbar. Mit Tab und Enter gelangst du an die Fehlerstelle. Stelle danach das gültige Programm wieder her und prüfe, ob die Statuszeile erfolgreiche Läufe ankündigt.

## Vergrößerung und Bewegung

1. Starte bei 1280 px Fensterbreite und 100 % Browserzoom. Wiederhole den Ablauf mit 200 % und 400 %. Prüfe zusätzlich eine Ansichtsbreite von 320 CSS-Pixeln. Kontrolliere den tatsächlich verfügbaren Platz im Browser.
2. Prüfe lange Begriffe, das Menü, Fehlermeldungen, die npm-Befehle und die Schaltflächen bei schmaler Breite. Die Seite soll ohne seitliches Verschieben bedienbar bleiben. Lange Codezeilen dürfen im eigenen Bereich scrollen. Kontrolliere, dass die haftende Kopfzeile das angesprungene Ziel und den Tastaturfokus freilässt.
3. Aktiviere im System oder in der Browseremulation reduzierte Bewegung. Bei `prefers-reduced-motion: reduce` erfolgt das Scrollen direkt, Übergänge sind ausgeschaltet. Die pulsierenden Lichter des Motivs starten nur bei `no-preference`. Dort dauern die Durchläufe 5 Sekunden für das Motiv und 3,2 Sekunden für die Markierungen.
4. Kontrolliere beide Sprachfassungen auch ohne JavaScript. Anleitung und FAQ bleiben lesbar. Ein Hinweis erklärt, warum der interaktive Playground fehlt.

Halte bei Abweichungen Browser, Betriebssystem, Sprache, Zoom, Fensterbreite, verwendete Hilfstechnik und den ersten fehlerhaften Schritt fest. Die berechneten Farbwerte und dieser Prüfplan ersetzen weder eine vollständige Prüfung mit Hilfstechniken noch eine Konformitätsbewertung.
