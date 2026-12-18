// Lays per-scene voiceover clips onto a recorded video and muxes AAC audio (optionally burns in subtitles).
// Usage: node scripts/video-mux.mjs <video.mp4> <timeline.json> <audioDir> <out.mp4> [--subs]
//   <audioDir>/<scene id>.mp3 starts at that scene's start time. video/bed.mp3, if present, plays 24 dB under the voice.
//   --subs burns in Vietnamese subtitles from scene.say (also written next to <out> as .srt).
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname, join, basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), subs = args.includes('--subs');
const [video, tlPath, audioDir, out] = args.filter(a => a !== '--subs');
if (!out) { console.error('usage: node scripts/video-mux.mjs <video.mp4> <timeline.json> <audioDir> <out.mp4> [--subs]'); process.exit(2); }
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fail = msg => { console.error(`FAILED: ${msg}`); process.exit(1); };
const duration = f => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout);

const tl = JSON.parse(readFileSync(tlPath, 'utf8'));
const D = duration(video);
if (!(D > 0)) fail(`cannot read ${video}`);
if (D > 180) fail(`video is ${D.toFixed(1)}s; the limit is 180s`);

const clips = tl.scenes.map(s => ({ ...s, file: join(audioDir, `${s.id}.mp3`) })).filter(s => existsSync(s.file)).map(s => ({ ...s, dur: duration(s.file) }));
for (const c of clips) if (c.start + c.dur > c.end + 0.05) console.warn(`warn: ${c.id}.mp3 (${c.dur.toFixed(2)}s) runs ${(c.start + c.dur - c.end).toFixed(2)}s past its scene`);
console.log(`voice clips: ${clips.length}/${tl.scenes.length} scenes`);

// --- audio graph: delayed clips -> mix -> loudnorm -> (+ bed at -40 LUFS) -> exactly D seconds
const bed = resolve(ROOT, 'video/bed.mp3'), hasBed = existsSync(bed);
const inputs = ['-i', video, ...clips.flatMap(c => ['-i', c.file]), ...(hasBed ? ['-stream_loop', '-1', '-i', bed] : [])];
const fmt = 'aformat=sample_rates=48000:channel_layouts=stereo';
const graph = clips.map((c, i) => `[${i + 1}:a]${fmt},adelay=${Math.round(c.start * 1000)}:all=1[c${i}]`);
graph.push(clips.length
  ? `${clips.map((_, i) => `[c${i}]`).join('')}amix=inputs=${clips.length}:normalize=0:duration=longest,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,${fmt},apad=whole_dur=${D}[voice]`
  : `anullsrc=r=48000:cl=stereo,atrim=duration=${D}[voice]`);
if (hasBed) graph.push(`[${clips.length + 1}:a]${fmt},loudnorm=I=-40:TP=-20,aresample=48000,afade=t=out:st=${Math.max(0, D - 2)}:d=2[bed]`, `[voice][bed]amix=inputs=2:normalize=0:duration=first[mix]`);
graph.push(`[${hasBed ? 'mix' : 'voice'}]atrim=duration=${D}[aout]`);

// --- subtitles: one or more cues per scene, each ≤ 2 lines of ≤ 42 chars, never spanning two sentences
const MAX = 42;
const twoLines = text => { // balanced 2-line split with both lines ≤ MAX, or null if impossible
  if (text.length <= MAX) return text;
  const w = text.split(' '); let best;
  for (let i = 1; i < w.length; i++) {
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length);
    if (m <= MAX && !(best?.m <= m)) best = { m, t: `${a}\n${b}` };
  }
  return best?.t ?? null;
};
const chunks = say => say.trim().split(/(?<=[.!?…])\s+/).flatMap(sentence => {
  const out = []; let cur = [];
  for (const w of sentence.split(/\s+/)) {
    if (cur.length && !twoLines([...cur, w].join(' '))) { out.push(cur.join(' ')); cur = []; }
    cur.push(w);
  }
  return [...out, cur.join(' ')].map(c => twoLines(c) ?? c);
});
const ts = t => new Date(Math.max(0, t) * 1000).toISOString().slice(11, 23).replace('.', ',');
const cues = tl.scenes.filter(s => s.say?.trim()).flatMap(s => {
  const clip = clips.find(c => c.id === s.id), a = s.start, b = Math.min(clip ? s.start + clip.dur + 0.3 : s.end, D);
  const parts = chunks(s.say), total = parts.reduce((n, p) => n + p.length, 0);
  let t = a;
  return parts.map(p => { const start = t; t += (b - a) * p.length / total; return [start, t, p]; });
});
const srtPath = out.replace(/\.mp4$/i, '') + '.srt';
writeFileSync(srtPath, cues.map(([a, b, text], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${text}\n`).join('\n'));

let vcodec = ['-c:v', 'copy'], cwd = process.cwd();
if (subs) {
  const fonts = resolve(ROOT, 'video/fonts'), font = existsSync(fonts) && readdirSync(fonts).some(f => /bevietnampro/i.test(f)) ? 'Be Vietnam Pro' : 'Arial';
  // SRT is laid out on a 384x288 canvas: FontSize 12 ≈ 45px, MarginV 23 = 8% at 1080p. BorderStyle 4 (libass) = one box per cue.
  const style = `FontName=${font},FontSize=12,PrimaryColour=&H00FFFFFF,BorderStyle=4,BackColour=&H40101010,OutlineColour=&HFF000000,Outline=3,Shadow=0,MarginV=23,MarginL=30,MarginR=30,Alignment=2`;
  cwd = dirname(resolve(srtPath)); // relative paths keep Windows drive colons out of the filter string
  const fontsdir = font === 'Arial' ? '' : `:fontsdir=${relative(cwd, fonts).replace(/\\/g, '/')}`;
  graph.push(`[0:v]subtitles=filename=${basename(srtPath)}${fontsdir}:force_style='${style}'[vout]`);
  vcodec = ['-map', '[vout]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p'];
  console.log(`subtitles: ${cues.length} cues, font ${font}`);
}
const ff = spawnSync('ffmpeg', ['-v', 'error', '-y', ...inputs.map(a => a.startsWith('-') ? a : resolve(a)), '-filter_complex', graph.join(';'),
  ...(subs ? [] : ['-map', '0:v']), ...vcodec, '-map', '[aout]', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', String(D), resolve(out)],
  { stdio: 'inherit', cwd });
if (ff.status !== 0) fail('ffmpeg mux');
const final = duration(out);
if (final > 180) fail(`output is ${final.toFixed(1)}s; the limit is 180s`);
console.log(`wrote ${out} (${final.toFixed(2)}s) and ${srtPath}`);
