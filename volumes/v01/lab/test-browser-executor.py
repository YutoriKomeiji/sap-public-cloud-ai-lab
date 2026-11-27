"""Deterministic integration checks against the synthetic browser and SQLite."""
import argparse
import importlib
import json
import sqlite3
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

BrowserPort = importlib.import_module("browser-port").BrowserPort
Journal = importlib.import_module("operation-journal").Journal
execute = importlib.import_module("trusted-executor").execute
LAB = Path(__file__).resolve().parent


class FaultPort:
    """Inject dispatch and readback failures at the host boundary."""

    def __init__(self, browser_port):
        self.browser = browser_port
        self.target = "integration-fixture"
        self.mode = "normal"
        self.calls = 0
        self.readback_unavailable = False

    def read(self):
        if self.readback_unavailable:
            raise TimeoutError("injected readback failure")
        return self.browser.read()

    def apply(self, action):
        self.calls += 1
        result = self.browser.apply(action)
        if self.mode != "normal":
            self.readback_unavailable = self.mode == "unavailable"
            raise TimeoutError("injected loss after browser dispatch")
        return result


def check_integration(context):
    port = FaultPort(BrowserPort(context.new_page(), (LAB / "mock.html").read_text(encoding="utf-8")))
    decision = json.loads((LAB / "decision-state.json").read_text(encoding="utf-8"))
    d = decision["decision"]
    approvals = []
    passed = []

    def approve(owner, plan, expected):
        approvals.append((owner, plan, expected))
        return True

    def deny(*_):
        return False

    def plan(op_id, kind, revision, qty=0, price=0):
        return dict(
            environment="synthetic_only", target=port.target, decision_id=d["id"],
            decision_revision=d["revision"], id=op_id, kind=kind,
            revision=revision, qty=qty, price=price,
        )

    def check(name, actual, expected):
        if actual != expected:
            raise AssertionError((name, actual, expected))
        passed.append(name)

    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "journal.sqlite3"
        journal = Journal(path)
        try:
            config = plan("CFG-001", "configure", 0)
            receipt = plan("GR-001", "receipt", 1, d["receipt_qty"])
            issue = plan("GI-001", "issue", 2, d["sales_qty"], d["sales_price_jpy"])
            check("human_gate", execute(decision, config, port, journal, deny), "human_gate")
            check("no_unapproved_dispatch", port.calls, 0)
            check("configure", execute(decision, config, port, journal, approve), "effect_verified")
            port.mode = "lost_response"
            check("lost_response_readback", execute(decision, receipt, port, journal, approve), "effect_verified")
            check("duplicate_receipt", execute(decision, receipt, port, journal, deny), "already_verified")
            port.mode = "unavailable"
            check("unknown_result", execute(decision, issue, port, journal, approve), "result_unknown")
        finally:
            journal.close()

        journal = Journal(path)
        try:
            check("persistent_lane_hold", execute(decision, dict(issue, id="GI-002"), port, journal, deny), "lane_hold")
            check("readback_still_unavailable", execute(decision, issue, port, journal, deny), "read_unavailable")
            port.readback_unavailable = False
            port.browser.page.reload()
            check("reconcile_after_reload", execute(decision, issue, port, journal, deny), "effect_verified")
            check("verified_replay", execute(decision, issue, port, journal, deny), "already_verified")
            check("one_dispatch_per_operation", port.calls, 3)
            check("one_approval_per_dispatch", len(approvals), 3)
            final = port.read()
            check("final_values", (final["revision"], final["stock"], final["sales"]), (3, 7, 450))
            fresh = FaultPort(BrowserPort(context.new_page(), (LAB / "mock.html").read_text(encoding="utf-8")))
            check("lost_browser_state_holds", execute(decision, issue, fresh, journal, deny), "history_hold")
        finally:
            journal.close()
    return passed


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--chromium", help="Optional system Chromium executable")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        with playwright.chromium.launch(headless=True, executable_path=args.chromium) as browser:
            with browser.new_context(service_workers="block") as context:
                print(json.dumps({
                    "passed": check_integration(context),
                    "browser": browser.version,
                    "sqlite": sqlite3.sqlite_version,
                    "fault_injection": "host boundary",
                }))
