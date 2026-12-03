"""Stage 12b refactor gate: capture every route of the AIC app, so a later run can be compared pixel for pixel.

For every route and view at 1440x900 and 390x844 (reduced motion, so the load sequence, reveals and marquee rest):
  load, wait for fonts, hide the scrollbar (evals/lessons.md 1), scroll top to bottom and back (lesson 2), park the
  mouse in a corner (lesson 7), then save a full-page PNG and an outline of the page: tags, classes, ids, roles,
  aria-* and the other rendering attributes, plus visible text runs. data-* attributes are left out of the outline,
  because removing them as behaviour hooks is the point of the refactor.
Console errors, warnings (hydration included) and page errors are recorded per capture.

  python build/refactor/capture.py --port 8870 --out baseline
  python build/refactor/capture.py --port 8871 --out after [--only /brand,/creator] [--widths 390]
Writes build/refactor/<out>/routes/<name>-<width>.png and <out>/routes.json.
"""
import argparse
import json
import os
import re
import sys

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
WIDTHS = [(1440, 900), (390, 844)]

ROUTES = [
    "/", "/request-access", "/apply", "/invite", "/terms", "/privacy",
    "/sign-in", "/forgot-password", "/reset-password",
    "/onboarding/brand", "/onboarding/creator",
    "/admin", "/admin/brands", "/admin/brands/haverly-skin", "/admin/creators",
    "/admin/creators/imani-brooks", "/admin/applications", "/admin/campaigns",
    "/admin/links", "/admin/commissions", "/admin/statements",
    "/admin/statements/imani-brooks-2026-10", "/admin/reports", "/admin/analytics",
    "/admin/users", "/admin/sync", "/admin/settings",
    "/brand", "/brand/campaigns", "/brand/creators", "/brand/placements",
    "/brand/links", "/brand/reports", "/brand/settings",
    "/creator", "/creator/links", "/creator/statements", "/creator/profile",
    "/this-page-does-not-exist",
]
# views reached by query or hash, each captured as its own entry
VARIANTS = [
    "/brand?view=settling", "/brand?view=projected", "/brand?as=admin",
    "/brand/campaigns#winter-glow", "/brand/campaigns#holiday-sets", "/brand/campaigns#retinol-launch",
    "/brand/creators?page=2", "/brand/links?creator=Imani%20Brooks",
    "/brand/settings#team", "/brand/settings#api-keys",
    "/onboarding/brand?step=2", "/invite?closed", "/reset-password?expired",
    "/admin/statements?month=2026-11", "/admin/statements?month=2026-10&status=Approved",
    "/admin/statements/imani-brooks-2026-10#2026-11",
    "/admin/commissions?creator=Sadie%20Quinn", "/admin/brands#add-brand",
    "/admin/settings#white-label", "/admin/settings#subscriptions", "/admin/settings#api-keys", "/admin/settings#discord",
    "/admin/brands/haverly-skin#team",
]

OUTLINE_JS = r"""
() => {
  const SKIP = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'NEXT-ROUTE-ANNOUNCER', 'NOSCRIPT', 'TITLE', 'TEMPLATE']);
  const lines = [];
  const txt = (s) => s.replace(/[ \t\n\r\f]+/g, ' ');
  function attrs(el) {
    const a = [];
    for (const at of el.attributes) {
      if (at.name.startsWith('data-')) continue;
      let v = at.value;
      if (at.name === 'style') v = v.replace(/\s+/g, '').replace(/;$/, '');
      a.push(at.name + '=' + JSON.stringify(v));
    }
    a.sort();
    return a.join(' ');
  }
  function walk(node, depth) {
    let buf = '';
    const flush = () => { const t = txt(buf).trim(); if (t) lines.push('  '.repeat(depth) + '"' + t + '"'); buf = ''; };
    for (const n of node.childNodes) {
      if (n.nodeType === 3) { buf += n.nodeValue; continue; }
      if (n.nodeType !== 1) continue;
      if (SKIP.has(n.tagName)) continue;
      flush();
      lines.push('  '.repeat(depth) + '<' + n.tagName.toLowerCase() + ' ' + attrs(n) + '>');
      walk(n, depth + 1);
    }
    flush();
  }
  /* Next's empty metadata outlet <div hidden> first in the body is the framework's */
  walk(document.body, 0);
  return { lines, htmlClass: document.documentElement.className, htmlStyle: document.documentElement.getAttribute('style') || '',
           title: document.title, width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight };
}
"""

HIDE_SCROLLBAR = "html{scrollbar-width:none} ::-webkit-scrollbar{display:none} *{caret-color:transparent !important}"


def slug(route):
    s = route.strip("/") or "home"
    return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")


def prepare(page, h):
    page.add_style_tag(content=HIDE_SCROLLBAR)
    page.evaluate("document.fonts ? document.fonts.ready.then(() => true) : true")
    total = page.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < total:
        page.evaluate("window.scrollTo(0, %d)" % y)
        page.wait_for_timeout(60)
        y += int(h * 0.8)
        total = page.evaluate("document.documentElement.scrollHeight")
    page.evaluate("window.scrollTo(0, 0)")
    page.mouse.move(1, 1)
    page.wait_for_timeout(700)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--only")
    ap.add_argument("--widths", default="1440,390")
    args = ap.parse_args()
    out = os.path.join(HERE, args.out, "routes")
    os.makedirs(out, exist_ok=True)
    widths = [wh for wh in WIDTHS if str(wh[0]) in args.widths.split(",")]
    routes = ROUTES + VARIANTS
    if args.only:
        want = args.only.split(",")
        routes = [r for r in routes if r in want or r.split("?")[0].split("#")[0] in want]
    index_path = os.path.join(HERE, args.out, "routes.json")
    results = {}
    if os.path.exists(index_path):
        with open(index_path, encoding="utf-8") as f:
            results = json.load(f)
    base = "http://127.0.0.1:%d" % args.port
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for route in routes:
            for w, h in widths:
                name = "%s-%d" % (slug(route), w)
                ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, reduced_motion="reduce")
                page = ctx.new_page()
                logs = []
                page.on("console", lambda m: logs.append("%s: %s" % (m.type, m.text[:300])) if m.type in ("error", "warning") else None)
                page.on("pageerror", lambda e: logs.append("pageerror: %s" % str(e)[:300]))
                resp = page.goto(base + route, wait_until="load")
                page.wait_for_timeout(300)
                prepare(page, h)
                data = page.evaluate(OUTLINE_JS)
                shot = os.path.join(out, name + ".png")
                page.screenshot(path=shot, full_page=True)
                ctx.close()
                if "does-not-exist" in route:
                    logs = [l for l in logs if "status of 404" not in l]
                results[name] = {"route": route, "width": w, "status": resp.status if resp else 0, "console": logs,
                                 "outline": data["lines"], "htmlClass": data["htmlClass"], "htmlStyle": data["htmlStyle"],
                                 "title": data["title"], "size": [data["width"], data["height"]]}
                print("%-58s %s  console %d" % (name, results[name]["status"], len(logs)))
                sys.stdout.flush()
        browser.close()
    with open(index_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=1)
    print("%d captures in %s" % (len(results), args.out))


if __name__ == "__main__":
    main()
