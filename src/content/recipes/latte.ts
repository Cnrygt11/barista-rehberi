import type { Recipe } from "../types";
import { doubleShot, JAR_FROTH_TIP, mokaBrew, mokaPour, THERMOMETER_TIP } from "./steps";

const INTO_CUP = { tr: "Fincana", en: "into the cup" };

export const latte: Recipe = {
  id: "latte",
  name: { tr: "Latte", en: "Latte" },
  description: { tr: "Yumuşak, sütlü ve kadifemsi köpüklü bir klasik.", en: "A soft, milky classic with velvety foam." },
  photo: require("../../../assets/photos/latte.webp"),
  tags: ["sutlu"],
  profile: { strength: 1, sweetness: 1, milkiness: 3 },
  difficulty: 2,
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
        { itemId: "sut", amount: { tr: "200 ml", en: "200 ml" } },
        { itemId: "seker", amount: { tr: "isteğe göre", en: "to taste" }, optional: true },
      ],
      steps: [
        ...doubleShot(INTO_CUP),
        {
          text: { tr: "200 ml sütü 60–65°C'ye ısıt ve yaklaşık 1 cm ince bir köpük oluştur.", en: "Heat 200 ml of milk to 60–65°C and create a fine foam about 1 cm thick." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
          tip: THERMOMETER_TIP,
        },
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
      ingredients: [
        { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
        { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
        { itemId: "sut", amount: { tr: "200 ml", en: "200 ml" } },
        { itemId: "seker", amount: { tr: "isteğe göre", en: "to taste" }, optional: true },
      ],
      steps: [
        ...mokaBrew(),
        {
          text: { tr: "200 ml sütü 60–65°C'ye ısıtıp köpürt.", en: "Heat 200 ml of milk to 60–65°C and froth it." },
          animation: { type: "froth", vessel: "pitcher", params: { amount: 200 } },
          tip: JAR_FROTH_TIP,
        },
        mokaPour(INTO_CUP, "cup"),
        {
          text: { tr: "Sütü kahvenin ortasından yavaşça dök, köpüğü en sona bırak.", en: "Slowly pour the milk into the center of the coffee, leaving the foam for last." },
          animation: { type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["brewedCoffee"] } },
        },
      ],
    },
  ],
};
