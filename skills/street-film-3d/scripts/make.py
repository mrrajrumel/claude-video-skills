#!/usr/bin/env python3
"""Street Film 3D: film.json in, MP4 out.

  make.py check  film.json              check the script, list shots and running time
  make.py stills film.json              one picture per shot (look at these first)
  make.py render film.json              the finished video with sound
  make.py broll  film.json              the same scenes without words, only shots with the main character
Options: --scale 0.5 (quick draft), --jobs 2, --out folder
"""
import argparse, functools, hashlib, http.server, json, os, shutil, subprocess, sys, threading, time
from pathlib import Path

HERE = Path(__file__).resolve().parent.parent
MOVES = "rear driver fleet side fuel board shop nose rise meet pump fuelscan walk till scan shopscan map toilet clip hero media".split()
NOBODY = "rear driver fleet side fuel board shop nose rise media".split()  # he is in the car or not there
HEROES = ("launch", "nearby", "total")
POSES = json.loads((HERE / "poses" / "poses.json").read_text())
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
        if s.get("style") not in (None, "soft", "beat", "stack", "notify", "search", "list"):
            fail(f"shot {i}: style must be soft, beat, stack, notify, search or list")
        s.setdefault("seconds", 2)
        if s["shot"] == "meet":
            s.setdefault("name", "front")
        if s["shot"] in ("clip", "meet"):
            if s.get("name") not in POSES:
                fail(f'shot {i}: "clip" needs "name", one of: {", ".join(POSES)}')
            if s.get("place") not in (None, "pavement", "street", "station", "shops"):
                fail(f"shot {i}: place must be pavement, street, station or shops")
            s["info"] = {k: v for k, v in POSES[s["name"]].items() if k not in ("shows", "use", "keywords")}
        if s["shot"] == "hero" and s.get("name") not in HEROES:
            fail(f'shot {i}: "hero" needs "name", one of: {", ".join(HEROES)}')
        if s["shot"] == "media":
            if not s.get("file") or not (path.parent / s["file"]).exists():
                fail(f'shot {i}: "media" needs "file", a photo or video next to film.json')
            if s.setdefault("fit", "full") not in ("full", "card"):
                fail(f"shot {i}: fit must be full or card")
        if not 1 <= s["seconds"] <= 6:
            fail(f"shot {i}: seconds must be 1 to 6")
    f["end"] = {"title": "", "link": "", "note": "", "seconds": 2, **f.get("end", {})}
    f.setdefault("shape", "9:16")
    if f["shape"] not in SIZES:
        fail("shape must be " + ", ".join(SIZES))
    f.setdefault("fps", 30)
    f["photo"] = {"scale": .6, "samples": 12, **f.get("photo", {})}
    if f["shots"][-1]["shot"] in ("hero", "media"):
        fail("the last shot runs on under the end card, so it cannot be a hero or media shot")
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
    if f.setdefault("type", "mix") not in ("mix", "soft", "beat"):
        fail("type must be mix, soft or beat")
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
    f["poses"] = {k: {a: b for a, b in v.items() if a not in ("shows", "use", "keywords")} for k, v in POSES.items()}
    need = {"front", "phone-stand", "phone-walk", "walk"} | {s["name"] for s in f["shots"] if s["shot"] in ("clip", "meet")}
    for k in need:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(HERE / "poses" / f"{k}.mp4"), "-pix_fmt", "yuvj444p", "-q:v", "2", str(d / f"move-{k}-%03d.jpg")], check=True)
        from PIL import Image
        w, h = Image.open(d / f"move-{k}-001.jpg").size
        f["poses"][k].update(ratio=round(w / (h / 2), 5), frames=len(list(d.glob(f"move-{k}-*.jpg"))))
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


def browser(d, size, layer=None):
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
    page.add_init_script(f"window.__hold=1;window.__shutter=.024;window.__layer={json.dumps(layer)}")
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
    page, close = browser(d, size, "scene")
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


def blender():
    """The Python that has Blender in it (pip install bpy)."""
    for p in (os.environ.get("BLENDER_PYTHON"), str(HERE / ".blender" / "bin" / "python"), sys.executable):
        if p and shutil.which(p) and not subprocess.run([p, "-c", "import bpy"], capture_output=True).returncode:
            return p
    fail(f"photo-real shots need Blender. Set it up once:\n  uv venv -p 3.11 {HERE}/.blender && uv pip install -p {HERE}/.blender/bin/python bpy pillow fonttools brotli skia-pathops\nor leave the hero shots out")


