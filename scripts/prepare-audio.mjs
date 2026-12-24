/**
 * Turns raw generated audio into game-ready mp3s in src/assets/audio/.
 *
 *   node scripts/prepare-audio.mjs <folder of raw files>
 *
 * Raw files are named `<kind>-<name>.mp3`: music-office, ambience-office, sfx-coo-1, voice-miss-3.
 * - music: cut to the loop in music-loops.json and joined end to start on the beat
 * - ambience: joined end to start the same way, levelled and made mono
 * - sfx, voice: leading silence trimmed, peak levelled
 */
import { execFile } from 'node:child_process';
import { mkdir, readdir, readFile } from 'node:fs/promises';
import { cpus } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const OUT = path.resolve(import.meta.dirname, '../src/assets/audio');

/** Where each track loops, found by find-music-loops.py. The win jingle plays once, so it lives in sfx. */
const LOOPS = JSON.parse(await readFile(path.resolve(import.meta.dirname, 'music-loops.json'), 'utf8'));
const JOIN = 1.5; // seconds of overlap where a track meets its own start

const ffmpeg = args => run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
async function measure(file) {
  const { stderr } = await run('ffmpeg', ['-hide_banner', '-i', file, '-af', 'volumedetect', '-f', 'null', '-']);
  const read = label => Number(new RegExp(`${label}_volume: (-?[\\d.]+) dB`).exec(stderr)[1]);
  const [, h, m, sec] = /Duration: (\d+):(\d+):([\d.]+)/.exec(stderr);
  return { mean: read('mean'), max: read('max'), seconds: h * 3600 + m * 60 + Number(sec) };
}

/** Loops `[start, start + length]`, blending what follows the end into the start. */
const joined = (level, start, length, limit) => {
  const end = start + length;
  return `[0]${level},aresample=44100,asplit=3[a][b][c];`
    + `[a]atrim=${end}:${end + JOIN},asetpts=PTS-STARTPTS,afade=t=out:d=${JOIN}:curve=qsin[tail];`
    + `[b]atrim=${start}:${start + JOIN},asetpts=PTS-STARTPTS,afade=t=in:d=${JOIN}:curve=qsin[head];`
    + `[c]atrim=${start + JOIN}:${end},asetpts=PTS-STARTPTS[body];`
    + `[tail][head]amix=inputs=2:normalize=0[join];[join][body]concat=n=2:v=0:a=1,${limit}[out]`;
};

async function convert(raw, kind, name) {
  const out = path.join(OUT, kind, `${name}.mp3`);
  if (kind === 'music') {
    const { start, length } = LOOPS[name] ?? {};
    if (!length) throw new Error(`no loop found for ${name}; run find-music-loops.py`);
    const filter = joined('loudnorm=I=-18:TP=-2:LRA=9', start, length, 'alimiter=limit=0.9:level=0:latency=1');
    await ffmpeg(['-i', raw, '-filter_complex', filter, '-map', '[out]', '-map_metadata', '-1', '-b:a', '96k', out]);
  } else if (kind === 'ambience') {
    // One steady gain, so the start still matches the end. The limiter softens coughs, bangs and whistles.
    const { mean, seconds } = await measure(raw);
    const filter = joined(`volume=${-24 - mean}dB`, 0, seconds - JOIN, 'alimiter=limit=0.35:release=200:level=0:latency=1');
    await ffmpeg(['-i', raw, '-filter_complex', filter, '-map', '[out]', '-ac', '1', '-map_metadata', '-1', '-b:a', '64k', out]);
  } else {
    const { mean, max } = await measure(raw);
    // Speech is matched by loudness, so a shouted word doesn't make the rest of its line quiet.
    const gain = kind === 'voice' ? -17 - mean : -2 - max;
    await ffmpeg(['-i', raw, '-af', `silenceremove=start_periods=1:start_threshold=-45dB,volume=${gain}dB,alimiter=limit=0.8:level=0:latency=1`,
      '-ac', '1', '-ar', '44100', '-map_metadata', '-1', '-b:a', '96k', out]);
  }
  return `${kind}/${name}`;
}

const folder = process.argv[2];
if (!folder) throw new Error('Usage: node scripts/prepare-audio.mjs <folder of raw files>');
const jobs = (await readdir(folder)).flatMap(file => {
  const match = /^(music|ambience|sfx|voice)-(.+)\.mp3$/.exec(file);
  return match ? [[path.resolve(folder, file), match[1], match[2]]] : [];
});
for (const kind of ['music', 'ambience', 'sfx', 'voice']) await mkdir(path.join(OUT, kind), { recursive: true });
let failed = 0;
await Promise.all(Array.from({ length: Math.min(4, cpus().length) }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    try { console.log(await convert(...job)); } catch (error) { failed++; console.error(job[0], String(error.message).slice(0, 400)); }
  }
}));
if (failed) process.exitCode = 1;
