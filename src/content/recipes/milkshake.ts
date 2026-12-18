// Milkshake (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D7'den (kullanıcı onaylı, 2026-12-18):
// 240 ml (~135 g) vanilyalı dondurma + 60 ml soğuk süt (4:1); dondurma 10–15 dk yumuşatılır; önce süt, yalnızca pürüzsüz
// olana dek çekilir; buz yok. Çikolata +20 ml sos, Çilek +100 g çilek, Muz +1 küçük olgun muz.
import type { LiquidId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";

const BASE_INGREDIENTS: Method["ingredients"] = [
  { itemId: "dondurma", amount: { tr: "240 ml (1 su bardağı, yaklaşık 135 g)", en: "240 ml (1 cup, about 135 g)" } },
  { itemId: "sut", amount: { tr: "60 ml (soğuk)", en: "60 ml (cold)" } },
];

/** Aromanın blendere eklenen malzemesi. */
interface Extra {
  ingredient: Method["ingredients"][number];
  /** Cümle içinde: "20 ml çikolata sosunu" */
  put: LocalizedText;
  liquid: LiquidId;
}

function steps(e?: Extra): Step[] {
  const fill: Step = e
    ? {
        text: { tr: `Blendere önce 60 ml sütü, sonra dondurmayı ve ${e.put.tr} koy.`, en: `Put 60 ml of milk in the blender first, then the ice cream and ${e.put.en}.` },
        // Birkaç malzeme birlikte konur: sayaç yok.
        animation: { type: "pour", vessel: "blender", params: { liquid: e.liquid, base: ["milk", "foam"], cold: true } },
      }
    : {
        text: { tr: "Blendere önce 60 ml sütü, sonra dondurmayı koy.", en: "Put 60 ml of milk in the blender first, then the ice cream." },
        animation: { type: "pour", vessel: "blender", params: { liquid: "milk", amount: 60, cold: true } },
      };
  return [
    {
      text: { tr: "Bardağı dondurucuya koy; dondurmayı 10–15 dakika tezgâhta yumuşat.", en: "Put the glass in the freezer; let the ice cream soften on the counter for 10–15 minutes." },
      animation: { type: "timer", vessel: "glass", params: { base: [] } },
      timerSec: 600,
      tip: { tr: "Dondurma yumuşamalı ama akışkan olmamalı; erirse shake sulanır.", en: "The ice cream should soften but not turn runny; if it melts, the shake gets thin." },
    },
    fill,
    {
      text: { tr: "Yalnızca pürüzsüz olana kadar çek.", en: "Blend just until smooth." },
      animation: { type: "blend", vessel: "blender", params: { base: e ? ["milk", "foam", e.liquid] : ["milk", "foam"], result: e?.liquid === "fruit" ? "fruit" : e?.liquid === "chocolate" ? "chocolate" : "foam" } },
      tip: { tr: "Fazla çekersen shake incelir. Buz koyma, sulandırır.", en: "Blend too long and the shake turns thin. Don't add ice; it waters it down." },
    },
    {
      text: { tr: "Soğuk bardağa dök ve hemen servis et.", en: "Pour into the chilled glass and serve straight away." },
      animation: { type: "pour", vessel: "glass", params: { liquid: e?.liquid === "fruit" ? "fruit" : e?.liquid === "chocolate" ? "chocolate" : "foam", cold: true } },
    },
  ];
}

const aroma = (id: string, label: LocalizedText, e: Extra): Aroma => ({
  id,
  label,
  methods: { blender: { ingredients: [...BASE_INGREDIENTS, e.ingredient], steps: steps(e) } },
});

export const milkshake: Recipe = {
  id: "milkshake",
  name: { tr: "Milkshake", en: "Milkshake" },
  description: { tr: "Yumuşatılmış dondurma ve biraz süt, blenderda koyu ve pürüzsüz.", en: "Softened ice cream and a little milk, blended thick and smooth." },
  photo: require("../../../assets/photos/milkshake.webp"),
  category: "diger",
  tags: ["sutlu", "tatli", "soguk"],
  profile: { strength: 0, sweetness: 3, milkiness: 3 },
  servingMl: 250,
  methods: [
    {
      id: "blender",
      label: { tr: "Blenderda", en: "In a blender" },
      equipment: [{ itemId: "blender" }, { itemId: "bardak" }],
      ingredients: BASE_INGREDIENTS,
      steps: steps(),
    },
  ],
  // Sade yok (aday listesi): ilk aroma Vanilya, taban.
  aromas: [
    { id: "vanilya", label: { tr: "Vanilya", en: "Vanilla" } },
    aroma("cikolata", { tr: "Çikolata", en: "Chocolate" }, {
      ingredient: { itemId: "cikolata-sosu", amount: { tr: "20 ml", en: "20 ml" } },
      put: { tr: "20 ml çikolata sosunu", en: "20 ml of chocolate sauce" },
      liquid: "chocolate",
    }),
    aroma("cilek", { tr: "Çilek", en: "Strawberry" }, {
      ingredient: { itemId: "cilek", amount: { tr: "yaklaşık 100 g (5–6 tane)", en: "about 100 g (5–6)" } },
      put: { tr: "sapları alınmış 100 g çileği", en: "100 g of hulled strawberries" },
      liquid: "fruit",
    }),
    aroma("muz", { tr: "Muz", en: "Banana" }, {
      ingredient: { itemId: "muz", amount: { tr: "1 küçük (olgun)", en: "1 small (ripe)" } },
      put: { tr: "dilimlenmiş 1 küçük olgun muzu", en: "1 small ripe banana, sliced" },
      liquid: "fruit",
    }),
  ],
};
