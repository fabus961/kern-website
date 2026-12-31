import { quote } from './kern/vault-cost.js'
import { editHere } from './editor-bridge.js'
import { programs, readInput, validField, flowValues, previewPatch } from './playground.js'

const $ = (selector) => document.querySelector(selector)
const all = (selector) => Array.from(document.querySelectorAll(selector))
const english = document.documentElement.lang === 'en'
const language = $('#language')
// Keep old ?lang=en bookmarks working. New language links work without JavaScript.
if (!english && new URL(location.href).searchParams.get('lang') === 'en') {
  location.replace(language.pathname + location.hash)
}
function updateLanguageLink() {
  language.hash = location.hash
}
window.addEventListener('hashchange', updateLanguageLink)
updateLanguageLink()
const t = (de, en) => (english ? en : de)
const ui = {
  stock: {
    question: t(
      'Wie viele Kartons muss der Laden nachbestellen?',
      'How many cartons should the shop order?',
    ),
    hint: [
      'Reservierte Ware geht vom Bestand ab, zugesagte Lieferungen kommen dazu. Der Großhändler liefert nur ganze Kartons mit je 12 Stück.',
      'Subtract reservations and add confirmed deliveries. The supplier ships only full cartons of 12 units.',
    ],
    fields: {
      onHand: t('Auf Lager', 'On hand'),
      reserved: t('Reserviert', 'Reserved'),
      incoming: t('Im Zulauf', 'Incoming'),
      target: t('Sollbestand', 'Target stock'),
    },
    presets: [
      [0, t('Normalfall', 'Typical order')],
      [1, t('Ziel erreicht', 'At target')],
      [2, t('1 fehlt', 'One short')],
    ],
    flow: ['netStock', 'shortfall', 'cartons'],
    decision: ({ cartons, orderUnits }) =>
      orderUnits
        ? t(
            cartons + (cartons === 1 ? ' Karton' : ' Kartons') + ' bestellen (' + orderUnits + ' Stück)',
            'Order ' +
              cartons +
              (cartons === 1 ? ' carton' : ' cartons') +
              ' (' +
              orderUnits +
              ' units)',
          )
        : t('Keine Nachbestellung nötig', 'No order needed'),
  },
  support: {
    question: t('Wer übernimmt die Störung?', 'Who should handle the incident?'),
    hint: [
      'Bei mindestens 10 Betroffenen ohne Ausweichlösung übernimmt die Rufbereitschaft. Sonst geht das Ticket nach 30 Minuten vom Support an die Teamleitung.',
      'Page the on-call engineer when at least 10 customers have no workaround. Otherwise, support handles the ticket until the team lead takes over at 30 minutes.',
    ],
    fields: {
      affected: t('Betroffene Kunden', 'Customers affected'),
      minutes: t('Wartezeit (Min.)', 'Wait time (min)'),
      workaround: t('Ausweichlösung verfügbar', 'Workaround available'),
    },
    presets: [
      [0, t('Ausfall', 'Outage')],
      [1, t('Mit Lösung', 'Workaround')],
      [3, t('9 Kunden', '9 customers')],
    ],
    flow: ['affected', 'pageOnCall', 'queue'],
    decision: ({ queue }) =>
      ({
        onCall: t('Rufbereitschaft alarmieren', 'Page the on-call engineer'),
        teamLead: t('An die Teamleitung übergeben', 'Escalate to the team lead'),
        support: t('Beim Support belassen', 'Keep with support'),
      })[queue],
  },
  upload: {
    question: t(
      'Kann die Datei in einem Stück hochgeladen werden?',
      'Can the file upload in one piece?',
    ),
    flow: ['sizeMB', 'chunked', 'mode'],
    label: ['Dateigröße', 'File size'],
    unit: 'MB',
    quick: ['0', '50', t('50,25', '50.25'), '51', '127'],
    hint: [
      'Über 50 MB teilt Kern die Datei in 10-MB-Blöcke. Leere Dateien werden abgelehnt.',
      'Kern splits files over 50 MB into 10 MB chunks and rejects empty files.',
    ],
  },
  batch: {
    question: t('Wie viele Blöcke braucht die Datensicherung?', 'How many chunks does the backup need?'),
    flow: ['sizes', 'parts', 'total'],
    label: ['Dateigrößen', 'File sizes'],
    unit: 'MB',
    quick: ['[]', '9,10,11', '15,30,101'],
    hint: [
      'Trenne Größen mit Kommas. Kern zählt die 10-MB-Blöcke für jede Datei und bildet die Summe.',
      'Separate sizes with commas. Kern counts 10 MB chunks per file and adds them up.',
    ],
  },
  monitor: {
    question: t(
      'Soll der API-Monitor eine Warnung auslösen?',
      'Should the API monitor trigger an alert?',
    ),
    flow: ['averageMs', 'slow', 'alert'],
    label: ['Warnschwelle', 'Alert threshold'],
    unit: 'ms',
    quick: ['200', '239', '240', '300'],
    hint: [
      'Eine Warnung erscheint, wenn der Mittelwert aus 180, 240 und 300 ms die Schwelle übersteigt.',
      'An alert is triggered if the average of 180, 240 and 300 ms exceeds this threshold.',
    ],
  },
}
const requested = new URL(location.href).searchParams.get('example')
let name = Object.hasOwn(ui, requested) ? requested : 'stock',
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
  all('[data-view]').forEach((button) =>
    button.setAttribute('aria-pressed', button.dataset.view === view),
  )
}

