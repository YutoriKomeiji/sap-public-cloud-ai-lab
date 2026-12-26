// 架空の月次費用。金額は円、活動量は時間。正の差は費用の増加。
import assert from 'node:assert/strict';
const base={planHours:300,hours:240,rate:2000,fixed:600000,actualFixed:620000,
  actualVariable:540000,period:'10',planPeriod:'10',currency:'JPY',
  unit:'H',planVersion:'P1',closed:true};
function bridge(x){
  const keys=['planHours','hours','rate','fixed','actualFixed','actualVariable'];
  if(keys.some(k=>!Number.isSafeInteger(x[k])||x[k]<0||x[k]>10000000))return 'INPUT';
  if(x.period!=='10'||x.planPeriod!==x.period||x.currency!=='JPY'||
     x.unit!=='H'||x.planVersion!=='P1'||x.closed!==true)return 'HOLD';
  const plan=x.fixed+x.planHours*x.rate, flex=x.fixed+x.hours*x.rate;
  const actual=x.actualFixed+x.actualVariable;
  const quantity=flex-plan, spending=x.actualVariable-x.hours*x.rate;
  const fixed=x.actualFixed-x.fixed;
  assert.equal(quantity+spending+fixed,actual-plan);
  return [actual-plan,quantity,spending,fixed,actual-flex];
}
const cases=[
 [{},[-40000,-120000,60000,20000,80000]],
 [{hours:300},[-40000,0,-60000,20000,-40000]],
 [{actualFixed:600000,actualVariable:480000},[-120000,-120000,0,0,0]],
 [{hours:0,actualVariable:0},[-580000,-600000,0,20000,20000]],
 [{actualVariable:600000},[20000,-120000,120000,20000,140000]],
 [{unit:'MIN'},'HOLD'],[{period:'11'},'HOLD'],[{currency:'USD'},'HOLD'],
 [{planVersion:'P2'},'HOLD'],[{closed:false},'HOLD'],[{hours:null},'INPUT'],
 [{hours:-1},'INPUT'],[{actualVariable:'540000'},'INPUT'],[{planPeriod:'09'},'HOLD']
];
for(const [i,[change,expected]] of cases.entries()){
 const value=bridge({...base,...change});
 assert.deepEqual(value,expected);
 console.log('PASS budget-'+(i+1),value);
}
