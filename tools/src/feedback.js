/* ===== Send feedback (closed beta) =====
   More > Send feedback in the editor, Menu > Send feedback in the workspace under it. A tester writes a note in their own words. By default only the note goes, with the category and name if they gave them and a random id.
   App details and a picture of the artwork are two separate choices, off until ticked, and shown exactly as they would be sent. Nothing leaves before Send.
   UW_FEEDBACK_TO (tools/src/feedback.url) is the address that receives notes (tools/feedback/Code.gs). While it is empty the note can only be copied.
   "Sent" is said only after the receiver answered, with this note's own id, that it is in the sheet. An unsent note stays in memory, never in storage. */
(() => {
  'use strict';
  const D = document, B = D.body, LIMIT = 4000, SIDE = 1000, PIC_MAX = 1400000, WAIT = 40000;
  const to = () => /^https:\/\//.test(window.UW_FEEDBACK_TO || '') ? window.UW_FEEDBACK_TO : '';
  const mk = (t, c, x) => { const e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
  const KINDS = [['broke', 'Something broke'], ['confused', 'Something was confusing'], ['idea', 'I wish I could…'], ['love', 'I loved this'], ['other', 'Something else']];
  const css = mk('style'); css.textContent = `
#uwFb{--fb:16px;--fh:44px;position:fixed;inset:var(--fbt,0px) 0 auto;margin:0 auto;padding:0;border:0;width:min(520px,100vw);max-width:100vw;max-height:var(--fbh,100dvh);box-sizing:border-box;overflow:hidden;background:var(--df-bg,#fff);color:var(--df-pri,#111);font:400 var(--fb)/1.45 var(--df-font,system-ui,sans-serif);box-shadow:0 0 0 1px var(--df-line,#ccc)}
#uwFb[open]{display:flex;flex-direction:column}
body.dfW #uwFb{bottom:calc(100dvh - var(--fbt,0px) - var(--fbh,100dvh));margin:auto;height:fit-content;max-height:calc(var(--fbh,100dvh) - 32px)}
body.co-big #uwFb{--fb:18px;--fh:50px}
#uwFb::backdrop{background:rgba(0,0,0,.4)}
#uwFb [hidden]{display:none!important}
#uwFb form{display:flex;flex-direction:column;min-height:0;margin:0}
#uwFb .fH{flex:none;display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top) + 8px) 16px 4px}
body.dfW #uwFb .fH{padding-top:12px}
#uwFb h2{font:600 20px/1.2 var(--df-font,inherit);margin:0;flex:1}
#uwFb .fB{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:16px;padding:4px 16px 16px}
#uwFb .fF{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 16px;border-top:1px solid var(--df-line,#ccc)}
#uwFb button{font:600 calc(var(--fb) - 1px)/1.2 var(--df-font,inherit);min-height:var(--fh);padding:0 14px;border:1px solid var(--df-line,#ccc);border-radius:0;background:none;color:inherit;cursor:pointer}
#uwFb :is(button,textarea,input,summary):focus-visible{outline:2px solid var(--df-pri,#111);outline-offset:2px}
#uwFb .fX{display:grid;place-items:center;border:0;width:var(--fh);padding:0;margin-right:-10px}
#uwFb .fX svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
#uwFb .fQ{border:0;padding:0 4px;font-weight:500;text-decoration:underline;text-underline-offset:3px}
#uwFb .fL{font-weight:600}
#uwFb label.fL{display:flex;flex-direction:column;gap:6px}
#uwFb .fK{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
#uwFb .fK button{font-weight:500;padding:0 12px}
#uwFb .fK button[aria-pressed=true],#uwFb .fGo{background:var(--df-sel,#111);color:var(--df-onsel,#fff);border-color:transparent}
#uwFb textarea,#uwFb input[type=text]{font:400 max(16px,var(--fb))/1.45 var(--df-font,inherit);color:inherit;background:var(--df-bg,#fff);border:1px solid var(--df-sec,#767676);border-radius:0;padding:10px;width:100%;box-sizing:border-box}
#uwFb textarea{min-height:104px;resize:vertical}
#uwFb .fN{color:var(--df-sec,#6b6b70);font-size:calc(var(--fb) - 2px);margin:0}
#uwFb .fN.bad{color:inherit;font-weight:600}
#uwFb .fO{border-top:1px solid var(--df-line,#ccc)}#uwFb .fO:last-child{border-bottom:1px solid var(--df-line,#ccc)}
#uwFb .fO label{display:flex;align-items:center;gap:12px;min-height:var(--fh);cursor:pointer}
#uwFb .fO input{width:22px;height:22px;margin:0;flex:none;accent-color:var(--df-pri,#111)}
#uwFb summary{min-height:var(--fh);display:flex;align-items:center;padding-left:34px;cursor:pointer;text-decoration:underline;text-underline-offset:3px;list-style:none}#uwFb summary::-webkit-details-marker{display:none}
#uwFb dl{display:grid;grid-template-columns:auto 1fr;gap:4px 16px;margin:0;padding:0 0 14px 34px;font-size:calc(var(--fb) - 1px)}#uwFb dt{color:var(--df-sec,#6b6b70)}#uwFb dd{margin:0;overflow-wrap:anywhere}
#uwFb .fP{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:0 0 14px 34px}
#uwFb .fP img{display:block;max-width:100%;max-height:220px;border:1px solid var(--df-line,#ccc)}
#uwFb .fS{flex:1 1 100%;margin:0;font-weight:600}#uwFb .fS:empty{display:none}
#uwFb .fSp{flex:1}
#uwFb button[aria-disabled=true]{opacity:.55;cursor:default}
#uwFb .fD{display:flex;flex-direction:column;gap:16px;padding:24px 16px calc(env(safe-area-inset-bottom) + 16px)}#uwFb .fD h2{flex:none}#uwFb .fD div{display:flex;flex-wrap:wrap;gap:8px}
@media(max-height:480px){#uwFb .fH{padding-top:4px;padding-bottom:0}#uwFb .fF{padding:6px 16px}#uwFb textarea{min-height:72px}}`;
  D.head.appendChild(css);

  /* one draft, in memory: what was typed and chosen, the context it was written in, and the submission still waiting for an answer */
  const fresh = () => ({ text: '', kind: '', name: '', details: false, picture: false, ctx: null, shot: '', sent: null });
  let d = fresh(), dlg = null, el = {}, busy = false, seen = null, from = null;

  /* ---------- context: read when the Menu is pressed, before anything closes ---------- */
  const browser = u => (/Edg(e|A|iOS)?\//.exec(u) ? 'Edge' : /OPR\/|Opera/.exec(u) ? 'Opera' : /SamsungBrowser/.exec(u) ? 'Samsung Internet' : /Firefox\/|FxiOS/.exec(u) ? 'Firefox' : /Chrome\/|CriOS|Chromium/.exec(u) ? 'Chrome' : /Safari\//.exec(u) ? 'Safari' : '');
  const system = u => (/iPhone|iPod/.test(u) ? 'iOS' : /iPad/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? 'iPadOS' : /Android/.test(u) ? 'Android' : /CrOS/.test(u) ? 'ChromeOS' : /Macintosh/.test(u) ? 'macOS' : /Windows/.test(u) ? 'Windows' : /Linux/.test(u) ? 'Linux' : '');
  function context() {
    const W = window.__WS || {}, S = W.S || {}, k = S.kind || 'glyphs', p = W.PRESETS && S.preset && W.PRESETS[S.preset], u = navigator.userAgent, E = window.__SM, name = D.querySelector(E ? B.classList.contains('smW') && !B.classList.contains('smSolo') ? '.smA[aria-expanded=true] b' : '.smH h2' : '.wsName'), c = B.classList;
    const editing = name && name.offsetWidth && (E ? E.view === 'sec' : c.contains('dfW') || c.contains('shOpen') || c.contains('mvOpen'));
    return [['Version', window.UW_BUILD || ''], ['Medium', W.KD && W.KD[k] ? W.KD[k].n : ''], ['Starting point', p && (p.kind || 'glyphs') === k ? p.n || '' : ''], ['Section', editing ? name.textContent.trim() : ''],
      ['Window', innerWidth + ' × ' + innerHeight], ['Browser', location.protocol === 'file:' ? '' : browser(u)], ['System', system(u)]].filter(r => r[1]);
  }
  /* the artwork as it stands, whole, on its own: the app's drawing canvas holds nothing else. Drawn onto a copy */
  function shoot() {
    const s = D.getElementById('cv'); if (!s || !s.width || !s.height) return '';
    try { for (const [side, q] of [[SIDE, .82], [SIDE, .6], [700, .6], [420, .5]]) { const k = Math.min(1, side / Math.max(s.width, s.height)), c = mk('canvas'); c.width = Math.max(1, Math.round(s.width * k)); c.height = Math.max(1, Math.round(s.height * k)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(s, 0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', q); if (/^data:image\/jpeg;base64,/.test(u) && u.length <= PIC_MAX) return u; } } catch (_) {}
    return '';
  }

  /* ---------- what is sent ---------- */
  const newId = () => { const a = crypto.getRandomValues(new Uint8Array(16)); return [...a].map(v => 'abcdefghijklmnopqrstuvwxyz234567'[v & 31]).join(''); };
  function fields() {
    const o = { text: d.text.trim() }; if (d.kind) o.kind = d.kind; if (d.name.trim()) o.name = d.name.trim();
    if (d.details && d.ctx) { const v = d.ctx.find(r => r[0] === 'Version'); if (v) o.version = v[1]; o.facts = d.ctx.filter(r => r !== v).map(r => r.join(': ')).join('\n'); }
    if (d.picture && d.shot) o.picture = d.shot; return o;
  }
  async function post(body) {
    if (navigator.onLine === false) return { how: 'offline' };
    const ab = new AbortController(), t = setTimeout(() => ab.abort(), WAIT), id = JSON.parse(body).id;
    /* a plain string goes as text/plain, so the browser asks no permission first; the answer has to be readable, or it does not count */
    try {
      const r = await fetch(to(), { method: 'POST', body, signal: ab.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }), j = await r.json();
      if (j && j.ok === true && j.id === id) return { how: 'sent', lost: j.picture === 'failed' };
      if (j && j.ok === false && /^(busy|invalid|setup)$/.test(j.why)) return { how: j.why, field: j.field };
    } catch (_) {} finally { clearTimeout(t); }
    return { how: 'unsure' };
  }
  const KEPT = ' Your note is still here.';
  const SAID = { unsure: 'I couldn’t confirm delivery.' + KEPT, busy: 'Too many notes at once. Try again in a few minutes.' + KEPT, offline: 'You’re offline.' + KEPT, setup: 'Feedback can’t be received right now.' + KEPT, invalid: 'This note wasn’t accepted.' + KEPT };

  /* ---------- the form ---------- */
  const say = t => { el.said.textContent = t; };
  const over = () => d.text.trim().length > LIMIT;
  function paint() {
    el.kinds.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === d.kind)));
    const n = d.text.trim().length; el.count.textContent = over() ? n.toLocaleString('en') + ' of ' + LIMIT.toLocaleString('en') + ' characters. Shorten it a little to send it.' : n > LIMIT * .8 ? n.toLocaleString('en') + ' of ' + LIMIT.toLocaleString('en') + ' characters' : 'Up to ' + LIMIT.toLocaleString('en') + ' characters'; el.count.classList.toggle('bad', over());
    el.text.setAttribute('aria-invalid', String(over()));
    el.det.checked = d.details; el.pic.checked = d.picture; el.shown.hidden = !d.picture;
    if (d.picture) { el.img.hidden = !d.shot; if (d.shot) { if (el.img.src !== d.shot) el.img.src = d.shot; } else el.img.removeAttribute('src'); el.cap.textContent = d.shot ? 'This is the picture that goes with your note. Any words drawn in it can be read.' : 'The picture couldn’t be made. Remove it to send your note without it.'; }
    el.toss.hidden = !(d.text.trim() || d.name.trim() || d.kind); el.go.setAttribute('aria-disabled', String(busy)); el.body.inert = busy; el.toss.inert = busy;
  }
  const offer = (again, copy) => { el.go.textContent = !to() ? 'Copy note' : busy ? 'Sending…' : again ? 'Try again' : 'Send feedback'; el.copy.hidden = !copy; };
  const touched = () => { say(''); offer(false, false); paint(); };
  function show() {
    el.text.value = d.text; el.name.value = d.name; el.dl.textContent = ''; for (const [k, v] of d.ctx || []) el.dl.append(mk('dt', '', k), mk('dd', '', v));
    el.form.hidden = false; el.done.hidden = true; paint();
  }
  async function go(e) {
    e.preventDefault(); if (busy) return;
    if (!d.text.trim()) { say('Write a few words first.'); el.text.focus(); return; }
    if (over()) { say('Your note is longer than ' + LIMIT.toLocaleString('en') + ' characters. Nothing was cut or sent.'); el.text.focus(); return; }
    if (d.picture && !d.shot) { say('Remove the picture to send your note without it.'); el.off.focus(); return; }
    if (!to()) return copy();
    /* the same note goes again under the same id and byte for byte, so the sheet can tell; a changed one is a new note */
    const f = fields(), sig = JSON.stringify(f); if (!d.sent || d.sent.sig !== sig) d.sent = { sig, body: JSON.stringify({ id: newId(), ...f }) };
    busy = true; paint(); offer(); say('Sending…');
    const r = await post(d.sent.body); busy = false;
    if (r.how === 'sent') {
      d = fresh(); d.ctx = seen; show(); offer(false, false); say(''); el.form.hidden = true; el.done.hidden = false;
      el.thanks.textContent = r.lost ? 'Your note arrived, but the picture didn’t.' : 'Feedback sent. Thank you!'; if (dlg.open) el.back.focus(); else tell(el.thanks.textContent); return;
    }
    paint(); offer(true, true); say(r.how === 'invalid' && r.field === 'picture' ? 'The picture wasn’t accepted. Remove it and try again.' + KEPT : SAID[r.how]);
    if (!dlg.open) tell(SAID[r.how] + ' Open Send feedback ' + (window.__SM ? 'under More.' : 'in the Menu.'));
  }
  /* the answer came after the form was closed */
  const tell = t => { const n = mk('div', 'uwFbN', t); n.setAttribute('role', 'status'); n.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 60px);transform:translateX(-50%);z-index:60;max-width:min(360px,90vw);padding:12px 16px;background:var(--df-sel,#111);color:var(--df-onsel,#fff);font:500 15px/1.4 var(--df-font,system-ui)'; B.append(n); setTimeout(() => n.remove(), 6000); };
  async function copy() {
    const k = KINDS.find(x => x[0] === d.kind), f = fields(), t = [k && k[1], f.text, f.name && 'From: ' + f.name, f.version && 'Version: ' + f.version, f.facts].filter(Boolean).join('\n\n');
    try { await navigator.clipboard.writeText(t); say('Copied.' + (d.picture ? ' The picture isn’t part of the copy.' : '')); } catch (_) { say('Un³ couldn’t copy it here. Select your note and copy it.'); el.text.focus(); el.text.select(); }
  }
  /* the form keeps to the part of the screen the phone's keyboard leaves free, so Send stays in reach */
  function fit() { if (!dlg || !dlg.open) return; const v = window.visualViewport, s = dlg.style; s.setProperty('--fbh', Math.round(v ? v.height : innerHeight) + 'px'); s.setProperty('--fbt', Math.round(v ? v.offsetTop : 0) + 'px'); }
  function build() {
    dlg = mk('dialog'); dlg.id = 'uwFb'; dlg.setAttribute('aria-labelledby', 'uwFbT');
    const f = el.form = mk('form'), h = mk('div', 'fH'), t = mk('h2', '', 'Send feedback'), x = mk('button', 'fX'), b = el.body = mk('div', 'fB'), foot = mk('div', 'fF'); f.noValidate = true;
    t.id = 'uwFbT'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'; h.append(t, x);
    const w = mk('div'), l1 = mk('label', 'fL', 'What would you like to tell me?'); el.text = mk('textarea'); el.text.setAttribute('aria-describedby', 'uwFbC'); l1.append(el.text); el.count = mk('p', 'fN'); el.count.id = 'uwFbC'; el.count.style.marginTop = '4px'; w.append(l1, el.count);
    const kw = mk('div'), kl = mk('div', 'fL', 'Kind of note (optional)'), ks = mk('div', 'fK'); kl.id = 'uwFbK'; ks.setAttribute('role', 'group'); ks.setAttribute('aria-labelledby', 'uwFbK');
    el.kinds = KINDS.map(([k, l]) => { const q = mk('button', '', l); q.dataset.k = k; q.onclick = () => { d.kind = d.kind === k ? '' : k; touched(); }; ks.append(q); return q; }); kw.append(kl, ks);
    const os = mk('div'), box = (l, on) => { const o = mk('div', 'fO'), q = mk('label'), i = mk('input'); i.type = 'checkbox'; i.onchange = () => on(i.checked); q.append(i, mk('span', '', l)); o.append(q); os.append(o); return [o, i]; };
    const [o1, i1] = box('Include app details', v => { d.details = v; touched(); }), more = el.more = mk('details'); el.det = i1; el.dl = mk('dl'); more.append(mk('summary', '', 'See details'), el.dl); o1.append(more);
    const [o2, i2] = box('Include a picture of my artwork', v => { d.picture = v; d.shot = v ? shoot() : ''; touched(); }); el.pic = i2; el.shown = mk('div', 'fP'); el.img = mk('img'); el.img.alt = 'Your artwork, as it would be sent'; el.cap = mk('p', 'fN'); el.off = mk('button', '', 'Remove picture'); el.off.onclick = () => { d.picture = false; d.shot = ''; touched(); el.pic.focus(); }; el.shown.append(el.img, el.cap, el.off); o2.append(el.shown);
    const l2 = mk('label', 'fL', 'Your name (optional)'); l2.style.fontWeight = '500'; el.name = mk('input'); el.name.type = 'text'; el.name.maxLength = 60; el.name.autocomplete = 'off'; l2.append(el.name);
    el.where = mk('p', 'fN'); b.append(w, kw, os, l2, el.where);
    el.said = mk('p', 'fS'); el.said.setAttribute('role', 'status'); el.go = mk('button', 'fGo'); el.go.type = 'submit'; el.copy = mk('button', '', 'Copy note'); el.copy.onclick = copy; el.toss = mk('button', 'fQ', 'Discard note');
    el.toss.onclick = () => { d = fresh(); d.ctx = seen; show(); touched(); el.text.focus(); };
    foot.append(el.said, el.toss, mk('span', 'fSp'), el.copy, el.go); f.append(h, b, foot); f.onsubmit = go;
    el.done = mk('div', 'fD'); el.thanks = mk('h2'); el.thanks.setAttribute('role', 'status'); el.back = mk('button', 'fGo', 'Back to my artwork'); const again = mk('button', '', 'Write another'), dr = mk('div'); dr.append(el.back, again); el.done.append(el.thanks, dr); again.onclick = () => { show(); touched(); el.text.focus(); };
    x.onclick = el.back.onclick = () => dlg.close();
    el.text.oninput = () => { d.text = el.text.value; touched(); }; el.name.oninput = () => { d.name = el.name.value; touched(); };
    /* a press outside closes it too; the note stays */
    let out = false; const off = e => { const r = dlg.getBoundingClientRect(); return e.target === dlg && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); }; dlg.addEventListener('pointerdown', e => { out = off(e); }); dlg.addEventListener('click', e => { if (out && off(e)) dlg.close(); out = false; });
    dlg.addEventListener('close', () => { const m = from && from.isConnected && from.offsetWidth ? from : [...D.querySelectorAll('.dfMenu,.dfwMenu')].find(q => q.offsetWidth); if (m) m.focus({ preventScroll: true }); });
    /* typing here must not reach the artwork's own shortcuts */
    for (const ev of ['keydown', 'keyup', 'keypress', 'paste', 'copy', 'cut']) dlg.addEventListener(ev, e => e.stopPropagation());
    for (const ev of ['keydown', 'keyup', 'keypress']) addEventListener(ev, e => { if (dlg.open && !dlg.contains(e.target)) { e.stopImmediatePropagation(); if (ev === 'keydown' && e.key === 'Escape') dlg.close(); } }, true);
    if (window.visualViewport) for (const ev of ['resize', 'scroll']) visualViewport.addEventListener(ev, fit); addEventListener('resize', fit);
    dlg.append(f, el.done); B.append(dlg);
  }
  function open(opener) {
    if (!dlg) build(); if (dlg.open) return; from = opener instanceof Element ? opener : null; seen = seen || context();
    /* a note still waiting for an answer keeps the details and picture it was sent with, or it would not be the same note */
    if (!busy && !d.sent) { d.ctx = seen; if (d.picture) d.shot = shoot(); }
    el.where.textContent = to() ? 'This goes to the maker’s private Google Sheet: your note, and only what you add to it here.' : 'This copy of Un³ isn’t connected to the maker’s private Google Sheet yet, so nothing is sent. You can copy your note.';
    el.more.open = false; show(); if (!busy && !d.sent) { say(''); offer(false, false); } /* the Menu made everything behind it inert, this form too, and lets go a moment later */ dlg.inert = false; dlg.showModal(); fit(); el.text.focus({ preventScroll: true }); el.body.scrollTop = 0;
  }
  /* one row in the Menu, above Settings, on phone and wide */
  const row = () => D.querySelectorAll('.dfTop .dfSetR').forEach(s => { if (s.parentNode.querySelector('.dfFb')) return; const b = mk('button', 'dfRow dfFb'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>Send feedback</span>'; const v = s.querySelector('svg:last-child'); if (v) b.append(v.cloneNode(true)); s.before(b); });
  D.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.dfFb'); if (!b) return; const x = b.closest('.dfTop').querySelector('.dfwX,.dfTopX'); if (x) x.click(); open([...D.querySelectorAll('.dfMenu,.dfwMenu')].find(q => q.offsetWidth)); });
  /* before the Menu's own handler: on a phone it closes the panel first */
  D.addEventListener('click', e => { if (e.target.closest && e.target.closest('.dfMenu,.dfwMenu')) { row(); seen = context(); } }, true);
  row(); setTimeout(row, 1500); addEventListener('resize', () => setTimeout(row, 300));
  window.UWFEED = { open: by => { seen = context(); open(by || D.activeElement); } };
})();
