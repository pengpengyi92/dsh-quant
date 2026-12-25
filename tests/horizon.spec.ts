import {test} from 'node:test'
import assert from 'node:assert/strict'
import {factorEvaluate} from '../src/dsh-alpha/factor.ts'
test('decay starts with t+1 IC, then pairs t+2 exactly once',()=>{
  const out=factorEvaluate([1,2,1,2,1,2],[0,1,2,1,2,1],2,5,3)
  assert.equal(out.ic,1)
  assert.deepEqual(out.icDecay,[1,-1,1])
})
