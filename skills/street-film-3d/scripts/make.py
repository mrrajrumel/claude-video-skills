#!/usr/bin/env python3
"""Street Film 3D: film.json in, MP4 out.

  make.py check  film.json              check the script, list shots and running time
  make.py stills film.json              one picture per shot (look at these first)
  make.py render film.json              the finished video with sound
Options: --scale 0.5 (quick draft), --jobs 2, --out folder
"""
import argparse, functools, hashlib, http.server, json, os, shutil, subprocess, sys, threading, time
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
MOVES = "rear driver fleet side fuel board shop nose rise meet pump fuelscan walk till scan shopscan map toilet clip".split()
CLIPS = json.loads((HERE / "clips" / "clips.json").read_text())
SIZES = {"9:16": (1080, 1920), "1:1": (1080, 1080), "4:5": (1080, 1350), "16:9": (1920, 1080)}

APP = {"id": "Driver ID", "idText": "Show this at the till", "show": "Ready to scan", "saved": "You saved", "was": "Price", "paid": "You paid", "currency": "£",
       "savings": {"id": {"shop": "Corner Coffee", "was": 3.5, "off": 0.7, "label": "20% off"}, "fuel": {"shop": "Fuel", "was": 56, "off": 2, "label": "5p a litre off"}, "shop": {"shop": "Groceries", "was": 25, "off": 2.5, "label": "10% off"}},
       "fuel": "Fuel", "fuelText": "Pump 2", "filling": "Filling up", "map": "Near you", "wcTitle": "Toilet for drivers", "wcText": "Corner Coffee, open now"}
CAST = {"driver": {"look": "hoodie", "skin": "#d8a27e", "hair": "#221b17", "coat": "#2a2a31", "legs": "#26272d"}, "staff": {"look": "plain", "skin": "#d9a07c", "hair": "#4a2c1c", "coat": "#efe9dd"}}


def fail(msg):
    sys.exit("film.json: " + msg)


def load(path):
    path = Path(path).resolve()
    f = json.loads(path.read_text(encoding="utf-8"))
    for k in ("brand", "logo", "shots"):
        if k not in f:
            fail(f'"{k}" is missing')
    b = f["brand"]
    for k in ("name", "main", "deep", "accent"):
        if k not in b:
            fail(f'brand needs "{k}"')
    b.setdefault("tint", "#f1ecf7")
    if not 1 <= len(f["shots"]) <= 24:
        fail("use 1 to 24 shots")
    for i, s in enumerate(f["shots"], 1):
        if s.get("shot") not in MOVES:
            fail(f'shot {i}: "{s.get("shot")}" is not a camera move. Use one of: {", ".join(MOVES)}')
        s["text"] = [s["text"]] if isinstance(s.get("text"), str) else s.get("text", [])
        if len(s["text"]) > 2 or any(len(t) > 22 for t in s["text"]):
            fail(f"shot {i}: use at most 2 lines of 22 characters")
        s.setdefault("seconds", 2)
        if s["shot"] == "clip":
            if s.get("name") not in CLIPS:
                fail(f'shot {i}: a clip needs "name", one of: {", ".join(CLIPS)}')
            if s.get("from", 0) + s["seconds"] * s.get("speed", 1) > 2.8:
                fail(f"shot {i}: clips are 2.8 seconds long. Shorten it or lower \"speed\"")
            if i == len(f["shots"]):
                fail("end on a street shot such as rise, not on a clip")
            s["info"] = {k: v for k, v in CLIPS[s["name"]].items() if k not in ("shows", "use", "keywords")}
            if s.get("place") not in (None, "pavement", "street", "station", "shops"):
                fail(f"shot {i}: place must be pavement, street, station or shops")
        if not 1 <= s["seconds"] <= 6:
            fail(f"shot {i}: seconds must be 1 to 6")
    f["end"] = {"title": "", "link": "", "note": "", "seconds": 2, **f.get("end", {})}
    f.setdefault("shape", "9:16")
    if f["shape"] not in SIZES:
        fail("shape must be " + ", ".join(SIZES))
    f.setdefault("fps", 30)
    f["words"] = {"ask": ["Drivers", "welcome"], "banner": ["Made for", "drivers"], "toilet": "Toilet", **f.get("words", {})}
    app = f.get("app", {})
    f["app"] = {**APP, **app, "savings": {k: {**v, **app.get("savings", {}).get(k, {})} for k, v in APP["savings"].items()}}
    for k, v in f["app"]["savings"].items():
        if not 0 <= v["off"] <= v["was"]:
            fail(f"app.savings.{k}: \"off\" must be between 0 and the price")
    cast = f.get("cast", {})
    f["cast"] = {k: {**CAST[k], **cast.get(k, {})} for k in CAST}
    shops = f.get("shops", [])
    f["shops"] = (shops + [{"name": "Market Hall", "paint": "#22464a"}, {"name": "The Grill", "paint": "#2a1d1a"}][len(shops):])[:2]
    f.setdefault("slides", [{"a": s["name"], "b": s.get("line", "On this street"), "c": s.get("offer", "")} for s in f["shops"]])
    for i, s in enumerate(f["slides"]):
        s.setdefault("bg", b["main"])
        s.setdefault("c", "")
        if i < 2 and f["shops"][i].get("img"):
            s.setdefault("img", ("fb", "rg")[i])
    f["_dir"] = path.parent
    f["_name"] = path.stem
    return f


