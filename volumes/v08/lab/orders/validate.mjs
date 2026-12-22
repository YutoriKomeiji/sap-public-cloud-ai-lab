import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = file => JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'));
function reconcile(c) {
  if (!c.complete || c.pending !== false || c.count == null) return 'hold';
  if (c.count === 0) return 'retry_candidate';
  return c.count === 1 && c.match ? 'reconciled' : 'repair';
}
function extension(c) {
  if (c.standard) return 'standard';
  if (c.config) return 'configuration';
  if (!c.released || !c.environment) return 'hold';
  if (c.kind === 'field') return 'key_user';
  if (c.kind === 'transaction') return 'developer';
  return c.kind === 'analytics' && c.external ? 'side_by_side' : 'hold';
}
function access(c) {
  if (c.actual !== 'test' || c.target !== c.actual || c.credentialLeak !== false || !c.operationSupported) return 'reject';
  if (!c.releaseConfirmed || !c.scopeConfirmed || !c.arrangementReadback) return 'hold_configuration';
  if (!c.approved || c.requested !== c.allowed) return 'hold_authority';
  if (c.response !== 'success') return 'hold_reconcile';
  return c.fieldMatch ? 'candidate_only' : 'repair';
}
function check(id,actual,expected) {
  assert.deepEqual(actual,expected,id);
  console.log('PASS',id,JSON.stringify(actual));
}
for(const [name,fn] of [['IF-RECOVERY',reconcile],['CLEAN-CORE',extension],['COMM-AUTH',access]]) {
  read('../../units/V08-'+name+'.json').verification.cases.forEach(({expected,...row},i)=>
    check(name+'-'+(i+1),fn(row.input ?? row),expected));
}
// E-41: only revision 1 was sent. Results include an independent comparison.
function order(events) {
  let first='waiting';
  for(const [rev,qty] of events) {
    if (rev!==1 || qty!==24) return ['investigate','open'];
    first='matched';
  }
  return [first,'open'];
}
// Orders 99 and 100 are initially unresolved. Count each order only once.
function night(events) {
  const state=new Map([[99,'waiting'],[100,'waiting']]);
  for(const [id,result] of events) {
    if (!state.has(id) || !['matched','mismatch'].includes(result)) return 'investigate';
    if (state.get(id)!=='waiting' && state.get(id)!==result) return 'investigate';
    state.set(id,result);
  }
  const count=s=>[...state.values()].filter(x=>x===s).length;
  return [94+count('matched'),4,count('waiting'),count('mismatch')];
}
for(const [id,kind,events,want] of read('events.json')) {
  check(id,({order,night})[kind](events),want);
}
