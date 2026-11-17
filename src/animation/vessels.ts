import type { SceneState, VesselId } from "./types";

/** Sahnenin mantıksal alanı; çizici ekran genişliğine ölçekler. */
export const SCENE_W = 320;
export const SCENE_H = 240;

/** Makine başlığındaki ağzın alt ucu: espresso akışı buradan başlar. */
export const MACHINE_SPOUT_Y = 72;

/** Zamanlayıcı halkasının yarıçapı. */
export const RING_R = 19;
/** Sürahi ya da ısıtıcı ağzının kabın ağzına uzaklığı: akışın boşlukta kalan kısmı. */
const SOURCE_GAP = 12;

/** Sıvıların dolduğu iç alanın sınırları (sahne koordinatları). */
export interface InnerBox {
  left: number;
  right: number;
  top: number; // ağız: dolum 1
  bottom: number; // dip: dolum 0
}

export interface VesselGeometry {
  /** Dış silüet (SVG yolu, 320×240). Kontursuz, `vessel` tonunda dolu çizilir. */
  body: string;
  /** Sıvıların kırpıldığı iç alan (SVG yolu). */
  interior: string;
  /** 0..1 dolumun y karşılığı. Doğrusal; 1'in üstü ağzın üstüne uzar. */
  levelY(f: number): number;
  /** Akışın girdiği nokta (ağzın ortası). */
  inlet: { x: number; y: number };
  accessory?: "machineHead" | "pitcherSpout" | "plunger" | "grinderCrank" | "filterCone" | "blades";
  /** İç alanın kutusu: x oranları ve worklet içindeki y hesabı için. */
  inner: InnerBox;
  /** Ölçek çentiklerinin sağ ucu. */
  scaleX: number;
  /** Sıvıların önünde, aynı tonda çizilen sabit parçalar (kapak, başlık, bilezik). */
  cover?: string;
  /** Kabın kapağı: yalnızca çalkalama sahnesinde ağzın üstüne çizilir (shaker, kavanoz). */
  lid?: string;
  /** Zamanlayıcı halkasının merkezi: kabın üstü, yer yoksa sayacın üstü. */
  ring: { x: number; y: number };
}

/** `levelY`nin worklet karşılığı: yalnızca düz sayılar yakalar. */
export function levelAt(inner: InnerBox, f: number): number {
  "worklet";
  return inner.bottom - f * (inner.bottom - inner.top);
}

const MAX_BAND = 0.16;

/**
 * Karıştırmada iki katman arasındaki geçiş bandının toplam kalınlığı (iç
 * yüksekliğe oranla). `blend` yoksa ya da 0 ise sınır keskindir; bant,
 * komşu katmanların incesinin yarısını aşmaz.
 */
export function blendBand(
  lower: SceneState["layers"][number],
  upper: SceneState["layers"][number],
  blend: number | undefined,
): number {
  "worklet";
  if (!blend || blend <= 0) return 0;
  const thinnest = Math.min(lower.to - lower.from, upper.to - upper.from);
  return Math.max(0, Math.min(blend * MAX_BAND, 0.5 * thinnest));
}

// ---- SVG yolu yardımcıları ----

const n = (v: number) => String(Math.round(v * 10) / 10);

/** Ağzı açık, dibi yuvarlatılmış konik gövde (ağız genişliği wTop, dip wBot; yarı genişlik). */
function tub(cx: number, top: number, bottom: number, wTop: number, wBot: number, r: number): string {
  return [
    `M${n(cx - wTop)} ${n(top)}`,
    `L${n(cx + wTop)} ${n(top)}`,
    `L${n(cx + wBot)} ${n(bottom - r)}`,
    `Q${n(cx + wBot)} ${n(bottom)} ${n(cx + wBot - r)} ${n(bottom)}`,
    `L${n(cx - wBot + r)} ${n(bottom)}`,
    `Q${n(cx - wBot)} ${n(bottom)} ${n(cx - wBot)} ${n(bottom - r)}`,
    "Z",
  ].join(" ");
}

function rect(x: number, y: number, w: number, h: number): string {
  return `M${n(x)} ${n(y)} L${n(x + w)} ${n(y)} L${n(x + w)} ${n(y + h)} L${n(x)} ${n(y + h)} Z`;
}

