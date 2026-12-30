[Markenhandbuch](README.md)

# Styleguide für Farbe und Typografie

[Farben interaktiv kopieren](https://kern-graph.fabus961.chatgpt.site/marke/#palette) · [CSS-Variablen](../../dist/assets/brand/tokens.css) · [JSON-Werte](../../dist/assets/brand/tokens.json)

## Farbrollen

Die Standardansicht ist dunkel. Auf hellem Papier kehren sich die Rollen von Grundfläche und Text um. Der Wechsel zu Pine erhält den Kontrast des Zeichens. Alle Werte sind sRGB. Prüfe für Drucksachen einen Andruck mit dem Farbprofil der Druckerei.

| Name | Hex | RGB | Einsatz | Variable der Website |
| --- | --- | --- | --- | --- |
| Mint | `#86F5C5` | 134, 245, 197 | Fokus, Zeichen, Primäraktion auf Dunkel | `--mint` |
| Ink | `#060909` | 6, 9, 9 | Dunkler Grund, Schrift auf hellen Flächen | `--bg` |
| Chalk | `#F6FAF9` | 246, 250, 249 | Heller Titel, helle Variante des Layouts | `--ink` |
| Pine | `#0A674E` | 10, 103, 78 | Zeichen und Akzent auf Chalk | `--pine` |
| Slate | `#A9B3B4` | 169, 179, 180 | Fließtext und Erläuterungen auf Dunkel | `--muted` |
| Surface | `#0B0F10` | 11, 15, 16 | Abgesetzte Bedienfläche auf Ink | `--surface` |

**Beim Übernehmen in ein anderes Projekt** bezeichnen die exportierten Variablen Farbnamen, die Website verwendet teilweise funktionale Namen. Die Farbe Ink heißt im Export `--kern-color-ink`, auf der Website definiert `--ink` dagegen die helle Textfarbe Chalk. Nutze das folgende Paar als Ausgangspunkt.

```css
@import url("./tokens.css");

.kern-sample {
  color: var(--kern-color-chalk);
  background: var(--kern-color-ink);
  padding: var(--kern-space-large);
  border-radius: var(--kern-radius-panel);
}
.kern-sample a {
  color: var(--kern-color-mint);
  text-decoration: underline;
}
```

Mint auf Ink erreicht 15,11 zu 1. Auf Chalk erreicht Pine 6,52 zu 1. Vermeide Mint als Schrift auf Chalk. Für Fehler steht ein warmer Ton neben einer ausdrücklichen Meldung. Die [Kontrasttabelle](accessibility.md) dokumentiert weitere Paare und ihre Messmethode.

## Typografie

| Anwendungsfall | Familie und Gewicht | Referenzwert auf dem Desktop |
| --- | --- | --- |
| Wortmarke in der Navigation | Manrope 800 | 29 px, Laufweite −0,047 em |
| Seitentitel der Startseite | Manrope 700 | 66 bis 98 px, Zeilenhöhe 1,015, Laufweite −0,055 em |
| Abschnittstitel | Manrope 700 | 38 bis 57 px, Zeilenhöhe 1,13 |
| Leseabsatz | Manrope 500 | 18 px, Zeilenhöhe 1,65 |
| Schaltfläche | Manrope 700 | 16 px, Zeilenhöhe 1,3 |
| Programmtext | JetBrains Mono 400 | 14 px, Zeilenhöhe 1,85 |
| Ausgabewert | JetBrains Mono 500 | 15 px, Zeilenhöhe 1,7 |

Verwende kurze Titel, die auch in der englischen Fassung funktionieren. Für einen technischen Ausdruck wie `["gt","$sizeMB",50]` dürfen Großschreibung, Anführungszeichen und Leerzeichen die Bedeutung des Originals nicht verändern. Halte Zahlen und Einheiten in Texten möglichst in einer Zeile.

Die Website liefert [Manrope](../../dist/assets/fonts/manrope.woff2) und [JetBrains Mono](../../dist/assets/fonts/mono.woff2) als variable Latin-Webschriften lokal aus. Binde sie für ein Webprojekt per `@font-face` ein. Die Token-Datei allein lädt keine Schrift. Nutze auf Geräten ohne passende Schrift Arial und eine System-Monospace-Schrift als Ersatz. Prüfe bei anderen Schriftsystemen die tatsächlich vorhandenen Zeichen. Für die Logoausgabe sind die Pfade in der SVG-Datei verbindlich.

## Abstand, Form und Bewegung

Für neue Komponenten startet die Skala bei 4 px. Gruppiere zusammengehörige Dinge mit 8 oder 16 px Abstand. Trenne unabhängige Blöcke mit 24 oder 48 px. Die Startseite rechnet große vertikale Abstände je nach Breite aus. Eine Schaltfläche hat regulär 10 px Radius, der große Playground 17 px. Behalte Codezeilen linksbündig und stelle die Ausgabe in direktem räumlichem Bezug zur Eingabe dar.

Die Glasflächen der Startseite bleiben an ihrem Platz. Im Zentrum ändert sich nur die Helligkeit. Ein Zustandswechsel muss auch im Standbild erkennbar bleiben. Die Einstellung für reduzierte Bewegung schaltet die Lichtanimation ab. Für neue Ansichten sind die [Komponenten und Breakpoints](interface.md) sowie die [Tastaturprüfung](accessibility.md) der Ausgangspunkt.
