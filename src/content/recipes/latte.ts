import type { LiquidId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, AromaOverride, Recipe, Step } from "../types";
import { PLAIN, putStep, type Syrup, SYRUPS, VANILLA_MORE_TIP } from "./aromas";
import { doubleShot, INTO_CUP, JAR_FROTH_TIP, mokaBrew, mokaPour, THERMOMETER_TIP } from "./steps";

const MILK_200_MACHINE: Step = {
  text: { tr: "200 ml sütü 60–65°C'ye ısıt ve yaklaşık 1 cm ince bir köpük oluştur.", en: "Heat 200 ml of milk to 60–65°C and create a fine foam about 1 cm thick." },
  animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
  tip: THERMOMETER_TIP,
};

const MILK_200_MOKA: Step = {
  text: { tr: "200 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat 200 ml of milk to 60–65°C and froth it." },
  animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
  tip: JAR_FROTH_TIP,
};

// Şurup ve bal sütü ~180 ml'ye indirir (tarif-kaynaklari §4 Vanilla Latte, §13).
const MILK_180_MACHINE: Step = {
  text: { tr: "Yaklaşık 180 ml sütü 60–65°C'ye ısıt ve ince bir köpük oluştur.", en: "Heat about 180 ml of milk to 60–65°C and create a fine foam." },
  animation: { type: "froth", vessel: "pitcher", params: { amount: 180 } },
  tip: THERMOMETER_TIP,
};

const MILK_180_MOKA: Step = {
  text: { tr: "Yaklaşık 180 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat about 180 ml of milk to 60–65°C and froth it." },
  animation: { type: "froth", vessel: "pitcher", params: { amount: 180 } },
  tip: JAR_FROTH_TIP,
};

/** Son adım: süt ortadan dökülür, köpük en sona. */
function pourMilk(amount: number, coffee: "espresso" | "brewedCoffee", base: LiquidId[], tip?: LocalizedText): Step {
  const text: LocalizedText =
    coffee === "espresso"
      ? { tr: "Sütü espressonun ortasından yavaşça dök, köpüğü en sona bırak.", en: "Slowly pour the milk into the center of the espresso, leaving the foam for last." }
      : { tr: "Sütü kahvenin ortasından yavaşça dök, köpüğü en sona bırak.", en: "Slowly pour the milk into the center of the coffee, leaving the foam for last." };
  return {
    text,
    animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount, base } },
    ...(tip ? { tip } : {}),
  };
}

