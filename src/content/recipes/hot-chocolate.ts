// Sıcak Çikolata (içerik 3. grup, diğer içecekler). Değerler tarif-kaynaklari.md §15 D1'den (kullanıcı onaylı, 2026-12-18):
// 250 ml süt kaynatmadan ısıtılır, ocaktan alınır; ince doğranmış tablet çikolata (bitter 50 g + isteğe göre 2 çay kaşığı
// şeker, sütlü 50 g, beyaz 60 g) çırparak eritilir; köpürtülür. Çırpma sayacı 60 sn (Claude'un seçimi).
import type { LocalizedText } from "../../i18n/lang";
import type { Aroma, Method, Recipe, Step } from "../types";

interface Chocolate {
  itemId: string;
  grams: number;
  /** "bitter çikolatayı" */
  it: LocalizedText;
  sugar: boolean;
}

const DARK: Chocolate = { itemId: "bitter-cikolata", grams: 50, it: { tr: "bitter çikolatayı", en: "dark chocolate" }, sugar: true };
const MILK_CHOC: Chocolate = { itemId: "sutlu-cikolata", grams: 50, it: { tr: "sütlü çikolatayı", en: "milk chocolate" }, sugar: false };
const WHITE: Chocolate = { itemId: "beyaz-cikolata", grams: 60, it: { tr: "beyaz çikolatayı", en: "white chocolate" }, sugar: false };

function body(c: Chocolate): Required<Pick<Method, "ingredients" | "steps">> {
  const melt: LocalizedText = c.sugar
    ? { tr: "Ocaktan al, çikolatayı ve istersen 2 çay kaşığı şekeri ekle; yaklaşık 1 dakika, eriyip pürüzsüz olana kadar çırp.", en: "Take it off the heat, add the chocolate and, if you like, 2 teaspoons of sugar; whisk for about 1 minute, until melted and smooth." }
    : { tr: "Ocaktan al, çikolatayı ekle ve yaklaşık 1 dakika, eriyip pürüzsüz olana kadar çırp.", en: "Take it off the heat, add the chocolate and whisk for about 1 minute, until melted and smooth." };
  const meltTip: LocalizedText =
    c === WHITE
      ? { tr: "Beyaz çikolata kolay yanar; ateşe geri koyma, yalnızca sıcak sütte erit.", en: "White chocolate burns easily; don't put it back on the heat, melt it only in the hot milk." }
      : { tr: "Parça kalırsa tencereyi kısık ateşe geri koy ve kaynatmadan çırpmaya devam et.", en: "If pieces remain, put the pot back on low heat and keep whisking without letting it boil." };
  const steps: Step[] = [
    {
      text: { tr: `${c.grams} g ${c.it.tr} ince ince doğra.`, en: `Finely chop ${c.grams} g of ${c.it.en}.` },
      // Katı çikolata: sayaç yok (sayaç birimi sıvı için ml).
      animation: { type: "pour", vessel: "cup", params: { liquid: "chocolate", cold: true } },
      tip: {
        tr: "Tablet çikolata kullan; damla çikolata zor erir ve parça bırakır. Küçük doğranan parçalar eşit erir.",
        en: "Use bar chocolate; chocolate chips melt poorly and leave lumps. Small pieces melt evenly.",
      },
    },
    {
      text: {
        tr: "250 ml sütü tencerede kısık-orta ateşte, karıştırarak ısıt; kenarlarda küçük kabarcıklar ve buhar görünce dur.",
        en: "Heat 250 ml of milk in a pot over low-medium heat, stirring; stop when small bubbles and steam appear at the edges.",
      },
      animation: { type: "steam", vessel: "pot", params: { base: ["milk"] } },
      tip: {
        tr: "Sütü kaynatma: çikolata ayrışıp taneli olur, süt de dibe tutar.",
        en: "Don't let the milk boil: the chocolate separates and turns grainy, and the milk catches on the bottom.",
      },
    },
    {
      text: melt,
      animation: { type: "whisk", vessel: "pot", params: { base: ["milk", "chocolate"] } },
      timerSec: 60,
      tip: meltTip,
    },
    {
      text: { tr: "Çırpma teliyle hızla çırparak köpürt.", en: "Whisk briskly to froth it." },
      animation: { type: "whisk", vessel: "pot", params: { base: ["chocolate"], foam: true } },
      tip: { tr: "Süt köpürtücün varsa onunla da köpürtebilirsin.", en: "You can also froth it with a milk frother if you have one." },
    },
    {
      text: { tr: "Kupaya dök.", en: "Pour into a mug." },
      animation: { type: "pour", vessel: "cup", params: { liquid: "chocolate" } },
    },
  ];
  return {
    ingredients: [
      { itemId: "sut", amount: { tr: "250 ml (tam yağlı)", en: "250 ml (whole)" } },
      { itemId: c.itemId, amount: { tr: `${c.grams} g`, en: `${c.grams} g` } },
      ...(c.sugar ? [{ itemId: "seker", amount: { tr: "2 çay kaşığı", en: "2 teaspoons" }, optional: true }] : []),
    ],
    steps,
  };
}

const aroma = (id: string, label: LocalizedText, c: Chocolate): Aroma => ({ id, label, methods: { tencere: body(c) } });

export const hotChocolate: Recipe = {
  id: "hot-chocolate",
  name: { tr: "Sıcak Çikolata", en: "Hot Chocolate" },
  description: { tr: "Sıcak sütte çırparak eritilmiş tablet çikolata.", en: "Bar chocolate whisked into hot milk until smooth." },
  photo: require("../../../assets/photos/hot-chocolate.webp"),
  category: "diger",
  tags: ["sutlu", "tatli"],
  profile: { strength: 0, sweetness: 2, milkiness: 3 },
  servingMl: 270,
  methods: [
    {
      id: "tencere",
      label: { tr: "Tencerede", en: "In a pot" },
      equipment: [{ itemId: "sut-kopurtucu", optional: true }, { itemId: "fincan" }],
      ...body(DARK),
    },
  ],
  aromas: [
    { id: "bitter", label: { tr: "Bitter", en: "Dark" } },
    aroma("sutlu", { tr: "Sütlü", en: "Milk chocolate" }, MILK_CHOC),
    aroma("beyaz-cikolata", { tr: "Beyaz çikolata", en: "White chocolate" }, WHITE),
  ],
};
