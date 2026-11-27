"""SQLite reference journal for synthetic operations; not an authentication system.
Reserve before dispatch. An unresolved intent is never automatically dispatched again.
Use a single trusted executor; the journal serializes reservations, not external writes.
"""
import json
import sqlite3
import tempfile
from pathlib import Path


def canonical(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False)


class Journal:
    def __init__(self, path):
        self.db = sqlite3.connect(path, isolation_level=None, timeout=5)
        self.db.execute("PRAGMA synchronous=FULL")
        self.db.execute("CREATE TABLE IF NOT EXISTS intents (id TEXT PRIMARY KEY, plan TEXT NOT NULL, expected TEXT NOT NULL, verified INTEGER NOT NULL DEFAULT 0)")

    def reserve(self, op_id, plan, expected):
        if plan.get("environment") != "synthetic_only" or plan.get("id") != op_id:
            raise ValueError("invalid_plan")
        p, e = canonical(plan), canonical(expected)
        self.db.execute("BEGIN IMMEDIATE")
        try:
            row = self.db.execute("SELECT plan, expected, verified FROM intents WHERE id=?", (op_id,)).fetchone()
            if row:
                result = "id_conflict" if row[:2] != (p, e) else ("already_verified" if row[2] else "reconcile_only")
            elif self.db.execute("SELECT 1 FROM intents WHERE verified=0 LIMIT 1").fetchone():
                result = "lane_hold"
            else:
                self.db.execute("INSERT INTO intents(id,plan,expected) VALUES(?,?,?)", (op_id, p, e))
                result = "reserved"
            self.db.execute("COMMIT")
            return result
        except BaseException:
            self.db.execute("ROLLBACK")
            raise

    def verify(self, op_id, observed):
        self.db.execute("BEGIN IMMEDIATE")
        try:
            row = self.db.execute("SELECT plan,expected,verified FROM intents WHERE id=?", (op_id,)).fetchone()
            if not row:
                result = "unattributed_effect"
            elif row[2]:
                result = "already_verified"
            else:
                plan, expected = map(json.loads, row[:2])
                operation = {k: plan[k] for k in ("id", "kind", "revision", "qty", "price")}
                operation["approved"] = True
                actual = observed.get("applied", {}).get("op:" + op_id)
                if actual is None:
                    result = "result_unknown"
                elif canonical(actual) != canonical(operation) or any(canonical(observed.get(k)) != canonical(v) for k, v in expected.items()):
                    result = "effect_mismatch"
                else:
                    self.db.execute("UPDATE intents SET verified=1 WHERE id=?", (op_id,))
                    result = "effect_verified"
            self.db.execute("COMMIT")
            return result
        except BaseException:
            self.db.execute("ROLLBACK")
            raise

    def close(self):
        self.db.close()


def selftest():
    checks = []
    def check(name, actual, expected):
        if actual != expected:
            raise AssertionError((name, actual, expected))
        checks.append(name)
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "journal.sqlite3"
        plan = dict(environment="synthetic_only", id="CFG-001", kind="configure", revision=0, qty=0, price=0)
        expected = dict(revision=1, configured=True, stock=0, sales=0)
        applied = {k: plan[k] for k in ("id", "kind", "revision", "qty", "price")}
        applied["approved"] = True
        state = dict(expected, applied={"op:CFG-001": applied})
        j = Journal(path)
        check("reserve", j.reserve(plan["id"], plan, expected), "reserved")
        j.close()
        j = Journal(path)
        k = Journal(path)
        check("restart_no_dispatch", j.reserve(plan["id"], plan, expected), "reconcile_only")
        check("second_connection_hold", k.reserve("CFG-002", dict(plan, id="CFG-002"), expected), "lane_hold")
        check("changed_intent", j.reserve(plan["id"], dict(plan, qty=1), expected), "id_conflict")
        check("missing_effect", j.verify(plan["id"], dict(applied={})), "result_unknown")
        check("unattributed", j.verify("OTHER", state), "unattributed_effect")
        check("wrong_effect", j.verify(plan["id"], dict(state, stock=1)), "effect_mismatch")
        check("type_mismatch", j.verify(plan["id"], dict(state, configured=1)), "effect_mismatch")
        check("reconciled", j.verify(plan["id"], state), "effect_verified")
        check("verified_no_dispatch", k.reserve(plan["id"], plan, expected), "already_verified")
        check("next_after_resolution", k.reserve("GR-001", dict(plan, id="GR-001", kind="receipt", revision=1, qty=10), dict(expected, revision=2, stock=10)), "reserved")
        j.close()
        k.close()
    return checks


if __name__ == "__main__":
    print(json.dumps({"passed": selftest(), "sqlite": sqlite3.sqlite_version}))
