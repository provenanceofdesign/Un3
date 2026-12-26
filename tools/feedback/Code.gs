/**
 * Un³ feedback: receives a tester's note and adds it as one row in one private Google Sheet.
 *
 * The sheet is fixed by the owner: its ID is kept in Script properties (SPREADSHEET_ID) and is never taken from a request.
 * Run setUp once from the editor. It stores the ID of the sheet this script belongs to and adds what is missing. It never clears anything.
 *
 * Permission: opening a sheet by its ID needs "See, edit, create, and delete all your Google Sheets spreadsheets".
 * This script only ever opens the one in SPREADSHEET_ID, but the permission itself covers every sheet of the account that deploys it.
 */
var TAB = 'Feedback';
var HEAD = ['When', 'Kind', 'Note', 'From', 'Version', 'Picture', 'Details', 'Id'];
var STATUS = 'Status', STATUSES = ['New', 'Reviewing', 'Resolved'];
var KINDS = { broke: 'Something broke', confused: 'Something was confusing', idea: 'I wish I could…', love: 'I loved this', other: 'Something else' };
var MAX = { text: 4000, name: 60, version: 12, facts: 4000, picture: 1500000, request: 1600000 };
var PER_HOUR = 120; // everyone together, best effort: the cache may forget early
var NO_PICTURE = 'The picture could not be added';

function setUp() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('SPREADSHEET_ID'), book;
  if (id) book = SpreadsheetApp.openById(id);
  else {
    book = SpreadsheetApp.getActiveSpreadsheet();
    if (!book) throw new Error('Add a script property called SPREADSHEET_ID with the ID of your feedback sheet, then run setUp again.');
    props.setProperty('SPREADSHEET_ID', book.getId());
    book = SpreadsheetApp.openById(book.getId());
  }
  var s = book.getSheetByName(TAB);
  if (!s) s = book.insertSheet(TAB, 0);
  if (s.getLastRow() === 0) {
    s.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight('bold');
    s.setFrozenRows(1);
    [130, 150, 420, 120, 70, 180, 240, 150].forEach(function (w, i) { s.setColumnWidth(i + 1, w); });
  }
  var at = columns_(s); // stops here, changing nothing, when the first row is not the one this script knows
  /* A Status column you already made yourself stays yours: only one added here is filled in for new notes. */
  if (!at[STATUS]) {
    var c = s.getLastColumn() + 1;
    if (c > s.getMaxColumns()) s.insertColumnAfter(s.getMaxColumns());
    s.getRange(1, c).setValue(STATUS).setFontWeight('bold');
    props.setProperty('FILL_STATUS', 'yes');
  }
}

/** Where each column is, by its name in the first row, so columns can be added or moved by hand. */
function columns_(s) {
  var n = s.getLastColumn(), row = n ? s.getRange(1, 1, 1, n).getValues()[0] : [], at = {};
  row.forEach(function (h, i) { h = String(h).trim(); if (h && !at[h]) at[h] = i + 1; });
  HEAD.forEach(function (h) { if (!at[h]) throw new Error('The first row of "' + TAB + '" has no "' + h + '" column.'); });
  return at;
}

/** The one sheet notes go to. Throws when the setting, the access or the tab is missing. */
function inbox_() {
  var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('SPREADSHEET_ID is not set. Run setUp.');
  var s = SpreadsheetApp.openById(id).getSheetByName(TAB);
  if (!s) throw new Error('There is no "' + TAB + '" tab. Run setUp.');
  return s;
}

