import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const integer=n=>Number.isSafeInteger(n)&&n>=0,positive=n=>integer(n)&&n>0
function decide(x){
if(x.unknown!==false)return '再送保留'
if(x.split!==true)return '分納未承認'
if(!positive(x.first)||!positive(x.second)||x.first+x.second!==75)return '数量確認'
if(x.fee!==null&&(!integer(x.fee)||!x.ref))return '料金根拠確認'
const a=6000+40*x.first+2000,b=6000+40*x.second
return [a,b,a+b,a+b-(6000+40*75),x.fee]
}
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'))
assert.equal(cases.length,10)
assert.equal(new Set(cases.map(x=>x.id)).size,10)
for(const c of cases){
 const actual=decide({...base,...c.patch})
 assert.deepStrictEqual(actual,c.expected,c.id)
 console.log('PASS',c.id)
}
