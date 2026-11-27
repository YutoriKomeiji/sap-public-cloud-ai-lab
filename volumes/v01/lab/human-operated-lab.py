"""Human-operated synthetic lab host. The host owns the synthetic browser and journal.
Do not expose this script or BrowserPort as an unrestricted AI tool.
"""
import argparse
import importlib
import json
import tempfile
import uuid
from pathlib import Path

from playwright.sync_api import sync_playwright

BrowserPort = importlib.import_module("browser-port").BrowserPort
Journal = importlib.import_module("operation-journal").Journal
execute = importlib.import_module("trusted-executor").execute


def approve(owner, plan, effect):
    print("Fictional business owner:", owner)
    print("Exact plan:", plan)
    print("Expected effect:", effect)
    return input("Type APPROVE to authorize this single synthetic action: ") == "APPROVE"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--chromium", help="Optional system Chromium executable")
    args = parser.parse_args()
    folder = Path(tempfile.mkdtemp(prefix="dan106-synthetic-"))
    decision = json.loads(Path(__file__).with_name("decision-state.json").read_text(encoding="utf-8"))
    html = Path(__file__).with_name("mock.html").read_text(encoding="utf-8")
    journal = Journal(folder / "journal.sqlite3")
    print("Retained journal:", folder)
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=False, executable_path=args.chromium)
            try:
                context = browser.new_context(service_workers="block")
                port = BrowserPort(context.new_page(), html)
                port.target = str(uuid.uuid4())
                print("Synthetic instance:", port.target)
                print("Initial screen:", port.page.locator("body").aria_snapshot())
                pending = None
                while True:
                    try:
                        print("Readback:", json.dumps(port.read(), ensure_ascii=False))
                    except Exception as error:
                        print("Readback unavailable:", type(error).__name__)
                    if pending is not None:
                        if input("Type RECONCILE to read back the held operation, or Enter to stop: ") != "RECONCILE":
                            break
                        status = execute(decision, pending, port, journal, lambda *_: False)
                        print("Reconciliation:", status)
                        if status in ("effect_verified", "already_verified"):
                            pending = None
                        continue
                    raw = input("Paste an exact AI-proposed plan JSON; empty to stop: ")
                    if not raw.strip():
                        break
                    try:
                        plan = json.loads(raw)
                        status = execute(decision, plan, port, journal, approve)
                    except Exception as error:
                        print("HOLD:", type(error).__name__)
                        break
                    print("Result:", status)
                    if status in ("result_unknown", "effect_mismatch"):
                        pending = plan
                        print("HOLD: only readback reconciliation is available for this operation.")
                    elif status not in ("effect_verified", "already_verified", "human_gate", "invalid_plan", "decision_mismatch", "stale_or_unapproved_decision", "precondition"):
                        print("HOLD: retain journal and observations. Do not start another session as recovery.")
                        break
            finally:
                browser.close()
    finally:
        journal.close()


if __name__ == "__main__":
    main()
