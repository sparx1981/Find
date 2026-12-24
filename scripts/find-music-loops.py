"""Finds where each raw music track can loop, and saves it for prepare-audio.mjs.

    python3 scripts/find-music-loops.py <folder of raw files>

Needs numpy and ffmpeg. Tracks fade in, fade out or change at their ends, so this looks for two
points a whole number of bars apart where the music sounds the same, then loops between them.
Add a new track's tempo to scripts/music-loops.json as {"bpm": 120} before running.
"""
import json
import pathlib
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np

RATE, HOP = 22050, 128
JOIN = 1.5  # keep in step with prepare-audio.mjs
TABLE = pathlib.Path(__file__).with_name('music-loops.json')


def find(job):
    name, bpm, path = job
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    frames = np.lib.stride_tricks.sliding_window_view(x, 1024)[::HOP] * np.hanning(1024)
    spectrum = np.abs(np.fft.rfft(frames, axis=1))
    edges = np.unique(np.geomspace(2, 512, 49).astype(int))
    bands = np.log1p(20 * np.add.reduceat(spectrum, edges[:-1], axis=1))
    onsets = np.maximum(0, np.diff(bands, axis=0)).sum(1)
    fps = RATE / HOP
    # Loudness over half a second, relative to the track's usual level.
    half = int(fps / 2)
    power = np.convolve((frames ** 2).mean(1), np.ones(half) / half, 'same')
    level = 10 * np.log10(power + 1e-12)
    level -= np.median(level)
    beat, bar = 60 / bpm, 240 / bpm
    total = len(bands) / fps
    best = None
    for start in np.arange(0, 20, beat):
        for bars in range(int(32 / bar), int(total / bar) + 1):
            length = bars * bar
            if start + length + max(bar, JOIN) > total:
                break
            a, b, n = int(start * fps), int((start + length) * fps), int(bar * fps)
            join = int(JOIN * fps)
            if min(level[a:a + join].mean(), level[b:b + join].mean(), level[b - join:b].mean()) < -6:
                continue
            p, q = bands[a:a + n], bands[b:b + n]
            if len(q) < n:
                continue
            same = np.corrcoef(p.ravel() - p.mean(), q.ravel() - q.mean())[0, 1]
            # Longer loops wear better, and four-bar phrases sound finished.
            score = same + 0.004 * length + (0.04 if bars % 4 == 0 else 0)
            if best is None or score > best[0]:
                best = (score, same, start, bars)
    _, same, start, bars = best
    # Nudge the length so the beats on both sides of the join land together.
    a, b, n = int(start * fps), int((start + bars * bar) * fps), int(bar * fps)
    slack = int(0.04 * fps)
    lag = max(range(-slack, slack + 1), key=lambda d: float(np.dot(onsets[a:a + n], onsets[b + d:b + d + n])) if b + d + n <= len(onsets) else -1)
    return name, {'bpm': bpm, 'start': round(float(start), 3), 'length': round(float(bars * bar + lag / fps), 3)}, bars, same, lag / fps


if __name__ == '__main__':
    table = json.loads(TABLE.read_text())
    folder = pathlib.Path(sys.argv[1])
    jobs = [(n, t['bpm'], str(folder / f'music-{n}.mp3')) for n, t in table.items() if (folder / f'music-{n}.mp3').exists()]
    with ProcessPoolExecutor(4) as pool:
        for name, found, bars, same, lag in pool.map(find, jobs):
            table[name] = found
            print(f"{name:14} start {found['start']:6.2f}s  length {found['length']:6.2f}s ({bars} bars)  match {same:.2f}  nudge {lag * 1000:+.0f}ms")
    TABLE.write_text('{\n' + ',\n'.join(f'  {json.dumps(n)}: {json.dumps(t)}' for n, t in table.items()) + '\n}\n')
