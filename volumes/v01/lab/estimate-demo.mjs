import {readFileSync} from "node:fs";
function calculate(f,scenario){
 if(f.classification!=="synthetic_assumptions_not_actuals"||!Number.isSafeInteger(f.hours_per_day)||f.hours_per_day<=0||!Array.isArray(f.rows)||f.rows.length===0)throw Error("invalid_model");
 const ids=new Set(f.rows.map(x=>x.id));if(ids.size!==f.rows.length)throw Error("duplicate_wbs");
 const values=[scenario.both_add,scenario.ai_add];let traditional=0,ai=0;
 for(const x of f.rows){
  if(!x.id||!x.deliverable||!x.owner||!x.basis||!Array.isArray(x.depends_on)||x.depends_on.some(d=>d===x.id||!ids.has(d)))throw Error("incomplete_wbs");
  values.push(x.quantity,x.traditional_unit_hours,x.ai_unit_hours);
  if(x.quantity<=0)throw Error("invalid_quantity");
  traditional+=x.quantity*x.traditional_unit_hours;ai+=x.quantity*x.ai_unit_hours;
 }
 if(values.some(n=>!Number.isSafeInteger(n)||n<0))throw Error("invalid_hours");
 const pending=new Set(ids);while(pending.size){const ready=f.rows.filter(x=>pending.has(x.id)&&x.depends_on.every(d=>!pending.has(d)));if(!ready.length)throw Error("cyclic_wbs");for(const x of ready)pending.delete(x.id)}
 traditional+=scenario.both_add;ai+=scenario.both_add+scenario.ai_add;
 if(!Number.isSafeInteger(traditional)||!Number.isSafeInteger(ai))throw Error("overflow");
 return {traditional,ai,traditional_days:traditional/f.hours_per_day,ai_days:ai/f.hours_per_day,commitment:"conditional_estimate_only"};
}
function test(f){
 const clone=x=>JSON.parse(JSON.stringify(x));const rejects=(edit)=>{const x=clone(f);edit(x);try{calculate(x,x.scenarios[0]);return false}catch{return true}};
 const result={};for(const s of f.scenarios){const a=calculate(f,s);result[s.id]=a.traditional===s.expected[0]&&a.ai===s.expected[1]&&a.commitment==="conditional_estimate_only"}
 result.days=calculate(f,f.scenarios[0]).traditional_days===11&&calculate(f,f.scenarios[0]).ai_days===10.5;
 result.negative=rejects(x=>x.rows[0].ai_unit_hours=-1);result.duplicate=rejects(x=>x.rows[1].id=x.rows[0].id);result.missing_owner=rejects(x=>x.rows[0].owner="");result.dependency=rejects(x=>x.rows[0].depends_on=["W99"]);result.cycle=rejects(x=>x.rows[0].depends_on=["W03"]);result.zero_day=rejects(x=>x.hours_per_day=0);result.invalid_quantity=rejects(x=>x.rows[0].quantity=0);result.bad_scenario=rejects(x=>x.scenarios[0].ai_add=-1);return result;
}
const f=JSON.parse(readFileSync(new URL("./estimate-fixture.json",import.meta.url),"utf8"));
const results=test(f);console.log(JSON.stringify({scenarios:f.scenarios.map(s=>({id:s.id,...calculate(f,s)})),tests:results},null,2));
if(!Object.values(results).every(Boolean))process.exitCode=1;
