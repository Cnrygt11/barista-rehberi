// Buzlu Chai Latte (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D4'ten (kullanıcı onaylı, 2026-12-18):
// konsantre: 150 ml su D3'ün baharatlarıyla kaynatılır, 2 çay kaşığı çay (iki kat) 5 dk demlenir, süzülür, sıcakken
// 2 çay kaşığı şeker, oda sıcaklığına soğutulur; ~350 ml buzlu bardağa ~120 ml konsantre + 120 ml soğuk süt.
// Vanilya: şeker yerine bardağın dibine 15 ml vanilya şurubu.
import type { LiquidId } from "../../animation/types";
import type { Method, Recipe, Step } from "../types";
import { PLAIN, putStep, stirBeforeDrinkingTip } from "./aromas";
import { CHAI_SPICES, CRUSH_SPICES_STEP, STEEP_TIP } from "./chai-latte";

const BASE_INGREDIENTS: Method["ingredients"] = [
  { itemId: "su", amount: { tr: "150 ml", en: "150 ml" } },
  { itemId: "siyah-cay", amount: { tr: "2 çay kaşığı (ya da 2 poşet)", en: "2 teaspoons (or 2 tea bags)" } },
  ...CHAI_SPICES,
  { itemId: "sut", amount: { tr: "120 ml (soğuk)", en: "120 ml (cold)" } },
  { itemId: "buz", amount: { tr: "bardağı dolduracak kadar", en: "enough to fill the glass" } },
];

function steps(vanilla: boolean): Step[] {
  const below: LiquidId[] = vanilla ? ["syrup"] : [];
  const strain: Step = vanilla
    ? {
        text: { tr: "Süzgeçten bir sürahiye süz.", en: "Strain it into a jug." },
        animation: { type: "pour", vessel: "pitcher", params: { liquid: "tea" } },
      }
    : {
        text: { tr: "Süzgeçten bir sürahiye süz ve sıcakken 2 çay kaşığı şekeri erit.", en: "Strain it into a jug and dissolve 2 teaspoons of sugar in it while it's hot." },
        animation: { type: "stir", vessel: "pitcher", params: { base: ["tea"] } },
      };
  const glass = vanilla
    ? { tr: "Bardağı buzla doldur ve yaklaşık 120 ml chai'yi buzun üstüne dök.", en: "Fill the glass with ice and pour about 120 ml of the chai over it." }
    : { tr: "350 ml'lik bir bardağı buzla doldur ve yaklaşık 120 ml chai'yi buzun üstüne dök.", en: "Fill a 350 ml glass with ice and pour about 120 ml of the chai over it." };
  return [
    CRUSH_SPICES_STEP,
    {
      text: {
        tr: "Ezilen baharatları ve ¼ çay kaşığı zencefili 150 ml suyla tencerede kaynat, sonra ocaktan al.",
        en: "Bring the crushed spices and ¼ teaspoon of ginger to the boil with 150 ml of water in a pot, then take it off the heat.",
      },
      animation: { type: "steam", vessel: "pot", params: { base: ["water"] } },
    },
    {
      text: { tr: "2 çay kaşığı çayı ekle ve 5 dakika demle.", en: "Add 2 teaspoons of tea and steep for 5 minutes." },
      animation: { type: "timer", vessel: "pot", params: { base: ["tea"] } },
      timerSec: 300,
      tip: {
        tr: `Buz eriyip sulandıracağı için çay iki kat konur. ${STEEP_TIP.tr}`,
        en: `The tea is doubled because the melting ice will dilute it. ${STEEP_TIP.en}`,
      },
    },
    strain,
    {
      text: { tr: "Oda sıcaklığına soğumaya bırak.", en: "Let it cool to room temperature." },
      animation: { type: "timer", vessel: "pitcher", params: { base: ["tea"], still: true } },
      tip: { tr: "Acelen varsa buzdolabında yaklaşık 20 dakikada soğur.", en: "In a hurry? It cools in about 20 minutes in the fridge." },
    },
    ...(vanilla
      ? [putStep({ tr: "350 ml'lik bir bardağın dibine 15 ml vanilya şurubu koy.", en: "Put 15 ml of vanilla syrup in the bottom of a 350 ml glass." }, "glass", "syrup", 15)]
      : []),
    {
      text: glass,
      animation: { type: "pour", vessel: "glass", params: { liquid: "tea", amount: 120, base: [...below, "ice"] } },
    },
    {
      text: { tr: "Üstüne 120 ml soğuk süt dök ve karıştır.", en: "Top with 120 ml of cold milk and stir." },
      animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 120, base: [...below, "ice", "tea"], cold: true } },
      ...(vanilla ? { tip: stirBeforeDrinkingTip({ tr: "şurup", en: "syrup" }) } : {}),
    },
  ];
}

export const icedChaiLatte: Recipe = {
  id: "iced-chai-latte",
  name: { tr: "Buzlu Chai Latte", en: "Iced Chai Latte" },
  description: { tr: "Koyu demlenmiş baharatlı çay, buz ve soğuk süt.", en: "Strongly brewed spiced tea over ice with cold milk." },
  photo: require("../../../assets/photos/iced-chai-latte.webp"),
  category: "diger",
  tags: ["sutlu", "tatli", "soguk"],
  profile: { strength: 0, sweetness: 2, milkiness: 2 },
  servingMl: 300,
  methods: [
    {
      id: "tencere",
      label: { tr: "Tencerede", en: "In a pot" },
      equipment: [{ itemId: "havan", optional: true }, { itemId: "bardak" }],
      ingredients: [...BASE_INGREDIENTS, { itemId: "seker", amount: { tr: "2 çay kaşığı", en: "2 teaspoons" } }],
      steps: steps(false),
    },
  ],
  aromas: [
    PLAIN,
    {
      id: "vanilya",
      label: { tr: "Vanilya", en: "Vanilla" },
      methods: { tencere: { ingredients: [...BASE_INGREDIENTS, { itemId: "vanilya-surubu", amount: { tr: "15 ml", en: "15 ml" } }], steps: steps(true) } },
    },
  ],
};
