import { parse } from './kern/kern.js'

// String fields are literal text. Lists use JSON so element types stay unambiguous.
export function readValue(type, raw) {
  if (type === 'str') return raw
  const value = parse(type === 'num' ? raw.replace(',', '.') : raw)
  if (type.endsWith('[]') ? !Array.isArray(value) : typeof value !== (type === 'num' ? 'number' : 'boolean')) {
    throw new TypeError(type)
  }
  return value
}

export function evaluate(vm, types, fields) {
  const input = {}
  for (const [name, type] of Object.entries(types)) {
    try {
      input[name] = readValue(type, fields[name])
    } catch {
      return { field: name, error: type }
    }
  }
  try {
    return { input, result: vm.run(input).out.value }
  } catch (error) {
    if (error.code === 'TYPE' && error.path.startsWith('/in/')) {
      const field = error.path.slice(4)
      return { field, error: types[field] }
    }
    const field = { ZERO: 'divisor', RANGE: 'n', INDEX: 'index' }[error.code]
    return { field, error: error.code ?? 'VALUE' }
  }
}
