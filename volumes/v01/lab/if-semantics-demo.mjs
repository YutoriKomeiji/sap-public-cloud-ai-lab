import { readFileSync } from "node:fs";
// Synthetic teaching contract; no SAP connection or authorization.
function convert(row,decision,currentRevision){
 if(!decision||decision.status!=="approved_for_fixture_only"||decision.owner!=="fictional-business-owner"||decision.case_id!=="E2E-001")return {hold:"meaning_unapproved"};
 if(decision.revision!==currentRevision)return {hold:"stale_decision"};
 if(decision.meaning!=="line_total"||decision.scope!=="SALE_EA_JPY_NO_TAX_NO_DISCOUNT"||!Array.isArray(decision.evidence)||!decision.evidence.includes("L001")||!decision.evidence.includes("L002"))return {hold:"meaning_or_scope"};
 if(!row||typeof row.id!=="string"||!/^[A-Z0-9-]+$/.test(row.id)||typeof row.ITEM!=="string"||!row.ITEM.trim()||!Number.isSafeInteger(row.QTY)||row.QTY<=0||!Number.isSafeInteger(row.AMT)||row.AMT<0)return {hold:"invalid_values"};
 if(row.TYPE!=="SALE"||row.UOM!=="EA"||row.CUR!=="JPY"||row.tax!=="excluded"||row.discount!==0)return {hold:"out_of_scope"};
 if(row.AMT%row.QTY!==0)return {hold:"rounding_undefined"};
 return {source_id:row.id,item:row.ITEM,quantity_ea:row.QTY,unit_price_jpy:row.AMT/row.QTY,line_total_jpy:row.AMT};
}
function checks(f){
 const r=f.rows[0],d=f.approved_example,eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 return {normal: eq(convert(r,d,1),f.expected[0]),quantity_one:eq(convert(f.rows[1],d,1),f.expected[1]),unapproved:convert(r,f.unresolved_contract,1).hold==="meaning_unapproved",stale:convert(r,d,2).hold==="stale_decision",wrong_meaning:convert(r,{...d,meaning:"unit_price"},1).hold==="meaning_or_scope",missing_evidence:convert(r,{...d,evidence:[]},1).hold==="meaning_or_scope",tax:convert({...r,tax:"included"},d,1).hold==="out_of_scope",discount:convert({...r,discount:10},d,1).hold==="out_of_scope",return:convert({...r,TYPE:"RETURN"},d,1).hold==="out_of_scope",unit:convert({...r,UOM:"BOX"},d,1).hold==="out_of_scope",currency:convert({...r,CUR:"USD"},d,1).hold==="out_of_scope",missing:convert({...r,AMT:null},d,1).hold==="invalid_values",negative:convert({...r,QTY:-3},d,1).hold==="invalid_values",rounding:convert({...r,AMT:451},d,1).hold==="rounding_undefined"};
}
const fixture = JSON.parse(readFileSync(new URL("./if-semantics-fixture.json", import.meta.url), "utf8"));
const results=checks(fixture);
console.log(JSON.stringify(results,null,2));
if (!Object.values(results).every(Boolean)) process.exitCode=1;
