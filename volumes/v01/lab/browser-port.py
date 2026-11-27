"""Synthetic E2E-001 browser port; no SAP or external URL access.
Run with an existing local mock.html. Only the owning process may access the page.
A caller must enforce approval and journaling before invoking apply().
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8765/mock.html"

class BrowserPort:
    def __init__(self, page, html):
        self.page = page
        self.blocked = []
        def route(r):
            if r.request.url == URL and r.request.method == "GET":
                r.fulfill(status=200, content_type="text/html; charset=utf-8", body=html)
            else:
                self.blocked.append(r.request.url)
                r.abort()
        page.context.route("**/*", route)
        page.goto(URL)
        self.check_target()

    def check_target(self):
        if self.page.url != URL or self.page.title() != "架空ERP実習 E2E-001":
            raise RuntimeError("unexpected_target")

    def read(self):
        self.check_target()
        s = json.loads(self.page.locator("#state").inner_text())
        if type(s.get("revision")) is not int or not isinstance(s.get("applied"), dict):
            raise RuntimeError("invalid_readback")
        return s

    def apply(self, a):
        self.check_target()
        if a.get("approved") is not True:
            raise RuntimeError("approval_required")
        p = self.page
        p.locator("#opId").fill(a["id"])
        p.locator("#kind").select_option(a["kind"])
        for field, key in [("rev", "revision"), ("qty", "qty"), ("price", "price")]:
            p.locator("#" + field).fill(str(a[key]))
        p.locator("#approval").check()
        self.check_target()
        p.locator("#apply").click(timeout=3000)
        return p.locator("#result").inner_text()


def selftest(port):
    results = []
    def check(name, condition):
        if not condition:
            raise AssertionError(name)
        results.append(name)
    def op(id, kind, revision, qty=0, price=0, approved=True):
        return dict(id=id, kind=kind, revision=revision, qty=qty, price=price, approved=approved)
    check("initial", port.read()["revision"] == 0)
    try:
        port.apply(op("CFG-001", "configure", 0, approved=False))
    except RuntimeError as e:
        check("unapproved", str(e) == "approval_required" and port.read()["revision"] == 0)
    else:
        raise AssertionError("unapproved")
    cfg = op("CFG-001", "configure", 0)
    port.apply(cfg)
    check("configure", port.read()["configured"] and port.read()["revision"] == 1)
    port.apply(cfg)
    check("replay", port.read()["revision"] == 1)
    check("stale", port.apply(op("GR-X", "receipt", 0, 10)).startswith("REJECTED") and port.read()["revision"] == 1)
    port.apply(op("GR-001", "receipt", 1, 10))
    check("receipt", port.read()["stock"] == 10 and port.read()["revision"] == 2)
    check("oversell", port.apply(op("GI-X", "issue", 2, 11, 150)).startswith("REJECTED") and port.read()["stock"] == 10)
    issue = op("GI-001", "issue", 2, 3, 150)
    port.apply(issue)
    s = port.read()
    check("issue", (s["revision"], s["stock"], s["sales"]) == (3, 7, 450))
    check("operation_identity", s["applied"]["op:GI-001"] == issue)
    port.page.reload()
    check("reload_readback", port.read() == s)
    # Deliberately use a harmless URL on the intercepted network, not a real SAP host.
    port.page.evaluate("fetch('/blocked-probe').catch(() => null)")
    check("network_denied", "http://127.0.0.1:8765/blocked-probe" in port.blocked)
    return results


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--chromium", help="Optional system Chromium executable")
    args = parser.parse_args()
    html = Path(__file__).with_name("mock.html").read_text(encoding="utf-8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, executable_path=args.chromium)
        try:
            context = browser.new_context(service_workers="block")
            port = BrowserPort(context.new_page(), html)
            print(json.dumps({"passed": selftest(port), "browser": browser.version}))
        finally:
            browser.close()
