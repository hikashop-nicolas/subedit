# subedit

A standalone, framework-agnostic, client-side **subtitle editor** for 18 formats (SRT, VTT,
ASS/SSA, MicroDVD, LRC, TTML, SBV, SubViewer, SAMI, MPL2, YouTube JSON, Spruce STL, TMPlayer,
CSV, QuickTime Text, DVD Studio Pro, plain JSON and TTXT). It parses a subtitle file into an
editable cue list, lets you edit timings and
text with a video/waveform preview and live CPS/duration feedback, and writes the changes
**back into your file byte-for-byte** for well-formed files. Open a video and it becomes a
media project with multiple subtitle tracks: it reads the embedded tracks, **transcribes**
the audio (Whisper), **translates** a track into another language, and **saves the tracks
back into the video file**. Everything runs in the browser, on device: no server, no
upload, and models/media are streamed so multi-GB files never sit in RAM.

## ▶ Try it

**[Open subedit →](https://hikashop-nicolas.github.io/subedit/)**

Used in production by **[Omnitext](https://hikashop-nicolas.github.io/omnitext/)**, a free
browser editor for practically any file, as its editor for
[SRT](https://hikashop-nicolas.github.io/omnitext/formats/srt.html),
[WebVTT](https://hikashop-nicolas.github.io/omnitext/formats/vtt.html) and
[ASS](https://hikashop-nicolas.github.io/omnitext/formats/ass.html) subtitles.

No install, no sign-up, nothing to upload. Open the page and:

- **Open** a subtitle file (`.srt`, `.vtt`, `.ass`, `.ssa`, `.sub`, `.lrc`, `.ttml`, `.sbv`, `.smi`, `.mpl`, `.srv3`, `.stl`) to edit it, or click **New**
  to start one from scratch (pick the format).
- Edit timings and text in the cue list; the detail panel shows characters-per-second and
  duration warnings as you go.
- **Load a video or audio file** to preview your subtitles against it, scrub the waveform
  timeline, and drag cues to retime them.
- Auto-generate a track from the audio (**transcribe**) or **translate** a track into
  another language, then **save everything back into the video** — all on your device.

Your files never leave your browser. Speech recognition and translation models download
once and then run offline, and even multi-gigabyte videos are streamed from disk rather
than loaded into memory.

## What it does

- **Edits cues** in a virtualized list (thousands of cues stay responsive): start, end,
  duration, characters-per-second, and text, with a detail editor for the selected cue.
- **Byte-faithful round-trips.** A well-formed SRT/VTT file parses and re-serializes
  identically: line-ending flavor, BOM, VTT header and NOTE/STYLE/REGION blocks, cue
  identifiers and settings are all preserved. Edited cues are re-serialized canonically.
- **Many formats.** SRT, VTT, ASS/SSA, MicroDVD (`.sub`), LRC lyrics, TTML/DFXP, SBV
  (YouTube), SubViewer, SAMI (`.smi`), MPL2, YouTube JSON (`.srv3`/`.json3`), Spruce STL,
  TMPlayer, CSV, QuickTime Text, DVD Studio Pro, plain JSON and TTXT (3GPP) — with conversion
  between any of them from the toolbar. Line-based formats round-trip faithfully; XML/HTML/JSON
  layouts (TTML, SAMI, YouTube JSON, TTXT) and start-only formats' end times (LRC, TMPlayer)
  are regenerated, since those formats don't preserve them byte-for-byte.
- **Format-aware.** SRT, VTT and ASS/SSA parse/serialize with the correct timestamp form;
  convert between them from the toolbar. ASS keeps its Script Info, styles, fonts and
  comments byte-for-byte, rebuilding only the lines you edit.
- **ASS styling and effects.** A per-cue **Style** picker and a **styles editor** to
  create / edit / duplicate / delete style definitions (font picker with document, installed
  and catalog fonts, optional embedding in `[Fonts]`, size,
  fill/karaoke/outline/shadow colours, bold/italic/underline/strikeout, scale, spacing,
  angle, border style, margins, encoding). Per-cue fields for actor, effect, layer,
  margins, and a **disable (comment)** toggle. An **inline toolbar** for bold/italic/
  underline/colour, a **transform** popover (rotation/scale/spacing/blur with an animate
  `\t` option), a **position picker** (click the preview for `\pos`, drag for `\move`), a
  **clip** tool (drag a rectangle, `\clip`/`\iclip`), a **draw** tool (click points to make
  a `\p` vector shape), **fade** (`\fad`) and a waveform **karaoke** (`\kf`) editor, and a
  **script-properties** panel. There's an **actor column**, a guided **effect** dropdown,
  and a **margins** group. Timeline cue blocks show fade triangles and karaoke marks.
- **Cue operations:** add / remove, shift all times, fix overlaps, with CPS warnings.
- **Timeline** at the bottom: a waveform of the loaded audio with the cues as blocks you
  can drag to move or resize, a ruler and a playhead, click-to-seek and wheel zoom/pan.
  The waveform is decoded through mediaplay, so it works even for codecs the browser can't
  play natively (Dolby AC-3/E-AC-3, DTS) and streams so large files don't buffer in memory.
- **Preview.** Load a video or audio file to preview alongside the subtitles, powered by
  an embedded [mediaplay](https://github.com/hikashop-nicolas/mediaplay) player (MKV and
  legacy containers, Dolby/DTS audio decode, libass ASS rendering). Double-click a cue to
  seek, the currently-playing cue highlights, and the preview re-renders your edits live
  as you type. The media is streamed from disk, so it isn't held in RAM while you edit.
- **Multiple tracks.** Open a video and each embedded subtitle track (MKV and progressive/
  fragmented MP4) loads as its own track; a track bar switches between them and adds new ones.
- **Transcribe (ASR).** Generate a subtitle track from the audio with Whisper
  (transformers.js, WebGPU with a CPU fallback), models downloaded on demand and cached,
  fully on device. Engine-agnostic segmentation turns word timestamps into readable cues.
- **Translate.** Turn a track into another language with m2m100 or NLLB, as a live
  background job (pause / resume / retry) that keeps ASS tags and re-wraps lines for the
  target language, deduplicating repeated lines and caching downloaded models.
- **Save into the video.** Mux all tracks back into the source container (styled ASS in
  MKV, WebVTT in MP4), stream-copying video/audio with no re-encode, streamed to disk so
  multi-GB files never buffer in memory.
- **Self-contained i18n** (English, French, Japanese, Spanish, German, Portuguese, Russian,
  Simplified Chinese, Italian, Polish, Korean, Turkish, Dutch, Swedish, Norwegian Bokmål, Danish, Ukrainian, Czech, Slovak, Bulgarian, Serbian, Croatian, Hungarian, Romanian, Greek, Finnish, Vietnamese, Indonesian, Hebrew, Arabic, Persian and Traditional Chinese), each language loads on demand, so `await initLocale()` (the browser's language) or `await setLocale(code)` before creating an editor; until then the texts are English.

## Keyboard & accessibility

The toolbar is a labelled ARIA toolbar, the cue list is a listbox (each cue is a spoken
option, arrow keys move the selection), and every action button announces its shortcut.
Tooltips show the shortcut in parentheses:

| Action | Shortcut |
|---|---|
| Move between cues | `↑` / `↓` |
| Play / pause the preview | `Space` |
| Add a cue | `Insert` (Windows/Linux) or `⌘`/`Ctrl`+`Enter` |
| Remove the selected cue | `Delete` |
| Save the file | `⌘`/`Ctrl`+`S` |
| Save into the video | `⌘`/`Ctrl`+`Shift`+`S` |

## Status

Shipped. SRT / VTT / ASS editing (virtualized list, detail editor, Style picker and
styles/effects tools); the embedded mediaplay preview with cue seek, current-cue highlight
and live (libass-styled) rendering; the waveform **timeline** with draggable cue blocks;
and the **media-anchored multi-track workflow**, open a video, load its embedded tracks,
transcribe (Whisper) and translate (m2m100 / NLLB) into new tracks, and mux them back into
the container (streamed to disk). subedit is also embedded in
[Omnitext](https://github.com/hikashop-nicolas/omnitext) as its subtitle editor. See
[`_plans/SUBEDIT_PLAN.md`](_plans/SUBEDIT_PLAN.md) for the full history.

## Use it in your own app

subedit is also a framework-agnostic library, mount it in any page with one call:

```ts
import { createSubtitleEditor } from "subedit";

const handle = createSubtitleEditor(containerEl, { text: fileText, filename: "subs.srt" }, {
  onChange: () => console.log("edited"),
});

// later, to save:
const edited = handle.getText(); // the edited file, serialized in its format
```

`createSubtitleEditor(container, { text, filename? }, options?) -> handle`

- `options.onChange?()` fires after any edit.
- `options.locale?` forces a UI locale (load it first with `await setLocale(code)`).
- `options.showSave?` toggles the toolbar Save button (hosts that own saving pass false).
- `options.fonts?: { local?: boolean; remote?: false | { provider: "google" } }` sets the font
  sources (via [fontshelf](https://github.com/hikashop-nicolas/fontshelf)): `local` offers
  "Show my fonts" (default on), `remote` offers "Get more fonts" from the Google Fonts
  catalog after the user's consent (default off). Locale follows the editor's.

### Fonts

libass draws only with font files it is handed, so the preview resolves every face the
styles and `\fn`/`\b`/`\i` overrides use: fonts embedded in the file's `[Fonts]` section
first, then installed fonts (once the local-fonts permission is granted) and catalog fonts
(after consent, Google Fonts' static file of the nearest weight), so a bold style draws with
a bold face. The style editor's font field stays free text, next to the shared font picker.

**Embed in file** (style editor, off by default) writes the font's files into `[Fonts]`, one
per face the document uses, VSFilter-encoded in 80-column lines and named the SSA way
(`Name_0.ttf`, `Name_B0.ttf`, `Name_I0.ttf`, `Name_BI0.ttf`). An `.ass` file is an editable
document, so a font whose OS/2 fsType is "restricted" or "preview & print" is refused;
"installable" and "editable" fonts (every catalog font: OFL, Apache, UFL) are embedded.
A catalog file picked as the nearest weight (Klee One SemiBold for a bold style) comes from
fontshelf already renamed into its family (name IDs 1, 2, 16, 17), since renderers find a
face by family or full name; installed fonts are embedded untouched.
Unticking removes those files again; a file whose fonts you do not touch saves byte for byte.
- `handle.getText()` serializes the current document; `handle.getDoc()` returns the model;
  `handle.loadPreviewMedia(file)` loads a video/audio file into the preview; `handle.focus()`;
  `handle.destroy()`.

The pure parse/serialize helpers (`parseSubtitles`, `serializeSubtitles`, `parseSrt`,
`parseVtt`, `detectFormat`, `convertDoc`, timestamp helpers) are re-exported for headless
use.

## Development

```bash
npm install
npm run dev        # demo at http://localhost:5173/
npm test           # unit + corpus tests (vitest)
npm run typecheck
npm run build      # tsc -> dist/
npm run test:e2e   # the editor in a real browser (Cypress)
```

### Checks

`npm test` covers the parsers, serializers and the corpus. The rest need tools the tests
themselves are not allowed to be: **ffmpeg** and **pysubs2** (`npm run check:setup` creates
the Python venv the scripts look for), plus **xmllint**.

```bash
npm run corpus         # rebuild test-corpus/, revalidating every fixture against ffmpeg/pysubs2
npm run check:writers  # convert into all 18 formats, read each back with an outside reader
npm run check:xml      # the XML subedit writes must actually parse as XML
npm run check:mux      # ffprobe the containers "save into the video" produces
```

**Why the corpus is not written by subedit.** A unit test that parses a string written three
lines above it can only show subedit agreeing with itself; a file no other player understands
passes just as easily. So ffmpeg authors the fixtures it has a muxer for, everything else is
written from the format's definition and then has to be recovered correctly by an independent
reader before it is accepted as ground truth, and the five formats with no such reader
(SBV, Spruce, QuickTime Text, DVD Studio Pro, TTXT) are marked in `test-corpus/manifest.json`
as golden files rather than left looking verified. Which reader is authoritative per format is
recorded, with the measurements behind it, in `scripts/oracles.mjs`.

**Two TypeScripts, on purpose.** The typecheck runs TypeScript 7, the native compiler, aliased
as `tsgo` and called by path; `typescript` itself stays on 6. TypeScript 7's package is a
launcher for a binary and exposes no JS compiler API, which Cypress needs to compile its
specs, so with 7 under that name every e2e spec fails to bundle.

## License

MIT.
