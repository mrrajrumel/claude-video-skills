"""Original soundtrack, synthesised from scratch and cut to the shots. Nothing is sampled or licensed."""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100


def write(cuts, end, total, dest):
    n = int(SR * total)
    out = np.zeros((2, n + SR * 4))
    rng = np.random.default_rng(4)
    T = lambda d: np.arange(int(d * SR)) / SR
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    band = lambda x, f, k: sosfilt(butter(2, f, k, fs=SR, output="sos"), x)

    def add(x, t, v=1.0, pan=0.0):
        i = int(max(0, t) * SR)
        x = x[:out.shape[1] - i]
        out[0, i:i + len(x)] += x * v * np.sqrt((1 - pan) / 2) * 1.4
        out[1, i:i + len(x)] += x * v * np.sqrt((1 + pan) / 2) * 1.4

    def kick():
        t = T(.35)
        return np.sin(2 * np.pi * (48 * t - 110 / 28 * np.exp(-28 * t))) * np.exp(-9 * t)

    def noise(d, f, k, decay):
        t = T(d)
        return band(rng.normal(size=len(t)), f, k) * np.exp(-decay * t)

    def bass(m, d):
        t = T(d)
        x = sum(np.sin(2 * np.pi * hz(m) * k * t) / k for k in (1, 2, 3, 4))
        return np.tanh(x * 1.3) * np.exp(-3 * t) * np.minimum(1, (d - t) / .02)

    def pluck(m, d=.45):
        t, f = T(d), hz(m)
        return (np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) * np.exp(-6 * t)) * np.exp(-7 * t) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .02)

    def pad(ms, d):
        t = T(d)
        return sum(np.sin(2 * np.pi * hz(m) * t * (1 + s)) for m in ms for s in (-.002, .002)) / len(ms) / 2 * np.minimum(1, t / .25) * np.minimum(1, (d - t) / .3)

    def pass_by(d=.55):  # a car going by: tyre noise that opens up, then falls away
        t = T(d)
        x = rng.normal(size=len(t))
        u = t / d
        return (band(x, [250, 1400], "band") * (1 - u) + band(x, [1500, 8000], "band") * u) * np.sin(np.pi * u ** 1.5) ** 2

    # road bed under everything
    t = T(total)
    road = band(rng.normal(size=len(t)), [90, 700], "band") * (1 + .25 * np.sin(2 * np.pi * .4 * t))
    add(road * np.minimum(1, t / .3) * np.clip((end + .4 - t) / .6, 0, 1), 0, .05)
    chords = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 60, 64, 67], [43, 59, 62, 67]]
    beat = 60 / 122
    for i in range(int(end / beat) + 1):
        t0, c = i * beat, chords[(i // 4) % 4]
        if t0 >= end - .05:
            break
        add(kick(), t0, .75)
        if i % 2:
            add(noise(.22, [900, 5000], "band", 22), t0, .27)
        for k in range(4):
            add(noise(.05, 7500, "high", 75), t0 + k * beat / 4, .13 if k % 2 else .2, .3 * (-1) ** k)
            if t0 > cuts[min(1, len(cuts) - 1)] - .1:
                add(pluck(c[1 + (i * 4 + k) % 3] + 12), t0 + k * beat / 4, .11, .5 * (-1) ** k)
        for o, m in ((0, 0), (.5, 0), (.75, 12)):
            add(bass(c[0] - 12 + m, .22), t0 + o * beat, .2)
        if i % 4 == 0:
            add(pad(c[1:], 4.4 * beat), t0, .12)
    for i, c in enumerate(cuts[1:]):
        add(pass_by(), c - .3, .42, .5 * (-1) ** i)
        add(kick(), c, .5)
    add(pass_by(.7), end - .4, .5)
    add(kick(), end + .3, .9)
    add(bass(36, 1.4), end + .3, .25)
    add(pad([60, 64, 67], max(.8, total - end)), end + .2, .16)
    for k, m in enumerate((60, 64, 67, 72, 76)):
        add(pluck(m + 12, 1.4), end + .3 + k * .07, .2, (k - 2) / 4)
    x = out[:, :n].T
    x = np.tanh(x / np.abs(x).max() * 1.7) / np.tanh(1.7) * .88
    f = min(n, int(.6 * SR))
    x[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
    wavfile.write(dest, SR, (x * 32767).astype(np.int16))
