import importlib
import json
import tempfile
from pathlib import Path

execute = importlib.import_module('trusted-executor').execute
Journal = importlib.import_module('operation-journal').Journal


class FakePort:
    target = 'mock-instance-1'
    def __init__(self):
        self.state = dict(revision=0, configured=False, stock=0, sales=0, applied={})
        self.calls = 0
        self.mode = 'ok'
    def read(self):
        return json.loads(json.dumps(self.state))
    def apply(self, a):
        self.calls += 1
        if self.mode == 'drop':
            raise TimeoutError()
        s = self.state
        if a['kind'] == 'configure':
            s['configured'] = True
        elif a['kind'] == 'receipt':
            s['stock'] += a['qty']
        else:
            s['stock'] -= a['qty']
            s['sales'] += a['qty']*a['price']
        s['revision'] += 1
        s['applied']['op:'+a['id']] = a
        if self.mode == 'lost':
            raise TimeoutError()


def selftest():
    d = dict(environment='synthetic_only', decision=dict(id='D-003', revision=1, status='approved_for_mock', owner='fictional-business-owner', receipt_qty=10, sales_qty=3, sales_price_jpy=150))
    def plan(id, kind, revision, qty=0, price=0):
        return dict(environment='synthetic_only', target='mock-instance-1', decision_id='D-003', decision_revision=1, id=id, kind=kind, revision=revision, qty=qty, price=price)
    p = FakePort()
    checks = []
    def check(name, actual, expected):
        assert actual == expected, (name, actual, expected)
        checks.append(name)
    with tempfile.TemporaryDirectory() as tmp:
        db = Path(tmp)/'lab.db'
        j = Journal(db)
        def run(a, yes=True):
            return execute(d, a, p, j, lambda owner, plan, effect: yes)
        cfg = plan('CFG-001', 'configure', 0)
        gr = plan('GR-001', 'receipt', 1, 10)
        gi = plan('GI-001', 'issue', 2, 3, 150)
        check('reject_extra_key', run(dict(cfg, approved=True)), 'invalid_plan')
        check('wrong_target', run(dict(cfg, target='other')), 'invalid_plan')
        check('bool_not_int', run(dict(cfg, revision=False)), 'invalid_plan')
        check('human_gate', run(cfg, False), 'human_gate')
        check('no_unapproved_dispatch', p.calls, 0)
        check('stale_decision', run(dict(cfg, decision_revision=2)), 'stale_or_unapproved_decision')
        check('configure', run(cfg), 'effect_verified')
        check('changed_id_payload', run(dict(cfg, qty=1)), 'id_conflict')
        p.mode = 'lost'
        check('lost_response', run(gr), 'effect_verified')
        check('replay', run(gr), 'already_verified')
        p.mode = 'drop'
        check('unknown', run(gi), 'result_unknown')
        j.close()
        j = Journal(db)
        check('restart_no_retry', run(gi), 'result_unknown')
        check('new_id_hold', run(dict(gi, id='GI-002')), 'lane_hold')
        check('dispatch_count', p.calls, 3)
        p.mode = 'ok'
        p.apply(dict(id='GI-001', kind='issue', revision=2, qty=3, price=150, approved=True))  # simulate late effect
        check('late_effect_reconcile_without_approval', run(gi, False), 'effect_verified')
        check('final_business_values', (p.state['stock'], p.state['sales']), (7,450))
        p.state = FakePort().state
        check('reset_detected', run(plan('CFG-002','configure',0)), 'history_hold')
        j.close()
    return checks


if __name__ == '__main__':
    print(json.dumps({'passed': selftest()}))
