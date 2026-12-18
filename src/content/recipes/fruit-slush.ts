// Frozen (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D9'dan (kullanıcı onaylı, 2026-12-18):
// meyvenin yarısı tepside tek kat 4–6 sa dondurulur; blendere 2 çay kaşığı limon suyu, sonra taze ve donmuş meyve;
// kısa kısa çekilir, karla karışık kıvamda durulur; buz yok; dönmezse 1–2 yemek kaşığı su. 250 g meyve.
// Mango tamamen donmuş olabilir; orman meyvesi donmuş satılır (+1 çay kaşığı bal); karpuza su eklenmez.
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";

const LEMON = { itemId: "limon", amount: { tr: "2 çay kaşığı suyu", en: "2 teaspoons of juice" } };
const WATER = { itemId: "su", amount: { tr: "gerekirse 1–2 yemek kaşığı (soğuk)", en: "1–2 tablespoons if needed (cold)" } };

const freezeStep = (text: LocalizedText, tip?: LocalizedText): Step => ({
  text,
  // Saatlik ön hazırlık: sayaçsız, durağan.
  animation: { type: "timer", vessel: "cup", params: { base: ["fruit"], still: true } },
  ...(tip ? { tip } : {}),
});

const FROZEN_TIP: LocalizedText = {
  tr: "Buz yerine donmuş meyve kullanılır; tadı sulanmaz, kıvamı kremamsı olur.",
  en: "Frozen fruit stands in for ice; the flavor isn't watered down and the texture turns creamy.",
};

const BLEND: Step = {
  text: { tr: "Kısa kısa çek; karla karışık bir kıvama gelince dur.", en: "Blend in short pulses; stop once it turns into a slush." },
  animation: { type: "blend", vessel: "blender", params: { base: ["lemonade", "fruit", "ice"], result: "fruit" } },
  tip: { tr: "Fazla çekersen kıvam bozulur.", en: "Blend too long and you lose the texture." },
};

const ADD_WATER: Step = {
  text: { tr: "Dönmüyorsa 1–2 yemek kaşığı soğuk su ekleyip yeniden kısa çek.", en: "If it won't turn, add 1–2 tablespoons of cold water and pulse again." },
  animation: { type: "pour", vessel: "blender", params: { liquid: "water", base: ["fruit"], cold: true } },
};

const SERVE: Step = {
  text: { tr: "Bardağa dök ve hemen servis et.", en: "Pour into a glass and serve straight away." },
  animation: { type: "pour", vessel: "glass", params: { liquid: "fruit", cold: true } },
};

const fill = (text: LocalizedText): Step => ({
  text,
  // Birkaç malzeme birlikte konur: sayaç yok.
  animation: { type: "pour", vessel: "blender", params: { liquid: "fruit", base: ["lemonade"], cold: true } },
});

const STRAWBERRY: Required<Pick<Method, "ingredients" | "steps">> = {
  ingredients: [
    { itemId: "cilek", amount: { tr: "250 g", en: "250 g" } },
    LEMON,
    { itemId: "seker", amount: { tr: "1 çay kaşığı", en: "1 teaspoon" }, optional: true },
    WATER,
  ],
  steps: [
    freezeStep(
      { tr: "Bir gün önceden: 125 g çileğin sapını al, tepside tek kat yayıp 4–6 saat dondur.", en: "The day before: hull 125 g of strawberries, spread them in a single layer on a tray and freeze for 4–6 hours." },
      FROZEN_TIP,
    ),
    fill({
      tr: "Kalan 125 g çileğin sapını al. Blendere 2 çay kaşığı limon suyunu ve istersen 1 çay kaşığı şekeri, sonra taze ve donmuş çilekleri koy.",
      en: "Hull the remaining 125 g of strawberries. Put 2 teaspoons of lemon juice and, if you like, 1 teaspoon of sugar in the blender, then the fresh and frozen strawberries.",
    }),
    BLEND,
    ADD_WATER,
    SERVE,
  ],
};

