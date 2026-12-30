import { editHere } from './editor-bridge.js'
import { parse, compile, load } from './kern/kern.js'
import { evaluate } from './operation-input.js'

const $ = selector => document.querySelector(selector)
const en = document.documentElement.lang === 'en'
const t = (de, english) => en ? english : de
const messages = {
  num: t('Gib eine Zahl ein, zum Beispiel 1,5.', 'Enter a number such as 1.5.'),
  'num[]': t('Gib eine Zahlenliste als JSON ein, etwa [1,2.5] oder [].', 'Enter a JSON number list such as [1,2.5] or [].'),
  'str[]': t('Setze Texte in doppelte Anführungszeichen, etwa ["A","B"].', 'Use double quotes for strings, as in ["A","B"].'),
  'bool[]': t('Gib Wahrheitswerte als Liste ein, etwa [true,false].', 'Enter a boolean list such as [true,false].'),
  ZERO: t('Wähle einen Divisor ungleich null.', 'Enter a nonzero divisor.'),
  RANGE: t('Gib eine ganze Zahl zwischen 0 und 8192 ein.', 'Enter an integer from 0 to 8192.'),
  INDEX: t('Fülle die Liste und wähle einen vorhandenen Index ab 0.', 'Use a nonempty list and choose an existing index starting at 0.'),
  VALUE: t('Ergebnis zu groß. Verkleinere die Eingaben.', 'Result too large. Try smaller inputs.'),
}
const links = [...document.querySelectorAll('.op-group a')]
const entries = new Map(links.map(link => [link.hash, document.getElementById(link.hash.slice(1))]))
const demo = $('.op-demo')
const copy = $('.op-copy')
const search = $('.op-search input')
const toggle = $('.op-toggle')
const mobile = matchMedia('(max-width: 840px)')
let active, program, vm, fields, currentInput
const openEditor = $('.op-note a')
editHere(openEditor, () => {
  if (currentInput) return { operation: active.id, input: currentInput }
  fields.find(field => field.getAttribute('aria-invalid') === 'true')?.focus()
  return null
})

function render() {
  const values = Object.fromEntries(fields.map(field => [field.name, field.value]))
  const { input, result, error, field } = evaluate(vm, program.in, values)
  currentInput = error ? null : input
  openEditor.setAttribute('aria-disabled', String(!!error))
  openEditor.href = '/editor.html?' + new URLSearchParams({ operation: active.id, lang: en ? 'en' : 'de' })
  for (const element of fields) {
    element.setAttribute('aria-invalid', element.name === field)
  }
  const output = $('.op-output output')
  // Keep individual numbers together when the list wraps onto several lines.
  const formatted = Array.isArray(result)
    ? '[' + result.map(item => JSON.stringify(item)).join(', ') + ']'
    : JSON.stringify(result)
  output.textContent = error ? '—' : formatted
  output.scrollTop = 0
  output.tabIndex = output.scrollHeight > output.clientHeight ? 0 : -1
  $('#op-error').textContent = error ? (messages[error] ?? messages.VALUE) : ''
  for (const [i, button] of [...$('.op-presets').children].entries()) {
    const expected = program.tests[i].in
    button.setAttribute('aria-pressed', !!input && fields.every(({ name }) =>
      JSON.stringify(input[name]) === JSON.stringify(expected[name])))
  }
}

function preset(index) {
  const input = program.tests[index].in
  for (const field of fields) {
    const value = input[field.name]
    field.value = typeof value === 'string' ? value : JSON.stringify(value)
  }
  render()
}

function makeField([name, type]) {
  const label = document.createElement('label')
  const field = document.createElement(type === 'bool' ? 'select' : 'input')
  if (type === 'bool') field.append(new Option('true'), new Option('false'))
  if (type === 'num') field.inputMode = 'decimal'
  field.name = name
  field.autocomplete = 'off'
  field.spellcheck = false
  field.setAttribute('aria-describedby', 'op-error')
  const hint = document.createElement('small')
  hint.textContent = type
  label.append('$' + name, hint, field)
  $('.op-inputs').append(label)
  return field
}

