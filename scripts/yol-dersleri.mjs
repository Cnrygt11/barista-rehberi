// Onaylı ders kartı metinlerinden (docs/superpowers/yol-ders-kartlari.json) src/content/path.ts'i üretir.
// Metin değişirse önce JSON güncellenir (kullanıcı onayıyla), sonra: node scripts/yol-dersleri.mjs
import { readFileSync, writeFileSync } from "node:fs";

const CHAPTER_IDS = { 1: "demleme", 2: "elle", 3: "espresso", 4: "sut", 5: "birlestirme" };
const chapters = JSON.parse(readFileSync(new URL("../docs/superpowers/yol-ders-kartlari.json", import.meta.url), "utf8"));
const q = (s) => JSON.stringify(s);
const text = (tr, en) => `{ tr: ${q(tr)}, en: ${q(en)} }`;

const body = chapters
  .map((c) => {
    const id = CHAPTER_IDS[c.no];
    const stops = c.stops
      .map(
        (s) => `      {
        recipeId: ${q(s.id)},
        lesson: {
          skill: ${text(s.tr.skill, s.en.skill)},
          why: ${text(s.tr.why, s.en.why)},
          how: [
${s.tr.how.map((h, i) => `            ${text(h, s.en.how[i])},`).join("\n")}
          ],
          avoid: ${text(s.tr.avoid, s.en.avoid)},
        },
      },`,
      )
      .join("\n");
    return `  {
    id: ${q(id)},
    title: ${text(c.tr, c.en)},
    badgeId: ${q(`bolum-${id}`)},
    stops: [
${stops}
    ],
  },`;
  })
  .join("\n");

const out = `// Bu dosya scripts/yol-dersleri.mjs ile docs/superpowers/yol-ders-kartlari.json'dan üretildi; elle düzenleme.
import type { LocalizedText } from "../i18n/lang";

/** Ders kartı: yalnızca Barista Yolu'nda görünür (tarifin parçası değil). Kaynaklar: tarif-kaynaklari.md §12. */
export interface Lesson {
  skill: LocalizedText;
  why: LocalizedText;
  how: LocalizedText[];
  avoid: LocalizedText;
}

export interface PathStop {
  recipeId: string;
  lesson: Lesson;
}

export interface PathChapter {
  id: string;
  title: LocalizedText;
  /** Bölümün bütün kahveleri yapılınca kazanılan rozet (content/badges.ts). */
  badgeId: string;
  stops: PathStop[];
}

/** Barista Yolu: 5 bölüm, 18 durak (tasarım: docs/superpowers/specs/2026-11-15-barista-yolu-design.md). */
export const PATH_CHAPTERS: readonly PathChapter[] = [
${body}
];

/** Yol'un kahveleri, sırayla (rozet ve bonus hesapları bu düz listeyi kullanır). */
export const BARISTA_PATH: readonly string[] = PATH_CHAPTERS.flatMap((c) => c.stops.map((s) => s.recipeId));
`;

writeFileSync(new URL("../src/content/path.ts", import.meta.url), out);
console.log(`path.ts: ${chapters.length} bölüm, ${chapters.reduce((n, c) => n + c.stops.length, 0)} durak`);
