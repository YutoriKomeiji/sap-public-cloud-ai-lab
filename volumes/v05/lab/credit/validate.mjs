import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const integer=n=>Number.isSafeInteger(n)&&n>=0,positive=n=>integer(n)&&n>0
function decide(x){
if(x.unknown!==false)return '再送保留'
if(x.current!==true)return '再取得'
if(![x.exposure,x.order,x.limit].every(integer)||typeof x.included!=='boolean'||typeof x.blocked!=='boolean'||(x.included&&x.exposure<x.order))return '明細確認'
const n=x.exposure+(x.included?0:x.order)
return [n,x.limit-n,n>x.limit?'超過審査':x.blocked?'保留継続':'他条件確認']
}
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'))
assert.equal(cases.length,10)
assert.equal(new Set(cases.map(x=>x.id)).size,10)
for(const c of cases){
 const actual=decide({...base,...c.patch})
 assert.deepStrictEqual(actual,c.expected,c.id)
 console.log('PASS',c.id)
}
