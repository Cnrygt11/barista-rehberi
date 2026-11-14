import { LIQUID_IDS } from "@/animation/types";
import { STRINGS } from "../index";

function keyPaths(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) return [prefix];
  return Object.entries(obj).flatMap(([k, v]) =>
    keyPaths(v, prefix ? `${prefix}.${k}` : k),
  );
}

function emptyLeaves(obj: unknown, prefix = ""): string[] {
  if (typeof obj === "string") return obj.trim() === "" ? [prefix] : [];
  if (typeof obj !== "object" || obj === null) return [prefix];
  return Object.entries(obj).flatMap(([k, v]) =>
    emptyLeaves(v, prefix ? `${prefix}.${k}` : k),
  );
}

test("en ve tr aynı anahtarlara sahip", () => {
  expect(keyPaths(STRINGS.en)).toEqual(keyPaths(STRINGS.tr));
});

test("hiçbir dilde boş metin yok", () => {
  expect(emptyLeaves(STRINGS.en)).toEqual([]);
  expect(emptyLeaves(STRINGS.tr)).toEqual([]);
});

test("İngilizce metinler", () => {
  expect(STRINGS.en.tabs.kesfet).toBe("Discover");
  expect(STRINGS.en.steps.other).toBe("{n} steps");
  expect(STRINGS.en.ayarlar.language).toBe("Language");
});

test("tr ayarlar ve dil adları", () => {
  expect(STRINGS.tr.ayarlar.language).toBe("Dil");
  expect(STRINGS.tr.ayarlar.languageNames).toEqual({ tr: "Türkçe", en: "English" });
  expect(STRINGS.en.ayarlar.languageNames).toEqual(STRINGS.tr.ayarlar.languageNames);
});

test("liquids anahtarları LiquidId ile aynı", () => {
  expect(Object.keys(STRINGS.tr.liquids).sort()).toEqual([...LIQUID_IDS].sort());
  expect(Object.keys(STRINGS.en.liquids).sort()).toEqual([...LIQUID_IDS].sort());
});

test("Aşama 2 metinleri", () => {
  expect(STRINGS.tr.detay.start).toBe("Yapmaya başla");
  expect(STRINGS.en.detay.start).toBe("Start making");
  expect(STRINGS.tr.adim.stepOf).toBe("Adım {n} / {total}");
  expect(STRINGS.en.adim.stepOf).toBe("Step {n} of {total}");
  expect(STRINGS.tr.units.seconds).toBe("sn");
  expect(STRINGS.en.units.seconds).toBe("s");
  expect(STRINGS.tr.timer.chip).toBe("Zamanlayıcı çalışıyor, adıma dön");
  expect(STRINGS.en.bitis.back).toBe("Back to recipe");
  expect(STRINGS.tr.liquids.grounds).toBe("kahve tozu");
});
