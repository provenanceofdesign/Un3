/* ===== Un3 storage layer, schema 1 (stabilization, 2026-12-16) =====================================
   Where a person's work lives and how the app knows a save really happened.

   WHAT IS STORED WHERE
     IndexedDB database "un3", version 1 (the durable home):
       pieces      one record per Collection piece      key: id
       palettes    one record per custom palette        key: id
       colourways  one record per Colourway             key: id
       history     one record per undo step             key: q (a number that only grows)
       meta        small facts about the store          key: k   (schema, migration, tombstones, history pointer)
       quarantine  records that could not be read, kept as found, never shown as art
     localStorage (small, read at startup before anything can be asked of IndexedDB):
       current settings, per-medium working state, open rows, preferences.
       The pre-schema Collection keys (glyphloom-favs, glyphloom-pals, uwColourways) stay here untouched
       as a frozen copy until RETIRE_LEGACY_COLLECTION is switched on in a later release.

   RULES
     1. A write resolves only after the transaction completed AND the record was read back equal.
        Anything else rejects with a StoreError whose .code says why (quota, blocked, newer, unavailable, failed).
     2. Nothing is deleted to make room except undo history, and only history's oldest steps.
     3. If IndexedDB cannot be used, the same API runs on the old localStorage keys (mode "ls"), so the app
        behaves as before but reports failures. If nothing can be written at all, mode is "none".
        A slow start is not a failure: opening is given OPEN_TIMEOUT, and after OPEN_SLOW the person is told it is
        on its way. Falling back while a durable store exists shows only the old frozen copy, so it is announced,
        and what is made in that session (pieces and undo steps) joins the durable store at the next start.
     4. Migration copies, reads back, compares, and only then retires legacy history. It runs again on every
        start while a legacy copy exists, as a union: nothing in the durable store is ever overwritten by it.
   ================================================================================================= */
