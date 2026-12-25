import test from 'node:test'
import assert from 'node:assert/strict'
import { checkPanels } from '../src/research-contract.ts'

test('v1 panels reject future observations, invalid coordinates and misaligned results', () => {
  const b = { time: 5000, open: 3, high: 4, close: 3, low: 2, volume: 0 }
  const p = {version:'dsh.research/1', candles:[b], series:{ma:[null]}, markers:[], annotations:[],
    factor:{ic:0}, risk:{beta:0}, portfolio:{weight:1}}
  checkPanels(p)
  for (const bad of [{version:'v0'}, {series:{x:[]}}, {candles:[b,b]}, {risk:{v:NaN}},
    {candles:[{...b, earnings:1}]}, {candles:[{...b,availableAt:5001}]},
    {markers:[{index:1,side:'sell'}]}, {annotations:[{index:0,text:1}]}]) {
    assert.throws(()=>checkPanels({...p,...bad}))
  }
})
