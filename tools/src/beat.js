/* ===== Resting (v135). Some parts of the interface look now and then whether something changed that nobody told them about.
   uwBeat(fn, ms) is setInterval for those. The checks run while something happens and for a few seconds after, then stop completely.
   They start again with any touch, key, scroll, resize, change of mode or medium, change to the artwork, or when the app comes back to the front.
   While the app is hidden nothing runs. Use it for every repeating check; plain setInterval is only for things with an end of their own. */
window.uwBeat = (() => {
  const L = [], W = [], REST = 5000; let until = performance.now() + 15000/* the start of the app is still settling */, on = false, t = 0;
  const go = () => { if (!on) { on = true; for (const b of L) b.id = setInterval(b.fn, b.ms); for (const f of W) f(); } }, stop = () => { on = false; for (const b of L) clearInterval(b.id); };
  const look = () => { t = 0; const left = until - performance.now(); if (document.hidden || left <= 0) stop(); else t = setTimeout(look, left + 20); };
  const wake = () => { if (document.hidden) return; until = Math.max(until, performance.now() + REST); go(); if (!t) t = setTimeout(look, REST + 20); };
  for (const e of ['pointerdown', 'pointerup', 'keydown', 'input', 'change', 'wheel', 'touchstart', 'focusin']) addEventListener(e, wake, { capture: true, passive: true });
  addEventListener('scroll', wake, { capture: true, passive: true }); addEventListener('resize', wake); addEventListener('focus', wake); addEventListener('pageshow', wake);
  addEventListener('pointermove', e => { if (e.buttons) wake(); }, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else wake(); });
  /* writing the same value again is not a change */
  const watch = () => new MutationObserver(ms => { if (ms.some(m => m.oldValue !== document.body.getAttribute(m.attributeName))) wake(); }).observe(document.body, { attributes: true, attributeOldValue: true }); document.body ? watch() : addEventListener('DOMContentLoaded', watch);
  const beat = (fn, ms) => { const b = { fn, ms }; L.push(b); if (on) b.id = setInterval(fn, ms); else wake(); return b; };
  beat.wake = wake; beat.onwake = f => W.push(f); /* for a frame loop: stop it when beat.resting, start it again here */ Object.defineProperty(beat, 'resting', { get: () => !on });
  return beat;
})();
