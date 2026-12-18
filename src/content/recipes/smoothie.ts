// Smoothie (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D8'den (kullanıcı onaylı, 2026-12-18):
// önce sıvı, sonra yoğurt ve meyve, donmuş meyve en üste; ~45 sn çek; koyuysa bir yudum su.
// Çilek-muz: 130 g çilek + 1 küçük muz + 100 g yoğurt + 100 ml portakal ya da elma suyu.
// Orman meyvesi: 150 g donmuş + 1 küçük muz + 100 g yoğurt + 100 ml elma suyu (+ isteğe göre 1 çay kaşığı bal).
// Mango: 130 g mango + 100 g yoğurt + 100 ml portakal suyu.
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";

const YOGURT = { itemId: "yogurt", amount: { tr: "100 g", en: "100 g" } };
const BANANA = { itemId: "muz", amount: { tr: "1 küçük", en: "1 small" } };

const YOGURT_TIP: LocalizedText = {
  tr: "Sıvıyı önce koy, donmuş meyveyi en üste; bıçak rahat döner. Yağsız yoğurt kumlu bir doku verir, tam ya da az yağlı kullan.",
  en: "Liquid goes in first and frozen fruit on top, so the blade turns freely. Fat-free yogurt gives a gritty texture; use whole or low-fat.",
};

function steps(prep: Step, fill: LocalizedText): Step[] {
  return [
    prep,
    {
      text: fill,
      // Birkaç malzeme birlikte konur: sayaç yok.
      animation: { type: "pour", vessel: "blender", params: { liquid: "fruit", base: ["water", "milk"], cold: true } },
      tip: YOGURT_TIP,
    },
    {
      text: { tr: "Kısık hızda başla, yüksek hıza geç ve yaklaşık 45 saniye pürüzsüz olana kadar çek.", en: "Start on low, switch to high and blend for about 45 seconds, until smooth." },
      animation: { type: "blend", vessel: "blender", params: { base: ["water", "milk", "fruit"], result: "fruit" } },
      timerSec: 45,
    },
    {
      text: { tr: "Koyuysa bir yudum su ekleyip birkaç saniye daha çek.", en: "If it's too thick, add a splash of water and blend for a few more seconds." },
      animation: { type: "pour", vessel: "blender", params: { liquid: "water", base: ["fruit"], cold: true } },
    },
    {
      text: { tr: "Bardağa dök ve hemen servis et.", en: "Pour into a glass and serve straight away." },
      animation: { type: "pour", vessel: "glass", params: { liquid: "fruit", cold: true } },
    },
  ];
}

const prepStep = (text: LocalizedText, tip?: LocalizedText): Step => ({
  text,
  animation: { type: "pour", vessel: "cup", params: { liquid: "fruit", cold: true } },
  ...(tip ? { tip } : {}),
});

const STRAWBERRY_BANANA: Required<Pick<Method, "ingredients" | "steps">> = {
  ingredients: [
    { itemId: "cilek", amount: { tr: "130 g (yaklaşık 7 tane)", en: "130 g (about 7)" } },
    BANANA,
    YOGURT,
    { itemId: "meyve-suyu", amount: { tr: "100 ml (portakal ya da elma)", en: "100 ml (orange or apple)" } },
  ],
  steps: steps(
    prepStep(
      { tr: "Çileklerin sapını al, muzu dilimle.", en: "Hull the strawberries and slice the banana." },
      { tr: "Olgun muz smoothie'yi şekersiz tatlandırır.", en: "A ripe banana sweetens the smoothie without sugar." },
    ),
    {
      tr: "Blendere önce 100 ml meyve suyunu, sonra 100 g yoğurdu ve meyveleri koy.",
      en: "Put 100 ml of fruit juice in the blender first, then 100 g of yogurt and the fruit.",
    },
  ),
};

const BERRIES: Aroma = {
  id: "orman-meyvesi",
  label: { tr: "Orman meyvesi", en: "Mixed berries" },
  methods: {
    blender: {
      ingredients: [
        { itemId: "orman-meyvesi", amount: { tr: "150 g (donmuş)", en: "150 g (frozen)" } },
        BANANA,
        YOGURT,
        { itemId: "meyve-suyu", amount: { tr: "100 ml (elma)", en: "100 ml (apple)" } },
        { itemId: "bal", amount: { tr: "1 çay kaşığı", en: "1 teaspoon" }, optional: true },
      ],
      steps: steps(prepStep({ tr: "Muzu dilimle.", en: "Slice the banana." }), {
        tr: "Blendere önce 100 ml elma suyunu, sonra 100 g yoğurdu, muzu ve en üste 150 g donmuş orman meyvesini koy; istersen 1 çay kaşığı bal ekle.",
        en: "Put 100 ml of apple juice in the blender first, then 100 g of yogurt, the banana and 150 g of frozen berries on top; add 1 teaspoon of honey if you like.",
      }),
    },
  },
};

const MANGO: Aroma = {
  id: "mango",
  label: { tr: "Mango", en: "Mango" },
  methods: {
    blender: {
      ingredients: [
        { itemId: "mango", amount: { tr: "130 g (taze ya da donmuş)", en: "130 g (fresh or frozen)" } },
        YOGURT,
        { itemId: "meyve-suyu", amount: { tr: "100 ml (portakal)", en: "100 ml (orange)" } },
      ],
      steps: steps(
        prepStep({ tr: "Mangoyu soyup küp küp doğra.", en: "Peel the mango and cut it into cubes." }, { tr: "Donmuş mango küpleri de olur.", en: "Frozen mango cubes work too." }),
        { tr: "Blendere önce 100 ml portakal suyunu, sonra 100 g yoğurdu ve 130 g mangoyu koy.", en: "Put 100 ml of orange juice in the blender first, then 100 g of yogurt and 130 g of mango." },
      ),
    },
  },
};

export const smoothie: Recipe = {
  id: "smoothie",
  name: { tr: "Smoothie", en: "Smoothie" },
  description: { tr: "Meyve, yoğurt ve meyve suyu; kıvamı sıvıyla ayarlanır.", en: "Fruit, yogurt and fruit juice; the liquid sets the texture." },
  photo: require("../../../assets/photos/smoothie.webp"),
  category: "diger",
  tags: ["soguk", "meyveli"],
  profile: { strength: 0, sweetness: 1, milkiness: 1 },
  servingMl: 300,
  methods: [
    {
      id: "blender",
      label: { tr: "Blenderda", en: "In a blender" },
      equipment: [{ itemId: "blender" }, { itemId: "bardak" }],
      ...STRAWBERRY_BANANA,
    },
  ],
  aromas: [{ id: "cilek-muz", label: { tr: "Çilek-muz", en: "Strawberry-banana" } }, BERRIES, MANGO],
};
