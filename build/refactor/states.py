"""Stage 12b refactor gate: the key interaction states, captured so a later run can be compared exactly.

Each scenario loads a route, drives it with selectors that survive the refactor (roles, accessible names, text, ids
and classes; never data-* hooks), and at each `shot` saves a viewport PNG; `read`, `focused`, `url`, `clipboard`
and `download` steps add readouts. Reduced motion, so the 180ms swaps settle at once.

  python build/refactor/states.py --port 8870 --out baseline [--only name,name]
Writes build/refactor/<out>/states/<scenario>--<shot>.png and <out>/states.json (one entry per shot, readouts on
the scenario's last shot).
"""
import argparse
import json
import os
import re
import sys

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
HIDE_SCROLLBAR = "html{scrollbar-width:none} ::-webkit-scrollbar{display:none} *{caret-color:transparent !important}"

READ_JS = r"""([sel, what]) => {
  const els = [...document.querySelectorAll(sel)];
  if (what === 'count') return els.length;
  if (what === 'visible') return els.filter(e => !e.closest('[hidden]') && e.getClientRects().length).length;
  const e = els.find(x => x.getClientRects().length) || els[0];
  if (!e) return null;
  if (what === 'text') return (e.innerText || e.textContent).replace(/\s+/g, ' ').trim();
  if (what === 'open') return !!e.open;
  if (what === 'hidden') return !!e.closest('[hidden]') || !e.getClientRects().length;
  if (what.startsWith('attr:')) return e.getAttribute(what.slice(5));
  if (what === 'class') return e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className;
  return null;
}"""

# finite CSS animations and transitions (a dialog's panelIn, a scrub's .15s) end before a shot; looping ones are left
SETTLE_JS = """() => Promise.race([
  Promise.all(document.getAnimations().filter(a => a.effect && a.effect.getComputedTiming().endTime !== Infinity)
    .map(a => a.finished.catch(() => null))),
  new Promise(r => setTimeout(r, 1500))]).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))"""

FOCUSED_JS = """(() => { const e = document.activeElement; if (!e) return null;
  return e.tagName + '|' + (e.id || '') + '|' + (e.getAttribute('aria-label') || (e.textContent || '').replace(/\\s+/g,' ').trim().slice(0, 50)); })()"""

B = "role=button"


