import { programs, readInput, previewPatch } from './playground.js'
import { version } from './kern/data.js'

const $ = (selector) => document.querySelector(selector)
const all = (selector) => Array.from(document.querySelectorAll(selector))
let english = new URL(location.href).searchParams.get('lang') === 'en'
const t = (de, en) => (english ? en : de)
const ui = {
  upload: {
    label: ['Dateigröße', 'File size'],
    unit: 'MB',
    quick: ['0', '50', '51', '127'],
    hint: [
      'Über 50 MB teilt Kern die Datei in 10-MB-Blöcke. Leere Dateien werden abgelehnt.',
      'Kern splits files over 50 MB into 10 MB chunks and rejects empty files.',
    ],
  },
  batch: {
    label: ['Dateigrößen', 'File sizes'],
    unit: 'MB',
    quick: ['[]', '9,10,11', '15,30,101'],
    hint: [
      'Trenne Größen mit Kommas. Kern zählt die 10-MB-Blöcke für jede Datei und bildet die Summe.',
      'Separate sizes with commas. Kern counts 10 MB chunks per file and adds them up.',
    ],
  },
  monitor: {
    label: ['Warnschwelle', 'Alert threshold'],
    unit: 'ms',
    quick: ['200', '239', '240', '300'],
    hint: [
      'Eine Warnung erscheint, wenn der Mittelwert aus 180, 240 und 300 ms die Schwelle übersteigt.',
      'An alert is triggered if the average of 180, 240 and 300 ms exceeds this threshold.',
    ],
  },
}
let name = 'upload',
  view = 'code',
  op = 'ge',
  result = null,
  source = ''
const field = $('#field'),
  slider = $('#slider'),
  pane = $('#source')
