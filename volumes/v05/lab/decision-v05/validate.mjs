// Synthetic customer rules, not SAP implementation. Node 18+.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const fixture = JSON.parse(readFileSync(new URL("./fixture.json", import.meta.url), "utf8"));
function price(c, records) {
  const { customer="A", date="2027-06-30", qty=100, extra=0, approved=false }=c;
  if(!Number.isSafeInteger(qty)||qty<=0||!Number.isInteger(extra)||extra<0||extra>100) return {status:"HOLD_INPUT"};
  let valid=records.filter(r=>(r.customer===customer||r.customer==="*")&&r.from<=date&&date<=r.to);
  if(c.duplicate) valid.push({...records[1],id:"duplicate"});
  const specific=valid.filter(r=>r.customer===customer);
  const chosen=specific.length?specific:valid.filter(r=>r.customer==="*");
  if(!chosen.length) return {status:"HOLD_NO_PRICE"};
  if(chosen.length!==1) return {status:"HOLD_CONFLICT"};
  const r=chosen[0], net=qty*r.price*(qty>=100?95:100)*(100-extra)/10000;
  return {status:net<qty*850&&!approved?"HOLD_APPROVAL":"OK",net,record:r.id};
}
function source(c, suppliers) {
  const {qty=100,days=5,previousA=700,previousB=200}=c;
  if(c.resultUnknown) return {status:"HOLD_RECONCILE"};
  if(!Number.isSafeInteger(qty)||qty<=0||!Number.isSafeInteger(days)||days<0||![previousA,previousB].every(n=>Number.isSafeInteger(n)&&n>=0)) return {status:"HOLD_INPUT"};
  const candidate=suppliers.map(s=>s.id==="B"?{...s,...c.b}:s);
  const qualified=candidate.filter(s=>s.qualified&&s.valid&&s.days<=days);
  if(qualified.some(s=>s.capacity==null)) return {status:"HOLD_EVIDENCE"};
  const available=qualified.filter(s=>s.capacity>=qty);
  if(!available.length) return {status:"HOLD_NO_SOURCE"};
  const b=available.find(s=>s.id==="B");
  const r=b&&previousB*100<(previousA+previousB)*30?b:available.sort((a,b)=>a.price-b.price||a.id.localeCompare(b.id))[0];
  return {status:"RECOMMEND",supplier:r.id,cost:r.price*qty};
}
let pass=0, fail=0;
for(const [group,fn,key] of [["pricing",price,"records"],["sourcing",source,"suppliers"]]){
  for(const c of fixture[group].cases) {
    try {assert.deepEqual(fn(c,fixture[group][key]),c.expected); console.log("PASS",c.id); pass++;}
    catch(e){console.error("FAIL",c.id,e.message);fail++;}
  }
}
console.log(pass+" passed, "+fail+" failed");
if(fail) process.exitCode=1;
