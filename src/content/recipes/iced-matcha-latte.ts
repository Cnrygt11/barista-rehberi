// Buzlu Matcha Latte (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D6'dan (kullanıcı onaylı, 2026-12-18):
// Ippodo: bardağa buz ve 100 ml soğuk süt, matcha (3 g, 100 ml ~80 °C su, 15 sn) üstüne yavaşça dökülür.
// Aromalar bardağın dibine: vanilya 15 ml şurup; 4–5 çilek 1 çay kaşığı şekerle ezilir; ~45 ml mango püresi (yarım mango).
import type { LiquidId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";
import { PLAIN, putStep, stirBeforeDrinkingTip } from "./aromas";
import { MATCHA_EQUIPMENT, MATCHA_INGREDIENTS, MATCHA_WATER_STEP, MATCHA_WHISK_STEPS } from "./matcha-latte";

const MILK = { itemId: "sut", amount: { tr: "100 ml (soğuk)", en: "100 ml (cold)" } };
const ICE = { itemId: "buz", amount: { tr: "bardağın yarısı", en: "half the glass" } };
const EQUIPMENT: Method["equipment"] = [...MATCHA_EQUIPMENT, { itemId: "fincan" }, { itemId: "bardak" }];

/** Bardağın dibindeki aroma: adımları ve sahnedeki katmanı. */
interface Bottom {
  steps: Step[];
  liquid: LiquidId;
  what: LocalizedText;
}

function steps(b?: Bottom): Step[] {
  const below: LiquidId[] = b ? [b.liquid] : [];
  const glass = b
    ? { tr: "Bardağı yarısına kadar buzla doldur, üstüne 100 ml soğuk süt dök.", en: "Fill the glass halfway with ice and pour 100 ml of cold milk over it." }
    : { tr: "350 ml'lik bir bardağı yarısına kadar buzla doldur, üstüne 100 ml soğuk süt dök.", en: "Fill a 350 ml glass halfway with ice and pour 100 ml of cold milk over it." };
  return [
    ...(b ? b.steps : []),
    MATCHA_WATER_STEP,
    { text: glass, animation: { type: "pour", vessel: "glass", params: { liquid: "milk", amount: 100, base: [...below, "ice"], cold: true } } },
    ...MATCHA_WHISK_STEPS,
    {
      text: { tr: "Matchayı sütün üstüne yavaşça dök; yeşil katman üstte kalır.", en: "Slowly pour the matcha over the milk; the green layer stays on top." },
      animation: { type: "pour", vessel: "glass", params: { liquid: "matcha", base: [...below, "ice", "milk"] } },
      tip: b ? stirBeforeDrinkingTip(b.what) : { tr: "İçmeden önce karıştır.", en: "Stir before drinking." },
    },
  ];
}

const body = (b: Bottom, extra: Method["ingredients"]) => ({ ingredients: [...extra, ...MATCHA_INGREDIENTS, MILK, ICE], steps: steps(b) });

const VANILLA: Aroma = {
  id: "vanilya",
  label: { tr: "Vanilya", en: "Vanilla" },
  sweetness: 2,
  methods: {
    kase: body(
      {
        steps: [putStep({ tr: "350 ml'lik bir bardağın dibine 15 ml vanilya şurubu koy.", en: "Put 15 ml of vanilla syrup in the bottom of a 350 ml glass." }, "glass", "syrup", 15)],
        liquid: "syrup",
        what: { tr: "şurup", en: "syrup" },
      },
      [{ itemId: "vanilya-surubu", amount: { tr: "15 ml", en: "15 ml" } }],
    ),
  },
};

const STRAWBERRY: Aroma = {
  id: "cilek",
  label: { tr: "Çilek", en: "Strawberry" },
  sweetness: 2,
  methods: {
    kase: body(
      {
        steps: [
          {
            text: {
              tr: "350 ml'lik bir bardağın dibinde 4–5 çileği 1 çay kaşığı şekerle çatalla ez.",
              en: "In the bottom of a 350 ml glass, mash 4–5 strawberries with 1 teaspoon of sugar using a fork.",
            },
            animation: { type: "squeeze", vessel: "glass", params: { liquid: "fruit" } },
            tip: { tr: "Dondurulmuş çilek de olur; önce çözülmesini bekle.", en: "Frozen strawberries work too; let them thaw first." },
          },
        ],
        liquid: "fruit",
        what: { tr: "çilek", en: "strawberry" },
      },
      [
        { itemId: "cilek", amount: { tr: "4–5 tane", en: "4–5" } },
        { itemId: "seker", amount: { tr: "1 çay kaşığı", en: "1 teaspoon" } },
      ],
    ),
  },
};

const MANGO: Aroma = {
  id: "mango",
  label: { tr: "Mango", en: "Mango" },
  sweetness: 1,
  methods: {
    kase: {
      equipment: [...EQUIPMENT, { itemId: "blender" }],
      ...body(
        {
          steps: [
            {
              text: { tr: "Yarım mangoyu soyup blenderda püre yap.", en: "Peel half a mango and blend it into a purée." },
              animation: { type: "blend", vessel: "blender", params: { base: ["fruit"], result: "fruit" } },
              tip: { tr: "Kalan püre buzdolabında 4 gün durur.", en: "Leftover purée keeps in the fridge for 4 days." },
            },
            putStep(
              { tr: "350 ml'lik bir bardağın dibine 3 yemek kaşığı (yaklaşık 45 ml) mango püresi koy.", en: "Put 3 tablespoons (about 45 ml) of mango purée in the bottom of a 350 ml glass." },
              "glass",
              "fruit",
              45,
            ),
          ],
          liquid: "fruit",
          what: { tr: "mango", en: "mango" },
        },
        [{ itemId: "mango", amount: { tr: "yarım (taze)", en: "half (fresh)" } }],
      ),
    },
  },
};

export const icedMatchaLatte: Recipe = {
  id: "iced-matcha-latte",
  name: { tr: "Buzlu Matcha Latte", en: "Iced Matcha Latte" },
  description: { tr: "Buzlu sütün üstünde yeşil bir matcha katmanı.", en: "A green layer of matcha over iced milk." },
  photo: require("../../../assets/photos/iced-matcha-latte.webp"),
  category: "diger",
  tags: ["sutlu", "soguk"],
  profile: { strength: 0, sweetness: 0, milkiness: 2 },
  servingMl: 300,
  methods: [
    {
      id: "kase",
      label: { tr: "Kasede çırparak", en: "Whisked in a bowl" },
      equipment: EQUIPMENT,
      ingredients: [...MATCHA_INGREDIENTS, MILK, ICE],
      steps: steps(),
    },
  ],
  aromas: [PLAIN, VANILLA, STRAWBERRY, MANGO],
};
