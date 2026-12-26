/* ===== Send feedback (closed beta) =====
   Menu > Send feedback. A tester writes a note; Un³ adds the version, the device and any errors (UWREPORT.facts) and shows them before anything leaves.
   A picture of the artwork goes only when its box is ticked. Nothing is sent on its own, ever.
   UW_FEEDBACK_TO (tools/src/feedback.url) is the address that receives notes. While it is empty the note is shared or copied instead.
   "Sent" is said only after the receiver answered that it stored this very note. Until then the note stays here as a draft. */
(() => {
  'use strict';
  const D = document, DRAFT = 'un3-feedback-draft', LIMIT = 4000;
  const to = () => /^https:\/\//.test(window.UW_FEEDBACK_TO || '') ? window.UW_FEEDBACK_TO : '';
  const mk = (t, c, x) => { const e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
  const KINDS = [['broke', 'Something broke'], ['confused', 'I got confused'], ['idea', 'I have an idea'], ['love', 'I love this']];
  const css = mk('style'); css.textContent = `
#uwFb{border:0;margin:auto;padding:16px;width:min(480px,100vw);max-width:100vw;max-height:100dvh;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;background:var(--df-bg,#fff);color:var(--df-pri,#111);font:400 15px/1.45 var(--df-font,system-ui,sans-serif);box-shadow:0 0 0 1px var(--df-pri,#111)}
#uwFb::backdrop{background:rgba(0,0,0,.4)}
#uwFb form{display:flex;flex-direction:column;gap:14px;margin:0}
#uwFb h2{font:600 20px/1.2 inherit;font-family:inherit;font-size:20px;margin:0;flex:1}
#uwFb .fH{display:flex;align-items:center;gap:8px}
#uwFb button{font:600 15px/1.2 var(--df-font,inherit);min-height:44px;padding:0 14px;border:1px solid var(--df-line,#ccc);border-radius:0;background:none;color:inherit;cursor:pointer}
#uwFb button:focus-visible,#uwFb textarea:focus-visible,#uwFb input:focus-visible,#uwFb summary:focus-visible{outline:2px solid var(--df-pri,#111);outline-offset:2px}
#uwFb .fX{border:0;min-width:44px;margin:-8px -10px -8px 0;font-weight:500;text-decoration:underline}
#uwFb .fK{display:grid;grid-template-columns:1fr 1fr;gap:8px;border:0;margin:0;padding:0;min-width:0}
#uwFb .fK button{padding:0 8px}
#uwFb .fK button[aria-pressed=true],#uwFb .fGo{background:var(--df-sel,#111);color:var(--df-onsel,#fff);border-color:transparent}
#uwFb label{display:flex;flex-direction:column;gap:6px;font-weight:600}
#uwFb textarea,#uwFb input[type=text]{font:400 16px/1.45 var(--df-font,inherit);color:inherit;background:var(--df-bg,#fff);border:1px solid var(--df-sec,#767676);border-radius:0;padding:10px;width:100%;box-sizing:border-box}
#uwFb textarea{min-height:112px;resize:vertical}
#uwFb label.fP{flex-direction:row;align-items:center;gap:12px;min-height:44px;font-weight:400;cursor:pointer}
#uwFb .fP input{width:22px;height:22px;margin:0;flex:none;accent-color:var(--df-pri,#111)}
#uwFb .fP canvas{width:64px;height:44px;object-fit:cover;margin-left:auto;background:#000}
#uwFb summary{min-height:44px;display:flex;align-items:center;cursor:pointer;text-decoration:underline}
#uwFb pre{margin:0;padding:10px;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 ui-monospace,monospace;background:var(--df-surf,#f5f5f5)}
#uwFb p{margin:0}#uwFb .fS:empty{display:none}#uwFb .fS{font-weight:600}
#uwFb button[disabled]{opacity:.55;cursor:default}`;
  D.head.appendChild(css);
  let dlg = null, el = {}, kind = '', id = '', facts = '', busy = false, from = null;
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const keep = () => { const t = el.text.value; if (window.UWStore) UWStore.lsSet(DRAFT, t.trim() ? JSON.stringify({ id, kind, text: t, name: el.name.value }) : ''); };
  const say = t => { el.said.textContent = t; };
  const paint = () => { el.kinds.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === kind))); };
  const shot = (w, q) => { const s = D.getElementById('cv'); if (!s || !s.width) return ''; const k = Math.min(1, w / Math.max(s.width, s.height)), c = mk('canvas'); c.width = Math.max(1, Math.round(s.width * k)); c.height = Math.max(1, Math.round(s.height * k)); try { c.getContext('2d').drawImage(s, 0, 0, c.width, c.height); return q ? c.toDataURL('image/jpeg', q) : c; } catch (_) { return ''; } };
  const note = () => { const k = KINDS.find(x => x[0] === kind); return ['Un³ feedback' + (k ? ': ' + k[1] : ''), '', el.text.value.trim(), el.name.value.trim() ? '\nFrom: ' + el.name.value.trim() : '', '', '--- filled in by Un³ ---', facts].join('\n'); };
  async function post() {
    const body = { id, kind, text: el.text.value.trim().slice(0, LIMIT), name: el.name.value.trim().slice(0, 60), version: window.UW_BUILD || '', facts, picture: el.pic.checked ? shot(1000, .8) : '' };
    const ab = new AbortController(), t = setTimeout(() => ab.abort(), 25000);
    /* a plain string goes as text/plain, so the browser needs no permission round first */
    try { const r = await fetch(to(), { method: 'POST', body: JSON.stringify(body), signal: ab.signal, credentials: 'omit' }), j = await r.json(); return j && j.ok === true && j.id === id ? 'sent' : j && j.why === 'busy' ? 'busy' : 'failed'; }
    catch (_) { return navigator.onLine === false ? 'offline' : 'failed'; } finally { clearTimeout(t); }
  }
  async function pass() {
    const t = note();
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: t }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; } }
    try { await navigator.clipboard.writeText(t); return 'copied'; } catch (_) { return 'refused'; }
  }
  const SAID = { busy: 'Too many notes arrived at once. Yours is kept here, so try again in a few minutes.', offline: 'You’re offline. Your note is kept here, so send it when you’re back online.', failed: 'It wasn’t sent. Your note is kept here, so try again.', copied: 'Copied. Paste it into a message to whoever sent you Un³.', refused: 'Un³ couldn’t copy it here. Open “What goes with it”, select the text and copy it.', shared: 'Passed on.' };
  async function go(e) {
    e.preventDefault(); if (busy) return;
    if (!el.text.value.trim()) { say('Write a few words first.'); el.text.focus(); return; }
    busy = true; el.go.disabled = true; keep(); say(to() ? 'Sending…' : '');
    const how = to() ? await post() : await pass(); busy = false; el.go.disabled = false;
    if (how === 'sent') { el.text.value = ''; el.pic.checked = false; kind = ''; id = newId(); keep(); paint(); el.form.hidden = true; el.done.hidden = false; el.again.focus(); return; }
    if (how === 'refused') { el.facts.textContent = note(); el.more.open = true; }
    say(SAID[how] || '');
  }
  function build() {
    dlg = mk('dialog'); dlg.id = 'uwFb'; dlg.setAttribute('aria-labelledby', 'uwFbT');
    const f = el.form = mk('form'), h = mk('div', 'fH'), t = mk('h2', '', 'Send feedback'), x = mk('button', 'fX', 'Close'); t.id = 'uwFbT'; h.append(t, x);
    const ks = mk('div', 'fK'); ks.setAttribute('role', 'group'); ks.setAttribute('aria-label', 'What kind of note'); el.kinds = KINDS.map(([k, l]) => { const b = mk('button', '', l); b.dataset.k = k; b.onclick = () => { kind = kind === k ? '' : k; paint(); keep(); }; ks.append(b); return b; });
    const l1 = mk('label', '', 'What happened, or what do you think?'); el.text = mk('textarea'); el.text.maxLength = LIMIT; l1.append(el.text);
    const l2 = mk('label', '', 'Your name (optional)'); el.name = mk('input'); el.name.type = 'text'; el.name.maxLength = 60; el.name.autocomplete = 'off'; l2.append(el.name);
    el.lp = mk('label', 'fP'); el.pic = mk('input'); el.pic.type = 'checkbox'; el.th = mk('span'); el.lp.append(el.pic, mk('span', '', 'Include a picture of my artwork'), el.th);
    el.more = mk('details'); el.facts = mk('pre'); el.more.append(mk('summary', '', 'What goes with it'), el.facts);
    el.said = mk('p', 'fS'); el.said.setAttribute('role', 'status'); el.go = mk('button', 'fGo'); el.go.type = 'submit';
    f.append(h, ks, l1, l2, el.lp, el.more, el.said, el.go); f.onsubmit = go;
    el.done = mk('form'); el.done.hidden = true; el.again = mk('button', '', 'Write another'); const c = mk('button', 'fGo', 'Back to my artwork'), st = mk('p', '', 'Your note arrived. Thank you.'); st.setAttribute('role', 'status'); el.done.append(mk('h2', '', 'Sent'), st, c, el.again); el.done.onsubmit = e => e.preventDefault();
    x.onclick = c.onclick = () => dlg.close(); el.again.onclick = () => { el.done.hidden = true; el.form.hidden = false; say(''); el.text.focus(); };
    el.text.oninput = el.name.oninput = keep; dlg.addEventListener('close', () => { if (from && from.isConnected && from.offsetWidth) from.focus(); });
    /* typing here must not reach the artwork's own shortcuts */
    for (const ev of ['keydown', 'keyup', 'keypress']) dlg.addEventListener(ev, e => e.stopPropagation());
    dlg.append(f, el.done); D.body.append(dlg);
  }
  async function open() {
    if (!dlg) build(); if (dlg.open) return; from = D.querySelector('.dfTop:not([hidden]) button') ? null : D.activeElement;
    let d = {}; try { d = JSON.parse((window.UWStore && UWStore.lsGet(DRAFT)) || '{}') || {}; } catch (_) {}
    id = d.id || newId(); kind = KINDS.some(k => k[0] === d.kind) ? d.kind : ''; el.text.value = d.text || ''; el.name.value = d.name || el.name.value; el.pic.checked = false; el.form.hidden = false; el.done.hidden = true; say(''); paint();
    const s = shot(160); el.th.replaceChildren(...(s ? [s] : [])); el.lp.hidden = !s || !to(); el.go.textContent = to() ? 'Send' : navigator.share && matchMedia('(pointer:coarse)').matches ? 'Share' : 'Copy';
    facts = ''; el.facts.textContent = ''; el.go.disabled = true; dlg.showModal(); el.text.focus();
    facts = await UWREPORT.facts().catch(() => 'Version: ' + (window.UW_BUILD || '')); el.facts.textContent = facts; el.go.disabled = false;
  }
  /* one row in the Menu, above Settings, on phone and wide */
  const row = () => D.querySelectorAll('.dfTop .dfSetR').forEach(s => { if (s.parentNode.querySelector('.dfFb')) return; const b = mk('button', 'dfRow dfFb'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>Send feedback</span>'; const v = s.querySelector('svg:last-child'); if (v) b.append(v.cloneNode(true)); s.before(b); });
  D.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.dfFb'); if (!b) return; const x = b.closest('.dfTop').querySelector('.dfwX,.dfTopX'); if (x) x.click(); open(); });
  D.addEventListener('click', e => { if (e.target.closest && e.target.closest('.dfMenu,.dfwMenu')) row(); }, true);
  row(); setTimeout(row, 1500); addEventListener('resize', () => setTimeout(row, 300));
  window.UWFEED = { open };
})();
