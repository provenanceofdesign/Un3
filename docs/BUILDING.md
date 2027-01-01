# Building and checking Un³

Everything the build reads is in this repository. A clean checkout builds the app with one command.

## What you need

| For | Needs |
| --- | --- |
| Building | Python 3.9 or newer. Nothing else. |
| Font check | `pip install -r tools/requirements.txt` |
| Starting-point check and tests | Node 20 or newer, `npm ci`, and Google Chrome or Chromium |

## Commands

| Command | What it does |
| --- | --- |
| `python3 tools/preview.py` | Serves the app at http://localhost:8133/ and rebuilds it on reload when a source changed. Writes to `build/` only. `--lan` also opens it to devices on the same Wi-Fi. |
| `python3 tools/make.py` | Builds `index.html`, copies it to `native/web/index.html`, and writes `build/test.html` (the same app with a test hook). |
| `python3 tools/make.py --check` | Builds into `build/` only and fails if the committed `index.html` is not what the sources build. |
| `python3 tools/make.py --dist` | Also writes `dist/`: only the files a release serves. |
| `python3 tools/check_fonts.py index.html` | Fails if a bundled font is missing a character the app draws. |
| `node tools/check_presets.mjs index.html` | Fails if a starting point cannot be rebuilt from its visible controls. |
| `npm test` | Regression tests (see below). Run `python3 tools/make.py` first. |
| `npm run test:exact` | Pixel-exact render comparison with the references. Only meaningful on the machine that wrote them; use it before and after a change. |
| `npm run test:webkit` | Storage and render smoke test in a WebKit engine (WebKitGTK). Needs `apt install webkit2gtk-driver xvfb`. Not a device test. |
| `npm run test:golden` | Rewrites the render references. Only on purpose, and say why in the commit. |

A release is: edit sources in `tools/src`, bump `tools/src/VERSION` and the cache name in `sw.js`, run `python3 tools/make.py`, run the checks, commit sources and built files together.

## How the app is put together

`tools/src/svb.py` is the build. It starts from a frozen base page (`tools/src/base/index.v91-pre-scorev2.html`), applies the `*_rp.py` patch files in a fixed order, then appends the JavaScript and CSS modules. Each patch is an exact find-and-replace that must match exactly once, so a patch that no longer fits stops the build instead of landing silently.

This is fragile by design history, not by choice: every new patch depends on the exact text left by earlier ones. New work should go into modules (`*.js`) and touch the base through as few patches as possible. Do not edit `index.html` by hand; it is an output.

From v131 a part of the base can become a module of its own. `MODULE(path, start, end)` in `svb.py` takes the old text out before any patch runs and puts the module in its place after the last one, so its patches are folded in and deleted. Do it in two steps: first move the code and check that the built page is identical byte for byte, then tidy it and compare drawings, still and moving, against the build before.

Aurora is the first (`tools/src/aurora/`): `draw.js` draws the piece (`auroraDraw`, and `auCurtain` for one curtain placed by `auCurtainAt`), `sky.js` has the moon, clouds, symbols and star shapes, and `objects.js` (`AUO`) says where every movable thing is, for the drawing and for the handles alike. `light.js` (v171, from the Aurora lab) draws shaped light: light along a curve, ring, spiral, wave or line instead of a curtain row (`lxPathOn`, `lxPaths`; the field list is in its header). The other `lx*` settings (land shape, eclipse, moonlit clouds, wind, whole-sky reflection, soft or beam edges, the ring form) are switches inside `draw.js` and `sky.js`. Every `lx*` setting is off in saved pieces, so they draw exactly as before; the Shaped light row in `kr_ui.js` edits the lights on the art through `UWOBJ`. Its settings, presets and panel are still in `kr_ui.js` and `kr_presets.js`, shared with the other mediums. Flow with the aurora look uses `auroraBegin` and `auroraEnd`.

The opening (Un³ = ▏, v120) lives in `tools/src/opening/`: `opening.js` and `opening.css` (the sequence, the artwork strip, the three intentions), `bridge.js` (inserted into the app's main script as `window.__UNO`, so the opening reads the real medium registry, starting points and renderer instead of keeping its own copies), `glyphs.json` (DM Sans letter outlines), `logo.json` (Rin's Un³ mark) and `flubber.min.js`. svb.py inlines them and retires the old "& undefined" splash. `?nosplash` skips the opening; the test page skips it unless the URL has `?opening`. The design prototype it came from is in the project files (`glyph-loom/brand/opening/equation/strip/`).

