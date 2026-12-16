# Stabilization Phase 3 (12-16): startup and memory fixes. Each one is a measured change that does not
# alter any artwork pixel. Numbers and method: docs/PERFORMANCE.md, tests/perf/.

# 1. The concrete wall texture (1400x1000 px of fractal noise, ~290 ms of main thread at launch, x4 on a slow CPU)
#    was still generated on every start, but no visible element has used it since the Default UI replaced the
#    wall background. Generate nothing at launch; the function stays so a future theme can call it on demand.
RP("setTimeout(concreteTex,30);","/* concreteTex() is no longer run at launch: nothing shows it (boot_rp.py) */")

# 2. The interface font (DM Sans) comes from Google Fonts through a stylesheet in <head>. A stylesheet there blocks the
#    first paint AND every script until it answers, so on a hanging connection the app stayed blank (measured: blank for
#    the full 8 s of a stalled request). Load it without blocking: the page starts in the system font and swaps when the
#    font arrives, which is what display=swap already did once the stylesheet was in. Artwork fonts are bundled and unaffected.
RP('<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap" rel="stylesheet">',
   '<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600&display=swap" rel="stylesheet" media="print" onload="this.media=\'all\'">')
