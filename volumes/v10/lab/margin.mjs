// 一か月だけ製品Bを休止する設例。利益増減は、休止案から継続案を引いた値。
import assert from 'node:assert/strict';
const base={units:100,price:3000,variable:2200,direct:50000,
 allocated:60000,avoidable:20000,alternative:0,exit:0,verified:true};
function compare(x){
 if(['units','price','variable','direct','allocated','avoidable','alternative','exit']
   .some(k=>!Number.isSafeInteger(x[k])||x[k]<0||x[k]>10000000)||
   x.avoidable>x.direct)return 'INPUT';
 if(x.verified!==true)return 'HOLD';
 const contribution=x.units*(x.price-x.variable);
 const report=contribution-x.direct-x.allocated;
 const change=x.avoidable+x.alternative-x.exit-contribution;
 return [contribution,report,change];
}
const cases=[
 [{},[80000,-30000,-60000]],
 [{allocated:0},[80000,30000,-60000]],
 [{allocated:30000},[80000,0,-60000]],
 [{alternative:60000},[80000,-30000,0]],
 [{alternative:90000,exit:10000},[80000,-30000,20000]],
 [{avoidable:50000},[80000,-30000,-30000]],
 [{units:0},[0,-110000,20000]],
 [{price:2000},[-20000,-130000,40000]],
 [{verified:false},'HOLD'],[{avoidable:51000},'INPUT'],
 [{units:null},'INPUT'],[{alternative:-1},'INPUT']
];
for(const [i,[change,expected]] of cases.entries()){
 const value=compare({...base,...change});
 assert.deepEqual(value,expected);
 console.log('PASS margin-'+(i+1),value);
}
