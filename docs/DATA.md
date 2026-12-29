# Where Un³ keeps a person's work

Schema 1, introduced in v118 (16 Dec 2026). The code is `tools/src/store.js` (the store), `tools/src/store_rp.py` (how the app uses it) and `tools/src/store_ui.js` (what the person sees).

## What is stored where

| Data | Home | Key or record | Notes |
| --- | --- | --- | --- |
| Collection pieces | IndexedDB `un3`, store `pieces` | one record per piece, key `id` | `id, name, created, thumb, settings, palData?` plus `_v, _sum, _t` |
| Custom palettes | IndexedDB `un3`, store `palettes` | one record per palette, key `id` | A small copy also stays in localStorage `glyphloom-pals`, because the first render needs palettes before IndexedDB can answer. |
| Colourways | IndexedDB `un3`, store `colourways` | one record, key `id` | |
| Undo history | IndexedDB `un3`, store `history` | one record per step, key `q` (a number that only grows) | `q, s (settings), t, pq (parent step), pr?, sur?, star?, th?` Capped at 300 steps. |
| Store facts | IndexedDB `un3`, store `meta` | `migration`, `tombstones`, `histHi`, `lastBackup`, `lastRestore` | |
| Unreadable records | IndexedDB `un3`, store `quarantine` | auto key | Kept exactly as found. Never shown as art, never deleted by the app. |
| Current settings | localStorage `glyphloom` | JSON object | Read at startup. Includes `rver`, the renderer version the piece was made with. |
| Per-medium working state | localStorage `glyphloom-typemem` | JSON object | |
| Open rows, tab, mode, preferences | localStorage `glyphloom-*`, `uwAppear`, `uwHand`, `uwMv*` | small strings | |
| Studio items | IndexedDB `uwStudio`, store `items` | unchanged by this work | Never deleted. In backups since v130. Nothing new is written here since v168, except by a restore. |
| Opening | localStorage `un3-opening` (through UWStore), sessionStorage `uw-opening`, `un3-opening-seeds` | `{n, t}` launch count and last time | First launch plays the full sequence, later launches the short one. Session keys stop it repeating on reload. Nothing about artwork is stored here. |
| Damaged small settings | localStorage `un3-broken-<key>` | the raw value | Moved aside at startup so one bad value cannot stop the app. |

Record fields that start with `_` belong to the store: `_v` is the schema the record was written with, `_sum` is a checksum of the content, `_t` is when it was written.

## Rules the store keeps

1. A save is reported as successful only after its transaction completed and the record was read back equal. Otherwise the caller gets an error with a code: `quota`, `newer`, `blocked`, `unavailable` or `failed`.
2. Nothing is deleted to make room except undo history, oldest steps first, and the person is told.
3. If IndexedDB cannot be used, the same code runs on the pre-schema localStorage keys (mode `ls`). If nothing can be stored, mode is `none`. Opening gets 20 seconds; after 4 the person is told the Collection is still opening, and pieces collected meanwhile wait in the queue. If it still does not open on a device that has work in IndexedDB (localStorage `un3-durable`), the person is told that too, because only the old frozen copy can be shown. Pieces and undo steps made in that session join IndexedDB at the next start (localStorage `un3-meanwhile` marks the steps). A rename or removal of an older piece made in that session does not carry over: the stored piece comes back as it was.
4. A database written by a newer schema is opened by nobody: mode is `newer`, nothing is written, and the person is told to update.
5. A record with the wrong shape goes to `quarantine`. A record whose checksum does not match is still shown and is listed in `UWStore.health.issues`.

## Schema versions

| Schema | App | Change |
| --- | --- | --- |
| 0 | up to v117 | Everything in localStorage: `glyphloom-favs`, `glyphloom-pals`, `uwColourways`, `glyphloom-hist`, `glyphloom-histmeta`, each one JSON array or object. |
| 1 | v118 | IndexedDB `un3` version 1 with the stores above. |

To change the schema: raise `SCHEMA` in `store.js`, add an `if (from < N)` step in `onupgradeneeded` that only adds, and write the data step next to `migrate()`. Never drop or rewrite a store in place. Add a test in `tests/storage.test.mjs` that starts from the previous schema.

## Migration from schema 0

Runs at startup whenever a legacy copy exists, as a union by `id`:

1. Parse each legacy key. A value that cannot be parsed is copied to `quarantine` as found, and its key is left in place.
2. Write every piece, palette and Colourway that the database does not have and that the person has not deleted since (`tombstones`).
3. Read each one back and compare content. Any mismatch stops the migration; the app then runs on the legacy keys for this session and tries again next time.
4. Copy undo history once, check the count, then remove `glyphloom-hist` and `glyphloom-histmeta`. These two are the bulk of localStorage use.
5. Leave `glyphloom-favs`, `glyphloom-pals` and `uwColourways` untouched. They are retired only when `RETIRE_LEGACY_COLLECTION` in `store.js` is switched on, which should wait until migration has been checked on real devices.

Because step 5 keeps the old keys, pieces saved by an older build after a rollback are picked up by the union the next time a schema 1 build runs.

## Backup file

`un3-backup-YYYY-MM-DD.json`:

