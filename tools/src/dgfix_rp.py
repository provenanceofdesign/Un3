# Diagram rendering corrections (Rin approved 12-14; [Medium] Diagram thread, PATCH.md in diagram/fix-dgfix). Renderer '2026-12-14.dgfix'.
assert src.count("'2026-12-14.contours'];")==1
src=src.replace("'2026-12-14.contours'];","'2026-12-14.contours','2026-12-14.dgfix'];",1)
assert src.count("const RVER='2026-12-14.contours';")==1
src=src.replace("const RVER='2026-12-14.contours';","const RVER='2026-12-14.dgfix';")