function circle(cx: number, cy: number, r: number, reverse = false): string {
  const s = reverse ? 0 : 1;
  return `M${n(cx - r)} ${n(cy)} A${n(r)} ${n(r)} 0 1 ${s} ${n(cx + r)} ${n(cy)} A${n(r)} ${n(r)} 0 1 ${s} ${n(cx - r)} ${n(cy)} Z`;
}

/** Kulp: dış daire ve ters yönde iç daire (sıfırdan farklı sarım kuralıyla delik). */
function handle(cx: number, cy: number, outer: number, inner: number): string {
  return `${circle(cx, cy, outer)} ${circle(cx, cy, inner, true)}`;
}

function poly(points: [number, number][]): string {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${n(x)} ${n(y)}`).join(" ") + " Z";
}

const CX = 160;

/** Halka kabın üstünde; kabın tepesi yüksekse sağ sütunda, sayacın üstünde. */
const RING_ABOVE = { x: CX, y: 34 };
const RING_SIDE = { x: SCENE_W - 14 - RING_R - 3, y: 28 };

interface TubSpec {
  top: number;
  bottom: number;
  wTop: number;
  wBot: number;
  r: number;
  wall: number;
  base: number;
}

function fromTub(
  t: TubSpec,
  extra: {
    body?: string[];
    cover?: string[];
    accessory?: VesselGeometry["accessory"];
    scaleX?: number;
    ring?: VesselGeometry["ring"];
  } = {},
): VesselGeometry {
  const inner: InnerBox = {
    left: CX - Math.max(t.wTop, t.wBot),
    right: CX + Math.max(t.wTop, t.wBot),
    top: t.top,
    bottom: t.bottom,
  };
  const body = [tub(CX, t.top, t.bottom + t.base, t.wTop + t.wall, t.wBot + t.wall, t.r + t.wall * 0.6), ...(extra.body ?? [])];
  return {
    body: body.join(" "),
    interior: tub(CX, t.top, t.bottom, t.wTop, t.wBot, t.r),
    levelY: (f) => levelAt(inner, f),
    inlet: { x: CX, y: t.top },
    accessory: extra.accessory,
    inner,
    scaleX: extra.scaleX ?? inner.left - t.wall - 8,
    cover: extra.cover && extra.cover.length > 0 ? extra.cover.join(" ") : undefined,
    ring: extra.ring ?? RING_ABOVE,
  };
}

// ---- kaplar ----

const cup = fromTub(
  { top: 116, bottom: 202, wTop: 52, wBot: 42, r: 16, wall: 7, base: 8 },
  { body: [handle(CX + 56, 150, 21, 11), rect(CX - 74, 210, 148, 7)] },
);

const glass = fromTub({ top: 64, bottom: 200, wTop: 44, wBot: 37, r: 6, wall: 5, base: 12 });

const demitasse = fromTub(
  { top: 150, bottom: 202, wTop: 36, wBot: 28, r: 14, wall: 6, base: 6 },
  { body: [handle(CX + 38, 170, 14, 7), rect(CX - 52, 208, 104, 6)] },
);

const pitcher = fromTub(
  { top: 100, bottom: 202, wTop: 44, wBot: 50, r: 10, wall: 6, base: 8 },
  {
    body: [handle(CX + 56, 142, 23, 13)],
    // ağzın solundaki gaga; çentikler gagaya çarpmasın diye ölçek biraz solda
    cover: [poly([[CX - 50, 100], [CX - 66, 90], [CX - 62, 100], [CX - 46, 112]])],
    accessory: "pitcherSpout",
    scaleX: CX - 50 - 18,
  },
);

/** Kâğıt filtrenin ağzın üstünden taşan kenarı. */
function filterRim(top: number, w: number): string {
  return poly([[CX - w - 3, top], [CX - w + 2, top - 9], [CX + w - 2, top - 9], [CX + w + 3, top]]);
}

const v60 = fromTub(
  { top: 70, bottom: 158, wTop: 60, wBot: 10, r: 4, wall: 6, base: 8 },
  {
    // altlık ve altındaki sürahi
    body: [rect(CX - 42, 166, 84, 7), tub(CX, 180, 214, 38, 46, 14)],
    cover: [filterRim(70, 66)],
    accessory: "filterCone",
  },
);

function hourglass(cx: number, top: number, wTop: number, neckY: number, wNeck: number, bulbY: number, wBulb: number, bottom: number, wBot: number, r: number): string {
  return [
    `M${n(cx - wTop)} ${n(top)}`,
    `L${n(cx + wTop)} ${n(top)}`,
    `L${n(cx + wNeck)} ${n(neckY)}`,
    `C${n(cx + wNeck + 10)} ${n(neckY + 8)} ${n(cx + wBulb)} ${n(neckY + 22)} ${n(cx + wBulb)} ${n(bulbY)}`,
    `L${n(cx + wBot + 2)} ${n(bottom - r)}`,
    `Q${n(cx + wBot)} ${n(bottom)} ${n(cx + wBot - r)} ${n(bottom)}`,
    `L${n(cx - wBot + r)} ${n(bottom)}`,
    `Q${n(cx - wBot)} ${n(bottom)} ${n(cx - wBot - 2)} ${n(bottom - r)}`,
    `L${n(cx - wBulb)} ${n(bulbY)}`,
    `C${n(cx - wBulb)} ${n(neckY + 22)} ${n(cx - wNeck - 10)} ${n(neckY + 8)} ${n(cx - wNeck)} ${n(neckY)}`,
    "Z",
  ].join(" ");
}

const chemexInner: InnerBox = { left: CX - 56, right: CX + 56, top: 52, bottom: 204 };
const chemex: VesselGeometry = {
  body: hourglass(CX, 52, 62, 124, 16, 170, 60, 212, 52, 16),
  interior: hourglass(CX, 52, 56, 124, 10, 170, 54, 204, 46, 14),
  levelY: (f) => levelAt(chemexInner, f),
  inlet: { x: CX, y: 52 },
  accessory: "filterCone",
  inner: chemexInner,
  scaleX: CX - 62 - 8,
  ring: RING_SIDE,
  // ahşap bilezik ve filtre kenarı
  cover: [poly([[CX - 27, 112], [CX + 27, 112], [CX + 22, 140], [CX - 22, 140]]), filterRim(52, 62)].join(" "),
};

const frenchPress = fromTub(
  { top: 112, bottom: 202, wTop: 42, wBot: 42, r: 6, wall: 6, base: 6 },
  {
    body: [handle(CX + 50, 154, 25, 16), rect(CX - 52, 212, 104, 4)],
    cover: [rect(CX - 50, 102, 100, 10)],
    accessory: "plunger",
    ring: { x: CX + 46, y: 34 }, // mil ve topuz ortada
  },
);

const aeropress = fromTub(
  { top: 100, bottom: 184, wTop: 30, wBot: 30, r: 2, wall: 5, base: 2 },
  {
    // filtre kapağı ve altındaki fincan
    body: [rect(CX - 40, 184, 80, 8), tub(CX, 194, 214, 46, 40, 8)],
    cover: [rect(CX - 41, 94, 82, 6)],
    accessory: "plunger",
    ring: RING_SIDE, // yukarıdaki piston geniş
  },
);

const mokaInner: InnerBox = { left: CX - 40, right: CX + 40, top: 66, bottom: 128 };
const moka: VesselGeometry = {
  body: [
    tub(CX, 66, 134, 46, 38, 4),
    rect(CX - 32, 132, 64, 10),
    poly([[CX - 38, 140], [CX + 38, 140], [CX + 50, 212], [CX - 50, 212]]),
    poly([[CX + 42, 74], [CX + 84, 80], [CX + 82, 96], [CX + 40, 92]]),
  ].join(" "),
  interior: tub(CX, 66, 128, 40, 32, 4),
  levelY: (f) => levelAt(mokaInner, f),
  inlet: { x: CX, y: 66 },
  inner: mokaInner,
  scaleX: CX - 46 - 8,
  ring: RING_SIDE,
  // kapak ve topuz
  cover: [poly([[CX - 46, 66], [CX - 30, 56], [CX + 30, 56], [CX + 46, 66]]), circle(CX, 52, 6)].join(" "),
};

const cezve = fromTub(
  { top: 122, bottom: 202, wTop: 34, wBot: 46, r: 10, wall: 6, base: 8 },
  {
    // ağız kenarı ve uzun sap
    body: [
      poly([[CX - 44, 116], [CX + 44, 116], [CX + 40, 124], [CX - 40, 124]]),
      poly([[CX + 36, 124], [CX + 96, 104], [CX + 99, 112], [CX + 39, 134]]),
    ],
  },
);

const grinder = fromTub(
  { top: 146, bottom: 202, wTop: 38, wBot: 38, r: 8, wall: 6, base: 8 },
  {
    // hazne ve gövde boynu
    body: [poly([[CX - 36, 96], [CX + 36, 96], [CX + 30, 138], [CX - 30, 138]]), rect(CX - 26, 136, 52, 12)],
    // kolun mili
    cover: [rect(CX - 3, 70, 6, 28)],
    accessory: "grinderCrank",
  },
);

const machine = fromTub(
  { top: 160, bottom: 202, wTop: 30, wBot: 24, r: 12, wall: 6, base: 6 },
  {
    body: [handle(CX + 33, 178, 13, 7), rect(CX - 68, 210, 136, 8)],
    cover: [
      rect(CX - 74, 6, 148, 14), // makinenin üst gövdesi
      rect(CX - 44, 20, 88, 22), // grup başlığı
      poly([[CX - 36, 42], [CX + 36, 42], [CX + 30, 60], [CX - 30, 60]]), // portafiltre
      poly([[CX + 30, 46], [CX + 94, 52], [CX + 94, 60], [CX + 28, 56]]), // portafiltre sapı
      rect(CX - 5, 60, 10, MACHINE_SPOUT_Y - 60), // ağız
    ],
    accessory: "machineHead",
    ring: RING_SIDE,
  },
);

// Blender: yukarı açılan hazne, yakası ve motor gövdesi; sap sağda.
const blender = fromTub(
  { top: 64, bottom: 168, wTop: 46, wBot: 32, r: 6, wall: 5, base: 4 },
  {
    body: [
      handle(CX + 54, 104, 20, 11),
      rect(CX - 40, 172, 80, 10),
      poly([[CX - 56, 184], [CX + 56, 184], [CX + 50, 218], [CX - 50, 218]]),
    ],
    accessory: "blades",
  },
);

// Shaker (ya da kapaklı kavanoz): uzun gövde; kapak çalkalarken ağzın üstünde.
const shaker: VesselGeometry = {
  ...fromTub({ top: 76, bottom: 200, wTop: 34, wBot: 30, r: 8, wall: 5, base: 6 }),
  lid: [poly([[CX - 41, 76], [CX - 36, 62], [CX + 36, 62], [CX + 41, 76]]), rect(CX - 14, 54, 28, 8)].join(" "),
};

// Tencere/sütlük: geniş, alçak gövde, uzun sap ve altında ocak.
const pot = fromTub(
  { top: 138, bottom: 198, wTop: 66, wBot: 62, r: 8, wall: 6, base: 6 },
  {
    body: [
      poly([[CX - 76, 132], [CX + 76, 132], [CX + 72, 140], [CX - 72, 140]]),
      rect(CX + 72, 144, 66, 9),
      rect(CX - 74, 212, 148, 6),
    ],
  },
);

// Filtre kahve makinesi: arkada gövde ve üst kol, kolun altında filtre haznesi; katmanlar cam sürahide.
const dripper = fromTub(
  { top: 140, bottom: 204, wTop: 46, wBot: 52, r: 12, wall: 5, base: 6 },
  {
    body: [
      rect(CX - 88, 36, 18, 182),
      rect(CX - 88, 36, 150, 24),
      rect(CX - 88, 210, 166, 8),
      handle(CX + 58, 168, 18, 10),
    ],
    cover: [poly([[CX - 30, 60], [CX + 30, 60], [CX + 16, 88], [CX - 16, 88]])],
    ring: RING_SIDE,
    // ölçek arka gövdenin solunda
    scaleX: CX - 88 - 8,
  },
);

/** Makinede tamp: portafiltrenin içindeki kahve tozu (sahne koordinatları). */
export const PORTAFILTER_GROUNDS = poly([[CX - 30, 45], [CX + 30, 45], [CX + 27, 57], [CX - 27, 57]]);

/** Tamper: taban, boyun ve topuz. Yerel koordinat: tabanın alt ucu y=0, ortası x=0. */
export const TAMPER = [rect(-30, -5, 60, 5), rect(-4, -14, 8, 10), circle(0, -21, 8)].join(" ");
export const TAMPER_X = CX;

/** Tamper tabanının alt ucu: piston 0'da portafiltrenin üstünde, 1'de tozu bastırmış. */
export function tamperY(piston: number): number {
  "worklet";
  return 30 + 19 * piston;
}

// ---- akış kaynakları ----

/** Noktaları (ağız ucuna göre) döndürür, ölçekler ve ağza taşır. */
function place(points: [number, number][], angle: number, k: number, at: { x: number; y: number }): [number, number][] {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return points.map(([x, y]) => [at.x + k * (x * cos - y * sin), at.y + k * (x * sin + y * cos)]);
}

/** Döküş açısıyla eğilmiş süt sürahisi; ağız ucu `at`ta, gövde sol üstte. */
function pitcherSource(at: { x: number; y: number }): string {
  const k = Math.min(1, (at.y - 2) / 46); // alçak tavanlı kaplarda (chemex) küçülür
  const angle = (72 * Math.PI) / 180;
  const body = place(
    [[0, 0], [-9, 10], [-8, 38], [-12, 42], [-40, 42], [-44, 38], [-42, 6], [-12, 4]],
    angle,
    k,
    at,
  );
  const [[hx, hy]] = place([[-46, 22]], angle, k, at);
  return `${poly(body)} ${handle(hx, hy, 8 * k, 4 * k)}`;
}

/** Kuğu boyunlu su ısıtıcısı: gövde sol üstte, ince boyun ağız ucuna iner. */
function kettleSource(at: { x: number; y: number }): string {
  const k = Math.min(1, (at.y - 2) / 54);
  const p = (x: number, y: number) => `${n(at.x + k * x)} ${n(at.y + k * y)}`;
  const body = poly(
    ([[-40, -12], [-42, -40], [-48, -46], [-74, -46], [-80, -40], [-82, -12]] as [number, number][]).map(
      ([x, y]) => [at.x + k * x, at.y + k * y] as [number, number],
    ),
  );
  const lid = rect(at.x + k * -65, at.y + k * -52, 8 * k, 6 * k);
  const neck = `M${p(-41, -24)} Q${p(-12, -26)} ${p(2, -1)} L${p(-1, 1)} Q${p(-14, -19)} ${p(-41, -17)} Z`;
  return `${body} ${lid} ${neck} ${handle(at.x + k * -86, at.y + k * -30, 10 * k, 5 * k)}`;
}

export interface StreamSource {
  /** Akışın başladığı nokta. */
  spout: { x: number; y: number };
  /** Kabın üstünde `vessel` tonunda çizilen kaynak (makinede başlık zaten `cover`da). */
  shape?: string;
}

/**
 * Akışlı tiplerin kaynağı. Makinede başlığın ağzı; dökmede eğik sürahi,
 * bloom'da su ısıtıcısı. Ağız ucu kabın ağzının `SOURCE_GAP` üstündedir:
 * akışın çoğu kabın tonu üzerinde akar (açık temada süt `surface` üzerinde
 * görünmez). Akışsız tiplerde null.
 */
export function streamSource(type: string, v: VesselGeometry): StreamSource | null {
  if (type !== "pour" && type !== "bloom" && type !== "extract") return null;
  if (v.accessory === "machineHead") return { spout: { x: v.inlet.x, y: MACHINE_SPOUT_Y } };
  const spout = { x: v.inlet.x, y: v.inlet.y - SOURCE_GAP };
  if (type === "extract") return { spout };
  return { spout, shape: type === "bloom" ? kettleSource(spout) : pitcherSource(spout) };
}

export const VESSELS: Record<VesselId, VesselGeometry> = {
  cup,
  glass,
  demitasse,
  pitcher,
  v60,
  chemex,
  frenchPress,
  aeropress,
  moka,
  cezve,
  grinder,
  machine,
  blender,
  shaker,
  pot,
  dripper,
};

/** Bilinmeyen kap `cup`a düşer. */
export function vesselOf(id: string): VesselGeometry {
  return Object.prototype.hasOwnProperty.call(VESSELS, id) ? VESSELS[id as VesselId] : VESSELS.cup;
}
