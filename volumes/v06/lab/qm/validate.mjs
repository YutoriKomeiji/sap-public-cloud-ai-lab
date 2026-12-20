import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {rows,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url)))
function check({need=75,batch=null,unknown=false,delta={},second={}}){
 if(unknown!==false)return 'RECONCILE'
 if(!Number.isSafeInteger(need)||need<=0)return 'INPUT'
 const data=[{...rows[0],...delta},{...rows[1],...second}]
 if(data[0].id===data[1].id)return 'DUPLICATE'
 let stock=0,waiting=0,found=false
 for(const {id,received,approved,rejected,pending,posted,isolated,inspection} of data){
  if(!id||![received,approved,rejected,pending,posted,isolated,inspection].every(n=>Number.isSafeInteger(n)&&n>=0))return 'INPUT'
  if(approved+rejected+pending!==received||posted+isolated+inspection!==received||isolated!==rejected)return 'BALANCE'
  if(posted>approved)return 'OVER'
  if(batch===null||batch===id){found=true;stock+=posted;waiting+=approved-posted}
 }
 return found?[stock,Math.max(0,need-stock),waiting]:'MISSING'
}
assert.equal(cases.length,12)
for(const [i,[input,expected]] of cases.entries()){
 assert.deepEqual(check(input),expected,'QM-'+(i+1))
 console.log('PASS QM-'+(i+1))
}
