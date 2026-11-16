/** Zikzak Yol'un yerleşimi: bölüm başlığı satırı ve durak satırları, yukarıdan aşağıya hesaplanır. */
export const PATH_NODE = 72;
export const PATH_NODE_NEXT = 88;
export const HEADER_H = 76;
const ROW_H = 156;
/** Düğüm merkezinin üstünde (SIRADAKİ yazısı + büyük fotoğrafın yarısı) ve altında (yarı fotoğraf + iki satır ad + iki satır beceri + bonus) kalan en büyük yükseklik. */
export const LABEL_ABOVE = 70;
export const LABEL_BELOW = 140;
/** Her bölümün son (en alttaki) durağının yazıları alttaki başlığa binmesin diye bölüm sonu boşluğu. */
const CHAPTER_GAP = LABEL_BELOW - ROW_H / 2;
const TOP = 8;
const BOTTOM = 8;
/** Düğüm merkezlerinin genişliğe oranı: tek numaralı durak solda, çift numaralı sağda. */
const LEFT = 0.28;
const RIGHT = 0.72;

type StopIn = { recipeId: string; chapterId: string; number: number };
export type PathLayout = {
  height: number;
  nodes: { recipeId: string; number: number; x: number; y: number }[];
  /** Başlık satırının üst kenarı. */
  headers: { chapterId: string; y: number }[];
};

/**
 * 1. durak en üstte, sonuncusu en altta; her bölümün başlığı bölümün ilk durağının üstünde.
 * `chapterIds` Yol sırasıyla (ilk bölüm en üstte çizilir).
 */
export function pathLayout(width: number, stops: readonly StopIn[], chapterIds: readonly string[]): PathLayout {
  const nodes: PathLayout["nodes"] = [];
  const headers: PathLayout["headers"] = [];
  let cursor = TOP;
  for (const chapterId of chapterIds) {
    const own = stops.filter((s) => s.chapterId === chapterId);
    if (own.length === 0) continue;
    headers.push({ chapterId, y: cursor });
    cursor += HEADER_H;
    for (const stop of own) {
      nodes.push({
        recipeId: stop.recipeId,
        number: stop.number,
        x: width * (stop.number % 2 === 1 ? LEFT : RIGHT),
        y: cursor + ROW_H / 2,
      });
      cursor += ROW_H;
    }
    cursor += CHAPTER_GAP;
  }
  return { height: cursor + BOTTOM, nodes, headers };
}

/** Komşu düğümleri dikey teğetli kübik eğriyle bağlayan SVG yolu (sıradaki çiftler, `number` sırasıyla). */
export function curve(a: { x: number; y: number }, b: { x: number; y: number }): string {
  const mid = (a.y + b.y) / 2;
  return `M${a.x} ${a.y} C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`;
}

/**
 * Açılış kaydırması: sıradaki düğüm ekranın ortasına (`pathTop` Yol görünümünün kaydırma içeriğindeki üstü).
 * Düğüm y'leri genişlikten bağımsızdır; genişlik ölçülmeden de doğru hesaplanır. Sıradaki yoksa null.
 */
export function initialScrollY(layout: PathLayout, next: string | null, pathTop: number, viewport: number): number | null {
  const target = layout.nodes.find((n) => n.recipeId === next);
  return target ? Math.max(0, pathTop + target.y - viewport / 2) : null;
}

/** Yol görünümünün kendi koordinatında, kurulacak dikey aralık. */
export type PathWindow = { top: number; bottom: number };
/** Çizgi parçasının yüksekliği; pencere de bu adımla ilerler (her kaydırmada yeniden çizim olmaz). */
export const TILE_H = 400;
/** Ekranın üstünde ve altında hazır tutulan pay. */
export const WINDOW_MARGIN = 300;

/**
 * Ekranın ortası `center` iken kurulacak aralık: ekran + iki yanda pay, `TILE_H` adımına yuvarlanır.
 * Bütün yol tek tuvalde çizilince telefonda doku sınırını aşıyor, çizgi hiç çizilmiyordu.
 */
export function pathWindow(center: number, viewport: number): PathWindow {
  return {
    top: Math.floor((center - viewport / 2 - WINDOW_MARGIN) / TILE_H) * TILE_H,
    bottom: Math.ceil((center + viewport / 2 + WINDOW_MARGIN) / TILE_H) * TILE_H,
  };
}

/** `from`–`to` aralığı pencereye giriyor mu? */
export const inPathWindow = (w: PathWindow, from: number, to: number) => to > w.top && from < w.bottom;

/** Penceredeki çizgi parçaları (yolun içinde kalan kısım), yukarıdan aşağıya. */
export function pathTiles(w: PathWindow, height: number): { top: number; height: number }[] {
  const tiles: { top: number; height: number }[] = [];
  const end = Math.min(height, w.bottom);
  for (let top = Math.max(0, w.top); top < end; top += TILE_H) {
    tiles.push({ top, height: Math.min(top + TILE_H, end) - top });
  }
  return tiles;
}
