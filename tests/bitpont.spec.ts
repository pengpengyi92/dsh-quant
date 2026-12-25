import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkSnapshot } from '../scripts/check-bitpont.mjs'

const t = 1800000000000
const row = { address: '0x' + 'ab'.repeat(20), available: true, updatedAt: t - 1,
  longInterest: '9007199254740993', shortInterest: '9007199254740992' }
const snapshot = { resource: 'gmx.markets', state: 'available', freshness: 'observed',
  observedAt: t, servedAt: t + 20, data: { network: 'arbitrum', markets: [row] } }
const inspect = (...markets: unknown[]) => checkSnapshot({ ...snapshot, data: { ...snapshot.data, markets } })

test('Bitpont synthetic: cached, exact integers and genuine zero', () => {
  const r = checkSnapshot({ ...snapshot, cachedAt: t + 1 })
  assert.equal(r.cached, true)
  assert.equal(r.beyondSafe, 2)
  assert.equal(r.validUnique, 1)
  assert.ok(BigInt(row.longInterest) > BigInt(row.shortInterest))
  assert.equal(inspect({ ...row, shortInterest: '0' }).validUnique, 1)
})

test('Bitpont synthetic: quarantine both duplicate rows even if one unavailable', () => {
  const r = inspect(row, { ...row, address: '0x' + 'AB'.repeat(20), available: false },
    { ...row, address: '0x' + 'cd'.repeat(20) })
  assert.equal(r.validUnique, 1)
  assert.deepEqual(r.anomalies, [{ index: 0, reasons: ['duplicate'] },
    { index: 1, reasons: ['duplicate', 'availability'] }])
})

test('Bitpont synthetic: malformed fields and unavailable rows never become zeros', () => {
  for (const v of [undefined, null, 0, -1, '1e3', '1.2', '', '１２', '-2']) {
    for (const key of ['longInterest', 'shortInterest']) assert.equal(inspect({ ...row, [key]: v }).validUnique, 0)
  }
  for (const change of [{ available: false }, { available: 'true' }, { available: undefined },
    { address: '0x12' }, { address: undefined }, { updatedAt: t + 1 }, { updatedAt: t / 1000 },
    { updatedAt: undefined }]) assert.equal(inspect({ ...row, ...change }).validUnique, 0)
  assert.equal(inspect(null).validUnique, 0)
})

test('Bitpont synthetic: fail closed on unknown timing, state or network', () => {
  for (const change of [{ observedAt: null }, { observedAt: t / 1000 }, { servedAt: t - 1 },
    { cachedAt: t + 21 }, { state: 'partial' }, { state: 'stale' }, { freshness: 'unknown' },
    { data: { ...snapshot.data, network: 'other' } }]) {
    assert.equal(checkSnapshot({ ...snapshot, ...change }).validUnique, 0)
  }
  assert.throws(() => checkSnapshot({}), /markets/)
  assert.equal(inspect().validUnique, 0)
})
