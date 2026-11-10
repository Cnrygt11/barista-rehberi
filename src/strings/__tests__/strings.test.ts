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
  expect(STRINGS.en.difficulty[3]).toBe("Hard");
  expect(STRINGS.en.ayarlar.language).toBe("Language");
});

test("tr ayarlar ve dil adları", () => {
  expect(STRINGS.tr.ayarlar.language).toBe("Dil");
  expect(STRINGS.tr.ayarlar.languageNames).toEqual({ tr: "Türkçe", en: "English" });
  expect(STRINGS.en.ayarlar.languageNames).toEqual(STRINGS.tr.ayarlar.languageNames);
});