function currentInput() {
  if (!ui[name].fields) return readInput(name, field.value)
  const raw = {}
  for (const control of all('#inputs input')) {
    const value = control.type === 'checkbox' ? control.checked : control.value
    raw[control.name] = value
    const type = programs[name].types.inputs[control.name]
    control.setAttribute('aria-invalid', String(!validField(type, value)))
  }
  return readInput(name, raw)
}
function setFields(values) {
  for (const control of all('#inputs input')) {
    if (control.type === 'checkbox') control.checked = values[control.name]
    else control.value = values[control.name]
  }
}
function createFields(labels) {
  const panel = $('#inputs')
  panel.replaceChildren()
  if (!labels) return
  for (const [id, text] of Object.entries(labels)) {
    const label = document.createElement('label')
    const control = document.createElement('input')
    control.name = id
    control.autocomplete = 'off'
    control.setAttribute('aria-describedby', 'hint output')
    if (programs[name].types.inputs[id] === 'bool') {
      control.type = 'checkbox'
      label.className = 'flag'
      label.append(control, text)
    } else {
      control.inputMode = 'numeric'
      label.append(text, control)
    }
    control.oninput = execute
    panel.append(label)
  }
}
function renderFlow(input) {
  const flow = $('#flow')
  flow.replaceChildren()
  const sample = programs[name]
  const ids = ui[name].flow
  const steps = input
    ? flowValues(sample, input, result, ids)
    : ids.map((id) => ({ id, type: sample.types.inputs[id] ?? sample.types.nodes[id].type }))
  for (const { id, type, value } of steps) {
    const step = document.createElement('li')
    const label = document.createElement('code')
    const badge = document.createElement('span')
    const output = document.createElement('strong')
    label.textContent = id
    badge.textContent = type
    badge.title = {
      num: t('Zahl', 'Number'),
      bool: t('Wahrheitswert', 'Boolean'),
      str: t('Text', 'String'),
      'num[]': t('Liste von Zahlen', 'List of numbers'),
    }[type]
    output.textContent = input ? compact(value) : '—'
    step.append(label, badge, output)
    flow.append(step)
  }
}

