import type { Recipe, Step } from "../types";
import { doubleShot, JAR_FROTH_TIP, mokaBrew, THERMOMETER_TIP } from "./steps";

const SYRUP_STEP: Step = {
  text: { tr: "Bardağın dibine 15–20 ml vanilya şurubu koy.", en: "Put 15–20 ml of vanilla syrup in the bottom of the glass." },
  animation: { type: "pour", vessel: "glass", params: { liquid: "syrup", amount: 20 } },
};

const MILK_POUR_STEP: Step = {
  text: { tr: "Sütü ve köpüğü şurubun üstüne dök.", en: "Pour the milk and foam over the syrup." },
  animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 180, base: ["syrup"] } },
};

const CARAMEL_STEP: Step = {
  text: { tr: "Köpüğün üstüne karamel sosuyla ince çizgiler çiz.", en: "Drizzle thin lines of caramel sauce over the foam." },
  animation: { type: "drizzle", vessel: "glass", params: { liquid: "syrup", base: ["syrup", "milk", "espresso", "foam"] } },
  tip: { tr: "Kafes deseni için önce bir yönde, sonra çapraz çiz.", en: "For a crosshatch, drizzle in one direction, then across." },
};

const ESPRESSO_TIP = {
  tr: "Ortadan yavaşça dökersen espresso köpükte iz bırakır; adı da buradan gelir (macchiato: lekeli).",
  en: "Poured slowly through the center, the espresso marks the foam; that's where the name comes from (macchiato: marked).",
};

export const caramelMacchiato: Recipe = {
  id: "caramel-macchiato",
  name: { tr: "Caramel Macchiato", en: "Caramel Macchiato" },
  description: { tr: "Vanilyalı süt, üstten dökülen espresso ve karamel sos çizgileriyle katmanlı, tatlı bir kahve.", en: "A sweet, layered coffee: vanilla milk, espresso poured on top and a caramel drizzle." },
  photo: require("../../../assets/photos/caramel-macchiato.webp"),
  category: "kahve",
  tags: ["tatli", "sutlu"],
  profile: { strength: 1, sweetness: 3, milkiness: 3 },
  servingMl: 250,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "sut-kopurtucu" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "vanilya-surubu", amount: { tr: "15–20 ml", en: "15–20 ml" } },
        { itemId: "sut", amount: { tr: "yaklaşık 180 ml", en: "about 180 ml" } },
        { itemId: "karamel-surubu", amount: { tr: "1–2 yemek kaşığı", en: "1–2 tablespoons" } },
      ],
      steps: [
        ...doubleShot({ tr: "Küçük bir fincana", en: "into a small cup" }),
        SYRUP_STEP,
        {
          text: { tr: "Yaklaşık 180 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat about 180 ml of milk to 60–65°C and froth it." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 180 } },
          tip: THERMOMETER_TIP,
        },
        MILK_POUR_STEP,
        {
          text: { tr: "Espressoyu köpüğün ortasından yavaşça dök.", en: "Slowly pour the espresso through the center of the foam." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "espresso", amount: 36, base: ["syrup", "milk", "foam"], under: true } },
          tip: ESPRESSO_TIP,
        },
        CARAMEL_STEP,
      ],
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "sut-kopurtucu", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
      ],
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "vanilya-surubu", amount: { tr: "15–20 ml", en: "15–20 ml" } },
        { itemId: "sut", amount: { tr: "yaklaşık 180 ml", en: "about 180 ml" } },
        { itemId: "karamel-surubu", amount: { tr: "1–2 yemek kaşığı", en: "1–2 tablespoons" } },
      ],
      steps: [
        ...mokaBrew(),
        SYRUP_STEP,
        {
          text: { tr: "Yaklaşık 180 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat about 180 ml of milk to 60–65°C and froth it." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 180 } },
          tip: JAR_FROTH_TIP,
        },
        MILK_POUR_STEP,
        {
          text: { tr: "Yaklaşık 60 ml moka kahvesini köpüğün ortasından yavaşça dök.", en: "Slowly pour about 60 ml of moka coffee through the center of the foam." },
          animation: { type: "pour", vessel: "glass", params: { liquid: "brewedCoffee", amount: 60, base: ["syrup", "milk", "foam"], under: true } },
          tip: { tr: "3 fincanlık moka pot 2 içeceğe yeter.", en: "A 3-cup moka pot makes enough for 2 drinks." },
        },
        { ...CARAMEL_STEP, animation: { type: "drizzle", vessel: "glass", params: { liquid: "syrup", base: ["syrup", "milk", "brewedCoffee", "foam"] } } },
      ],
    },
  ],
};
