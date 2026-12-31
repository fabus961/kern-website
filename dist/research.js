const en = document.documentElement.lang === 'en'
export const t = (de, english) => (en ? english : de)
export const lab = document.querySelector('[data-study]')
export const study = lab.dataset.study
export const host = document.querySelector('#exercise')
export function node(tag, text, props = {}) {
  const element = document.createElement(tag)
  if (text) element.textContent = text
  return Object.assign(element, props)
}
export function show(title, ...children) {
  const heading = node('h2', title, { tabIndex: -1 })
  host.replaceChildren(heading, ...children)
  heading.focus()
}
export function form(caption, submit) {
  const group = node('form', null, { autocomplete: 'off' })
  const button = node('button', caption, { className: 'btn primary', type: 'submit' })
  const error = node('p', '', { role: 'alert', hidden: true })
  group.append(error, button)
  group.onsubmit = async (ev) => {
    ev.preventDefault()
    if (button.disabled) return
    error.hidden = true
    button.disabled = true
    try {
      await submit(Object.fromEntries(new FormData(group)), group)
    } catch (e) {
      error.hidden = false
      error.textContent = e.message
      error.tabIndex = -1
      error.focus()
    } finally {
      button.disabled = false
    }
  }
  return group
}
export function field(group, name, caption, options, extra = {}) {
  const label = node('label', caption)
  let input
  if (Array.isArray(options)) {
    input = node('select')
    input.add(new Option(t('Bitte auswählen', 'Choose an option'), ''))
    for (const [key, de, english] of options) input.add(new Option(t(de, english), key))
  } else {
    input = node('input', null, { type: options })
    if (options === 'number') Object.assign(input, { min: 0, max: 40320, step: 1 })
  }
  Object.assign(input, { name, required: true, ...extra })
  if (options === 'checkbox') label.prepend(input)
  else label.append(input)
  group.insertBefore(label, group.querySelector('[role=alert]'))
  return input
}
const none = ['none', 'Keines', 'None'],
  other = ['other', 'Sonstiges', 'Other']
