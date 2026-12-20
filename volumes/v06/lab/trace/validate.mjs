import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url)))
function review({records,target,level,unknown,carry,defects}){
 if(unknown!==false)return 'RECONCILE'
 if(!Array.isArray(records)||!records.length||!target||!['serial','hour','shift'].includes(level))return 'INPUT'
 let next=1
 for(const [start,end,batch,hour] of records){
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start!==next||end<start||!batch||!Number.isSafeInteger(hour))return 'TRACE'
  next=end+1
 }
 if(next!==241)return 'TRACE'
 const hits=records.filter(r=>r[2]===target)
 if(!hits.length)return 'UNKNOWN_BATCH'
 const count=rows=>rows.reduce((s,[a,b])=>s+b-a+1,0)
 if(!Number.isInteger(defects)||defects<0||defects>count(hits))return 'INPUT'
 if(carry!==false)return 'BOUNDARY'
 const hours=new Set(hits.map(r=>r[3]))
 const scope=level==='serial'?hits:level==='hour'?records.filter(r=>hours.has(r[3])):records
 return count(scope)
}
assert.equal(cases.length,12)
for(const [i,[patch,expected]] of cases.entries()){
 assert.equal(review({...base,...patch}),expected,'TRACE-'+(i+1))
 console.log('PASS TRACE-'+(i+1))
}
