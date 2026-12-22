import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url)));
function review(x) {
  if(x.sameCut!==true) return 'hold:cutoff';
  const nums=['sent','unused','wip','scrap','accepted','inspection','transit','target','yieldPct','original','substitute','approvedLimit'];
  if(nums.some(k=>!Number.isSafeInteger(x[k]) || x[k]<0 || x[k]>1000000)
    || !x.yieldPct || x.yieldPct>100) return 'hold:input';
  const launched=x.sent-x.unused;
  const accounted=x.wip+x.scrap+x.accepted+x.inspection+x.transit;
  if(launched!==accounted) return 'hold:balance';
  const pending=x.wip+x.inspection+x.transit;
  const gap=Math.max(0,x.target-x.accepted);
  const bestGap=Math.max(0,gap-pending);
  const plan=Math.ceil(bestGap*100/x.yieldPct);
  const allowed=x.approved===true ? Math.min(x.approvedLimit,x.substitute) : 0;
  return [gap,pending,bestGap,plan,Math.max(0,plan-x.original-allowed)];
}
for(const [id,change,want] of cases){
  const actual=review({...base,...change});
  assert.deepEqual(actual,want,id);
  console.log('PASS',id,JSON.stringify(actual));
}
