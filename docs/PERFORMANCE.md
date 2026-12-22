# Performance: what is measured, what was changed, what is only proposed

Everything in the "Measured" sections was measured on 2026-12-16 in headless Chrome 158 on a shared cloud CPU with
no GPU, and (where said) in WebKitGTK 2.52. These numbers compare one build with another on the same machine.
They are **not** iPhone, iPad or Mac numbers. Nothing here has been verified on a real device.

## How to measure

    python3 tools/make.py --check            # builds build/index.html and build/test.html
    node tests/perf/audit.mjs                # file size, startup, DOM, canvases, fonts, memory, render per starting point
    node tests/perf/startup-trace.mjs        # where startup main-thread time goes (by kind of work)
    node tests/perf/startup-profile.mjs      # which functions run at startup
    node tests/perf/render-profile.mjs fs0   # which functions one starting point spends its render in
    node tests/perf/blocked-font.mjs         # first paint when the Google Fonts request hangs
    node tests/perf/history-write.mjs        # cost of saving one undo step
    node tests/perf/worker-probe.mjs         # can this engine render in a Worker, with the same pixels?

`audit.mjs --json out.json` keeps a run so two builds can be compared.

## Measured: the 12-15 audit, re-checked

| 12-15 audit said | Re-measured | Verdict |
|---|---|---|
| 738 canvases, about 108 MB of backing memory | 738 canvases whose sizes add up to 102 to 107 MB, but only 41 hold pixels at launch (16 MB on the phone layout, main artwork included) and 86 to 99 (29 to 36 MB) after visiting all ten mediums. A canvas costs memory only once it has a drawing context. | The 108 MB is a ceiling that normal use did not approach. No cleanup added. |
| About 3 MB of base64 fonts, all faces load at launch | 3.0 MB base64 in 52 faces (of a 4.9 MB file, 2.8 MB gzipped). All 52 load at launch. Decoding them costs about 50 ms of about 1.1 s of startup work. | True for download size, small for startup time. Left as is: loading faces lazily risks text drawn in a fallback font, which would break render reproducibility. |
| Startup 1.0 to 1.2 s (4.0 to 4.4 s at CPU x4) | See the table below. | A third of it was dead work (fix 1). |
| No Workers or OffscreenCanvas | Confirmed. | See "Investigated". |
| Formula fs0 and fs3 about 0.5 s, Burst bx9 0.26 s, Aurora 0.1 to 0.15 s | fs0 498 ms, fs3 about 400 ms, bx9 177 ms (first render about 300 ms while glyphs are cached), Aurora 92 ms median, 123 ms worst, at 402x536@3. | Confirmed. |

Where the slow renders spend their time (render-profile.mjs):

- Formula fs0 and fs3: the "density" curve look draws every curve twice into two full-size offscreen canvases and reads
  both back. The profile charges about 350 ms to `getImageData`, but that is where Chrome rasterises the queued strokes;
  making those canvases CPU-backed changed neither the time nor a single pixel. The cost is the stroke drawing itself.
- Burst bx9: text drawing (`fillText`) and layer compositing.
- Aurora: `drawImage` of the blur pyramid (the shared Glow blur).

## Changed (each one pixel-identical: `npm run test:exact` passes)

**Fix 1. The launch no longer builds an unused texture.** `concreteTex()` generated a 1400x1000 fractal-noise image on
every start for the old concrete wall background. Since the Default UI no element shows it (checked at phone, tablet
and wide sizes, light and dark, splash and Collection included). Source: `tools/src/boot_rp.py`.

| Layout | CPU | Time to interactive before | after | Longest main-thread block before | after |
|---|---|---|---|---|---|
| phone 402x874@3 | x1 | 718 ms | 485 ms | 285 ms | 235 ms |
| phone 402x874@3 | x4 | 3782 ms | 2480 ms | 1205 ms | 804 ms |
| tablet 820x1180@2 | x1 | 787 ms | 431 ms | 280 ms | 199 ms |
| tablet 820x1180@2 | x4 | 4083 ms | 2908 ms | 1183 ms | 974 ms |
| wide 1470x900@2 | x1 | 643 ms | 350 ms | 285 ms | 150 ms |
| wide 1470x900@2 | x4 | 3579 ms | 2326 ms | 1173 ms | 624 ms |

(Median of 3 runs before, 5 after. Total startup main-thread work 1635 ms to 1090 ms in one traced run.)

**Fix 2. A hanging font request can no longer blank the app.** The interface font (DM Sans) is requested from Google
Fonts by a stylesheet in the page head, which blocks first paint and all scripts until it answers. With that request
stalled for 8 s, first paint came at 8236 ms; now at 376 ms. The font still loads and applies when the network answers.
It is still a network request to Google: bundling the font is a decision for Rin.

**Earlier in this work (Stage 5).** Saving one undo step with 300 steps of history: 2.5 ms to 0.2 ms on the main
thread (10.8 ms to 1.3 ms at CPU x4), because history moved from one large localStorage string to one small
database record per step.

Rollback for either fix: delete its `RP(...)` line in `tools/src/boot_rp.py` and run `python3 tools/make.py`.

