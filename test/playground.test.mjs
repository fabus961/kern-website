import test from 'node:test'
import assert from 'node:assert/strict'
import { flowValues, previewPatch, programs, readInput } from '../dist/playground.js'

test('Playground · Eingaben mit Dezimalpunkt oder Komma und leerer Liste', () => {
  assert.deepEqual(readInput('upload', '50,1'), { sizeMB: 50.1 })
  assert.deepEqual(readInput('monitor', '239.9'), { thresholdMs: 239.9 })
  assert.deepEqual(readInput('batch', '0, -1.5, 50.1'), { sizes: [0, -1.5, 50.1] })
  assert.deepEqual(readInput('batch', '[]'), { sizes: [] })
  for (const raw of [
    '',
    ' ',
    'Infinity',
    '0xFF',
    '20 MB',
    '1e100',
    '1000000001',
    '1,',
    '1,,3',
    Array(33).fill(1).join(','),
  ]) {
    assert.throws(() => readInput('batch', raw))
  }
})

test('Playground · Originalprogramm bleibt nach allen drei Patch-Varianten erhalten', () => {
  const { p } = programs.upload
  const initial = structuredClone(p)
  const wrong = previewPatch('ge')
  assert.equal(wrong.accepted, false)
  assert.equal(wrong.report.failed, 1)
  assert.equal(wrong.report.results[2].ok, false)
  const shifted = previewPatch('shift')
  assert.equal(shifted.accepted, false)
  assert.equal(shifted.report.failed, 1)
  assert.equal(shifted.report.results[3].ok, false)
  assert.equal(p.tests[3].in.sizeMB, 50.25)
  assert.throws(() => previewPatch('other'), TypeError)
  const same = previewPatch('lt')
  assert.equal(same.accepted, true)
  assert.equal(same.report.passed, 6)
  assert.deepEqual(p, initial)
})

test('Playground · angezeigte Werte stammen aus der VM und dem Trace', () => {
  for (const [name, program] of Object.entries(programs)) {
    assert.equal(program.report.failed, 0)
    const raw =
      Object.keys(program.input).length > 1
        ? Object.fromEntries(
            Object.entries(program.input).map(([k, v]) => [k, typeof v === 'boolean' ? v : String(v)]),
          )
        : String(Object.values(program.input)[0])
    const input = readInput(name, raw)
    assert.deepEqual(input, program.input)
    const { out, trace } = program.vm.run(input, { mock: program.mock, trace: true })
    for (const [key, value] of Object.entries(out)) {
      assert.deepEqual(trace.find((row) => row.id === program.p.out[key].slice(1)).value, value)
    }
  }
})

test('Restocking uses whole units and rounds up only at the carton boundary', () => {
  const values = { onHand: '44', reserved: '9', incoming: '12', target: '60' }
  const input = readInput('stock', values)
  assert.deepEqual(programs.stock.vm.run(input).out, {
    netStock: 47,
    shortfall: 13,
    cartons: 2,
    orderUnits: 24,
  })
  for (const onHand of ['-2', '', '2.5', 'Infinity', '1e5', '1000000001', true, null, undefined])
    assert.throws(() => readInput('stock', { ...values, onHand }), /onHand/)
})

test('Support exposes actual input and inferred types, including short-circuit evaluation', () => {
  const sample = programs.support
  const raw = { affected: '10', minutes: '30', workaround: false }
  const input = readInput('support', raw)
  const result = sample.vm.run(input, { trace: true })
  assert.deepEqual(flowValues(sample, input, result, ['affected', 'pageOnCall', 'queue']), [
    { id: 'affected', type: 'num', value: 10 },
    { id: 'pageOnCall', type: 'bool', value: true },
    { id: 'queue', type: 'str', value: 'onCall' },
  ])
  assert.throws(() => flowValues(sample, input, result, ['normalRoute']), /Missing trace node/)
  assert.equal(sample.vm.run(readInput('support', { ...raw, workaround: true })).out.queue, 'teamLead')
  assert.throws(() => readInput('support', { ...raw, workaround: 'false' }), /workaround/)
  assert.throws(() => readInput('other', '2'))
})
