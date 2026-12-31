// The guide uses the same program in both languages.
const program = `{
  "kern": 1,
  "in": {"sizeMB": "num"},
  "let": {
    "chunked": ["gt", "$sizeMB", 50],
    "ratio": ["div", "$sizeMB", 10],
    "pieces": ["ceil", "$ratio"],
    "partCount": ["if", "$chunked", "$pieces", 1]
  },
  "out": {"partCount": "$partCount"},
  "tests": [
    {"in": {"sizeMB": 50}, "out": {"partCount": 1}},
    {"in": {"sizeMB": 50.25}, "out": {"partCount": 6}},
    {"in": {"sizeMB": 51}, "out": {"partCount": 6}},
    {"in": {"sizeMB": 60}, "out": {"partCount": 6}}
  ]
}`
const result = '{"out":{"partCount":6},"steps":4}'
const patch = `[{
  "id": "chunked",
  "was": ["gt", "$sizeMB", 50],
  "set": ["ge", "$sizeMB", 50]
}]`
const repo = 'https://github.com/fabus961/kern/blob/main'

export function guide(en) {
  if (en)
    return `
<h2>What is Kern?</h2>
<p>Kern is a typed dataflow language. A program is a JSON object that declares inputs, names each calculation and specifies the outputs. A person or an AI agent can change a single calculation by its ID and run the tests stored with the program.</p>

<h2>Why does 51 MB take six parts?</h2>
<p>Our example accepts positive file sizes. A file up to and including 50 MB goes in one piece. Above that threshold, the planner divides the whole file into parts of at most 10 MB. For 51 MB, that means five full parts and one final megabyte. The program calculates a count without uploading a file.</p>
<p><a id="open-tutorial" href="/editor.html?lang=en&amp;example=tutorial">Open this program in the editor</a>. <strong>Inputs</strong> already contains <code>{"sizeMB":51}</code>. Select <strong>Run</strong>.</p>
<pre><code class="language-json">${program}</code></pre>
<p>Each entry in <code>let</code> defines one node. The dollar sign in <code>$sizeMB</code> refers to the input. The prefix in <code>$pieces</code> works the same way for a calculated value. All four tests should pass. The second test checks a fractional size of 50.25 MB.</p>

<h2>Read the execution trace</h2>
<p>Open <strong>Trace</strong>. The comparison <code>gt</code> returns true. The next two nodes divide 51 by 10 and round 5.1 up to 6. The final <code>if</code> selects 6. The command line returns the result and step count together.</p>
<pre><code class="language-json">${result}</code></pre>
<p>Try 50 MB. This time <code>if</code> selects 1. Kern skips <code>ratio</code> and <code>pieces</code>, so the same four-node program runs in two steps. <a href="/en/operations/#gt">Try the comparison on its own</a> and change the limit.</p>

<h2>Catch a change at the boundary</h2>
<p><a id="open-change" href="/editor.html?lang=en&amp;example=tutorial&amp;patch=ge">Open the program with this patch</a> and select <strong>Review patch</strong>. The patch asks Kern to replace “greater than” with “greater than or equal to”.</p>
<pre><code class="language-json">${patch}</code></pre>
<p>Kern checks the old instruction against <code>was</code>, then runs the tests on the proposed version. Exactly 50 MB would now yield five parts. The first test expects one, so Kern rejects the patch. The other three cases would miss this change. Moving the threshold to 50.5 MB would fail only the test at 50.25 MB.</p>
<p>The <code>num</code> type also permits zero and negative values. Enter <code>0</code> and <code>-1</code> in the file size field in the <a href="../#playground">interactive playground</a>. The <a href="${repo}/examples/upload.kern.json">full upload planner</a> explicitly rejects them. The <a href="${repo}/docs/users/language.md">language reference (German)</a> covers functions, operators and runtime limits.</p>
<h2>Reuse the rule in a local module</h2>
<p>In the project directory, run <code>node cli.mjs link examples/batch.bundle.json</code>. Kern checks the version, the content checksum and four tests before it prints a standalone program. See the <a href="${repo}/docs/users/cli.md#lokale-module-einbinden">module guide</a>.</p>
<h2>Run compiled rules in Python</h2>
<p>Compile the batch example once, then call <code>load</code> in Python 3.10 or later. Each run has its own registers. The <a href="${repo}/BYTECODE.md#bytecode-in-python-ausführen">Python example</a> checks a list of file sizes and an empty list.</p>`

  return `
<h2>Was ist Kern?</h2>
<p>Kern ist eine typisierte Datenflusssprache. Ein Programm ist ein JSON-Objekt, das Eingaben deklariert, Berechnungen benennt und Ausgaben festlegt. Über die ID kannst du eine einzelne Berechnung ändern. Auch ein KI-Agent kann diese Änderung vornehmen und die im Programm hinterlegten Tests ausführen.</p>

<h2>Warum ergeben 51 MB sechs Teile?</h2>
<p>Dieses Beispiel setzt positive Dateigrößen voraus. Bis einschließlich 50 MB bleibt eine Datei am Stück. Oberhalb dieser Grenze teilt der Planer die gesamte Datei in Blöcke von höchstens 10 MB auf. Bei 51 MB ergeben sich fünf volle Blöcke und ein Rest von 1 MB. Das Programm berechnet die Anzahl, ohne eine Datei hochzuladen.</p>
<p><a id="open-tutorial" href="/editor.html?example=tutorial">Öffne dieses Programm im Editor</a>. Unter <strong>Eingaben</strong> steht bereits <code>{"sizeMB":51}</code>. Klicke auf <strong>Ausführen</strong>.</p>
<pre><code class="language-json">${program}</code></pre>
<p>Jeder Eintrag in <code>let</code> definiert einen Knoten. Das Dollarzeichen in <code>$sizeMB</code> verweist auf die Eingabe. Mit <code>$pieces</code> greifst du auf dieselbe Weise auf einen berechneten Wert zu. Alle vier Tests sollten bestehen. Der zweite prüft eine Dateigröße von 50,25 MB.</p>

<h2>Welche Knoten werden ausgeführt?</h2>
<p>Öffne <strong>Protokoll</strong>. Der Vergleich <code>gt</code> liefert <code>true</code>. Die nächsten beiden Knoten teilen 51 durch 10 und runden 5,1 auf 6 auf. Zum Schluss wählt <code>if</code> die 6 aus. Die Kommandozeile gibt Ergebnis und Schrittzahl zusammen aus.</p>
<pre><code class="language-json">${result}</code></pre>
<p>Probiere jetzt 50 MB. Diesmal wählt <code>if</code> den Wert 1. Kern überspringt <code>ratio</code> und <code>pieces</code>. Für dasselbe Programm mit vier Knoten genügen zwei Schritte. <a href="/operationen/#gt">Teste den Vergleich einzeln</a> und ändere die Grenze.</p>

<h2>Wie erkennt ein Test eine geänderte Grenze?</h2>
<p><a id="open-change" href="/editor.html?example=tutorial&amp;patch=ge">Öffne das Programm mit diesem Patch</a> und klicke auf <strong>Patch prüfen</strong>. Der Patch soll „größer als“ durch „größer oder gleich“ ersetzen.</p>
<pre><code class="language-json">${patch}</code></pre>
<p>Kern vergleicht die bisherige Anweisung mit <code>was</code> und führt die Tests mit der vorgeschlagenen Fassung aus. Genau 50 MB würden jetzt fünf Teile ergeben. Der erste Test erwartet einen Teil, deshalb weist Kern den Patch ab. Die anderen drei Fälle würden diese Änderung übersehen. Eine Verschiebung auf 50,5 MB würde nur der Test bei 50,25 MB erkennen.</p>
<p>Der Typ <code>num</code> erlaubt auch null und negative Werte. Gib im <a href="../#playground">interaktiven Playground</a> die Werte <code>0</code> und <code>-1</code> ins Feld für die Dateigröße ein. Der <a href="${repo}/examples/upload.kern.json">vollständige Upload-Planer</a> lehnt diese Größen ausdrücklich ab. Die <a href="${repo}/docs/users/language.md">Sprachreferenz</a> erklärt Funktionen, Operationen und Laufzeitgrenzen.</p>
<h2>Eine Regel als lokales Modul wiederverwenden</h2>
<p>Führe im Projektordner <code>node cli.mjs link examples/batch.bundle.json</code> aus. Kern prüft die Version, die Prüfsumme des Inhalts und vier Tests. Danach erhältst du ein eigenständiges Programm. Die <a href="${repo}/docs/users/cli.md#lokale-module-einbinden">Modulanleitung</a> erklärt den Aufbau.</p>
<h2>Kompilierte Regeln in Python ausführen</h2>
<p>Kompiliere den Dateistapel einmal und lade ihn in Python ab Version 3.10 mit <code>load</code>. Jeder Lauf erhält eigene Register. Das <a href="${repo}/BYTECODE.md#bytecode-in-python-ausführen">Python-Beispiel</a> prüft eine Liste mit Dateigrößen und eine leere Liste.</p>`
}
