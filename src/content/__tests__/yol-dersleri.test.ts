// Ders kartları onaylı metinle birebir aynı: Kahve Yolu docs/superpowers/yol-ders-kartlari.json (kullanıcı onayı 2026-11-15),
// Tezgâh Yolu docs/superpowers/tezgah-ders-kartlari.json (2026-12-18; kaynaklar tarif-kaynaklari.md §16).
jest.unmock("../path");

import { PATHS } from "../path";

type Side = { skill: string; why: string; how: string[]; avoid: string };
type Approved = { no: number; tr: string; en: string; stops: { id: string; tr: Side; en: Side }[] }[];
/* eslint-disable @typescript-eslint/no-require-imports */
const APPROVED: Record<string, Approved> = {
  kahve: require("../../../docs/superpowers/yol-ders-kartlari.json"),
  tezgah: require("../../../docs/superpowers/tezgah-ders-kartlari.json"),
};
/* eslint-enable @typescript-eslint/no-require-imports */
const chaptersOf = (id: string) => PATHS.find((p) => p.id === id)!.chapters;

test("iki yol: Kahve Yolu ve Tezgâh Yolu", () =>
  expect(PATHS.map((p) => [p.id, p.title])).toEqual([
    ["kahve", { tr: "Kahve Yolu", en: "Coffee Path" }],
    ["tezgah", { tr: "Tezgâh Yolu", en: "Counter Path" }],
  ]));

test.each([
  ["kahve", 5, 18],
  ["tezgah", 4, 10],
])("%s: %i bölüm, %i durak, onaylı sırayla", (pathId, chapterCount, stopCount) => {
  const chapters = chaptersOf(pathId);
  const approved = APPROVED[pathId];
  expect(chapters).toHaveLength(chapterCount);
  expect(chapters.map((c) => c.title)).toEqual(approved.map((c) => ({ tr: c.tr, en: c.en })));
  expect(chapters.map((c) => c.stops.map((s) => s.recipeId))).toEqual(approved.map((c) => c.stops.map((s) => s.id)));
  expect(chapters.flatMap((c) => c.stops)).toHaveLength(stopCount);
});

test.each(["kahve", "tezgah"])("%s: her ders kartı onaylı metinle birebir aynı", (pathId) => {
  const chapters = chaptersOf(pathId);
  APPROVED[pathId].forEach((chapter, i) =>
    chapter.stops.forEach((approved, j) => {
      const { lesson } = chapters[i].stops[j];
      expect([approved.id, lesson.skill]).toEqual([approved.id, { tr: approved.tr.skill, en: approved.en.skill }]);
      expect([approved.id, lesson.why]).toEqual([approved.id, { tr: approved.tr.why, en: approved.en.why }]);
      expect([approved.id, lesson.avoid]).toEqual([approved.id, { tr: approved.tr.avoid, en: approved.en.avoid }]);
      expect([approved.id, lesson.how]).toEqual([approved.id, approved.tr.how.map((tr, k) => ({ tr, en: approved.en.how[k] }))]);
    }),
  );
});

test("bölüm id'leri ve rozetleri", () => {
  expect(chaptersOf("kahve").map((c) => [c.id, c.badgeId])).toEqual([
    ["demleme", "bolum-demleme"],
    ["elle", "bolum-elle"],
    ["espresso", "bolum-espresso"],
    ["sut", "bolum-sut"],
    ["birlestirme", "bolum-birlestirme"],
  ]);
  expect(chaptersOf("tezgah").map((c) => [c.id, c.badgeId])).toEqual([
    ["sutlu-sicak", "bolum-sutlu-sicak"],
    ["matcha", "bolum-matcha"],
    ["blender", "bolum-blender"],
    ["ferahlatici", "bolum-ferahlatici"],
  ]);
});

// Aday listesi §7: Buzlu Çikolata ve Buzlu Chai yeni beceri öğretmez, yalnızca Keşfet'te.
test("Tezgâh Yolu'nda durak olmayan diğer içecekler", () => {
  const stops = chaptersOf("tezgah").flatMap((c) => c.stops.map((s) => s.recipeId));
  expect(stops).not.toContain("iced-chocolate");
  expect(stops).not.toContain("iced-chai-latte");
});