def S():
    """scenario name -> (width, route, steps)"""
    return {
        # ---- brand overview ----
        "bo-views": (1440, "/brand", [
            ("click", B + '[name="Settling"]'), ("wait", 250), ("shot", "settling"),
            ("read", ".m-figure", "text"), ("read", ".m-kpiStrip", "text"), ("read", ".o-topCreators .m-board", "text"),
            ("click", B + '[name="Projected"]'), ("wait", 250), ("shot", "projected"),
            ("read", ".m-figure", "text"), ("read", ".m-placements", "text"), ("url",),
            ("click", B + '[name="Final"]'), ("wait", 250), ("url",),
        ]),
        "bo-scrub": (1440, "/brand", [
            ("focus", ".m-chartTile__plot"), ("press", "ArrowLeft"), ("press", "ArrowLeft"), ("press", "ArrowLeft"),
            ("shotel", "left3", ".m-chartTile"), ("read", ".m-chartTile__head", "text"),
            ("press", "Home"), ("shotel", "home", ".m-chartTile"), ("read", ".m-chartTile__head", "text"),
            ("click", ".m-kpi >> nth=0"), ("wait", 250), ("focus", ".m-chartTile__plot"), ("press", "End"),
            ("shotel", "clicks-end", ".m-chartTile"), ("read", ".m-chartTile__plot", "attr:aria-label"),
            ("blur",), ("shotel", "rest", ".m-chartTile"),
        ]),
        "bo-hover": (1440, "/brand", [
            ("hoverat", ".m-chartTile__plot", 0.5, 0.6), ("wait", 100), ("shotel", "chart-mid", ".m-chartTile"),
            ("hover", ".m-window14__day >> nth=5"), ("shotel", "window-day", ".m-figure"),
        ]),
        "bo-range": (1440, "/brand", [
            ("click", ".o-overviewHead__range"), ("shot", "panel"), ("focused",),
            ("click", "#panel-range >> " + B + "[name=/Last 7 days/]"), ("wait", 250), ("shot", "seven"),
            ("read", ".m-figure", "text"), ("read", ".m-kpiStrip", "text"), ("read", ".m-chartTile__axis", "text"),
            ("read", ".o-overviewHead__range", "attr:aria-label"), ("focused",),
            ("click", ".o-appTop__range"), ("click", "#panel-range >> " + B + "[name=/Last 14 days/]"), ("wait", 250),
            ("shot", "fourteen"), ("read", ".m-figure", "text"),
        ]),
        "bo-range-390": (390, "/brand", [
            ("click", ".o-overviewHead__range"), ("shot", "panel"),
            ("click", "#panel-range >> " + B + "[name=/Last 7 days/]"), ("wait", 250), ("shot", "seven"),
        ]),
        "bo-places": (1440, "/brand", [
            ("click", ".o-topCreators__chips >> " + B + '[name="Link-in-bio"]'), ("wait", 400),
            ("shotel", "lib", ".o-topCreators"), ("read", ".o-topCreators .m-board", "text"),
        ]),
        "bo-places-390": (390, "/brand", [
            ("select", ".o-topCreators__select select", "mc"), ("wait", 400), ("shotel", "mc", ".o-topCreators"),
        ]),
        "bo-export": (1440, "/brand", [("download", B + '[name="Export CSV"]'), ("shot", "toast"), ("read", ".m-toast", "text")]),
        "bo-share": (1440, "/brand", [("click", B + '[name="Share report"]'), ("wait", 200), ("clipboard",), ("read", ".m-toast", "text")]),
        "bo-admin": (1440, "/brand?as=admin", [("shot", "banner")]),
        # ---- chrome ----
        "panels-search": (1440, "/brand/placements", [
            ("click", ".o-appTop__search"), ("shot", "open"), ("focused",),
            ("type", "imani"), ("wait", 100), ("shot", "typed"), ("read", "#panel-search", "text"),
            ("press", "ArrowDown"), ("focused",), ("press", "Escape"), ("read", "#panel-search", "hidden"), ("focused",),
            ("click", ".o-appTop__search"), ("type", "zzz"), ("shot", "none"),
        ]),
        "panels-search-390": (390, "/brand", [("click", ".o-appTop__searchIcon"), ("shot", "sheet"), ("click", "#panel-search .m-panel__close"), ("shot", "closed"), ("focused",)]),
        "panels-notes": (1440, "/admin", [
            ("click", ".o-appTop__bell"), ("shot", "open"), ("click", "text=Mark all as read"), ("shot", "read"),
            ("read", ".o-appTop__bell", "attr:aria-label"), ("focused",), ("mouse", 700, 600), ("read", "#panel-notes", "hidden"),
            ("shot", "closed"),
        ]),
        "panels-account": (1440, "/creator", [("click", ".o-appTop__me"), ("shot", "open"), ("press", "Escape"), ("focused",)]),
        "panels-account-390": (390, "/brand", [("click", ".o-appTop__me"), ("shot", "open")]),
        "switcher": (1440, "/admin", [
            ("click", ".m-switch__btn"), ("shot", "open"), ("focused",), ("press", "ArrowDown"), ("focused",),
            ("press", "Escape"), ("shot", "closed"), ("focused",),
        ]),
        "drawer-390": (390, "/brand/links", [
            ("click", ".o-appTop__menu"), ("wait", 100), ("shot", "open"), ("focused",),
            ("press", "Escape"), ("wait", 400), ("shot", "closed"), ("focused",),
        ]),
        "drawer-admin-390": (390, "/admin/creators", [("click", ".o-appTop__menu"), ("wait", 100), ("shot", "open"), ("mouse", 375, 420), ("wait", 400), ("shot", "closed")]),
        "public-menu-390": (390, "/", [
            ("click", ".o-siteHeader__menuBtn"), ("shot", "open"), ("focused",), ("press", "Escape"), ("shot", "closed"), ("focused",),
        ]),
        "tabbar-390": (390, "/creator/links", [("shot", "bar"), ("read", ".o-appTabs [aria-current]", "text")]),
        "retry": (1440, "/admin", [
            ("click", B + '[name="Retry now"] >> nth=0'), ("wait", 300), ("shot", "syncing"),
            ("read", ".o-appTop__sync", "text"), ("read", ".m-toast", "text"),
            ("wait", 2300), ("shot", "failed"), ("read", ".m-toast", "text"),
            ("wait", 3000), ("shot", "after"), ("read", ".m-toast", "text"), ("read", ".m-toast", "class"),
        ]),
        "retry-sync": (1440, "/admin/sync", [("click", B + '[name=/Retry now/] >> nth=0'), ("wait", 300), ("shot", "syncing"), ("wait", 2400), ("shot", "done")]),
        # ---- tables ----
        "table-sort": (1440, "/brand/creators", [
            ("click", "th:nth-child(5) button"), ("shot", "desc"), ("read", "tbody tr:first-child", "text"),
            ("click", "th:nth-child(5) button"), ("shot", "asc"), ("read", "tbody tr:first-child", "text"),
            ("click", "th:nth-child(1) button"), ("read", "tbody tr:first-child", "text"),
        ]),
        "table-search": (1440, "/brand/creators", [
            ("fill", "main input[type=search]", "sadie"), ("shot", "sadie"), ("read", "tbody tr", "visible"),
            ("fill", "main input[type=search]", "zzzz"), ("shot", "empty"),
            ("click", "text=Clear filters"), ("shot", "cleared"), ("focused",),
        ]),
        "table-pages": (1440, "/brand/creators", [
            ("click", B + '[name=/Next/]'), ("shot", "p2"), ("focused",), ("click", B + '[name=/Previous/]'), ("shot", "p1"), ("focused",),
        ]),
        "table-pages-q": (1440, "/brand/creators?page=2", [("shot", "p2")]),
        "chips": (1440, "/admin/campaigns", [
            ("click", ".a-chip >> text=Ended"), ("shot", "ended"), ("read", "tbody tr", "visible"),
            ("click", ".a-chip >> text=Ended"), ("shot", "all"),
        ]),
        "views": (1440, "/admin/creators", [
            ("click", ".a-chip >> text=Invited"), ("shot", "invited"), ("click", ".a-chip >> text=Applied"), ("shot", "applied"),
        ]),
        "bulk": (1440, "/admin/statements", [
            ("click", "tbody tr:nth-child(1) input[type=checkbox] >> visible=true"), ("click", "tbody tr:nth-child(2) input[type=checkbox] >> visible=true"),
            ("shot", "two"), ("click", B + '[name="Approve selected"]'), ("shot", "approved"),
            ("click", "thead input[type=checkbox] >> visible=true"), ("shot", "all"),
        ]),
        "bulk-clear": (1440, "/admin/statements", [
            ("click", "tbody tr:nth-child(1) input[type=checkbox] >> visible=true"),
            ("click", B + '[name=/Clear/] >> visible=true'), ("shot", "cleared"), ("focused",),
        ]),
        "month": (1440, "/admin/statements", [("select", "main select >> nth=0", "2026-11"), ("shot", "nov")]),
        "table-copy": (1440, "/brand/links", [("click", "tbody tr:first-child .m-table__copy"), ("wait", 200), ("shot", "copied"), ("read", ".m-toast", "text"), ("clipboard",)]),
        "export-table": (1440, "/admin/creators", [("download", B + '[name=/Export CSV/] >> visible=true'), ("read", ".m-toast", "text")]),
        "row-sheet": (1440, "/brand/creators", [
            ("click", "tbody tr:first-child .m-table__link"), ("wait", 100), ("shot", "open"), ("read", "dialog.m-rowSheet", "attr:aria-label"),
            ("read", "dialog.m-rowSheet", "text"), ("focused",), ("press", "Escape"), ("read", "dialog.m-rowSheet", "open"), ("focused",),
        ]),
        "row-sheet-390": (390, "/admin/creators", [("click", "tbody tr:nth-child(2) .m-table__link >> visible=true"), ("wait", 100), ("shot", "open"), ("read", "dialog.m-rowSheet[open]", "text")]),
        "row-sheet-statement": (1440, "/admin/statements", [("click", "tbody tr:nth-child(3) .m-table__link >> visible=true"), ("wait", 100), ("shot", "open"), ("read", "dialog.m-rowSheet[open]", "text")]),
        "row-sheet-rowclick": (1440, "/brand/creators", [("click", "tbody tr:nth-child(3) td:nth-child(4)"), ("wait", 100), ("shot", "open"), ("read", "dialog.m-rowSheet[open]", "text")]),
        "creator-param": (1440, "/brand/links?creator=Imani%20Brooks", [("shot", "filtered"), ("read", "tbody tr", "visible")]),
        # ---- dialogs ----
        "dialog-add-brand": (1440, "/admin/brands", [
            ("click", B + '[name="Add brand"]'), ("shot", "open"), ("focused",),
            ("click", "#add-brand .m-dialog__foot .a-button.-primary"), ("shot", "errors"), ("focused",),
            ("type", "Acme"), ("shot", "typing"),
            ("press", "Escape"), ("read", "#add-brand", "open"), ("focused",),
        ]),
        "dialog-hash": (1440, "/admin/brands#add-brand", [("shot", "open")]),
        "campaign-chain": (1440, "/admin/campaigns", [
            ("click", B + '[name="Create campaign"]'), ("shot", "create"),
            ("fillall", "#create-campaign input:not([type=date])", "Spring test"), ("fillall", "#create-campaign input[type=date]", "2026-12-10"),
            ("click", "#create-campaign .m-dialog__foot .a-button.-primary"), ("wait", 300), ("shot", "invite"),
            ("click", "#invite-creators input[type=checkbox] >> nth=0"), ("click", "#invite-creators input[type=checkbox] >> nth=2"), ("shot", "picked"),
            ("fill", "#invite-creators input[type=search]", "sad"), ("shot", "search"),
            ("click", "#invite-creators .a-button.-primary"), ("wait", 300), ("shot", "sent"), ("read", ".m-toast", "text"),
        ]),
        "dialog-invite-user": (1440, "/admin/users", [
            ("click", B + '[name="Invite user"]'), ("shot", "open"), ("select", "#invite-user select >> nth=0", "Brand"), ("shot", "brand"),
        ]),
        "email-preview": (1440, "/brand/reports", [
            ("click", B + '[name="Send a test"]'), ("shot", "open"), ("click", "#t-em"), ("shot", "monthly"), ("press", "Escape"), ("focused",),
        ]),
        "disconnect": (1440, "/brand/settings", [
            ("click", B + '[name="Disconnect"]'), ("shot", "dialog"), ("click", "dialog[open] .a-button.-primary, dialog[open] .a-button.-danger"),
            ("wait", 300), ("shot", "done"), ("read", ".m-toast", "text"),
        ]),
        "revoke": (1440, "/brand/settings#api-keys", [
            ("click", B + '[name=/Revoke/] >> nth=0'), ("shot", "dialog"), ("click", "dialog[open] .a-button.-primary, dialog[open] .a-button.-danger"),
            ("wait", 300), ("shot", "done"), ("focused",),
        ]),
        # ---- tabs, hash views, misc screens ----
        "tabs": (1440, "/admin/brands/haverly-skin", [
            ("focus", '[role="tab"][aria-selected="true"]'), ("press", "ArrowRight"), ("shot", "second"),
            ("read", '[role="tabpanel"]:not([hidden])', "attr:id"), ("url",), ("press", "End"), ("shot", "last"),
        ]),
        "tabs-click": (1440, "/admin/settings", [("click", '[role="tab"] >> nth=2'), ("shot", "third"), ("url",)]),
        "hash-views": (1440, "/brand/campaigns", [("click", "tbody tr:nth-child(2) .m-table__link"), ("wait", 200), ("shot", "holiday"), ("url",)]),
        "review": (1440, "/admin/applications", [
            ("click", B + '[name=/^Review/] >> nth=0'), ("shot", "open"), ("read", "dialog[open]", "text"),
            ("click", "dialog[open] >> " + B + '[name=/Approve/]'), ("wait", 100), ("shot", "approved"), ("read", ".m-toast", "text"), ("focused",),
        ]),
        "review-decline": (1440, "/admin/applications", [
            ("click", B + '[name=/^Review/] >> nth=1'), ("click", "dialog[open] >> " + B + '[name=/Decline/]'), ("shot", "confirm"),
            ("click", "dialog[open] >> " + B + '[name=/Decline/]'), ("wait", 100), ("shot", "declined"), ("focused",),
        ]),
        "rules": (1440, "/admin/commissions?creator=Sadie%20Quinn", [
            ("shot", "sadie"), ("fill", ".m-rule >> nth=0 >> input", "150"), ("click", ".m-rule >> nth=0 >> button"), ("shot", "error"),
            ("fill", ".m-rule >> nth=0 >> input", "14"), ("click", ".m-rule >> nth=0 >> button"), ("wait", 300), ("shot", "saved"),
            ("read", ".m-toast", "text"),
        ]),
        "rules-pick": (1440, "/admin/commissions", [("select", ".m-rules select, select >> nth=0", "Marcus Webb"), ("shot", "marcus")]),
        "statement-adjust": (1440, "/admin/statements/imani-brooks-2026-10#2026-11", [
            ("shot", "nov"), ("click", B + '[name="Add adjustment"]'), ("shot", "dialog"),
            ("fill", "dialog[open] input[inputmode=decimal], dialog[open] input[type=text] >> nth=0", "25"),
            ("fill", "dialog[open] textarea, dialog[open] input[type=text] >> nth=-1", "late sale"),
            ("click", "dialog[open] .a-button.-primary"), ("wait", 300), ("shot", "added"),
            ("click", B + '[name=/Approve payout/] >> visible=true'), ("shot", "approved"), ("read", ".m-toast", "text"),
        ]),
        "period": (1440, "/admin/analytics", [("click", B + '[name="Monthly"]'), ("wait", 200), ("shot", "monthly")]),
        "whitelabel": (1440, "/admin/settings#white-label", [
            ("fill", "#wl-name", "Acme Creators"), ("fill", "#wl-short", "AC"), ("shot", "typed"),
            ("click", B + '[name="Save"] >> visible=true'), ("wait", 300), ("read", ".m-toast", "text"),
        ]),
        "switch-toggle": (1440, "/brand/reports", [("click", "label.a-switch >> nth=0"), ("wait", 200), ("shot", "saved"), ("read", ".m-toast", "text")]),
        "toast-btn": (1440, "/admin/settings#discord", [("click", B + '[name=/Send a test/] >> visible=true'), ("wait", 200), ("read", ".m-toast", "text")]),
        "keys": (1440, "/brand/settings#api-keys", [
            ("click", B + '[name=/Reveal/] >> nth=0'), ("shot", "revealed"), ("click", B + '[name=/^Copy/] >> visible=true >> nth=0'), ("wait", 200),
            ("read", ".m-toast", "text"), ("clipboard",),
        ]),
        "recipient": (1440, "/brand/reports", [
            ("click", B + '[name=/Add a recipient/]'), ("shot", "form"), ("press", "Enter"), ("shot", "error"),
            ("fill", "#add-recipient input", "pat@haverly.example"), ("press", "Enter"), ("wait", 300), ("shot", "added"), ("read", ".m-toast", "text"),
        ]),
        "csv-cards": (1440, "/admin/reports", [
            ("download", ".m-csv .a-button.-primary >> nth=0"), ("click", 'input[value="statements"]'), ("download", ".m-csv .a-button.-primary >> nth=0"),
        ]),
        "csv-cards-brand": (1440, "/brand/reports", [
            ("download", ".m-csv .a-button.-primary"), ("click", 'input[value="tracking-links"]'), ("download", ".m-csv .a-button.-primary"),
        ]),
        "earn-scrub": (1440, "/creator", [
            ("focus", ".m-earn__plot"), ("press", "ArrowLeft"), ("press", "ArrowLeft"), ("shotel", "left2", ".m-earn"),
            ("press", "Home"), ("shotel", "home", ".m-earn"), ("blur",), ("shotel", "rest", ".m-earn"),
            ("hover", ".m-earn .m-window14__day >> nth=3"), ("shotel", "day", ".m-earn"),
        ]),
        "creator-copy": (1440, "/creator", [
            ("click", B + '[name=/Copy a link/]'), ("wait", 100), ("shot", "sheet"),
            ("click", "dialog[open] >> " + B + "[name=/^Copy/] >> nth=0"), ("wait", 200), ("shot", "copied"),
            ("clipboard",), ("press", "Escape"), ("focused",),
        ]),
        "creator-copy-390": (390, "/creator", [("click", B + '[name=/Copy a link/]'), ("wait", 100), ("shot", "sheet")]),
        "creator-links-copy": (1440, "/creator/links", [("click", B + '[name=/^Copy/] >> nth=0'), ("wait", 200), ("shot", "copied"), ("read", ".m-toast", "text"), ("clipboard",)]),
        # ---- public, home, flows ----
        "home-demo": (1440, "/", [
            ("click", ".m-brandCard__seg >> " + B + '[name="Settling"]'), ("wait", 250), ("shotel", "settling", ".m-brandCard"),
            ("click", ".m-brandCard__seg >> " + B + '[name="Projected"]'), ("wait", 250), ("shotel", "projected", ".m-brandCard"),
        ]),
        "home-line": (1440, "/", [
            ("focus", ".o-homeLine__figure button.m-window14__day >> nth=-1"), ("press", "ArrowLeft"), ("press", "ArrowLeft"),
            ("shotel", "day12", ".o-homeLine"), ("press", "Home"), ("shotel", "day1", ".o-homeLine"), ("blur",), ("shotel", "rest", ".o-homeLine"),
        ]),
        "home-window": (1440, "/", [("hover", ".m-brandCard button.m-window14__day >> nth=3"), ("shotel", "day", ".m-brandCard")]),
        "signin-error": (1440, "/sign-in", [("fill", "#si-email", "nobody"), ("press", "Enter"), ("shot", "error"), ("focused",)]),
        "signin-admin": (1440, "/sign-in", [("fill", "#si-email", "lee@aic.example"), ("fill", "#si-pw", "x"), ("navpress", "Enter"), ("url",)]),
        "signin-brand": (1440, "/sign-in", [("fill", "#si-email", "ana@haverly.example"), ("fill", "#si-pw", "x"), ("navpress", "Enter"), ("url",)]),
        "signin-creator": (1440, "/sign-in", [("fill", "#si-email", "imani@mail.example"), ("fill", "#si-pw", "x"), ("navpress", "Enter"), ("url",)]),
        "pw-toggle": (1440, "/sign-in", [("fill", "#si-pw", "secret"), ("click", B + '[name="Show"]'), ("shot", "shown"), ("read", "#si-pw", "attr:type")]),
        "forgot": (1440, "/forgot-password", [("press", "Tab"), ("click", "main .a-button.-primary"), ("shot", "error"), ("fill", "input[type=email]", "ana@haverly.example"), ("click", "main .a-button.-primary"), ("wait", 300), ("shot", "sent"), ("focused",)]),
        "reset": (1440, "/reset-password", [("fillall", "input[type=password]", "a-long-password"), ("click", "main .a-button.-primary"), ("wait", 300), ("shot", "done")]),
        "reset-mismatch": (1440, "/reset-password", [("fill", "input[type=password] >> nth=0", "a-long-password"), ("fill", "input[type=password] >> nth=1", "other"), ("click", "main .a-button.-primary"), ("shot", "error")]),
        "onboard-creator": (1440, "/onboarding/creator", [
            ("click", "form:visible button[type=submit]"), ("shot", "errors"), ("focused",),
            ("fillform",), ("click", "form:visible button[type=submit]"), ("wait", 400), ("shot", "step2"), ("focused",),
            ("fillform",), ("click", "form:visible button[type=submit]"), ("wait", 400), ("shot", "step3"),
            ("fillform",), ("click", "form:visible button[type=submit]"), ("wait", 400), ("shot", "step4"),
        ]),
        "onboard-creator-390": (390, "/onboarding/creator", [("fillform",), ("click", "form:visible button[type=submit]"), ("wait", 400), ("shot", "step2")]),
        "onboard-brand": (1440, "/onboarding/brand", [
            ("fillform",), ("click", "form:visible button[type=submit]"), ("wait", 400), ("shot", "connect"), ("focused",),
            ("click", B + '[name=/Connect Amazon Ads/]'), ("shot", "waiting"), ("wait", 900), ("shot", "profile"), ("focused",),
            ("fillform",), ("click", "form:visible button[type=submit]"), ("wait", 400), ("shot", "done"),
        ]),
        "social-add": (1440, "/apply", [("click", B + '[name=/Add another account/]'), ("shot", "two"), ("focused",), ("click", B + '[name=/Add another account/]'), ("read", "main select", "count")]),
        "social-profile": (1440, "/creator/profile", [("click", B + '[name=/Add another account/]'), ("shot", "added"), ("focused",)]),
        "apply-submit": (1440, "/apply", [("click", "main form button[type=submit]"), ("shot", "errors"), ("fillform",), ("click", "main form button[type=submit]"), ("wait", 400), ("shot", "sent")]),
        "request-access": (1440, "/request-access", [("click", "main form button[type=submit]"), ("shot", "errors"), ("fillform",), ("click", "main form button[type=submit]"), ("wait", 400), ("shot", "sent")]),
        "invite-accept": (1440, "/invite", [("click", B + '[name=/Accept/]'), ("wait", 300), ("shot", "accepted"), ("focused",)]),
        "profile-save": (1440, "/creator/profile", [("click", B + '[name="Save changes"]'), ("wait", 300), ("shot", "saved"), ("read", ".m-toast", "text")]),
    }


