import type { Aroma, Recipe, Step } from "../types";
import { PLAIN, putStep, type Syrup, SYRUPS } from "./aromas";
import { doubleShot, INTO_CUP, JAR_FROTH_TIP, mokaBrew, mokaPour, THERMOMETER_TIP } from "./steps";

const FOAM_TIP = {
  tr: "Köpük, içeceğin yaklaşık üçte biri olmalı.",
  en: "The foam should be about a third of the drink.",
};

const FROTH_MACHINE: Step = {
  text: { tr: "Yaklaşık 120 ml sütü 60–65°C'ye ısıt ve kalın ama pürüzsüz bir köpük oluştur.", en: "Heat about 120 ml of milk to 60–65°C and create a thick but smooth foam." },
  animation: { type: "froth", vessel: "pitcher", params: { amount: 120 } },
  tip: THERMOMETER_TIP,
};

const FROTH_MOKA: Step = {
  text: { tr: "Yaklaşık 120 ml sütü 60–65°C'ye ısıtıp kalın bir köpük oluştur.", en: "Heat about 120 ml of milk to 60–65°C and froth it into a thick foam." },
  animation: { type: "froth", vessel: "pitcher", params: { amount: 120 } },
  tip: JAR_FROTH_TIP,
};

const MACHINE_COFFEE = { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } };
const MOKA_COFFEE = [
  { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
  { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
];
const MILK = { itemId: "sut", amount: { tr: "yaklaşık 120 ml", en: "about 120 ml" } };

/** Şuruplu Cappuccino: Monin'in sırası — şurup ve kahve fincanda karıştırılır, süt ayrı köpürtülür (tarif-kaynaklari §13). */
function syrupAroma(syrup: Syrup): Aroma {
  const into = { tr: "Şurubun üstüne, fincana", en: "into the cup, over the syrup" };
  const put = putStep({ tr: `Fincana 15 ml ${syrup.name.tr} koy.`, en: `Put 15 ml of ${syrup.name.en} in the cup.` }, "cup", "syrup", 15);
  const amount = { itemId: syrup.itemId, amount: { tr: "15 ml", en: "15 ml" } };
  return {
    id: syrup.id,
    label: syrup.label,
    sweetness: 2,
    methods: {
      makine: {
        ingredients: [MACHINE_COFFEE, amount, MILK],
        steps: [
          put,
          ...doubleShot(into),
          {
            text: { tr: "Şurubu espressoyla karıştır.", en: "Stir the syrup into the espresso." },
            animation: { type: "stir", vessel: "cup", params: { base: ["syrup", "espresso"] } },
          },
          FROTH_MACHINE,
          {
            text: { tr: "Sütü ve köpüğü espressonun üstüne dök.", en: "Pour the milk and foam over the espresso." },
            animation: { type: "pour", vessel: "cup", params: { liquid: "foam", amount: 120, base: ["syrup", "espresso", "milk"] } },
            tip: FOAM_TIP,
          },
        ],
      },
      moka: {
        ingredients: [...MOKA_COFFEE, amount, MILK],
        steps: [
          ...mokaBrew(),
          put,
          mokaPour(into, "cup", ["syrup"]),
          {
            text: { tr: "Şurubu kahveyle karıştır.", en: "Stir the syrup into the coffee." },
            animation: { type: "stir", vessel: "cup", params: { base: ["syrup", "brewedCoffee"] } },
          },
          FROTH_MOKA,
          {
            text: { tr: "Sütü ve köpüğü kahvenin üstüne dök.", en: "Pour the milk and foam over the coffee." },
            animation: { type: "pour", vessel: "cup", params: { liquid: "foam", amount: 120, base: ["syrup", "brewedCoffee", "milk"] } },
            tip: FOAM_TIP,
          },
        ],
      },
    },
  };
}

export const cappuccino: Recipe = {
  id: "cappuccino",
  name: { tr: "Cappuccino", en: "Cappuccino" },
  description: { tr: "Espresso, süt ve kalın, hafif bir köpüğün eşit bölündüğü klasik İtalyan kahvesi.", en: "The Italian classic: espresso, milk and a thick, airy foam in equal parts." },
  photo: require("../../../assets/photos/cappuccino.webp"),
  category: "kahve",
  tags: ["sutlu"],
  profile: { strength: 2, sweetness: 1, milkiness: 2 },
  servingMl: 180,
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
      ingredients: [MACHINE_COFFEE, MILK],
      steps: [
        ...doubleShot(INTO_CUP),
        FROTH_MACHINE,
        {
          text: { tr: "Sütü ve köpüğü espressonun üstüne dök.", en: "Pour the milk and foam over the espresso." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "foam", amount: 120, base: ["espresso", "milk"] } },
          tip: FOAM_TIP,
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
      ingredients: [...MOKA_COFFEE, MILK],
      steps: [
        ...mokaBrew(),
        FROTH_MOKA,
        mokaPour(INTO_CUP, "cup"),
        {
          text: { tr: "Sütü ve köpüğü kahvenin üstüne dök.", en: "Pour the milk and foam over the coffee." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "foam", amount: 120, base: ["brewedCoffee", "milk"] } },
          tip: FOAM_TIP,
        },
      ],
    },
  ],
  aromas: [PLAIN, ...SYRUPS.map(syrupAroma)],
};
