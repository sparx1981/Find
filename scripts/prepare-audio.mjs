/**
 * Turns raw generated audio into game-ready mp3s in src/assets/audio/.
 *
 *   node scripts/prepare-audio.mjs <folder of raw files>
 *
 * Raw files are named `<kind>-<name>.mp3`: music-office, ambience-office, sfx-coo-1, voice-miss-3.
 * - music: cut to whole bars and joined end to start on the beat, so it loops without a gap
 * - ambience: generated as a loop already, so only levelled and made mono
 * - sfx, voice: leading silence trimmed, peak levelled
 */
import { execFile } from 'node:child_process';
import { mkdir, readdir } from 'node:fs/promises';
import { cpus } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const OUT = path.resolve(import.meta.dirname, '../src/assets/audio');

/** Beats per minute each track was written at. The win jingle plays once, so it lives in sfx. */
const BPM = {
  menu: 112, office: 104, ikea: 116, festival: 120, airport: 100, 'black-friday': 150, christmas: 118, brunch: 108,
  panto: 126, 'waiting-room': 92, 'tech-party': 112, launderette: 104, aquarium: 92, wedding: 118, supermarket: 116,
  rail: 126, gallery: 100, gym: 128, 'car-boot': 114, tattoo: 132, spaceport: 108, bedtime: 88,
  'driving-test': 124, 'tax-deadline': 110, 'moving-day': 106, 'ferry-fiasco': 96,
};
const JOIN = 1.5; // seconds of overlap where a track meets its own start

const ffmpeg = args => run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]);
const seconds = async file => Number((await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file])).stdout);
async function peak(file) {
  const { stderr } = await run('ffmpeg', ['-hide_banner', '-i', file, '-af', 'volumedetect', '-f', 'null', '-']);
  return Number(/max_volume: (-?[\d.]+) dB/.exec(stderr)[1]);
}

async function convert(raw, kind, name) {
  const out = path.join(OUT, kind, `${name}.mp3`);
  if (kind === 'music') {
    if (!BPM[name]) throw new Error(`no tempo listed for ${name}`);
    const bar = 240 / BPM[name];
    const loop = Math.floor((await seconds(raw) - JOIN) / bar) * bar;
    const filter = `[0]loudnorm=I=-18:TP=-2:LRA=9,aresample=44100,asplit=3[a][b][c];`
      + `[a]atrim=${loop}:${loop + JOIN},asetpts=PTS-STARTPTS,afade=t=out:d=${JOIN}:curve=qsin[tail];`
      + `[b]atrim=0:${JOIN},asetpts=PTS-STARTPTS,afade=t=in:d=${JOIN}:curve=qsin[head];`
      + `[c]atrim=${JOIN}:${loop},asetpts=PTS-STARTPTS[body];`
      + `[tail][head]amix=inputs=2:normalize=0[join];[join][body]concat=n=2:v=0:a=1,alimiter=limit=0.9[out]`;
    await ffmpeg(['-i', raw, '-filter_complex', filter, '-map', '[out]', '-map_metadata', '-1', '-b:a', '96k', out]);
  } else if (kind === 'ambience') {
    const gain = -4 - await peak(raw);
    await ffmpeg(['-i', raw, '-af', `volume=${gain}dB`, '-ac', '1', '-ar', '44100', '-map_metadata', '-1', '-b:a', '64k', out]);
  } else {
    const gain = -2 - await peak(raw);
    await ffmpeg(['-i', raw, '-af', `silenceremove=start_periods=1:start_threshold=-45dB,volume=${gain}dB`,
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
