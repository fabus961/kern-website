import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { catalog, parse, test } from '../dist/kern/kern.js'
import { version } from '../dist/kern/data.js'

const programs = parse(readFileSync(new URL('../src/operations.json', import.meta.url), 'utf8'))
const { ops } = catalog()
const groups = [
  ['Zahlen', 'Numbers', ['add', 'sub', 'mul', 'div', 'mod', 'min', 'max', 'abs', 'floor', 'ceil', 'round']],
  ['Vergleiche', 'Comparisons', ['gt', 'ge', 'lt', 'le', 'eq', 'ne']],
  ['Logik', 'Logic', ['and', 'or', 'not', 'if']],
  ['Text und Listen', 'Text and lists', ['concat', 'len', 'at', 'sum', 'range']],
  ['Funktionen', 'Functions', ['call', 'map', 'filter', 'fold']],
]
const descriptions = {
  add: ['Addiert zwei Zahlen.', 'Adds two numbers.'],
  sub: ['Zieht die zweite Zahl von der ersten ab.', 'Subtracts the second number from the first.'],
  mul: ['Multipliziert zwei Zahlen.', 'Multiplies two numbers.'],
  div: ['Teilt die erste Zahl durch die zweite. Der Divisor darf nicht null sein.', 'Divides the first number by the second. The divisor must be nonzero.'],
  mod: ['Berechnet den Rest einer Division. Ein Rest ungleich null hat das Vorzeichen der ersten Zahl.', 'Returns the remainder of a division. A nonzero remainder has the sign of the first number.'],
  min: ['Gibt die kleinere der beiden Zahlen zurück.', 'Returns the smaller of the two numbers.'],
  max: ['Gibt die größere der beiden Zahlen zurück.', 'Returns the larger of the two numbers.'],
  abs: ['Gibt den Betrag einer Zahl zurück, also ihren Abstand von null.', 'Returns the absolute value of a number, its distance from zero.'],
  floor: ['Rundet auf die nächstkleinere ganze Zahl ab. Ganze Zahlen bleiben gleich.', 'Rounds down to an integer. Whole numbers stay the same.'],
  ceil: ['Rundet auf die nächstgrößere ganze Zahl auf. Ganze Zahlen bleiben gleich.', 'Rounds up to an integer. Whole numbers stay the same.'],
  round: ['Rundet zur nächsten ganzen Zahl. Genau in der Mitte gewinnt die größere Zahl, etwa −1 bei −1,5.', 'Rounds to the nearest integer. Ties go to the larger number, so −1.5 becomes −1.'],
  gt: ['Ist die erste Zahl größer als die zweite? Bei Gleichstand ist das Ergebnis false.', 'Is the first number greater than the second? Equal numbers give false.'],
  ge: ['Ist die erste Zahl größer als die zweite oder gleich groß?', 'Is the first number greater than or equal to the second?'],
  lt: ['Ist die erste Zahl kleiner als die zweite? Bei Gleichstand ist das Ergebnis false.', 'Is the first number less than the second? Equal numbers give false.'],
  le: ['Ist die erste Zahl kleiner als die zweite oder gleich groß?', 'Is the first number less than or equal to the second?'],
  eq: ['Prüft zwei Werte desselben Typs auf Gleichheit. Bei Listen zählen Länge, Werte und Reihenfolge.', 'Checks two values of the same type for equality. Lists must have the same elements in the same order.'],
  ne: ['Prüft zwei Werte desselben Typs auf Ungleichheit. Schon eine andere Reihenfolge macht Listen ungleich.', 'Checks whether two values of the same type differ. A change in element order can make lists unequal.'],
  and: ['Ergibt true, wenn beide Werte wahr sind. Ist der erste falsch, überspringt Kern den zweiten.', 'Returns true if both values are true. If the first is false, Kern skips the second.'],
  or: ['Ergibt true, wenn mindestens ein Wert wahr ist. Ist der erste wahr, überspringt Kern den zweiten.', 'Returns true if either value is true. If the first is true, Kern skips the second.'],
  not: ['Kehrt einen Wahrheitswert um. Aus true wird false und umgekehrt.', 'Inverts a boolean. True becomes false and vice versa.'],
  if: ['Wählt bei true den zweiten Wert, sonst den dritten. Kern berechnet nur den gewählten Zweig.', 'Selects the second value for true and the third for false. Kern evaluates only the selected branch.'],
  concat: ['Hängt den zweiten Text direkt an den ersten an. Leerzeichen bleiben erhalten.', 'Appends the second string to the first, preserving spaces.'],
  len: ['Zählt die Elemente einer Liste. Eine leere Liste hat die Länge 0.', 'Counts the items in a list. An empty list has length 0.'],
  at: ['Liest ein Element aus der Liste. Der erste Index ist 0.', 'Reads an item from the list. The first index is 0.'],
  sum: ['Addiert die Zahlen einer Liste. Eine leere Liste ergibt 0.', 'Adds the numbers in a list. An empty list gives 0.'],
  range: ['Erzeugt n ganze Zahlen ab 0. Der Wert n selbst bleibt außen vor.', 'Creates a list of n integers starting at 0 and ending just before n.'],
  call: ['Ruft eine lokale Funktion einmal auf. Hier zieht spend die Kosten vom Budget ab.', 'Calls a local function once. Here, spend subtracts the cost from the budget.'],
  map: ['Wendet eine Funktion auf jedes Element an. Hier prüft positive jede Zahl auf einen Wert über 0.', 'Applies a function to each item. Here, positive checks whether each number is greater than 0.'],
  filter: ['Behält alle Elemente, für die die Funktion true ergibt. Hier bleiben die positiven Zahlen in ihrer Reihenfolge.', 'Keeps items for which the function returns true. Here, positive numbers stay in their original order.'],
  fold: ['Verarbeitet die Liste von links nach rechts. Hier zieht spend jeden Betrag vom Restbudget ab.', 'Processes the list from left to right. Here, spend subtracts each cost from the remaining budget.'],
}

