import { commit, version } from '../dist/kern/data.js'
import { repo } from './metadata.mjs'
export function faq(en) {
  const revision = repo + '/blob/' + commit
  const questions = en
    ? [
        [
          'What is the Kern programming language?',
          'Kern is a typed dataflow language. You declare the types of inputs in JSON. Kern works out the type of each calculation and follows references to compute outputs. In the support example numbers (<code>num</code>) and a yes/no flag (<code>bool</code>) determine the queue name (<code>str</code>).',
        ],
        [
          'Does Kern need a language model?',
          'No. The interpreter, compiler and browser editor run without an AI account. An agent can generate a program or suggest a patch. Kern checks and runs it locally.',
        ],
        [
          'How is this different from plain JSON?',
          'JSON supplies the syntax. Kern defines the types and executable operations. For example, <code>["gt","$sizeMB",50]</code> compares an input with 50. A reference connects this node to other values in the graph.',
        ],
        [
          'Do I need Node.js?',
          'You can run the playground and editor in a browser. For the CLI, use Node.js 20 or later and <a href="#install">install kern-graph with npm</a>. Follow the <a href="' +
            repo +
            '#readme">repository instructions</a> to run the local demo.',
        ],
        [
          'What can I run locally with Kern ' + version + '?',
          'Run the CLI with Node.js or open the offline editor. The Python VM reads KERN 01 files. Turn on autosave to keep drafts in this browser. Choose Save and then Workspace to keep all tabs and unfinished patches in one file. A session holds one program, its inputs and its state. The <a href="' + revision + '/docs/decisions/ADR-007-isolation.md">experimental runner</a> supports private batches with limits. There is no public execution service. See the <a href="' + revision + '/CHANGELOG.md">release notes</a> and <a href="' + revision + '/docs/users/editor.md">editor guide</a>.',
        ],
        [
          'Does Kern make AI-generated code more reliable?',
          'We do not know yet. In our <a href="' + revision + '/docs/decisions/pilot-patches.md">pilot</a>, one model solved three of four edits in JavaScript and three with a preselected Kern slice. Across all four attempts per method it used 409 tokens for JavaScript and 983 for Kern. Finding the right slice was outside the test. The <a href="' + revision + '/docs/decisions/study.md">independent study</a> still needs fresh tasks and a second person to check the expected results.',
        ],
        [
          'How do you check a model’s changes?',
          'The <a href="' + revision + '/docs/decisions/study-s2.md">S2 checks</a> compare all outputs and subsequent states with expected values. A missing attempt blocks the report. An interrupted attempt counts once as a failure after restart. The isolated runner checks which simulated services the program actually reads. We also rehearsed <a href="' + revision + '/docs/decisions/rehearsals.md#r-09--rehearse-six-variants">six comparison methods</a> with prepared responses. Across both exercises the searched Kern prompts took 870 bytes and the searched JavaScript prompts took 821 bytes. These are byte counts. No model was called during these checks.',
        ],
        [
          'When is a configuration file enough?',
          'If the application already lets you change a threshold, a setting and boundary tests may be enough. In <a href="' + revision + '/docs/decisions/rehearsals.md">two synthetic exercises</a>, plain JavaScript, configuration and Kern all passed 12 cases before and after the change and after rollback. The monitor needs separate rules for the warning and the counter. Our <a href="' + revision + '/docs/decisions/rehearsals.md#r-10-and-r-11--capacity-and-operating-cost">cost examples</a> use assumptions. We have no measured cost comparison for teams yet.',
        ],
        [
          'Can I use Kern commercially?',
          'The <a href="' +
            repo +
            '/blob/main/LICENSE">MIT license</a> allows commercial use. Keep the copyright and permission notice with copies or substantial portions of the software.',
        ],
      ]
    : [
        [
          'Was ist die Programmiersprache Kern?',
          'Kern ist eine typisierte Datenflusssprache. Du gibst die Typen der Eingaben in JSON an. Kern leitet die Typen der Berechnungen ab und folgt den Verweisen bis zum Ergebnis. Im Supportbeispiel bestimmen Zahlen (<code>num</code>) und ein Ja/Nein-Wert (<code>bool</code>), welcher Teamname (<code>str</code>) ausgegeben wird.',
        ],
        [
          'Brauche ich dafür ein Sprachmodell?',
          'Nein. Interpreter, Compiler und Browser-Editor funktionieren ohne KI-Konto. Ein Agent kann ein Programm erzeugen oder einen Patch vorschlagen. Kern prüft die Änderung und führt das Programm lokal aus.',
        ],
        [
          'Was unterscheidet Kern von gewöhnlichem JSON?',
          'JSON liefert die Schreibweise. Kern legt die Typen und ausführbaren Operationen fest. So vergleicht <code>["gt","$sizeMB",50]</code> eine Eingabe mit 50. Referenzen verbinden die Werte im Graphen.',
        ],
        [
          'Muss ich Node.js installieren?',
          'Playground und Editor laufen im Browser. Für die Kommandozeile brauchst du Node.js ab Version 20. <a href="#install">Installiere kern-graph mit npm</a>. Die <a href="' +
            repo +
            '#readme">Anleitung im Repository</a> zeigt den lokalen Start.',
        ],
        [
          'Was kann ich mit Kern ' + version + ' lokal ausführen?',
          'Starte die CLI mit Node.js oder öffne den Offline-Editor. Die Python-VM liest KERN-01-Dateien. Aktiviere Autosave, um Entwürfe in diesem Browser zu behalten. Mit Speichern und Arbeitsbereich sicherst du alle Tabs samt offenen Patches in einer Datei. Eine Sitzung enthält ein einzelnes Programm mit Eingaben und Zustand. Der <a href="' + revision + '/docs/decisions/ADR-007-isolation.md">experimentelle Runner</a> begrenzt private Stapel. Es gibt keinen öffentlichen Ausführungsdienst. Mehr dazu im <a href="' + revision + '/CHANGELOG.md">Änderungsprotokoll</a> und im <a href="' + revision + '/docs/users/editor.md">Editor-Handbuch</a>.',
        ],
        [
          'Wird KI-generierter Code damit zuverlässiger?',
          'Das ist offen. Im <a href="' + revision + '/docs/decisions/pilot-patches.md">Pilotversuch</a> löste ein Modell drei von vier Änderungen in JavaScript und drei mit einem vorab gewählten Kern-Ausschnitt. Über alle vier Versuche je Variante brauchte es 409 Tokens für JavaScript und 983 für Kern. Die Suche nach dem Ausschnitt war ausgeklammert. Für die <a href="' + revision + '/docs/decisions/study.md">unabhängige Studie</a> fehlen neue Aufgaben und eine zweite Person zur Prüfung der Sollwerte.',
        ],
        [
          'Wie prüft ihr Änderungen eines Modells?',
          'Die <a href="' + revision + '/docs/decisions/study-s2.md">S2-Prüfung</a> vergleicht alle Ausgaben und Folgezustände mit den Sollwerten. Fehlt ein geplanter Versuch, entsteht kein Bericht. Nach einem Neustart zählt ein unterbrochener Versuch einmal als Fehler. Die isolierte Prüfung erkennt, welche simulierten Dienste ein Programm tatsächlich liest. Für <a href="' + revision + '/docs/decisions/rehearsals.md#r-09--rehearse-six-variants">sechs Vergleichsverfahren</a> haben wir den Ablauf mit vorbereiteten Antworten getestet. Über beide Übungen brauchten die Eingaben mit automatischer Suche bei Kern 870 Bytes und bei JavaScript 821 Bytes. Diese Prüfungen liefen ohne Modellaufruf.',
        ],
        [
          'Wann reicht eine Konfigurationsdatei?',
          'Lässt sich eine Schwelle bereits einstellen, genügen dafür oft der Parameter und Grenztests. Bei <a href="' + revision + '/docs/decisions/rehearsals.md">zwei erfundenen Aufgaben</a> lieferten JavaScript, Konfiguration und Kern in zwölf Fällen vor der Änderung, danach und nach dem Zurücksetzen die erwarteten Ergebnisse. Beim Monitor müssen Warnung und Zähler getrennt einstellbar sein. Die <a href="' + revision + '/docs/decisions/rehearsals.md#r-10-and-r-11--capacity-and-operating-cost">Kostenbeispiele</a> beruhen auf Annahmen. Ein Vergleich aus der Praxis steht aus.',
        ],
        [
          'Darf ich Kern kommerziell nutzen?',
          'Die <a href="' +
            repo +
            '/blob/main/LICENSE">MIT-Lizenz</a> erlaubt die kommerzielle Nutzung. Bewahre den Urheberrechts- und Lizenzhinweis in Kopien oder wesentlichen Teilen der Software auf.',
        ],
      ]
  return `<section class="band" id="faq"><div class="wrap split">
 <div><div class="eyebrow">FAQ</div><h2>${en ? 'Questions about Kern' : 'Fragen zu Kern'}</h2>
 <a class="btn" href="${en ? '/en/learn/' : '/lernen/'}"><svg><use href="#book"/></svg>${en ? 'Write your first program' : 'Erstes Programm schreiben'}</a></div>
 <div>${questions.map(([q, a]) => '<details><summary>' + q + '</summary><p>' + a + '</p></details>').join('\n')}</div>
 </div></section>`
}
