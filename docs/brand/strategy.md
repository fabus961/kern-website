[Markenhandbuch](README.md)

# Wofür Kern steht

**Wie erkenne ich, ob ein KI-Agent genau die Regel geändert hat, die ich meinte?** Mit dieser Frage beginnt die Geschichte von Kern. Eine kleine Änderung kann eine fachliche Grenze verschieben. Kern gibt der betroffenen Berechnung einen Namen und macht ihre Wirkung an ausführbaren Beispielen sichtbar.

## Markenkern

Kern ist eine quelloffene Programmiersprache für KI-Agenten und Menschen. Ein Programm beschreibt in JSON, wie aus Eingaben über benannte Berechnungen Ergebnisse entstehen. Wer eine Regel prüfen will, kann die Abhängigkeiten einer Ausgabe ansehen, eine gezielte Änderung vorschlagen und das Ergebnis mit den erwarteten Werten vergleichen.

| | Deutsch | Englisch |
| --- | --- | --- |
| Claim | **Code, den KI versteht.** | **Code that AI understands.** |
| Einordnung | Eine Programmiersprache für KI-Agenten. | A programming language for AI agents. |
| Nutzen in einem Satz | Verfolge eine Entscheidung bis zur Eingabe zurück und prüfe eine Änderung an deinen Testfällen. | Trace a decision back to its input and check a change against your test cases. |

Der Claim beschreibt den Gestaltungsanspruch der Sprache. Auf der Startseite folgt ihm eine kurze Einordnung. In einem Vortrag folgt ihm eine konkrete Regel. Wer eine technische Bewertung sucht, erhält den Quelltext und die zugehörigen Prüfungen. Die Frage, wie gut einzelne Modelle mit Kern arbeiten, bleibt Gegenstand von Vergleichstests.

## Wen wir ansprechen

Beginne mit der Entscheidung, die jemand treffen muss. Die passende Demonstration ergibt sich daraus.

