import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
function plan(x){
 if(x.unknown!==false) return '照合'
 if(!['prep','split','latest','transport'].every(k=>typeof x[k]==='boolean')||
 ![x.ready,x.release].every(t=>t===null||(Number.isInteger(t)&&t>=0&&t<1440))) return '条件確認'
 if(!x.split||!x.latest||!x.transport||x.release===null||x.release>900)return 0
 if(x.ready===null)return 40
 const start=x.prep?x.ready:Math.max(x.release,x.ready)
 return start+20<=900?60:40
}
const {base,cases}=JSON.parse(readFileSync(new URL('./fixture.json',import.meta.url),'utf8'))
assert.equal(cases.length,16)
for(const [i,[delta,expected]] of cases.entries()){
 const value=plan({...base,...delta})
 assert.equal(value,expected,'D75-'+(i+1))
 console.log('PASS D75-'+(i+1),value)
}
