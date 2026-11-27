// DAN-106 synthetic-only reference; NOT an SAP adapter or authentication system.
// Trusted approval and persistent journal are caller responsibilities.
// Caller MUST serialize dispatch and provide durable journal; in-memory selftest does neither.
// No parallel dispatch; unresolved journal entry blocks other operations.
// Selftest uses a fake port; no browser or SAP writes.
function propose(d,s,kind,id){
 if(d?.environment!=="synthetic_only"||d.decision?.status!=="approved_for_mock")throw Error("decision_not_approved");
 if(!/^[A-Z0-9-]{1,40}$/.test(id)||!Number.isSafeInteger(s.revision)||s.revision<0)throw Error("invalid_input");
 const v=d.decision;
 if(!["configure","receipt","issue"].includes(kind))throw Error("invalid_kind");
 const qty=kind==="receipt"?v.receipt_qty:kind==="issue"?v.sales_qty:0,price=kind==="issue"?v.sales_price_jpy:0;
 if(!Number.isSafeInteger(qty)||qty<0||(kind!=="configure"&&qty===0)||!Number.isSafeInteger(price)||price<0)throw Error("invalid_values");
 if(kind==="configure"&&s.configured||kind!=="configure"&&!s.configured||kind==="issue"&&qty>s.stock)throw Error("precondition");
 return {environment:"synthetic_only",decision_id:v.id,decision_revision:v.revision,id,kind,revision:s.revision,qty,price};
}

function same(a,b){return !!a&&!!b&&["environment","decision_id","decision_revision","id","kind","revision","qty","price"].every(k=>a[k]===b[k]);}

function sameOp(a,b){return !!a&&!!b&&["id","kind","revision","qty","price","approved"].every(k=>a[k]===b[k]);}

function expected(s,a){
 const n={revision:s.revision+1,configured:s.configured,stock:s.stock,sales:s.sales};
 if(a.kind==="configure")n.configured=true;
 if(a.kind==="receipt")n.stock+=a.qty;
 if(a.kind==="issue"){n.stock-=a.qty;n.sales+=a.qty*a.price;}
 if(!Object.values(n).every(x=>typeof x==="boolean"||Number.isSafeInteger(x)))throw Error("overflow");
 return n;
}

async function execute({decision,plan,approval,port,journal}){
 if(!approval||approval.actor!=="fictional-business-owner"||approval.approved!==true||!same(approval.plan,plan))return {status:"human_gate"};
 const prior=await journal.get(plan.id);
 if(prior&&!same(prior.plan,plan))return {status:"id_conflict"};
 if(prior?.verified)return {status:"already_verified"};
 if(await journal.pendingOther(plan.id))return {status:"lane_hold"};
 let before;try{before=await port.read();}catch{return {status:"read_unavailable"};}
 const op={id:plan.id,kind:plan.kind,revision:plan.revision,qty:plan.qty,price:plan.price,approved:true};
 const observed=before.applied?.["op:"+plan.id];
 const verify=async(s,e,reconciled)=>{
  const a=s.applied?.["op:"+plan.id];
  if(!a)return {status:"result_unknown",reconciled};
  if(!sameOp(a,op)||!Object.keys(e).every(k=>s[k]===e[k]))return {status:"effect_mismatch",reconciled};
  await journal.put(plan.id,{plan,expected:e,verified:true});
  return {status:"effect_verified",reconciled};
 };
 if(prior)return verify(before,prior.expected,true);
 if(observed)return {status:"unattributed_effect"};
 let current;try{current=propose(decision,before,plan.kind,plan.id);}catch{return {status:"hold"};}
 if(!same(current,plan)||decision.decision.owner!==approval.actor)return {status:"stale_or_changed"};
 const exp=expected(before,op);
 await journal.put(plan.id,{plan,expected:exp,verified:false});
 try{await port.apply(op);}catch{/* Exception does not prove absence. */}
 let after;try{after=await port.read();}catch{return {status:"result_unknown"};}
 return verify(after,exp,false);
}

async function selftest(){
 const d={environment:"synthetic_only",decision:{id:"D-003",revision:1,status:"approved_for_mock",owner:"fictional-business-owner",receipt_qty:10,sales_qty:3,sales_price_jpy:150}};
 const clone=x=>JSON.parse(JSON.stringify(x));
 let state={revision:0,configured:false,stock:0,sales:0,applied:{}},calls=0,mode="ok";const map=new Map();
 const journal={get:async k=>map.get(k),put:async(k,v)=>map.set(k,clone(v)),pendingOther:async k=>[...map].some(([id,v])=>id!==k&&!v.verified)};
 const port={read:async()=>clone(state),apply:async a=>{calls++;if(mode==="drop")throw Error("no response");state={...expected(state,a),applied:{...state.applied,["op:"+a.id]:a}};if(mode==="lost")throw Error("response lost");if(mode==="mismatch")state.stock++;}};
 const run=(plan,approval={actor:d.decision.owner,approved:true,plan},decision=d)=>execute({decision,plan,approval,port,journal});
 const checks=[];const check=(n,b)=>{checks.push([n,!!b]);if(!b)throw Error(n)};
 let p=propose(d,state,"configure","CFG-001");
 check("unapproved",(await run(p,null)).status==="human_gate"&&calls===0);
 check("changed approval",(await run(p,{actor:d.decision.owner,approved:true,plan:{...p,qty:1}})).status==="human_gate");
 check("stale decision",(await run(p,undefined,{...d,decision:{...d.decision,revision:2}})).status==="stale_or_changed");
 check("configure",(await run(p)).status==="effect_verified"&&state.configured);
 p=propose(d,state,"receipt","GR-001");mode="lost";
 check("lost response readback",(await run(p)).status==="effect_verified"&&state.stock===10);
 check("replay no dispatch",(await run(p)).status==="already_verified"&&calls===2);
 p=propose(d,state,"issue","GI-001");mode="drop";
 check("unknown",(await run(p)).status==="result_unknown");
 check("unknown no retry",(await run(p)).status==="result_unknown"&&calls===3);
 check("id conflict",(await run({...p,qty:2})).status==="id_conflict");
 let p2=propose(d,state,"issue","GI-002");
 check("different id blocked",(await run(p2)).status==="lane_hold"&&calls===3);
 // Simulate delayed external effect with corrupted stock; no new dispatch.
 state={...expected(state,p),applied:{...state.applied,["op:"+p.id]:{id:p.id,kind:p.kind,revision:p.revision,qty:p.qty,price:p.price,approved:true}}};state.stock++;
 check("mismatch on reconciliation",(await run(p)).status==="effect_mismatch"&&calls===3);
 return checks;
}
export {propose,execute,selftest};
if (process.argv.includes("--selftest")) console.log(JSON.stringify(await selftest(),null,2));