The workspace (v125) is one layer over the modules, so the renderers and saved pieces are untouched. `tools/src/mobile/ws_sections.js` is the map: which section each setting lives in, its name, and which rows fold. `mobile/ws.js` places and dresses the rows and runs the medium picker, `mobile/ws_view.js` is the pinch and scroll zoom, `mobile/ws.css` the look. `ws_core.js` holds the actions that need the main script (section Randomize, Surprise me), `ws_rp.py` the few patches to the base. A new row must be added to `ws_sections.js` or it lands nowhere; `tests/controls.test.mjs` fails if a row appears twice or a section is empty.

`mobile/ws_props.js` (v126) gives a property the control that has its shape: a pad for a place, one line with two ends for a from-to, and drawn pictures for choices that differ in shape (`PIC`, by setting key). Each drives the module's own hidden slider or buttons, so a new pair or picture needs no renderer change.

Hybrid and Compose (v127) are two presentations of the same settings, never two sets of them. A module still declares a setting once (its hidden slider or its row of choices). `mobile/prop.js` (`UWPROP`) reads that declaration into one description: name, range, step, default, value, how it is written, whether it applies now, and how each layout shows it. `mobile/hy_lay.js` (`UWLAY`) holds the choice and the comfort preferences; it only sets classes on `<body>` (`loH`, `loC`, `co-big`, `co-strong`, `co-still`) and never touches the piece, so switching cannot change the art or History. `mobile/hy.css` is the last style layer and the place for the look of both.

Overlays and focus (v128): anything that opens over the app gets one line in `mobile/focus.js` (what it is, how it closes). While it is open the rest is `inert`, Tab stays inside, Escape closes the top one and focus returns to what opened it. Try things (`mobile/hy.js`) keeps a log per scope of what each try changed; Put back restores only those values, and only if nothing else has changed them since. The drawer lays itself out by its own width (container query) and opens beside the art on short landscape screens. Regression tests: `tests/defects.test.mjs`.

The panel watches itself (v129): `tidy()` in `mobile/ws.js` runs whenever `hidden`, `aria-pressed` or a style changes inside the panels. Anything it calls must leave a value alone when it is already right (`hideIf`), because writing the same value again counts as a change and runs `tidy()` on every frame.

Saving a file (v132): `tools/src/export/save.js` is the only place that decides how a file reaches the person. `UWSAVE.send(name, data, {share})` offers the share sheet when asked, uses the download service when the page runs in a Claude artifact, and an ordinary browser download everywhere else. It returns `shared`, `saved`, `cancelled` or `failed` and never throws, so the caller says what happened. Export file, Save to Photos and Back up all use it. `export/picture.js` makes the picture itself and reads a message back out of one.

What a piece is (v133): `tools/src/piece/piece.js`. `pieceNow()` describes the piece on screen and `applyFav()` opens one; the Collection, exported pictures and imports all use them. A piece carries its own colours, and when they differ from what the device has under the same palette key it opens with its own, as an edited palette. `pieceSafe()` runs on every piece that is opened, because pictures and backups can come from someone else: add a setting that holds free text to its `FREE` list, and show such text with `textContent`, never `innerHTML`.

Exported pictures (v133): `tools/src/piece/recipe.js` writes and reads the recipe, `export/picture.js` puts it in the PNG. `pngBlob({recipe, message})`: both parts are independent and on by default. The format has a version (`v`, now 2). Pictures from before v133 hold `{m, s}` and only when there was a message; they still open. Older versions of Un³ can still find the message in new pictures. A newer format is refused with a reason rather than guessed at.

Repeating checks (v135): `uwBeat(fn, ms)` from `tools/src/beat.js` instead of `setInterval`. It rests when nothing happens and while the app is hidden. `make.py` now also refuses to build a page whose scripts have a syntax error.

Controls that depend on something else (v136). In `kr_ui.js` a control can have `hide` (it does not belong to this piece) or `dis` (it cannot act right now): `dis` returns the reason in one or two short sentences, or an empty string. The control stays in place, dimmed, unreachable by pointer and keyboard, with the reason under it. It keeps its value, and Randomize skips it (`__krOff`). A choice must not overwrite the value of another control, so that choosing back brings it back.

