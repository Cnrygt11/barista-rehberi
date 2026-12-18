// Limonata (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D10'dan (kullanıcı onaylı, 2026-12-18):
// şeker şurubu ~100 g şeker + 120 ml su, 2–3 dk (~3 bardaklık, 1 hafta saklanır); bardağa 40 ml limon suyu (~1 limon),
// 60 ml şurup, 150 ml soğuk su, buz. Çilek: ~60 g çilek suyla blenderda çekilip süzülür. Nane: 6 yaprak şurupla hafifçe ezilir.
import type { LiquidId } from "../../animation/types";
import type { Aroma, Method, Recipe, Step } from "../types";
import { PLAIN } from "./aromas";

/** Ev yapımı şeker şurubu (Buzlu Çay da kullanır). */
export const SYRUP_STEPS: Step[] = [
  {
    text: {
      tr: "Şeker şurubu: bir tencerede yaklaşık 100 g şekeri 120 ml suyla, şeker eriyene kadar 2–3 dakika ısıt.",
      en: "Simple syrup: in a pot, heat about 100 g of sugar with 120 ml of water for 2–3 minutes, until the sugar dissolves.",
    },
    animation: { type: "steam", vessel: "pot", params: { base: ["syrup"] } },
    timerSec: 180,
    tip: {
      tr: "Kalan şurup buzdolabında 1 hafta durur. Hazır şurubun varsa bu iki adımı atla.",
      en: "Leftover syrup keeps in the fridge for 1 week. If you already have syrup, skip these two steps.",
    },
  },
  {
    text: { tr: "Şurubu soğumaya bırak.", en: "Let the syrup cool." },
    animation: { type: "timer", vessel: "pot", params: { base: ["syrup"], still: true } },
  },
];

const SQUEEZE_TIP = {
  tr: "Limonu sıkmadan önce tezgâhta avucunla yuvarlarsan daha çok su verir.",
  en: "Rolling the lemon on the counter under your palm before squeezing gets more juice out of it.",
};

const squeeze = (base: LiquidId[]): Step => ({
  text: { tr: "Limonu ikiye kes ve suyunu bardağa sık (yaklaşık 40 ml).", en: "Cut the lemon in half and squeeze its juice into the glass (about 40 ml)." },
  animation: { type: "squeeze", vessel: "glass", params: { liquid: "lemonade", amount: 40, base } },
  tip: SQUEEZE_TIP,
});

const ICE_STEP: Step = {
  text: { tr: "Bardağı buzla doldur ve hemen servis et.", en: "Fill the glass with ice and serve straight away." },
  animation: { type: "ice", vessel: "glass", params: { base: ["lemonade"] } },
  tip: {
    tr: "Tadına bak; daha ekşi seversen biraz daha limon suyu ekle. Buzu servis anında koy, beklerse limonatayı sulandırır.",
    en: "Taste it; if you like it more sour, add a little more lemon juice. Add the ice just before serving; left to sit, it waters the lemonade down.",
  },
};

const BASE_INGREDIENTS: Method["ingredients"] = [
  { itemId: "limon", amount: { tr: "1 tane (yaklaşık 40 ml suyu)", en: "1 (about 40 ml of juice)" } },
  { itemId: "seker", amount: { tr: "yaklaşık 100 g (şurup için)", en: "about 100 g (for the syrup)" } },
  { itemId: "su", amount: { tr: "120 ml (şurup) + 150 ml (soğuk)", en: "120 ml (syrup) + 150 ml (cold)" } },
  { itemId: "buz", amount: { tr: "bardağı dolduracak kadar", en: "enough to fill the glass" } },
];

const EQUIPMENT: Method["equipment"] = [{ itemId: "narenciye-sikacagi", optional: true }, { itemId: "bardak" }];

