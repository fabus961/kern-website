[Markenhandbuch](README.md)

# Oberfläche und Interaktion

Die Startseite führt von der Frage zur überprüfbaren Regel. **Jetzt ausprobieren** springt direkt zum Upload-Planer. Dort reichen zwei Eingaben, um den Unterschied zwischen 50 und 51 MB zu sehen. Für eine neue Ansicht ist diese Abfolge das Vorbild. Benenne die Aufgabe, zeige die veränderbare Eingabe und platziere das Ergebnis in ihrer Nähe.

Maßgeblich sind [Seitenvorlage](../../src/home.html), [Stylesheet](../../dist/site.css), [Interaktion](../../dist/app.js) und [Beispiellogik](../../dist/playground.js). Die folgenden Maße beziehen sich auf die Website. Der [Editor](../../dist/editor.html) nutzt den Arbeitsbereich von Kern mit der Typografie und Navigation der Website. Das Zeichen führt zur Startseite. Die Fußzeile verlinkt Anleitung und Operationen in der aktiven Sprache. EN und DE wechseln die Sprache im laufenden Editor. Die Offline-Datei enthält dieselbe Bedienlogik und nutzt lokal verfügbare Schriften.

## Aufbau und Größen

Auf großen Bildschirmen hält `.wrap` den Inhalt zentriert auf `min(85%, 1192px)`. Bei 1440 CSS-Pixeln Breite bleiben links und rechts je 124 px. Die 80 px hohe Kopfzeile bleibt per `position: sticky` am oberen Rand. Für `scroll-padding-top` gilt derselbe Wert. Dadurch bleibt beim Anspringen einer Sektion Platz für die Navigation.

| Bereich | Aufbau auf großen Bildschirmen | Wofür der Platz dient |
| --- | --- | --- |
| Einstieg | Mindesthöhe `clamp(602px, 48.5vw, 712px)`, Textspalte 53 %, Bild ab 44 % mit 68 % Breite | Versionslink, Claim, kurze Einordnung, zwei Aktionen und kopierbarer npm-Befehl |
| Abschnitt | Oben und unten `clamp(68px, 7vw, 116px)`, Trennlinie 1 px | Eine Aufgabe pro Abschnitt. Der Playground beginnt mit etwas weniger Abstand. |
| Playground | 56 % Quellansicht, Rest Bedienelemente, gemeinsame Fußzeile | Programm, Eingabe und Ergebnis lassen sich gleichzeitig vergleichen. |
| Patch, Dokumentation und FAQ | 44 % Text, 48 % Demonstration oder Verweise | Die Frage steht neben dem Beispiel oder der Antwort. |
| Leseseiten | `min(88%, 780px)` für den Hauptinhalt | Längere Anleitungen erhalten eine durchgehende Lesespalte. |

Auf der Startseite hat die Hauptüberschrift Manrope 700 in `clamp(66px, 7vw, 98px)` mit 1,015-facher Zeilenhöhe. Das letzte Wort steht in einem Mintverlauf auf der zweiten Zeile. Abschnittsüberschriften nutzen `clamp(38px, 3.8vw, 57px)`, Ressourcentitel 21 px, Fließtext 18 px. Die kleine Abschnittsbezeichnung in JetBrains Mono 500 mit 14 px hilft bei der Orientierung. Ein einzelnes `h1`, die `h2` der Abschnitte und die `h3` der Ressourcen bilden die Dokumentstruktur.

Die Navigation zeigt **Editor** zwischen Playground und Operationen. Von 841 bis 925 px bleibt der GitHub-Link als beschriftetes Symbol sichtbar. Auf der Lernseite führen Programm und Patch in denselben Editor-Dialog. Für die Beispiele gelten dieselben vier Tests wie im angezeigten Quelltext. Beim ersten Aufruf ist die Dateigröße 51 MB.

## Prüfübung

