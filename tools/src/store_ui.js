/* ===== Un3 storage: what the person sees (stabilization, 2026-12-16) =====
   1. A banner when something was NOT saved. A failed save is never silent.
   2. "Your work" in Settings: what is stored here, Back up, Restore, and anything that could not be read.
   No new creative controls. Uses the shell's existing tokens and sheet. */
(() => {
  'use strict';
  if (!window.UWStore) return;
  const D = document, U = window.UWStore;
  const mk = (t, c, x) => { const e = D.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const css = D.createElement('style');
  css.textContent = `
#uwAlert{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translate(-50%,-140%);z-index:100000;width:min(520px,calc(100vw - 24px));box-sizing:border-box;display:flex;gap:12px;align-items:flex-start;padding:14px 14px 14px 16px;border-radius:14px;background:#1c1b19;color:#fff;font:500 14px/1.4 var(--df-font,system-ui,-apple-system,sans-serif);box-shadow:0 12px 32px -8px rgba(0,0,0,.45);transition:transform .22s cubic-bezier(.2,.8,.2,1);pointer-events:none}
#uwAlert.on{transform:translate(-50%,0);pointer-events:auto}
#uwAlert b{display:block;font-weight:600;margin-bottom:2px}
#uwAlert .uwAx{flex:none;min-width:44px;height:44px;margin:-8px -8px -8px 0;border:0;border-radius:10px;background:none;color:#fff;font:600 14px/1 inherit;text-decoration:underline;cursor:pointer}
@media(prefers-reduced-motion:reduce){#uwAlert{transition:none}}
.uwWork{display:flex;flex-direction:column;gap:10px;margin:6px 0 18px}
.uwWork p{margin:0;font-size:13px;line-height:1.45;color:var(--df-sec,#6b6b6b)}
.uwWork .uwRow{display:flex;gap:8px;flex-wrap:wrap}
.uwWork .uwBtn{flex:1 1 140px;min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--df-line,rgba(0,0,0,.16));background:var(--df-bg,#fff);color:var(--df-pri,#111);font:600 14px/1 var(--df-font,inherit);cursor:pointer}
.uwWork .uwBtn.pri{background:var(--df-pri,#111);color:var(--df-bg,#fff);border-color:transparent}
.uwWork .uwBtn[disabled]{opacity:.5;cursor:default}
.uwWork .uwBox{padding:12px;border-radius:12px;background:var(--df-surf,#f5f5f5);display:flex;flex-direction:column;gap:10px}
.uwWork .uwBox p{color:var(--df-pri,#111)}

.uwWork .uwVer{font-size:12px}
.uwWork .uwWarn{color:var(--df-pri,#111);font-weight:500}
`;
  D.head.appendChild(css);

  /* ---------- 1. the banner ---------- */
  let al = null, alT = 0, stays = false;
  /* A notice with a time limit is good to know. One without says something was not saved, and stays until you press OK: a milder one never takes its place. */
  const alert_ = (title, body, ms) => {
    if (ms && stays) return; stays = !ms;
    if (!al) { al = mk('div'); al.id = 'uwAlert'; al.setAttribute('role', 'alert'); al.append(mk('div', 'uwAm'), mk('button', 'uwAx', 'OK')); al.lastChild.type = 'button'; al.lastChild.onclick = () => { stays = false; al.classList.remove('on'); }; D.body.appendChild(al); }
    const m = al.firstChild; m.textContent = ''; m.append(mk('b', '', title), D.createTextNode(body));
    requestAnimationFrame(() => al.classList.add('on')); clearTimeout(alT); if (ms) alT = setTimeout(() => al.classList.remove('on'), ms);
  };
  const WHY = { quota: 'Storage on this device is full.', newer: 'It was saved by a newer version of Un³. Update the app first.', unavailable: 'This browser is not letting Un³ store anything right now.', blocked: 'Another Un³ window is in the way. Close it and try again.', failed: 'Storage did not accept it. Try again.' };
  const WHAT = { piece: ['Not added to your Collection', ' Your artwork is still on screen, so you can try again or export it.'], palette: ['Palette not saved', ''], colourway: ['Colours not saved', ''], remove: ['Not removed', ' It is still there.'] };
  addEventListener('uw:savefail', e => { const d = e.detail || {}, w = WHAT[d.what] || ['Not saved', '']; alert_(w[0] + '.', (WHY[d.code] || WHY.failed) + w[1]); });
  U.on('problem', p => {
    if (!p.first) return;
    if (p.kind === 'settings') alert_('Your changes are not being saved.', (p.code === 'quota' ? 'Storage on this device is full.' : 'Storage on this device is blocked.') + ' What you make now may be gone after you close Un³. Open Settings and back up your work.');
    else if (p.kind === 'history') alert_('Undo history is not being saved.', ' Undo still works until you close Un³. Your Collection is not affected.', 9000);
    else if (p.kind === 'store' && p.code === 'newer') alert_('This Collection needs a newer Un³.', ' It was saved by a newer version of the app. Nothing has been changed. Update Un³ to add to it.');
    else if (p.kind === 'store' && p.code === 'away') alert_('Your Collection could not be opened.', ' Nothing was deleted. Close and reopen Un³ to see all of it. Pieces you add until then are kept and join it.');
    else if (p.kind === 'store' && p.code !== 'fallback') alert_('Storage stopped responding.', ' Close and reopen Un³ before you keep working.');
  });
  /* a slow start: say the Collection is coming, and take the notice away when it is here */
  const OPENING = 'Your Collection is still opening.';
  const slow = () => { if (U.state.mode === 'starting') alert_(OPENING, ' You can keep working. Pieces you add are saved as soon as it is ready.', 30000); };
  U.on('slow', slow); if (U.health.slow) slow();
  U.on('ready', () => { if (al && al.querySelector('b') && al.querySelector('b').textContent === OPENING) { clearTimeout(alT); al.classList.remove('on'); } });
  U.on('history-shed', () => alert_('Older undo steps were cleared to make room.', ' Your Collection is not affected.', 7000));

  /* ---------- 2. Settings > Your work ---------- */
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const day = t => { try { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (_) { return ''; } };
  const sendFile = (text, name) => UWSAVE.send(name, new Blob([text], { type: 'application/json' }), { share: matchMedia('(pointer:coarse)').matches });
  let sec = null, stat = null, sub = null, box = null, dmg = null, old = null, say = null;
  async function paint() {
    if (!sec) return;
    const st = U.state, c = { p: st.pieces.length, pa: st.palettes.length, cw: st.colourways.length, st: window.UWST ? UWST.waiting().length : 0 };
    const list = [[c.p, 'piece'], [c.pa, 'palette'], [c.cw, 'colour set'], [c.st, 'Studio piece']].filter(x => x[0]).map(x => plural(x[0], x[1]));
    stat.textContent = list.length ? list.join(', ') + ' saved on this device.' : 'Nothing collected yet.';
    const last = await U.metaGet('lastBackup'), parts = [];
    parts.push(last && last.at ? 'Last backup: ' + day(last.at) + '.' : (c.p || c.st ? 'Never backed up.' : ''));
    if (st.mode === 'ls') parts.push('Using this device’s basic storage (about 5 MB).');
    if (st.mode === 'none') parts.push('This browser is not letting Un³ store anything.');
    if (U.health.persisted === false && location.protocol !== 'file:') parts.push('A browser can clear a website’s saved work if it is not opened for a while. A backup file is the safe copy.');
    sub.textContent = parts.filter(Boolean).join(' ');
    /* Studio left the app in v168. Pieces kept there are still here: this is the way back to them */
    const wait = window.UWST ? UWST.waiting().length : 0; old.hidden = !wait; old.textContent = '';
    if (wait) {
      const w = mk('div', 'uwRow'), b = mk('button', 'uwBtn', 'Add to Collection'); b.type = 'button'; w.append(b);
      old.append(mk('p', '', plural(wait, 'piece') + ' you kept in Studio ' + (wait === 1 ? 'is' : 'are') + ' still saved. Studio is gone for now, so add ' + (wait === 1 ? 'it' : 'them') + ' to your Collection to open ' + (wait === 1 ? 'it.' : 'them.')), w);
      b.onclick = async () => { b.disabled = true; const r = await UWST.adopt(); try { window.__uwData && window.__uwData.refresh(); } catch (_) {} say((r.added ? 'Added ' + plural(r.added, 'piece') + ' to your Collection.' : '') + (r.left ? (r.added ? ' ' : '') + plural(r.left, 'piece') + ' could not be added. ' + (WHY[r.error && r.error.code] || WHY.failed) + ' Nothing was lost.' : '')); paint(); };
    }
    const bad = await U.damaged(), n = bad.quarantine.length + Object.keys(bad.legacy).length;
    dmg.hidden = !n; if (n) { dmg.textContent = ''; dmg.append(mk('p', 'uwWarn', plural(n, 'item') + ' could not be read. Nothing was deleted: ' + (n === 1 ? 'it is' : 'they are') + ' kept as found.')); const b = mk('button', 'uwBtn', 'Export unreadable items'); b.type = 'button'; b.onclick = async () => { const how = await sendFile(JSON.stringify({ format: 'un3-damaged', exportedAt: new Date().toISOString(), ...bad }), 'un3-unreadable-' + new Date().toISOString().slice(0, 10) + '.json'); if (how === 'failed') say('The file could not be saved. Try again.'); }; dmg.append(b); }
  }
  function build() {
    const ms = D.getElementById('moreSheet'); if (!ms || ms.querySelector('.uwWork')) return;
    sec = mk('section', 'uwWork'); sec.append(mk('div', 'lbl', 'Your work'));
    stat = mk('p'); sub = mk('p'); sec.append(stat, sub);
    const row = mk('div', 'uwRow'), bk = mk('button', 'uwBtn pri', 'Back up'), rs = mk('button', 'uwBtn', 'Restore'); bk.type = rs.type = 'button'; row.append(bk, rs); const op = mk('button', 'uwBtn', 'Open an exported picture'); op.type = 'button'; const row0 = mk('div', 'uwRow'); row0.append(op); sec.append(row, row0);
    box = mk('div', 'uwBox'); box.hidden = true; sec.append(box); dmg = mk('div', 'uwBox'); dmg.hidden = true; sec.append(dmg); old = mk('div', 'uwBox uwOld'); old.hidden = true; sec.append(old);
    const inp = mk('input'); inp.type = 'file'; inp.accept = '.json,application/json'; inp.hidden = true; sec.append(inp);
    say = (t, more) => { box.hidden = false; box.textContent = ''; box.append(mk('p', '', t)); if (more) box.append(more); };
    bk.onclick = async () => {
      bk.disabled = true;
      try { const body = await U.exportData(), n = body.counts, name = 'un3-backup-' + new Date().toISOString().slice(0, 10) + '.json'; const text = await U.backupText(body), how = await sendFile(text, name); if (how === 'cancelled') { box.hidden = true; return; } if (how === 'failed') { say('The backup file could not be saved. Your work here is unchanged. Try again.'); return; } await U.metaSet('lastBackup', { at: Date.now(), counts: n }); say('Backup made: ' + ([[n.pieces, 'piece'], [n.palettes, 'palette'], [n.colourways, 'Colourway'], [n.studio, 'Studio piece']].filter(x => x[0]).map(x => plural(x[0], x[1])).join(', ') || 'nothing collected yet') + (body.loose ? ', and ' + body.loose + ' more from History and the canvas' : '') + '. Keep the file ' + name + ' somewhere safe, such as Files or iCloud Drive.' + (body.missing ? ' The pieces you kept in Studio could not be read just now, so they are not in this backup. Close and reopen Un³, then back up again.' : '') + (body.unreadable ? ' ' + plural(body.unreadable.n, 'item') + ' here could not be read; the file holds them as found.' : '')); }
      catch (e) { say('The backup could not be made. ' + ((e && e.message) || '')); }
      finally { bk.disabled = false; paint(); }
    };
    const pic = mk('input'); pic.type = 'file'; pic.accept = '.png,image/png'; pic.hidden = true; pic.className = 'uwPic'; sec.append(pic);
    op.onclick = () => { pic.value = ''; pic.click(); };
    pic.onchange = async () => {
      const f = pic.files && pic.files[0]; if (!f) return; const r = await UWPIC.read(f); if (!r.piece) { say(r.why); return; }
      const p = r.piece, r2 = mk('div', 'uwRow'), go = mk('button', 'uwBtn pri', 'Open to edit'); go.type = 'button'; r2.append(go);
      say('This picture can be edited again. Opening it replaces what is on the canvas, and Undo brings that back.', r2);
      go.onclick = () => { const how = UWPIC.open(p); box.hidden = true; const x = D.querySelector('#moreSheet [data-close], [data-close]'); if (x) x.click(); dispatchEvent(new CustomEvent('uw:picture', { detail: how })); };
    };
    /* preferences are a separate choice: work is added, preferences replace what is chosen here */
    const prefs = plan => {
      const k = Object.keys(plan.prefs || {}); if (!k.length) return null; const w = mk('div', 'uwRow'), b = mk('button', 'uwBtn', 'Use its preferences too'); b.type = 'button';
      const N = { uwAppear: 'light or dark', uwHand: 'left or right hand', uwLayout: 'Hybrid or Compose', uwComfort: 'accessibility', 'glyphloom-fresh': 'how Un³ opens', uwMvQ: 'motion quality', uwMvSpeed: 'motion speed', 'glyphloom-typemem': 'last settings for mediums you haven’t used here' };
      w.append(mk('p', '', 'It also holds preferences that differ from the ones here: ' + k.map(x => N[x]).join(', ') + '. Un³ reopens to use them.'), b);
      b.onclick = () => { if (U.applyPrefs(plan.prefs)) location.reload(); else say('The preferences could not be saved.'); }; return w;
    };
    rs.onclick = () => { inp.value = ''; inp.click(); };
    inp.onchange = async () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      let text, plan; try { text = await f.text(); plan = await U.inspectBackup(text); } catch (e) { say((e && e.message) || 'This file could not be read.'); return; }
      const lines = 'This backup' + (plan.exportedAt ? ' from ' + day(plan.exportedAt) : '') + ' holds ' + plural(plan.total, 'item') + '. ' + (plan.fresh ? plural(plan.fresh, 'item') + ' will be added. ' : '') + (plan.same ? plan.same + ' already here. ' : '') + (plan.conflict ? plan.conflict + ' differ from what is here and will be added as copies. ' : '') + (plan.invalid ? plan.invalid + ' cannot be read and will be skipped. ' : '') + (plan.blocked ? plural(plan.blocked, 'item') + ' can’t be added, because the Studio pieces here could not be read. ' : '') + (plan.unreadable ? plan.unreadable + ' were already unreadable when it was made. ' : '') + (plan.damaged ? 'The file looks changed or damaged since it was made. ' : '') + 'Nothing here will be deleted or replaced.';
      if (!plan.fresh && !plan.conflict) { say(lines + ' There is nothing to add.', prefs(plan)); return; }
      const r2 = mk('div', 'uwRow'), go = mk('button', 'uwBtn pri', 'Restore'), no = mk('button', 'uwBtn', 'Cancel'); go.type = no.type = 'button'; r2.append(go, no); say(lines, r2);
      no.onclick = () => { box.hidden = true; };
      go.onclick = async () => {
        go.disabled = no.disabled = true;
        try { const r = await U.importData(text); try { window.__uwData && window.__uwData.refresh(); } catch (_) {} say(((r.added + r.copied) ? 'Restored ' + plural(r.added + r.copied, 'item') + '.' + (r.failed ? ' ' + plural(r.failed, 'item') + ' could not be saved' + (r.errors.includes('quota') ? ' because storage is full.' : '.') : '') : 'Nothing could be restored' + (r.errors.includes('quota') ? ' because storage is full.' : '.')) + (r.failed ? ' Not restored: ' + r.names.join(', ') + (r.left > r.names.length ? ' and ' + (r.left - r.names.length) + ' more' : '') + '. Keep the backup file; restoring it again adds only what is missing.' : ''), prefs(plan)); }
        catch (e) { say('The restore did not finish. ' + ((e && e.message) || '') + ' Nothing here was deleted.'); }
        paint();
      };
    };
    /* closed beta: a report to paste into a message. It is copied, never sent */
    const wr = mk('div', 'uwRow'), cp = mk('button', 'uwBtn', 'Copy a report'), wb = mk('div', 'uwBox'); cp.type = 'button'; wr.append(cp); wb.hidden = true; wb.setAttribute('role', 'status');
    const lb = mk('div', 'lbl', 'Something wrong?'); lb.style.marginTop = '14px'; sec.append(lb, mk('p', '', 'Copy a report and paste it into a message to whoever sent you Un³. It holds the version, your device and any errors. It does not hold your art or anything you wrote.'), wr, wb);
    cp.onclick = async () => {
      const t = await UWREPORT.text(); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (_) {}
      wb.hidden = false; wb.textContent = ''; wb.append(mk('p', '', ok ? 'Copied. Paste it into a message and fill in the first three lines.' : 'Un³ could not copy it here. Select the text below and copy it.'));
      if (!ok) { const ta = mk('textarea'); ta.readOnly = true; ta.value = t; ta.rows = 8; ta.setAttribute('aria-label', 'Problem report'); ta.style.cssText = 'width:100%;box-sizing:border-box;font:12px/1.4 ui-monospace,monospace;color:inherit;background:var(--df-bg,#fff);border:1px solid var(--df-line,#ccc);padding:8px'; wb.append(ta); ta.focus(); ta.select(); }
    };
    sec.append(mk('p', 'uwVer', 'Un³ ' + (window.UW_BUILD || '')));
    const after = ms.querySelector('.dfSetA'); if (after && after.parentNode === ms) ms.insertBefore(sec, after.nextSibling); else ms.appendChild(sec);
    paint();
  }
  const tryBuild = () => { try { build(); } catch (e) { console.error('uwWork', e); } };
  U.ready.then(() => { tryBuild(); setTimeout(tryBuild, 1500); });
  U.on('changed', () => paint()); addEventListener('uw:data', () => paint());
  D.addEventListener('click', e => { if (e.target.closest && e.target.closest('#moreBtn,.dfwGear,.dfGear,[data-sheet=more]')) setTimeout(() => { tryBuild(); paint(); }, 60); }, true);
  window.__uwStoreUI = { alert: alert_, paint, build: tryBuild };
})();
