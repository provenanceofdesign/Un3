/**
 * Receives feedback from Un³ and adds each note as a row in this sheet.
 * @OnlyCurrentDoc   (this script can touch this one sheet and nothing else in the Google account)
 */
var HEAD = ['When', 'Kind', 'Note', 'From', 'Version', 'Picture', 'Details', 'Id'];
var KINDS = { broke: 'Something broke', confused: 'Got confused', idea: 'Idea', love: 'Loves it' };
var PER_HOUR = 120; // more than this in an hour is not testers

function sheet_() {
  var book = SpreadsheetApp.getActiveSpreadsheet(), s = book.getSheetByName('Feedback');
  if (s) return s;
  s = book.insertSheet('Feedback', 0);
  s.appendRow(HEAD);
  s.getRange(1, 1, 1, HEAD.length).setFontWeight('bold');
  s.setFrozenRows(1);
  [130, 120, 420, 120, 70, 180, 320, 90].forEach(function (w, i) { s.setColumnWidth(i + 1, w); });
  return s;
}

/** Run this once from the editor: it makes the sheet and asks for permission. */
function setUp() { sheet_(); }

/** Text only: a note that starts like a formula must stay a note. */
function plain_(v, max) { v = String(v == null ? '' : v).slice(0, max); return /^\s*[=+\-@]/.test(v) ? "'" + v : v; }
function answer_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return answer_({ ok: false, why: 'busy' });
  try {
    var raw = e && e.postData && e.postData.contents || '';
    if (!raw || raw.length > 2000000) return answer_({ ok: false, why: 'size' });
    var n = JSON.parse(raw), id = String(n.id || '');
    if (!/^[a-z0-9]{8,24}$/.test(id) || !String(n.text || '').trim()) return answer_({ ok: false, why: 'empty' });
    var s = sheet_(), last = s.getLastRow();
    /* the same note sent again, because the first answer got lost on the way: it is here already */
    if (last > 1 && s.getRange(2, HEAD.length, last - 1, 1).createTextFinder(id).matchEntireCell(true).findNext()) return answer_({ ok: true, id: id });
    var cache = CacheService.getScriptCache(), hour = 'n' + Math.floor(Date.now() / 3600000), count = Number(cache.get(hour) || 0);
    if (count >= PER_HOUR) return answer_({ ok: false, why: 'busy' });
    cache.put(hour, String(count + 1), 3700);
    s.appendRow([new Date(), KINDS[n.kind] || '', plain_(n.text, 4000), plain_(n.name, 60), plain_(n.version, 12), '', plain_(n.facts, 4000), id]);
    var row = s.getLastRow(), pic = /^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/.exec(String(n.picture || ''));
    s.getRange(row, 1, 1, HEAD.length).setVerticalAlignment('top').setWrap(true);
    if (pic) {
      try {
        var im = s.insertImage(Utilities.newBlob(Utilities.base64Decode(pic[1]), 'image/jpeg', id + '.jpg'), 6, row), k = Math.min(170 / im.getWidth(), 170 / im.getHeight());
        im.setWidth(Math.round(im.getWidth() * k)).setHeight(Math.round(im.getHeight() * k));
        s.setRowHeight(row, 180);
      } catch (err) { s.getRange(row, 6).setValue('The picture could not be added'); }
    }
    SpreadsheetApp.flush();
    return answer_({ ok: true, id: id });
  } catch (err) {
    return answer_({ ok: false, why: 'failed' });
  } finally { lock.releaseLock(); }
}

/** Opening the address in a browser shows only this. Notes can't be read from outside. */
function doGet() { return ContentService.createTextOutput('Un³ feedback is ready.'); }
