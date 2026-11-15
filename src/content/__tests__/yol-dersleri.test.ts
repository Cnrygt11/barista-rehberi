// Ders kartları onaylı metinle birebir aynı (docs/superpowers/yol-ders-kartlari.json; kullanıcı onayı 2026-11-15).
jest.unmock("../path");

import { BARISTA_PATH, PATH_CHAPTERS } from "../path";

type Side = { skill: string; why: string; how: string[]; avoid: string };
type Approved = { no: number; tr: string; en: string; stops: { id: string; tr: Side; en: Side }[] }[];
// eslint-disable-next-line @typescript-eslint/no-require-imports
const APPROVED: Approved = require("../../../docs/superpowers/yol-ders-kartlari.json");

test("5 bölüm, 18 durak, onaylı sırayla", () => {
  expect(PATH_CHAPTERS.map((c) => c.title)).toEqual(APPROVED.map((c) => ({ tr: c.tr, en: c.en })));
  expect(PATH_CHAPTERS.map((c) => c.stops.map((s) => s.recipeId))).toEqual(APPROVED.map((c) => c.stops.map((s) => s.id)));
  expect(BARISTA_PATH).toHaveLength(18);
});

test("BARISTA_PATH bölümlerin düz sırası", () =>
  expect(BARISTA_PATH).toEqual(PATH_CHAPTERS.flatMap((c) => c.stops.map((s) => s.recipeId))));

test("her ders kartı onaylı metinle birebir aynı", () => {
  APPROVED.forEach((chapter, i) =>
    chapter.stops.forEach((approved, j) => {
      const { lesson } = PATH_CHAPTERS[i].stops[j];
      expect([approved.id, lesson.skill]).toEqual([approved.id, { tr: approved.tr.skill, en: approved.en.skill }]);
      expect([approved.id, lesson.why]).toEqual([approved.id, { tr: approved.tr.why, en: approved.en.why }]);
      expect([approved.id, lesson.avoid]).toEqual([approved.id, { tr: approved.tr.avoid, en: approved.en.avoid }]);
      expect([approved.id, lesson.how]).toEqual([approved.id, approved.tr.how.map((tr, k) => ({ tr, en: approved.en.how[k] }))]);
    }),
  );
});

test("bölüm id'leri ve rozetleri", () =>
  expect(PATH_CHAPTERS.map((c) => [c.id, c.badgeId])).toEqual([
    ["demleme", "bolum-demleme"],
    ["elle", "bolum-elle"],
    ["espresso", "bolum-espresso"],
    ["sut", "bolum-sut"],
    ["birlestirme", "bolum-birlestirme"],
  ]));