export function questionnaire(done, connected = false) {
  const group = form(
    connected
      ? t('Testantwort speichern', 'Save test answer')
      : t('Beispiel auswerten', 'Review example'),
    async (data) => {
      for (const input of group.querySelectorAll('input[type=number]'))
        data[input.name] = input.valueAsNumber
      if (study === 'needs') {
        if (data.problem === 'none')
          Object.assign(data, { occurrences: 0, reworkMinutes: 0, consequence: 'none' })
        if (data.occurrences > data.changes)
          throw Error(
            t(
              'Das Problem kann höchstens einmal pro Änderung zählen.',
              'Count this problem at most once per change.',
            ),
          )
      }
      await done(data, group)
    },
  )
  const ask = (...args) => field(group, ...args)
  if (study === 'feedback') {
    ask('area', t('Was hast du ausprobiert?', 'What did you try?'), [
      ['editor', 'Editor', 'Editor'],
      ['guide', 'Anleitung', 'Guide'],
      ['playground', 'Playground', 'Playground'],
      ['language', 'Sprache', 'Language'],
    ])
    ask('clarity', t('War der nächste Schritt verständlich?', 'Was the next step clear?'), [
      ['clear', 'Ja', 'Yes'],
      ['partial', 'Teilweise', 'In part'],
      ['unclear', 'Nein', 'No'],
    ])
    ask('obstacle', t('Welches Hindernis war am größten?', 'What was the main obstacle?'), [
      none,
      ['navigation', 'Navigation', 'Navigation'],
      ['syntax', 'Schreibweise', 'Syntax'],
      ['tests', 'Testergebnisse', 'Test results'],
      ['accessibility', 'Barrierefreiheit', 'Accessibility'],
      other,
    ])
  } else {
    ask('tool', t('Wo lag die zuletzt geänderte Regel?', 'Where was the last rule you changed?'), [
      ['code', 'Programmcode', 'Code'],
      ['config', 'Einstellungen', 'Settings'],
      ['table', 'Tabelle', 'Table'],
      ['manual', 'Manueller Ablauf', 'Manual process'],
      other,
    ])
    const changes = ask(
      'changes',
      t(
        'Wie viele Regeländerungen gab es in vier Wochen?',
        'How many rule changes were there in four weeks?',
      ),
      'number',
      { max: 10000 },
    )
    const problem = ask(
      'problem',
      t('Welches Problem trat bei der letzten Änderung auf?', 'What went wrong with the last change?'),
      [
        none,
        ['dependencies', 'Abhängigkeiten', 'Dependencies'],
        ['boundary', 'Grenzwert', 'Boundary'],
        ['state', 'Gespeicherter Zustand', 'Saved state'],
        ['access', 'Zugriff', 'Access'],
        other,
      ],
    )
    const occurrences = ask(
      'occurrences',
      t('Bei wie vielen Änderungen trat dieses Problem auf?', 'How many changes had this problem?'),
      'number',
      { min: 1, max: 10000 },
    )
    const consequence = ask(
      'consequence',
      t('Was war die wichtigste Folge?', 'What was the main consequence?'),
      [
        ['none', 'Keine', 'None'],
        ['delay', 'Verzögerung', 'Delay'],
        ['wrong-result', 'Falsches Ergebnis', 'Wrong result'],
        ['lost-state', 'Zustand verloren', 'Lost state'],
        ['access', 'Falscher Zugriff', 'Incorrect access'],
        other,
      ],
    )
    ask(
      'reviewMinutes',
      t('Prüfzeit der letzten Änderung in Minuten', 'Minutes spent reviewing the last change'),
      'number',
    )
    const rework = ask('reworkMinutes', t('Nacharbeit in Minuten', 'Minutes of rework'), 'number')
    ask('source', t('Woher stammen die Zeitangaben?', 'How did you obtain these times?'), [
      ['observed', 'Gemessen', 'Measured'],
      ['estimated', 'Geschätzt', 'Estimated'],
    ])
    ask('alternative', t('Was hätte am ehesten geholfen?', 'What would have helped most?'), [
      ['tests', 'Weitere Tests', 'More tests'],
      ['config', 'Einstellungen', 'Settings'],
      ['review', 'Zweite Prüfung', 'Second review'],
      ['none', 'Nichts', 'Nothing'],
      other,
    ])
    function update() {
      for (const field of [occurrences, consequence, rework]) {
        field.parentNode.hidden = field.disabled = !problem.value || problem.value === 'none'
      }
      occurrences.max = changes.value || 10000
    }
    problem.onchange = changes.oninput = update
    update()
  }
  if (connected) show(t('Testantwort', 'Test response'), group)
  else host.replaceChildren(group)
}
function preview() {
  questionnaire((data, group) => {
    const dl = node('dl')
    for (const control of group.querySelectorAll('select,input')) {
      if (control.disabled) continue
      dl.append(
        node('dt', control.parentNode.firstChild.textContent),
        node('dd', control.selectedOptions?.[0]?.textContent ?? String(data[control.name])),
      )
    }
    const reset = node('button', t('Neues Beispiel', 'Try another example'), {
      className: 'btn',
      onclick: () => {
        preview()
        host.querySelector('select').focus()
      },
    })
    show(
      t('Dein Beispiel', 'Your example'),
      node('p', t('Nur in diesem Tab. Nichts wurde gesendet.', 'Only in this tab. Nothing was sent.')),
      dl,
      reset,
    )
  })
}
function practice() {
  const group = form(t('Entscheidung prüfen', 'Check decision'), ({ choice }) => {
    show(
      choice === 'reject'
        ? t('Grenzfehler erkannt', 'Boundary error spotted')
        : t('Der Gleichstand zählt', 'Equality matters'),
      node(
        'p',
        t(
          'Bei genau 50 MB teilen beide Vorschläge die Datei bereits auf. Gefordert ist mehr als 50 MB. Richtig wäre > oder gt.',
          'Both proposals split at exactly 50 MB. The rule says above 50 MB. Use > or gt instead.',
        ),
      ),
      node('button', t('Noch einmal', 'Retry'), {
        className: 'btn',
        onclick: () => {
          practice()
          host.querySelector('select').focus()
        },
      }),
    )
  })
  field(
    group,
    'choice',
    t(
      'Die Datei nur oberhalb von 50 MB teilen. Erfüllen beide Vorschläge die Regel?',
      'Split a file only above 50 MB. Do both proposals meet the rule?',
    ),
    [
      ['accept', 'Ja, freigeben', 'Yes, accept'],
      ['reject', 'Nein, ablehnen', 'No, reject'],
    ],
  )
  host.replaceChildren(node('pre', 'JavaScript   sizeMB >= 50\nKern         ["ge","$sizeMB",50]'), group)
}
if (lab.dataset.mode === 'preview') {
  if (study === 'review') practice()
  else if (study !== 'privacy') preview()
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