const MACHINE_COFFEE = { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } };
const MOKA_COFFEE = [
  { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
  { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
];
const MILK_180 = { itemId: "sut", amount: { tr: "yaklaşık 180 ml", en: "about 180 ml" } };
const MILK_200 = { itemId: "sut", amount: { tr: "200 ml", en: "200 ml" } };
const SUGAR = { itemId: "seker", amount: { tr: "isteğe göre", en: "to taste" }, optional: true };

/** Şuruplu Latte: Vanilla Latte'nin yapısı (şurup fincanın dibinde, kahve üstüne, ~180 ml süt). */
function syrupAroma(syrup: Syrup): Aroma {
  const into = { tr: "Şurubun üstüne, fincana", en: "into the cup, over the syrup" };
  const put = putStep(
    { tr: `Fincanın dibine 15–20 ml ${syrup.name.tr} koy.`, en: `Put 15–20 ml of ${syrup.name.en} in the bottom of the cup.` },
    "cup",
    "syrup",
    20,
    syrup.id === "vanilya" ? VANILLA_MORE_TIP : undefined,
  );
  const amount = { itemId: syrup.itemId, amount: { tr: "15–20 ml", en: "15–20 ml" } };
  const methods: Record<string, AromaOverride> = {
    makine: {
      ingredients: [MACHINE_COFFEE, amount, MILK_180],
      steps: [put, ...doubleShot(into), MILK_180_MACHINE, pourMilk(180, "espresso", ["syrup", "espresso"])],
    },
    moka: {
      ingredients: [...MOKA_COFFEE, amount, MILK_180],
      steps: [...mokaBrew(), MILK_180_MOKA, put, mokaPour(into, "cup", ["syrup"]), pourMilk(180, "brewedCoffee", ["syrup", "brewedCoffee"])],
    },
  };
  return { id: syrup.id, label: syrup.label, sweetness: 2, methods };
}

const HONEY_INTO = { tr: "Balın üstüne, fincana", en: "into the cup, over the honey" };
const HONEY_STEP = putStep({ tr: "Fincana 1 yemek kaşığı (yaklaşık 15 ml) bal koy.", en: "Put 1 tablespoon (about 15 ml) of honey in the cup." }, "cup", "syrup", 15);
const honeyStir = (coffee: "espresso" | "brewedCoffee"): Step => ({
  text: { tr: "Bal tamamen eriyene kadar karıştır.", en: "Stir until the honey has fully dissolved." },
  animation: { type: "stir", vessel: "cup", params: { base: ["syrup", coffee] } },
  tip: { tr: "Bal sıcak kahvede erir; soğuk sütte dibe çöker.", en: "Honey dissolves in hot coffee; in cold milk it sinks to the bottom." },
});
const MIEL_TIP = {
  tr: "Üstüne bir tutam tarçın serpersen bal ve tarçınlı latte (Cafe Miel) olur.",
  en: "Sprinkle a pinch of cinnamon on top for a honey cinnamon latte (café miel).",
};
const HONEY = { itemId: "bal", amount: { tr: "1 yemek kaşığı (yaklaşık 15 ml)", en: "1 tablespoon (about 15 ml)" } };
const PINCH_OF_CINNAMON = { itemId: "tarcin", amount: { tr: "bir tutam", en: "a pinch" }, optional: true };

/** Bal: sıcak kahvede eritilir (§13); üstüne isteğe bağlı tarçın Cafe Miel'dir (kullanıcı kararı: Bal ve Tarçın ayrı). */
const honeyAroma: Aroma = {
  id: "bal",
  label: { tr: "Bal", en: "Honey" },
  sweetness: 2,
  methods: {
    makine: {
      ingredients: [MACHINE_COFFEE, HONEY, MILK_180, PINCH_OF_CINNAMON],
      steps: [HONEY_STEP, ...doubleShot(HONEY_INTO), honeyStir("espresso"), MILK_180_MACHINE, pourMilk(180, "espresso", ["syrup", "espresso"], MIEL_TIP)],
    },
    moka: {
      ingredients: [...MOKA_COFFEE, HONEY, MILK_180, PINCH_OF_CINNAMON],
      steps: [...mokaBrew(), HONEY_STEP, mokaPour(HONEY_INTO, "cup", ["syrup"]), honeyStir("brewedCoffee"), MILK_180_MOKA, pourMilk(180, "brewedCoffee", ["syrup", "brewedCoffee"], MIEL_TIP)],
    },
  },
};

const CINNAMON_INTO = { tr: "Tarçının üstüne, fincana", en: "into the cup, over the cinnamon" };
const CINNAMON_STEP = putStep(
  { tr: "Fincana ¼ çay kaşığı toz tarçın ve isteğe göre şeker koy.", en: "Put ¼ teaspoon of ground cinnamon in the cup, plus sugar if you like." },
  "cup",
  "grounds",
);
const cinnamonStir = (coffee: "espresso" | "brewedCoffee"): Step => ({
  text: { tr: "Tarçın dağılana kadar karıştır.", en: "Stir until the cinnamon is mixed in." },
  animation: { type: "stir", vessel: "cup", params: { base: [coffee] } },
});
const CINNAMON_TOP_TIP = { tr: "Üstüne bir tutam tarçın serpebilirsin.", en: "You can sprinkle a pinch of cinnamon on top." };
const CINNAMON = { itemId: "tarcin", amount: { tr: "¼ çay kaşığı", en: "¼ teaspoon" } };

/** Tarçın: şurup yok, süt tabandaki gibi 200 ml (§13). */
const cinnamonAroma: Aroma = {
  id: "tarcin",
  label: { tr: "Tarçın", en: "Cinnamon" },
  methods: {
    makine: {
      ingredients: [MACHINE_COFFEE, CINNAMON, MILK_200, SUGAR],
      steps: [CINNAMON_STEP, ...doubleShot(CINNAMON_INTO), cinnamonStir("espresso"), MILK_200_MACHINE, pourMilk(200, "espresso", ["espresso"], CINNAMON_TOP_TIP)],
    },
    moka: {
      ingredients: [...MOKA_COFFEE, CINNAMON, MILK_200, SUGAR],
      steps: [...mokaBrew(), CINNAMON_STEP, mokaPour(CINNAMON_INTO, "cup", ["grounds"]), cinnamonStir("brewedCoffee"), MILK_200_MOKA, pourMilk(200, "brewedCoffee", ["brewedCoffee"], CINNAMON_TOP_TIP)],
    },
  },
};

export const latte: Recipe = {
  id: "latte",
  name: { tr: "Latte", en: "Latte" },
  description: { tr: "Yumuşak, sütlü ve kadifemsi köpüklü bir klasik.", en: "A soft, milky classic with velvety foam." },
  photo: require("../../../assets/photos/latte.webp"),
  category: "kahve",
  tags: ["sutlu"],
  profile: { strength: 1, sweetness: 1, milkiness: 3 },
  servingMl: 250,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "sut-kopurtucu" },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [MACHINE_COFFEE, MILK_200, SUGAR],
      steps: [
        ...doubleShot(INTO_CUP),
        MILK_200_MACHINE,
        {
          text: { tr: "Sütü espressonun ortasından yavaşça dök, köpüğü en sona bırak.", en: "Slowly pour the milk into the center of the espresso, leaving the foam for last." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["espresso"] } },
        },
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "sut-kopurtucu", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "fincan" },
      ],
      ingredients: [...MOKA_COFFEE, MILK_200, SUGAR],
      steps: [
        ...mokaBrew(),
        MILK_200_MOKA,
        mokaPour(INTO_CUP, "cup"),
        {
          text: { tr: "Sütü kahvenin ortasından yavaşça dök, köpüğü en sona bırak.", en: "Slowly pour the milk into the center of the coffee, leaving the foam for last." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["brewedCoffee"] } },
        },
      ],
    },
  ],
  // İçerik 1. grup: Vanilla Latte ayrı tarif olmaktan çıktı, buradaki vanilya aromasıdır.
  aromas: [PLAIN, ...SYRUPS.map(syrupAroma), honeyAroma, cinnamonAroma],
};
