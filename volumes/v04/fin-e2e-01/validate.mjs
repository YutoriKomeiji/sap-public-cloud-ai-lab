import { readFileSync } from 'node:fs';

function evaluate(input, observation) {
  const errors=[];
  const hold=[];
  const i=input, o=observation;
  if(o.outcome==="unknown")return {status:"HOLD",reasons:["RECONCILE_BEFORE_RETRY"]};
  if(o.period!=="10"||o.currency!=="JPY")hold.push("SCOPE");
  if(!o.receiptEvidence||!o.assetEvidence||!o.paymentReference)hold.push("MISSING_EVIDENCE");
  const production=i.consumed*i.materialUnit+i.conversion;
  const price=production/i.produced;
  const expected=[
    ["P01","raw","grir",i.received*i.materialUnit],["P02","grir","ap_material",i.invoiced*i.materialUnit],["P03","ap_material","bank",i.paid],
    ["M01","production","raw",i.consumed*i.materialUnit],["M02","production","accrued",i.conversion],["M03","finished","production",production],
    ["S01","cogs","finished",i.sold*price],["S02","ar","revenue",i.sold*i.saleUnit],["S03","bank","ar",i.collected],
    ["A01","asset","ap_asset",i.asset],["A02","depr","accum_depr",i.depreciation]
  ];
  const ids=new Set();
  const ledger={};
  for(const j of o.events){
    if(ids.has(j.id))errors.push("DUPLICATE_EVENT");
    ids.add(j.id);
    const e=expected.find(x=>x[0]===j.id);
    if(!e||e[1]!==j.debit||e[2]!==j.credit||e[3]!==j.amount)errors.push("JOURNAL_MISMATCH");
    ledger[j.debit]=(ledger[j.debit]||0)+j.amount;ledger[j.credit]=(ledger[j.credit]||0)-j.amount;
  }
  if(expected.some(x=>!ids.has(x[0])))errors.push("MISSING_EVENT");
  if(o.rawQty!==i.received-i.consumed||o.finishedQty!==i.produced-i.sold)errors.push("QUANTITY");
  if(o.reportedFinishedValue!==(i.produced-i.sold)*price)errors.push("VALUATION");
  if(o.paymentReference&&o.paymentReference!=="S02")errors.push("WRONG_INVOICE");
  const profit=i.sold*i.saleUnit-i.sold*price-i.depreciation;
  if(o.reportedProfit!==profit)errors.push("PROFIT");
  const trial=Object.values(ledger);
  if(trial.reduce((a,b)=>a+b,0)!==0)errors.push("UNBALANCED");
  if(errors.length)return {status:"REJECT",reasons:[...new Set([...errors,...hold])]};
  if(hold.length)return {status:"HOLD",reasons:hold};
  return {status:"CANDIDATE",reasons:[],profit,trialDebit:trial.filter(x=>x>0).reduce((a,b)=>a+b,0),trialCredit:-trial.filter(x=>x<0).reduce((a,b)=>a+b,0)};
}

function runSuite(fixture) {
  return fixture.cases.map(c=>{const actual=evaluate(c.input,c.observation);return {id:c.id,expected:c.expected.status,actual:actual.status,reasons:actual.reasons,pass:actual.status===c.expected.status&&(c.expected.reason===undefined||actual.reasons.includes(c.expected.reason))&&(c.expected.profit===undefined||actual.profit===c.expected.profit)&&(c.expected.trialDebit===undefined||(actual.trialDebit===c.expected.trialDebit&&actual.trialCredit===c.expected.trialDebit))};});
}

const fixture = JSON.parse(readFileSync(new URL('./fixture.json', import.meta.url), 'utf8'));
const results = runSuite(fixture);
console.log(JSON.stringify(results, null, 2));
console.log(results.filter(x => x.pass).length + '/' + results.length + ' PASS');
if (!results.every(x => x.pass)) process.exitCode = 1;
