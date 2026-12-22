#!/usr/bin/env python3
"""Run the explicitly enumerated synthetic CLI checks; no SAP, browser or AI calls."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
L = "volumes/v01/lab/"
# volume, name, path, arguments, result shape, expected assertions
SUITES = [
    (1, "E2E-001", "cases/e2e-001/validate.mjs", [], "lines", 8),
    (1, "decision-state", L+"decision-state-demo.mjs", [], "lines", 10),
    (1, "parallel", L+"parallel-demo.mjs", [], "stderr-lines", 9),
    (1, "fit-routing", L+"fit-routing-demo.mjs", [], "rows", 8),
    (1, "estimate", L+"estimate-demo.mjs", [], "tests", 13),
    (1, "IF-semantics", L+"if-semantics-demo.mjs", [], "booleans", 14),
    (1, "approved-operation", L+"approved-operation.mjs", ["--selftest"], "pairs", 11),
    (1, "operation-journal", L+"operation-journal.py", [], "names", 11),
    (1, "trusted-executor", L+"test-trusted-executor.py", [], "names", 17),
    (2, "FIELD-MAP-01", "volumes/v02/field-map-01/validate.mjs", [], "count-first", 16),
    (3, "CBC-BILL-01", "volumes/v03/cbc-bill-01/validate.mjs", [], "rows", 8),
    (4, "FIN-E2E-01", "volumes/v04/fin-e2e-01/validate.mjs", [], "rows-count-last", 14),
    (5, "decision-v05", "volumes/v05/lab/decision-v05/validate.mjs", [], "summary", 20),
    (5, "warehouse", "volumes/v05/lab/warehouse/validate.mjs", [], "lines", 10),
    (5, "freight", "volumes/v05/lab/freight/validate.mjs", [], "lines", 10),
    (5, "service", "volumes/v05/lab/service/validate.mjs", [], "lines", 10),
    (5, "credit", "volumes/v05/lab/credit/validate.mjs", [], "lines", 10),
    (5, "d75", "volumes/v05/lab/d75/validate.mjs", [], "lines", 16),
    (6, "version", "volumes/v06/lab/version/validate.mjs", [], "lines", 10),
    (6, "maintenance", "volumes/v06/lab/maintenance/validate.mjs", [], "lines", 10),
    (6, "qm", "volumes/v06/lab/qm/validate.mjs", [], "lines", 12),
    (6, "trace", "volumes/v06/lab/trace/validate.mjs", [], "lines", 12),
    (6, "partner", "volumes/v06/lab/partner/validate.mjs", [], "lines", 14),
    (6, "p75", "volumes/v06/lab/p75/validate.mjs", [], "lines", 24),
    (7, "resume", "volumes/v07/lab/resume/validate.mjs", [], "lines", 14),
    (7, "reconcile", "volumes/v07/lab/reconcile/validate.mjs", [], "lines", 16),
    (8, "orders", "volumes/v08/lab/orders/validate.mjs", [], "lines", 35),
]

def checked_count(stdout, stderr, kind, expected):
    if kind == "summary":
        stdout, summary = stdout.rstrip().rsplit("\n", 1)
        assert summary == f"{expected} passed, 0 failed"
        kind = "lines"
    if kind in ("lines", "stderr-lines"):
        lines = (stdout if kind == "lines" else stderr).splitlines()
        assert all(s.startswith("PASS ") and len(s)>5 for s in lines)
        names = [line.split()[1] for line in lines] if expected in (10,16,20) and kind=="lines" and all(line.startswith(("PASS warehouse-","PASS D75-")) for line in lines) else lines
    elif kind == "count-first":
        first, rest = stdout.split("\n", 1)
        assert first == f"{expected} checks PASS"
        assert json.loads(rest) == {"approved":3,"hold":3,"transaction_ready":False,
            "quantity_ea":24,"stale":[],"held":["IF","cutover","test_expectations"]}
        return expected
    else:
        if kind == "rows-count-last":
            stdout, summary = stdout.rstrip().rsplit("\n", 1)
            assert summary == f"{expected}/{expected} PASS"
            kind = "rows"
        data = json.loads(stdout)
        if kind == "rows":
            assert all(x["pass"] is True for x in data)
            names = [x["id"] for x in data]
        elif kind == "pairs":
            assert all(x[1] is True for x in data)
            names = [x[0] for x in data]
        elif kind == "names":
            names = data["passed"]
        elif kind in ("booleans", "tests"):
            data = data["tests"] if kind == "tests" else data
            assert all(v is True for v in data.values())
            names = list(data)
        else:
            raise ValueError(kind)
    assert len(names) == expected and all(isinstance(n,str) and n for n in names)
    assert len(set(names)) == expected
    return expected

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--through", type=int, choices=(3,4,5,6,7,8), default=8,
                   help="Last volume to include (default: 8)")
    p.add_argument("--report", type=Path)
    args=p.parse_args()
    if not __debug__:
        raise SystemExit("Do not run with Python optimization: assertions are required.")
    env={**os.environ, "PYTHONOPTIMIZE":"", "PYTHONDONTWRITEBYTECODE":"1"}
    report={"scope":"synthetic offline assertions only",
            "python":sys.version.split()[0], "through":args.through, "suites":[]}
    try:
        report["node"]=subprocess.check_output(["node","--version"], text=True, timeout=10).strip()
    except (OSError,subprocess.SubprocessError) as e:
        report["node"]=f"UNAVAILABLE: {e}"
    for volume,name,path,argv,kind,n in SUITES:
        if volume>args.through:
            continue
        row={"volume":volume,"name":name,"path":path,"expected_assertions":n,"status":"FAIL"}
        try:
            source=ROOT/path
            raw=source.read_bytes()
            row["source_sha256"]=hashlib.sha256(raw).hexdigest()
            cmd=[sys.executable if source.suffix==".py" else "node",str(source),*argv]
            r=subprocess.run(cmd,cwd=ROOT,env=env,capture_output=True,text=True,timeout=30)
            row.update(exit_code=r.returncode,stdout=r.stdout,stderr=r.stderr)
            if r.returncode != 0:
                raise RuntimeError(f"exit {r.returncode}")
            row["passed_assertions"]=checked_count(r.stdout,r.stderr,kind,n)
            row["status"]="PASS"
        except Exception as e:
            row["error"]=f"{type(e).__name__}: {e}"
        report["suites"].append(row)
        print(f"{row['status']} V{volume:02} {name}: {row.get('passed_assertions',0)}/{n}")
    # Ensure the served and local mock are identical; not a GUI test.
    try:
        equal=(ROOT/"docs/v01/e2e-001/index.html").read_bytes()==(ROOT/"volumes/v01/lab/mock.html").read_bytes()
    except OSError:
        equal=False
    report["mock_byte_equality"]="PASS" if equal else "FAIL"
    report["expected_assertions"]=sum(x["expected_assertions"] for x in report["suites"])
    report["passed_assertions"]=sum(x.get("passed_assertions",0) for x in report["suites"])
    report["status"]="PASS" if equal and all(x["status"]=="PASS" for x in report["suites"]) else "FAIL"
    print(f"{report['status']}: {report['passed_assertions']}/{report['expected_assertions']} assertions; mock identical: {equal}")
    if args.report:
        args.report.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    return 0 if report["status"]=="PASS" else 1

if __name__=="__main__":
    sys.exit(main())
