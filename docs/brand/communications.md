[Markenhandbuch](README.md)

# Kern öffentlich erklären

Wähle die Vorlage nach dem nächsten Schritt der Leserin oder des Lesers. Wer Kern zum ersten Mal sieht, soll eine Regel ausprobieren können. Wer eine technische Entscheidung vorbereitet, braucht das Programm, die Prüfschritte und die Grenzen der Aussage.

## Kurzbeschreibungen für Projektseiten und Profile

**Deutsch**

> Kern ist eine quelloffene Programmiersprache für KI-Agenten. Programme bestehen aus benannten Berechnungen in JSON. Eingebettete Tests zeigen, ob eine Änderung die erwarteten Ergebnisse liefert.

**English**

> Kern is an open-source programming language for AI agents. Programs describe named calculations in JSON. Built-in tests let you check whether a change produces the expected results.

Für eine kompakte Profilzeile eignen sich „Ausführbare JSON-Graphen für KI-Agenten“ und „Executable JSON graphs for AI agents“. Verwende als Link die [deutsche](https://kern-graph.fabus961.chatgpt.site/) oder [englische](https://kern-graph.fabus961.chatgpt.site/en/) Startseite. Wenn das Profil bereits den Claim „Code, den KI versteht.“ oder „Code that AI understands.“ zeigt, ergänze im Text die technische Einordnung.

## Presse und Projektvorstellung

### Überschrift

> Kern macht Änderungen an Programmregeln im Browser nachvollziehbar

### Hintergrundtext

> Mit der quelloffenen Programmiersprache Kern lassen sich Berechnungen in JSON beschreiben und mit Beispielen testen. Jede Berechnung erhält eine eigene Kennung. Ein KI-Agent kann so eine Änderung an einer bestimmten Berechnung vorschlagen. Kern prüft die Anweisung und führt die im Programm hinterlegten Tests aus.
>
> Die Website zeigt das Prinzip an einem Upload-Planer. Die Formulierungen „über 50 MB“ und „ab 50 MB“ ergeben bei einer Dateigröße von 51 MB dieselbe Entscheidung. Bei genau 50 MB weichen die Ergebnisse voneinander ab. Der Test für diesen Grenzwert zeigt, warum Kern einen der beiden Vorschläge zurückweist.
>
> Der Playground läuft im Browser und benötigt kein KI-Konto. Das Projekt stellt außerdem einen Offline-Editor, eine Kommandozeile und den Quelltext unter der MIT-Lizenz bereit.

Verlinke die [Demo](https://kern-graph.fabus961.chatgpt.site/#patch) und den [Quelltext](https://github.com/fabus961/kern). Wer den technischen Stand zitiert, sollte die verwendete Fassung angeben. Die Versionsnummer auf der Website bezeichnet den eingebundenen Softwarestand. Prüfe für Nachrichten über ein Release zusätzlich das tatsächliche Veröffentlichungsdatum und den dazugehörigen Eintrag im Projekt.

### Antwort auf eine typische Pressefrage

**„Schreibt eine KI mit Kern zuverlässigeren Code?“**

> Wir können zeigen, welche Änderung ein konkreter Test erkennt. Ob ein Modell mit Kern häufiger die richtige Lösung findet, untersuchen wir als eigene Frage. Dafür müssen dieselben Aufgaben unter vergleichbaren Bedingungen gelöst und unabhängig bewertet werden.

Der [Versuchsplan](https://github.com/fabus961/kern/blob/main/docs/decisions/ADR-004-evaluation.md) erläutert, wie sich diese Frage prüfen lässt. Nutze direkte Zitate von Personen nur mit bestätigtem Wortlaut und klarer Zuordnung.

## Beiträge für soziale Netzwerke

### Kurzer Beitrag auf Deutsch

> Über 50 MB oder ab 50 MB? Bei 51 MB liefern beide Regeln sechs Teile. Erst bei 50 MB zeigt sich der Unterschied. Probiere beide Änderungen mit den Tests von Kern aus.
>
> https://kern-graph.fabus961.chatgpt.site/#patch

### Short post in English

> Over 50 MB or 50 MB and up? Both rules give you six parts at 51 MB. At exactly 50 MB, one rule gives you one part and the other gives you five. See which patch passes the tests in Kern.
>
> https://kern-graph.fabus961.chatgpt.site/en/#patch

### Fachbeitrag mit Einladung zum Mitmachen

> Ein KI-Agent soll eine Warnregel ändern. Drei Messwerte ergeben im Mittel 240 ms. Bei einer Warnschwelle von 239 ms löst der Monitor aus. Was soll bei genau 240 ms passieren?
>
> Im API-Monitor von Kern gilt „größer als“. Bei Gleichstand bleibt die Warnung aus. Stell im Playground beide Schwellen ein und vergleiche die Ergebnisse im Trace. Der Browser verwendet Beispieldaten.
>
> Wir suchen weitere Regeln, bei denen ein einzelner Testfall eine leicht zu übersehende Änderung sichtbar macht. Welchen Grenzfall würdest du ergänzen?
>
> https://kern-graph.fabus961.chatgpt.site/#playground

Bei einer Bildschirmaufnahme sollten Eingabe, Name des Beispiels und Ergebnis lesbar sein. Ein passender Alternativtext für einen Vergleich der beiden Schwellen lautet „Der Mittelwert bleibt bei 240 ms. Bei 239 ms Warnschwelle ist die Warnung aktiv, bei 240 ms bleibt sie aus.“ Verwende diesen Text nur, wenn beide Zustände abgebildet sind.

## Eine Änderung ankündigen

Beschreibe zuerst, welche Erwartung gilt. Zeige dann den geänderten Knoten, eine konkrete Eingabe und das geprüfte Ergebnis. Kennzeichne den Status als Vorschlag, angenommenen Patch oder veröffentlichte Änderung. Eine angenommene Änderung in der Demo ist noch keine Veröffentlichung.

### Ausgefülltes Beispiel für eine technische Notiz

> **Upload-Planer · Vergleich umformuliert, Grenze unverändert**
>
> Im Knoten `chunked` ersetzt der Beispielpatch `["gt","$sizeMB",50]` durch `["lt",50,"$sizeMB"]`. Beide Ausdrücke prüfen, ob die Größe über 50 MB liegt.
>
> Bei 50 MB plant das Programm weiterhin eine direkte Übertragung, bei 51 MB sechs Teile. Alle fünf eingebetteten Tests bestehen. Die Variante `ge` scheitert am Fall mit genau 50 MB.
>
> [Programm](https://github.com/fabus961/kern/blob/main/examples/upload.kern.json) · [Patch](https://github.com/fabus961/kern/blob/main/examples/upload.patch.json) · [Im Browser vergleichen](https://kern-graph.fabus961.chatgpt.site/#patch)

Bei einer fachlich geänderten Regel gehört zusätzlich der neue Sollwert in den Text. Erkläre, ob bestehende Programme, Eingabedateien oder gespeicherte Zustände angepasst werden müssen. Berichte offene Prüfungen ausdrücklich.

## Eine Vortragsfolie mit Live-Demo

**Folientitel**

> Was ändert ein einziges Gleichheitszeichen?

| Dateigröße | `sizeMB > 50` | `sizeMB >= 50` |
| --- | --- | --- |
| 51 MB | 6 Teile | 6 Teile |
| **50 MB** | **1 Teil** | **5 Teile** |

**Sprechtext**

> Beide Programme bestehen den ersten Test. Welche Eingabe fehlt uns, wenn wir die fachliche Grenze prüfen wollen? Bei genau 50 MB macht das Gleichheitszeichen aus einem Teil fünf. Der Test hält fest, dass die Datei an dieser Stelle noch am Stück bleiben soll.

**Ablauf**

1. Zeige zunächst nur die Zeile mit 51 MB. Lass das Publikum eine zweite Eingabe vorschlagen.
2. Blende 50 MB ein. Erkläre die Blockgröße von 10 MB, damit die fünf Teile nachvollziehbar sind.
3. Öffne [Graph Patches](https://kern-graph.fabus961.chatgpt.site/#patch). Wähle **Ab 50 MB**, dann **Über 50 MB**. Lies jeweils den konkreten Prüfgrund vor.
4. Schließe mit der Frage „Welche Eingabe unterscheidet zwei ähnlich klingende Regeln in eurem Projekt?“

Die Tabelle genügt als Ersatz, falls die Live-Demo ausfällt. Für ein englischsprachiges Publikum eignen sich „What changes when you include the boundary?“ und die beiden Schaltflächen **50 MB or more** und **Over 50 MB**.

## GitHub und Beiträge aus der Community

Die [Sprache](https://github.com/fabus961/kern) und die [Website](https://github.com/fabus961/kern-website) haben eigene Repositorys. Wähle für eine Sprachregel oder einen Laufzeitfehler das Sprachprojekt. Eine Korrektur der Übersetzung oder ein Darstellungsproblem im Playground gehört zur Website.

**GitHub-Beschreibung für die Sprache**

> Typed JSON dataflow programs for AI agents. Inspect a single output, propose a node patch and run the program’s tests locally.

**Einladung zu einem Testbeitrag**

> Wie sollte eine Regel auf eine leere Liste reagieren? Zeige uns ein kleines Programm, die Eingabe und den unabhängig berechneten Sollwert. Wenn du bereits einen Test geschrieben hast, füge die Prüfschritte und das Ergebnis hinzu.

**Beispiel für eine Pull-Request-Beschreibung**

> **Monitor bei Gleichstand prüfen**
>
> Der Mittelwert der Beispielwerte 180, 240 und 300 ms beträgt 240 ms. Bei einer Schwelle von 240 ms soll `alert` falsch sein. Bei 239 ms soll `alert` wahr sein. Das Wertepaar unterscheidet einen strikten von einem einschließenden Vergleich.
>
> Zur Kontrolle im Playground **API-Monitor** wählen und beide Schwellen nacheinander eingeben. Im Trace bleibt `averageMs` gleich. Der Wert von `slow` wechselt.

Ergänze im echten Pull Request die geänderten Dateien und die tatsächlich ausgeführten Prüfungen. Die [Hinweise für Beiträge](https://github.com/fabus961/kern/blob/main/CONTRIBUTING.md) nennen die passenden Befehle. Verwende synthetische Daten. Vertrauliche Hinweise gehören in den [privaten Meldeweg](https://github.com/fabus961/kern/blob/main/SECURITY.md).

## Was wir messen und wie wir darüber sprechen

| Frage | Was für eine belastbare Aussage nötig ist |
| --- | --- |
| Liefert ein Agent häufiger eine korrekte erste Fassung? | Unabhängige Aufgaben, verdeckte Sollwerte und die Erfolgsquote aller ersten Versuche einschließlich ungültiger Antworten |
| Bleibt das übrige Verhalten erhalten? | Prüfungen am vollständigen Programm einschließlich anderer Ausgaben und späterer Zustände |
| Hilft ein Teilprogramm beim Bearbeiten? | Dieselbe Aufgabe und dasselbe Modell, einmal mit vollständigem Graphen und einmal mit Ausschnitt. Die Auswahl des Ausschnitts und das Nachladen von Kontext getrennt erfassen. |
| Spart eine Vorgehensweise Tokens oder Zeit? | Tatsächliche Eingaben, Antworten, Werkzeuginhalte, Wartezeiten und Fehlversuche je gelöster Aufgabe. Modell, Version und Messverfahren mit angeben. |

Ein kleineres Programm in Bytes ist eine Aussage über die Dateigröße. Mehrere Testfälle für ein Programm sind mehrere Prüfungen derselben Lösung. Für eine Aussage über die Qualität eines Modells brauchen wir unabhängige Lösungsversuche. Solange diese Daten fehlen, formulieren wir die offene Frage und verlinken den [geplanten Vergleich](https://github.com/fabus961/kern/blob/main/docs/decisions/ADR-004-evaluation.md).

[Positionierung](strategy.md) · [Sprache und Ton](voice.md)
