"""Synthetic-only executor. Trusted caller owns the port and approval callback.
No authentication, no SAP access, no parallel dispatch; use a dedicated journal.
"""
import json
import re

KEYS = ('environment', 'target', 'decision_id', 'decision_revision', 'id', 'kind', 'revision', 'qty', 'price')
MAX = 2**53-1


def integer(x):
    return type(x) is int and 0 <= x <= MAX


def canonical(x):
    return json.dumps(x, sort_keys=True, separators=(',', ':'), allow_nan=False)


def operation(p):
    return dict({k: p[k] for k in ('id', 'kind', 'revision', 'qty', 'price')}, approved=True)


def execute(decision, plan, port, journal, approve):
    """approve is supplied by a trusted human-facing host, never by the AI proposal."""
    if not isinstance(plan, dict) or set(plan) != set(KEYS):
        return 'invalid_plan'
    p = json.loads(canonical(plan))
    if (p['environment'] != 'synthetic_only' or p['target'] != port.target
            or not isinstance(p['id'], str) or not re.fullmatch('[A-Z0-9-]{1,40}', p['id'])
            or p['kind'] not in ('configure', 'receipt', 'issue')
            or not all(integer(p[k]) for k in ('revision', 'decision_revision', 'qty', 'price'))):
        return 'invalid_plan'
    rows = journal.db.execute('SELECT id,plan,expected,verified FROM intents').fetchall()
    history = {i: (json.loads(a), json.loads(e), v) for i, a, e, v in rows}
    if any(a.get('target') != port.target for a, _, _ in history.values()):
        return 'target_hold'
    prior = history.get(p['id'])
    if prior and canonical(prior[0]) != canonical(p):
        return 'id_conflict'
    if any(not v and i != p['id'] for i, (_, _, v) in history.items()):
        return 'lane_hold'
    try:
        s = port.read()
        if (not all(integer(s[k]) for k in ('revision', 'stock', 'sales'))
                or type(s['configured']) is not bool or not isinstance(s['applied'], dict)):
            return 'invalid_readback'
    except Exception:
        return 'read_unavailable'
    verified = [(i, a, e) for i, (a, e, v) in history.items() if v]
    if any(canonical(s['applied'].get('op:'+i)) != canonical(operation(a)) for i, a, _ in verified):
        return 'history_hold'
    if set(s['applied']) - {'op:'+i for i in history}:
        return 'unattributed_effect'
    if prior and not prior[2]:
        return journal.verify(p['id'], s)  # read-only reconciliation, no approval or dispatch
    latest = max(verified, key=lambda row: row[2]['revision'])[2] if verified else dict(revision=0, configured=False, stock=0, sales=0)
    if any(canonical(s[k]) != canonical(v) for k, v in latest.items()):
        return 'history_hold'
    if prior:
        return 'already_verified'
    d = decision.get('decision', {})
    if (decision.get('environment') != 'synthetic_only' or d.get('status') != 'approved_for_mock'
            or d.get('id') != p['decision_id'] or type(d.get('revision')) is not int
            or d['revision'] != p['decision_revision'] or p['revision'] != s['revision']):
        return 'stale_or_unapproved_decision'
    qty = {'configure': 0, 'receipt': d.get('receipt_qty'), 'issue': d.get('sales_qty')}[p['kind']]
    price = d.get('sales_price_jpy') if p['kind'] == 'issue' else 0
    if not integer(qty) or not integer(price) or (qty, price) != (p['qty'], p['price']):
        return 'decision_mismatch'
    e = {k: s[k] for k in ('revision', 'configured', 'stock', 'sales')}
    if p['kind'] == 'configure':
        if s['configured']:
            return 'precondition'
        e['configured'] = True
    elif not s['configured'] or qty == 0 or (p['kind'] == 'issue' and qty > s['stock']):
        return 'precondition'
    elif p['kind'] == 'receipt':
        e['stock'] += qty
    else:
        e['stock'] -= qty
        e['sales'] += qty*price
    e['revision'] += 1
    if not all(integer(e[k]) for k in ('revision', 'stock', 'sales')):
        return 'overflow'
    if approve(d.get('owner'), canonical(p), canonical(e)) is not True:
        return 'human_gate'
    # Host must freeze decision/target during approval and own the browser exclusively.
    try:
        if canonical(port.read()) != canonical(s):
            return 'state_changed'
    except Exception:
        return 'read_unavailable'
    reserved = journal.reserve(p['id'], p, e)
    if reserved != 'reserved':
        return reserved
    try:
        port.apply(operation(p))
    except Exception:
        pass  # loss of response is not evidence of no effect
    try:
        return journal.verify(p['id'], port.read())
    except Exception:
        return 'result_unknown'
