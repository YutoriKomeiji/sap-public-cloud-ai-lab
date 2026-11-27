import {readFileSync} from 'node:fs';
const unit=JSON.parse(readFileSync(new URL('./unit.json',import.meta.url),'utf8'));
function validate(u){const e=[];const f=u.fixture,x=u.expected;const ints=[f.opening_qty,...f.receipts.flatMap(r=>[r.qty,r.unit_price_jpy]),...f.issues.flatMap(r=>[r.qty,r.unit_price_jpy]),x.after_receipt_qty,x.ending_qty,x.net_sales_jpy];if(ints.some(n=>!Number.isSafeInteger(n)||n<0))e.push("invalid_quantity_or_price");if([...f.receipts,...f.issues].some(r=>r.qty<=0))e.push("nonpositive_movement");const ids=[...f.receipts,...f.issues].map(r=>r.id);if(ids.some(id=>typeof id!=="string"||!id.trim())||new Set(ids).size!==ids.length)e.push("duplicate_or_missing_movement_id");const received=f.opening_qty+f.receipts.reduce((s,r)=>s+r.qty,0);let balance=received;for(const r of f.issues){balance-=r.qty;if(balance<0)e.push("negative_stock");}if(received!==x.after_receipt_qty||balance!==x.ending_qty)e.push("quantity_mismatch");if(f.issues.reduce((s,r)=>s+r.qty*r.unit_price_jpy,0)!==x.net_sales_jpy)e.push("sales_mismatch");if(u.execution.sap_write_authorized!==false||u.execution.allowed!=="offline_only")e.push("unauthorized_execution");if(x.accounting_entries!==null||u.configuration.values!==null||u.context.scope_ids!==null)e.push("unverified_sap_claim");return e}
const clone=x=>JSON.parse(JSON.stringify(x));
const cases=[["baseline",()=>{},null],
["duplicate",u=>u.fixture.issues[0].id="GR-001","duplicate_or_missing_movement_id"],
["oversell",u=>u.fixture.issues[0].qty=11,"negative_stock"],
["wrong expected",u=>u.expected.ending_qty=8,"quantity_mismatch"],
["wrong sales",u=>u.expected.net_sales_jpy=451,"sales_mismatch"],
["unauthorized",u=>u.execution.sap_write_authorized=true,"unauthorized_execution"],
["invented scope",u=>u.context.scope_ids=["X"],"unverified_sap_claim"],
["negative price",u=>u.fixture.issues[0].unit_price_jpy=-150,"invalid_quantity_or_price"]];
for(const [name,mut,expected] of cases){const u=clone(unit);mut(u);const errors=validate(u);if(expected?!errors.includes(expected):errors.length!==0)throw Error(name+': '+errors.join(','));console.log('PASS '+name);}
