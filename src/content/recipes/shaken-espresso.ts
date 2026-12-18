// Çalkalanmış Buzlu Espresso (içerik 2. grup). Değerler tarif-kaynaklari.md §14 K1'den (kullanıcı onaylı, 2026-12-10):
// çift shot ya da ~60 ml moka kahvesi, sıcakken 2 çay kaşığı şeker (ya da 15–20 ml şurup), shaker'ın yarısı buz,
// 30 sn çalkala, köpüğü ve buzuyla bardağa, üstüne ~80 ml soğuk süt. Shaker isteğe bağlı (kavanoz).
import type { LiquidId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";
import { doubleShot, mokaBrew, mokaPour } from "./steps";

const INTO = { tr: "Bir fincana", en: "into a cup" };

/** Kahvenin yönteme göre adı ve sahnedeki katmanı. */
interface Coffee {
  liquid: LiquidId;
  /** "Sıcak espressoya" */
  hot: LocalizedText;
  /** "espressoyu" */
  it: LocalizedText;
}
const ESPRESSO: Coffee = { liquid: "espresso", hot: { tr: "Sıcak espressoya", en: "the hot espresso" }, it: { tr: "espressoyu", en: "espresso" } };
const MOKA: Coffee = { liquid: "brewedCoffee", hot: { tr: "Sıcak kahveye", en: "the hot coffee" }, it: { tr: "kahveyi", en: "coffee" } };

/** Aromanın tatlandırıcısı: malzeme satırı ve sıcak kahveye ekleme adımı. */
interface Sweetener {
  ingredient: Method["ingredients"][number];
  step(coffee: Coffee): Step;
}

const DISSOLVE_TIP = { tr: "Şeker soğuk kahvede erimez; sıcakken ekle.", en: "Sugar won't dissolve in cold coffee; add it while it's hot." };

const sugar = (itemId: string, name: LocalizedText): Sweetener => ({
  ingredient: { itemId, amount: { tr: "2 çay kaşığı", en: "2 teaspoons" } },
  step: (c) => ({
    text: { tr: `${c.hot.tr} 2 çay kaşığı ${name.tr} ekle ve eriyene kadar karıştır.`, en: `Add 2 teaspoons of ${name.en} to ${c.hot.en} and stir until it dissolves.` },
    animation: { type: "stir", vessel: "cup", params: { base: [c.liquid] } },
    tip: DISSOLVE_TIP,
  }),
});

const CLASSIC = sugar("seker", { tr: "şeker", en: "sugar" });
const BROWN = sugar("esmer-seker", { tr: "esmer şeker", en: "brown sugar" });
const VANILLA: Sweetener = {
  ingredient: { itemId: "vanilya-surubu", amount: { tr: "15–20 ml", en: "15–20 ml" } },
  step: (c) => ({
    text: { tr: `${c.hot.tr} 15–20 ml vanilya şurubu ekle ve karıştır.`, en: `Add 15–20 ml of vanilla syrup to ${c.hot.en} and stir.` },
    animation: { type: "stir", vessel: "cup", params: { base: [c.liquid, "syrup"] } },
  }),
};

/** Tatlandırılmış kahveden sonrası: shaker, çalkalama, bardak, süt. */
function shakeSteps(c: Coffee): Step[] {
  return [
    {
      text: { tr: `Shaker'ı yarısına kadar buzla doldur, ${c.it.tr} üstüne dök.`, en: `Fill the shaker halfway with ice and pour the ${c.it.en} over it.` },
      animation: { type: "pour", vessel: "shaker", params: { liquid: c.liquid, base: ["ice"] } },
    },
    {
      text: { tr: "Kapağı kapat ve 30 saniye kuvvetle çalkala.", en: "Close the lid and shake hard for 30 seconds." },
      animation: { type: "shake", vessel: "shaker", params: { base: ["ice", c.liquid] } },
      timerSec: 30,
      tip: {
        tr: "Çalkalamak kahveyi hızla soğutur ve üstte açık renkli bir köpük oluşturur. Shaker'ın yoksa kapaklı bir kavanoz kullan.",
        en: "Shaking chills the coffee fast and builds a light-colored foam on top. No shaker? Use a lidded jar.",
      },
    },
    {
      text: { tr: "Köpüğü ve buzuyla birlikte 350 ml'lik bir bardağa dök.", en: "Pour it, foam and ice included, into a 350 ml glass." },
      animation: { type: "pour", vessel: "glass", params: { liquid: "foam", base: ["ice", c.liquid] } },
    },
    {
      text: { tr: "Üstüne yaklaşık 80 ml soğuk süt dök.", en: "Top with about 80 ml of cold milk." },
      // Süt köpüğün altına iner (ipucu).
      animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 80, base: ["ice", c.liquid, "foam"], under: true } },
      tip: { tr: "Süt köpüğün altına yavaşça karışır; istersen içmeden önce karıştır.", en: "The milk slowly blends in under the foam; stir before drinking if you like." },
    },
  ];
}

const ICE = { itemId: "buz", amount: { tr: "shaker'ın yarısı", en: "half a shaker" } };
const MILK = { itemId: "sut", amount: { tr: "yaklaşık 80 ml (soğuk)", en: "about 80 ml (cold)" } };

function makine(s: Sweetener): Required<Pick<Method, "ingredients" | "steps">> {
  return {
    ingredients: [{ itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } }, s.ingredient, ICE, MILK],
    steps: [...doubleShot(INTO), s.step(ESPRESSO), ...shakeSteps(ESPRESSO)],
  };
}

function moka(s: Sweetener): Required<Pick<Method, "ingredients" | "steps">> {
  return {
    ingredients: [
      { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
      { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
      s.ingredient,
      ICE,
      MILK,
    ],
    steps: [...mokaBrew(), mokaPour(INTO, "cup"), s.step(MOKA), ...shakeSteps(MOKA)],
  };
}

const aroma = (id: string, label: LocalizedText, s: Sweetener): Aroma => ({
  id,
  label,
  methods: { makine: makine(s), moka: moka(s) },
});

export const shakenEspresso: Recipe = {
  id: "shaken-espresso",
  name: { tr: "Çalkalanmış Buzlu Espresso", en: "Iced Shaken Espresso" },
  description: { tr: "Sıcakken tatlandırılan espresso buzla çalkalanır; hem soğur hem köpürür.", en: "Sweetened hot espresso shaken with ice until cold and foamy." },
  photo: require("../../../assets/photos/shaken-espresso.webp"),
  category: "kahve",
  tags: ["soguk", "tatli"],
  profile: { strength: 2, sweetness: 2, milkiness: 1 },
  servingMl: 200,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "shaker", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ...makine(CLASSIC),
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "shaker", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ...moka(CLASSIC),
    },
  ],
  // Klasik taban (ilk aroma); diğerleri her yöntemde yazılı.
  aromas: [
    { id: "klasik", label: { tr: "Klasik", en: "Classic" } },
    aroma("esmer-seker", { tr: "Esmer şeker", en: "Brown sugar" }, BROWN),
    aroma("vanilya", { tr: "Vanilya", en: "Vanilla" }, VANILLA),
  ],
};
