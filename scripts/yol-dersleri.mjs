// Onaylı ders kartı metinlerinden (Kahve Yolu docs/superpowers/yol-ders-kartlari.json,
// Tezgâh Yolu docs/superpowers/tezgah-ders-kartlari.json) src/content/path.ts'i üretir.
// Metin değişirse önce JSON güncellenir (kullanıcı onayıyla), sonra: node scripts/yol-dersleri.mjs
import { readFileSync, writeFileSync } from "node:fs";

const PATH_SOURCES = [
  {
    id: "kahve",
    title: { tr: "Kahve Yolu", en: "Coffee Path" },
    file: "yol-ders-kartlari.json",
    chapterIds: { 1: "demleme", 2: "elle", 3: "espresso", 4: "sut", 5: "birlestirme" },
  },
  {
    id: "tezgah",
    title: { tr: "Tezgâh Yolu", en: "Counter Path" },
    file: "tezgah-ders-kartlari.json",
    chapterIds: { 1: "sutlu-sicak", 2: "matcha", 3: "blender", 4: "ferahlatici" },
  },
];
const read = (file) => JSON.parse(readFileSync(new URL(`../docs/superpowers/${file}`, import.meta.url), "utf8"));
const q = (s) => JSON.stringify(s);
const text = (tr, en) => `{ tr: ${q(tr)}, en: ${q(en)} }`;

const chaptersBody = (chapters, chapterIds) => chapters
  .map((c) => {
    const id = chapterIds[c.no];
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

const sources = PATH_SOURCES.map((p) => ({ ...p, chapters: read(p.file) }));
const paths = sources
  .map(
    (p) => `  {
    id: ${q(p.id)},
    title: ${text(p.title.tr, p.title.en)},
    chapters: [
${chaptersBody(p.chapters, p.chapterIds).replace(/^/gm, "    ")}
    ],
  },`,
  )
  .join("\n");

const out = `// Bu dosya scripts/yol-dersleri.mjs ile docs/superpowers/yol-ders-kartlari.json ve tezgah-ders-kartlari.json'dan üretildi; elle düzenleme.
import type { LocalizedText } from "../i18n/lang";
import type { PathId } from "./types";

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

/** Barista Yolu'nun bir yolu: Kahve Yolu ya da Tezgâh Yolu (spec 2026-11-16 §7). */
export interface Path {
  id: PathId;
  title: LocalizedText;
  chapters: PathChapter[];
}

/**
 * Barista Yolu'nun yolları. Kahve Yolu: 5 bölüm, 18 durak (tasarım:
 * docs/superpowers/specs/2026-11-15-barista-yolu-design.md). Tezgâh Yolu: 4 bölüm, 10 durak
 * (katalog-genisleme-adaylar.md §7; kaynaklar tarif-kaynaklari.md §16).
 */
export const PATHS: readonly Path[] = [
${paths}
];
`;

writeFileSync(new URL("../src/content/path.ts", import.meta.url), out);
for (const p of sources) console.log(`${p.id}: ${p.chapters.length} bölüm, ${p.chapters.reduce((n, c) => n + c.stops.length, 0)} durak`);
