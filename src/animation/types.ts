export const ANIMATION_TYPES = [
  "pour",
  "extract",
  "froth",
  "steam",
  "grind",
  "bloom",
  "stir",
  "ice",
  "drizzle",
  "press",
  "timer",
  "blend",
  "shake",
  "whisk",
  "squeeze",
] as const;

export const VESSEL_IDS = [
  "cup",
  "glass",
  "demitasse",
  "pitcher",
  "v60",
  "chemex",
  "frenchPress",
  "aeropress",
  "moka",
  "cezve",
  "grinder",
  "machine",
  // Katalog genişlemesi: blender haznesi, shaker (kavanoz da), tencere/sütlük, filtre kahve makinesi.
  "blender",
  "shaker",
  "pot",
  "dripper",
] as const;

export type AnimationType = (typeof ANIMATION_TYPES)[number];
export type VesselId = (typeof VESSEL_IDS)[number];

export const LIQUID_IDS = [
  "espresso",
  "crema",
  "milk",
  "foam",
  "water",
  "ice",
  "syrup",
  "chocolate",
  "brewedCoffee",
  "grounds",
  "matcha",
  "tea",
  "fruit",
  "lemonade",
] as const;

export type LiquidId = (typeof LIQUID_IDS)[number];

export type AnimationSpec =
  | {
      type: "pour";
      vessel: VesselId;
      params: {
        liquid: LiquidId;
        amount?: number;
        base?: LiquidId[];
        /** Soğuk ya da oda sıcaklığında: buhar yok (tabanda buz varsa kendiliğinden soğuk sayılır). */
        cold?: true;
        /** Sıvı son taban katmanının altına iner (köpüğün altına dökülen kahve). */
        under?: true;
      };
    }
  | { type: "extract"; vessel: VesselId; params?: { amount?: number } }
  | { type: "froth"; vessel: VesselId; params?: { amount?: number } }
  | { type: "grind"; vessel: VesselId; params?: { amount?: number } }
  | { type: "bloom"; vessel: VesselId; params?: { amount?: number } }
  | { type: "ice"; vessel: VesselId; params?: { base?: LiquidId[] } }
  | { type: "steam"; vessel: VesselId; params?: { base?: LiquidId[] } }
  | { type: "stir"; vessel: VesselId; params?: { base?: LiquidId[] } }
  | { type: "drizzle"; vessel: VesselId; params: { liquid: "syrup" | "chocolate"; base?: LiquidId[] } }
  | { type: "press"; vessel: VesselId; params?: { base?: LiquidId[] } }
  | {
      type: "timer";
      vessel: VesselId;
      /** `still`: sayaçsız, durağan sahne (süzülme, saatlik bekleme, boş kap); adımda timerSec olmaz. */
      params?: { base?: LiquidId[]; still?: true };
    }
  /** Blender: `base` karışır, sonunda tek `result` katmanı kalır. */
  | { type: "blend"; vessel: VesselId; params: { base: LiquidId[]; result: LiquidId; amount?: number } }
  /** Çalkalama: kap salınır, katmanlar karışır, üstte ince köpük. */
  | { type: "shake"; vessel: VesselId; params?: { base?: LiquidId[] } }
  /** Çırpma (mikser ya da tel): katmanlar karışır; `foam` ile üstte köpük kabarır. */
  | { type: "whisk"; vessel: VesselId; params?: { base?: LiquidId[]; foam?: true } }
  /** Sıkma ya da ezme: alet iner kalkar, `liquid` katmanı büyür (limon, nane). */
  | { type: "squeeze"; vessel: VesselId; params: { liquid: LiquidId; amount?: number; base?: LiquidId[] } };

export type CounterUnit = "ml" | "g" | "s";

export const COUNTER_UNIT: Partial<Record<AnimationType, CounterUnit>> = {
  pour: "ml",
  froth: "ml",
  bloom: "ml",
  extract: "g",
  grind: "g",
  timer: "s",
  blend: "ml",
  squeeze: "ml",
};

export interface SceneState {
  vessel: VesselId;
  layers: { liquid: LiquidId; from: number; to: number }[]; // 0..1, kabın iç yüksekliğine göre, alttan üste
  stream?: { liquid: LiquidId; width: number; fromY: number; toY: number; x: number };
  steam?: number; // 0..1 yoğunluk
  spoon?: number; // açı (radyan)
  cubes?: { x: number; y: number; r: number }[];
  drizzle?: number; // 0..1 çizilen sos çizgisi oranı
  piston?: number; // 0..1 (0 üst, 1 alt)
  ring?: number; // 0..1 zamanlayıcı halkası
  spin?: number; // değirmen dönüş açısı
  bubbles?: number; // 0..1
  blend?: number; // 0..1 katman sınırlarının yumuşaması (stir)
  tilt?: number; // radyan, kabın tamamının salınımı (shake)
  counter?: { value: number; unit: CounterUnit };
}
