// Chai Latte (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D3'ten (kullanıcı onaylı, 2026-12-18):
// BBC Good Food ME masala chai'nin yarısı: 200 ml su, 125 ml süt, 1 çay kaşığı siyah çay, 2 kakule, ¼ tarçın çubuğu,
// 1 karanfil, 2 tane karabiber, ¼ çay kaşığı toz zencefil, 2 çay kaşığı şeker; baharat toz edilmeden ezilir,
// çok hafif kaynatılır, süt eklenip kaynatmadan ısıtılır, ocaktan alınıp 2 dk demlenir, süzülür.
import type { Method, Recipe, Step } from "../types";

/** Chai baharatları (iki tarifte aynı miktar). */
export const CHAI_SPICES: Method["ingredients"] = [
  { itemId: "kakule", amount: { tr: "2 tane", en: "2 pods" } },
  { itemId: "tarcin", amount: { tr: "¼ çubuk", en: "¼ stick" } },
  { itemId: "karanfil", amount: { tr: "1 tane", en: "1" } },
  { itemId: "karabiber", amount: { tr: "2 tane", en: "2 peppercorns" } },
  { itemId: "zencefil", amount: { tr: "¼ çay kaşığı (toz)", en: "¼ teaspoon (ground)" } },
];

/** Baharatları havanda toz etmeden ezme. */
export const CRUSH_SPICES_STEP: Step = {
  text: {
    tr: "2 kakuleyi, ¼ tarçın çubuğunu, 1 karanfili ve 2 tane karabiberi havanda hafifçe ez; toz etme.",
    en: "Lightly crush 2 cardamom pods, ¼ cinnamon stick, 1 clove and 2 peppercorns in a mortar; don't grind them to a powder.",
  },
  animation: { type: "squeeze", vessel: "cup", params: { liquid: "grounds" } },
  tip: {
    tr: "Amaç baharatın yağını çıkarmak; toz edersen içecekte tortu kalır. Havanın yoksa ağır bir tavanın tabanıyla ez.",
    en: "The aim is to release the spices' oils; ground to a powder, they leave sediment in the drink. No mortar? Crush them with the base of a heavy pan.",
  },
};

export const STEEP_TIP = {
  tr: "Çayı 5 dakikadan uzun demleme, acılaşır; daha güçlü istersen süreyi değil çayı artır.",
  en: "Don't steep the tea for more than 5 minutes or it turns bitter; for a stronger brew, add more tea rather than more time.",
};

export const chaiLatte: Recipe = {
  id: "chai-latte",
  name: { tr: "Chai Latte", en: "Chai Latte" },
  description: { tr: "Ezilmiş baharatlarla demlenen sütlü siyah çay.", en: "Milky black tea brewed with crushed spices." },
  photo: require("../../../assets/photos/chai-latte.webp"),
  category: "diger",
  tags: ["sutlu", "tatli"],
  profile: { strength: 0, sweetness: 2, milkiness: 2 },
  servingMl: 300,
  methods: [
    {
      id: "tencere",
      label: { tr: "Tencerede", en: "In a pot" },
      equipment: [{ itemId: "havan", optional: true }, { itemId: "fincan" }],
      ingredients: [
        { itemId: "su", amount: { tr: "200 ml", en: "200 ml" } },
        { itemId: "sut", amount: { tr: "125 ml", en: "125 ml" } },
        { itemId: "siyah-cay", amount: { tr: "1 çay kaşığı (ya da 1 poşet)", en: "1 teaspoon (or 1 tea bag)" } },
        ...CHAI_SPICES,
        { itemId: "seker", amount: { tr: "2 çay kaşığı", en: "2 teaspoons" } },
      ],
      steps: [
        CRUSH_SPICES_STEP,
        {
          text: {
            tr: "Ezilen baharatları, ¼ çay kaşığı zencefili ve 1 çay kaşığı çayı tencereye koy, üstüne 200 ml su ekle.",
            en: "Put the crushed spices, ¼ teaspoon of ginger and 1 teaspoon of tea in a pot and add 200 ml of water.",
          },
          animation: { type: "pour", vessel: "pot", params: { liquid: "water", amount: 200, base: ["grounds"], cold: true } },
        },
        {
          text: { tr: "Kısık ateşte çok hafif kaynamaya getir.", en: "Bring it to a very gentle simmer over low heat." },
          animation: { type: "steam", vessel: "pot", params: { base: ["tea"] } },
        },
        {
          text: { tr: "125 ml süt ve 2 çay kaşığı şekeri ekle; buhar çıkana kadar ısıt, kaynatma.", en: "Add 125 ml of milk and 2 teaspoons of sugar; heat until it steams, without boiling." },
          // Süt ve şeker birlikte eklenir: sayaç yok.
          animation: { type: "pour", vessel: "pot", params: { liquid: "milk", base: ["tea"] } },
        },
        {
          text: { tr: "Ocaktan al ve 2 dakika demlenmeye bırak.", en: "Take it off the heat and let it steep for 2 minutes." },
          animation: { type: "timer", vessel: "pot", params: { base: ["tea", "milk"] } },
          timerSec: 120,
          tip: STEEP_TIP,
        },
        {
          text: { tr: "Süzgeçten kupaya süz.", en: "Strain it into a mug." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "tea" } },
        },
      ],
    },
  ],
};