/** Text stays text: a leading apostrophe stops a note from becoming a formula, and an Id from becoming a number. */
function text_(v) { return /^\s*[=+\-@']/.test(v) ? "'" + v : v; }

/** What is wrong with a request, or '' when it is fine. */
function problem_(n) {
  if (!n || typeof n !== 'object' || Array.isArray(n)) return 'request';
  if (typeof n.id !== 'string' || !/^[a-z0-9]{8,24}$/.test(n.id)) return 'id';
  var keys = ['text', 'name', 'version', 'facts', 'picture', 'kind'];
  for (var i = 0; i < keys.length; i++) {
    var v = n[keys[i]];
    if (v == null) continue;
    if (typeof v !== 'string' || (MAX[keys[i]] && v.length > MAX[keys[i]])) return keys[i];
  }
  if (!n.text || !n.text.trim()) return 'text';
  if (n.kind && !Object.prototype.hasOwnProperty.call(KINDS, n.kind)) return 'kind';
  if (n.picture && !/^data:image\/jpeg;base64,[A-Za-z0-9+\/]+=*$/.test(n.picture)) return 'picture';
  return '';
}

function answer_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/**
 * Answers: {ok:true, id, picture:'none'|'saved'|'failed'}   the note is in the sheet
 *          {ok:false, why:'invalid', field}                 not saved, the request is wrong
 *          {ok:false, why:'busy'}                           not saved, try again later
 *          {ok:false, why:'setup'}                          not saved, the owner has to fix the setting or the access
 *          {ok:false, why:'failed'}                         writing went wrong
 */
function doPost(e) {
  var raw = e && e.postData && e.postData.contents || '', n = null;
  if (!raw || raw.length > MAX.request) return answer_({ ok: false, why: 'invalid', field: 'request' });
  try { n = JSON.parse(raw); } catch (err) { return answer_({ ok: false, why: 'invalid', field: 'request' }); }
  var bad = problem_(n);
  if (bad) return answer_({ ok: false, why: 'invalid', field: bad });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return answer_({ ok: false, why: 'busy' });
  try {
    var s, at;
    try { s = inbox_(); at = columns_(s); } catch (err) {
      console.error('Un³ feedback is not set up: ' + err.message);
      return answer_({ ok: false, why: 'setup' });
    }
    var last = s.getLastRow(), ids = last > 1 ? s.getRange(2, at.Id, last - 1, 1).getValues() : [], next = 2;
    for (var i = 0; i < ids.length; i++) {
      var have = String(ids[i][0]);
      if (have) next = i + 3;
      /* the same note again, because the first answer got lost on the way: say how it went then */
      if (have === n.id) return answer_({ ok: true, id: n.id, picture: !n.picture ? 'none' : s.getRange(i + 2, at.Picture).getValue() === NO_PICTURE ? 'failed' : 'saved' });
    }
    /* rows typed in by hand without an Id are not written over */
    for (; next <= last; next++) if (s.getRange(next, at.When).getValue() === '' && s.getRange(next, at.Note).getValue() === '') break;

    var cache = CacheService.getScriptCache(), hour = 'n' + Math.floor(Date.now() / 3600000), count = Number(cache.get(hour) || 0);
    if (count >= PER_HOUR) return answer_({ ok: false, why: 'busy' });
    cache.put(hour, String(count + 1), 3700);

    if (next > s.getMaxRows()) s.insertRowAfter(s.getMaxRows());
    var row = [new Date(), KINDS[n.kind] || '', text_(n.text), text_(n.name || ''), text_(n.version || ''), n.picture ? NO_PICTURE : '', text_(n.facts || ''), n.id];
    s.getRange(next, at.Id).setNumberFormat('@'); // an Id is text, also when it looks like a number
    try {
      /* one write for the whole note when the columns still stand side by side; otherwise cell by cell, the Id last */
      if (HEAD.every(function (h, j) { return at[h] === at.When + j; })) s.getRange(next, at.When, 1, HEAD.length).setValues([row]).setVerticalAlignment('top').setWrap(true);
      else HEAD.forEach(function (h, j) { s.getRange(next, at[h]).setValue(row[j]).setVerticalAlignment('top').setWrap(true); });
      SpreadsheetApp.flush();
    } catch (err) {
      /* no half notes: the tester is told it failed and sends it again */
      try { HEAD.forEach(function (h) { s.getRange(next, at[h]).clearContent(); }); SpreadsheetApp.flush(); } catch (e2) {}
      throw err;
    }
    /* the note is safe from here on, whatever happens next */
    try {
      if (at[STATUS] && PropertiesService.getScriptProperties().getProperty('FILL_STATUS') === 'yes') {
        var c = s.getRange(next, at[STATUS]);
        if (c.getValue() === '') c.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(true).build()).setValue(STATUSES[0]);
      }
    } catch (err) { console.error('Un³ feedback: the status could not be filled in'); }

    var picture = 'none';
    if (n.picture) {
      picture = 'failed';
      try {
        var im = s.insertImage(Utilities.newBlob(Utilities.base64Decode(n.picture.split(',')[1]), 'image/jpeg', n.id + '.jpg'), at.Picture, next), k = Math.min(170 / im.getWidth(), 170 / im.getHeight());
        im.setWidth(Math.round(im.getWidth() * k)).setHeight(Math.round(im.getHeight() * k));
        s.setRowHeight(next, 180);
        s.getRange(next, at.Picture).setValue('');
        SpreadsheetApp.flush();
        picture = 'saved';
      } catch (err) { console.error('Un³ feedback: a picture could not be added'); }
    }
    return answer_({ ok: true, id: n.id, picture: picture });
  } catch (err) {
    console.error('Un³ feedback: a note could not be written');
    return answer_({ ok: false, why: 'failed' });
  } finally { lock.releaseLock(); }
}

/** Opening the address in a browser shows only this. It says nothing about whether notes can be saved. */
function doGet() { return ContentService.createTextOutput('Un³'); }