| Publikum | Typische Frage | Bester Einstieg |
| --- | --- | --- |
| Entwicklerinnen und Entwickler | Welche Berechnung führt zu diesem Ergebnis? | Im [Playground](https://kern-graph.fabus961.chatgpt.site/#playground) zwischen 50 und 51 MB wechseln und den Trace lesen. |
| Teams, die KI-Agenten einbinden | Wie kann ich einem Agenten eine eng begrenzte Änderung übertragen? | Im [Arbeitsablauf für Agenten](https://github.com/fabus961/kern/blob/main/docs/ai/workflows.md) ein Teilprogramm auswählen und den Patch am vollständigen Programm prüfen. |
| Qualitätssicherung und Produktverantwortliche | Wie halte ich fest, was an der Grenze gelten soll? | In der [Patch-Demo](https://kern-graph.fabus961.chatgpt.site/#patch) die beiden Formulierungen „über 50 MB“ und „ab 50 MB“ ausprobieren. |
| Menschen, die zum Projekt beitragen möchten | Woran kann ich sinnvoll mitarbeiten? | Eine offene Frage aus der [Roadmap](https://github.com/fabus961/kern/blob/main/ROADMAP.md) mit einem neuen Testfall oder einem nachvollziehbaren Messvorschlag verbinden. |

Für den Einstieg genügt jeweils ein Beispiel. Compiler, virtuelle Maschine und Dienstkonfiguration werden relevant, sobald jemand ein Programm verteilen, einbetten oder an Datenquellen anschließen will.

## Was Kern unterscheidet

Die besonderen Eigenschaften von Kern werden im Zusammenspiel sichtbar. JSON liefert die Schreibweise. Die Sprachregeln legen fest, welche Operationen und Typen zusammenpassen. Referenzen wie `$sizeMB` verbinden die Werte. Die Laufzeit wertet den Graphen aus.

Ein Agent kann den Ausschnitt für eine Ausgabe erhalten und einen Patch für einen vorhandenen Knoten formulieren. Darin stehen dessen ID, die erwartete bisherige Anweisung und der vorgeschlagene Ersatz. Kern prüft, ob der Knoten noch dem erwarteten Stand entspricht. Anschließend prüft Kern die geänderte Fassung und führt die eingebetteten Tests aus.

**Hier liegt die Aufgabe des Menschen.** Jemand muss entscheiden, ob ein Wert an der Grenze dazugehört. Erst wenn diese Erwartung in einem Test steht, kann der Test eine abweichende Änderung erkennen. Menschen können den gesamten Ablauf auch ohne Sprachmodell durchführen.

## Das Beispiel, an dem wir die Marke erklären

Im Upload-Planer bleibt eine Datei bis einschließlich 50 MB am Stück. Erst darüber plant die Beispielregel Blöcke von höchstens 10 MB ein. Die Demo berechnet die Zahl der Teile lokal im Browser.

| Eingabe | Ursprüngliche Regel „über 50 MB“ | Vorschlag „ab 50 MB“ |
| --- | --- | --- |
| 50 MB | Ein Teil | Fünf Teile |
| 51 MB | Sechs Teile | Sechs Teile |

Zeige zuerst 51 MB und lass das Publikum vermuten, ob beide Regeln gleich wirken. Wechsle dann zu 50 MB. Genau dieser Fall erklärt den Wert des Tests. Die Regel ist Teil des [Beispielprogramms](https://github.com/fabus961/kern/blob/main/examples/upload.kern.json). Aus ihr folgt keine allgemeine Vorgabe für Upload-Dienste.

## Was wir belegen können

| Aussage | Nachweis | Grenze |
| --- | --- | --- |
| Die Wirkung eines Patches lässt sich prüfen. | Die [Website-Demo](https://kern-graph.fabus961.chatgpt.site/#patch) zeigt einen angenommenen und einen abgewiesenen Vorschlag. | Die Fälle decken nur die beschriebenen Erwartungen ab. |
| Eine Ausgabe lässt sich gezielt untersuchen. | `slice` liefert die für diese Ausgabe benötigten Abhängigkeiten und reduziert die Tests. Die [CLI-Anleitung](https://github.com/fabus961/kern/blob/main/docs/users/cli.md) zeigt den Ablauf. | Der Ausschnitt kann andere Ausgaben auslassen. Entscheidend bleibt die Prüfung im Gesamtprogramm. |
| Beispiele lassen sich lokal ausführen. | Der Playground rechnet im Browser. Der heruntergeladene Editor funktioniert offline mit simulierten Antworten. | Der separat konfigurierte Node-Host kann echte HTTP-Anfragen senden. |
| Der Aufwand lässt sich untersuchen. | Der [Versuchsplan](https://github.com/fabus961/kern/blob/main/docs/decisions/ADR-004-evaluation.md) trennt Korrektheit, Nebenwirkungen und Aufwand. | Aussagen zu besseren Ergebnissen oder weniger Tokens erfordern Messdaten für die jeweilige Aufgabe und das verwendete Modell. |

Verweise beim Vergleich mit anderen Werkzeugen auf den [Forschungsreview](https://github.com/fabus961/kern/blob/main/docs/decisions/research-review.md). Nenne die vier Änderungen, beide Verfahren, die vorgegebene Auswahl und die Kosten einschließlich Fehlversuchen zusammen. Zeige bei einer Demo auch einen Fall, den die eingebetteten Tests übersehen. Eine mögliche Zeitersparnis bei der menschlichen Prüfung bleibt eine eigene Frage.

## Kern und Core

Der Eigenname lautet auf Deutsch und Englisch **Kern**. Er bleibt auch in englischen Überschriften, Linktexten, Bildunterschriften und Vortragsfolien erhalten. Gut funktionieren „Kern lernen“ und „Learn Kern“.

`core.webp` ist der technische Dateiname des Motivs auf der Startseite. Für einen Gestaltungsauftrag ist „das Kern-Motiv mit Graph, Bytecode und VM“ eindeutig. „Core“ würde als zweite Produktmarke gelesen. In einer technischen Beschreibung benennen wir die konkrete Komponente, etwa „Kern-Laufzeit“ oder „Kern runtime“.

In Code und Dateinamen gilt die tatsächliche Schreibweise. `kern` ist der JSON-Schlüssel für die Sprachversion, `.kbc` die Dateiendung und `KERN 01` die Bezeichnung des Binärformats.

[Sprache und Ton](voice.md) · [Vorlagen für die Kommunikation](communications.md)
