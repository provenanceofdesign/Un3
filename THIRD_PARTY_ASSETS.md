# Third-party asset registry: Unwritten.

Rin's rule (2026-12-12): every font, glyph library, icon library and other third-party creative asset must allow commercial use of the app and of the artwork it makes, with no recurring fees or royalties. Official, unmodified files are bundled wherever possible, original notices are kept, and nothing is personal-use-only or noncommercial.

**Status: all bundled assets comply.** Last audit 2026-12-12.

## Why these licences are safe for a commercial app and commercial artwork
- **SIL Open Font License 1.1 (all fonts).** You may use, bundle, embed and redistribute the fonts in a commercial app, for free and forever (OFL clause 1–2). The fonts may not be sold on their own. Clause 5 says the licence does not apply to "any document created using the Font Software", so artwork made with these fonts carries no licence obligation. The app's own code is not affected either (the OFL is not copyleft for software).
- **Reserved Font Names (RFN).** A modified font (a subset counts) may not use a reserved name. So fonts with an RFN are bundled as the official, unmodified file. Subsets are used only for fonts with no RFN, or where the RFN is a different name from the one we use (Noto Sans JP/KR reserve "Source", not "Noto").
- **ISC License (Lucide icons).** Free for commercial use. The copyright and permission notice must travel with copies, so the notice is kept in licenses/lucide-LICENSE.txt.

## Mathematics (Formula equation editor)
| Asset | Used for | Source | Version | Licence | RFN | Form bundled | Licence file |
|---|---|---|---|---|---|---|---|
| STIX Two Text | Typeset equations in the Formula, Mathematical palette and By function editors (interface text, not artwork) | https://fonts.google.com/specimen/STIX+Two+Text (upstream https://github.com/stipub/stixfonts) | Google Fonts v18, 2026-12-12 | SIL OFL 1.1, (c) The STIX Fonts Project Authors | "TM Math" only (STIX Two Text is not reserved) | woff2 subset of the characters the editor uses (regular, italic), base64 in index.html. Subsetting is allowed because the reserved name is not used | licenses/stixtwo-OFL.txt |
| Noto Serif TC (subset "UW Jeong") | Jeongganbo pitch names (the twelve yul, higher-octave forms, △) in Score | https://github.com/notofonts/noto-cjk (Serif/SubsetOTF/TC/NotoSerifTC-Regular.otf) | Version 2.003, downloaded 2026-12-12 | SIL OFL 1.1, © 2017-2024 Adobe | None | woff2 subset of 21 characters, base64 in index.html. Subsetting allowed (no reserved name) | licenses/noto-serif-tc-OFL.txt |

## Opening (Un³ = ▏, added v120)
| Asset | Used for | Source | Version | Licence | RFN | Form bundled | Licence file |
|---|---|---|---|---|---|---|---|
| flubber | Morphing the typed Un³ into Rin's logo in the opening animation (interface code, never in artwork) | https://github.com/veltman/flubber | 0.4.2, unmodified flubber.min.js | MIT, (c) 2017 Noah Veltman | n/a | Minified script inlined in index.html (tools/src/opening/flubber.min.js) | licenses/flubber-MIT.txt |
| DM Sans letter outlines | The words Unwritten, Undefined, Unfinished, ×, ³, = drawn as SVG paths in the opening (interface, not artwork) | DM Sans, already registered below | as bundled | SIL OFL 1.1 | No | Path data for the letters the opening uses (tools/src/opening/glyphs.json) | licenses/dmsans-ofl.txt |

Rin's Un³ logo paths (tools/src/opening/logo.json) are Rin's own artwork, not third-party.

## Music notation
| Asset | Used for | Source | Version | Licence | RFN | Form bundled | Licence file |
|---|---|---|---|---|---|---|---|
| Bravura | Score notes, rests, clefs, dynamics, accidentals, barlines | https://github.com/steinbergmedia/bravura (redist/woff/Bravura.woff2) | 1.482 (SHA-256 e68df664…f55d4, identical to the official file) | SIL OFL 1.1, (c) Steinberg Media Technologies GmbH | Yes, "Bravura" | **Official unmodified woff2** | licenses/bravura-OFL.txt |
| SMuFL glyphnames.json | Name → codepoint table, shared by the artwork and previews | https://github.com/w3c/smufl (metadata/glyphnames.json) | master, 2026-12-12 (identical to the official file) | W3C Community Group spec (SMuFL). Only glyph names and codepoints are used, as a lookup table. No creative content. | n/a | Table of names and codepoints, embedded | see note below |

Note: the SMuFL repository has no separate licence file. SMuFL is published by a W3C Community Group under the W3C Community Final Specification Agreement, which grants royalty-free rights to implement the specification. A name-to-codepoint table is factual data. Low risk, but flagged for transparency.