```
{ "format": "un3-backup", "schema": 1, "app": "v118", "exportedAt": "...",
  "counts": { "pieces": 0, "palettes": 0, "colourways": 0, "studio": 0 },
  "data": { "pieces": [...], "palettes": [...], "colourways": [...], "studio": [...] },
  "local": { "glyphloom": "...", "glyphloom-typemem": "..." },
  "sum": "checksum of data" }
```

What a backup holds (v134), and what it leaves out:

| Kept in | What | In the backup | On Restore |
| --- | --- | --- | --- |
| `un3` database | Collection, palettes, Colourways | yes | added |
| `uwStudio` database, `uwStudioKit` | Studio pieces and the words for their posts | yes | added |
| `un3` history | Steps starred in History, and the piece on the canvas | yes, as pieces named "Starred step" and "From the canvas" (`piece/keep.js`) | added to the Collection |
| `un3` history | All other undo steps | no: session state | |
| `quarantine`, `un3-broken-*` | Records that could not be read | yes, as found, under `unreadable` | reported, not applied |
| localStorage | Light or dark, hand, Hybrid or Compose, accessibility, how Un³ opens, motion quality and speed | yes, under `local` | only when the person presses "Use its preferences too" |
| `glyphloom-typemem` | Last settings per medium | yes | with the preferences, and only for mediums without any here |
| localStorage | Open panels and tabs, hints already shown, the opening | no: session state | |
| Cache | The app itself (`sw.js`) | no: comes back by itself | |

The file is read back and compared before it is saved (`backupText`). A record that differs gets an id made from its content, so restoring twice, or again after an interruption, adds it once. `localSum` guards the preferences; if it doesn't match, they are not offered.

Restore is a merge. It adds what is missing. A record that exists here with different content is added as a copy with a new id and "(restored)" on its name. It never deletes or replaces, and it does not change the artwork on screen. `local` is applied only as described above. A backup from a newer schema is refused.

Studio (v130, removed from the app in v168): Studio kept its own database and joins backups through `UWStore.source()`. A Studio piece carries its post title, caption and tags as `_kit`. Two copies count as the same work when their settings, palette, size and label match, whether or not they were looked at. The schema number stays 1: versions up to v129 read these files and ignore the Studio part. If Studio cannot be read while a backup is made, the file has `missing: ["studio"]` and the person is told.

Pieces kept in Studio before v168 stay in `uwStudio`. Settings > Your work says how many there are and offers Add to Collection (`UWST.adopt()`). That writes a copy as `st-<id>`, so doing it twice adds nothing, and leaves the Studio record as it was.

## Recovery

| Situation | What to do |
| --- | --- |
| A save failed | The banner says why. The artwork is still on screen. Free space, then collect again, or export the image. |
| Collection looks empty after an update | Settings, Your work shows the storage in use. The pre-schema copy is still in localStorage; reopening the app runs the union again. `UWStore.legacyCopy()` in the console returns it in backup form. |
| "Your Collection could not be opened" | Close and reopen the app. The pieces are still in IndexedDB; Settings, Copy a report says why it did not open. |
| "items could not be read" | Settings, Your work, Export unreadable items. The file holds them exactly as found. |
| The web address changed | Work stays with the old address. Back up there before the change, Restore at the new one. On 24 Dec 2026 the address became https://un3.provenanceof.design/; work saved only in a browser at the earlier GitHub address can't be reached from the new one. |
| Moving to another device or browser | Back up on the old one, Restore on the new one. |
| The browser cleared the site's data | Only a backup file brings it back. Web storage can be cleared by the browser; a Home Screen web app and the native app are treated better, but a backup is the safe copy. |

## Feedback from testers

Menu, Send feedback (`tools/src/feedback.js`). Nothing leaves before Send. A note on its own carries the text, the category and name if given, and a random id. Two choices, both off until ticked, add their own fields and remove them again when unticked:

- App details: version, medium, starting point, section, window size, browser family, system family. Read when the Menu opens. No user agent string, seed, message, titles or addresses.
- A picture: the drawing canvas alone, copied to a JPEG of at most 1000 pixels a side.

An unsent note stays in memory only. The same note is sent again under the same id, byte for byte; a changed one gets a new id. The app says sent only after it could read an answer with the note's own id.

The receiver is `tools/feedback/Code.gs`, a Google Apps Script web app. It writes to the one sheet in its script property `SPREADSHEET_ID` and answers `{ok, id, picture}` or `{ok:false, why}` with `invalid`, `busy`, `setup` or `failed`. Opening a sheet by ID needs the full Sheets permission for the account that deploys it, so a separate account is the tighter choice. The sheet's ID is never in this repository. `tools/src/feedback.url` holds the web app's address; while it is empty the note can only be copied.

`tests/feedback.test.mjs` runs the real script against a stand-in for Google. A real submission has to be checked by hand after each deployment.

## Rolling back to v117

1. Before rolling back, make a backup (Settings, Your work, Back up).
2. Deploy the v117 `index.html` (commit `e198b47`).
3. v117 reads only localStorage. It shows the Collection as it was at the moment of migration, with custom palettes and Colourways. Pieces collected in v118 are not visible in v117 but remain in IndexedDB, untouched. Undo history starts empty.
4. Rolling forward again brings everything back and also picks up anything collected while on v117.
