import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url)))
function calc(mode,x){
 if(x.unknown!==false)return 'RECONCILE'
 if(!Object.keys(base).filter(k=>k!=='unknown').every(k=>Number.isSafeInteger(x[k])&&x[k]>=0))return 'INPUT'
 const need=Math.max(0,x.demand+x.safety-x.stock-x.inbound)
 switch(mode){
 case 'mrp':return need
 case 'bom':return 34+2*Math.max(0,28-x.common)-20
 case 'capacity':return Math.max(0,Math.floor((x.minutes-60*x.setups)/5))
 case 'cost':return x.used*x.price+x.hours*4000-100000
 case 'ship':
  if(x.posted>x.passed||x.passed>need)return 'HOLD'
  return [need,x.posted,x.passed-x.posted,need-x.posted]
 default:throw Error(mode)
 }
}
assert.equal(cases.length,24)
for(const [i,[mode,patch,expected]] of cases.entries()){
 const actual=calc(mode,{...base,...patch})
 assert.deepEqual(actual,expected,'P75-'+(i+1))
 console.log('PASS P75-'+(i+1))
}
