"""Stage 12b refactor gate: Home with motion on (the route captures run reduced), at 1440 and 390.

Reads the load flag just after load and once the sequence is over, the thread, the counter strip before and after
scrolling, and the marquee (clones, moving, pause button); saves the settled first screen and, after scrolling the
whole page so every reveal has run, a full-page shot with the marquee track pinned (its offset depends on time).

  python build/refactor/motion.py --port 8870 --out baseline
Writes <out>/motion/<name>.png and <out>/motion.json (same shape as states.json, for compare.py --kind motion).
"""
import argparse
import json
import os

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
CSS = ("html{scrollbar-width:none} ::-webkit-scrollbar{display:none} *{caret-color:transparent !important}"
       " .o-homeCreators__strip > *{transform:none !important}")

READ = """() => {
  const q = (s) => document.querySelector(s);
  const track = q('.o-homeCreators__strip') && q('.o-homeCreators__strip').firstElementChild;
  const pause = q('.o-homeCreators__pause');
  return {
    html: document.documentElement.className,
    thread: q('.m-heroThread') && q('.m-heroThread').className,
    strip: q('.o-counterStrip') && q('.o-counterStrip').className,
    marquee: q('.o-homeCreators__strip') && q('.o-homeCreators__strip').className,
    items: track ? track.children.length : 0,
    clones: track ? track.querySelectorAll(':scope > [aria-hidden="true"]').length : 0,
    pause: pause ? [pause.hidden || !!pause.closest('[hidden]'), pause.getAttribute('aria-label'), pause.className] : null,
    line: q('.o-homeLine__figure') && q('.o-homeLine__figure').className,
  };
}"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    out = os.path.join(HERE, args.out, "motion")
    os.makedirs(out, exist_ok=True)
    results = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in ((1440, 900), (390, 844)):
            ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, reduced_motion="no-preference")
            page = ctx.new_page()
            logs = []
            page.on("console", lambda m: logs.append("%s: %s" % (m.type, m.text[:300])) if m.type in ("error", "warning") else None)
            page.on("pageerror", lambda e: logs.append("pageerror: %s" % str(e)[:300]))
            page.mouse.move(1, 1)
            page.goto("http://127.0.0.1:%d/" % args.port, wait_until="commit")
            page.wait_for_selector(".o-homeHero")
            early = page.evaluate("document.documentElement.className")
            page.wait_for_load_state("load")
            page.wait_for_timeout(3500)
            page.add_style_tag(content=CSS)
            page.wait_for_timeout(200)
            settled = page.evaluate(READ)
            page.screenshot(path=os.path.join(out, "home-settled-%d.png" % w))
            # the marquee moves on its own: its inline transform changes between two reads
            t1 = page.evaluate("(document.querySelector('.o-homeCreators__strip').firstElementChild.style.transform)")
            total = page.evaluate("document.documentElement.scrollHeight")
            y = 0
            while y < total:
                page.evaluate("window.scrollTo(0, %d)" % y)
                page.wait_for_timeout(160)
                y += int(h * 0.6)
            page.wait_for_timeout(1500)
            t2 = page.evaluate("(document.querySelector('.o-homeCreators__strip').firstElementChild.style.transform)")
            scrolled = page.evaluate(READ)
            page.evaluate("window.scrollTo(0, 0)")
            page.wait_for_timeout(1200)
            page.screenshot(path=os.path.join(out, "home-full-%d.png" % w), full_page=True)
            pause = page.locator(".o-homeCreators__pause")
            paused = None
            if pause.count() and pause.is_visible():
                pause.click()
                paused = page.evaluate(READ)["pause"]
            ctx.close()
            results["home-settled-%d" % w] = {"console": []}
            results["home-full-%d" % w] = {"console": logs, "readouts": [
                early.replace(" is-loading", "").strip() + ("|loading" if "is-loading" in early else ""),
                settled, scrolled, bool(t2) and t1 != t2, paused]}
            print(w, "early:", early, "| moved:", t1 != t2, "| console", len(logs))
        b.close()
    with open(os.path.join(HERE, args.out, "motion.json"), "w", encoding="utf-8") as f:
        json.dump(results, f, indent=1)


if __name__ == "__main__":
    main()
