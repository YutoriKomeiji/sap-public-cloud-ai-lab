import {readFileSync} from "node:fs";
function classify(x){
 if(!x.purpose||!x.owner||x.standard_evidence!=="verified_for_case"||typeof x.standard_meets!=="boolean")return "hold";
 if(x.standard_meets)return "standard_candidate";
 if(x.config_evidence!==true||typeof x.config_meets!=="boolean")return "hold";
 if(x.config_meets)return "configuration_candidate";
 if(typeof x.mandatory!=="boolean"||typeof x.change_accepted!=="boolean")return "hold";
 if(!x.mandatory&&x.change_accepted)return "business_change_candidate";
 return "extension_research";
}
function test(cases){return cases.map(x=>({id:x.id,expected:x.expected,actual:classify(x),pass:classify(x)===x.expected}));}
const fixture=JSON.parse(readFileSync(new URL("./fit-routing-fixture.json",import.meta.url),"utf8"));
const results=test(fixture.cases);console.log(JSON.stringify(results,null,2));if(!results.every(x=>x.pass))process.exitCode=1;
