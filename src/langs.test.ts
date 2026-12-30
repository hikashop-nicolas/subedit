import { expect, it } from "vitest";
import { lang2to3, lang3to2 } from "./langs";

it("maps language codes both ways", () => {
  expect(["hun", "fre", "fra", "nob", "xyz"].map(lang3to2)).toEqual(["hu", "fr", "fr", "nb", "xyz"]);
  expect(["hu", "nb", "zh", "xx", "constructor"].map(lang2to3)).toEqual(["hun", "nor", "zho", undefined, undefined]);
});