**Small previews (v127, 12-22).** Try things draws nine pictures of the real piece. The exploration board drew them at 0.3 scale with every full-size step and reported about 4.3 s for nine Formula pictures. The app draws them at the size shown, one per task, and Formula's blur and exposure passes work at that size. The final art and exports still take the full path.

Measured in headless Chrome on the 4-core build container, 1470x900, medians of 3, cache emptied before each run. Not a device.

| Piece | First picture (Seed) | All nine (Seed) | All nine (Whole piece) |
|---|---|---|---|
| Formula, slowest (fs5) | 95 ms | 431 ms | 568 ms |
| Formula, typical (fs0) | 104 ms | 368 ms | 690 ms |
| Formula, lightest (fs8) | 40 ms | 151 ms | 154 ms |
| Burst (bx0) | 33 ms | 175 ms | 429 ms |
| Burst, densest (bx9) | 196 ms | 1225 ms | 1576 ms |
| City (city0) | 94 ms | 446 ms | 584 ms |

Switching control layout takes 9 to 17 ms and draws no art. Burst's densest starting point is the slow case left: its cell count does not fall with picture size.

**Idle work (v129, 12-22).** From v125 the panel rewrote itself on every frame with nobody touching it. Main-thread share over 6 s idle, headless Chrome for Testing 151 on a 10-core Mac, five pages measured at once:

| Piece | v119 (live) | v128 | v129 |
|---|---|---|---|
| Glyphs, wide | 1.0% | 11.6% | 3.2% |
| Glyphs, phone size | 1.1% | 9.0% | 3.8% |
| Aurora, wide | 1.0% | 10.2% | 3.3% |
| City, phone size | 1.1% | 9.3% | 3.6% |
| Flow, wide, source handles showing | 1.0% | 10.9% | 7.4% |

Left: about 17 polling timers, and the handles on the art, which are placed again on every frame while they show.

## Investigated, not changed

**Rendering in a Worker.** `worker-probe.mjs` draws a test scene (400 anti-aliased gradient strokes, a blended
ellipse, 24 lines of text in a bundled artwork font) on the main thread and in a Worker on an OffscreenCanvas.
Chrome 158 and WebKitGTK 2.52 both support everything needed (OffscreenCanvas 2D, FontFace in workers,
transferToImageBitmap) and produced **identical pixels** in both places; handing the finished image back cost 4 to
11 ms. `ctx.filter` is missing in WebKit in both places, which the shared blur already works around.

So the engines can do it. The app cannot yet: the renderers read the live settings object, the DOM and shared caches
directly, and they live in the same 1.4 MB script as the interface. Moving them needs the render code separated
from the interface first, medium by medium, behind a fallback to today's main-thread path. That is an incremental
refactor, not a rewrite, and it should start only after a device check shows which mediums actually stutter.
Safari on iOS is not covered by this probe.

**Control panel build.** About 130 ms of startup builds all 229 sliders for all ten mediums up front; each one
measures itself while hidden, which forces a layout pass. Building a medium's rows when it is first opened would
remove most of it. Not done: it touches how every panel appears, and needs eyes on real devices.

## Proposed targets (not measurements)

These are suggestions to judge against once real devices are measured. None is claimed as met.

- Art visible within 2 s of a cold launch on the oldest supported iPhone.
- No main-thread block longer than 200 ms during launch on that phone.
- A full-quality render under 250 ms for every starting point on that phone, or a visible "rendering" state when it takes longer.
- Canvases holding pixels under 150 MB after a long session.

## Resting (v135, 2026-12-22)

Measured on a MacBook Air in headless Chrome 151, app settled, nobody touching it. Not iPhone or iPad numbers. "Slow" is a sixth of this Mac's speed.

| Still piece | live v119 | v134 | v135 |
|---|---|---|---|
| Glyphs, wide | 1.0% busy, 64 frames/s | 1.4%, 67 | 0.0%, 0 |
| Glyphs, phone, slow | 3.2%, 68 | 5.1%, 68 | 0.0%, 0 |
| Aurora, wide | 1.1%, 64 | 1.3%, 66 | 0.0%, 0 |
| Flow with its handles, wide | 0.9%, 64 | 3.4%, 154 | 0.0%, 0 |

What it was: the Motion clock asked for every frame even when nothing moved, 18 checks repeated forever, and the handles on the art redrew every frame. What it is: `tools/src/beat.js`. Use `uwBeat(fn, ms)` for any repeating check and `beat.onwake` for a frame loop. `tests/health.test.mjs` fails if anything asks for frames at rest.

Memory: 100 edits over all mediums 10.2 MB, 400 edits 11.9 MB, elements (about 15,980) and listeners (5,457) unchanged. The growth is undo history, which stops at 300 steps.

Dragging, phone size at 3 pixels per point, slow: 9 to 53 pictures a second, Formula 4 to 5, the same as v119 within the noise, Aurora faster (22 against 16). The preview already draws at a lower size under the hand and at full quality on release. No change made. Exports never use the preview path (`pngBlob` switches it off).

    node tests/perf/rest.mjs [builds...]     # idle work and memory
    node tests/perf/drag.mjs [builds...]     # dragging, per medium