const names = groups.flatMap(([, , items]) => items)
for (const source of [ops, descriptions, programs]) {
  assert.deepEqual(Object.keys(source).sort(), [...names].sort(), 'Operation reference is incomplete')
}
for (const [name, program] of Object.entries(programs)) {
  assert.equal(program.let.result[0], name)
  const report = test(program)
  assert.ok(report.passed > 0 && !report.failed, name)
}

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

// Keep the full program readable and copyable even without scripting.
function source(program) {
  function format(value, indent) {
    const inline = JSON.stringify(value)
    if (inline.length + indent.length <= 34 || !value || typeof value !== 'object') return inline
    const pad = indent + '  '
    const array = Array.isArray(value)
    const lines = Object.entries(value).map(([key, v]) =>
      pad + (array ? '' : JSON.stringify(key) + ': ') + format(v, pad))
    return [array ? '[' : '{', lines.join(',\n'), indent + (array ? ']' : '}')].join('\n')
  }
  return escape(format(program, ''))
}

export function operations(en) {
  const t = (de, english) => en ? english : de
  const index = groups.map(([de, english, items]) => `
    <div class="op-group"><h3>${t(de, english)}</h3>
      <div>${items.map(name => `<a href="#${name}">${name}</a>`).join('')}</div>
    </div>`).join('')
  const entries = names.map(name => {
    const program = programs[name]
    return `
    <article id="${name}" aria-labelledby="name-${name}">
      <div class="op-intro">
        <h2 tabindex="-1" id="name-${name}">${name}</h2>
        <code>${ops[name].replace(' -> ', ' → ')}</code>
        <p>${escape(t(...descriptions[name]))}</p>
      </div>
      <details class="op-code">
        <summary><code>${escape(JSON.stringify(program.let.result))}</code><span>${t('Programm', 'Program')}</span></summary>
        <pre tabindex="0"><code>${source(program)}</code></pre>
      </details>
    </article>`
  }).join('')
  return `
<div class="eyebrow"><svg><use href="#nodes"/></svg>${t('Sprachreferenz', 'Language reference')} · Kern ${version}</div>
<h1>${t('Operationen', 'Operations')}</h1>
<p class="op-lead" hidden>${t('Wähle eine Operation und ändere die Eingaben direkt im Graphen.', 'Choose an operation and edit its inputs directly in the graph.')}</p>
<noscript><p>${t('Öffne das Programm für die Beispiele und Tests. Mit JavaScript kannst du die Eingaben im Graphen ändern.', 'Expand a program to see its examples and tests. Enable JavaScript to edit the inputs in the graph.')}</p></noscript>
<div class="op-layout">
  <aside>
    <button class="op-toggle" hidden aria-controls="op-list" aria-expanded="false">${t('Operation wählen', 'Choose operation')}</button>
    <div id="op-list">
      <label class="op-search" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <input type="search" aria-label="${t('Operation suchen', 'Search operations')}" placeholder="${t('Operation suchen', 'Search operations')}" autocomplete="off">
        <span role="status"></span>
      </label>
${index}
      <p class="op-empty" hidden>${t('Kein Treffer. Versuche „round“ oder „Liste“.', 'No matches. Try “round” or “list”.')}</p>
    </div>
  </aside>
  <div class="op-entries">${entries}
    <p class="op-note" hidden>${t('Kern berechnet das Ergebnis lokal im Browser.', 'Kern computes the result locally in your browser.')} <a href="${t('/editor.html', '/editor.html?lang=en')}">${t('Im Editor weiterarbeiten', 'Continue in editor')} →</a></p>
  </div>
</div>
<div class="op-demo" hidden>
  <div class="op-graph">
    <div class="op-inputs"></div>
    <svg class="op-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
    <div class="op-node" aria-hidden="true"></div>
    <div class="op-line"></div>
    <div class="op-output">
      <div>${t('Ergebnis', 'Result')}<small></small></div>
      <output></output>
    </div>
  </div>
  <div id="op-error" role="status"></div>
  <div class="op-tests">
    <div class="op-test-heading">
      <strong>${t('Testfälle', 'Test cases')}</strong>
      <button class="op-reset"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg>${t('Zurücksetzen', 'Reset')}</button>
    </div>
    <div class="op-presets"></div>
  </div>
</div>
<button class="op-copy" hidden><svg><use href="#copy"/></svg>${t('Programm kopieren', 'Copy program')}</button>
<div id="toast" role="status"></div>`
}