const STRAWBERRY: Aroma = {
  id: "cilek",
  label: { tr: "Çilek", en: "Strawberry" },
  methods: {
    bardak: {
      equipment: [...EQUIPMENT, { itemId: "blender" }],
      ingredients: [...BASE_INGREDIENTS, { itemId: "cilek", amount: { tr: "yaklaşık 60 g", en: "about 60 g" } }],
      steps: [
        ...SYRUP_STEPS,
        {
          text: {
            tr: "Yaklaşık 60 g çileği 150 ml soğuk suyla blenderda pürüzsüz çek, sonra süzgeçten geçir.",
            en: "Blend about 60 g of strawberries with 150 ml of cold water until smooth, then strain it.",
          },
          animation: { type: "blend", vessel: "blender", params: { base: ["fruit", "water"], result: "fruit" } },
          tip: { tr: "Süzmezsen limonata çekirdekli ve kumlu olur.", en: "If you don't strain it, the lemonade turns seedy and gritty." },
        },
        squeeze([]),
        {
          text: { tr: "Üstüne 60 ml şurup ve süzülmüş çilekli suyu ekleyip karıştır.", en: "Add 60 ml of syrup and the strained strawberry water, then stir." },
          animation: { type: "stir", vessel: "glass", params: { base: ["lemonade", "fruit"] } },
        },
        { ...ICE_STEP, animation: { type: "ice", vessel: "glass", params: { base: ["lemonade", "fruit"] } } },
      ],
    },
  },
};

const MINT: Aroma = {
  id: "nane",
  label: { tr: "Nane", en: "Mint" },
  methods: {
    bardak: {
      ingredients: [...BASE_INGREDIENTS, { itemId: "taze-nane", amount: { tr: "6 yaprak", en: "6 leaves" } }],
      steps: [
        ...SYRUP_STEPS,
        {
          text: {
            tr: "Bardağın dibine 60 ml şurup koy, 6 nane yaprağını şurupta hafifçe ve yırtmadan ez.",
            en: "Put 60 ml of syrup in the bottom of the glass and gently muddle 6 mint leaves in it without tearing them.",
          },
          animation: { type: "squeeze", vessel: "glass", params: { liquid: "syrup" } },
          tip: { tr: "Yırtılan yaprak acılık verir; amaç yalnızca kokusunu çıkarmak.", en: "Torn leaves turn bitter; the aim is just to release the aroma." },
        },
        squeeze(["syrup"]),
        {
          text: { tr: "Üstüne 150 ml soğuk su ekleyip karıştır.", en: "Add 150 ml of cold water and stir." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "water", amount: 150, base: ["syrup", "lemonade"], cold: true } },
        },
        { ...ICE_STEP, animation: { type: "ice", vessel: "glass", params: { base: ["syrup", "lemonade", "water"] } } },
      ],
    },
  },
};

export const lemonade: Recipe = {
  id: "lemonade",
  name: { tr: "Limonata", en: "Lemonade" },
  description: { tr: "Taze limon, ev yapımı şeker şurubu ve buz: ekşiyle tatlının dengesi.", en: "Fresh lemon, homemade simple syrup and ice: a balance of sour and sweet." },
  photo: require("../../../assets/photos/lemonade.webp"),
  category: "diger",
  tags: ["soguk", "tatli", "meyveli"],
  profile: { strength: 0, sweetness: 2, milkiness: 0 },
  servingMl: 350,
  methods: [
    {
      id: "bardak",
      label: { tr: "Bardakta", en: "In a glass" },
      equipment: EQUIPMENT,
      ingredients: BASE_INGREDIENTS,
      steps: [
        ...SYRUP_STEPS,
        squeeze([]),
        {
          text: { tr: "Üstüne 60 ml şurup ve 150 ml soğuk su ekleyip karıştır.", en: "Add 60 ml of syrup and 150 ml of cold water, then stir." },
          // İki sıvı birlikte eklenir: sayaç yok.
          animation: { type: "stir", vessel: "glass", params: { base: ["lemonade"] } },
        },
        ICE_STEP,
      ],
    },
  ],
  aromas: [PLAIN, STRAWBERRY, MINT],
};
