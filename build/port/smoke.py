"""App-only smoke check for the Next.js platform (no static reference needed).

Usage: python build/port/smoke.py <port>
Visits every route at 1440x900 and 390x844 and reports console errors and
warnings, page errors, failed or 4xx/5xx requests, links still pointing at
.html files, and internal links whose target does not answer 200.
"""
import sys
import urllib.request
import urllib.error
from urllib.parse import urljoin, urlparse

from playwright.sync_api import sync_playwright

PORT = sys.argv[1] if len(sys.argv) > 1 else "8862"
BASE = f"http://127.0.0.1:{PORT}"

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
]
VIEWPORTS = [(1440, 900), (390, 844)]


def status_of(url):
    try:
        with urllib.request.urlopen(url, timeout=15) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception as e:  # noqa: BLE001
        return f"error {e}"


def main():
    problems = []
    hrefs = set()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for w, h in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": w, "height": h})
            page = ctx.new_page()
            for route in ROUTES:
                issues = []
                page.on("console", lambda m, i=issues: i.append(f"console {m.type}: {m.text[:200]}") if m.type in ("error", "warning") else None)
                page.on("pageerror", lambda e, i=issues: i.append(f"pageerror: {str(e)[:200]}"))
                page.on("requestfailed", lambda r, i=issues: i.append(f"requestfailed: {r.url}"))
                page.on("response", lambda r, i=issues: i.append(f"http {r.status}: {r.url}") if r.status >= 400 and r.url.startswith(BASE) else None)
                resp = page.goto(BASE + route, wait_until="networkidle")
                if resp is None or resp.status != 200:
                    issues.append(f"route status {resp.status if resp else 'none'}")
                page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                page.wait_for_timeout(400)
                broken_imgs = page.evaluate(
                    "[...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map(i => i.currentSrc || i.src)"
                )
                for b in broken_imgs:
                    issues.append(f"broken image: {b}")
                for href in page.evaluate("[...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'))"):
                    hrefs.add((route, href))
                page.remove_listener("console", page.listeners("console")[0]) if hasattr(page, "listeners") else None
                if issues:
                    problems.append((f"{route} @{w}", issues))
                page.close()
                page = ctx.new_page()
            ctx.close()
        browser.close()

    checked = {}
    link_problems = []
    for src, href in sorted(hrefs):
        if href.startswith(("mailto:", "tel:", "#", "javascript:")):
            continue
        url = urljoin(BASE + src, href)
        parsed = urlparse(url)
        if parsed.netloc != urlparse(BASE).netloc:
            continue
        if parsed.path.endswith(".html"):
            link_problems.append(f"{src}: link still points at .html: {href}")
        target = f"{BASE}{parsed.path}"
        if target not in checked:
            checked[target] = status_of(target)
        if checked[target] != 200:
            link_problems.append(f"{src}: {href} -> {checked[target]}")

    unknown = status_of(BASE + "/no-such-page")
    print(f"Routes checked: {len(ROUTES)} x {len(VIEWPORTS)} widths")
    print(f"Internal link targets checked: {len(checked)}")
    print(f"Unknown route status: {unknown} (expect 404)")
    if not problems and not link_problems:
        print("RESULT: clean")
    for where, issues in problems:
        print(f"\n{where}")
        for i in sorted(set(issues)):
            print(f"  - {i}")
    if link_problems:
        print("\nLinks:")
        for l in sorted(set(link_problems)):
            print(f"  - {l}")


if __name__ == "__main__":
    main()
