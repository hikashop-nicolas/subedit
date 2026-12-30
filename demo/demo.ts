import { initLocale, createSubtitleEditor, type SubtitleEditorHandle } from "../src/index";

// Files can be picked while the language still loads, so opening waits for it, not the page.
const language = initLocale();

const editorEl = document.getElementById("editor")!;
const fileInput = document.getElementById("file") as HTMLInputElement;
const openBtn = document.getElementById("open") as HTMLButtonElement;
const newBtn = document.getElementById("new") as HTMLButtonElement;
let handle: SubtitleEditorHandle | null = null;

async function open(text: string, filename: string): Promise<void> {
  await language;
  handle?.destroy();
  editorEl.textContent = "";
  const win = window as unknown as Record<string, unknown>;
  win.subChangeCount = 0; // lets a host (and the e2e suite) see that onChange really fired
  win.subSelections = [];
  handle = createSubtitleEditor(editorEl, { text, filename }, {
    // The demo offers the Google Fonts catalog (after the user's consent in the dialog).
    fonts: { remote: { provider: "google" } },
    onChange: () => {
      win.subChangeCount = (win.subChangeCount as number) + 1;
      console.log("edited");
    },
    onSelectionChanged: (cueId) => {
      win.subSelection = cueId;
      (win.subSelections as unknown[]).push(cueId);
    },
  });
  win.subHandle = handle; // handy in the console
  // Lets a test build a second editor on the page and wire the two together, which is how
  // a collaboration host uses this library. The pair is where the bugs are.
  win.createSubtitleEditor = createSubtitleEditor;
}

// The styled Open button proxies to the hidden native file input.
openBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", async () => {
  const f = fileInput.files?.[0];
  if (f) await open(await f.text(), f.name);
  fileInput.value = ""; // let the same file be re-opened
});

// New: create a blank SubRip document. The format is then chosen/changed from the editor's
// own toolbar format switcher (the single source of truth for the document's format).
newBtn.addEventListener("click", () => void open("", "untitled.srt"));

// A small sample so the demo shows something on load.
const SAMPLE = [
  "1",
  "00:00:01,000 --> 00:00:03,500",
  "Welcome to subedit.",
  "",
  "2",
  "00:00:04,000 --> 00:00:07,000",
  "Edit cues, timings and text,",
  "all in your browser.",
  "",
  "3",
  "00:00:08,000 --> 00:00:10,000",
  "Load a video to preview.",
  "",
].join("\n");
void open(SAMPLE, "sample.srt");
