import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
for(const [name,count] of Object.entries({'decision-v05':20,warehouse:10,freight:10,service:10,credit:10,d75:16})){
 const out=execFileSync(process.execPath,[fileURLToPath(new URL('./lab/'+name+'/validate.mjs',import.meta.url))],{encoding:'utf8'})
 assert.equal(out.split('\n').filter(s=>s.startsWith('PASS ')).length,count)
 console.log(name,count)
}