## Artwork fonts (Glyphs and labels)
| Font | Used for | Source | Version | Licence | RFN | Form bundled | Licence file |
|---|---|---|---|---|---|---|---|
| Noto Sans Mono | Glyphs (Clean) | https://github.com/google/fonts/tree/main/ofl/notosansmono | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosansmono-ofl.txt |
| Noto Sans | Glyphs (Clean) | https://github.com/google/fonts/tree/main/ofl/notosans | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosans-ofl.txt |
| Noto Sans JP | Glyphs Kanji/Kana (Clean) | https://github.com/google/fonts/tree/main/ofl/notosansjp | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | Yes | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosansjp-ofl.txt |
| Noto Sans KR | Glyphs Hangul (Clean) | https://github.com/google/fonts/tree/main/ofl/notosanskr | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | Yes | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosanskr-ofl.txt |
| Noto Sans Arabic | Glyphs Arabic (Clean) | https://github.com/google/fonts/tree/main/ofl/notosansarabic | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosansarabic-ofl.txt |
| Noto Sans Hebrew | Glyphs Hebrew (Clean) | https://github.com/google/fonts/tree/main/ofl/notosanshebrew | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosanshebrew-ofl.txt |
| Noto Sans Devanagari | Glyphs Devanagari (Clean) | https://github.com/google/fonts/tree/main/ofl/notosansdevanagari | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosansdevanagari-ofl.txt |
| Noto Sans Thai | Glyphs Thai (Clean) | https://github.com/google/fonts/tree/main/ofl/notosansthai | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosansthai-ofl.txt |
| Noto Sans Georgian | Glyphs Georgian (Clean) | https://github.com/google/fonts/tree/main/ofl/notosansgeorgian | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosansgeorgian-ofl.txt |
| Noto Sans Runic | Glyphs Runes | https://github.com/google/fonts/tree/main/ofl/notosansrunic | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosansrunic-ofl.txt |
| Noto Sans Math | Glyphs Math symbols | https://github.com/google/fonts/tree/main/ofl/notosansmath | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosansmath-ofl.txt |
| Noto Sans Symbols 2 | Glyphs Braille/Geometric | https://github.com/google/fonts/tree/main/ofl/notosanssymbols2 | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosanssymbols2-ofl.txt |
| Noto Sans Symbols | Glyphs symbols | https://github.com/google/fonts/tree/main/ofl/notosanssymbols | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notosanssymbols-ofl.txt |
| Noto Serif | Glyphs (Book) | https://github.com/google/fonts/tree/main/ofl/notoserif | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notoserif-ofl.txt |
| Noto Serif JP | Glyphs (Book) | https://github.com/google/fonts/tree/main/ofl/notoserifjp | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notoserifjp-ofl.txt |
| Noto Serif KR | Glyphs (Book) | https://github.com/google/fonts/tree/main/ofl/notoserifkr | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notoserifkr-ofl.txt |
| Noto Naskh Arabic | Glyphs (Book) | https://github.com/google/fonts/tree/main/ofl/notonaskharabic | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notonaskharabic-ofl.txt |
| Noto Serif Hebrew | Glyphs (Book) | https://github.com/google/fonts/tree/main/ofl/notoserifhebrew | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notoserifhebrew-ofl.txt |
| Noto Serif Devanagari | Glyphs (Book) | https://github.com/google/fonts/tree/main/ofl/notoserifdevanagari | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notoserifdevanagari-ofl.txt |
| Noto Serif Thai | Glyphs (Book) | https://github.com/google/fonts/tree/main/ofl/notoserifthai | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notoserifthai-ofl.txt |
| Noto Serif Georgian | Glyphs (Book) | https://github.com/google/fonts/tree/main/ofl/notoserifgeorgian | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/notoserifgeorgian-ofl.txt |
| Caveat | Glyphs (Brush), chart labels | https://github.com/google/fonts/tree/main/ofl/caveat | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/caveat-ofl.txt |
| Yuji Syuku | Glyphs (Brush) | https://github.com/google/fonts/tree/main/ofl/yujisyuku | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/yujisyuku-ofl.txt |
| Gaegu | Glyphs (Brush, Hangul) | https://github.com/google/fonts/tree/main/ofl/gaegu | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/gaegu-ofl.txt |
| Aref Ruqaa | Glyphs (Brush, Arabic) | https://github.com/google/fonts/tree/main/ofl/arefruqaa | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | Yes | Official unmodified TTF | licenses/arefruqaa-ofl.txt |
| M PLUS Rounded 1c | Glyphs (Rounded) | https://github.com/google/fonts/tree/main/ofl/mplusrounded1c | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/mplusrounded1c-ofl.txt |
| Zen Maru Gothic | Glyphs (Rounded) | https://github.com/google/fonts/tree/main/ofl/zenmarugothic | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/zenmarugothic-ofl.txt |
| Pixelify Sans | Glyphs (Pixel) | https://github.com/google/fonts/tree/main/ofl/pixelifysans | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/pixelifysans-ofl.txt |
| DotGothic16 | Glyphs (Pixel) | https://github.com/google/fonts/tree/main/ofl/dotgothic16 | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/dotgothic16-ofl.txt |
| Courier Prime | Glyphs (Typewriter), chart labels | https://github.com/google/fonts/tree/main/ofl/courierprime | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/courierprime-ofl.txt |
| UnifrakturMaguntia | Glyphs (Blackletter) | https://github.com/google/fonts/tree/main/ofl/unifrakturmaguntia | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | Yes | Official unmodified TTF | licenses/unifrakturmaguntia-ofl.txt |
| JetBrains Mono | Labels: Diagram, Chart, Contours, Flow | https://github.com/google/fonts/tree/main/ofl/jetbrainsmono | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/jetbrainsmono-ofl.txt |
| Inter | Labels: Diagram, Chart, City | https://github.com/google/fonts/tree/main/ofl/inter | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/inter-ofl.txt |
| Newsreader | Labels: Diagram, Chart | https://github.com/google/fonts/tree/main/ofl/newsreader | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/newsreader-ofl.txt |
| Barlow Condensed | Chart labels | https://github.com/google/fonts/tree/main/ofl/barlowcondensed | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/barlowcondensed-ofl.txt |
| Nunito | Chart labels | https://github.com/google/fonts/tree/main/ofl/nunito | Google Fonts, fetched 2026-12-12 | SIL OFL 1.1 | No | Character subset (Google Fonts &text=), woff2: Modified Version under OFL | licenses/nunito-ofl.txt |

