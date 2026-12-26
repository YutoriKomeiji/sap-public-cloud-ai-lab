// 架空の切替リハーサル。分は当日0時からの経過。実行許可は判定しない。
import assert from 'node:assert/strict';
const base = {now:330, deadline:420, fallback:35, margin:10,
  repair:12, verify:15, accept:8, brief:10,
  balance:true, openJobs:0, approved:false};
function review(x) {
  for (const k of Object.keys(base)) {
    if (typeof base[k] === 'boolean' ? typeof x[k] !== 'boolean'
      : !Number.isSafeInteger(x[k]) || x[k]<0) return 'INPUT';
  }
  const stop=x.deadline-x.fallback-x.margin;
  const finish=x.now+x.repair+x.verify+x.accept+x.brief;
  if (!Number.isSafeInteger(stop)||!Number.isSafeInteger(finish)) return 'INPUT';
  if (x.now>stop) return 'ESCALATE';
  if (finish>stop) return 'FALLBACK_REVIEW';
  if (!x.balance||x.openJobs>0) return 'HOLD';
  return x.approved?'FINAL_CHECK':'REQUEST_APPROVAL';
}
const cases=[
  [{},'REQUEST_APPROVAL'],
  [{repair:13},'FALLBACK_REVIEW'],
  [{repair:11},'REQUEST_APPROVAL'],
  [{approved:true,balance:false},'HOLD'],
  [{openJobs:1,approved:true},'HOLD'],
  [{approved:true},'FINAL_CHECK'],
  [{now:376},'ESCALATE'],
  [{now:375,repair:0,verify:0,accept:0,brief:0},'REQUEST_APPROVAL'],
  [{fallback:36,approved:true},'FALLBACK_REVIEW'],
  [{openJobs:-1},'INPUT'],
  [{balance:'true'},'INPUT'],
  [{verify:null},'INPUT']
];
for (const [i,[change,expected]] of cases.entries()) {
  const result=review({...base,...change});
  assert.equal(result,expected,'case '+(i+1));
  console.log('PASS cutover-'+(i+1),result);
}