const compact = (object) => JSON.stringify(object)
function pretty(object, depth = 0) {
  if (!object || typeof object !== 'object' || !Object.keys(object).length) return compact(object)
  const array = Array.isArray(object)
  if (array && compact(object).length < 61) return compact(object)
  const spaces = '  '.repeat(depth)
  const body = Object.entries(object).map(
    ([key, value]) => spaces + '  ' + (array ? '' : compact(key) + ': ') + pretty(value, depth + 1),
  )
  return (array ? '[' : '{') + '\n' + body.join(',\n') + '\n' + spaces + (array ? ']' : '}')
}
// Use text nodes for every program token, including user-controlled values.
function showSource() {
  const { p, bytes } = programs[name]
  if (view === 'code') source = pretty(p)
  if (view === 'trace')
    source = result
      ? result.trace
          .map(({ id, op, value }) => id.padEnd(14) + '  ' + op.padEnd(7) + ' ' + compact(value))
          .join('\n')
      : t('Eingabe prüfen', 'Check input')
  if (view === 'bytes') {
    const lines = []
    for (let i = 0; i < bytes.length; i += 12) {
      const hex = [...bytes.slice(i, i + 12)].map((b) => b.toString(16).padStart(2, '0')).join(' ')
      lines.push(i.toString(16).padStart(4, '0') + '    ' + hex)
    }
    source = lines.join('\n')
  }
  const rows = source.split('\n').map((line, i) => {
    const row = document.createElement('div')
    row.dataset.line = i + 1
    if (view === 'code') {
      const tokens = line.split(/("(?:[^"\\]|\\.)*"|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?)/g)
      tokens.forEach((value, k) => {
        if (k % 2 === 0) {
          row.append(value)
          return
        }
        const span = document.createElement('span')
        span.className = tokens[k + 1]?.startsWith(':')
          ? 'key'
          : value.startsWith('"$')
            ? 'ref'
            : value.startsWith('"')
              ? 'str'
              : 'num'
        span.textContent = value
        row.append(span)
      })
    } else row.textContent = line
    return row
  })
  pane.replaceChildren(...rows)
  pane.scrollTo(0, 0)
  all('[data-view]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.view === view))
}

function execute() {
  const { vm, mock } = programs[name]
  const output = $('#output')
  const steps = $('#steps')
  let input
  try {
    input = readInput(name, field.value)
  } catch {
    input = null
  }
  field.setAttribute('aria-invalid', !input)
  output.classList.toggle('error', !input)
  result = null
  if (!input) {
    output.textContent =
      name === 'batch'
        ? t(
            'Gib bis zu 32 Zahlen mit Komma als Trennzeichen ein, z. B. 9,10,11. Nutze einen Punkt für Dezimalstellen.',
            'Enter up to 32 comma-separated numbers, e.g. 9,10,11. Use a decimal point for fractions.',
          )
        : t(
            'Gib eine Zahl zwischen −1.000.000.000 und 1.000.000.000 ein.',
            'Enter a number between −1,000,000,000 and 1,000,000,000.',
          )
    steps.textContent = ''
  } else {
    result = vm.run(input, { mock, trace: true })
    if (!slider.hidden) slider.value = Object.values(input)[0]
    steps.textContent = result.steps + t(' Schritte', ' steps')
    output.textContent = Object.entries(result.out)
      .map(([k, v]) => k + ' = ' + compact(v))
      .join('\n')
  }
  all('[data-value]').forEach((button) =>
    button.setAttribute('aria-pressed', button.dataset.value === field.value.replaceAll(' ', '')),
  )
  if (view === 'trace') showSource()
}
function selectExample(reset = true) {
  const { report, bytes, input } = programs[name],
    config = ui[name]
  all('[data-example]').forEach((button) =>
    button.setAttribute('aria-pressed', button.dataset.example === name),
  )
  $('[data-view=code]').textContent = name + '.kern.json'
  $('#field-label').textContent = t(...config.label)
  $('#unit').textContent = config.unit
  $('#hint').textContent = t(...config.hint)
  $('#tests').textContent = '✓ ' + report.passed + '/' + report.results.length + ' Tests'
  $('#bytes').textContent = bytes.length + ' B Bytecode'
  slider.hidden = name === 'batch'
  field.inputMode = slider.hidden ? 'text' : 'decimal'
  if (reset) {
    const value = Object.values(input)[0]
    field.value = Array.isArray(value) ? value.join(', ') : value
  }
  $('#presets').replaceChildren(
    ...config.quick.map((value) => {
      const button = document.createElement('button')
      button.dataset.value = value
      button.textContent = value
      button.onclick = () => {
        field.value = value
        execute()
      }
      return button
    }),
  )
  execute()
  if (view !== 'trace') showSource()
}
function renderPatch() {
  const { was, set, accepted, report } = previewPatch(op)
  all('[data-patch]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.patch === op))
  $('#old').textContent = '− "chunked": ' + compact(was)
  $('#new').textContent = '+ "chunked": ' + compact(set)
  const verdict = $('#verdict')
  verdict.classList.toggle('error', !accepted)
  verdict.textContent = accepted
    ? t(
        'Angenommen. Alle ' +
          report.passed +
          ' Tests bestehen. 50 < Größe ist dieselbe Bedingung wie Größe > 50.',
        'Accepted. All ' + report.passed + ' tests pass. 50 < size is equivalent to size > 50.',
      )
    : t(
        'Abgelehnt. Bei genau 50 MB würde die Datei in fünf Blöcke aufgeteilt. Der Test erwartet einen direkten Upload.',
        'Rejected. At exactly 50 MB the file would be split into five parts. The test expects a direct upload.',
      )
}

field.oninput = execute
slider.oninput = () => {
  field.value = slider.value
  execute()
}
$('#reset').onclick = () => selectExample()
all('[data-example]').forEach(
  (button) =>
    (button.onclick = () => {
      name = button.dataset.example
      selectExample()
    }),
)
all('[data-view]').forEach(
  (button) =>
    (button.onclick = () => {
      view = button.dataset.view
      showSource()
    }),
)
all('[data-patch]').forEach(
  (button) =>
    (button.onclick = () => {
      op = button.dataset.patch
      renderPatch()
    }),
)

let messageTimer
all('[data-copy]').forEach((button) => {
  button.onclick = async () => {
    const text = button.dataset.copy === 'source' ? source : $('.clone code').textContent
    try {
      await navigator.clipboard.writeText(text)
      $('#toast').textContent = t('Kopiert', 'Copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(button.dataset.copy === 'source' ? pane : $('.clone code'))
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
      $('#toast').textContent = t(
        'Markiert. Mit Strg+C oder ⌘C kopieren.',
        'Selected. Use Ctrl+C or ⌘C to copy.',
      )
    }
    clearTimeout(messageTimer)
    messageTimer = setTimeout(() => {
      $('#toast').textContent = ''
    }, 2600)
  }
})
const menu = $('#toggle')
function openMenu(open) {
  menu.setAttribute('aria-expanded', open)
  $('#navigation').classList.toggle('open', open)
  $('#toggle use').setAttribute('href', open ? '#close' : '#menu')
}
menu.onclick = () => openMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    openMenu(false)
    menu.focus()
  }
})
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) openMenu(false)
})
document.addEventListener('focusin', (event) => {
  if (!event.target.closest('header')) openMenu(false)
})
const nav = all('nav a')
function updateNav() {
  const above = nav.filter((link) => $(link.hash).getBoundingClientRect().top <= window.innerHeight * 0.32)
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4
  const active = bottom ? nav.at(-1) : (above.at(-1) ?? nav[0])
  nav.forEach((link) =>
    link === active ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'),
  )
}
window.addEventListener('scroll', updateNav, { passive: true })
window.addEventListener('resize', updateNav)
const title = document.title
const translations = all('[data-en]').map((el) => [el, el.textContent])
const labels = all('[data-label]').map((el) => [el, el.getAttribute('aria-label')])
function renderLanguage(first = false) {
  document.documentElement.lang = t('de', 'en')
  document.title = t(title, 'Kern — A programming language for AI agents')
  translations.forEach(([el, de]) => (el.textContent = t(de, el.dataset.en)))
  labels.forEach(([el, de]) => el.setAttribute('aria-label', t(de, el.dataset.label)))
  $('#language span').textContent = t('DE', 'EN')
  $('#language').title = t('English', 'Deutsch')
  $('#language').setAttribute('aria-label', t('Switch to English', 'Auf Deutsch umschalten'))
  selectExample(first)
  renderPatch()
  updateNav()
}
$('#language').onclick = () => {
  english = !english
  const url = new URL(location.href)
  if (english) url.searchParams.set('lang', 'en')
  else url.searchParams.delete('lang')
  history.replaceState(null, '', url)
  renderLanguage()
}
$('#version').textContent = 'v' + version
renderLanguage(true)
