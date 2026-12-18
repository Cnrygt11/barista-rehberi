// Buzlu Blend Kahve (içerik 2. grup). Değerler tarif-kaynaklari.md §14 K2'den (kullanıcı onaylı, 2026-12-10):
// çift shot ya da ~60 ml moka kahvesi, sıcakken isteğe göre 1–2 çay kaşığı şeker, soğutulur; blendere ~75 ml
// soğuk süt ve 6–8 buz küpüyle, buz kar gibi ufalanana dek. Aromalarda sos ya da şurup blendere, şeker yok.
import type { LiquidId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";
import { PLAIN } from "./aromas";
import { doubleShot, mokaBrew, mokaPour } from "./steps";

const INTO = { tr: "Bir fincana", en: "into a cup" };

interface Coffee {
  liquid: LiquidId;
  /** "sıcak espressoya" */
  hot: LocalizedText;
  /** "Espressoyu" */
  It: LocalizedText;
  /** "soğumuş espressoyu" */
  cooled: LocalizedText;
}
const ESPRESSO: Coffee = {
  liquid: "espresso",
  hot: { tr: "sıcak espressoya", en: "the hot espresso" },
  It: { tr: "Espressoyu", en: "the espresso" },
  cooled: { tr: "soğumuş espressoyu", en: "the cooled espresso" },
};
const MOKA: Coffee = {
  liquid: "brewedCoffee",
  hot: { tr: "sıcak kahveye", en: "the hot coffee" },
  It: { tr: "Kahveyi", en: "the coffee" },
  cooled: { tr: "soğumuş kahveyi", en: "the cooled coffee" },
};

/** Aromanın blendere giden sosu ya da şurubu; Sade'de yok (şeker sıcak kahvede, isteğe göre). */
interface Flavor {
  itemId: string;
  amount: LocalizedText;
  /** Cümle içinde, -i hâliyle: "30 ml çikolata sosunu". */
  put: LocalizedText;
  liquid: LiquidId;
}

const SUGAR = { itemId: "seker", amount: { tr: "1–2 çay kaşığı", en: "1–2 teaspoons" }, optional: true };
const MILK = { itemId: "sut", amount: { tr: "yaklaşık 75 ml (soğuk)", en: "about 75 ml (cold)" } };
const ICE = { itemId: "buz", amount: { tr: "6–8 küp", en: "6–8 cubes" } };

const sugarStep = (c: Coffee): Step => ({
  text: { tr: `İstersen ${c.hot.tr} 1–2 çay kaşığı şeker ekleyip erit.`, en: `If you like, stir 1–2 teaspoons of sugar into ${c.hot.en} until it dissolves.` },
  animation: { type: "stir", vessel: "cup", params: { base: [c.liquid] } },
  tip: { tr: "Azdan başla; tadına bakıp sonra artırabilirsin.", en: "Start with less; you can taste and add more later." },
});

function blendSteps(c: Coffee, f?: Flavor): Step[] {
  const extra = f ? { tr: `${f.put.tr}, `, en: `${f.put.en}, ` } : { tr: "", en: "" };
  const base: LiquidId[] = f ? [c.liquid, f.liquid] : [c.liquid];
  return [
    {
      text: { tr: `${c.It.tr} soğumaya bırak.`, en: `Let ${c.It.en} cool.` },
      animation: { type: "timer", vessel: "cup", params: { base: [c.liquid], still: true } },
      tip: { tr: "Sıcak kahve buzu eritir, içecek sulanır.", en: "Hot coffee melts the ice and waters the drink down." },
    },
    {
      text: {
        tr: `Blendere ${c.cooled.tr}, ${extra.tr}yaklaşık 75 ml soğuk sütü ve 6–8 buz küpünü koy.`,
        en: `Put ${c.cooled.en}, ${extra.en}about 75 ml of cold milk and 6–8 ice cubes in the blender.`,
      },
      // Birkaç malzeme birlikte konur: sayaç yok (nane adımı gibi).
      animation: { type: "pour", vessel: "blender", params: { liquid: "milk", base: [...base, "ice"], cold: true } },
    },
    {
      text: { tr: "Buz ufalanıp köpüklü, karla karışık bir kıvam alana kadar çek.", en: "Blend until the ice breaks down into a frothy slush." },
      animation: { type: "blend", vessel: "blender", params: { base: [...base, "milk", "ice"], result: "foam" } },
      tip: { tr: "Daha koyu ve köpüklü istersen birkaç buz küpü daha ekle.", en: "For a thicker, frothier drink, add a few more ice cubes." },
    },
    {
      text: { tr: "Bardağa dök ve hemen servis et.", en: "Pour into a glass and serve straight away." },
      animation: { type: "pour", vessel: "glass", params: { liquid: "foam", cold: true } },
    },
  ];
}

type Body = Required<Pick<Method, "ingredients" | "steps">>;

function makine(f?: Flavor): Body {
  return {
    ingredients: [{ itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } }, f ? { itemId: f.itemId, amount: f.amount } : SUGAR, MILK, ICE],
    steps: [...doubleShot(INTO), ...(f ? [] : [sugarStep(ESPRESSO)]), ...blendSteps(ESPRESSO, f)],
  };
}