def hero(f, s, size, frames, folder, only=None):
    """Draw one photo-real shot as pictures. Finished pictures are kept, so a stopped run carries on."""
    folder.mkdir(parents=True, exist_ok=True)
    k = f["photo"]["scale"]
    logo = f["_dir"] / f["logo"]
    if logo.suffix.lower() == ".svg":
        import cairosvg
        cairosvg.svg2png(url=str(logo), write_to=str(folder / "logo.png"), output_width=1400)
        logo = folder / "logo.png"
    job = {"name": s["name"], "seconds": frames / f["fps"], "fps": f["fps"], "size": [int(v * k) // 2 * 2 for v in size], "samples": f["photo"]["samples"],
           "brand": f["brand"], "app": f["app"], "logo": str(logo)}
    (folder / "job.json").write_text(json.dumps(job))
    log = open(folder / "blender.log", "w")
    q = subprocess.Popen([blender(), str(HERE / "scripts" / "hero.py"), str(folder / "job.json"), str(folder), *([str(only)] if only is not None else [])], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    t, n = time.time(), 0
    for line in q.stdout:
        log.write(line)
        log.flush()
        if line.startswith("hero frame"):
            n += 1
            if n % 10 == 0:
                left = frames - len(list(folder.glob("f*.jpg")))
                print(f"  {s['name']}: {frames - left}/{frames}, about {(time.time() - t) / n * left / 60:.1f} min left", flush=True)
    if q.wait():
        sys.exit(f"Blender stopped, see {folder / 'blender.log'}")


def hero_film(folder, size, fps, dest):
    tmp = dest.with_name("tmp_" + dest.name)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(fps), "-i", str(folder / "f%04d.jpg"),
                    "-vf", f"scale={size[0]}:{size[1]}:flags=lanczos:out_color_matrix=bt709:out_range=tv,unsharp=5:5:.55:3:3:0,noise=alls=3:allf=t,format=yuv420p", "-c:v", "libx264", "-crf", "17", "-preset", "veryfast",
                    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(tmp)], check=True)
    tmp.rename(dest)


