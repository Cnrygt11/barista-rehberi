import type { LiquidId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";
import { PLAIN, putStep, stirBeforeDrinkingTip, type Syrup, SYRUPS } from "./aromas";
import { doubleShot, ICED_MILK_GLASS_STEP, ICED_MILK_STEP, mokaBrew, mokaPour } from "./steps";

const SHOT_INTO = { tr: "Küçük bir fincana", en: "into a small cup" };
const OVER_MILK = { tr: "Sütün üstüne yavaşça", en: "slowly over the milk" };

const ICE = { itemId: "buz", amount: { tr: "bardağın yarısı–üçte ikisi", en: "half to two-thirds of the glass" } };
const COLD_MILK_150 = { itemId: "sut", amount: { tr: "150 ml (soğuk)", en: "150 ml (cold)" } };

// Aromalı buzlu latte: tatlandırıcı bardağın dibinde (Nespresso sırası, tarif-kaynaklari §13), sonra buz, süt, kahve.
// Bardak ilk adımda seçildi (350–400 ml); buz aynı bardağa (inceleme: "bir bardak" ikinci bardak sanılmasın).
const iceOver = (bottom: LiquidId): Step => ({
  text: { tr: "Bardağı yarısı ile üçte ikisi arasında buzla doldur.", en: "Fill the glass between half and two-thirds full with ice." },
  animation: { type: "ice", vessel: "glass", params: { base: [bottom] } },
});
const milkOver = (bottom: LiquidId, milk: { amount: number; text: LocalizedText }): Step => ({
  text: milk.text,
  animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: milk.amount, base: [bottom, "ice"] } },
});

interface Sweetener {
  /** Bardağın dibine koyma adımı. */
  put: Step;
  /** Sahnede dipteki katman. */
  bottom: LiquidId;
  sweetener: Method["ingredients"][number];
  milkIngredient: Method["ingredients"][number];
  milk: { amount: number; text: LocalizedText };
  /** Karıştırma ipucunda dipte kalan şeyin adı. */
  what: LocalizedText;
}

function withSweetener({ put, bottom, sweetener, milkIngredient, milk, what }: Sweetener): Aroma["methods"] {
  const tip = stirBeforeDrinkingTip(what);
  const mokaFinal = mokaPour(OVER_MILK, "glass", [bottom, "ice", "milk"]);
  return {
    makine: {
      ingredients: [{ itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } }, sweetener, milkIngredient, ICE],
      steps: [
        put,
        ...doubleShot(SHOT_INTO),
        iceOver(bottom),
        milkOver(bottom, milk),
        {
          text: { tr: "Espressoyu sütün üstüne yavaşça dök.", en: "Slowly pour the espresso over the milk." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "espresso", amount: 36, base: [bottom, "ice", "milk"] } },
          tip,
        },
      ],
    },
    moka: {
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        sweetener,
        milkIngredient,
        ICE,
      ],
      // Moka'nın "2 içeceğe yeter" ipucu karıştırma ipucunun arkasında kalır.
      steps: [...mokaBrew(), put, iceOver(bottom), milkOver(bottom, milk), { ...mokaFinal, tip: { tr: `${tip.tr} ${mokaFinal.tip!.tr}`, en: `${tip.en} ${mokaFinal.tip!.en}` } }],
    },
  };
}

const SYRUP_WORD = { tr: "şurup", en: "syrup" };

function syrupAroma(syrup: Syrup): Aroma {
  const put = putStep(
    { tr: `350–400 ml'lik bir bardağın dibine 15–20 ml ${syrup.name.tr} koy.`, en: `Put 15–20 ml of ${syrup.name.en} in the bottom of a 350–400 ml glass.` },
    "glass",
    "syrup",
    20,
  );
  return {
    id: syrup.id,
    label: syrup.label,
    sweetness: 2,
    methods: withSweetener({
      put,
      bottom: "syrup",
      sweetener: { itemId: syrup.itemId, amount: { tr: "15–20 ml", en: "15–20 ml" } },
      milkIngredient: COLD_MILK_150,
      milk: { amount: 150, text: ICED_MILK_STEP.text },
      what: SYRUP_WORD,
    }),
  };
}

/** Spanish Latte: 2 yemek kaşığı şekerli yoğunlaştırılmış süt, ~120 ml soğuk süt (§13; ad kullanıcı kararı). */
const spanishAroma: Aroma = {
  id: "spanish",
  label: { tr: "Spanish Latte", en: "Spanish Latte" },
  sweetness: 2,
  methods: withSweetener({
    put: putStep(
      { tr: "350–400 ml'lik bir bardağın dibine 2 yemek kaşığı (yaklaşık 30 ml) şekerli yoğunlaştırılmış süt koy.", en: "Put 2 tablespoons (about 30 ml) of sweetened condensed milk in the bottom of a 350–400 ml glass." },
      "glass",
      "milk",
      30,
    ),
    bottom: "milk",
    sweetener: { itemId: "yogunlastirilmis-sut", amount: { tr: "2 yemek kaşığı (yaklaşık 30 ml)", en: "2 tablespoons (about 30 ml)" } },
    milkIngredient: { itemId: "sut", amount: { tr: "yaklaşık 120 ml (soğuk)", en: "about 120 ml (cold)" } },
    milk: { amount: 120, text: { tr: "Buzun üstüne yaklaşık 120 ml soğuk süt dök.", en: "Pour about 120 ml of cold milk over the ice." } },
    what: { tr: "yoğunlaştırılmış süt", en: "condensed milk" },
  }),
};

export const icedLatte: Recipe = {
  id: "iced-latte",
  name: { tr: "Iced Latte", en: "Iced Latte" },
  description: { tr: "Buzlu soğuk sütün üstüne dökülen espresso: serin ve yumuşak.", en: "Espresso poured over iced cold milk: cool and smooth." },
  photo: require("../../../assets/photos/iced-latte.webp"),
  category: "kahve",
  tags: ["soguk", "sutlu"],
  profile: { strength: 1, sweetness: 1, milkiness: 3 },
  servingMl: 300,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        COLD_MILK_150,
        ICE,
      ],
      steps: [
        ...doubleShot(SHOT_INTO),
        ICED_MILK_GLASS_STEP,
        ICED_MILK_STEP,
        {
          text: { tr: "Espressoyu sütün üstüne yavaşça dök.", en: "Slowly pour the espresso over the milk." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "espresso", amount: 36, base: ["ice", "milk"] } },
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        COLD_MILK_150,
        ICE,
      ],
      steps: [
        ...mokaBrew(),
        ICED_MILK_GLASS_STEP,
        ICED_MILK_STEP,
        mokaPour(OVER_MILK, "glass", ["ice", "milk"]),
      ],
    },
  ],
  aromas: [PLAIN, ...SYRUPS.map(syrupAroma), spanishAroma],
};
