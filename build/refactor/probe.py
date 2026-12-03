import sys
from playwright.sync_api import sync_playwright
port, pages = sys.argv[1], sys.argv[2:]
with sync_playwright() as p:
    b = p.chromium.launch()
    for spec in pages:
        route, w = (spec.split("@") + ["1440"])[:2]
        pg = b.new_page(viewport={"width": int(w), "height": 900})
        pg.goto("http://127.0.0.1:%s%s" % (port, route))
        pg.wait_for_timeout(400)
        names = pg.evaluate("""() => [...document.querySelectorAll('button, [role=button], select, input[type=search], .m-scrim')].filter(e => e.getClientRects().length && !e.closest('[hidden]') && !e.closest('dialog:not([open])')).map(e => e.tagName[0] + ':' + (e.getAttribute('aria-label') || e.innerText || e.className).replace(/\s+/g,' ').trim().slice(0,40) + (e.className ? ' .' + String(e.className).split(' ')[0] : ''))""")
        print(route, w, names)
        pg.close()
    b.close()
