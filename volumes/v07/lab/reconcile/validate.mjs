import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const f = JSON.parse(readFileSync(new URL('./fixture.json', import.meta.url)));
function convert(rows) {
  const keys = rows.map(([item,plant,,,status])=>JSON.stringify([item,plant,status]));
  return rows.map(([item,plant,qty,u,status],i)=>{
    if (!['000123','000124'].includes(item) || !['A','B'].includes(plant) || status!=='usable') return 'scope';
    if (keys.indexOf(keys[i])!==keys.lastIndexOf(keys[i])) return 'duplicate';
    const rate = u==='EA' ? 1 : u==='BOX' && item==='000123' ? 6 : null;
    if (!rate) return 'unit';
    if (!Number.isSafeInteger(qty) || qty<0 || !Number.isSafeInteger(qty*rate)) return 'quantity';
    return qty*rate;
  });
}
function compare(ledger,actual,cut) {
  if (cut!==f.cut) return 'time';
  const expected=f[ledger];
  const keys=actual.map(r=>r[0]);
  if (new Set(keys).size!==actual.length) return 'duplicate';
  const map=new Map(actual.map(([key,value,unit])=>[key,{value,unit}]));
  if (map.size!==expected.length || expected.some(([key])=>!map.has(key))) return 'keys';
  const diff=[];
  for (const [key,base,unit] of expected) {
    const row=map.get(key);
    if (unit!==row.unit) return 'unit';
    if (!Number.isSafeInteger(row.value) || row.value<0) return 'value';
    diff.push(row.value-base);
  }
  return {diff,absolute:diff.reduce((s,n)=>s+Math.abs(n),0)};
}
for (const [id,rows,want] of f.mapping) {
  const result=convert(rows);
  assert.deepEqual(result,want,id);
  console.log('PASS',id,JSON.stringify(result));
}
for (const [id,ledger,rows,cut,want] of f.checks) {
  const result=compare(ledger,rows,cut);
  assert.deepEqual(result,want,id);
  console.log('PASS',id,JSON.stringify(result));
}