Sliders (v137): the default must be a place on the ruler (0.5 with steps of 0.01667 reads back as 0.5001, which can recolour a borderline mark). `tests/controls.test.mjs` compares every slider with its stored value. Compare pictures on a canvas made with `willReadFrequently`: a graphics chip smooths a few edge pixels differently about once in 10,000 draws.

Load order (v129): a module that others use while the panel is being built must come before them in `svb.py`. `fl_src.js` came after `kr_ui.js` from v124 to v128, and a saved Flow piece stopped the app from starting.

Name and icon (v129): the app is called Un³. The icons come from `brand/un3.svg`. The native project keeps its earlier target name and bundle id, because saved work belongs to the bundle id.

`mobile/hy.js` (`UWTRY`) is the Try things drawer. Its pictures come from `vary.js` (`__VARY`): one queue on the real renderer, drawn at the size shown, nearest first, dropped when no longer needed. `__WS.probe()` asks the controls themselves what the piece would be, then puts everything back in the same task. Ask only through `probe()`; anything else that sets a value counts as an edit. While it runs `__uwQuiet` stops redraws and `__uwMute` stops rulers and option pictures.

A setting that can do nothing right now is hidden by its module (`hide`), not by a layout. The accent settings store a dial on a chance that the renderer fixes per medium; `share()` in `kr_ui.js` turns it into the share people see.

Choosing a medium or a starting point is a transaction (`look` and `lookEnd` in `ws_core.js`): while it is open `record()`, `save()` and the medium memory do not write. Only Use this keeps the result, as one step. Any other way out restores everything.

Send to Studio and the Studio tab left the app in v168, for now. The feature as it was (`st_studio.js`, `st_dials.json`, `studio_gate.js`) is in git at 2028b65 (v167). `tools/src/export/menu.js` keeps what the rest of the app uses: the export menu, `renderTo()`, and the way back to pieces people kept in Studio.

Surprise me (v139): a roll is drawn small and measured (`__VARY.seen`: the share of the picture that stands out from what is next to it). Under 0.003 there is next to nothing to see, so it is rolled again, at most five times, and the clearest is kept. It is one step in History and only the kept roll reaches the medium memory.

Palettes (creative review, renderer `2026-12-25.palette`): `tools/src/tone.js` decides how a palette's own colours are laid on its own background. A colour that has to be read (`tnHold`) moves away from the background in lightness only, on its own hue; one that only has to be seen gets width (`tnWide`) or coverage instead. Aurora on a background that is not dark is drawn by `aurora/pigment.js`: light adds up on a dark sky, pigment covers a pale one. Diagram asks `dgTones` for its words, nodes, connections, hatching and guides. Both apply to new pieces only; `tests/palette.test.mjs` checks every palette.

Problem reports (v139): `tools/src/report.js` keeps the last six errors of the session in memory. Settings, Something wrong?, Copy a report puts them on the clipboard with the version, device and storage state. Nothing is sent, and the message and names are left out.

The editor (v164, `tools/src/editor/`) is what people see. `editor_rp.py` inlines it last of all, over the workspace: `shell.js` and `shell.css` are its screens (mediums, starting points, the art, what to change, one section), header and phone drawer; `pilots.js` and `pilots.css` are the sections of Formula, Glyphs and Contours (`PI`). It holds no setting: it shows, names and presses the app's own controls, so recipes, History, the Collection and backups have one source. The map of what sits where is `SMG` and `SMN` in `mobile/ws_sections.js`. `rest` (Formula's exact settings) and `accent` are sections it does not list. A row must be opened through its own head (`.crHead`), or its choices are never filled in. Its first screen took the opening's place; `opening/` stays in the source and shows only when the editor is off. `window.UW_PLAIN`, set before the page loads, turns the editor off; only tests use it. Barlow (400, 500, 600) is its typeface, for the interface only.

### Starting point candidates and families (12-25)