def build(f, out):
    """Collect engine, outlines, pictures and three.js in one folder that a browser can open."""
    d = out / "build"
    d.mkdir(parents=True, exist_ok=True)
    for p in (HERE / "engine").iterdir():
        shutil.copy(p, d)
    shutil.copy(HERE / "assets" / "PlusJakartaSans.woff2", d)
    three = HERE / "node_modules" / "three" / "build"
    if not three.exists():
        print("Fetching three.js once ...", flush=True)
        subprocess.run([shutil.which("npm") or fail("Node.js is needed: https://nodejs.org"), "install", "--silent", "--no-fund", "--no-audit"], cwd=HERE, check=True)
    for n in ("three.module.js", "three.core.js"):
        shutil.copy(three / n, d)
    for i, s in enumerate(f["shops"]):
        if s.get("img"):
            src = f["_dir"] / s["img"]
            if not src.exists():
                fail(f"picture not found: {src}")
            s["img"] = f"shop{i}{src.suffix}"
            shutil.copy(src, d / s["img"])
    logo = f["_dir"] / f["logo"]
    if not logo.exists():
        fail(f"logo not found: {logo}")
    import outlines
    outlines.write(logo, HERE / "assets" / "PlusJakartaSans.woff2", d / "art.js")
    for s in f["shots"]:
        if s["shot"] == "clip":  # colour on top, matte below; placed in the street by film.js
            c = d / f"clip-{s['name']}"
            if not c.exists():
                print("Preparing clip", s["name"], flush=True)
                c.mkdir()
                subprocess.run(["ffmpeg", "-v", "error", "-i", str(HERE / "clips" / (s["name"] + ".mp4")), "-q:v", "2", str(c / "%03d.jpg")], check=True)
            s["info"]["frames"] = len(list(c.glob("*.jpg")))
    cfg = {k: v for k, v in f.items() if not k.startswith("_")}
    (d / "config.js").write_text("window.FILM=" + json.dumps(cfg, ensure_ascii=False).replace("</", "<\\/") + ";", encoding="utf-8")
    return d


class Quiet(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".woff2": "font/woff2"}

    def log_message(self, *a):
        pass


def wait(page, what, errors):
    for _ in range(600):
        if errors:
            sys.exit("The scene did not start: " + errors[0])
        if page.evaluate(f"!!({what})"):
            return
        page.wait_for_timeout(200)
    sys.exit("The scene took too long to start")


