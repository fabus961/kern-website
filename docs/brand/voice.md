[Markenhandbuch](README.md)

# Sprache und Ton

Kern klingt wie eine erfahrene Entwicklerin, die mit dir auf denselben Testfall schaut. Sie zeigt die entscheidende Zeile, erläutert die Wirkung und lässt dich die Behauptung selbst prüfen.

> Ändere die Dateigröße von 50 auf 51 MB. Im Trace siehst du, warum der Planer jetzt sechs Teile berechnet.

## So schreiben wir

**Beginne mit einer beobachtbaren Handlung.** „Öffne den Trace“ führt direkt zur richtigen Ansicht. Wenn die Person zum ersten Mal mit Kern arbeitet, ergänze, wonach sie dort suchen soll.

**Nenne den Akteur.** Ein Agent schlägt eine Änderung vor. Kern prüft sie. Der Mensch entscheidet, welche Regel gelten soll. Der Host gibt externe Dienste frei. Diese Unterscheidung ist besonders wichtig, wenn ein Text Vertrauen in eine Entscheidung schaffen soll.

**Sprich die Person direkt an.** Auf der Website und im Handbuch verwenden wir „du“, „dir“ und „dein“ in Kleinschreibung. Im Englischen genügen oft Verben wie „Try“, „Open“ oder „Check“. Für einen Pressetext wählen wir die dritte Person.

**Erkläre einen Fachbegriff bei seinem ersten Nutzen.** „Der Trace zeigt, welche Knoten Kern für diese Eingabe ausgeführt hat.“ Danach reicht „Trace“. In einer Fehlermeldung darf eine präzise ID stehen, wenn sie die Stelle eindeutig auffindbar macht.

## Claim und Begleittext

Der Claim behält Wortlaut und Schlusspunkt. Auf der Startseite darf das letzte Wort eine eigene Zeile erhalten. In reinem Text schreiben wir ihn als vollständigen Satz.

| Baustein | Deutsch | Englisch |
| --- | --- | --- |
| Claim | Code, den KI versteht. | Code that AI understands. |
| Kurze Einordnung | Kern ist eine Programmiersprache für KI-Agenten. | Kern is a programming language for AI agents. |
| Erklärung für den Einstieg | Jeder Knoten benennt eine Berechnung. Ändere eine Regel und prüfe das Ergebnis mit den eingebetteten Tests. | Each node names a calculation. Change a rule and check the result against the built-in tests. |
| Einladung | Jetzt ausprobieren | Try Kern |
| Weiterführender Link | Kern lernen | Learn Kern |

Im Playground landet die Person bereits bei einer konkreten Aufgabe. Dort ist „Dateigröße“ die nützlichere Überschrift für das Eingabefeld. Den Claim brauchen wir an dieser Stelle kein zweites Mal.

## Begriffe mit festem Sinn

| Deutsch | Englisch | Verwendung |
| --- | --- | --- |
| Kern | Kern | Eigenname in beiden Sprachen |
| KI-Agent | AI agent | Schlägt Programme oder Änderungen vor. Der Editor selbst enthält kein Sprachmodell. |
| typisierter Datenflussgraph | typed dataflow graph | Beschreibt die Beziehungen zwischen Eingaben, Berechnungen und Ausgaben. Für den Einstieg genügt „Graph“. |
| Knoten | node | Benannte Berechnung, etwa `chunked`. In einer Anleitung die ID mit angeben. |
| Eingabe / Ausgabe | input / output | „Ausgabe“ benennt ein Feld des Programms. „Ergebnis“ bezeichnet im Playground den angezeigten Inhalt. |
| Trace | trace | Folge der ausgeführten Hauptknoten und ihrer Werte. Im deutschen Offline-Editor heißt der Tab **Protokoll**. |
| Patch | patch | Gezielter Änderungsvorschlag mit bisheriger und neuer Anweisung. |
| Teilprogramm | slice | Ausführbarer Ausschnitt für eine Ausgabe. `slice` bleibt als Befehl kleingeschrieben. |
| Bytecode | bytecode | Kompilierte Anweisungen für die virtuelle Maschine. Größen werden in Bytes angegeben. |
| Zustand / Folgezustand | state / next state | Werte vor und nach einem Lauf. Der Speicherort hängt von der Umgebung ab. |
| Beispieldaten | sample data | Passend für den API-Monitor im Browser. Bei der Schnittstelle verwenden wir den exakten Feldnamen `mock`. |

