// The two-letter language codes the interface uses and the three-letter ones containers hold, the
// one to write first (ISO 639-2 has two for some languages).
const CODES: Record<string, string> = {
  en: "eng",
  fr: "fra fre",
  ja: "jpn",
  es: "spa",
  de: "deu ger",
  it: "ita",
  pt: "por",
  nl: "nld dut",
  ru: "rus",
  zh: "zho chi",
  ko: "kor",
  ar: "ara",
  bg: "bul",
  ca: "cat",
  cs: "ces cze",
  da: "dan",
  et: "est",
  el: "ell gre",
  fa: "fas per",
  fi: "fin",
  he: "heb",
  hi: "hin",
  hr: "hrv",
  hu: "hun",
  id: "ind",
  lt: "lit",
  lv: "lav",
  nb: "nor nob",
  pl: "pol",
  ro: "ron rum",
  sk: "slk slo",
  sl: "slv",
  sr: "srp",
  sv: "swe",
  th: "tha",
  tr: "tur",
  uk: "ukr",
  vi: "vie",
};

const to2 = new Map(Object.entries(CODES).flatMap(([two, three]) => three.split(" ").map((c) => [c, two] as const)));

/** The two-letter code for a three-letter one, or the code itself when it isn't known. */
export const lang3to2 = (code: string): string => to2.get(code) ?? code;

/** The three-letter code to write for a two-letter one. */
export const lang2to3 = (code: string): string | undefined => (Object.hasOwn(CODES, code) ? CODES[code]!.split(" ")[0] : undefined);
