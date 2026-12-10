// Kahve aromalarının ortak parçaları (katalog genişlemesi, içerik 1. grup).
// Değerler tarif-kaynaklari.md §13'ten (kullanıcı onaylı, 2026-12-10).
import type { LiquidId, VesselId } from "../../animation/types";
import type { LocalizedText } from "../../i18n/lang";
import type { Step } from "../types";

export const PLAIN = { id: "sade", label: { tr: "Sade", en: "Plain" } };

/** Şuruplu aromalar: Latte, Iced Latte ve Cappuccino'da aynı üçlü. `name` cümle içinde kullanılır. */
export interface Syrup {
  id: string;
  label: LocalizedText;
  itemId: string;
  name: LocalizedText;
}

export const SYRUPS: readonly Syrup[] = [
  { id: "vanilya", label: { tr: "Vanilya", en: "Vanilla" }, itemId: "vanilya-surubu", name: { tr: "vanilya şurubu", en: "vanilla syrup" } },
  { id: "karamel", label: { tr: "Karamel", en: "Caramel" }, itemId: "karamel-siropu", name: { tr: "karamel şurubu", en: "caramel syrup" } },
  { id: "findik", label: { tr: "Fındık", en: "Hazelnut" }, itemId: "findik-surubu", name: { tr: "fındık şurubu", en: "hazelnut syrup" } },
];

/** Vanilla Latte'den taşınan ipucu (§4: 15–30 ml); yalnızca vanilyada. */
export const VANILLA_MORE_TIP: LocalizedText = {
  tr: "Daha tatlı seversen şurubu 30 ml'ye kadar artırabilirsin.",
  en: "If you like it sweeter, you can go up to 30 ml of syrup.",
};

/** Buzlu içeceklerde dipte kalan tatlandırıcı için son adımın ipucu. */
export const stirBeforeDrinkingTip = (what: LocalizedText): LocalizedText => ({
  tr: `İçmeden önce karıştır; ${what.tr} dipte kalır.`,
  en: `Stir before drinking; the ${what.en} stays at the bottom.`,
});

/** Kaba oda sıcaklığındaki bir tatlandırıcı koyma adımı: buharsız. */
export function putStep(text: LocalizedText, vessel: VesselId, liquid: LiquidId, amount?: number, tip?: LocalizedText): Step {
  return {
    text,
    animation: { type: "pour", vessel, params: { liquid, ...(amount !== undefined ? { amount } : {}), cold: true } },
    ...(tip ? { tip } : {}),
  };
}
