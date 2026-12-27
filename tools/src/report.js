/* ===== A problem report a person can copy (v139, closed beta) =====
   Nothing is sent anywhere. Un³ keeps the last few errors of this session in memory, and Settings > Something wrong? puts them on the clipboard
   with the version, the device and the state of storage. It never holds the artwork's message, names of pieces, or anything typed. */
window.UWREPORT = (() => {
  'use strict';
  const errs = [], add = t => { errs.push(new Date().toISOString().slice(11, 19) + ' ' + String(t).replace(/\s+/g, ' ').slice(0, 240)); if (errs.length > 6) errs.shift(); };
  addEventListener('error', e => { if (e.message) add(e.message + (e.lineno ? ' @' + e.lineno + ':' + e.colno : '')); });
  addEventListener('unhandledrejection', e => add('promise: ' + ((e.reason && (e.reason.message || e.reason.name)) || e.reason)));
  addEventListener('uw:savefail', e => add('not saved: ' + ((e.detail || {}).what || '') + ' ' + ((e.detail || {}).code || '')));
  /* the piece in a few words: what is needed to draw it again, without its message */
  const piece = () => { const s = window.__WS && window.__WS.S; return s ? [s.kind || 'glyphs', s.preset && 'from ' + s.preset, 'seed ' + s.seed, 'palette ' + (/^__/.test(s.palette) ? 'own' : s.palette)].filter(Boolean).join(', ') : 'unknown'; };
  async function facts() {
    const U = window.UWStore, n = U ? U.state : null, b = document.body.classList, row = (k, v) => k + ': ' + v, est = U ? await U.estimate().catch(() => ({})) : {};
    return [row('Version', window.UW_BUILD || 'unknown'), row('When', new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'),
      row('Running as', location.protocol === 'file:' ? 'app' : matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'Home Screen web app' : 'browser') + (navigator.onLine === false ? ', offline' : ''),
      row('Browser', navigator.userAgent), row('Window', innerWidth + ' x ' + innerHeight + ' at ' + devicePixelRatio + 'x, ' + (matchMedia('(pointer:coarse)').matches ? 'touch' : 'mouse')),
      row('Controls', b.contains('loC') ? 'Compose' : 'Hybrid') + ['co-big', 'co-strong', 'co-still'].filter(c => b.contains(c)).map(c => ', ' + { 'co-big': 'larger controls', 'co-strong': 'stronger contrast', 'co-still': 'less movement' }[c]).join(''),
      row('Piece', piece()), row('Storage', n ? n.mode + ', ' + n.pieces.length + ' collected, ' + n.history.entries.length + ' undo steps' + (U.health.issues.length ? ', ' + U.health.issues.length + ' unreadable' : '') + (est.usage ? ', ' + (est.usage / 1e6).toFixed(1) + ' MB' : '') + (U.health.openError ? ', did not open: ' + U.health.openError.code + ' (' + U.health.openError.message + ')' : U.health.slow ? ', opened slowly' : '') : 'missing'),
      row('Errors', errs.length ? '\n  ' + errs.join('\n  ') : 'none')].join('\n');
  }
  const text = async () => ['Un³ problem report', '', 'What I did:', 'What I expected:', 'What happened instead:', '', '--- filled in by Un³ ---', await facts()].join('\n');
  return { text, facts, errors: errs };
})();
