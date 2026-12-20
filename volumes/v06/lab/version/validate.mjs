import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const positive=n=>Number.isSafeInteger(n)&&n>0
function decide({total,lines,unit,issued,versions,overlap}) {
  if (issued!==false) return 'ISSUED'
  if (unit!=='EA') return 'UNIT'
  if (!positive(total)||!lines.length||lines.some(([d,n])=>!positive(n)||![630,701].includes(d))) return 'INPUT'
  if (lines.reduce((a,x)=>a+x[1],0)!==total) return 'TOTAL'
  const out=[0,0,0], ids=[]
  if(overlap) versions=[...versions,['S3',701,1231,1,50,2,2,1,'R4']]
  for(const [day,n] of lines) {
    const v=versions.filter(([,from,to,min,max])=>from<=day&&day<=to&&min<=n&&n<=max)
    if(!v.length) return 'NO_VERSION'
    if(v.length>1) return 'CONFLICT'
    ids.push(v[0][0])
    for(let i=0;i<3;i++) out[i]+=n*v[0][5+i]
  }
  return [ids.join('/'),...out]
}
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'))
assert.equal(cases.length,10)
assert.equal(new Set(cases.map(c=>c.id)).size,10)
for(const {id,patch,expected} of cases){
  const actual=decide({...base,...patch})
  assert.deepStrictEqual(actual,expected,id)
  console.log('PASS',id,JSON.stringify(actual))
}
