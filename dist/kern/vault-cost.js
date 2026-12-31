// Shared by the CLI and the website. Pure local arithmetic in microdollars.
const limit = 128 * 1024 * 1024,
  day = 86400000
function requireValue(ok, code = 'FORMAT') {
  if (!ok) throw Object.assign(Error('Vault ' + code), { code: 'VAULT_' + code })
}
function fields(value, names) {
  const keys = names.split(' ')
  requireValue(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).length === keys.length &&
      keys.every((name) => Object.hasOwn(value, name)),
  )
}
const positive = (n) => Number.isSafeInteger(n) && n > 0
const matches = (pattern, value) => typeof value === 'string' && pattern.test(value)
function utc(value) {
  requireValue(matches(/^\d{4}-\d\d-\d\d$/, value), 'DATE')
  const n = Date.parse(value + 'T00:00:00.000Z')
  requireValue(Number.isFinite(n) && new Date(n).toISOString().slice(0, 10) === value, 'DATE')
  return n
}
const ceil = (value, denom) => (value + denom - 1n) / denom
const gib = 1073741824n
function micro(value) {
  requireValue(matches(/^(0|[1-9]\d{0,6})(\.\d{1,6})?$/, value), 'PRICE')
  const [whole, fraction = ''] = value.split('.')
  return BigInt(whole) * 1000000n + BigInt(fraction.padEnd(6, '0'))
}
const usd = (value) => String(value / 1000000n) + '.' + String(value % 1000000n).padStart(6, '0')
function quote(p, bytes, created) {
  fields(p, 'bucket region owner prefix retainUntil storageClass maxBytes maxUsd rates')
  requireValue(
    matches(/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/, p.bucket) &&
      matches(/^[a-z]{2}-[a-z]{2,20}-\d{1,2}$/, p.region) &&
      matches(/^\d{12}$/, p.owner) &&
      matches(/^[A-Za-z0-9][A-Za-z0-9_-]{0,62}$/, p.prefix),
    'TARGET',
  )
  requireValue(['STANDARD', 'GLACIER_IR'].includes(p.storageClass), 'CLASS')
  requireValue(positive(bytes) && bytes <= limit && positive(p.maxBytes) && p.maxBytes <= limit, 'SIZE')
  const days = (utc(p.retainUntil) - utc(created)) / day
  requireValue(days >= 1 && days <= 36525, 'DATE')
  const instant = p.storageClass === 'GLACIER_IR'
  const billedBytes = instant ? Math.max(bytes, 131072) : bytes
  const billedDays = instant ? Math.max(days, 90) : days
  fields(p.rates, 'gibMonth write1000 read1000 retrievalGib transferGib')
  const r = Object.fromEntries(Object.entries(p.rates).map(([name, value]) => [name, micro(value)]))
  const cap = micro(p.maxUsd)
  requireValue(
    cap > 0n &&
      r.gibMonth > 0n &&
      r.write1000 > 0n &&
      r.read1000 > 0n &&
      (!instant || r.retrievalGib > 0n),
    'PRICE',
  )
  // Price 30-day units, including one extra day, both downloads, and round each component up.
  const storage = ceil(BigInt(billedBytes) * BigInt(billedDays + 1) * r.gibMonth, gib * 30n)
  const requests = ceil(4n * r.write1000 + 4n * r.read1000, 1000n)
  const downloads = ceil(2n * BigInt(billedBytes) * (r.retrievalGib + r.transferGib), gib)
  const total = storage + requests + downloads
  return {
    days,
    billedBytes,
    billedDays,
    storageUsd: usd(storage),
    requestsUsd: usd(requests),
    downloadsUsd: usd(downloads),
    estimatedUsd: usd(total),
    withinBudget: total <= cap && billedBytes <= p.maxBytes,
  }
}
export { limit, requireValue, fields, positive, matches, utc, quote }
