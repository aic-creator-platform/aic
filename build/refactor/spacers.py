"""Where does whitespace between elements render? Run against the baseline app before removing `{" "}` spacers.

For every whitespace-only text node between two elements, on every route at 1440 and 390 (hidden panels and closed
dialogs included, since computed display is known inside them too), the node renders as a space only when its parent
lays out inline content (not flex or grid) and both neighbours are inline-level (text, inline or inline-block). Writes spacers.json: each
context (parent class > previous sibling class + next sibling class) with whether it renders, and on which routes.

  python build/refactor/spacers.py --port 8870
"""
import argparse
import json
import os
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from capture import ROUTES, VARIANTS  # noqa: E402

JS = r"""() => {
  const out = [];
  const name = (el) => el ? el.tagName.toLowerCase() + (el.classList.length ? '.' + [...el.classList].join('.') : '') : '-';
  const inlineLevel = (el) => !!el && /^inline/.test(getComputedStyle(el).display);
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    if (n.nodeValue.trim() !== '') continue;
    const parent = n.parentElement;
    if (!parent || ['SCRIPT', 'STYLE', 'TEMPLATE', 'SELECT', 'TBODY', 'THEAD', 'TR', 'TABLE', 'UL', 'OL', 'DL'].includes(parent.tagName)) continue;
    /* a neighbour is inline-level when it is visible text or an inline, inline-block or inline-flex element */
    const side = (dir) => { let s = n[dir]; while (s && ((s.nodeType === 3 && s.nodeValue.trim() === '') || (s.nodeType !== 1 && s.nodeType !== 3))) s = s[dir]; return s; };
    const prev = side('previousSibling'), next = side('nextSibling');
    const inl = (s) => !!s && (s.nodeType === 3 || (s.nodeType === 1 && inlineLevel(s)));
    const pd = getComputedStyle(parent).display;
    const flexGrid = /flex|grid/.test(pd);
    const ws = getComputedStyle(parent).whiteSpace;
    const renders = (!flexGrid && inl(prev) && inl(next)) || /pre/.test(ws);
    out.push([name(parent) + ' > ' + (prev && prev.nodeType === 3 ? '#text' : name(prev)) + ' _ ' + (next && next.nodeType === 3 ? '#text' : name(next)), renders]);
  }
  return out;
}"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, required=True)
    args = ap.parse_args()
    ctx = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in ((1440, 900), (390, 844)):
            page = b.new_page(viewport={"width": w, "height": h})
            for route in ROUTES + VARIANTS:
                page.goto("http://127.0.0.1:%d%s" % (args.port, route), wait_until="load")
                page.wait_for_timeout(250)
                for key, renders in page.evaluate(JS):
                    c = ctx.setdefault(key, {"renders": False, "routes": []})
                    c["renders"] = c["renders"] or renders
                    if route not in c["routes"]:
                        c["routes"].append(route)
            page.close()
        b.close()
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "spacers.json"), "w", encoding="utf-8") as f:
        json.dump(dict(sorted(ctx.items(), key=lambda kv: (not kv[1]["renders"], kv[0]))), f, indent=1)
    keep = [k for k, v in ctx.items() if v["renders"]]
    print("%d whitespace contexts, %d render as a space" % (len(ctx), len(keep)))
    for k in sorted(keep):
        print("  RENDERS  " + k)


if __name__ == "__main__":
    main()
