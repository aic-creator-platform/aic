"""Compare a capture run against the baseline: every PNG pixel for pixel, every outline line by line, console logs.

  python build/refactor/compare.py after [--base baseline] [--kind routes|states] [--only name,name]
For each difference, writes <run>/diff/<name>.png (changed pixels in red over a faded copy of the new capture)
and prints the outline diff. Exit code 1 when anything differs.
"""
import argparse
import difflib
import json
import os
import re
import sys

from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
NOISE = 10


def pixel_diff(a, b, out):
    ia, ib = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    if ia.size != ib.size:
        return "size %s vs %s" % (ia.size, ib.size)
    d = ImageChops.difference(ia, ib)
    if not d.getbbox():
        return None
    # a pixel counts as changed above 10 levels on any channel; 1 to 10 is antialiasing noise that two captures of the
    # same build also show (a shift or a text change moves pixels by far more)
    r, g, bl = d.split()
    mask = ImageChops.lighter(ImageChops.lighter(r, g), bl).point(lambda v: 255 if v > NOISE else 0)
    bbox = mask.getbbox()
    if not bbox:
        return None
    px = sum(1 for v in mask.getdata() if v)
    faded = Image.blend(ib, Image.new("RGB", ib.size, (255, 255, 255)), 0.7)
    faded.paste(Image.new("RGB", ib.size, (230, 0, 0)), mask=mask)
    faded.save(out)
    return "%d px in %s" % (px, bbox)


# React writes a controlled field's state as attributes (value="" on an empty input, selected="" on the chosen
# option); both describe the state the browser already shows, so they are left out of the outline comparison
CONTROLLED = re.compile(r'(<input [^>]*?) value=""|(<option )selected="" ')


def norm(lines):
    return [CONTROLLED.sub(lambda m: m.group(1) or m.group(2), l) for l in lines]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run")
    ap.add_argument("--base", default="baseline")
    ap.add_argument("--kind", default="routes")
    ap.add_argument("--only")
    ap.add_argument("--quiet", action="store_true")
    args = ap.parse_args()
    base_dir, run_dir = os.path.join(HERE, args.base), os.path.join(HERE, args.run)
    with open(os.path.join(base_dir, args.kind + ".json"), encoding="utf-8") as f:
        base = json.load(f)
    with open(os.path.join(run_dir, args.kind + ".json"), encoding="utf-8") as f:
        run = json.load(f)
    os.makedirs(os.path.join(run_dir, "diff"), exist_ok=True)
    names = sorted(run)
    if args.only:
        names = [n for n in names if any(o in n for o in args.only.split(","))]
    bad = 0
    for name in names:
        if name not in base:
            print("%-60s NOT IN BASELINE" % name)
            bad += 1
            continue
        b, r = base[name], run[name]
        problems = []
        pa, pb = os.path.join(base_dir, args.kind, name + ".png"), os.path.join(run_dir, args.kind, name + ".png")
        px = None
        if os.path.exists(pa) or os.path.exists(pb):
            px = pixel_diff(pa, pb, os.path.join(run_dir, "diff", name + ".png")) if os.path.exists(pa) and os.path.exists(pb) else "png missing"
        if px:
            problems.append("pixels: " + px)
        for key in ("htmlClass", "htmlStyle", "title", "status", "readouts"):
            if key in b and b.get(key) != r.get(key):
                problems.append("%s: %r -> %r" % (key, b.get(key), r.get(key)))
        if r.get("console"):
            problems.append("console: %s" % r["console"][:3])
        od = []
        if "outline" in b:
            od = list(difflib.unified_diff(norm(b["outline"]), norm(r["outline"]), "base", "run", n=1, lineterm=""))
            if od:
                problems.append("outline: %d diff lines" % len(od))
        if problems:
            bad += 1
            print("%-60s %s" % (name, " | ".join(problems)))
            if od and not args.quiet:
                for line in od[:40]:
                    print("      " + line[:220])
        elif not args.quiet:
            print("%-60s match" % name)
    print("\n%d of %d %s match" % (len(names) - bad, len(names), args.kind))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