- `tools/src/starts_1225.js` lists the Burst, Formula and Chart candidates. They are settings only, so removing one is one deleted line (and its line in `family_bfc.js`).
- `tools/src/family_bfc.js` holds `UW_FAM[key](r)`: the ordinary settings a starting point may take when Surprise me composes it again. Burst rolls are snapped to the slider stops, so any result can be rebuilt by hand. `UW_FIT[key](p)` places Burst sources on tall frames.
- `tools/src/chart_rp.py` patches Chart's words: larger on tall frames, an ink of at least 4.5:1, drawn after Glow. It applies from renderer `2026-12-25.starts` on. Older pieces keep their drawing.
- Formula keeps worked-out curve points between frames, counted in bytes: at most 24 MB on a computer and 14 MB on a touch device, oldest dropped first, emptied when the app goes to the background (`FM.kept` reports the size).
- `check_presets` reads the Burst placement pad through `data-xykey`, and Formula's hidden term values through `data-fmkey`. A new control that sets several values needs one of the two, or its starting points will be reported as not reproducible.
- Ferry route (`chart14`) is parked: it is no longer offered, but its values stay in the source and a saved Ferry route still draws the same.
- Surprise me: `UW_FAM[key](r)` composes a starting point again; about half the time `UW_CROSS[kind]` brings a structure in from another starting point of the medium. A piece that is no longer a starting point goes through `UW_ALIKE[kind]`, which moves a few of its own numbers. `UW_FIRM.chart` lifts text and marker sizes that would leave a near-empty chart. All of them write ordinary settings only.
- Formula's sections are `fm_make.js` (Shape & equation, Repeat, Look) and Exact settings, which holds the older controls for exact work. `fm_say.js` holds the words: for each shape, the equation, the same thing said plainly, what each part is and what its number does now, and the small machine that draws the line. `fm_pic.js` holds the shapes and repeats themselves. None of them has state of its own: they write the settings the equation editor reads. A sentence that counts something must be worked out from the numbers, and `tests/equation.test.mjs` counts it again on the drawing.
- A typed number goes through `UWR.field` (`fm_ui.js`) in every Formula field: a draft previews, Enter or leaving the field keeps it as one step, an unusable draft is kept and explained while the art goes back. In Shape & equation the editor of a term is built once and updated in place (`build`, `part.up`); rebuilding it would drop the focus. `room()` decides where it stands: under the tapped line, beside the equation, or after it.
- "Draw it again" is grey when the piece holds nothing random. The rule is `chance()` in `ws_core.js`; `return true` there restores the old behaviour.
- While a finger moves, `live_rp.py` copies the draft with low smoothing. High smoothing cost about 85 ms a frame in every medium. The finished picture is unaffected.

## Tests

| File | What it proves |
| --- | --- |
| `tests/editor.test.mjs` | The app as people get it, with the editor on: the first screen, every section of every medium at eight sizes, exact Undo and Redo, work saved before the editor, Collect, backup and restore, Compose. The other files test the workspace, renderers and storage underneath, with the editor off (`open()` in `helpers.mjs`). |
| `tests/boot.test.mjs` | The app starts with no errors at iPhone, iPad and Mac sizes. |
| `tests/render.test.mjs` | All starting points render, render the same twice, and match stored references. |
| `tests/storage.test.mjs` | Saves are confirmed, migration is complete, and failures are reported: full disk, corrupted records, a page killed mid-save, reopening, upgrade from v117, backup and restore, Studio pieces included. |
| `tests/controls.test.mjs` | Randomize changes only its own section, in one step; every section shows something; Cancel in the medium picker restores the piece; objects move on the art in one undo step; settings touch only what they name. |
| `tests/preview.test.mjs` | Looking at mediums is a transaction: Cancel restores the exact piece, history, Undo and Redo with 2 to 300 steps, after rotation, resizing and reopening; Use this is one step. |
| `tests/hybrid.test.mjs` | Switching layout keeps the piece, History, section, zoom and canvas on Mac, tablet and phone sizes; both layouts hold the same settings; Try things is reversible and one step; instruments have names and answer the keyboard; the interface calls no outside server. |
| `tests/backup.test.mjs` | Backups proven by restoring into a clean app on another origin: work of every kind looks the same, restores that are repeated or cut off, failures named, older files |
| `tests/export.test.mjs` | What an exported picture holds and that it opens again on another device: nine mediums, with and without a message, own and tuned palettes, older files, damaged files, phone shapes, moving pieces, and files made to attack the app |
| `tests/health.test.mjs` | The v128 health review defects: the panel rests when left alone, Redo survives reopening at the first step, Export file downloads the picture and says how it ended, a piece from every medium is the same after closing and reopening (`UW_ALL=1` checks every starting point, about 6 minutes). |
| `tests/equation.test.mjs` | Every count in Formula's sentences is counted again on the drawing; every part of every equation says what it is; looking changes nothing; one change is one Undo step; every row shown changes the picture; the rows work by touch. |
| `tests/typing.test.mjs` | A half-typed or impossible number is kept, explained and never cut short, on both editing surfaces; arrow keys count in layers, degrees and percent; focus stays; a picture and its recipe stay together |
| `tests/together.test.mjs` | A tapped term, its name, value and pictures are on screen together at five sizes, and with a simulated phone keyboard |
| `tests/words.test.mjs` | One name for one thing; Repeat's true count and the number that varies; a Repeat choice is predictable; the whole frame doesn't lose the zoom |
| `tests/beta.test.mjs` | Turning a phone with the drawer in any state; the opening on small phones and by keyboard; Aurora's handles while something covers the art |
| `tests/surprise.test.mjs` | The four actions in the Surprise menu change what they say and nothing more, and work by keyboard. |
| `tests/chance.test.mjs` | Draw it again is grey only where nothing is random. |
| `tests/speed.test.mjs` | The curve cache stays under its limit, and is emptied in the background. |
| `tests/chart.test.mjs` | Glow leaves Chart's panel its colour, and older pieces keep their light. |
| `tests/palette.test.mjs` | Aurora and Diagram stand out on every palette, words are readable, the background keeps its colour, and pieces from v141 are not redrawn. |
| `tests/shell.test.mjs` | The web app registers its service worker, reopens with no network, and keeps the stored app when the server answers with an error page. |
| `tests/quality.test.mjs` | Burst sources and Formula points move on the art with every panel closed, in one undo step, by mouse, touch and keyboard; names that assistive technology reads; chosen tiles and Save stay visible on small screens. |
| `tests/clear.test.mjs` | Every slider says what its two ends do, closed sections name what they hold, Colour runs from ready-made palettes to single colours. |
| `tests/surfaces.test.mjs` | Panels don't open on top of each other, turning the device carries the open panel over, the art stays whole while choosing a starting point, focus goes in and comes back, Undo brings back the starting point's name. |
| `tests/perf/*.mjs` | Measurement scripts. They print numbers and never fail the build. |

