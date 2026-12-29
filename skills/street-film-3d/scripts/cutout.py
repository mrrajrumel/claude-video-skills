#!/usr/bin/env python3
"""Make a character clip ready for the street: smooth it to 30 fps and cut out the background.

  cutout.py my-move.gif        writes clips/my-move.mp4 (picture on top, matte below)

Needs: pip install "rembg[cpu]" (free, runs on this computer). A plain backdrop works best."""
import subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

CLIPS = Path(__file__).resolve().parent.parent / "clips"


def run(src):
    from rembg import new_session, remove
    from scipy.ndimage import gaussian_filter
    net, src = new_session("isnet-general-use"), Path(src)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-vf",
                        "format=yuv444p,hqdn3d=2:2:4:4,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1280:720:flags=lanczos,unsharp=5:5:0.5", str(tmp / "%03d.png")], check=True)
        files, mattes = sorted(tmp.glob("*.png")), []
        for f in files:  # lifting the dark tones first helps separate dark clothes from a dark backdrop
            x = np.asarray(Image.open(f).convert("RGB")) / 255.0
            mattes.append(np.asarray(remove(Image.fromarray((255 * x ** .45).astype("uint8")), session=net, only_mask=True)) / 255.0)
        m = np.stack(mattes)
        m = np.stack([np.average(m[max(0, i - 1):i + 2], axis=0, weights=[1, 2, 1][(1 if i == 0 else 0):(2 if i == len(m) - 1 else 3)]) for i in range(len(m))])  # steadier edges
        for f, a in zip(files, m):
            a = np.clip((gaussian_filter(a, .8) - .12) / .8, 0, 1)
            a[-8:] *= np.linspace(1, 0, 8)[:, None]
            c = np.asarray(Image.open(f).convert("RGB"))
            Image.fromarray(np.vstack([c, np.repeat((a * 255).astype("uint8")[..., None], 3, 2)])).save(f)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", "30", "-i", str(tmp / "%03d.png"), "-c:v", "libx264", "-crf", "17", "-preset", "veryfast", "-pix_fmt", "yuv420p", str(CLIPS / (src.stem + ".mp4"))], check=True)
    print("Ready:", src.stem, len(files), "frames. Now describe it in clips/clips.json")


if __name__ == "__main__":
    [run(a) for a in sys.argv[1:]] or print(__doc__)
