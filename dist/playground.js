import { check, compile, load, patch, test } from './kern/kern.js'
import { samples } from './kern/data.js'

export const programs = Object.fromEntries(
  Object.entries(samples).map(([name, sample]) => {
    const bytes = compile(sample.p)
    return [name, { ...sample, types: check(sample.p), bytes, vm: load(bytes), report: test(sample.p) }]
  }),
)

// The playground uses whole item counts and minutes. Kern's num type also supports fractions.
export function validField(type, raw) {
  if (type === 'bool') return typeof raw === 'boolean'
  return type === 'num' && typeof raw === 'string' && /^\d+$/.test(raw.trim()) && Number(raw) <= 1e9
}

export function flowValues(sample, input, result, ids) {
  const values = new Map(result.trace.map(({ id, value }) => [id, value]))
  return ids.map((id) => {
    if (Object.hasOwn(input, id)) return { id, type: sample.types.inputs[id], value: input[id] }
    if (!values.has(id)) throw new Error('Missing trace node ' + id)
    return { id, type: sample.types.nodes[id].type, value: values.get(id) }
  })
}

// Keep decimals unambiguous in lists. [] is useful for the empty-list case.
export function readInput(name, raw) {
  if (name === 'stock' || name === 'support') {
    const input = {}
    for (const [key, type] of Object.entries(programs[name].types.inputs)) {
      const value = raw?.[key]
      if (!validField(type, value)) throw new TypeError(key)
      input[key] = type === 'num' ? Number(value) : value
    }
    return input
  }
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
  if (name !== 'monitor' && name !== 'upload') throw new TypeError('example')
  const value = number(raw.replace(',', '.'))
  return name === 'upload' ? { sizeMB: value } : { thresholdMs: value }
}

export function previewPatch(op) {
  const p = samples.upload.p
  const was = p.let.chunked
  const changes = {
    lt: ['lt', 50, '$sizeMB'],
    ge: ['ge', '$sizeMB', 50],
    shift: ['gt', '$sizeMB', 50.5],
  }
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