const MANGO: Aroma = {
  id: "mango",
  label: { tr: "Mango", en: "Mango" },
  sweetness: 2,
  methods: {
    blender: {
      ingredients: [{ itemId: "mango", amount: { tr: "250 g (donmuş olabilir)", en: "250 g (can be frozen)" } }, LEMON, WATER],
      steps: [
        freezeStep(
          { tr: "Bir gün önceden: mangonun yarısını küp küp doğrayıp tepside tek kat yay ve 4–6 saat dondur.", en: "The day before: cube half of the mango, spread it in a single layer on a tray and freeze for 4–6 hours." },
          { tr: "Donmuş mango aldıysan bu adımı atla; hepsi donmuş olabilir.", en: "If you bought frozen mango, skip this step; it can all be frozen." },
        ),
        fill({ tr: "Blendere 2 çay kaşığı limon suyunu, sonra mangoyu koy.", en: "Put 2 teaspoons of lemon juice in the blender, then the mango." }),
        BLEND,
        ADD_WATER,
        SERVE,
      ],
    },
  },
};

const BERRIES: Aroma = {
  id: "orman-meyvesi",
  label: { tr: "Orman meyvesi", en: "Mixed berries" },
  methods: {
    blender: {
      ingredients: [
        { itemId: "orman-meyvesi", amount: { tr: "250 g (donmuş)", en: "250 g (frozen)" } },
        LEMON,
        { itemId: "bal", amount: { tr: "1 çay kaşığı", en: "1 teaspoon" } },
        WATER,
      ],
      steps: [
        fill({
          tr: "Blendere 2 çay kaşığı limon suyunu ve 1 çay kaşığı balı, sonra 250 g donmuş orman meyvesini koy.",
          en: "Put 2 teaspoons of lemon juice and 1 teaspoon of honey in the blender, then 250 g of frozen berries.",
        }),
        { ...BLEND, tip: { tr: `${BLEND.tip!.tr} ${FROZEN_TIP.tr}`, en: `${BLEND.tip!.en} ${FROZEN_TIP.en}` } },
        ADD_WATER,
        SERVE,
      ],
    },
  },
};

const WATERMELON: Aroma = {
  id: "karpuz",
  label: { tr: "Karpuz", en: "Watermelon" },
  methods: {
    blender: {
      ingredients: [
        { itemId: "karpuz", amount: { tr: "250 g (çekirdeksiz)", en: "250 g (seedless)" } },
        LEMON,
        { itemId: "bal", amount: { tr: "1 çay kaşığı", en: "1 teaspoon" }, optional: true },
      ],
      steps: [
        freezeStep(
          { tr: "Bir gün önceden: 125 g karpuzu küp küp doğrayıp tepside tek kat yay ve 4–6 saat dondur.", en: "The day before: cube 125 g of watermelon, spread it in a single layer on a tray and freeze for 4–6 hours." },
          { tr: "Karpuz donmuş satılmaz; bu aroma yaz aylarında yapılır.", en: "Watermelon isn't sold frozen; this flavor is a summer one." },
        ),
        fill({
          tr: "Blendere 2 çay kaşığı limon suyunu, sonra kalan 125 g taze karpuzu ve donmuş karpuzu koy.",
          en: "Put 2 teaspoons of lemon juice in the blender, then the remaining 125 g of fresh watermelon and the frozen watermelon.",
        }),
        { ...BLEND, tip: { tr: "Karpuz sulu olduğu için su eklenmez. Tatlı değilse 1 çay kaşığı bal ekle.", en: "Watermelon is juicy, so no water is added. If it isn't sweet, add 1 teaspoon of honey." } },
        SERVE,
      ],
    },
  },
};

export const fruitSlush: Recipe = {
  id: "fruit-slush",
  name: { tr: "Frozen", en: "Fruit Slush" },
  description: { tr: "Buz yerine donmuş meyveyle, karla karışık kıvamda bir meyve içeceği.", en: "A slushy fruit drink made with frozen fruit instead of ice." },
  photo: require("../../../assets/photos/fruit-slush.webp"),
  category: "diger",
  tags: ["soguk", "meyveli"],
  profile: { strength: 0, sweetness: 1, milkiness: 0 },
  servingMl: 250,
  methods: [
    {
      id: "blender",
      label: { tr: "Blenderda", en: "In a blender" },
      equipment: [{ itemId: "narenciye-sikacagi", optional: true }, { itemId: "blender" }, { itemId: "bardak" }],
      ...STRAWBERRY,
    },
  ],
  aromas: [{ id: "cilek", label: { tr: "Çilek", en: "Strawberry" } }, MANGO, BERRIES, WATERMELON],
};
