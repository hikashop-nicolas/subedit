// subedit's own texts, so it is a complete multilingual product. English is always
// there; every other language is a file of its own under ./locales, loaded when it is chosen, so a
// page only downloads the language it shows. t() is synchronous:
// await initLocale() (the browser's language) or setLocale() before creating anything.
// Adding a language: ./locales/<code>.ts and one line in LOADERS.
import { setFontLocale } from "fontshelf";
import { setLocale as setPlayerLocale } from "mediaplay";
import en from "./locales/en";

type Dict = Record<string, string>;

const LOADERS: Record<string, () => Promise<{ default: Dict }>> = {
  fr: () => import("./locales/fr"),
  ja: () => import("./locales/ja"),
  es: () => import("./locales/es"),
  de: () => import("./locales/de"),
  pt: () => import("./locales/pt"),
  ru: () => import("./locales/ru"),
  zh: () => import("./locales/zh"),
  it: () => import("./locales/it"),
  pl: () => import("./locales/pl"),
  ko: () => import("./locales/ko"),
  tr: () => import("./locales/tr"),
  nl: () => import("./locales/nl"),
  sv: () => import("./locales/sv"),
  nb: () => import("./locales/nb"),
  da: () => import("./locales/da"),
  uk: () => import("./locales/uk"),
  cs: () => import("./locales/cs"),
  sk: () => import("./locales/sk"),
  bg: () => import("./locales/bg"),
  sr: () => import("./locales/sr"),
  hr: () => import("./locales/hr"),
  hu: () => import("./locales/hu"),
  ro: () => import("./locales/ro"),
  el: () => import("./locales/el"),
  fi: () => import("./locales/fi"),
  vi: () => import("./locales/vi"),
  id: () => import("./locales/id"),
  he: () => import("./locales/he"),
  ar: () => import("./locales/ar"),
  fa: () => import("./locales/fa"),
  "zh-TW": () => import("./locales/zh-TW"),
};

const loaded: Record<string, Dict> = { en };
let active: Dict = en;
let activeCode = "en";

/** The first of the browser's languages there is a dictionary for, else English. */
function detectLocale(): string {
  const langs = typeof navigator !== "undefined" ? navigator.languages ?? [navigator.language] : [];
  for (const l of langs) {
    const base = localeOf(l || "");
    if (base === "en" || LOADERS[base]) return base;
  }
  return "en";
}

/** Loads a language and switches to it ("fr", "pt-BR"...); unknown codes and failed loads give English. */
export async function setLocale(code: string): Promise<void> {
  const base = localeOf(code || "");
  const want = (activeCode = LOADERS[base] ? base : "en");
  let dict = loaded[want];
  if (!dict) {
    try {
      dict = loaded[want] = (await LOADERS[want]!()).default;
    } catch {
      dict = en;
    }
  }
  if (activeCode !== want) return; // another switch came in meanwhile
  active = dict;
  await Promise.all([setFontLocale(want), setPlayerLocale(want)]); // the font picker and the player follow
}

/** Loads the browser's language. Await it, or setLocale(), before creating anything: until then the texts are English. */
export function initLocale(): Promise<void> {
  return setLocale(detectLocale());
}

/** The UI language in use ("en", "fr", ...). */
export function localeCode(): string {
  return activeCode;
}

// Numpad-position alignment options (ASS \\anN), labeled with words, top row first.
export function alignmentOptions(): { value: string; label: string }[] {
  return [
    { value: "7", label: t("posTL") }, { value: "8", label: t("posTC") }, { value: "9", label: t("posTR") },
    { value: "4", label: t("posML") }, { value: "5", label: t("posMC") }, { value: "6", label: t("posMR") },
    { value: "1", label: t("posBL") }, { value: "2", label: t("posBC") }, { value: "3", label: t("posBR") },
  ];
}

export function t(key: string, vars?: Record<string, string | number>): string {
  let s = active[key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

/** Dictionary code for a language tag: zh-TW/HK/MO/Hant is Traditional Chinese, no/nn Bokmål, iw Hebrew, in Indonesian. */
function localeOf(tag: string): string {
  const parts = tag.toLowerCase().split("-");
  const base = parts[0]!;
  if (base === "zh" && parts.some((p) => p === "tw" || p === "hk" || p === "mo" || p === "hant")) return "zh-TW";
  if (base === "no" || base === "nn") return "nb";
  if (base === "in") return "id";
  return base === "iw" ? "he" : base;
}