Die Roadmap führt zur [Prüfübung](../../dist/review.html) und zum Download derselben Datei. Die eigenständige Ansicht nutzt Systemschriften, lokale Beispieldaten und eine feste Tab-Reihenfolge. Prüfe vor dem Start den Wechsel der Sprache. Nach dem Start muss jeder Auftrag den Fokus erhalten. Vergleiche bei 375 und 1240 Pixeln die Bedienelemente für Gleichstand, Rücksetzen, Folgezustand, Testergebnis und Begründung. Nach **Wert zurücksetzen** muss die Tabulatortaste zur gemeinsamen Ansage von Ausgabe, Folgezustand und Testergebnis führen. Der nächste Fokus gilt der Begründung. Achte beim Tabben auf wiederholte Ansagen. Der Sprachwechsel vor dem Start behält den Übungsplatz bei. Es gibt keine Übertragung der Entscheidungen. Änderungen am Ablauf erfolgen [in Kern](https://github.com/fabus961/kern/tree/main/tools/study).

## Aktionen und Zustände

| Element | Maße im Standardlayout | Verhalten |
| --- | --- | --- |
| Primäraktion `.btn.primary` | Mindestens 54 px hoch, Radius 10 px, 12 × 23 px Innenabstand, 16 px Manrope 700 | Mintfläche mit dunkler Schrift. Beim Überfahren wird sie heller. |
| Zweitaktion `.btn` | Gleiche Grundmaße, 11 px zwischen Symbol und Text | Dunkle Fläche mit Kontur. Hover und gedrückter Zustand verwenden einen grünen Hintergrund und Minttext. |
| Kompakte Aktion `.btn.small` | Mindestens 42 px hoch, 10 × 16 px Innenabstand, Radius 9 px, 15 px Schrift | GitHub-Link und Varianten der Patch-Demo. |
| Beispielwahl `.segments` | 4 px Innenabstand, 3 px zwischen Optionen, 12 px Außenradius | Eine aktive Option mit `aria-pressed="true"`, heller Beschriftung, unterer Markierung und eigener Fläche. |
| Zahlenfeld `#field` | Mindestens 46 px hoch, Radius 8 px, 17 px JetBrains Mono 500 | Das Label benennt die Größe. Die Einheit steht am rechten Rand. |
| Kopiermeldung `#toast` | 15 px Schrift, 12 × 18 px Innenabstand, unten mittig | „Kopiert“ oder ein Hinweis zur manuellen Kopie der markierten Auswahl. Die Meldung verschwindet nach 2,6 Sekunden. |

**Einstieg in Kern** zeigt die npm-Version und zwei Befehle. Mit der ersten Zeile installierst du `kern-graph` im Projekt. Die zweite prüft drei Rundungsfälle. Jede Kopieraktion übernimmt die eigene Zeile ohne das Dollarzeichen. Prüfe bei verweigertem Zwischenablagezugriff die Textauswahl. Der Changelog-Link in diesem Abschnitt verweist auf den Paketstand. Die Version oberhalb der Hauptüberschrift gehört zur eingebetteten Laufzeit.

Verwende einen Link zum Wechsel des Ortes und einen Button für eine Zustandsänderung am selben Ort. Der direkte Link zum Editor öffnet die vollständige Umgebung. **Offline-Editor herunterladen** speichert die eigenständige HTML-Datei ohne Website-Navigation. Die Beschriftung macht die Absicht deutlich.

Die Auswahl **Speichern → Arbeitsbereich · JSON** im Editor exportiert alle offenen Programme. Die Datei enthält private Eingaben und auch unfertige Texte. Beim Öffnen bestätigt der Benutzer das Ersetzen des bisherigen Arbeitsbereichs. Teste den Abbruch mit einem offenen Entwurf.

## So reagiert der Playground

Die Quellansicht ist ein fokussierbarer, scrollbarer Lesebereich. Der Dateiname zeigt JSON, **Trace** die tatsächlich berechneten Knoten und **Bytecode** jeweils bis zu zwölf Bytes pro Zeile. Die gewählte Ansicht bleibt beim Wechsel des Beispiels aktiv. Die Kopieraktion übernimmt die gerade angezeigte Fassung. **Im Editor weiterarbeiten** öffnet den vollständigen Editor im Dialog. Die [Übergabe](../../dist/editor-bridge.js) lädt ihn beim ersten Öffnen und hält ihn bis zum Seitenwechsel bereit. Beide Seiten prüfen die Herkunft und das sendende Fenster. Nur mitgelieferte Beispiele lassen sich auswählen. Die Eingaben gehen direkt an den Editor, ohne im Link zu erscheinen. Wer den Link in einem neuen Tab öffnet, erhält die Ausgangswerte des Beispiels.

| Beispiel | Eingabe | Prüfergebnis |
| --- | --- | --- |
| Upload-Planer | 50 und 51 MB | Bei 50 gilt `direct` mit einem Teil. Bei 51 gilt `chunked` mit sechs Teilen. |
| Dateistapel | `9,10,11` oder `[]` | Vier Teile insgesamt oder eine leere Liste mit Summe 0. Der Schieberegler entfällt. |
| API-Monitor | 239 und 240 ms | Der feste Mittelwert beträgt 240 ms. Bei 239 erscheint ein Alarm, bei Gleichstand entfällt er. |

Bei einer Änderung rechnet die lokale VM sofort neu. Das Zahlenfeld verarbeitet auch Dezimalzahlen. Der Schieberegler bildet die ganzzahligen Werte von 0 bis 500 ab. Eine Liste umfasst höchstens 32 Zahlen, Kommas trennen Einträge und der Punkt markiert Dezimalstellen. **Zurücksetzen** lädt für das aktuelle Beispiel die Ausgangseingabe.

Bei ungültiger Eingabe markiert `aria-invalid` das Feld. Ein konkreter Korrekturhinweis ersetzt das Ergebnis und die Schrittzahl verschwindet. Die Testzahl in der Fußzeile beschreibt die eingebetteten Fälle des Beispielprogramms. Eine eigene Eingabe fügt keinen Test hinzu.

Die separate Patch-Demo zeigt eine alte und eine vorgeschlagene Anweisung mit Minus und Plus. **Ab 50 MB** scheitert am Grenzfall. **Über 50 MB** besteht alle fünf Tests. Beide Varianten verwenden das ursprüngliche Programm als Ausgangspunkt.

## Operationen im Graphen ausprobieren

Die [Sprachreferenz](../../dist/operationen/index.html) verbindet den Operationsnamen mit der Signatur und einem ausführbaren Beispiel. Auf breiten Bildschirmen steht links das Suchfeld mit den nach Themen geordneten Operationen. Bis 840 px Breite öffnet **Operation wählen** diese Liste. Ein exakter Name wie `gt` hat Vorrang vor Treffern im Text. Eingabe öffnet den ersten Treffer. Der Link zur anderen Sprache behält die gewählte Operation im URL-Fragment.

Der Graph führt von den Eingabefeldern über die Operation zum Ergebnis. Bis 600 px läuft der Datenfluss von oben nach unten. Zahlen erlauben ein Dezimalkomma oder einen Punkt. Listen verwenden die JSON-Schreibweise mit Dezimalpunkt. Textfelder übernehmen auch Leerzeichen und führende Dollarzeichen. Bei einer ungültigen Eingabe verschwindet das vorige Ergebnis und ein Hinweis erklärt die Korrektur.

Unter **Testfälle** lädt jede Schaltfläche die angezeigten Eingaben. **Zurücksetzen** lädt den ersten Fall. **Programm** öffnet den gesamten Quelltext. **Programm kopieren** übernimmt das ursprüngliche Beispiel mit allen Testfällen. Die aktuellen Eingaben verändern diese Vorlage nicht. Ohne JavaScript sind die Signaturen, Erklärungen und Programme für alle Operationen untereinander lesbar.

## Responsive Verhalten

Alle Werte beziehen sich auf die Breite des Browserfensters in CSS-Pixeln. Bei mehreren passenden Regeln gilt die Kaskade des Stylesheets.

| Breite | Wesentliche Anpassung |
| --- | --- |
| Ab 1650 px | Der Einstiegsbereich erhält 750 px Mindesthöhe. |
| Bis 1160 px | Inhaltsbreite 90 %, geringere Innenabstände, 24 px in der Bedienfläche. |
| Bis 990 px | Inhaltsbreite 92 %, Kopfzeile 70 px, Quellspalte 53 %, Hauptüberschrift 6,95 vw. |
| Bis 840 px | Inhaltsbreite 89 %, Menüschalter, zentrierter Einstieg mit Motiv darunter. Playground und zweispaltige Abschnitte stehen untereinander. Quellansicht 312 px hoch. |
| Bis 560 px | Kopfzeile 64 px, Hauptüberschrift `clamp(42px, 13.2vw, 72px)`, Fließtext 16 px, Abschnittstitel 36 px. Quellansicht 270 px, Bedienfläche mit 18 px Innenabstand. |
| Bis 540 px | Auf Leseseiten werden die Kopfzeilenaktionen kompakter. |
| Bis 489 px | Bildbeschriftungen entfallen. |
| Bis 415 px | Neben dem Installationsbefehl steht der kurze npm-Link. Die Paketversion bleibt im Dokumentationsabschnitt sichtbar. |
| Bis 380 px | Aktionen im Einstieg und Abschluss stehen einzeln über die volle Breite. Die drei Quellansichten verwenden 10 px Schrift. |

Wechsle für die Abnahme zwischen beiden Sprachfassungen. Prüfe besonders die längsten Buttontexte, die Ansicht `monitor.kern.json` und die Meldung zu ungültigen Listen. Die [Bedienprüfung](accessibility.md) beschreibt die Schritte mit Tastatur, Vergrößerung und reduzierter Bewegung.
