import test from 'node:test'
import assert from 'node:assert/strict'
import { previewPatch, programs, readInput } from '../dist/playground.js'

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
    const input = readInput(name, String(Object.values(program.input)[0]))
    const { out, trace } = program.vm.run(input, { mock: program.mock, trace: true })
    for (const [key, value] of Object.entries(out)) {
      assert.deepEqual(trace.find((row) => row.id === program.p.out[key].slice(1)).value, value)
    }
  }
})
