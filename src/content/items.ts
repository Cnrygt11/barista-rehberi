import type { Item } from "./types";

const ing = (id: string, name: string, category: string): Item => ({
  id,
  name,
  kind: "ingredient",
  category,
});
const eq = (id: string, name: string, category: string): Item => ({
  id,
  name,
  kind: "equipment",
  category,
});

export const ITEMS: readonly Item[] = [
  ing("kahve-cekirdegi", "Kahve çekirdeği", "Kahve"),
  ing("filtre-kahve", "Öğütülmüş kahve", "Kahve"),
  ing("turk-kahvesi", "Türk kahvesi", "Kahve"),
  ing("hazir-kahve", "Hazır kahve", "Kahve"),
  ing("sut", "Süt", "Süt ürünleri"),
  ing("krema", "Krema", "Süt ürünleri"),
  ing("dondurma", "Vanilyalı dondurma", "Süt ürünleri"),
  ing("seker", "Şeker", "Tatlandırıcılar"),
  ing("karamel-surubu", "Karamel şurubu", "Tatlandırıcılar"),
  ing("vanilya-surubu", "Vanilya şurubu", "Tatlandırıcılar"),
  ing("cikolata-sosu", "Çikolata sosu", "Tatlandırıcılar"),
  ing("su", "Su", "Diğer"),
  ing("buz", "Buz", "Diğer"),
  ing("kakao", "Kakao", "Diğer"),
  ing("tonik", "Tonik", "Diğer"),
  eq("espresso-makinesi", "Espresso makinesi", "Kahve makineleri"),
  eq("moka-pot", "Moka pot", "Demleme ekipmanı"),
  eq("cezve", "Cezve", "Demleme ekipmanı"),
  eq("v60", "V60", "Demleme ekipmanı"),
  eq("chemex", "Chemex", "Demleme ekipmanı"),
  eq("french-press", "French press", "Demleme ekipmanı"),
  eq("aeropress", "Aeropress", "Demleme ekipmanı"),
  eq("sut-kopurtucu", "Süt köpürtücü", "Aksesuarlar"),
  eq("kahve-degirmeni", "Kahve değirmeni", "Aksesuarlar"),
  eq("terazi", "Terazi", "Aksesuarlar"),
  eq("su-isiticisi", "Su ısıtıcısı", "Aksesuarlar"),
  eq("blender", "Blender", "Aksesuarlar"),
  eq("mikser", "Mikser", "Aksesuarlar"),
  eq("fincan", "Fincan", "Aksesuarlar"),
  eq("bardak", "Bardak", "Aksesuarlar"),
];

export function getItem(id: string): Item | undefined {
  return ITEMS.find((item) => item.id === id);
}
