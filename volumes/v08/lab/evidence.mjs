// Synthetic release review. No SAP connection. No permission to deploy.
import assert from 'node:assert/strict';
export function review(rows, required) {
  const areas = ['UI','API','FORM','WAREHOUSE'];
  if (!Array.isArray(rows) || !Array.isArray(required) || !required.length ||
      new Set(required).size !== required.length || required.some(x=>!areas.includes(x))) return 'INPUT';
  const seen=new Map();
  for (const r of rows) {
    if (!r || !areas.includes(r.area) || !['TEST','PROD'].includes(r.env) ||
        !Number.isSafeInteger(r.rev) || r.rev<1 ||
        !['PASS','FAIL','UNKNOWN'].includes(r.result)) return 'INPUT';
    if (!required.includes(r.area) || r.env!=='TEST' || r.rev!==3) continue;
    if (!seen.has(r.area)) seen.set(r.area,new Set());
    seen.get(r.area).add(r.result);
  }
  if ([...seen.values()].some(x=>x.size>1)) return 'CONFLICT';
  if ([...seen.values()].some(x=>x.has('FAIL'))) return 'REWORK';
  if (required.some(a=>!seen.get(a)?.has('PASS'))) return 'HOLD';
  return 'REVIEW';
}
const ui={area:'UI',env:'TEST',rev:3,result:'PASS'};
const api={...ui,area:'API'}, form={...ui,area:'FORM'}, wh={...ui,area:'WAREHOUSE'};
const core=['UI','API','FORM'];
const tests=[
 [[ui],core,'HOLD'],
 [[ui,api,form],core,'REVIEW'],
 [[ui,api,{...form,rev:2}],core,'HOLD'],
 [[ui,{...api,env:'PROD'},form],core,'HOLD'],
 [[ui,api,api],core,'HOLD'],
 [[ui,api,form,api],core,'REVIEW'],
 [[ui,api,form,{...api,result:'FAIL'}],core,'CONFLICT'],
 [[ui,api,{...form,result:'FAIL'}],core,'REWORK'],
 [[ui,api,{...form,result:'UNKNOWN'}],core,'HOLD'],
 [[ui,api,form],[...core,'WAREHOUSE'],'HOLD'],
 [[ui,api,form,wh],[...core,'WAREHOUSE'],'REVIEW'],
 [[ui,api,form],[],'INPUT'],
 [[ui,api,form],['UI','UI'],'INPUT'],
 [[ui,{...api,rev:'3'},form],core,'INPUT'],
 [[ui,api,{...form,result:'OK'}],core,'INPUT']
];
for (const [i,[rows,required,answer]] of tests.entries()) {
  assert.equal(review(rows,required),answer);
  assert.equal(review([...rows].reverse(),required),answer);
  console.log('PASS evidence-'+(i+1),answer);
}
