import type { LocalizedText } from "../i18n/lang";
import type { Item } from "./types";

const L = (tr: string, en: string): LocalizedText => ({ tr, en });

const ing = (id: string, name: LocalizedText, category: LocalizedText): Item => ({
  id,
  name,
  kind: "ingredient",
  category,
});
const eq = (id: string, name: LocalizedText, category: LocalizedText): Item => ({
  id,
  name,
  kind: "equipment",
  category,
});

export const ITEMS: readonly Item[] = [
  ing("kahve-cekirdegi", L("Kahve çekirdeği", "Coffee beans"), L("Kahve", "Coffee")),
  ing("filtre-kahve", L("Öğütülmüş kahve", "Ground coffee"), L("Kahve", "Coffee")),
  ing("turk-kahvesi", L("Türk kahvesi", "Turkish coffee"), L("Kahve", "Coffee")),
  ing("hazir-kahve", L("Hazır kahve", "Instant coffee"), L("Kahve", "Coffee")),
  ing("sut", L("Süt", "Milk"), L("Süt ürünleri", "Dairy")),
  ing("krema", L("Krema", "Cream"), L("Süt ürünleri", "Dairy")),
  ing("dondurma", L("Vanilyalı dondurma", "Vanilla ice cream"), L("Süt ürünleri", "Dairy")),
  ing("seker", L("Şeker", "Sugar"), L("Tatlandırıcılar", "Sweeteners")),
  // Kimlik kullanıcı envanterine bağlı olduğu için değişmez; tariflerdeki kullanımı karamel sos (Aşama 6).
  ing("karamel-surubu", L("Karamel sos", "Caramel sauce"), L("Tatlandırıcılar", "Sweeteners")),
  ing("vanilya-surubu", L("Vanilya şurubu", "Vanilla syrup"), L("Tatlandırıcılar", "Sweeteners")),
  ing("cikolata-sosu", L("Çikolata sosu", "Chocolate sauce"), L("Tatlandırıcılar", "Sweeteners")),
  // Kahve aromaları (içerik 1. grup). `karamel-surubu` kimliği karamel sosa ait; şurup ayrı öğe.
  ing("karamel-siropu", L("Karamel şurubu", "Caramel syrup"), L("Tatlandırıcılar", "Sweeteners")),
  ing("findik-surubu", L("Fındık şurubu", "Hazelnut syrup"), L("Tatlandırıcılar", "Sweeteners")),
  ing("nane-surubu", L("Nane şurubu", "Mint syrup"), L("Tatlandırıcılar", "Sweeteners")),
  ing("beyaz-cikolata-sosu", L("Beyaz çikolata sosu", "White chocolate sauce"), L("Tatlandırıcılar", "Sweeteners")),
  ing("bal", L("Bal", "Honey"), L("Tatlandırıcılar", "Sweeteners")),
  ing("yogunlastirilmis-sut", L("Şekerli yoğunlaştırılmış süt", "Sweetened condensed milk"), L("Süt ürünleri", "Dairy")),
  // Yeni kahveler (içerik 2. grup): Çalkalanmış Buzlu Espresso'nun esmer şekerli aroması.
  ing("esmer-seker", L("Esmer şeker", "Brown sugar"), L("Tatlandırıcılar", "Sweeteners")),
  // Diğer içecekler (içerik 3. grup).
  ing("yogurt", L("Yoğurt", "Yogurt"), L("Süt ürünleri", "Dairy")),
  ing("bitter-cikolata", L("Bitter çikolata", "Dark chocolate"), L("Çikolata", "Chocolate")),
  ing("sutlu-cikolata", L("Sütlü çikolata", "Milk chocolate"), L("Çikolata", "Chocolate")),
  ing("beyaz-cikolata", L("Beyaz çikolata", "White chocolate"), L("Çikolata", "Chocolate")),
  ing("matcha", L("Matcha", "Matcha"), L("Çay", "Tea")),
  ing("siyah-cay", L("Siyah çay (poşet)", "Black tea (bags)"), L("Çay", "Tea")),
  ing("hibiskus", L("Kurutulmuş hibiskus", "Dried hibiscus"), L("Çay", "Tea")),
  ing("kakule", L("Kakule", "Cardamom"), L("Baharatlar", "Spices")),
  ing("karanfil", L("Karanfil", "Cloves"), L("Baharatlar", "Spices")),
  ing("karabiber", L("Karabiber (tane)", "Black peppercorns"), L("Baharatlar", "Spices")),
  ing("zencefil", L("Toz zencefil", "Ground ginger"), L("Baharatlar", "Spices")),
  ing("cilek", L("Çilek", "Strawberries"), L("Meyve", "Fruit")),
  ing("muz", L("Muz", "Banana"), L("Meyve", "Fruit")),
  ing("mango", L("Mango", "Mango"), L("Meyve", "Fruit")),
  ing("orman-meyvesi", L("Donmuş orman meyvesi", "Frozen mixed berries"), L("Meyve", "Fruit")),
  ing("karpuz", L("Karpuz", "Watermelon"), L("Meyve", "Fruit")),
  ing("limon", L("Limon", "Lemon"), L("Meyve", "Fruit")),
  ing("misket-limonu", L("Misket limonu", "Lime"), L("Meyve", "Fruit")),
  { ...ing("su", L("Su", "Water"), L("Diğer", "Other")), basic: true },
  ing("buz", L("Buz", "Ice"), L("Diğer", "Other")),
  ing("kakao", L("Kakao", "Cocoa"), L("Diğer", "Other")),
  ing("tonik", L("Tonik", "Tonic water"), L("Diğer", "Other")),
  ing("tarcin", L("Tarçın", "Cinnamon"), L("Diğer", "Other")),
  ing("damla-sakizi", L("Damla sakızı", "Mastic"), L("Diğer", "Other")),
  ing("meyve-suyu", L("Meyve suyu", "Fruit juice"), L("Diğer", "Other")),
  ing("seftali-nektari", L("Şeftali nektarı", "Peach nectar"), L("Diğer", "Other")),
  ing("maden-suyu", L("Sade soda (maden suyu)", "Sparkling water"), L("Diğer", "Other")),
  ing("taze-nane", L("Taze nane", "Fresh mint"), L("Diğer", "Other")),
  eq("espresso-makinesi", L("Espresso makinesi", "Espresso machine"), L("Kahve makineleri", "Coffee machines")),
  eq("filtre-kahve-makinesi", L("Filtre kahve makinesi", "Drip coffee maker"), L("Kahve makineleri", "Coffee machines")),
  eq("moka-pot", L("Moka pot", "Moka pot"), L("Demleme ekipmanı", "Brewing gear")),
  eq("cezve", L("Cezve", "Cezve"), L("Demleme ekipmanı", "Brewing gear")),
  eq("v60", L("V60", "V60"), L("Demleme ekipmanı", "Brewing gear")),
  eq("chemex", L("Chemex", "Chemex"), L("Demleme ekipmanı", "Brewing gear")),
  eq("french-press", L("French press", "French press"), L("Demleme ekipmanı", "Brewing gear")),
  eq("aeropress", L("AeroPress", "AeroPress"), L("Demleme ekipmanı", "Brewing gear")),
  eq("sut-kopurtucu", L("Süt köpürtücü", "Milk frother"), L("Aksesuarlar", "Accessories")),
  eq("kahve-degirmeni", L("Kahve değirmeni", "Coffee grinder"), L("Aksesuarlar", "Accessories")),
  eq("terazi", L("Terazi", "Scale"), L("Aksesuarlar", "Accessories")),
  eq("su-isiticisi", L("Su ısıtıcısı", "Kettle"), L("Aksesuarlar", "Accessories")),
  eq("blender", L("Blender", "Blender"), L("Aksesuarlar", "Accessories")),
  eq("mikser", L("Mikser", "Hand mixer"), L("Aksesuarlar", "Accessories")),
  eq("havan", L("Havan", "Mortar and pestle"), L("Aksesuarlar", "Accessories")),
  eq("shaker", L("Shaker", "Shaker"), L("Aksesuarlar", "Accessories")),
  eq("matcha-cirpicisi", L("Matcha çırpıcısı", "Matcha whisk"), L("Aksesuarlar", "Accessories")),
  eq("narenciye-sikacagi", L("Narenciye sıkacağı", "Citrus squeezer"), L("Aksesuarlar", "Accessories")),
  { ...eq("fincan", L("Fincan", "Cup"), L("Aksesuarlar", "Accessories")), basic: true },
  { ...eq("bardak", L("Bardak", "Glass"), L("Aksesuarlar", "Accessories")), basic: true },
];

const BY_ID: ReadonlyMap<string, Item> = new Map(ITEMS.map((item) => [item.id, item]));

export function getItem(id: string): Item | undefined {
  return BY_ID.get(id);
}

/**
 * Envanter ekranının bölümleri: önce ekipman, sonra malzeme kategorileri,
 * her grupta sözlükteki ilk görünüş sırasıyla. Temel öğeler yok.
 * `key` dilden bağımsızdır (category.en).
 */
export function inventorySections(): { key: string; category: LocalizedText; items: Item[] }[] {
  const sections = new Map<string, { key: string; category: LocalizedText; items: Item[] }>();
  for (const kind of ["equipment", "ingredient"] as const) {
    for (const item of ITEMS) {
      if (item.kind !== kind || item.basic) continue;
      const key = item.category.en;
      const section = sections.get(key) ?? { key, category: item.category, items: [] };
      section.items.push(item);
      sections.set(key, section);
    }
  }
  return [...sections.values()];
}

/** Sözlükte olan öğe (kayıtta sözlük dışı id kalabilir; ekranlar onu göstermez). */
export function isKnownItem(id: string): boolean {
  return BY_ID.has(id);
}

export function isBasic(id: string): boolean {
  return getItem(id)?.basic === true;
}