function execute() {
  const { vm, mock } = programs[name]
  const output = $('#output')
  const steps = $('#steps')
  let input
  try {
    input = currentInput()
  } catch {
    input = null
  }
  field.setAttribute('aria-invalid', String(!ui[name].fields && !input))
  $('#continue').setAttribute('aria-disabled', String(!input))
  $('#continue').href =
    '/editor.html?' + new URLSearchParams({ example: name, lang: english ? 'en' : 'de' })
  output.classList.toggle('error', !input)
  result = null
  $('#decision').textContent = ''
  if (!input) {
    output.textContent = ui[name].fields
      ? t(
          'Gib ganze Zahlen von 0 bis 1.000.000.000 ein.',
          'Enter whole numbers between 0 and 1,000,000,000.',
        )
      : name === 'batch'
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
    $('#decision').textContent = ui[name].decision?.(result.out) ?? ''
    if (!slider.hidden) slider.value = Object.values(input)[0]
    steps.textContent = result.steps + t(' Schritte', ' steps')
    output.textContent = Object.entries(result.out)
      .map(([k, v]) => k + ' = ' + compact(v))
      .join('\n')
  }
  renderFlow(input)
  const selected = ui[name].fields ? compact(input) : field.value.replaceAll(' ', '')
  all('[data-value]').forEach((button) =>
    button.setAttribute('aria-pressed', button.dataset.value === selected),
  )
  if (view === 'trace') showSource()
}
function selectExample() {
  const { report, bytes, input } = programs[name],
    config = ui[name]
  all('[data-example]').forEach((button) =>
    button.setAttribute('aria-pressed', button.dataset.example === name),
  )
  $('[data-view=code]').textContent = name + '.kern.json'
  $('#question').textContent = config.question
  $('#field-label').hidden = !!config.fields
  $('#multi-title').hidden = !config.fields
  $('#field-label').textContent = config.fields ? '' : t(...config.label)
  $('#unit').textContent = config.unit ?? ''
  $('.input-line').hidden = !!config.fields
  createFields(config.fields)
  const url = new URL(language.href)
  if (name !== 'stock') url.searchParams.set('example', name)
  else url.searchParams.delete('example')
  language.href = url.href
  $('#hint').textContent = t(...config.hint)
  $('#tests').textContent = '✓ ' + report.passed + '/' + report.results.length + ' Tests'
  $('#bytes').textContent = bytes.length + ' B Bytecode'
  slider.hidden = !!config.fields || name === 'batch'
  slider.step = name === 'upload' ? '0.25' : '1'
  field.inputMode = slider.hidden ? 'text' : 'decimal'
  if (config.fields) setFields(input)
  else {
    const value = Object.values(input)[0]
    field.value = Array.isArray(value) ? value.join(', ') : value
  }
  $('#presets').replaceChildren(
    ...(config.presets || config.quick).map((preset) => {
      const button = document.createElement('button')
      const [index, label] = config.fields ? preset : [null, preset]
      const values = config.fields ? programs[name].p.tests[index].in : label
      button.dataset.value = config.fields ? compact(values) : label
      button.textContent = label
      button.onclick = () => {
        if (config.fields) setFields(values)
        else field.value = values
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
  $('#try-patch').href =
    '/editor.html?' + new URLSearchParams({ example: 'upload', patch: op, lang: english ? 'en' : 'de' })
  $('#ledger-editor').href = $('#try-patch').href
  const proposed = { ge: 'sizeMB ≥ 50', shift: 'sizeMB > 50.5', lt: '50 < sizeMB' }[op]
  const status = $('#ledger-status')
  status.classList.toggle('failed', !accepted)
  status.textContent = (accepted ? t('Bestanden', 'Passed') : t('Abgelehnt', 'Rejected')) +
    ' · ' + report.passed + '/' + (report.passed + report.failed) + ' Tests'
  $('#ledger-proposal').textContent = proposed
  $('#ledger-current').textContent = accepted ? proposed : 'sizeMB > 50'
  all('[data-patch]').forEach((button) =>
    button.setAttribute('aria-pressed', button.dataset.patch === op),
  )
  $('#old').textContent = '− "chunked": ' + compact(was)
  $('#new').textContent = '+ "chunked": ' + compact(set)
  const verdict = $('#verdict')
  verdict.classList.toggle('error', !accepted)
  if (op === 'shift' && !accepted) {
    verdict.textContent = t(
      'Abgelehnt. Bei 50,25 MB bliebe die Datei in einem Teil. Der Test erwartet sechs Blöcke.',
      'Rejected. At 50.25 MB the file would stay in one piece. The test expects six parts.',
    )
    return
  }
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

editHere($('#continue'), () => {
  try {
    return { example: name, input: currentInput() }
  } catch {
    execute()
    $('#playground input[aria-invalid=true]')?.focus()
    return null
  }
})
editHere($('#ledger-editor'), () => ({ example: 'upload', patch: op }))
editHere($('#try-patch'), () => ({ example: 'upload', patch: op }))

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
      const url = new URL(location.href)
      url.searchParams.set('example', name)
      history.replaceState(null, '', url)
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
    const element = button.dataset.copy === 'source' ? pane : button.querySelector('code')
    const text = button.dataset.copy === 'source' ? source : element.textContent
    try {
      await navigator.clipboard.writeText(text)
      $('#toast').textContent = t('Kopiert', 'Copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(element)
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
  // The navigation precedes the trigger in the desktop tab order.
  if (open) $('#navigation a').focus({ preventScroll: true })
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
  if (!event.target.closest('#navigation, #toggle')) openMenu(false)
})
window.matchMedia('(max-width: 840px)').addEventListener('change', () => openMenu(false))
const nav = all('nav a[href^="#"]')
function updateNav() {
  const above = nav.filter(
    (link) => $(link.hash).getBoundingClientRect().top <= window.innerHeight * 0.32,
  )
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4
  const active = bottom ? nav.at(-1) : (above.at(-1) ?? nav[0])
  nav.forEach((link) =>
    link === active
      ? link.setAttribute('aria-current', 'location')
      : link.removeAttribute('aria-current'),
  )
}
window.addEventListener('scroll', updateNav, { passive: true })
window.addEventListener('resize', updateNav)
selectExample()
renderPatch()
updateNav()

// The same microdollar calculation runs in the CLI. This example never
// accepts a destination, archive, credential or approval.
function priceArchives() {
  const count = $('#vault-count').valueAsNumber
  const days = $('#vault-days').valueAsNumber
  const bytes = $('#vault-size').valueAsNumber * 1024
  const rows = all('#vault .vault-row')
  let invalid = false
  function flag(input, bad) {
    input.setAttribute('aria-invalid', String(bad))
    invalid ||= bad
  }
  for (const input of all('#vault input[type="number"]')) flag(input, !input.validity.valid)
  const tariffs = all('#vault fieldset').map((field, i) => {
    const rates = {}
    for (const input of field.querySelectorAll('input')) {
      const rate = input.value.replace(',', '.')
      const key = input.dataset.rate
      const zero = key === 'transferGib' || (i === 0 && key === 'retrievalGib')
      flag(input, !/^(0|[1-9]\d{0,3})(\.\d{1,6})?$/.test(rate) || (!zero && Number(rate) === 0))
      rates[key] = rate
    }
    return rates
  })
  $('#vault-error').hidden = !invalid
  for (const row of rows) row.hidden = invalid
  if (invalid) return
  const locale = english ? 'en-US' : 'de-DE'
  const format = (n, digits) => n.toLocaleString(locale, { maximumFractionDigits: digits })
  const created = '2026-01-01'
  const retainUntil = new Date(Date.parse(created) + days * 86400000).toISOString().slice(0, 10)
  const quotes = tariffs.map((rates, i) =>
    quote({
      region: 'us-east-1', bucket: 'example-archive', prefix: 'example', owner: '123456789012',
      retainUntil, storageClass: i ? 'GLACIER_IR' : 'STANDARD',
      rates, maxBytes: 134217728, maxUsd: '9999999',
    }, bytes, created),
  )
  const highest = Math.max(...quotes.map(q => Number(q.estimatedUsd)))
  for (const [i, row] of rows.entries()) {
    const { estimatedUsd, billedBytes, billedDays } = quotes[i]
    const total = Number(estimatedUsd) * count
    row.querySelector('strong').textContent = format(total, 6) + ' USD'
    row.querySelector('rect').setAttribute('width', Number(estimatedUsd) / highest * 100 + '%')
    const kib = count * billedBytes / 1024
    const unit = kib < 1024 ? ' KiB' : kib < 1048576 ? ' MiB' : ' GiB'
    const size = kib < 1024 ? kib : kib < 1048576 ? kib / 1024 : kib / 1048576
    const duration = english ? billedDays === 1 ? ' day' : ' days' : billedDays === 1 ? ' Tag' : ' Tage'
    row.querySelector('small').textContent = format(size, 3) + unit + ' × ' + format(billedDays, 0) +
      duration + (english ? ' + 1 day buffer' : ' + 1 Tag Puffer')
  }
}
$('#vault').addEventListener('input', priceArchives)
priceArchives()
