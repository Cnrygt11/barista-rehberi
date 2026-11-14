import { STRINGS } from "@/strings";

import { stepsText, stepsUnit } from "../stepsText";

test("Türkçe", () => expect(stepsText(STRINGS.tr, 5)).toBe("5 adımlı"));

test("İngilizce tekil", () => expect(stepsText(STRINGS.en, 1)).toBe("1 step"));

test("İngilizce çoğul", () => expect(stepsText(STRINGS.en, 3)).toBe("3 steps"));

test("Detay birimi tekil/çoğul", () => {
  expect(stepsUnit(STRINGS.en, 1)).toBe("step");
  expect(stepsUnit(STRINGS.en, 5)).toBe("steps");
  expect(stepsUnit(STRINGS.tr, 5)).toBe("adım");
});