function moka(f?: Flavor): Body {
  return {
    ingredients: [
      { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
      { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
      f ? { itemId: f.itemId, amount: f.amount } : SUGAR,
      MILK,
      ICE,
    ],
    steps: [...mokaBrew(), mokaPour(INTO, "cup"), ...(f ? [] : [sugarStep(MOKA)]), ...blendSteps(MOKA, f)],
  };
}

const aroma = (id: string, label: LocalizedText, f: Flavor): Aroma => ({
  id,
  label,
  sweetness: 2,
  methods: { makine: makine(f), moka: moka(f) },
});

export const blendedIcedCoffee: Recipe = {
  id: "blended-iced-coffee",
  name: { tr: "Buzlu Blend Kahve", en: "Blended Iced Coffee" },
  description: { tr: "Soğuk espresso, süt ve buz blenderda köpüklü, karla karışık bir kıvama gelir.", en: "Cold espresso, milk and ice blended into a frothy slush." },
  photo: require("../../../assets/photos/blended-iced-coffee.webp"),
  category: "kahve",
  tags: ["soguk", "sutlu", "tatli"],
  profile: { strength: 1, sweetness: 1, milkiness: 2 },
  servingMl: 200,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "blender" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ...makine(),
    },
    {
      id: "moka",
      label: { tr: "Moka pot ile", en: "With a moka pot" },
      equipment: [
        { itemId: "moka-pot" },
        { itemId: "blender" },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ...moka(),
    },
  ],
  aromas: [
    PLAIN,
    aroma("mocha", { tr: "Mocha", en: "Mocha" }, {
      itemId: "cikolata-sosu",
      amount: { tr: "30 ml (2 yemek kaşığı)", en: "30 ml (2 tablespoons)" },
      put: { tr: "30 ml çikolata sosunu", en: "30 ml of chocolate sauce" },
      liquid: "chocolate",
    }),
    aroma("karamel", { tr: "Karamel", en: "Caramel" }, {
      itemId: "karamel-siropu",
      amount: { tr: "20 ml", en: "20 ml" },
      put: { tr: "20 ml karamel şurubunu", en: "20 ml of caramel syrup" },
      liquid: "syrup",
    }),
    aroma("beyaz-cikolata", { tr: "Beyaz çikolata", en: "White chocolate" }, {
      itemId: "beyaz-cikolata-sosu",
      amount: { tr: "30 ml (2 yemek kaşığı)", en: "30 ml (2 tablespoons)" },
      put: { tr: "30 ml beyaz çikolata sosunu", en: "30 ml of white chocolate sauce" },
      liquid: "chocolate",
    }),
  ],
};
