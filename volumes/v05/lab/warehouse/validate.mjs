import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const positive=n=>Number.isSafeInteger(n)&&n>0
function decide({stock,rows,confirmed,partial,demand,unknown}) {
  if(unknown!==false) return 'RECONCILE'
  if(!positive(demand)||!Number.isInteger(stock)||stock<0||rows.some(([id,n,r,loc])=>!id||!positive(n)||!Number.isInteger(r)||r<0||r>n||!['pick','reserve'].includes(loc))||(confirmed!==null&&(!Number.isInteger(confirmed)||confirmed<0||confirmed>=1440))) return 'INPUT'
  if(new Set(rows.map(x=>x[0])).size!==rows.length) return 'DUPLICATE'
  if(rows.reduce((s,x)=>s+x[1],0)!==stock) return 'BALANCE'
  let n=0
  for(const [id,q,r,loc] of rows) if(loc==='pick'||(id==='H02'&&confirmed!==null&&confirmed+20<=900)) n+=q-r
  n=Math.min(n,demand)
  if(n<demand&&typeof partial!=='boolean') return [n,null,null]
  const offer=n===demand||partial?n:0
  return [n,offer,demand-offer]
}
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'))
assert.equal(cases.length,10)
assert.equal(new Set(cases.map(c=>c.id)).size,10)
for(const {id,patch,expected} of cases){
  const actual=decide({...base,...patch})
  assert.deepStrictEqual(actual,expected,id)
  console.log('PASS',id,JSON.stringify(actual))
}
