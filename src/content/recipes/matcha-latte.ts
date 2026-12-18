// Matcha Latte (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D5'ten (kullanıcı onaylı, 2026-12-18):
// Ippodo: 3 g (1,5 silme çay kaşığı) matcha elenir, 100 ml ~80 °C su (kaynar su fincana dökülerek soğutulur),
// M çizerek 15 sn çırpılır; 100 ml ılık ya da köpürtülmüş süt. Vanilya 10 ml şurup, Bal 2 çay kaşığı.
import type { LiquidId, VesselId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";
import { PLAIN, putStep } from "./aromas";
import { THERMOMETER_TIP } from "./steps";

/** Matchanın malzemeleri (iki tarifte aynı). */
export const MATCHA_INGREDIENTS: Method["ingredients"] = [
  { itemId: "matcha", amount: { tr: "3 g (1,5 silme çay kaşığı)", en: "3 g (1.5 level teaspoons)" } },
  { itemId: "su", amount: { tr: "100 ml (yaklaşık 80 °C)", en: "100 ml (about 80 °C)" } },
];

/** Matchanın ekipmanı: çırpıcı isteğe bağlı (süt köpürtücü ya da küçük çırpma teli olur). */
export const MATCHA_EQUIPMENT: Method["equipment"] = [
  { itemId: "su-isiticisi" },
  { itemId: "matcha-cirpicisi", optional: true },
  { itemId: "terazi", optional: true },
];

/** Suyu ısıtma: kaynar su fincana dökülünce ~80 °C'ye iner (Ippodo; termometre gerekmez). */
export const MATCHA_WATER_STEP: Step = {
  text: { tr: "100 ml suyu kaynat ve bir fincana dök; böylece yaklaşık 80 °C'ye iner.", en: "Boil 100 ml of water and pour it into a cup; this brings it down to about 80 °C." },
  animation: { type: "pour", vessel: "cup", params: { liquid: "water", amount: 100 } },
  tip: {
    tr: "Kaynar suyu doğrudan matchaya dökme; su ne kadar sıcaksa matcha o kadar acı olur.",
    en: "Don't pour boiling water straight onto the matcha; the hotter the water, the more bitter the matcha.",
  },
};

/** Ele, suyu ekle, 15 sn çırp: kasede çırpılmış matcha. */
export const MATCHA_WHISK_STEPS: Step[] = [
  {
    text: { tr: "3 g (1,5 silme çay kaşığı) matchayı süzgeçten bir kaseye ele.", en: "Sift 3 g (1.5 level teaspoons) of matcha into a bowl." },
    // Toz: sayaç yok (sayaç birimi sıvı için ml).
    animation: { type: "pour", vessel: "cup", params: { liquid: "matcha", cold: true } },
    tip: {
      tr: "Matchanın topaklanması normaldir; elemek topakları dağıtır ve çırpmayı kolaylaştırır.",
      en: "Clumping is normal for matcha; sifting breaks up the lumps and makes whisking easier.",
    },
  },
  {
    text: { tr: "Fincandaki 80 °C suyu matchanın üstüne dök.", en: "Pour the 80 °C water from the cup over the matcha." },
    animation: { type: "pour", vessel: "cup", params: { liquid: "water", amount: 100, base: ["matcha"] } },
  },
  {
    text: {
      tr: "Çırpıcıyla M çizerek 15 saniye kuvvetle çırp; bitirirken yalnızca üstteki köpüğü yavaşça gezdir.",
      en: "Whisk hard for 15 seconds in an M shape; to finish, gently skim just the foam on top.",
    },
    animation: { type: "whisk", vessel: "cup", params: { base: ["matcha"], foam: true } },
    timerSec: 15,
    tip: {
      tr: "Daire çizme ve 15 saniyeyi geçme; uzun çırpmak acılaştırır. Çırpıcın yoksa süt köpürtücü ya da küçük bir çırpma teli kullan.",
      en: "Don't stir in circles and don't go past 15 seconds; whisking longer makes it bitter. No whisk? Use a milk frother or a small whisk.",
    },
  },
];

/** Aromanın fincana ya da bardağa konan tatlandırıcısı. */
interface Sweetener {
  itemId: string;
  amount: LocalizedText;
  /** "10 ml vanilya şurubu" */
  put: LocalizedText;
  amountMl?: number;
  liquid: LiquidId;
}

const VANILLA: Sweetener = {
  itemId: "vanilya-surubu",
  amount: { tr: "10 ml (2 çay kaşığı)", en: "10 ml (2 teaspoons)" },
  put: { tr: "10 ml vanilya şurubu", en: "10 ml of vanilla syrup" },
  amountMl: 10,
  liquid: "syrup",
};
const HONEY: Sweetener = {
  itemId: "bal",
  amount: { tr: "2 çay kaşığı", en: "2 teaspoons" },
  put: { tr: "2 çay kaşığı bal", en: "2 teaspoons of honey" },
  liquid: "syrup",
};

const MILK = { itemId: "sut", amount: { tr: "100 ml", en: "100 ml" } };

function steps(s?: Sweetener): Step[] {
  const below: LiquidId[] = s ? [s.liquid] : [];
  const into = s
    ? { tr: "Matchayı fincandaki tatlandırıcının üstüne dök ve karıştır.", en: "Pour the matcha over the sweetener in the cup and stir." }
    : { tr: "Matchayı bir fincana dök.", en: "Pour the matcha into a cup." };
  const vessel: VesselId = "cup";
  return [
    MATCHA_WATER_STEP,
    ...MATCHA_WHISK_STEPS,
    {
      text: { tr: "100 ml sütü 60–65 °C'ye ısıt; istersen köpürt.", en: "Heat 100 ml of milk to 60–65 °C; froth it if you like." },
      animation: { type: "froth", vessel: "pitcher", params: { amount: 100 } },
      tip: THERMOMETER_TIP,
    },
    ...(s ? [putStep({ tr: `Bir fincana ${s.put.tr} koy.`, en: `Put ${s.put.en} in a cup.` }, vessel, s.liquid, s.amountMl)] : []),
    { text: into, animation: { type: "pour", vessel, params: { liquid: "matcha", base: below } } },
    {
      text: { tr: "Sütü matchanın üstüne dök.", en: "Pour the milk over the matcha." },
      animation: { type: "pour", vessel, params: { liquid: "milk", base: [...below, "matcha"] } },
    },
  ];
}

const aroma = (id: string, label: LocalizedText, s: Sweetener): Aroma => ({
  id,
  label,
  sweetness: 2,
  methods: { kase: { ingredients: [...MATCHA_INGREDIENTS, MILK, { itemId: s.itemId, amount: s.amount }], steps: steps(s) } },
});

export const matchaLatte: Recipe = {
  id: "matcha-latte",
  name: { tr: "Matcha Latte", en: "Matcha Latte" },
  description: { tr: "Topaksız çırpılmış matcha, üstünde ılık süt.", en: "Lump-free whisked matcha topped with warm milk." },
  photo: require("../../../assets/photos/matcha-latte.webp"),
  category: "diger",
  tags: ["sutlu"],
  profile: { strength: 0, sweetness: 0, milkiness: 2 },
  servingMl: 200,
  methods: [
    {
      id: "kase",
      label: { tr: "Kasede çırparak", en: "Whisked in a bowl" },
      equipment: [...MATCHA_EQUIPMENT, { itemId: "sut-kopurtucu", optional: true }, { itemId: "fincan" }],
      ingredients: [...MATCHA_INGREDIENTS, MILK],
      steps: steps(),
    },
  ],
  aromas: [
    PLAIN,
    aroma("vanilya", { tr: "Vanilya", en: "Vanilla" }, VANILLA),
    aroma("bal", { tr: "Bal", en: "Honey" }, HONEY),
  ],
};
