# Video tooling

Two scripts turn a scripted walkthrough of the prototype into `Video.mp4` (1920×1080, 30 fps, H.264 + AAC, ≤ 3:00).

```bash
# 1. record: plays scenes.json in Chrome, writes the silent video + video/timeline.json
node scripts/video-record.mjs video/scenes.json video/raw.mp4

# 2. voiceover: one mp3 per scene, named <scene id>.mp3, e.g. video/audio/s01-intro.mp3

# 3. mux: places each clip at its scene start, loudnorm to -16 LUFS, AAC 192k
node scripts/video-mux.mjs video/raw.mp4 video/timeline.json video/audio video/Video.mp4 --subs
```

Test run: `node scripts/video-record.mjs video/test/scenes.json video/test/raw.mp4`, then mux with `video/test/audio`.

## scenes.json

```json
{
  "url": "https://example.com/app",
  "before": [ { "click": "#accept-cookies" } ],
  "scenes": [
    {
      "id": "s01-intro",
      "say": "Voiceover text for this scene (used for subtitles).",
      "minDuration": 8,
      "steps": [
        { "type": "#search", "text": "Hồ Gươm", "cps": 14 },
        { "click": "button.primary" },
        { "highlight": ".result-card", "ms": 1500 }
      ]
    }
  ]
}
```

- Optional `"viewport": { "width": 1440, "height": 810 }` sets the CSS viewport; it is still rendered at 1920×1080 (deviceScaleFactor 1920/width), so a 1440-wide layout gets 1.33× larger text. Step coordinates are in CSS pixels. Default: 1920×1080 at 1×.
- `url` is loaded and `before` steps run *before* capture starts, so the video opens on a ready page (no white frames). Use `before` for login, cookie banners, seeding state.
- A scene lasts at least `minDuration` seconds; if its steps finish early the page idles until then. Set it to roughly the length of that scene's voiceover.
- Relative URLs resolve against the scenes file's folder.
- Selectors are Playwright selectors: CSS, `text=Lưu dự án`, `role=button[name="Gửi"]`, etc. The first match is used.

## Steps

| Step | What it does |
|---|---|
| `{ "goto": "url" }` | Navigate and wait for `load`. The cursor survives navigation. |
| `{ "wait": 800 }` | Idle for ms. |
| `{ "click": "sel", "after": 350 }` | Cursor glides (eased, slight arc) to the element's centre, presses with a ripple, real click. Scrolls the element into view first if needed. `after` = ms to rest afterwards. |
| `{ "type": "sel", "text": "…", "cps": 14 }` | Clicks the field, then types with human jitter (~`cps` chars/s). Vietnamese is fine. It does not clear the field. |
| `{ "hover": "sel", "ms": 600 }` | Glides there; the page's `:hover` style shows. |
| `{ "scroll": "sel" }` | Eased scroll that centres the element in its own scroll container (window or inner panel). |
| `{ "scroll": 1200, "in": "main", "ms": 1000 }` | Scroll to a scrollTop. `in` names the scroll container (default: window). |
| `{ "highlight": "sel", "ms": 1500 }` | Soft white ring around the element and a light dim on the rest, fades in and out. |
| `{ "eval": "js expression" }` | Runs in the page (setup, state). Promises are awaited. |
| `{ "mark": "name" }` | Logs a timestamp into timeline.json. |

Recipe, before capture, so the first scroll doesn't stutter while Chrome rasterises the page (skip it if the page has reveal-on-scroll animations, they would play before recording):

```json
{ "eval": "(async () => { const r = document.scrollingElement; for (let y = 0; y < r.scrollHeight; y += innerHeight / 2) { r.scrollTo(0, y); await new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))); } r.scrollTo(0, 0); })()" }
```

## timeline.json

`scenes: [{ id, say, start, end }]`, `marks: [{ name, scene, t }]`, `duration`, all in seconds from the first video frame. The mux reads it; it also tells you how long each voiceover may be (`end - start`).

## Mux details

- `<audioDir>/<id>.mp3` starts at that scene's `start`. Scenes without a file stay silent. A clip longer than its scene gets a warning (it overlaps the next scene).
- Voice is normalised to about -16 LUFS (single-pass `loudnorm`, true peak -1.5 dB). If `video/bed.mp3` exists it loops under the voice at -40 LUFS (24 dB below) and fades out over the last 2 s.
- Without `--subs` the video stream is copied; with it the video is re-encoded (x264 CRF 18).
- `--subs` writes `<out>.srt` (always written, handy for YouTube captions) and burns it in: white text, soft dark box, 8% bottom margin, Arial. To use Be Vietnam Pro, put its `.ttf` files (file names containing `BeVietnamPro`) in `video/fonts/`.
- Cues: one scene's `say` is split by sentence into cues of at most 2 lines × 42 chars, timed across the voiceover clip (or the scene, if no clip) in proportion to their length.
- Fails if the video is over 180 s.

## Limits

- Capture is real time. If the machine is busy, frames can stall. The recorder prints `smoothness: …` with the time of any stall over 100 ms during cursor or scroll motion; re-record if one lands somewhere visible. On Windows it raises its own Chrome to AboveNormal priority to help.
- Headless Chrome, so OS-level things (native file pickers, print dialogs, browser chrome) never appear in the video.
- The cursor is always the arrow; it does not switch to a hand or I-beam.
- Audio placement is accurate to about ±40 ms (AAC frame granularity).
