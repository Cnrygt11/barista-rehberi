// Buzlu Çay (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D12'den (kullanıcı onaylı, 2026-12-18):
// 2 poşet siyah çay (~5 g dökme) + 150 ml ~90 °C su, 3 dk; sıcak çay ve 20 ml şeker şurubu yarısı buzlu shaker'a,
// 30 sn çalkala. Şeftali: şurup yerine 150 ml şeftali nektarı. Limon: +30 ml limon suyu, şurup 30 ml.
// Hibiskus: çay yerine 2 çay kaşığı kurutulmuş hibiskus, kaynar su, 5 dk.
import type { LiquidId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";
import { PLAIN } from "./aromas";
import { SYRUP_STEPS } from "./lemonade";

const STRONG_TIP: LocalizedText = {
  tr: "Koyu demle: buz eriyip çayı sulandırır. Fazla demleme acılaştırır; daha güçlü istersen süreyi değil çayı artır.",
  en: "Brew it strong: the melting ice dilutes the tea. Oversteeping makes it bitter; for a stronger tea, add more tea rather than more time.",
};

const BLACK_TEA_STEP: Step = {
  text: {
    tr: "150 ml suyu kaynat, biraz bekleyip (yaklaşık 90 °C) 2 poşet çayın üstüne dök; 3 dakika demle, sonra poşetleri çıkar.",
    en: "Boil 150 ml of water, let it rest a moment (about 90 °C) and pour it over 2 tea bags; steep for 3 minutes, then remove the bags.",
  },
  animation: { type: "timer", vessel: "cup", params: { base: ["tea"] } },
  timerSec: 180,
  tip: STRONG_TIP,
};

const HIBISCUS_STEP: Step = {
  text: {
    tr: "150 ml suyu kaynat, 2 çay kaşığı kurutulmuş hibiskusun üstüne dök; 5 dakika demle, sonra süzgeçten süz.",
    en: "Boil 150 ml of water and pour it over 2 teaspoons of dried hibiscus; steep for 5 minutes, then strain.",
  },
  animation: { type: "timer", vessel: "cup", params: { base: ["fruit"] } },
  timerSec: 300,
  tip: {
    tr: "Hibiskus biraz uzun demlense de pek acılaşmaz. Hamileysen içmeden önce doktoruna danış.",
    en: "Hibiscus doesn't turn very bitter even if it steeps a little longer. If you're pregnant, check with your doctor before drinking it.",
  },
};

function shakeSteps(tea: LiquidId, into: LocalizedText): Step[] {
  return [
    {
      text: { tr: `Shaker'ı yarısına kadar buzla doldur, üstüne ${into.tr} dök.`, en: `Fill the shaker halfway with ice and pour in ${into.en}.` },
      // Birkaç sıvı birlikte eklenir: sayaç yok.
      animation: { type: "pour", vessel: "shaker", params: { liquid: tea, base: ["ice"] } },
    },
    {
      text: { tr: "Kapağı kapat ve 30 saniye kuvvetle çalkala.", en: "Close the lid and shake hard for 30 seconds." },
      animation: { type: "shake", vessel: "shaker", params: { base: ["ice", tea] } },
      timerSec: 30,
      tip: {
        tr: "Kuvvetli çalkalamak daha çok köpük verir. Shaker'ın yoksa kapaklı bir kavanoz kullan.",
        en: "Shaking harder gives more foam. No shaker? Use a lidded jar.",
      },
    },
    {
      text: { tr: "Köpüğü ve buzuyla birlikte bir bardağa dök.", en: "Pour it, foam and ice included, into a glass." },
      animation: { type: "pour", vessel: "glass", params: { liquid: "foam", base: ["ice", tea] } },
      tip: {
        tr: "Çay soğurken bulanabilir; zararsızdır, tadını değiştirmez.",
        en: "The tea may turn cloudy as it cools; it's harmless and doesn't change the taste.",
      },
    },
  ];
}

const TEA = { itemId: "siyah-cay", amount: { tr: "2 poşet (ya da yaklaşık 5 g dökme)", en: "2 tea bags (or about 5 g loose)" } };
const ICE = { itemId: "buz", amount: { tr: "shaker'ın yarısı", en: "half a shaker" } };
const SUGAR = { itemId: "seker", amount: { tr: "yaklaşık 100 g (şurup için)", en: "about 100 g (for the syrup)" } };
const WATER_SYRUP = { itemId: "su", amount: { tr: "120 ml (şurup) + 150 ml (çay)", en: "120 ml (syrup) + 150 ml (tea)" } };
const EQUIPMENT: Method["equipment"] = [{ itemId: "su-isiticisi" }, { itemId: "shaker", optional: true }, { itemId: "fincan" }, { itemId: "bardak" }];

const PEACH: Aroma = {
  id: "seftali",
  label: { tr: "Şeftali", en: "Peach" },
  sweetness: 2,
  methods: {
    shaker: {
      ingredients: [
        TEA,
        { itemId: "su", amount: { tr: "150 ml", en: "150 ml" } },
        { itemId: "seftali-nektari", amount: { tr: "150 ml", en: "150 ml" } },
        ICE,
      ],
      steps: [
        BLACK_TEA_STEP,
        ...shakeSteps("tea", { tr: "sıcak çayı ve 150 ml şeftali nektarını", en: "the hot tea and 150 ml of peach nectar" }),
      ],
    },
  },
};

const LEMON: Aroma = {
  id: "limon",
  label: { tr: "Limon", en: "Lemon" },
  methods: {
    shaker: {
      equipment: [...EQUIPMENT, { itemId: "narenciye-sikacagi", optional: true }],
      ingredients: [TEA, WATER_SYRUP, SUGAR, { itemId: "limon", amount: { tr: "½ tane (yaklaşık 30 ml suyu)", en: "½ (about 30 ml of juice)" } }, ICE],
      steps: [
        ...SYRUP_STEPS,
        BLACK_TEA_STEP,
        {
          text: { tr: "Yarım limonun suyunu çayın üstüne sık (yaklaşık 30 ml).", en: "Squeeze the juice of half a lemon into the tea (about 30 ml)." },
          animation: { type: "squeeze", vessel: "cup", params: { liquid: "lemonade", amount: 30, base: ["tea"] } },
        },
        ...shakeSteps("tea", { tr: "sıcak çayı, limon suyunu ve 30 ml şurubu", en: "the hot tea, the lemon juice and 30 ml of syrup" }),
      ],
    },
  },
};

const HIBISCUS: Aroma = {
  id: "hibiskus",
  label: { tr: "Hibiskus", en: "Hibiscus" },
  methods: {
    shaker: {
      ingredients: [{ itemId: "hibiskus", amount: { tr: "2 çay kaşığı", en: "2 teaspoons" } }, WATER_SYRUP, SUGAR, ICE],
      steps: [...SYRUP_STEPS, HIBISCUS_STEP, ...shakeSteps("fruit", { tr: "sıcak hibiskus çayını ve 20 ml şurubu", en: "the hot hibiscus tea and 20 ml of syrup" })],
    },
  },
};

export const icedTea: Recipe = {
  id: "iced-tea",
  name: { tr: "Buzlu Çay", en: "Shaken Iced Tea" },
  description: { tr: "Koyu demlenmiş siyah çay buzla çalkalanır; hem soğur hem köpürür.", en: "Strongly brewed black tea shaken with ice until cold and foamy." },
  photo: require("../../../assets/photos/iced-tea.webp"),
  category: "diger",
  tags: ["soguk"],
  profile: { strength: 0, sweetness: 1, milkiness: 0 },
  servingMl: 300,
  methods: [
    {
      id: "shaker",
      label: { tr: "Shaker ile", en: "With a shaker" },
      equipment: EQUIPMENT,
      ingredients: [TEA, WATER_SYRUP, SUGAR, ICE],
      steps: [...SYRUP_STEPS, BLACK_TEA_STEP, ...shakeSteps("tea", { tr: "sıcak çayı ve 20 ml şurubu", en: "the hot tea and 20 ml of syrup" })],
    },
  ],
  aromas: [PLAIN, PEACH, LEMON, HIBISCUS],
};
