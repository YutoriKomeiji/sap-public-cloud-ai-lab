import {readFileSync} from 'node:fs';
export function assess(u){
 const errors=[], holds=[], values={};
 const bad=(x)=>!Number.isSafeInteger(x)||x<0;
 if(u.case_id!=="MFG-01"||u.revision!==1||u.environment!=="synthetic_only"||u.currency!=="JPY"||u.quantity_unit!=="EA")errors.push("case_binding");
 if(u.execution?.allowed!=="offline_only"||u.execution?.sap_write_authorized!==false)errors.push("authority");
 if(["tenant_release","scope_ids","accounting_entries"].some(k=>u.configuration?.[k]!==null))errors.push("unverified_sap_claim");
 const q=u.inputs??{}, required=["demand","opening_finished","production","bom","opening_material","receipt","consumption","manufactured","accepted","rejected","pending","available","isolated","inspection","issued","price","prior_billed_qty","payment"];
 if(required.some(k=>bad(q[k]))||q.bom===0||q.opening_finished!==0||q.prior_billed_qty!==0)errors.push("input_domain");
 const ev=u.evidence??{}, stages=["receipt","consumption","manufacture","quality_transfer","issue","invoice","payment_allocation"];
 if(stages.some(k=>!["confirmed","unknown","not_confirmed"].includes(ev[k])))errors.push("evidence_domain");
 const d=u.decision??{};
 if(d.id!=="MFG-D-PARTIAL"||d.revision!==u.revision||d.owner!=="fictional-sales-owner"||d.billing_basis!=="issued_quantity"||!["approved_for_mock","revoked","unresolved"].includes(d.status))errors.push("decision_binding");
 if(errors.length)return {errors,holds,values,acceptance:"REJECT"};
 const hold=(stage,reason)=>holds.push({stage,reason});
 const val=(k,v)=>{if(bad(v))errors.push("invalid_derived:"+k);else values[k]=v;};
 val("required_material",q.production*q.bom);
 if(ev.receipt!=="confirmed")hold("receipt","reconcile_before_retry");
 if(holds.length===0&&ev.consumption!=="confirmed")hold("consumption","reconcile_before_retry");
 if(holds.length===0){if(q.consumption!==values.required_material||q.consumption>q.opening_material+q.receipt)errors.push("material_balance");else val("remaining_material",q.opening_material+q.receipt-q.consumption);}
 if(!holds.length&&ev.manufacture!=="confirmed")hold("manufacture","reconcile_before_retry");
 if(!holds.length&&q.manufactured!==q.production)errors.push("production_balance");
 if(q.accepted+q.rejected+q.pending!==q.manufactured||q.available+q.isolated+q.inspection!==q.manufactured||q.available>q.accepted||q.isolated!==q.rejected||q.inspection!==q.pending+q.accepted-q.available)errors.push("quality_balance");
 if(!holds.length&&ev.quality_transfer!=="confirmed")hold("quality_transfer","reconcile_before_retry");
 if(!holds.length&&d.status!=="approved_for_mock")hold("issue","obtain_current_partial_delivery_decision");
 if(!holds.length&&ev.issue!=="confirmed")hold("issue","reconcile_before_retry");
 if(!holds.length){if(q.issued>q.available||q.issued>q.demand)errors.push("overshipment");else{val("remaining_demand",q.demand-q.issued);val("remaining_finished",q.manufactured-q.issued);val("billing_candidate",(q.issued-q.prior_billed_qty)*q.price);}}
 if(!holds.length&&ev.invoice!=="confirmed")hold("invoice","reconcile_before_retry_no_duplicate");
 if(!holds.length&&ev.payment_allocation!=="confirmed")hold("payment_allocation","confirm_invoice_reference");
 if(!holds.length&&values.billing_candidate!==undefined){if(q.payment>values.billing_candidate)errors.push("payment_exceeds_invoice");else val("receivable",values.billing_candidate-q.payment);}
 for(const [k,v] of Object.entries(values))if(u.expected?.[k]!==v)errors.push("expected_mismatch:"+k);
 return {errors,holds,values,acceptance:errors.length?"REJECT":holds.length?"HOLD":"SYNTHETIC_RECONCILED"};
}
function runTests(fixture,tests,assess){return tests.map(([name,mut,status,reason])=>{const u=JSON.parse(JSON.stringify(fixture));mut(u);const a=assess(u);if(a.acceptance!==status||reason&&(status==="HOLD"?a.holds[0]?.stage!==reason:!a.errors.includes(reason))||status==="HOLD"&&reason!=="payment_allocation"&&"receivable" in a.values||status==="HOLD"&&["receipt","consumption","manufacture","quality_transfer","issue"].includes(reason)&&"billing_candidate" in a.values)throw Error(name+":"+JSON.stringify(a));return name;});}
const fixture=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'));
const tests=[
["normal",()=>{},"SYNTHETIC_RECONCILED",null],
["receipt unknown",u=>u.evidence.receipt="unknown","HOLD","receipt"],
["consumption unknown",u=>u.evidence.consumption="unknown","HOLD","consumption"],
["manufacture unknown",u=>u.evidence.manufacture="unknown","HOLD","manufacture"],
["quality transfer unknown",u=>u.evidence.quality_transfer="unknown","HOLD","quality_transfer"],
["revoked split delivery",u=>u.decision.status="revoked","HOLD","issue"],
["issue unknown",u=>u.evidence.issue="unknown","HOLD","issue"],
["invoice unknown",u=>u.evidence.invoice="unknown","HOLD","invoice"],
["allocation unknown",u=>u.evidence.payment_allocation="unknown","HOLD","payment_allocation"],
["overshipment",u=>u.inputs.issued=75,"REJECT","overshipment"],
["material shortage",u=>u.inputs.receipt=59,"REJECT","material_balance"],
["quality inflation",u=>u.inputs.available=81,"REJECT","quality_balance"],
["wrong expectation",u=>u.expected.receivable=59999,"REJECT","expected_mismatch:receivable"],
["overpayment",u=>u.inputs.payment=220000,"REJECT","payment_exceeds_invoice"],
["old decision",u=>u.decision.revision=0,"REJECT","decision_binding"],
["real write",u=>u.execution.sap_write_authorized=true,"REJECT","authority"],
["invented scope",u=>u.configuration.scope_ids=["X"],"REJECT","unverified_sap_claim"],
["invalid quantity",u=>u.inputs.receipt=-1,"REJECT","input_domain"],
["missing evidence",u=>delete u.evidence.invoice,"REJECT","evidence_domain"],
["wrong case",u=>u.case_id="E2E-001","REJECT","case_binding"]
];
for(const name of runTests(fixture,tests,assess))console.log('PASS '+name);
console.log(JSON.stringify(assess(fixture),null,2));
