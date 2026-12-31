import { compile, load, patch, test } from './kern/kern.js'
import { samples } from './kern/data.js'

export const programs = Object.fromEntries(
  Object.entries(samples).map(([name, sample]) => {
    const bytes = compile(sample.p)
    return [name, { ...sample, bytes, vm: load(bytes), report: test(sample.p) }]
  }),
)

// Keep decimals unambiguous in lists. [] is useful for the empty-list case.
export function readInput(name, raw) {
  const number = (value) => {
    const clean = value.trim()
    if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(clean)) throw new TypeError('number')
    const result = Number(clean)
    if (!Number.isFinite(result) || Math.abs(result) > 1e9) throw new RangeError('range')
    return result
  }
  if (name === 'batch') {
    const values = raw.trim() === '[]' ? [] : raw.split(',')
    if (values.length > 32) throw new RangeError('list')
    return { sizes: values.map(number) }
  }
  const value = number(raw.replace(',', '.'))
  return name === 'upload' ? { sizeMB: value } : { thresholdMs: value }
}

export function previewPatch(op) {
  const p = samples.upload.p
  const was = p.let.chunked
  const changes = { lt: ['lt', 50, '$sizeMB'], ge: ['ge', '$sizeMB', 50], shift: ['gt', '$sizeMB', 50.5] }
  if (!Object.hasOwn(changes, op)) throw new TypeError('patch')
  const set = changes[op]
  try {
    const next = patch(p, [{ id: 'chunked', was, set }])
    return { was, set, accepted: true, report: test(next) }
  } catch (error) {
    if (error.code !== 'TEST') throw error
    const candidate = { ...p, let: { ...p.let, chunked: set } }
    return { was, set, accepted: false, report: test(candidate) }
  }
}