The tests run in headless Chrome. Chrome is not Safari: the app on iPhone, iPad and Mac runs in WebKit. Passing tests here do not verify behaviour on devices.

The storage-full test mounts a 48 MB temporary disk and needs root or passwordless `sudo`. Without it the test is skipped and says so.

### On a Mac

Checked on 2026-12-22 with v128 to v132.

- **Browser.** Google Chrome 159 in headless mode quits by itself partway through a test file, and every later test in that file then fails with "browser has been closed". The tests therefore prefer a Chrome for Testing in Playwright's cache (`~/Library/Caches/ms-playwright`) when there is one. `UW_CHROME=/path/to/browser` overrides the choice.
- **Fonts check.** Homebrew's Python does not accept packages, so use a local environment: `python3 -m venv .venv && .venv/bin/pip install -r tools/requirements.txt`, then `.venv/bin/python tools/check_fonts.py index.html`.
- **Expected failure.** `render.test.mjs` reports babel, rain, neon, seoul, fs0 and fs3 as moved (2.6 to 7 out of 255). The references were written on Linux. On the same Mac, v119 and v128 draw identical pixels.
- **Expected skip.** The storage-full test needs a Linux temporary disk.
- `npm run test:webkit` needs Linux.

## Lab tools

`#rtest` and `#ltest` are on-device check pages built into the app. They do nothing unless the address ends in their hash. `UW_LAB=0 python3 tools/make.py` builds without them. The `lab/` folder holds two older A/B pages and is not part of a release (`dist/` leaves it out).

## Deploying

The web address is https://un3.provenanceof.design/ (the `CNAME` file). Saved work belongs to the exact address, so changing the address again would start everyone empty: ask people to back up first.

To go back to an earlier version, revert the release commit on `main` and push. Saved work stays, because versions from v118 on share one storage schema. Raise the cache name in `sw.js` in that commit too.

Today GitHub Pages serves the `main` branch as it is, so a push to `main` is live at once and the whole repository is public on the site, including `tools/`, `tests/` and `lab/`. `.github/workflows/check.yml` runs the checks on every push but cannot stop a deploy.

To make the checks a gate and serve only release files: in the repository on github.com open Settings, then Pages, and under "Build and deployment" set Source to "GitHub Actions". After that, run the "pages" workflow from the Actions tab to deploy. It builds, runs every check, and publishes `dist/`.

## Native apps

`native/` is a SwiftUI shell around a web view that loads `native/web/index.html`. `python3 tools/make.py` keeps that copy identical to `index.html`. See `native/README.md` for the Xcode steps.