def fillform(page):
    form = page.locator("form:visible").first
    for loc in form.locator("input, select, textarea").all():
        if not loc.is_visible() or loc.evaluate("e => e.readOnly || e.disabled"):
            continue
        tag = loc.evaluate("e => e.tagName")
        if tag == "SELECT":
            vals = loc.evaluate("e => [...e.options].map(o => o.value).filter(Boolean)")
            if vals:
                loc.select_option(vals[0])
            continue
        if tag == "TEXTAREA":
            loc.fill("A note")
            continue
        t = (loc.get_attribute("type") or "text").lower()
        if t in ("checkbox", "radio"):
            loc.check()
        elif t == "email":
            loc.fill("imani@mail.example")
        elif t == "password":
            loc.fill("a-long-password")
        elif t == "url":
            loc.fill("https://example.com/hook")
        else:
            loc.fill("12000")


def run(page, base, route, steps, out, scen, shots):
    page.goto(base + route, wait_until="load")
    page.add_style_tag(content=HIDE_SCROLLBAR)
    page.evaluate("document.fonts ? document.fonts.ready.then(() => true) : true")
    page.mouse.move(1, 1)
    page.wait_for_timeout(500)
    reads = []
    for st in steps:
        op = st[0]
        try:
            if op == "click":
                page.locator(st[1]).first.click()
            elif op == "focus":
                page.locator(st[1]).first.focus()
            elif op == "blur":
                page.evaluate("document.activeElement && document.activeElement.blur()")
                page.mouse.move(1, 1)
            elif op == "press":
                page.keyboard.press(st[1])
            elif op == "navpress":
                with page.expect_navigation():
                    page.keyboard.press(st[1])
                page.wait_for_timeout(300)
            elif op == "type":
                page.keyboard.type(st[1])
            elif op == "fill":
                page.locator(st[1]).first.fill(st[2])
            elif op == "fillall":
                for loc in page.locator(st[1]).all():
                    if loc.is_visible():
                        loc.fill(st[2])
            elif op == "fillform":
                fillform(page)
            elif op == "select":
                page.locator(st[1]).first.select_option(st[2])
            elif op == "hover":
                page.locator(st[1]).first.hover()
            elif op == "hoverat":
                box = page.locator(st[1]).first.bounding_box()
                page.mouse.move(box["x"] + box["width"] * st[2], box["y"] + box["height"] * st[3])
            elif op == "mouse":
                page.mouse.click(st[1], st[2])
            elif op == "wait":
                page.wait_for_timeout(st[1])
            elif op in ("shot", "shotel"):
                page.evaluate(SETTLE_JS)
                name = "%s--%s" % (scen, st[1])
                path = os.path.join(out, name + ".png")
                if op == "shot":
                    page.screenshot(path=path)
                else:
                    page.locator(st[2]).first.screenshot(path=path)
                shots.append(name)
            elif op == "read":
                reads.append(page.evaluate(READ_JS, [st[1], st[2]]))
            elif op == "url":
                reads.append(page.evaluate("location.pathname + location.search + location.hash"))
            elif op == "focused":
                reads.append(page.evaluate(FOCUSED_JS))
            elif op == "clipboard":
                reads.append(re.sub(r"http://127\.0\.0\.1:\d+", "", page.evaluate("navigator.clipboard.readText()")))
            elif op == "download":
                with page.expect_download() as d:
                    page.locator(st[1]).first.click()
                dl = d.value
                with open(dl.path(), encoding="utf-8") as f:
                    reads.append([dl.suggested_filename, f.read()])
        except Exception as e:  # a step that cannot run is itself a difference
            reads.append("STEP FAILED %s: %s" % (str(st)[:120], str(e).splitlines()[0][:200]))
    return reads


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--only")
    args = ap.parse_args()
    out = os.path.join(HERE, args.out, "states")
    os.makedirs(out, exist_ok=True)
    index_path = os.path.join(HERE, args.out, "states.json")
    results = {}
    if os.path.exists(index_path):
        with open(index_path, encoding="utf-8") as f:
            results = json.load(f)
    base = "http://127.0.0.1:%d" % args.port
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for scen, (w, route, steps) in S().items():
            if args.only and scen not in args.only.split(","):
                continue
            ctx = browser.new_context(viewport={"width": w, "height": 900 if w > 500 else 844}, device_scale_factor=1,
                                      reduced_motion="reduce", accept_downloads=True,
                                      permissions=["clipboard-read", "clipboard-write"])
            page = ctx.new_page()
            page.set_default_timeout(5000)
            logs = []
            page.on("console", lambda m: logs.append("%s: %s" % (m.type, m.text[:300])) if m.type in ("error", "warning") else None)
            page.on("pageerror", lambda e: logs.append("pageerror: %s" % str(e)[:300]))
            shots = []
            reads = run(page, base, route, steps, out, scen, shots)
            ctx.close()
            for k in [k for k in results if k.startswith(scen + "--") or k == scen]:
                del results[k]
            for i, name in enumerate(shots):
                results[name] = {"console": logs if i == len(shots) - 1 else []}
            key = shots[-1] if shots else scen
            results.setdefault(key, {"console": logs})
            results[key]["readouts"] = reads
            failed = [r for r in reads if isinstance(r, str) and r.startswith("STEP FAILED")]
            print("%-24s shots %d  reads %d  console %d%s" % (scen, len(shots), len(reads), len(logs), ("  " + failed[0]) if failed else ""))
            sys.stdout.flush()
        browser.close()
    with open(index_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=1)


if __name__ == "__main__":
    main()
