"""Turn a logo (PNG or SVG) and the bundled typeface into outlines the 3D engine can extrude."""
import io, json
import numpy as np
from PIL import Image
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
import potrace

CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&.,'-/ "


def glyphs(font_path):
    font = instantiateVariableFont(TTFont(font_path), {"wght": 800})
    gs, cmap, em = font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm
    r = lambda q: [round(q[0] / em, 4), round(q[1] / em, 4)]
    result = {}
    for ch in CHARS:
        name = cmap.get(ord(ch))
        if not name:
            continue
        pen, path = DecomposingRecordingPen(gs), []
        gs[name].draw(pen)
        for op, a in pen.value:
            if op == "moveTo":
                path.append(["M", *r(a[0])])
            elif op == "lineTo":
                path.append(["L", *r(a[0])])
            elif op == "curveTo":
                path.append(["C", *r(a[0]), *r(a[1]), *r(a[2])])
            elif op == "qCurveTo":
                pts = list(a)
                if pts[-1] is None:
                    pts = pts[:-1]
                    s = ((pts[-1][0] + pts[0][0]) / 2, (pts[-1][1] + pts[0][1]) / 2)
                    path.append(["M", *r(s)])
                    pts.append(s)
                for i in range(len(pts) - 1):
                    c = pts[i]
                    e = pts[i + 1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                    path.append(["Q", *r(c), *r(e)])
        result[ch] = {"w": round(gs[name].width / em, 4), "p": path}
    return result


def logo(path):
    """Trace the solid shape. Transparent logos use alpha; opaque ones use contrast with the corner colour."""
    if str(path).lower().endswith(".svg"):
        import cairosvg
        img = Image.open(io.BytesIO(cairosvg.svg2png(url=str(path), output_width=1400)))
    else:
        img = Image.open(path)
    img = img.convert("RGBA")
    img = img.resize((1400, max(1, round(img.height * 1400 / img.width))), Image.LANCZOS)
    a = np.asarray(img).astype(int)
    mask = a[..., 3] > 128 if a[..., 3].min() < 50 else np.abs(a[..., :3] - a[2, 2, :3]).sum(2) > 120
    ys, xs = np.nonzero(mask)
    if not len(xs):
        raise SystemExit(f"No shape found in the logo {path}. Use a one-colour logo on a transparent background.")
    mask = np.pad(mask[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 4)
    H, W = mask.shape
    w, h = W - 8, H - 8
    q = lambda p: [round((p.x - 4) / w, 5), round((H - 4 - p.y) / w, 5)]
    out = []
    for c in potrace.Bitmap((~mask).astype(np.uint8) * 255, blacklevel=.5).trace(turdsize=30, alphamax=1.0, opttolerance=.6):
        out.append(["M", *q(c.start_point)])
        for s in c.segments:
            out += [["L", *q(s.c)], ["L", *q(s.end_point)]] if s.is_corner else [["C", *q(s.c1), *q(s.c2), *q(s.end_point)]]
    if len(out) > 1500:
        print("Warning: this logo is very detailed. A simpler one-colour version will look cleaner in 3D.")
    return out, h / w


def write(logo_path, font_path, dest):
    shape, ratio = logo(logo_path)
    j = lambda v: json.dumps(v, separators=(",", ":"))
    dest.write_text(f"export const LOGO={j(shape)};\nexport const RATIO={ratio:.5f};\nexport const GLYPHS={j(glyphs(font_path))};\n")
