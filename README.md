[![Kern – Code, den KI versteht. Zur Projektwebsite](dist/assets/brand/repository.jpg)](https://kern-artificial.dev/)

# Kern Website

[Website](https://kern-artificial.dev/) · [Marke und Presse](https://kern-artificial.dev/marke/) · [Kern lernen](https://kern-artificial.dev/lernen/) · [English](https://kern-artificial.dev/en/)

[![Website prüfen](https://github.com/fabus961/kern-website/actions/workflows/verify.yml/badge.svg)](https://github.com/fabus961/kern-website/actions/workflows/verify.yml)

Die deutsch- und englischsprachige Website für [Kern](https://github.com/fabus961/kern) enthält einen interaktiven Playground. Ändere im Upload-Planer die Dateigröße von 50 auf 50,25 MB und verfolge im Trace, warum aus einem Teil sechs werden. Probiere unter **Graph Patches** die Grenze 50,5 MB. Der vierte von sechs Tests verhindert die Übernahme. Der Dateistapel und der API-Monitor laufen ebenfalls lokal im Browser. Der Monitor verwendet Beispieldaten. **Im Editor weiterarbeiten** öffnet den [Editor](https://kern-artificial.dev/editor.html) auf derselben Seite. Eingaben bleiben beim Wechsel erhalten. Für die Integrationsprüfung gegen eine lokale Website gibt es [einen Browsertest im Kern-Projekt](https://github.com/fabus961/kern/blob/main/tools/browser/site.mjs).

Unter [Operationen](dist/operationen/index.html) und [Operations](dist/en/operations/index.html) kannst du alle 30 Operationen einzeln ausprobieren. Öffne auf dem lokalen Webserver [den Vergleich gt](http://localhost:8080/operationen/#gt). Setze `$sizeMB` auf 50 und vergleiche das Ergebnis mit `ge`. **Programm kopieren** übernimmt das Beispiel samt Tests. Eigene Eingaben bleiben im Browser.

[Benutzerhandbuch](https://github.com/fabus961/kern/blob/main/docs/users/README.md) · [KI-Dokumentation](https://github.com/fabus961/kern/blob/main/docs/ai/README.md) · [Roadmap](https://github.com/fabus961/kern/blob/main/ROADMAP.md)

Der [Forschungsreview](https://github.com/fabus961/kern/blob/main/docs/decisions/research-review.md), die [Prüfblätter](https://github.com/fabus961/kern/blob/main/docs/decisions/research-plan.md) und die [Aufträge der Rollen](https://github.com/fabus961/kern/blob/main/docs/roles/README.md) werden im Kern-Projekt gepflegt. Bei neuen Befunden zuerst die dortigen Nachweise prüfen. Danach den Kern-Stand synchronisieren und die Aussagen in FAQ, Roadmap-Abschnitt und `llms.txt` gemeinsam abgleichen. Halte gemessene Pilotwerte und geplante Vergleiche auch in der englischen Fassung auseinander.

Der [Erhebungsplan R-14 bis R-24](https://github.com/fabus961/kern/blob/main/docs/decisions/research-service.md) trennt Übung, Bedarf und Feedback. Eine echte Erhebung braucht eine eigene Freigabe.

R-04 verlinkt den [Gesprächsleitfaden](https://github.com/fabus961/kern/blob/main/docs/decisions/needs.md) am eingebetteten Stand. Die Website erhebt keine Antworten. Den synthetischen Test getrennt von tatsächlichen Nutzungsdaten ausweisen.

[S2](https://github.com/fabus961/kern/blob/main/docs/decisions/study-s2.md) prüft in R-06 auch die Folge der Zugriffe auf künstliche Antworten. Die FAQ trennt diese Proben von den 24 tatsächlichen Modellversuchen aus P1.

[R-07](https://github.com/fabus961/kern/blob/main/tools/study/compare.mjs) prüft zwölf Fälle je Stand. Die technische Ladezeit und der Einrichtungsaufwand eines Teams sind getrennte Größen.

[R-08](https://github.com/fabus961/kern/blob/main/docs/decisions/rehearsals.md#r-08--prüfsitzungen-simulieren) prüft Zuteilung und Zeitwertung mit simulierten Entscheidungen. Die [Prüfübung](https://kern-artificial.dev/review.html) ist auf beiden Startseiten verlinkt. Die Synchronisierung erzeugt die eigenständige HTML-Datei aus dem Kern-Commit. Die Transportkopie `dist/kern/review.txt` vermeidet vom Hosting hinzugefügte Skripte beim Download. Prüfe sie mit `node ../kern/tools/browser/review.mjs http://127.0.0.1:8080`. Bei fehlender Begründung zählt die volle Zeitgrenze. Die dort vorgegebenen Zeiten sind keine gemessenen Vorteile.

[R-09](https://github.com/fabus961/kern/blob/main/docs/decisions/rehearsals.md#suchkosten-und-gegenproben) vergleicht unter anderem F mit B. Prüfe Byteangaben aus `node tools/study/arms.mjs report` und die getrennten P1-Tokenzahlen vor jeder Änderung. Die [Wiederaufnahme](https://github.com/fabus961/kern/blob/main/docs/decisions/rehearsals.md#wiederaufnahme-nach-prozessende) ist ausschließlich mit öffentlichen Aufgaben geprüft.

Der [Zwischenstand R-12](https://github.com/fabus961/kern/blob/main/docs/decisions/research-status.md) trennt technische Prüfungen, angenommene Kosten und noch fehlende Beobachtungen. Die Startseiten und `llms.txt` verlinken den Stand des jeweils eingebetteten Commits.

Die Hinweise zur lokalen Nutzung auf beiden Startseiten verlinken das Änderungsprotokoll und das Editor-Handbuch des eingebetteten Kern-Commits. Schon im HTML stehen die Version und der Link zum zugehörigen Commit. Das Playground-Skript lässt die Versionsanzeige unverändert, auch wenn ein Cache kurzzeitig ältere Beispieldaten liefert.

## Markenhandbuch und Vorlagen

Die [Website-Dokumentation](docs/README.md) verbindet das [Markenhandbuch](docs/brand/README.md) mit dem [Styleguide](docs/brand/style.md), den [Komponenten](docs/brand/interface.md) und den [deutschen und englischen Textvorlagen](docs/brand/communications.md).

[![Kern auf dunklem und hellem Grund](dist/assets/brand/lockups.svg)](https://kern-artificial.dev/marke/#logos)

| Du möchtest … | Hier findest du das Material |
| --- | --- |
| Kern vorstellen | [Brandbook · PDF](https://kern-artificial.dev/assets/brand/Kern-Brandbook.pdf) · [Presse und Präsentation](docs/brand/communications.md) |
| Logo und Bilddateien verwenden | [Brand Kit · ZIP](https://kern-artificial.dev/assets/brand/kern-brand-kit.zip) · [Dateiübersicht](docs/brand/kit.md) |
| Die Gestaltung übernehmen | [CSS](dist/assets/brand/tokens.css) · [JSON](dist/assets/brand/tokens.json) · [Kontraste und Tastatur](docs/brand/accessibility.md) |
| Eine Änderung einreichen | [Exporte und Prüfungen](docs/brand/maintenance.md) |

## Lokal starten

Wechsle ins Stammverzeichnis dieses Repositorys und starte den Webserver mit Python 3.

```sh
python3 -m http.server 8080 --directory dist
```

Öffne [localhost:8080](http://localhost:8080/). Die statische Website liegt vollständig in `dist/` und benötigt keinen Build. Der Browser lädt die JavaScript-Module über HTTP.

Wähle **Offline-Editor herunterladen** auf der [Startseite](https://kern-artificial.dev/). Öffne die gespeicherte Datei `Kern.html` direkt im Browser. Der Editor enthält die Laufzeit, Beispiele und Tests. Mit **EN** und **DE** wechselst du zwischen Englisch und Deutsch. Die [Lernseite](https://kern-artificial.dev/lernen/) öffnet ihr Programm mit vier Tests direkt im Editor. Offline findest du es unter **Sprache & KI** und **Beispiele aus den Anleitungen**.

Der Download liefert [die unveränderte Kern-Datei](dist/kern/editor.txt) mit der Transportendung `.txt` und dem vorgeschlagenen Dateinamen `Kern.html`. So bleibt der Download unabhängig von Metadaten und Skripten der gehosteten [Online-Ansicht](dist/editor.html). Vergleiche nach einer Veröffentlichung den tatsächlichen Download mit dem Quellstand über `cmp Kern.html ../kern/Kern.html`.

## Kern über npm installieren

Die [Startseite](https://kern-artificial.dev/#install) verlinkt auf [kern-graph](https://www.npmjs.com/package/kern-graph), die Versionshinweise, das Changelog und die JavaScript-API. Mit Node.js ab 20 kannst du das Rundungsbeispiel in einem leeren Projekt ausführen.

```sh
npm install kern-graph
npx kern --version
npx kern ops round | npx kern test -
```

Erwartet werden drei bestandene Tests. `node tools/npm-browser.mjs` prüft die Kopieraktionen, die Auswahl bei gesperrter Zwischenablage und die Links für beide Sprachen am lokalen Webserver. Ein anderes Ziel kann als URL übergeben werden.

Der [Paketstand](src/npm.json) enthält ausschließlich Name, Version, Commit und Integritätsangabe. Der Build benötigt keinen Netzzugriff. `npm run verify:npm` gleicht die Angaben mit der öffentlichen Registry und dem stabilen GitHub-Release ab. Das [Prüfskript](tools/npm-release.mjs) vergleicht den annotierten Tag und die Prüfsummen des npm-Archivs in beiden Diensten. `npm run sync:npm` übernimmt eine höhere, bestätigte Version. Aktualisiere anschließend die eingebettete Laufzeit mit dem zugehörigen Kern-Commit.

Der [automatische Abgleich](.github/workflows/npm.yml) ist zweimal pro Stunde geplant und kann in GitHub Actions manuell gestartet werden. Ein neuer stabiler Release aktualisiert beide Sprachfassungen, Dokumentation, Playground, Beispiele und Editor. Vor dem Push prüft der Workflow die Dateien, die Browserbedienung und erneut die öffentliche Version. Danach prüft er das Deployment auf [kern-artificial.dev](https://kern-artificial.dev/). Bei unverändertem Paket erzeugt er keinen Commit. Ein manueller Lauf prüft in diesem Fall den kompletten Ablauf bis zum Push, ohne die Website auf einen älteren Quellstand zurückzusetzen.

Bei abweichenden Versionsnummern oder Prüfsummen bleibt der letzte Stand online. Prüfe den fehlenden Release-Schritt im [Kern-Workflow](https://github.com/fabus961/kern/actions/workflows/verify.yml). Bei einem konkurrierenden Website-Push übernimmt der nächste Lauf den aktuellen Stand. Bei einer Störung nach dem Push prüfe das Hosting anhand des Website-Commits. Der separate Sites-Spiegel benötigt weiterhin seinen eigenen Build und die Veröffentlichung aus seiner Hosting-Kopie.

## Kern aktualisieren und prüfen

Für die Werkzeuge genügt Node.js ab Version 20 mit npm. Zum Aktualisieren brauchst du zusätzlich eine saubere lokale Arbeitskopie von [Kern](https://github.com/fabus961/kern) unter `../kern`.

```sh
npm run sync:kern
npm run verify
```

[Das Synchronisationsskript](tools/sync-kern.mjs) übernimmt Laufzeit, Beispiele, KI-Anleitung, Lizenz und Offline-Editor. Version und Commit stehen in [data.js](dist/kern/data.js). Für einen anderen Quellpfad verwende `npm run sync:kern -- /pfad/zu/kern`.

Die [Referenz](tools/operations.mjs) verwendet die Signaturen der eingebetteten Laufzeit. Die [Beispielprogramme](src/operations.json) entsprechen `examples/operations.json` aus Kern. Bei der Synchronisierung aus älteren Kern-Ständen ohne diese Datei bleibt die lokale Kopie erhalten. Der Website-Build prüft die Vollständigkeit und führt die eingebetteten Tests aus. Bei Änderungen an den Beispielen beide Sprachfassungen in [der Bedienprüfung](docs/brand/interface.md) berücksichtigen.

Nach Änderungen an Vorlagen zuerst `npm run build` ausführen. `npm run verify` vergleicht die generierten Dateien und testet den Stand. Mit `python3 tools/kit.py --check` prüfst du die Downloads im ZIP. Die [Tests](test/site.test.mjs) prüfen die Beispiele als Quellprogramm und Bytecode, den Offline-Editor sowie lokale Links und Ressourcen.

Die [Browserprüfung](.github/workflows/verify.yml) lädt den in der Website genannten Kern-Commit und vergleicht die Offline-Datei byteweise. Danach startet sie einen lokalen Webserver und testet die Einbettung in Chromium und Firefox. Bei laufendem Webserver auf Port 8080 kannst du den Test mit `node ../kern/tools/browser/site.mjs` wiederholen. Die [Anleitung](https://github.com/fabus961/kern/blob/main/docs/users/editor.md#bedienprüfung) nennt die Browserpakete.

Führe nach dem Deployment im zugehörigen Kern-Klon `npm run verify:site -- https://kern-artificial.dev` aus. Die Prüfung kontrolliert Commit, Version, Laufzeit, Codec und KI-Anleitung. In beiden Sprachen lädt sie den Editor herunter und prüft nach dem Dateivergleich die Offline-Bedienung sowie den Import unvollständiger Entwürfe. Die lokale CI verwendet denselben Ablauf auf Loopback.

## Website und Auffindbarkeit

Die deutsche und englische Startseite entstehen aus [der gemeinsamen Vorlage](src/home.html). Die [Anleitung](tools/guide.mjs) und die [FAQ](tools/faq.mjs) liefern auch ohne JavaScript vollständiges HTML. Nach Änderungen erzeugt `npm run build` die Seiten, Sitemap, robots.txt und eine optionale Linkliste für Modellwerkzeuge in llms.txt. `npm run verify` erkennt veraltete Ausgaben und führt die Beispiele aus.

[Die Metadaten](tools/metadata.mjs) definieren die öffentliche Basis-URL, kanonische Seiten, Sprachvarianten und die Linkvorschau. Das [Bildskript](tools/share.cjs) benötigt nur für eine neue Vorschau die dort angegebenen Grafikpakete. Der Build erzeugt die Online-Ansicht des Editors aus der unveränderten Offline-Datei. Veröffentliche den Inhalt von `dist/` im Stammverzeichnis der Domain. Prüfe dabei die ausgelieferten HTTP-Header und Statuscodes.

Die primäre Domain [kern-artificial.dev](https://kern-artificial.dev/) liefert den Editor unter `/editor.html` aus. Reiche [die Sitemap im Stammverzeichnis](https://kern-artificial.dev/sitemap.xml) für diese Domain ein. In der privaten Hosting-Kopie mit `.openai/hosting.json` erzeugt derselbe Build die [Sites-Sitemap](https://kern-graph.fabus961.chatgpt.site/sitemap.xml) mit `/editor`. Das Impressum bleibt zentral auf Sites. Jede Fassung benötigt ihren eigenen Build.

Prüfe nach dem Hochladen mit `node tools/check-live.mjs` oder `node tools/check-live.mjs sites` den veröffentlichten Stand. Das Werkzeug verlangt direkte Antworten, die erzeugte URL-Liste, dieselbe Domain in robots.txt und den kanonischen Seiten sowie den erwarteten Kern-Commit. Bei „URL nicht zulässig“ zuerst die tatsächlich eingereichte Adresse mit allen Einträgen vergleichen. [Google erklärt den Gültigkeitsbereich](https://support.google.com/webmasters/answer/7451001?hl=de). Die Übernahme in der Search Console lässt sich getrennt am letzten Lesezeitpunkt kontrollieren.

### Impressum für eine eigene Instanz

Das öffentliche Repository verlinkt auf das Impressum des Kern-Projekts. Für eine eigene Website musst du die Basis-URL und die Betreiberangaben anpassen. Halte die persönlichen Daten außerhalb der öffentlichen Versionsverwaltung. Lege in der Hosting-Arbeitskopie eine `operator.private.json` mit den Zeichenketten `name`, `street`, `city` (PLZ und Ort) und `country` an. Prüfe die für dein Angebot erforderlichen Angaben.

```sh
node tools/build.mjs --operator
node tools/build.mjs --operator --check
npm run verify
```

Die fertige Seite unter `/impressum/` ist öffentlich lesbar. Sie trägt `noindex` und fehlt in der Sitemap. Veröffentliche ausschließlich die Dateien unter `dist/`. Die Konfigurationsdatei gehört nicht ins Webverzeichnis.

## Lizenzen

Der [Website-Code](LICENSE) und die [mitgelieferte Kern-Laufzeit](dist/kern/LICENSE.txt) stehen unter der MIT-Lizenz. Beide variablen Schriften werden lokal als WOFF2 ausgeliefert und stehen unter der SIL Open Font License 1.1.

| Schrift | Quelle des Latin-Schriftsatzes | Lizenz |
| --- | --- | --- |
| Manrope | [@fontsource-variable/manrope 6.0.0](https://www.npmjs.com/package/@fontsource-variable/manrope/v/6.0.0) | [OFL](dist/assets/fonts/manrope-OFL.txt) |
| JetBrains Mono | [@fontsource-variable/jetbrains-mono 6.0.1](https://www.npmjs.com/package/@fontsource-variable/jetbrains-mono/v/6.0.1) | [OFL](dist/assets/fonts/mono-OFL.txt) |

## Forschungsbereich

[Deutsch](https://kern-artificial.dev/forschung/) · [English](https://kern-artificial.dev/en/research/). Nur die beiden Übersichten ergänzen die Sitemap. Acht Übungs- und Informationsseiten bleiben außerhalb des Index. Pflege Texte in `tools/research.mjs` und Auswahlfelder in `dist/research.js`. Das Vorschauformular hat keine Datenschnittstelle. Die Browserrichtlinie sperrt Verbindungen und Formularversand. Die lokale Testinstallation nutzt einen separaten Einstieg und synthetische Sitzungen. Der bestehende Offline-Review bleibt eigenständig.

Der öffentliche [Ergebnisbericht](https://kern-artificial.dev/forschung/#results) wird redaktionell in beiden Sprachen geführt. Kontrolliere Werte und Einheiten anhand des synchronisierten Kern-Stands. Der Bericht liest keine Datenbank aus. Für die Bedientests mit installierten Browserpaketen im benachbarten Kern-Projekt nutze `node tools/research-browser.mjs http://127.0.0.1:8080`. Die Prüfung erwartet für die Übungen ausschließlich Lesezugriffe. Der Schutz der Sites-Startseite kann unabhängig von einer Übung Anfragen an den Hosting-Dienst senden.

Die Datenschutzseiten verweisen auf die verantwortliche Stelle im zentralen Impressum und nennen `research@kern-artificial.dev`. Die getrennte technische Probe läuft mit Node.js und MySQL. Der [Dienststatus](https://research.kern-artificial.dev/healthz) zeigt, ob die Erhebung gesperrt ist. Beide Sprachfassungen verlinken den Widerruf auf der Research-Subdomain. Codes werden ausschließlich dort im Formular eingegeben. Die Website übermittelt weiterhin keine Antworten. Die eigenständige Studienseite [auf Deutsch](https://research.kern-artificial.dev/) und [Englisch](https://research.kern-artificial.dev/en/) verweist auf die Vorschau. Die Datenerhebung bleibt geschlossen.
