# Contours and Flow lab

An isolated exploration (Rin, 2026-12-25). Nothing in the app loads this folder, and nothing here changes the app.

- `engine.js`: 18 marks for a flow field, 13 techniques for one land, hand-drawn currents. Settings live in `S.lb` only.
- `screen.js`, `screen.css`: the playable page. It keeps nothing: storage is replaced with memory, so saved work can't be read or written.
- `make.py`: `python3 tools/make.py && python3 labs/contours-flow/make.py` writes `build/lab.html`.

Moving something from here into the app needs Rin's approval, a key that defaults to today's look, and a renderer check.