Code bleibt in beiden Sprachen unverändert. Das gilt auch für `sizeMB`, `partCount`, `true` und `["gt","$sizeMB",50]`. Schreibe im deutschen Fließtext „5,1“, im englischen „5.1“ und in JSON immer `5.1`. Setze im Fließtext ein Leerzeichen zwischen Zahl und Einheit, etwa „50 MB“ und „240 ms“.

## Bedienelemente und Rückmeldungen

Übernimm bei Wegbeschreibungen die sichtbaren Bezeichnungen der jeweiligen Oberfläche. Die Website ist zweisprachig. Der vollständige Offline-Editor ist deutschsprachig. Eine englische Anleitung verweist deshalb etwa auf „Select **Ausführen** to run the program.“

| Aufgabe | Deutsch | Englisch |
| --- | --- | --- |
| Beispiel wählen | Upload-Planer | Upload planner |
| Mehrere Größen vergleichen | Dateistapel | File batch |
| Grenzwert eingeben | Warnschwelle | Alert threshold |
| Frühere Eingabe verwerfen | Zurücksetzen | Reset |
| Ansicht kopieren | Inhalt kopieren | Copy contents |
| Kopie bestätigen | Kopiert | Copied |
| Vollständige Umgebung öffnen | Vollständigen Editor öffnen | Open full editor (DE) |
| Umgebung lokal sichern | Offline-Editor herunterladen | Download offline editor |
| Mitwirken | Auf GitHub mitmachen | Contribute on GitHub |

Eine Rückmeldung benennt zuerst das Ergebnis. Wenn etwas schiefgeht, folgt die entscheidende Abweichung oder eine konkrete Korrektur. Die folgenden Textmuster können für zusätzliche Ansichten angepasst werden.

| Situation | Deutsch | Englisch |
| --- | --- | --- |
| Regel verletzt | Patch abgelehnt. Bei 50 MB erwartet der Test einen Teil. Die Änderung ergibt fünf. | Patch rejected. At 50 MB the test expects one part. The change produces five. |
| Knoten inzwischen geändert | Der Knoten `chunked` hat sich geändert. Prüfe den aktuellen Vergleich und erstelle den Patch erneut. | The `chunked` node has changed. Check the current comparison and create a new patch. |
| Ungültige Liste im Playground | Trenne die Größen mit Kommas. Für Dezimalstellen verwende einen Punkt, etwa `9.5,10,11`. | Separate file sizes with commas. Use a decimal point, as in `9.5,10,11`. |
| Fehlende Tests | Dieses Programm enthält keine Tests. Ergänze einen Fall an der Grenze. | This program has no tests. Add a case at the boundary. |

Eine Farbe oder ein Symbol darf die Meldung unterstützen. „Angenommen“ und „Abgelehnt“ müssen auch ohne Farbe verständlich bleiben. Bei einem Symbol zum Kopieren benennt die zugängliche Beschriftung den kopierten Inhalt.

## Do und Don’t

| Vermeiden | Besser | Warum |
| --- | --- | --- |
| „Die KI hat es verstanden.“ | „Der Patch besteht alle fünf Tests des Upload-Planers.“ | Ein Testergebnis lässt sich nachprüfen. |
| „Jede Änderung ist sicher.“ | „Kern weist diesen Patch zurück, weil er die Regel für 50 MB verletzt.“ | Der Satz benennt den tatsächlich geprüften Fall. |
| „Kern spart Tokens.“ | „Wie viele Tokens braucht ein Agent mit dem Teilprogramm?“ | Für einen Vergleich fehlen bislang kontrollierte Messwerte. |
| „Die Datei wurde hochgeladen.“ | „Der Planer berechnet sechs Teile.“ | Die Demo verarbeitet eine Größenangabe. |
| „Your data never leaves your device.“ | „The playground uses local sample data. The Node host can call configured services.“ | Die Aussage bleibt auf die jeweilige Umgebung begrenzt. |
| „Something went wrong.“ | „Enter a file size in MB, for example 51.“ | Die nächste Handlung ist klar. |

## Sprachprüfung vor der Freigabe

Lies beide Sprachfassungen mit demselben Testfall. **„Über 50 MB“ bedeutet „Over 50 MB“. „Ab 50 MB“ bedeutet „50 MB or more“.** Wenn eine Übersetzung bei exakt 50 MB zu einem anderen Ergebnis führt, hat sie die Regel geändert. Prüfe anschließend Linkziel, Eingabeformat und Bezeichnung des nächsten Buttons in der jeweiligen [deutschen](https://kern-graph.fabus961.chatgpt.site/) oder [englischen](https://kern-graph.fabus961.chatgpt.site/en/) Ansicht.

[Positionierung](strategy.md) · [Vorlagen für die Kommunikation](communications.md)
