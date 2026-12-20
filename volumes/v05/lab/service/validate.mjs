import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const integer=n=>Number.isSafeInteger(n)&&n>=0,positive=n=>integer(n)&&n>0
function decide(x){
if(x.unknown!==false)return '再送保留'
if(![x.minutes,x.balance,x.installed,x.warranty,x.cap].every(integer)||x.warranty>x.installed)return '証拠確認'
const time=Math.ceil(Math.max(0,x.minutes-x.balance)/15)*15,parts=x.installed-x.warranty,total=time/15*2000+parts*4500
return [time,parts,total,total>x.cap?'追加承認':'範囲内']
}
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'))
assert.equal(cases.length,10)
assert.equal(new Set(cases.map(x=>x.id)).size,10)
for(const c of cases){
 const actual=decide({...base,...c.patch})
 assert.deepStrictEqual(actual,c.expected,c.id)
 console.log('PASS',c.id)
}