def browser(d, size):
    from playwright.sync_api import sync_playwright
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(d)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    pw = sync_playwright().start()
    exe = os.environ.get("CHROME") or next((p for p in map(shutil.which, ("google-chrome", "chromium", "chromium-browser")) if p), None)
    args = ["--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"]
    if os.environ.get("STREET_FILM_GPU") != "1":
        args += ["--use-gl=angle", "--use-angle=swiftshader"]
    if hasattr(os, "geteuid") and os.geteuid() == 0:
        args.append("--no-sandbox")
    b = pw.chromium.launch(args=args, **({"executable_path": exe} if exe else {}))
    page = b.new_page(viewport={"width": size[0], "height": size[1]})
    page.set_default_timeout(600000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("window.__hold=1;window.__shutter=.024")
    page.goto(f"http://127.0.0.1:{srv.server_port}/index.html")
    ready = lambda what: wait(page, what, errors)
    ready("window.__ready")
    page.evaluate("()=>window.__ready")
    page.evaluate("()=>{__traffic();__force(true)}")
    page.add_script_tag(url="film.js", type="module")
    ready("window.go")
    page.evaluate("()=>document.fonts.load(\"800 40px 'Plus Jakarta Sans'\")")
    if errors:
        sys.exit("The scene did not start: " + errors[0])
    return page, lambda: (b.close(), pw.stop())


def part(d, size, fps, a, z, dest):
    page, close = browser(d, size)
    tmp = dest.with_name("tmp_" + dest.name)
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(fps), "-c:v", "mjpeg", "-i", "-",
                            "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
                            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(tmp)], stdin=subprocess.PIPE)
    t = time.time()
    for i, n in enumerate(range(a, z)):
        page.evaluate("n=>go(n)", n)
        enc.stdin.write(page.screenshot(type="jpeg", quality=94))
        if i % 30 == 29:
            print(f"  frames {a}-{z}: {i + 1}/{z - a}, about {(time.time() - t) / (i + 1) * (z - a - i - 1) / 60:.1f} min left", flush=True)
    enc.stdin.close()
    if enc.wait():
        sys.exit("ffmpeg failed")
    tmp.rename(dest)
    close()


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("job", choices=["check", "stills", "render", "_part"])
    p.add_argument("film")
    p.add_argument("--scale", type=float, default=1)
    p.add_argument("--jobs", type=int, default=max(1, min(4, (os.cpu_count() or 2) // 2)))
    p.add_argument("--out")
    p.add_argument("--range", nargs=2, type=int, help=argparse.SUPPRESS)
    p.add_argument("--name", help=argparse.SUPPRESS)
    a = p.parse_args()
    f = load(a.film)
    total = sum(s["seconds"] for s in f["shots"]) + f["end"]["seconds"]
    size = tuple(int(v * a.scale) // 2 * 2 for v in SIZES[f["shape"]])
    out = Path(a.out).resolve() if a.out else f["_dir"] / (f["_name"] + "-film")
    if a.job == "_part":
        return part(out / "build", size, f["fps"], *a.range, out / "shots" / a.name)
    t = 0
    for i, s in enumerate(f["shots"], 1):
        print(f'{t:5.1f}s  {s["shot"]:<10}{" / ".join(s["text"])}{"  [" + s["name"] + "]" if s["shot"] == "clip" else ""}')
        t += s["seconds"]
    print(f'{t:5.1f}s  end       {f["end"]["title"]}\nLength {total:.1f}s, {size[0]}x{size[1]}, {f["fps"]} fps')
    if a.job == "check":
        return
    sys.path.insert(0, str(Path(__file__).parent))
    out.mkdir(parents=True, exist_ok=True)
    d = build(f, out)
    if a.job == "stills":
        page, close = browser(d, size)
        t, marks = 0, []
        for s in f["shots"]:
            marks.append(t + s["seconds"] * .55)
            t += s["seconds"]
        for i, m in enumerate(marks + [total - .3], 1):
            page.evaluate("n=>go(n)", int(m * f["fps"]))
            page.screenshot(path=str(out / f"still{i:02d}.jpg"), type="jpeg", quality=92)
        close()
        return print("Stills are in", out)
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is needed: https://ffmpeg.org/download.html")
    frames, t, edges = round(total * f["fps"]), 0, [0]
    for s in f["shots"][:-1]:  # split only at cuts, so no seam can show
        t += s["seconds"]
        edges.append(round(t * f["fps"]))
    edges.append(frames)
    keep = out / "shots"
    keep.mkdir(exist_ok=True)
    look = {k: v for k, v in f.items() if k not in ("shots", "end") and not k.startswith("_")}
    names = []
    for i, s in enumerate(f["shots"]):
        final_shot = i == len(f["shots"]) - 1
        key = json.dumps([look, s, f["end"] if final_shot else 0, size, edges[i + 1] - edges[i]], sort_keys=True)
        names.append(f"{s['shot']}-{hashlib.sha1(key.encode()).hexdigest()[:10]}.mp4")
    todo, live = [(x, y, n) for x, y, n in zip(edges, edges[1:], names) if not (keep / n).exists()], []
    if len(todo) < len(names):
        print(f"{len(names) - len(todo)} shots are already done, rendering {len(todo)}")
    todo.sort(key=lambda q: q[0] - q[1])
    while todo or live:
        while todo and len(live) < a.jobs:
            x, y, n = todo.pop(0)
            live.append(subprocess.Popen([sys.executable, __file__, "_part", a.film, "--scale", str(a.scale), "--out", str(out), "--range", str(x), str(y), "--name", n]))
        for q in live[:]:
            if q.poll() is not None:
                live.remove(q)
                if q.returncode:
                    [k.kill() for k in live]
                    sys.exit("A shot failed to render")
        time.sleep(.3)
    lst = out / "parts.txt"
    lst.write_text("".join(f"file 'shots/{n}'\n" for n in names))
    cuts, t = [], 0
    for s in f["shots"]:
        cuts.append(t)
        t += s["seconds"]
    import audio
    audio.write(cuts, t, frames / f["fps"], out / "sound.wav")
    final = out / (f["_name"] + ".mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(out / "sound.wav"), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", str(final)], check=True)
    lst.unlink()
    print("Video:", final)


if __name__ == "__main__":
    main()
