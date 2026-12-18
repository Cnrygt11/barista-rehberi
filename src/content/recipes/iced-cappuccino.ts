// Buzlu Cappuccino (içerik 2. grup). Değerler tarif-kaynaklari.md §14 K6'dan (kullanıcı onaylı, 2026-12-10):
// buzun üstüne çift shot ya da ~60 ml moka kahvesi; 120 ml soğuk süt ısıtılmadan 30–60 sn köpürtülür (köpürtücü
// isteğe bağlı, kavanoz). Şuruplu aromalarda bardağın dibine 15 ml şurup (§13 Cappuccino satırı).
import type { LiquidId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";
import { PLAIN, putStep, stirBeforeDrinkingTip, type Syrup, SYRUPS } from "./aromas";
import { doubleShot, mokaBrew } from "./steps";

const INTO = { tr: "Bir fincana", en: "into a cup" };

interface Coffee {
  liquid: LiquidId;
  /** Buzun üstüne dökülen: "espressoyu" / "yaklaşık 60 ml moka kahvesini". */
  pour: LocalizedText;
  amount: number;
  /** Köpüğün döküldüğü: "espressonun". */
  of: LocalizedText;
  tip?: LocalizedText;
  /** Köpük ipucunun başındaki uyarı; buhar çubuğu yalnızca espresso makinesinde var. */
  noHeat: LocalizedText;
}
const ESPRESSO: Coffee = {
  liquid: "espresso",
  pour: { tr: "espressoyu", en: "the espresso" },
  amount: 36,
  of: { tr: "espressonun", en: "the espresso" },
  noHeat: { tr: "Sütü ısıtma; espresso makinesinin buhar çubuğu soğuk köpük yapmaz.", en: "Don't heat the milk; an espresso machine's steam wand can't make cold foam." },
};
const MOKA: Coffee = {
  liquid: "brewedCoffee",
  pour: { tr: "yaklaşık 60 ml moka kahvesini", en: "about 60 ml of moka coffee" },
  amount: 60,
  of: { tr: "kahvenin", en: "the coffee" },
  tip: { tr: "3 fincanlık moka pot 2 içeceğe yeter.", en: "A 3-cup moka pot makes enough for 2 drinks." },
  noHeat: { tr: "Sütü ısıtma.", en: "Don't heat the milk." },
};

const froth = (c: Coffee): Step => ({
  text: {
    tr: "120 ml soğuk sütü köpürtücüyle, koyulaşıp hacmi artana kadar 30–60 saniye köpürt.",
    en: "Froth 120 ml of cold milk with a frother for 30–60 seconds, until it thickens and grows in volume.",
  },
  // Soğuk köpük: buharsız çırpma sahnesi (froth sahnesi sütü ısıtır).
  animation: { type: "whisk", vessel: "pitcher", params: { base: ["milk"], foam: true } },
  timerSec: 60,
  tip: {
    tr: `${c.noHeat.tr} Yağsız ya da yarım yağlı süt daha sıkı köpürür. Köpürtücün yoksa sütü kapaklı bir kavanozda 30–60 saniye çalkala.`,
    en: `${c.noHeat.en} Skimmed or semi-skimmed milk foams stiffer. No frother? Shake the milk in a lidded jar for 30–60 seconds.`,
  },
});

/** Buz, kahve, köpük ve döküm. `bottom`: bardağın dibindeki şurup (aromalarda). */
function icedSteps(c: Coffee, bottom?: LiquidId): Step[] {
  const below: LiquidId[] = bottom ? [bottom] : [];
  const glass = bottom
    ? { tr: "Bardağı yarısına kadar buzla doldur", en: "Fill the glass halfway with ice" }
    : { tr: "350 ml'lik bir bardağı yarısına kadar buzla doldur", en: "Fill a 350 ml glass halfway with ice" };
  const last: Step = {
    text: { tr: `Köpüklü sütü ${c.of.tr} üstüne dök; köpüğü kaşıkla en üste al.`, en: `Pour the frothed milk over ${c.of.en} and spoon the foam on top.` },
    animation: { type: "pour", vessel: "glass", params: { liquid: "foam", amount: 120, base: [...below, "ice", c.liquid, "milk"] } },
  };
  return [
    {
      text: { tr: `${glass.tr}, ${c.pour.tr} buzun üstüne dök.`, en: `${glass.en} and pour ${c.pour.en} over the ice.` },
      animation: { type: "pour", vessel: "glass", params: { liquid: c.liquid, amount: c.amount, base: [...below, "ice"] } },
      ...(c.tip ? { tip: c.tip } : {}),
    },
    froth(c),
    bottom ? { ...last, tip: stirBeforeDrinkingTip({ tr: "şurup", en: "syrup" }) } : last,
  ];
}

type Body = Required<Pick<Method, "ingredients" | "steps">>;

const MILK = { itemId: "sut", amount: { tr: "120 ml (soğuk)", en: "120 ml (cold)" } };
const ICE = { itemId: "buz", amount: { tr: "bardağın yarısı", en: "half the glass" } };
const MACHINE_COFFEE = { itemId: "filtre-kahve", amount: { tr: "18 g", en: "18 g" } };
const MOKA_COFFEE = [
  { itemId: "filtre-kahve", amount: { tr: "15 g", en: "15 g" } },
  { itemId: "su", amount: { tr: "yaklaşık 150 ml", en: "about 150 ml" } },
];

function syrupAroma(syrup: Syrup): Aroma {
  const put = putStep(
    { tr: `350 ml'lik bir bardağın dibine 15 ml ${syrup.name.tr} koy.`, en: `Put 15 ml of ${syrup.name.en} in the bottom of a 350 ml glass.` },
    "glass",
    "syrup",
    15,
  );
  const amount = { itemId: syrup.itemId, amount: { tr: "15 ml", en: "15 ml" } };
  const makine: Body = { ingredients: [MACHINE_COFFEE, amount, MILK, ICE], steps: [put, ...doubleShot(INTO), ...icedSteps(ESPRESSO, "syrup")] };
  const moka: Body = { ingredients: [...MOKA_COFFEE, amount, MILK, ICE], steps: [put, ...mokaBrew(), ...icedSteps(MOKA, "syrup")] };
  return { id: syrup.id, label: syrup.label, sweetness: 2, methods: { makine, moka } };
}

export const icedCappuccino: Recipe = {
  id: "iced-cappuccino",
  name: { tr: "Buzlu Cappuccino", en: "Iced Cappuccino" },
  description: { tr: "Buzun üstünde espresso, en üstte soğuk süt köpüğü.", en: "Espresso over ice, topped with cold milk foam." },
  photo: require("../../../assets/photos/iced-cappuccino.webp"),
  category: "kahve",
  tags: ["soguk", "sutlu"],
  profile: { strength: 2, sweetness: 0, milkiness: 2 },
  servingMl: 300,
  methods: [
    {
      id: "makine",
      label: { tr: "Espresso makinesiyle", en: "With an espresso machine" },
      equipment: [
        { itemId: "espresso-makinesi" },
        { itemId: "sut-kopurtucu", optional: true },
        { itemId: "terazi", optional: true },
        { itemId: "bardak" },
        { itemId: "fincan" },
      ],
      ingredients: [MACHINE_COFFEE, MILK, ICE],
      steps: [...doubleShot(INTO), ...icedSteps(ESPRESSO)],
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
      ingredients: [...MOKA_COFFEE, MILK, ICE],
      steps: [...mokaBrew(), ...icedSteps(MOKA)],
    },
  ],
  aromas: [PLAIN, ...SYRUPS.filter((s) => s.id !== "findik").map(syrupAroma)],
};
