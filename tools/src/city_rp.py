# City defect fixes (City thread, 12-14). Saved art renders the same.
# C5 hardening: a cell size of 0, empty, text or negative (old save or import) must not reach the city engines.
# C4 (greenery steps) not done: per-lot parks change the look of starting points (River town loses whole-block parks); needs a design call.
RP("cs:+S.cell||14,t:T*6","cs:Math.max(2,+S.cell||14),t:T*6")
