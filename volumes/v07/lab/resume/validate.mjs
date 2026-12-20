import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const source = JSON.parse(readFileSync(new URL('./fixture.json', import.meta.url)));
function decide(o) {
  const rows = structuredClone(source.rows);
  if (o.duplicate) rows.push(rows[0]);
  if (o.drop) rows.pop();
  if (o.shift) { rows[0][2] -= 20; rows[1][2] += 20; }
  if (o.state) rows[1][3] = o.state;
  // Independent control list, in JPY. A-D are unique source line IDs.
  const control = {A:['C01',120], B:['C01',80], C:['C02',50], D:['C03',70]};
  if (rows.map(r=>r[0]).sort().join(',') !== 'A,B,C,D') return 'hold:key';
  for (const [id,customer,yen] of rows) {
    const [owner,amount] = control[id];
    if (customer !== owner || yen !== amount) return 'hold:amount';
  }
  const eligible = rows.filter(([,customer,,state]) =>
    (o.masters ?? source.masters).includes(customer) &&
    (o.initial || ['absent-final','unsent'].includes(state)));
  if (o.cut === undefined) {
    const ids = eligible.map(r=>r[0]).sort().join('');
    return [o.initial?'review':'candidate',ids,eligible.reduce((s,r)=>s+r[2],0)].join(':');
  }
  const r = source.receipt;
  const target = eligible.find(row=>row[0]===r.line);
  if (!target || r.id!=='R20' || r.line!=='B' || r.yen!==20 || r.minute!==135) return 'hold:receipt';
  const included = r.minute <= o.cut;
  const delta = o.delta ?? (included ? [] : [r.id]);
  if (delta.some(id=>id!==r.id)) return 'hold:receipt';
  const count = Number(included)+delta.length;
  if (count!==1) return count ? 'hold:duplicate' : 'hold:missing';
  const base = target[2] - (included ? r.yen : 0);
  const later = delta.length*r.yen;
  return base+'-'+later+'='+(base-later);
}
for (const [name,options,expected] of source.cases) {
  const actual = decide(options);
  assert.equal(actual,expected,name);
  console.log('PASS',name,actual);
}
