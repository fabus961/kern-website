# Kern Website

[![Website prüfen](https://github.com/fabus961/kern-website/actions/workflows/verify.yml/badge.svg)](https://github.com/fabus961/kern-website/actions/workflows/verify.yml)

Die deutsch- und englischsprachige Website für [Kern](https://github.com/fabus961/kern) enthält einen interaktiven Playground. Ändere im Upload-Planer die Dateigröße von 50 auf 51 MB und verfolge im Trace, warum aus einem Teil sechs werden. Der Dateistapel und der API-Monitor laufen ebenfalls lokal im Browser. Der Monitor verwendet Beispieldaten.

[Benutzerhandbuch](https://github.com/fabus961/kern/blob/main/docs/users/README.md) · [KI-Dokumentation](https://github.com/fabus961/kern/blob/main/docs/ai/README.md) · [Roadmap](https://github.com/fabus961/kern/blob/main/ROADMAP.md)

## Lokal starten

Wechsle ins Stammverzeichnis dieses Repositorys und starte den Webserver mit Python 3.

```sh
python3 -m http.server 8080 --directory dist
```

Öffne [localhost:8080](http://localhost:8080/). Die statische Website liegt vollständig in `dist/` und benötigt keinen Build. Der Browser lädt die JavaScript-Module über HTTP.

Für die Offline-Nutzung kannst du [editor.html](dist/editor.html) als einzelne Datei speichern und direkt im Browser öffnen. Der deutschsprachige Editor enthält die Laufzeit, Beispiele und Tests.

## Kern aktualisieren und prüfen

Für die Werkzeuge genügt Node.js ab Version 20 mit npm. Zum Aktualisieren brauchst du zusätzlich eine saubere lokale Arbeitskopie von [Kern](https://github.com/fabus961/kern) unter `../kern`.

```sh
npm run sync:kern
npm run verify
```

[Das Synchronisationsskript](tools/sync-kern.mjs) übernimmt Laufzeit, Beispiele, KI-Anleitung, Lizenz und Offline-Editor. Version und Commit stehen in [data.js](dist/kern/data.js). Für einen anderen Quellpfad verwende `npm run sync:kern -- /pfad/zu/kern`.

Bei reinen Website-Änderungen genügt `npm run verify`. Die [Tests](test/site.test.mjs) prüfen die Beispiele als Quellprogramm und Bytecode, den Offline-Editor sowie lokale Links und Ressourcen.

## Lizenzen

Der [Website-Code](LICENSE) und die [mitgelieferte Kern-Laufzeit](dist/kern/LICENSE.txt) stehen unter der MIT-Lizenz. Beide variablen Schriften werden lokal als WOFF2 ausgeliefert und stehen unter der SIL Open Font License 1.1.

| Schrift | Quelle des Latin-Schriftsatzes | Lizenz |
| --- | --- | --- |
| Manrope | [@fontsource-variable/manrope 6.0.0](https://www.npmjs.com/package/@fontsource-variable/manrope/v/6.0.0) | [OFL](dist/assets/fonts/manrope-OFL.txt) |
| JetBrains Mono | [@fontsource-variable/jetbrains-mono 6.0.1](https://www.npmjs.com/package/@fontsource-variable/jetbrains-mono/v/6.0.1) | [OFL](dist/assets/fonts/mono-OFL.txt) |