def media(f, s, size, frames, dest, still=False):
    """Your own photo or video as a shot: it fills the frame, or floats as a card over a soft copy of itself."""
    src, fps, (w, h) = f["_dir"] / s["file"], f["fps"], size
    film = src.suffix.lower() in (".mp4", ".mov", ".webm", ".m4v", ".gif")
    n, grow = max(1, frames - 1), .08
    read = ["-ss", str(s.get("from", 0)), "-stream_loop", "-1", "-i", str(src)] if film else ["-loop", "1", "-framerate", str(fps), "-i", str(src)]
    cover = lambda a, b: f"scale={a}:{b}:force_original_aspect_ratio=increase:flags=lanczos,crop={a}:{b},setsar=1"
    push = lambda a, b: f"scale=w='2*trunc({a}*(1+{grow}*n/{n})/2)':h='2*trunc({b}*(1+{grow}*n/{n})/2)':eval=frame:flags=bicubic"
    if s["fit"] == "full":
        g = f"[0:v]fps={fps},{cover(w, h)},{push(w, h)},crop={w}:{h}[v]"
    else:
        from PIL import Image, ImageDraw
        cw, ch = int(w * .8) // 2 * 2, int(min(h * .56, w * .8 * 1.25)) // 2 * 2
        m = Image.new("L", (cw * 3, ch * 3), 0)
        ImageDraw.Draw(m).rounded_rectangle((0, 0, cw * 3 - 1, ch * 3 - 1), int(cw * .21), fill=255)
        mask = dest.with_name(dest.stem + "-mask.png")
        m.resize((cw, ch), Image.LANCZOS).save(mask)
        read += ["-loop", "1", "-framerate", str(fps), "-i", str(mask)]
        g = (f"[0:v]fps={fps},split[a][b];[a]{cover(w // 8, h // 8)},gblur=sigma=7,scale={w}:{h},colorchannelmixer=rr=.55:gg=.55:bb=.55[bg];"
             f"[b]{cover(cw, ch)},format=rgba[c];[1:v]format=gray[m];[c][m]alphamerge,{push(cw, ch)}[card];[bg][card]overlay=(W-w)/2:H*.6-h/2+70*exp(-n/4):format=auto[v]")
    tmp = dest.with_name("tmp_" + dest.name)
    end = ["-frames:v", "1", "-q:v", "2"] if still else ["-frames:v", str(frames), "-r", str(fps), "-c:v", "libx264", "-crf", "17", "-preset", "veryfast", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]
    subprocess.run(["ffmpeg", "-y", "-v", "error", *read, "-filter_complex", g + ";[v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o]", "-map", "[o]", "-an", *end, str(tmp)], check=True)
    tmp.rename(dest)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("job", choices=["check", "stills", "render", "broll", "_part"])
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
        print(f'{t:5.1f}s  {s["shot"]:<10}{" / ".join(s["text"])}{"  [" + s["name"] + "]" if s["shot"] in ("clip", "hero") else ""}')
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
            if i <= len(f["shots"]) and f["shots"][i - 1]["shot"] in ("hero", "media"):
                continue
            page.evaluate("n=>go(n)", int(m * f["fps"]))
            page.screenshot(path=str(out / f"still{i:02d}.jpg"), type="jpeg", quality=92)
        close()
        photo = [(i, m) for i, (m, s) in enumerate(zip(marks, f["shots"]), 1) if s["shot"] in ("hero", "media")]
        if photo:
            import io
            from PIL import Image
            page, close = browser(d, size, "type")
            for i, m in photo:
                s = f["shots"][i - 1]
                n, folder = round(s["seconds"] * f["fps"]), out / "stills" / s.get("name", "media")
                folder.mkdir(parents=True, exist_ok=True)
                pic = folder / f"f{int(n * .55):04d}.jpg"
                if s["shot"] == "hero":
                    hero(f, s, size, n, folder, int(n * .55))
                else:
                    media(f, s, size, n, pic, True)
                page.evaluate("n=>go(n)", int(m * f["fps"]))
                im = Image.open(pic).convert("RGBA").resize(size, Image.LANCZOS)
                im.alpha_composite(Image.open(io.BytesIO(page.screenshot(type="png", omit_background=True))).convert("RGBA"))
                im.convert("RGB").save(out / f"still{i:02d}.jpg", quality=92)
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
    look = {k: v for k, v in f.items() if k not in ("shots", "end", "type", "photo") and not k.startswith("_")}
    look["_engine"] = hashlib.sha1(b"".join(p.read_bytes() for d_ in ("engine", "poses") for p in sorted((HERE / d_).iterdir()) if p.is_file() and p.name != "type.js")).hexdigest()
    names = []
    for i, s in enumerate(f["shots"]):
        final_shot = i == len(f["shots"]) - 1
        if s["shot"] == "hero":
            src = hashlib.sha1((HERE / "scripts" / "hero.py").read_bytes() + (HERE / "poses" / "phone-stand.mp4").read_bytes() + (f["_dir"] / f["logo"]).read_bytes()).hexdigest()
            key = json.dumps([src, s["name"], f["brand"], f["app"], f["photo"], size, f["fps"], edges[i + 1] - edges[i]], sort_keys=True)
            names.append(f"hero-{s['name']}-{hashlib.sha1(key.encode()).hexdigest()[:10]}.mp4")
            continue
        if s["shot"] == "media":
            key = json.dumps([hashlib.sha1((f["_dir"] / s["file"]).read_bytes()).hexdigest(), s["fit"], s.get("from", 0), size, f["fps"], edges[i + 1] - edges[i]])
            names.append(f"media-{hashlib.sha1(key.encode()).hexdigest()[:10]}.mp4")
            continue
        key = json.dumps([look, {k: v for k, v in s.items() if k not in ("text", "style", "size")}, final_shot, size, edges[i + 1] - edges[i]], sort_keys=True)
        names.append(f"{s['shot']}-{hashlib.sha1(key.encode()).hexdigest()[:10]}.mp4")
    todo, live = [(x, y, n) for x, y, n in zip(edges, edges[1:], names) if not (keep / n).exists()], []
    if len(todo) < len(names):
        print(f"{len(names) - len(todo)} shots are already done, rendering {len(todo)}")
    photo, own = ([q for q in todo if q[2].startswith(k)] for k in ("hero-", "media-"))
    todo = [q for q in todo if q not in photo and q not in own]
    for x, y, n in own:
        media(f, next(s for s, m in zip(f["shots"], names) if m == n), size, y - x, keep / n)
    if photo:
        blender()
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
    for x, y, n in photo:
        s = next(s for s, m in zip(f["shots"], names) if m == n)
        folder = keep / n[:-4]
        hero(f, s, size, y - x, folder)
        hero_film(folder, size, f["fps"], keep / n)
    if a.job == "broll":
        import audio
        pick = [(n, (y - x) / f["fps"]) for s, n, x, y in zip(f["shots"], names, edges, edges[1:]) if s["shot"] not in NOBODY]
        cuts = [sum(q[1] for q in pick[:i]) for i in range(len(pick))]
        length = sum(q[1] for q in pick)
        audio.write(cuts, length, length, out / "broll.wav")
        lst, final = out / "broll.txt", out / (f["_name"] + "-broll.mp4")
        lst.write_text("".join(f"file 'shots/{n}'\n" for n, _ in pick))
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(out / "broll.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p",
                        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-r", str(f["fps"]), "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(final)], check=True)
        lst.unlink()
        return print("B-roll:", final)
    lst = out / "parts.txt"
    lst.write_text("".join(f"file 'shots/{n}'\n" for n in names))
    cuts, t = [], 0
    for s in f["shots"]:
        cuts.append(t)
        t += s["seconds"]
    import audio
    audio.write(cuts, t, frames / f["fps"], out / "sound.wav")
    final = out / (f["_name"] + ".mp4")
    print("Adding the words and sound", flush=True)
    page, close = browser(d, size, "type")
    enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-f", "image2pipe", "-framerate", str(f["fps"]), "-c:v", "png", "-i", "-", "-i", str(out / "sound.wav"),
                            "-filter_complex", "[1:v]scale=out_color_matrix=bt709:out_range=tv,format=yuva444p[w];[0:v][w]overlay=format=yuv444:shortest=1,format=yuv420p[v]", "-map", "[v]", "-map", "2:a",
                            "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(final)], stdin=subprocess.PIPE)
    for n in range(frames):
        page.evaluate("n=>go(n)", n)
        enc.stdin.write(page.screenshot(type="png", omit_background=True))
    enc.stdin.close()
    close()
    if enc.wait():
        sys.exit("ffmpeg failed")
    lst.unlink()
    print("Video:", final)


if __name__ == "__main__":
    main()
