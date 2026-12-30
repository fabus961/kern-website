import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { catalog, compile, load, parse, run } from '../dist/kern/kern.js'
import { evaluate } from '../dist/operation-input.js'

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
const programs = parse(read('src/operations.json'))
const examples = Object.entries(programs)
const inputs = data => Object.fromEntries(Object.entries(data).map(([key, value]) =>
  [key, typeof value === 'string' ? value : JSON.stringify(value)]))

for (const path of ['operationen', 'en/operations']) {
  test('Referenz · verlinkte Programme und Signaturen in /' + path + '/', () => {
    const html = read('dist/' + path + '/index.html')
    const articles = [...html.matchAll(/<article id="(\w+)"[^>]*>([\s\S]*?)<\/article>/g)]
    const { ops } = catalog()
    assert.deepEqual(articles.map(([, name]) => name).sort(), Object.keys(ops).sort())
    for (const [, name, article] of articles) {
      assert.ok(html.includes('href="#' + name + '"'))
      assert.ok(article.includes('<code>' + ops[name].replace(' -> ', ' → ') + '</code>'))
      const code = article.match(/<pre tabindex="0"><code>([^<]+)<\/code>/)[1]
      const p = parse(code.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&'))
      assert.deepEqual(p, programs[name])
      assert.equal(p.let.result[0], name)
      assert.ok(p.tests.length > 0)
    }
  })
}

test('Referenz · alle Testfälle als Quelle und über die Eingabefelder der Browser-VM', () => {
  for (const [name, program] of examples) {
    const vm = load(compile(program))
    for (const { in: input, out } of program.tests) {
      assert.deepEqual(run(program, input).out, out, name)
      assert.deepEqual(evaluate(vm, program.in, inputs(input)), { input, result: out.value }, name)
    }
  }
})

test('Referenz · Dezimalkomma, Leerzeichen, Listen und Fehler am richtigen Feld', () => {
  function attempt(name, changes) {
    const p = programs[name]
    return evaluate(load(compile(p)), p.in, { ...inputs(p.tests[0].in), ...changes })
  }
  assert.equal(attempt('round', { x: '-1,5' }).result, -1)
  assert.equal(attempt('concat', { left: '$x', right: ' ' }).result, '$x ')
  assert.equal(attempt('sum', { items: '[1, 2.5]' }).result, 3.5)
  assert.equal(attempt('fold', { costs: '[]' }).result, 100)
  for (const [name, field, raw, error] of [
    ['div', 'divisor', '0', 'ZERO'],
    ['mod', 'divisor', '0', 'ZERO'],
    ['range', 'n', '8193', 'RANGE'],
    ['at', 'index', '-1', 'INDEX'],
    ['round', 'x', '', 'num'],
    ['round', 'x', 'true', 'num'],
    ['round', 'x', '1e500', 'num'],
    ['sum', 'items', '[1,,2]', 'num[]'],
    ['sum', 'items', '[1,"2"]', 'num[]'],
    ['at', 'items', '[false]', 'str[]'],
    ['len', 'items', '["true"]', 'bool[]'],
  ]) assert.deepEqual(attempt(name, { [field]: raw }), { field, error }, name)
  assert.equal(attempt('mul', { a: '1e308', b: '10' }).error, 'VALUE')
})