(() => {
  'use strict';
  const SCHEMA = 1, DBN = 'un3', OPEN_SLOW = 4000, OPEN_TIMEOUT = 20000, HIST_MAX = 300, THUMBS_KEPT = 80;
  const RETIRE_LEGACY_COLLECTION = false; // switch on only after migration is verified on real devices
  const LEG = { pieces: 'glyphloom-favs', palettes: 'glyphloom-pals', colourways: 'uwColourways', hist: 'glyphloom-hist', histmeta: 'glyphloom-histmeta' };
  /* DURABLE: this device has work in IndexedDB. MEANWHILE: undo steps under the legacy keys were made during a fallback. */
  const DURABLE = 'un3-durable', MEANWHILE = 'un3-meanwhile';
  const COLL = ['pieces', 'palettes', 'colourways'];
  const STORES = ['pieces', 'palettes', 'colourways', 'history', 'meta', 'quarantine'];

  class StoreError extends Error { constructor(code, msg, cause) { super(msg || code); this.name = 'StoreError'; this.code = code; this.cause = cause; } }
  const codeOf = e => { const n = (e && e.name) || ''; if (e instanceof StoreError) return e.code; if (/Quota/i.test(n) || (e && e.code === 22) || (e && e.code === 1014)) return 'quota'; return 'failed'; };
  const wrap = e => e instanceof StoreError ? e : new StoreError(codeOf(e), (e && e.message) || String(e), e);

  /* ---- small helpers ---- */
  const stable = v => { if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v); if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']'; return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}'; };
  const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
  const sumOf = rec => { const o = {}; for (const k in rec) if (k[0] !== '_') o[k] = rec[k]; return fnv(stable(o)); };
  const bare = rec => { const o = {}; for (const k in rec) if (k[0] !== '_') o[k] = rec[k]; return o; };
  const clone = v => JSON.parse(JSON.stringify(v));
  const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const VALID = {
    pieces: r => isObj(r) && typeof r.id === 'string' && r.id && isObj(r.settings),
    palettes: r => isObj(r) && typeof r.id === 'string' && r.id && isObj(r.pal),
    colourways: r => isObj(r) && typeof r.id === 'string' && r.id,
  };
  const ORDER = { pieces: (a, b) => (b.created || 0) - (a.created || 0), palettes: (a, b) => (b.created || 0) - (a.created || 0), colourways: (a, b) => (b.t || 0) - (a.t || 0) };

  /* ---- localStorage, guarded (it can throw on access in private modes and inside some web views) ---- */
  const LS = {
    /* readable at all? (a full store must still count as usable: its contents are the person's work) */
    ok: (() => { try { localStorage.getItem('glyphloom'); return typeof localStorage.length === 'number'; } catch (_) { return false; } })(),
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    /** Returns true only if the value is readable back afterwards. */
    set(k, v) { try { localStorage.setItem(k, v); return localStorage.getItem(k) === v; } catch (e) { LS.lastError = e; return false; } },
    del(k) { try { localStorage.removeItem(k); return true; } catch (_) { return false; } },
    size() { let n = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + (localStorage.getItem(k) || '').length; } } catch (_) {} return n * 2; },
  };

  /* A damaged small setting must not stop the app from starting: anything that should be JSON and is not
     is moved aside under "un3-broken-<key>" (kept, not deleted) before the app reads it. */
  const LIST_KEYS = /^glyphloom-(rows|svrows|fmrows|burows|krrows|fxrows|cmrows|pals|favs)$|^uwColourways$/;
  const sanitizeLocal = () => {
    const moved = [];
    try {
      const keys = []; for (let i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
      for (const k of keys) {
        if (!/^(glyphloom|uw[A-Z])/.test(k)) continue;
        const v = localStorage.getItem(k); if (v == null || v === '') continue;
        const looksJson = /^[\[{"]/.test(v) || LIST_KEYS.test(k) || /^glyphloom(-typemem|-hist|-histmeta|-dex|-try)?$/.test(k);
        if (!looksJson) continue;
        let ok = true; try { const p = JSON.parse(v); if (LIST_KEYS.test(k) && !Array.isArray(p)) ok = false; if (/^glyphloom(-typemem)?$/.test(k) && !isObj(p)) ok = false; } catch (_) { ok = false; }
        if (!ok) { try { localStorage.setItem('un3-broken-' + k, v); } catch (_) {} if (LEG.pieces !== k && LEG.palettes !== k && LEG.colourways !== k && LEG.hist !== k && LEG.histmeta !== k) { try { localStorage.removeItem(k); } catch (_) {} } moved.push(k); }
      }
    } catch (_) {}
    return moved;
  };
  const brokenLocal = sanitizeLocal();

  /* ---- events and health ---- */
  const listeners = {};
  const past = []; /* problems raised before anyone was listening (the storage UI loads last) are replayed to it */
  const on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); if (ev === 'problem') for (const p of past) { try { fn(p); } catch (_) {} } };
  const emit = (ev, d) => { for (const fn of listeners[ev] || []) { try { fn(d); } catch (e) { console.error('UWStore listener', ev, e); } } };
  const health = { mode: 'starting', settings: true, history: true, issues: brokenLocal.map(k => ({ store: 'local', id: k, why: 'unparseable' })), persisted: null, lastError: null, slow: false };
  /** Tell the person, once per kind per session, that something is not being saved. */
  const warned = new Set();
  const problem = (kind, code, detail) => { health.lastError = { kind, code, detail: String(detail || ''), t: Date.now() }; if (kind === 'settings') health.settings = false; if (kind === 'history') health.history = false; console.warn('UWStore problem', kind, code, detail || ''); const first = !warned.has(kind); warned.add(kind); const p = { kind, code, first }; past.push(p); emit('problem', p); };

  /* ---- IndexedDB plumbing ---- */
  let db = null;
  const reqP = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  /** Run fn(tx) in one transaction. Resolves with fn's value only after the transaction has completed. */
  const tx = (names, mode, fn) => new Promise((res, rej) => {
    if (!db) return rej(new StoreError('unavailable', 'no database'));
    let t, out;
    try { try { t = db.transaction(names, mode, { durability: mode === 'readwrite' ? 'strict' : 'default' }); } catch (_) { t = db.transaction(names, mode); } }
    catch (e) { return rej(wrap(e)); }
    t.oncomplete = () => res(out);
    t.onabort = () => rej(wrap(t.error || new StoreError('failed', 'transaction aborted')));
    t.onerror = e => { /* onabort follows */ };
    try { out = fn(t); } catch (e) { try { t.abort(); } catch (_) {} rej(wrap(e)); }
  });
  const openDb = () => new Promise((res, rej) => {
    let done = false; const fin = (f, v) => { if (!done) { done = true; clearTimeout(timer); clearTimeout(slow); f(v); } };
    const timer = setTimeout(() => fin(rej, new StoreError('unavailable', 'IndexedDB did not answer in ' + OPEN_TIMEOUT + ' ms')), OPEN_TIMEOUT);
    const slow = setTimeout(() => { health.slow = true; emit('slow', {}); }, OPEN_SLOW);
    let r;
    try { if (typeof indexedDB === 'undefined' || !indexedDB) throw new StoreError('unavailable', 'no IndexedDB'); r = indexedDB.open(DBN, SCHEMA); }
    catch (e) { return fin(rej, wrap(e)); }
    r.onupgradeneeded = ev => {
      const d = r.result, from = ev.oldVersion;
      /* schema 0 -> 1: create every store. Later schemas add their own `if (from < N)` step here and never drop a store. */
      if (from < 1) {
        d.createObjectStore('pieces', { keyPath: 'id' }); d.createObjectStore('palettes', { keyPath: 'id' }); d.createObjectStore('colourways', { keyPath: 'id' });
        d.createObjectStore('history', { keyPath: 'q' }); d.createObjectStore('meta', { keyPath: 'k' }); d.createObjectStore('quarantine', { keyPath: 'n', autoIncrement: true });
      }
    };
    r.onblocked = () => fin(rej, new StoreError('blocked', 'another tab holds an older version open'));
    r.onerror = () => fin(rej, r.error && r.error.name === 'VersionError' ? new StoreError('newer', 'saved by a newer version of the app') : wrap(r.error));
    r.onsuccess = () => {
      const d = r.result;
      if (done) { try { d.close(); } catch (_) {} return; }
      d.onversionchange = () => { try { d.close(); } catch (_) {} db = null; health.mode = S.mode = 'closed'; problem('store', 'blocked', 'a newer version of the app opened in another tab'); };
      d.onclose = () => { if (db === d) { db = null; health.mode = S.mode = 'closed'; problem('store', 'unavailable', 'the database connection closed'); } };
      fin(res, d);
    };
  });

  /* ---- reading a whole store, sorting out what cannot be used ---- */
  const readColl = async (name) => {
    const rows = await tx([name], 'readonly', t => { const o = []; t.objectStore(name).getAll().onsuccess = e => { o.push(...e.target.result); }; return o; });
    const good = [], bad = [];
    for (const r of rows) {
      if (!VALID[name](r)) { bad.push(r); continue; }
      if (r._sum && r._sum !== sumOf(r)) health.issues.push({ store: name, id: r.id, why: 'checksum' }); /* still usable: shown, and flagged */
      good.push(bare(r));
    }
    if (bad.length) { /* unusable shape: move aside, never delete */
      try { await tx([name, 'quarantine'], 'readwrite', t => { for (const r of bad) { t.objectStore('quarantine').add({ from: name, raw: r, why: 'shape', t: Date.now() }); try { if (r && r.id != null) t.objectStore(name).delete(r.id); } catch (_) {} } }); } catch (_) {}
      for (const r of bad) health.issues.push({ store: name, id: r && r.id, why: 'shape' });
    }
    return good.sort(ORDER[name]);
  };
  const metaGet = async k => { const r = await tx(['meta'], 'readonly', t => { const o = {}; t.objectStore('meta').get(k).onsuccess = e => { o.v = e.target.result; }; return o; }); return r.v ? r.v.v : undefined; };
  const metaSet = (k, v) => tx(['meta'], 'readwrite', t => { t.objectStore('meta').put({ k, v }); });

  /* ---- the state the app reads after `ready` ---- */
  const S = { schema: SCHEMA, mode: 'starting', pieces: [], palettes: [], colourways: [], history: { entries: [], hiQ: -1 }, tombstones: {}, migration: null };

  /* ================= migration: localStorage (schema 0) -> IndexedDB (schema 1) ================= */
  const legacyParse = key => { const raw = LS.get(key); if (raw == null) return { raw: null, val: null }; try { return { raw, val: JSON.parse(raw) }; } catch (e) { return { raw, val: null, broken: true }; } };
  const sig = raw => raw == null ? '' : raw.length + ':' + fnv(raw);

  async function migrate() {
    const prev = (await metaGet('migration')) || { v: SCHEMA, runs: 0, sigs: {}, counts: {}, history: null };
    const tomb = (await metaGet('tombstones')) || {};
    S.tombstones = tomb;
    const report = { ran: false, added: {}, broken: [], history: prev.history };
    /* --- Collection, palettes, colourways: union by id, never overwrite, respect deletions made since --- */
    for (const name of COLL) {
      const { raw, val, broken } = legacyParse(LEG[name]);
      if (raw == null) continue;
      if (prev.sigs[name] === sig(raw)) continue; /* this exact legacy copy was already merged and verified */
      report.ran = true;
      if (broken || !Array.isArray(val)) { /* unreadable legacy value: keep it as found, in two places */
        await tx(['quarantine'], 'readwrite', t => { t.objectStore('quarantine').add({ from: 'legacy:' + LEG[name], raw, why: 'unparseable', t: Date.now() }); });
        report.broken.push(LEG[name]); health.issues.push({ store: name, why: 'legacy-unparseable' });
        prev.sigs[name] = sig(raw); continue;
      }
      const have = new Set(await tx([name], 'readonly', t => { const o = []; t.objectStore(name).getAllKeys().onsuccess = e => o.push(...e.target.result); return o; }));
      const todo = [], odd = [];
      val.forEach((r, i) => { if (!VALID[name](r)) { odd.push(r); return; } if (have.has(r.id) || (tomb[name] || {})[r.id]) return; const rec = clone(r); if (name === 'pieces' && !rec.created) rec.created = Date.now() - i; todo.push(rec); });
      if (todo.length || odd.length) {
        await tx([name, 'quarantine'], 'readwrite', t => { for (const r of todo) t.objectStore(name).put({ ...r, _v: SCHEMA, _sum: sumOf(r), _t: Date.now(), _from: 'ls' }); for (const r of odd) t.objectStore('quarantine').add({ from: 'legacy:' + LEG[name], raw: r, why: 'shape', t: Date.now() }); });
        /* verify: read each one back and compare content */
        const back = await tx([name], 'readonly', t => { const o = {}; for (const r of todo) t.objectStore(name).get(r.id).onsuccess = e => { o[r.id] = e.target.result; }; return o; });
        for (const r of todo) { const b = back[r.id]; if (!b || sumOf(b) !== sumOf(r)) throw new StoreError('failed', 'migration verify failed for ' + name + ' ' + r.id); }
        if (odd.length) health.issues.push({ store: name, why: 'legacy-shape', n: odd.length });
      }
      report.added[name] = todo.length; prev.counts[name] = (prev.counts[name] || 0) + todo.length; prev.sigs[name] = sig(raw);
    }
    /* --- undo history: copy once, verify, then free the legacy keys (they are the bulk of localStorage) --- */
    if (!prev.history) {
      const H = legacyParse(LEG.hist), M = legacyParse(LEG.histmeta);
      if (H.raw != null) {
        report.ran = true;
        const hs = H.val && Array.isArray(H.val.hist) ? H.val.hist : null;
        if (!hs) { await tx(['quarantine'], 'readwrite', t => { t.objectStore('quarantine').add({ from: 'legacy:' + LEG.hist, raw: H.raw, why: 'unparseable', t: Date.now() }); }); prev.history = { n: 0, broken: true }; }
        else {
          const hm = Array.isArray(M.val) && M.val.length === hs.length ? M.val : hs.map((_, i) => ({ t: 0, p: i - 1 }));
          const existing = await tx(['history'], 'readonly', t => { const o = { n: 0 }; t.objectStore('history').count().onsuccess = e => { o.n = e.target.result; }; return o; });
          const base = 1000; /* legacy steps get the lowest keys so steps made after them sort later */
          const ents = []; hs.forEach((s, i) => { if (!s || !s.seed) return; const m = hm[i] || {}; const e = { q: base + i, s, t: m.t || 0, pq: typeof m.p === 'number' && m.p >= 0 ? base + m.p : -1 }; if (m.pr) e.pr = m.pr; if (m.sur) e.sur = 1; if (m.star) e.star = true; if (m.th) e.th = m.th; ents.push(e); });
          if (!existing.n && ents.length) {
            await tx(['history', 'meta'], 'readwrite', t => { for (const e of ents) t.objectStore('history').put(e); const hi = Math.min(hs.length - 1, Math.max(-1, H.val.hi | 0)); t.objectStore('meta').put({ k: 'histHi', v: hi >= 0 ? base + hi : -1 }); });
            const n = await tx(['history'], 'readonly', t => { const o = { n: 0 }; t.objectStore('history').count().onsuccess = e => { o.n = e.target.result; }; return o; });
            if (n.n < ents.length) throw new StoreError('failed', 'migration verify failed for history');
          }
          prev.history = { n: ents.length, at: Date.now() };
        }
      } else prev.history = { n: 0, at: Date.now() };
      report.history = prev.history;
    } else if (LS.get(MEANWHILE)) await mergeMeanwhile();
    if (report.ran) { prev.runs = (prev.runs || 0) + 1; prev.at = Date.now(); prev.v = SCHEMA; }
    await metaSet('migration', prev);
    /* retire only what has just been verified in the durable store */
    if (prev.history && !prev.history.broken) { LS.del(LEG.hist); LS.del(LEG.histmeta); LS.del(MEANWHILE); }
    if (RETIRE_LEGACY_COLLECTION) for (const name of COLL) if (prev.sigs[name] && prev.sigs[name] === sig(LS.get(LEG[name]))) LS.del(LEG[name]);
    S.migration = { ...prev, last: report };
    return report;
  }

  /** Undo steps made while the durable store could not be opened: add them after the stored ones. Keys come from each step's own time, so a repeat adds nothing twice. */
  async function mergeMeanwhile() {
    const H = legacyParse(LEG.hist), M = legacyParse(LEG.histmeta), hs = H.val && Array.isArray(H.val.hist) ? H.val.hist : [];
    if (!hs.length) return;
    const hm = Array.isArray(M.val) && M.val.length === hs.length ? M.val : hs.map((_, i) => ({ t: 0, p: i - 1 }));
    const was = await metaGet('histHi'), cur = typeof was === 'number' && was >= 0 ? await tx(['history'], 'readonly', t => { const o = {}; t.objectStore('history').get(was).onsuccess = e => { o.v = e.target.result; }; return o; }) : {};
    const same = cur.v && stable(cur.v.s) === stable(hs[0]); /* the session opened on the step that was already current */
    const now = Date.now(), qs = hs.map((_, i) => i === 0 && same ? was : ((hm[i].t || now) * 1000 + i)), ents = [];
    hs.forEach((s, i) => { if (!s || !s.seed || (i === 0 && same)) return; const m = hm[i], e = { q: qs[i], s, t: m.t || now, pq: m.p >= 0 && m.p < i ? qs[m.p] : (cur.v ? was : -1) }; if (m.pr) e.pr = m.pr; if (m.sur) e.sur = 1; if (m.star) e.star = true; if (m.th) e.th = m.th; ents.push(e); });
    if (!ents.length) return;
    const hi = Math.min(hs.length - 1, Math.max(0, H.val.hi | 0));
    await tx(['history', 'meta'], 'readwrite', t => { for (const e of ents) t.objectStore('history').put(e); t.objectStore('meta').put({ k: 'histHi', v: qs[hi] }); });
  }

  /* ================= backends ================= */
  /* each backend: load(), put(store, rec), del(store, id), and history ops */
  const IDB = {
    async load() {
      await migrate();
      for (const name of COLL) S[name] = await readColl(name);
      const rows = await tx(['history'], 'readonly', t => { const o = []; t.objectStore('history').getAll().onsuccess = e => o.push(...e.target.result); return o; });
      S.history.entries = rows.filter(e => e && typeof e.q === 'number' && isObj(e.s) && e.s.seed).sort((a, b) => a.q - b.q);
      S.history.hiQ = (await metaGet('histHi')); if (typeof S.history.hiQ !== 'number') S.history.hiQ = -1;
      if (COLL.some(n => S[n].length)) LS.set(DURABLE, '1');
    },
    async put(name, rec) {
      const row = { ...clone(rec), _v: SCHEMA, _t: Date.now() }; row._sum = sumOf(row);
      await tx([name], 'readwrite', t => { t.objectStore(name).put(row); });
      const back = await tx([name], 'readonly', t => { const o = {}; t.objectStore(name).get(row.id).onsuccess = e => { o.v = e.target.result; }; return o; });
      if (!back.v || back.v._sum !== row._sum || sumOf(back.v) !== row._sum) throw new StoreError('failed', 'read-back did not match for ' + name + ' ' + row.id);
    },
    async del(name, id) {
      const tomb = S.tombstones; (tomb[name] = tomb[name] || {})[id] = Date.now();
      await tx([name, 'meta'], 'readwrite', t => { t.objectStore(name).delete(id); t.objectStore('meta').put({ k: 'tombstones', v: tomb }); });
    },
    async undel(name, id) { const tomb = S.tombstones; if (tomb[name]) delete tomb[name][id]; await metaSet('tombstones', tomb); },
    histPut: (ents, hiQ) => tx(['history', 'meta'], 'readwrite', t => { for (const e of ents) t.objectStore('history').put(e); if (hiQ !== undefined) t.objectStore('meta').put({ k: 'histHi', v: hiQ }); }),
    histTrim: (below, from) => tx(['history'], 'readwrite', t => { const s = t.objectStore('history'); if (below != null) s.delete(IDBKeyRange.upperBound(below, true)); if (from != null) s.delete(IDBKeyRange.lowerBound(from)); }),
    histHi: hiQ => metaSet('histHi', hiQ),
    async quarantine() { return tx(['quarantine'], 'readonly', t => { const o = []; t.objectStore('quarantine').getAll().onsuccess = e => o.push(...e.target.result); return o; }); },
  };

  /* localStorage fallback: the pre-schema keys and formats, with honest results */
  const LSB = {
    async load() {
      for (const name of COLL) { const { val, broken, raw } = legacyParse(LEG[name]); if (broken) { health.issues.push({ store: name, why: 'legacy-unparseable' }); LS.set('un3-broken-' + LEG[name], raw); } S[name] = Array.isArray(val) ? val.filter(VALID[name]) : []; }
      const H = legacyParse(LEG.hist), M = legacyParse(LEG.histmeta);
      const hs = H.val && Array.isArray(H.val.hist) ? H.val.hist.filter(x => x && x.seed) : [];
      const hm = Array.isArray(M.val) && M.val.length === hs.length ? M.val : hs.map((_, i) => ({ t: 0, p: i - 1 }));
      S.history.entries = hs.map((s, i) => ({ q: 1000 + i, s, t: hm[i].t || 0, pq: hm[i].p >= 0 ? 1000 + hm[i].p : -1, pr: hm[i].pr, sur: hm[i].sur, star: hm[i].star, th: hm[i].th }));
      const hi = H.val ? Math.min(hs.length - 1, Math.max(-1, H.val.hi | 0)) : -1; S.history.hiQ = hi >= 0 ? 1000 + hi : -1;
    },
    writeColl(name) { if (!LS.set(LEG[name], JSON.stringify(S[name]))) throw wrap(LS.lastError || new StoreError('failed')); },
    async put(name, rec) { const a = S[name], i = a.findIndex(r => r.id === rec.id), keep = a.slice(); if (i >= 0) a[i] = clone(rec); else a.unshift(clone(rec)); try { LSB.writeColl(name); } catch (e) { S[name] = keep; throw e; } },
    async del(name, id) { const keep = S[name].slice(); S[name] = S[name].filter(r => r.id !== id); try { LSB.writeColl(name); } catch (e) { S[name] = keep; throw e; } },
    async undel() {},
    _h: [], _hi: -1,
    histWrite() {
      const E = LSB._h, idx = new Map(E.map((e, i) => [e.q, i]));
      const hist = E.map(e => e.s), meta = E.map(e => { const m = { t: e.t || 0, p: idx.has(e.pq) ? idx.get(e.pq) : -1 }; if (e.pr) m.pr = e.pr; if (e.sur) m.sur = 1; if (e.star) m.star = true; if (e.th) m.th = e.th; return m; });
      const hi = idx.has(LSB._hi) ? idx.get(LSB._hi) : hist.length - 1;
      if (!LS.set(LEG.hist, JSON.stringify({ hist, hi }))) throw wrap(LS.lastError || new StoreError('failed'));
      if (!LS.set(LEG.histmeta, JSON.stringify(meta))) { /* thumbnails are the first thing to give up */ if (!LS.set(LEG.histmeta, JSON.stringify(meta.map(m => { const c = { ...m }; delete c.th; return c; })))) throw wrap(LS.lastError || new StoreError('failed')); }
    },
    async histPut(ents, hiQ) { for (const e of ents) { const i = LSB._h.findIndex(x => x.q === e.q); if (i >= 0) LSB._h[i] = e; else LSB._h.push(e); } if (hiQ !== undefined) LSB._hi = hiQ; LSB.histWrite(); },
    async histTrim(below, from) { LSB._h = LSB._h.filter(e => (below == null || e.q >= below) && (from == null || e.q < from)); LSB.histWrite(); },
    async histHi(hiQ) { LSB._hi = hiQ; LSB.histWrite(); },
    async quarantine() { return []; },
  };
  const NONE = { async load() {}, async put() { throw new StoreError('unavailable', 'this browser is not letting Un3 store anything'); }, async del() { throw new StoreError('unavailable'); }, async undel() {}, async histPut() { throw new StoreError('unavailable'); }, async histTrim() {}, async histHi() {}, async quarantine() { return []; } };
  let B = NONE;

  /* ================= start ================= */
  const ready = (async () => {
    try { db = await openDb(); B = IDB; S.mode = 'idb'; await B.load(); }
    catch (e) {
      const err = wrap(e); health.openError = { code: err.code, message: err.message };
      if (db) { try { db.close(); } catch (_) {} db = null; }
      if (err.code === 'newer') { S.mode = 'newer'; B = NONE; problem('store', 'newer', err.message); }
      else if (LS.ok) { S.mode = 'ls'; B = LSB; S.pieces = []; S.palettes = []; S.colourways = []; await B.load(); LSB._h = S.history.entries.slice(); LSB._hi = S.history.hiQ; 
        const away = !!LS.get(DURABLE) || health.slow; /* work may be in the store that did not open */
        if (away && !S.history.entries.length) LS.set(MEANWHILE, '1');
        problem('store', away ? 'away' : 'fallback', err.message);
      }
      else { S.mode = 'none'; B = NONE; problem('store', 'unavailable', err.message); }
    }
    health.mode = S.mode;
    try { if (navigator.storage && navigator.storage.persisted) health.persisted = await navigator.storage.persisted(); } catch (_) {}
    emit('ready', S);
    return S;
  })();

  /* ---- one queue so writes land in the order they were asked for ---- */
  let chain = ready.then(() => {}, () => {});
  const queued = fn => { const p = chain.then(fn); chain = p.then(() => {}, () => {}); return p; };
  const guard = () => { if (S.mode === 'newer') throw new StoreError('newer', 'saved by a newer version of the app'); if (S.mode === 'closed') throw new StoreError('unavailable', 'storage connection closed; reopen the app'); };

  /* ================= public: collections ================= */
  const put = (name, rec) => queued(async () => {
    guard(); if (!VALID[name] || !VALID[name](rec)) throw new StoreError('failed', 'not a valid ' + name + ' record');
    try { await B.put(name, rec); } catch (e) { throw wrap(e); }
    if (B === IDB) { const a = S[name], i = a.findIndex(r => r.id === rec.id); if (i >= 0) a[i] = clone(rec); else { a.push(clone(rec)); a.sort(ORDER[name]); } LS.set(DURABLE, '1'); await B.undel(name, rec.id).catch(() => {}); }
    emit('changed', { store: name });
    return true;
  });
  const del = (name, id) => queued(async () => {
    guard(); try { await B.del(name, id); } catch (e) { throw wrap(e); }
    if (B === IDB) S[name] = S[name].filter(r => r.id !== id);
    emit('changed', { store: name });
    return true;
  });

  /* ================= public: undo history =================
     The app keeps its own arrays; it tells the store about each step. History is the one thing the store may
     shed on its own when space runs out: the oldest half goes, the write is retried once, and the app is told. */
  let lastQ = 0; const nextQ = () => { const n = Date.now() * 1000; lastQ = n > lastQ ? n : lastQ + 1; return lastQ; };
  const histFail = e => { const err = wrap(e); problem('history', err.code, err.message); };
  const hist = {
    nextQ,
    /** Save or update steps (and optionally the pointer). */
    put: (ents, hiQ) => queued(async () => {
      if (S.mode === 'newer' || S.mode === 'closed' || S.mode === 'none') return false;
      const E = ents.map(e => clone(e));
      try { await B.histPut(E, hiQ); return true; }
      catch (e) {
        if (codeOf(e) !== 'quota') { histFail(e); return false; }
        try { emit('history-shed', {}); await hist._shed(); await B.histPut(E, hiQ); health.history = true; return true; } catch (e2) { histFail(e2); return false; }
      }
    }),
    _shed: async () => { /* drop the oldest half that is stored */
      if (B === IDB) { const keys = await tx(['history'], 'readonly', t => { const o = []; t.objectStore('history').getAllKeys().onsuccess = e => o.push(...e.target.result); return o; }); if (keys.length > 2) await IDB.histTrim(keys[Math.floor(keys.length / 2)], null); }
      else if (B === LSB) { LSB._h = LSB._h.slice(Math.floor(LSB._h.length / 2)).map(e => { const c = { ...e }; delete c.th; return c; }); }
    },
    /** Forget steps with a key below `below` and/or at or above `from`. */
    trim: (below, from) => queued(async () => { try { await B.histTrim(below, from); return true; } catch (e) { histFail(e); return false; } }),
    hi: hiQ => queued(async () => { try { await B.histHi(hiQ); return true; } catch (e) { histFail(e); return false; } }),
    MAX: HIST_MAX, THUMBS: THUMBS_KEPT,
  };

  /* ================= public: small settings in localStorage ================= */
  /** Drop-in for localStorage.setItem that never throws, verifies the write and reports failure. */
  const lsSet = (k, v) => { const ok = LS.set(k, String(v)); if (!ok) problem('settings', codeOf(LS.lastError), k); else if (!health.settings && k === 'glyphloom') { health.settings = true; emit('recovered', { kind: 'settings' }); } return ok; };

  /* ================= public: backup, restore, recovery ================= */
  const BACKUP_FORMAT = 'un3-backup';
  /* Preferences the person chose. Restore applies them only when asked (applyPrefs). Open panels, tabs, hints and the splash are session state and stay out. */
  const PREFS = ['uwAppear', 'uwHand', 'uwLayout', 'uwComfort', 'glyphloom-fresh', 'uwMvQ', 'uwMvSpeed'];
  const PREF_KEYS = ['glyphloom', 'glyphloom-typemem', 'uwStudioKit', 'glyphloom-dex', ...PREFS];
  /* Work kept outside this database (Studio has its own) joins backups by registering here:
     all() every record, valid(r), same(a, b) for the same work, put(r) which throws when it was not saved, done() after a restore. */
  const SOURCES = {};
  const source = (name, src) => { SOURCES[name] = src; };
  /* Pieces that are not in the Collection but would be missed: starred steps and what is on the canvas (piece/keep.js). They travel as pieces, so every version can restore them.
     all() them as pieces, has(r) true when this device still has that one. */
  let LOOSE = { all: () => [], has: () => false };
  const loose = o => { LOOSE = o; };
  async function exportData(opts) {
    await ready; await chain;
    const data = { pieces: clone(S.pieces), palettes: clone(S.palettes), colourways: clone(S.colourways) };
    if (opts && opts.history) data.history = clone(S.history);
    const extra = clone(LOOSE.all()).filter(r => VALID.pieces(r) && !data.pieces.some(p => p.id === r.id)); data.pieces.push(...extra);
    const counts = { pieces: data.pieces.length - extra.length, palettes: data.palettes.length, colourways: data.colourways.length }, missing = [];
    for (const name in SOURCES) { try { data[name] = clone(await SOURCES[name].all()); counts[name] = data[name].length; } catch (e) { missing.push(name); console.warn('UWStore backup', name, e); } }
    const local = {}; for (const k of PREF_KEYS) { const v = LS.get(k); if (v != null) local[k] = v; }
    const body = { format: BACKUP_FORMAT, schema: SCHEMA, app: (window.UW_BUILD || ''), exportedAt: new Date().toISOString(), counts, data, local };
    if (missing.length) body.missing = missing; /* could not be read just now: the person is told */
    if (extra.length) body.loose = extra.length;
    const bad = await damaged(), n = bad.quarantine.length + Object.keys(bad.legacy).length; if (n) body.unreadable = { n, quarantine: bad.quarantine, legacy: bad.legacy }; /* kept as found, never lost silently */
    body.sum = fnv(stable(body.data)); body.localSum = fnv(stable(local));
    return body;
  }
  /** The text of a backup, read back and compared before it is handed over. */
  async function backupText(body) {
    const text = JSON.stringify(body), b = JSON.parse(text);
    if (b.sum !== fnv(stable(b.data)) || COLL.some(n => b.data[n].some(r => !VALID[n](r)))) throw new StoreError('failed', 'The backup did not match your work when it was checked, so no file was saved. Try again.');
    return text;
  }
  const copyId = r => r.id + '-r' + sumOf(r); /* the same difference always gets the same id, so restoring again, or after an interruption, never adds it twice */
  /** Check a backup without changing anything. Returns what importing it would do. */
  async function inspectBackup(text) {
    await ready;
    let b; try { b = typeof text === 'string' ? JSON.parse(text) : text; } catch (e) { throw new StoreError('failed', 'This file is not a Un3 backup (it could not be read).'); }
    if (!isObj(b) || b.format !== BACKUP_FORMAT || !isObj(b.data)) throw new StoreError('failed', 'This file is not a Un3 backup.');
    if (typeof b.schema !== 'number' || b.schema > SCHEMA) throw new StoreError('newer', 'This backup was made by a newer version of Un3. Update the app, then restore it.');
    const damaged = b.sum && b.sum !== fnv(stable(b.data));
    const plan = { damaged: !!damaged, exportedAt: b.exportedAt || '', stores: {}, total: 0, fresh: 0, same: 0, conflict: 0, invalid: 0, blocked: 0, unreadable: isObj(b.unreadable) ? +b.unreadable.n || 0 : 0, prefs: b.localSum && b.localSum !== fnv(stable(b.local)) ? {} : prefsOf(b.local) };
    for (const name of [...COLL, ...Object.keys(SOURCES)]) {
      const src = SOURCES[name], here = src ? await src.all().catch(() => null) : S[name], valid = src ? src.valid : VALID[name], alike = src ? src.same : (h, r) => sumOf(h) === sumOf(r);
      const rows = Array.isArray(b.data[name]) ? b.data[name] : [], have = new Map((here || []).map(r => [r.id, r]));
      const p = { fresh: [], same: 0, conflict: [], invalid: 0 };
      if (!here) { plan.stores[name] = p; plan.total += rows.length; plan.blocked += rows.length; continue; } /* what is here can't be read: adding could replace it */
      for (const r of rows) { if (!valid(r)) { p.invalid++; continue; } const h = have.get(r.id); if (!h) { if (name === 'pieces' && LOOSE.has(r)) p.same++; else p.fresh.push(r); } else if (alike(h, r) || have.has(copyId(r)) || (src && here.some(x => alike(x, r)))) p.same++; else p.conflict.push(r); have.set(r.id, h || r); }
      plan.stores[name] = p; plan.total += rows.length; plan.fresh += p.fresh.length; plan.same += p.same; plan.conflict += p.conflict.length; plan.invalid += p.invalid;
    }
    return plan;
  }
  /** What the backup's preferences would change here: {key: value}. Remembered settings only fill in mediums this device has none for. */
  function prefsOf(local) {
    const o = {}; if (!isObj(local)) return o;
    for (const k of PREFS) if (typeof local[k] === 'string' && local[k].length < 2000 && local[k] !== LS.get(k)) o[k] = local[k];
    try { const here = JSON.parse(LS.get('glyphloom-typemem') || '{}') || {}, there = JSON.parse(local['glyphloom-typemem'] || '{}'); if (isObj(there)) { const add = Object.keys(there).filter(k => isObj(there[k]) && !here[k]); if (add.length) o['glyphloom-typemem'] = JSON.stringify({ ...here, ...Object.fromEntries(add.map(k => [k, there[k]])) }); } } catch (_) {}
    return o;
  }
  const applyPrefs = o => Object.keys(o).every(k => (PREFS.includes(k) || k === 'glyphloom-typemem') && lsSet(k, o[k]));
  /** Merge a backup in. Adds what is missing; a piece that exists here with different content is added as a copy. Never deletes or overwrites. */
  async function importData(text) {
    const plan = await inspectBackup(text);
    const res = { added: 0, copied: 0, same: plan.same, invalid: plan.invalid + plan.blocked, failed: 0, errors: [], names: [], left: 0 }; let full = false;
    const lost = (r, e) => { const c = wrap(e).code; res.failed++; res.errors.push(c); if (res.names.length < 3) res.names.push(String(r.name || r.t || 'untitled').slice(0, 40)); return c === 'quota'; };
    for (const name in plan.stores) {
      if (full) break;
      const p = plan.stores[name], src = SOURCES[name], add = r => src ? src.put(r) : put(name, r);
      for (const r of p.fresh) { try { await add(r); res.added++; } catch (e) { if (lost(r, e)) { full = true; break; } } }
      if (!full) for (const r of p.conflict) { const c = clone(r); c.id = copyId(r); if (name === 'pieces') c.name = String(c.name || 'Piece').slice(0, 31) + ' (restored)'; if (name === 'palettes' || name === 'colourways') c.name = String(c.name || 'Colours').slice(0, 19) + ' (restored)'; try { await add(c); res.copied++; } catch (e) { if (lost(c, e)) { full = true; break; } } }
    }
    res.left = plan.fresh + plan.conflict - res.added - res.copied;
    for (const name in SOURCES) { try { await SOURCES[name].done(); } catch (e) { console.warn('UWStore restore', name, e); } }
    await metaSetSafe('lastRestore', { at: Date.now(), ...res, errors: undefined });
    return res;
  }
  const metaSetSafe = async (k, v) => { if (B === IDB) { try { await metaSet(k, v); } catch (_) {} } else LS.set('un3-meta-' + k, JSON.stringify(v)); };
  const metaGetSafe = async k => { if (B === IDB) { try { return await metaGet(k); } catch (_) { return undefined; } } try { return JSON.parse(LS.get('un3-meta-' + k) || 'null') || undefined; } catch (_) { return undefined; } };
  /** Ask the browser not to clear this site's data on its own. Safe to call often; browsers decide. */
  async function persist() { try { if (navigator.storage && navigator.storage.persist) { health.persisted = await navigator.storage.persist(); return health.persisted; } } catch (_) {} return null; }
  async function estimate() { const o = { mode: S.mode, persisted: health.persisted, local: LS.size() }; try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); o.usage = e.usage; o.quota = e.quota; } } catch (_) {} return o; }
  /** Everything that was set aside as unreadable, for the person to export. */
  async function damaged() { await ready; const q = B === IDB ? await IDB.quarantine().catch(() => []) : []; const legacy = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf('un3-broken-') === 0) legacy[k.slice(11)] = localStorage.getItem(k); } } catch (_) {} return { quarantine: q, legacy, issues: health.issues.slice() }; }
  /** The frozen pre-schema copy still in localStorage, as a backup-shaped object. A second way out if the durable store is lost. */
  function legacyCopy() { const data = {}; let n = 0; for (const name of COLL) { const { val } = legacyParse(LEG[name]); data[name] = Array.isArray(val) ? val.filter(VALID[name]) : []; n += data[name].length; } return n ? { format: BACKUP_FORMAT, schema: SCHEMA, exportedAt: '', data } : null; }

  /** Drop-in for localStorage.getItem that never throws. */
  const lsGet = k => LS.get(k);

  window.UWStore = { schema: SCHEMA, ready, lsGet, state: S, health, on, put, del, hist, lsSet, source, loose, exportData, backupText, inspectBackup, applyPrefs, importData, persist, estimate, damaged, legacyCopy, StoreError, flush: () => chain, metaGet: metaGetSafe, metaSet: metaSetSafe, _sumOf: sumOf };
})();
