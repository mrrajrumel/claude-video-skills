#!/usr/bin/env python3
"""Turn a short GIF or video of a person into a move for the street film.

  newmove.py me-walking.gif walk        writes poses/walk.mp4 (picture on top, cut-out mask below, 30 fps)

Use 2 to 3 seconds on a plain backdrop, feet in the picture for full body moves.
Needs: pip install "rembg[cpu]" scipy (free, runs on this computer)."""
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

POSES = Path(__file__).resolve().parent.parent / "poses"


def run(src, name):
    from rembg import new_session, remove
    from scipy.ndimage import gaussian_filter, label
    net = new_session("isnet-general-use")
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-vf", "format=yuv444p,hqdn3d=2:2:4:4,scale=-2:1440:flags=lanczos,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1", str(tmp / "%04d.png")], check=True)
        files, masks = sorted(tmp.glob("*.png")), []
        if not files:
            sys.exit(f"No pictures found in {src}")
        for f in files:  # lifting the dark tones first helps to tell dark clothes from a dark backdrop
            x = np.asarray(Image.open(f).convert("RGB")) / 255.0
            masks.append(np.asarray(remove(Image.fromarray((255 * x ** .45).astype("uint8")), session=net, only_mask=True)).astype("float32") / 255)
        mid = lambda a, b, c: np.maximum(np.minimum(a, b), np.minimum(np.maximum(a, b), c))
        masks = [mid(masks[i - 1], m, masks[i + 1]) if 0 < i < len(masks) - 1 else m for i, m in enumerate(masks)]  # steadier edges
        clean = [np.clip((gaussian_filter(m, 1.1) - .24) / .62, 0, 1) for m in masks]
        cols = np.nonzero(np.max([m.max(0) for m in clean], 0) > .3)[0]  # crop to where he is
        a, b = max(0, cols.min() - 40), min(clean[0].shape[1], cols.max() + 40)
        b -= (b - a) % 2
        size = f"{b - a}x{clean[0].shape[0] * 2}"
        enc = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", size, "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709", "-c:v", "libx264", "-crf", "17",
                                "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(POSES / f"{name}.mp4")], stdin=subprocess.PIPE)
        for f, m in zip(files, clean):
            x = np.asarray(Image.open(f).convert("RGB")) / 255.0
            parts, n = label(m > .3)
            if n > 1:  # keep the person, drop specks
                q = np.bincount(parts.ravel())
                q[0] = 0
                m = m * (gaussian_filter((parts == q.argmax()).astype("float32"), 3) > .02)
            w = (m > .985).astype("float32")  # pull colour from inside to the edge, so no backdrop is left round him
            den = gaussian_filter(w, 5)[..., None] + 1e-4
            near = np.stack([gaussian_filter(x[..., k] * w, 5) for k in range(3)], -1) / den
            e = np.clip((.99 - m) / .2, 0, 1)[..., None] * (den > .02)
            x = x * (1 - e) + near * e
            enc.stdin.write((np.vstack([x, np.repeat(m[..., None], 3, 2)])[:, a:b].clip(0, 1) * 255).astype("uint8").tobytes())
        enc.stdin.close()
        enc.wait()
    print(f"Ready: poses/{name}.mp4, {len(files)} frames. Check its entry in poses/poses.json")


if __name__ == "__main__":
    run(sys.argv[1], sys.argv[2]) if len(sys.argv) == 3 else sys.exit(__doc__)
