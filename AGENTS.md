# Kern Website

- Lies vor Gestaltungs- und Textänderungen die passenden Kapitel im [Markenhandbuch](docs/brand/README.md). Sprache und Laufzeit haben eigene [Quellen](https://github.com/fabus961/kern).
- Bearbeite Startseite und Zeichen in `src/home.html`, Unterseiten und Metadaten in `tools/`. Die Stylesheets und Browser-Module in `dist/` sind direkte Quellen. Die HTML-Seiten, SVG-Varianten und Token-Dateien werden erzeugt.
- Erkläre Funktionen an wiederholbaren Beispielen. Prüfe Änderungen an Beispielcode mit der lokalen Kern-Laufzeit. Halte deutsche und englische Texte gemeinsam aktuell.
- Aktualisiere die zugehörigen Markenunterlagen und Exporte nach der [Pflegeanleitung](docs/brand/maintenance.md). Bei Änderungen am Banner die Kopie in der Kern-README abgleichen.
- Führe `npm run build`, `npm run verify` und `python3 tools/kit.py --check` aus. Prüfe den Diff einschließlich erzeugter Dateien. Bei geänderten Bild- oder PDF-Quellen auch die grafischen Ausgaben neu erzeugen und visuell prüfen.
- Betreiberangaben liegen im Hosting. Halte `operator.private.json` und die erzeugte Impressumsseite aus dem öffentlichen Git-Verlauf und den Downloads heraus.
