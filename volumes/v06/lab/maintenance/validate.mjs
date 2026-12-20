import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const positive=n=>Number.isSafeInteger(n)&&n>0
function decide({now,intervals,cycle,approved,mapped,unknown}) {
  if(unknown!==false) return 'RECONCILE'
  if(mapped!==true) return 'MAPPING'
  if(!positive(cycle)||!Number.isInteger(now)||now<480||now>960||intervals.some(([a,b])=>!Number.isInteger(a)||!Number.isInteger(b)||a>=b)) return 'INPUT'
  let cursor=now, qty=0
  for(const [a,b] of [...intervals].sort((x,y)=>x[0]-y[0])) {
    if(a>=960) break
    if(a>cursor) qty+=Math.floor((a-cursor)/cycle)
    cursor=Math.max(cursor,b)
  }
  return [qty+Math.floor(Math.max(0,960-cursor)/cycle),approved===true?'PLAN':'HOLD']
}
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'))
assert.equal(cases.length,10)
assert.equal(new Set(cases.map(c=>c.id)).size,10)
for(const {id,patch,expected} of cases){
  const actual=decide({...base,...patch})
  assert.deepStrictEqual(actual,expected,id)
  console.log('PASS',id,JSON.stringify(actual))
}
