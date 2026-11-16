import type { Recipe, Step } from "../types";
import { doubleShot, JAR_FROTH_TIP, mokaBrew, mokaPour, THERMOMETER_TIP } from "./steps";

const INTO_CUP = { tr: "Şurubun üstüne, fincana", en: "into the cup, over the syrup" };

const SYRUP_STEP: Step = {
  text: { tr: "Fincanın dibine 15–20 ml vanilya şurubu koy.", en: "Put 15–20 ml of vanilla syrup in the bottom of the cup." },
  animation: { type: "pour", vessel: "cup", params: { liquid: "syrup", amount: 20 } },
  tip: { tr: "Daha tatlı seversen şurubu 30 ml'ye kadar artırabilirsin.", en: "If you like it sweeter, you can go up to 30 ml of syrup." },
};

export const vanillaLatte: Recipe = {
  id: "vanilla-latte",
  name: { tr: "Vanilla Latte", en: "Vanilla Latte" },
  description: { tr: "Dibine vanilya şurubu konmuş, yumuşak ve tatlı bir latte.", en: "A smooth, sweet latte with vanilla syrup at the bottom." },
  photo: require("../../../assets/photos/vanilla-latte.webp"),
  category: "kahve",
  tags: ["tatli", "sutlu"],
  profile: { strength: 1, sweetness: 2, milkiness: 3 },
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
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } },
        { itemId: "vanilya-surubu", amount: { tr: "15–20 ml", en: "15–20 ml" } },
        { itemId: "sut", amount: { tr: "yaklaşık 180 ml", en: "about 180 ml" } },
      ],
      steps: [
        SYRUP_STEP,
        ...doubleShot(INTO_CUP),
        {
          text: { tr: "Yaklaşık 180 ml sütü 60–65°C'ye ısıt ve ince bir köpük oluştur.", en: "Heat about 180 ml of milk to 60–65°C and create a fine foam." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 180 } },
          tip: THERMOMETER_TIP,
        },
        {
          text: { tr: "Sütü espressonun ortasından yavaşça dök, köpüğü en sona bırak.", en: "Slowly pour the milk into the center of the espresso, leaving the foam for last." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 180, base: ["syrup", "espresso"] } },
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
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "vanilya-surubu", amount: { tr: "15–20 ml", en: "15–20 ml" } },
        { itemId: "sut", amount: { tr: "yaklaşık 180 ml", en: "about 180 ml" } },
      ],
      steps: [
        ...mokaBrew(),
        {
          text: { tr: "Yaklaşık 180 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat about 180 ml of milk to 60–65°C and froth it." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 180 } },
          tip: JAR_FROTH_TIP,
        },
        SYRUP_STEP,
        mokaPour(INTO_CUP, "cup", ["syrup"]),
        {
          text: { tr: "Sütü kahvenin ortasından yavaşça dök, köpüğü en sona bırak.", en: "Slowly pour the milk into the center of the coffee, leaving the foam for last." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 180, base: ["syrup", "brewedCoffee"] } },
        },
      ],
    },
  ],
};