## Interface (not artwork)
| Asset | Used for | Source | Licence | Licence file |
|---|---|---|---|---|
| Lucide icons | All UI icons (SVG paths copied inline) | https://lucide.dev, https://github.com/lucide-icons/lucide | ISC (some icons derived from Feather, MIT) | licenses/lucide-LICENSE.txt |
| Barlow Semi Condensed (400, 500, 600, latin) | All interface text since v127, bundled as `Un3 UI` | https://github.com/jpt/barlow, files from @fontsource/barlow-semi-condensed 5.3.1 | SIL OFL 1.1 | licenses/barlowsemicondensed-ofl.txt |
| DM Sans (500, latin) | The word after Un³ = in the opening, bundled since v127 (it used to load from Google Fonts) | https://github.com/google/fonts/tree/main/ofl/dmsans, file from @fontsource/dm-sans 5.3.1 | SIL OFL 1.1 | licenses/dmsans-ofl.txt |
| Barlow (400, 500, 600, latin) | The editor's interface text (never in artwork), since v164 | https://github.com/google/fonts/tree/main/ofl/barlow, files from @fontsource/barlow | SIL OFL 1.1, (c) 2017 The Barlow Project Authors | licenses/barlow-ofl.txt |
| SF (Apple system font) | UI text in the native apps | Built into Apple devices | Apple system font: used only by the OS for interface text, never bundled, never draws artwork | n/a |

## Removed in this audit
- **Nanum Brush Script** (Brush style, Hangul). It reserves the name "Nanum", and the full official file is too large to bundle unmodified (several MB). Replaced with **Gaegu** (OFL, no RFN).
- **Bravura subset.** Replaced with the official unmodified file, because Bravura reserves its name.
- **Aref Ruqaa and UnifrakturMaguntia subsets.** Replaced with the official unmodified files (both reserve their names).
- **Noto Music.** No longer used (replaced by Bravura).
- **Fredoka, Limelight and VT323.** UI web fonts for retired themes. No longer loaded.

## Rules for adding assets
1. Commercial use of the app and of generated artwork must be allowed, with no fees or royalties. OFL, Apache 2.0, MIT, ISC and CC0 are fine. Do not add personal-use, noncommercial (CC BY-NC), "free for personal use" or GPL-for-fonts-without-exception assets.
2. Prefer the official, unmodified file. If you subset, check for a Reserved Font Name first, and never subset a font under its reserved name.
3. Add a row here, and put the licence text in licenses/.
4. Run app/check_fonts.py (build.py runs it automatically). It fails if any character the art can draw is missing from the bundled fonts.

Not bundled yet: the Noto Serif TC Jeongganbo subset (glyph-loom/fonts/). Noto Serif TC is SIL OFL 1.1 and has no RFN on "Noto", so a subset is allowed. Add a row here when it ships.