function show(entry) {
  if (entry === active) return
  const p = parse(entry.querySelector('pre code').textContent)
  vm = load(compile(p))
  program = p
  active = entry
  for (const article of entries.values()) article.hidden = article !== active
  const selected = links.find(link => entries.get(link.hash) === active)
  $('.op-group [aria-current]')?.removeAttribute('aria-current')
  selected.setAttribute('aria-current', 'location')
  if (selected.hidden || mobile.matches) {
    search.value = ''
    filter()
  }
  $('#language').hash = active.id
  active.querySelector('details').before(demo)
  active.querySelector('.op-intro').append(copy)
  $('.op-inputs').replaceChildren()
  fields = Object.entries(p.in).map(makeField)
  $('.op-node').textContent = active.id
  $('.op-output small').textContent = vm.check().outputs.value
  // Each wire starts at the centre of one equal-height input, including the gaps.
  const paths = { 1: [50], 2: [22, 78], 3: [14, 50, 86] }
  $('.op-lines').replaceChildren(...paths[fields.length].map(y => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', `M0 ${y} C55 ${y} 45 50 100 50`)
    return path
  }))
  $('.op-presets').replaceChildren(...p.tests.map((test, index) => {
    const button = document.createElement('button')
    const values = fields.map(({ name }) => JSON.stringify(test.in[name])).join(', ')
    const arrow = document.createElement('span')
    arrow.textContent = ' → '
    button.append(values, arrow, JSON.stringify(test.out.value))
    button.onclick = () => preset(index)
    return button
  }))
  preset(0)
}

function filter() {
  const query = search.value.trim().toLowerCase()
  const exact = entries.has('#' + query)
  for (const link of links) {
    const group = link.closest('.op-group').querySelector('h3')
    const intro = entries.get(link.hash).querySelector('.op-intro')
    const text = [group, ...intro.querySelectorAll('h2, code, p')].map(el => el.textContent).join(' ')
    link.hidden = exact ? link.textContent !== query : !text.toLowerCase().includes(query)
  }
  for (const group of document.querySelectorAll('.op-group')) {
    group.hidden = !group.querySelector('a:not([hidden])')
  }
  const count = links.filter(link => !link.hidden).length
  $('.op-search span').textContent = count + '/' + links.length
  $('.op-empty').hidden = count !== 0
}

function menu(open) {
  toggle.hidden = !mobile.matches
  toggle.setAttribute('aria-expanded', open)
  $('#op-list').hidden = mobile.matches && !open
  if (open) search.focus()
}

function select(link) {
  if (location.hash !== link.hash) history.pushState(null, '', link.hash)
  show(entries.get(link.hash))
  menu(false)
  active.querySelector('h2').focus({ preventScroll: true })
  if (active.getBoundingClientRect().top < $('header').offsetHeight) {
    active.scrollIntoView({ block: 'start' })
  }
}

for (const link of links) {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    event.preventDefault()
    select(link)
  }
}
search.oninput = filter
search.onkeydown = event => {
  if (event.key === 'Enter') {
    const match = links.find(link => !link.hidden)
    if (match) select(match)
  }
}
toggle.onclick = () => menu(toggle.getAttribute('aria-expanded') !== 'true')
$('aside').onkeydown = event => {
  if (event.key === 'Escape' && mobile.matches && !search.value) {
    menu(false)
    toggle.focus()
  }
}
mobile.onchange = () => menu(false)
$('.op-inputs').oninput = render
$('.op-reset').onclick = () => preset(0)
let timer
copy.onclick = async () => {
  const code = active.querySelector('pre code')
  try {
    await navigator.clipboard.writeText(code.textContent)
    $('#toast').textContent = t('Programm kopiert', 'Program copied')
  } catch {
    code.closest('details').open = true
    const range = document.createRange()
    range.selectNodeContents(code)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(range)
    $('#toast').textContent = t('Markiert. Mit Strg+C oder ⌘C kopieren.', 'Selected. Use Ctrl+C or ⌘C to copy.')
  }
  clearTimeout(timer)
  timer = setTimeout(() => { $('#toast').textContent = '' }, 2600)
}

function followHash() {
  if (active && location.hash === '#main') return
  show(entries.get(location.hash) ?? entries.get('#gt'))
  menu(false)
}
window.addEventListener('hashchange', followHash)
followHash()
filter()
for (const element of [demo, copy, $('.op-lead'), $('.op-search'), $('.op-note')]) element.hidden = false
