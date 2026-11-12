# Aşama 4: Level, Tasarım

- **Tarih:** 2026-11-12
- **Ana spec:** `2026-11-10-barista-rehberi-design.md` (§4.2, §4.4, §4.6, §5.2, §7.1, §7.2, §10.4, §15)
- **Kapsam:** tamamlanma kaydı, XP/level/unvan, rozetler, Barista Yolu ekranı, Profil'de ilerleme, kapanış ekranında kazanımlar, Keşfet kartında ✓.
- **Kapsam dışı:** Google girişi, senkron, hesap silme (Aşama 5). Tamamlanma geçmişi listesi, kaydı geri alma.

## 1. Amaç ve başarı ölçütü

Kullanıcı bir tarifi bitirip "Yaptım!"a bastığında bu kalıcı olarak kaydedilir. Kullanıcı kazandığı XP'yi, varsa level atlamasını ve yeni rozetlerini hemen görür. Barista Yolu sekmesi sıradaki kahveyi önerir, Profil ise toplam ilerlemeyi gösterir.

Başarı şu durumlarla ölçülür:
- Uygulama kapatılıp açıldığında kayıtlar, level ve rozetler aynı kalır.
- Aşama 3'te girilmiş envanter ve alışveriş listesi geçişte kaybolmaz.
- Çift dokunma tek kayıt üretir.
- Bütün hesaplar saf fonksiyonlarla yapılır ve birim testlerle kapsanır.

## 2. Verilen kararlar

| Konu | Karar |
|---|---|
| Kayıt yeri | Mevcut `user-state` kaydı v2'ye geçer, `completions` aynı kayıtta tutulur. Aşama 5'teki tek Firestore belgesiyle bire bir eşleşir. |
| Türetilmiş veri | XP, level, unvan ve rozetler saklanmaz, her seferinde kayıtlardan hesaplanır (ana spec §3). |
| Rozetler ve küçük katalog | Kurallar katalogdan genel olarak hesaplanır. Şu an 3 tarif olduğu için bazı rozetler kolay kazanılır, "Gezgin" ise kazanılamaz. Bu durum Aşama 6'da katalog büyüyünce kendiliğinden düzelir. |
| Kutlama | Tek ekranda sıralı açılış: XP sayarak artar, çubuk dolar, ardından level şeridi ve rozet kartları belirir. |
| Kayıt kimliği | `expo-crypto` `randomUUID()`. Paket Expo Go'da hazır gelir, `npx expo install expo-crypto` ile eklenir. |

## 3. Veri modeli (`src/domain/userState.ts`)

```ts
export type Completion = { id: string; recipeId: string; methodId: string; at: number };
export type UserState = { inventory: Inventory; shoppingList: ShoppingList; completions: Completion[] };
```

- `EMPTY_USER_STATE.completions = []`.
- `VERSION = 2`. `serializeUserState` dört alanı birlikte yazar: `v`, `inventory`, `shoppingList` ve `completions`.
- `parseStoredUserState` sürüme göre şöyle davranır:
  - **v1:** envanter ve liste önceki kurallarla okunur, `completions: []` olur.
  - **v2:** envanter ve liste aynı kurallarla okunur. `completions` dizi değilse boş dizi sayılır, envanter ve liste yine korunur.
  - **Başka sürüm ya da bozuk JSON:** boş durum (değişmedi).
- Bir tamamlanma satırı yalnızca biçimi bozuksa atılır:
  - Satır bir nesne değil.
  - `id` boş ya da metin değil.
  - `recipeId` ya da `methodId` metin değil.
  - `at` sonlu bir sayı değil.
  - `id` daha önce görülmüş (tekrar).
- `recipeId` katalogda olmayan ya da `methodId` o tarifte olmayan kayıt **korunur** (ana spec §5.2, kayıtlar silinmez; aşama sonu incelemesiyle değişti). Hesaplar bu kayıtları yok sayar: 0 XP, rozet ve Yol'a etkisi yok.
- Kalan satırlar önce `at`, eşitse `id` sırasıyla tutulur.
- Kayıtlar yalnızca eklenir, silinmez (ana spec §5.2).

## 4. Depo (`src/store/userStore.ts`)

- Yeni işlem `complete(recipeId: string, methodId: string): Completion`, oluşturduğu kaydı döner. Kaydın `id`'si `Crypto.randomUUID()`'den, `at` değeri `Date.now()`'dan gelir. Kayıt dizinin sonuna eklenir.
- Kalıcı yazma aboneliği, `completions` değiştiğinde de kv-store'a yazar.
- Testlerde `expo-crypto` taklit edilir (sıralı sahte kimlikler).

## 5. İlerleme (`src/domain/progression.ts`, saf)

### 5.1 XP

`replay(completions, recipes, path)` kayıtları sırayla gezer ve her kayıt için XP hesaplar:

- Tarifin ilk tamamlanması `difficulty × 30` XP getirir.
- 2. ile 6. tamamlanma arasındaki her tekrar `difficulty × 10` getirir. 7. ve sonrası 0 XP'dir.
- **Yol bonusu:** Kayıt anında Yol'da henüz yapılmamış ilk kahve bu tarifse ve bu, tarifin ilk tamamlanmasıysa XP × 1,5 olur. Zorluk 1–3 olduğu için sonuç her zaman tam sayıdır (45, 90, 135).
- Tamamlanmış tarif artık "sıradaki" olamaz, bu yüzden bonus kendiliğinden yalnızca ilk tamamlamaya uygulanır.
- Katalogda bulunmayan tarif 0 XP getirir. Normalde böyle bir kayıt okuma sırasında zaten atılır.

`replay` şu bilgileri döner:
- `totalXp`,
- kayıt başına XP listesi `{ id, xp, bonus }`,
- tarif başına tamamlanma sayısı.

### 5.2 Level ve unvan

- Level n'in eşiği `50 × n × (n − 1)` XP'dir: 0 · 100 · 300 · 600 · 1000 · 1500 · 2100 …
- `levelFor(xp)` şunları döner: `level`, `floor` (mevcut eşik), `ceil` (sonraki eşik) ve `title`.
- Unvanlar `src/content/titles.ts` dosyasında `LocalizedText` olarak tutulur:

| Level | tr | en |
|---|---|---|
| 1–2 | Çırak | Apprentice |
| 3–4 | Kahve Meraklısı | Coffee Enthusiast |
| 5–6 | Ev Baristası | Home Barista |
| 7–8 | Barista | Barista |
| 9–10 | Usta Barista | Master Barista |
| 11+ | Kahve Gurusu | Coffee Guru |

### 5.3 Kazanım farkı

`gains(before: Completion[], after: Completion[])` kapanış ekranına şunları verir:
- `xp`: kazanılan XP,
- `fromXp` ve `toXp`,
- `levelUp`: atlanılan yeni level ya da `null`,
- `newBadges`: `after`'da kazanılmış olup `before`'da kazanılmamış rozetler.

## 6. Rozetler

`src/content/badges.ts` dosyasında her rozetin `id`'si, `name` ve `description` alanları (`LocalizedText`), bir Ionicons simgesi ve bir kuralı bulunur. `src/domain/badges.ts` dosyasındaki `earnedBadges(completions, recipes, path)`, her rozet için kazanılma zamanını ya da `null` döner. Kazanılma zamanı, koşulu ilk sağlayan kaydın `at` değeridir.

| id | tr | en | Koşul | Simge |
|---|---|---|---|---|
| `ilk-fincan` | İlk Fincan | First Cup | İlk tamamlama | `cafe-outline` |
| `kasif` | Kâşif | Explorer | 5 farklı kahve | `compass-outline` |
| `gezgin` | Gezgin | Globetrotter | 15 farklı kahve | `earth-outline` |
| `koleksiyoncu` | Koleksiyoncu | Collector | Katalogdaki tüm kahveler | `albums-outline` |
| `soguk-ustasi` | Soğuk Kahve Ustası | Cold Coffee Master | `soguk` etiketli tümü | `snow-outline` |
| `demleme-kasifi` | Demleme Kâşifi | Brewing Explorer | `demleme` etiketli tümü | `flask-outline` |
| `sutlu-severler` | Sütlü Severler | Milk Lover | `sutlu` etiketli tümü | `water-outline` |
| `sabah-rutini` | Sabah Rutini | Morning Routine | Aynı kahveyi 5 kez yapmak | `sunny-outline` |
| `yolun-yarisi` | Yolun Yarısı | Halfway There | Yol'un yarısı (yukarı yuvarlanır) | `flag-outline` |
| `yol-tamam` | Barista Yolu Tamam | Barista Path Complete | Yol'un tamamı | `trophy-outline` |

Açıklamalar, rozetin nasıl kazanılacağını anlatan kısa cümlelerdir ("5 farklı kahve yap" / "Make 5 different coffees").

**Sınır durumu:** Etiketli ya da "tümü" türünden bir küme boşsa rozet kazanılmaz. Örneğin bugün `soguk` etiketli tarif yok; boş küme "hepsi yapıldı" sayılmaz.

## 7. Barista Yolu (`src/domain/path.ts`, saf)

- `nextOnPath(completions, path)`: henüz yapılmamış ilk Yol kahvesinin id'si; hepsi yapıldıysa `null`.
- `pathProgress(completions, path)`: `{ done, total }`.
- Katalogda olmayan Yol id'leri yok sayılır (doğrulayıcı zaten engelliyor).

## 8. Ekranlar

### 8.1 Kapanış ekranı (`app/kahve/[id]/adim.tsx`)

- **Kayıt:** "Yaptım!"a basılınca sırasıyla şunlar olur:
  1. Mevcut `completions` alınır.
  2. Bir `ref` ile korunan `complete(...)` çağrılır.
  3. `gains(before, after)` hesaplanır ve kapanış ekranına verilir.
  4. Zamanlayıcılar durdurulur (önceki gibi).

  `ref` korumasının iki sonucu vardır: ikinci dokunma kayıt eklemez, ekran yeniden çizilince de kayıt tekrarlanmaz.
- **Düzen:**
  1. Buharlı fincan, "Afiyet olsun" ve kahvenin adı (aynı kalır).
  2. Bonus varsa **"+90 XP · Yol bonusu"**, yoksa **"+60 XP"**. Rakam ~800 ms'de sayarak artar.
  3. XP çubuğu `fromXp`'den `toXp`'ye dolar; altında "LV n" yazar. Level atlanırsa çubuk sona kadar dolar, sıfırlanır ve yeni levelde devam eder.
  4. Level atlandıysa "LEVEL 3 · Kahve Meraklısı" şeridi belirir.
  5. Yeni rozetler `BadgeCard` olarak, 150 ms arayla sırayla belirir.
  6. "Tarife dön" butonu.
- Kazanım anında `Haptics.notificationAsync(Success)` çağrılır. Level atlama ya da rozet varsa bir kez daha çağrılır.
- **Animasyonları azalt:** Her şey son haliyle, hareketsiz ve hemen görünür. Titreşim yine olur.
- **Ekran okuyucu:** Tek bir duyuru yapılır, örneğin "60 XP kazandın. Level 3'e çıktın: Kahve Meraklısı. Yeni rozet: İlk Fincan."
- **Yeni bileşenler:** `src/ui/XpGain.tsx` (sayaç ve çubuk), `src/ui/XpBar.tsx` (Profil ile ortak çubuk), `src/ui/BadgeCard.tsx`.

### 8.2 Barista Yolu (`app/(tabs)/yol.tsx`)

"Yakında" ekranı kaldırılır, yerine şunlar gelir:
- **Başlık bölümü:** Başlık, iri "2 / 3" rakamı ve ilerleme çubuğu.
- **Rota:** Dikey bir çizgi üzerinde her durak bir kahvedir. Her durakta sıra numarası, ad ve zorluk yazar. Yapılmış durakta ✓ ve dolu nokta, yapılmamış durakta boş nokta bulunur.
- **Sıradaki durak:** Daha büyük ve vurgulu bir karttır. Üstünde "SIRADAKİ" etiketi ve "İlk yapışta +%50 XP" notu bulunur.
- Her durağa dokunulunca Detay açılır. Kilit yoktur.
- Rota bittiyse başlıkta "Barista Yolu tamam" yazar ve sıradaki kartı gösterilmez.

### 8.3 Profil (`app/(tabs)/profil.tsx`)

- **Ana kart:** İri "LV 3" ve unvan, ardından `XpBar` ve "240 / 300 XP" yazısı, en altta "Toplam 7 kahve" (tekrarlar dahil tüm kayıtların sayısı).
- **Boş durum** (hiç kayıt yoksa): Ana kart LV 1 ve "Çırak" gösterir. Altında "İlk kahveni yap, XP kazanmaya başla" metni ve Barista Yolu sekmesine giden bir `Button` yer alır.
- **Rozetler:** "Rozetler · 2 / 10" başlığı ve 2 sütunlu `BadgeCard` ızgarası. Her kartta madalyon içinde simge, ad ve açıklama bulunur. Kazanılmamış rozet soluk (düşük opaklık) görünür. Ekran okuyucu etiketi "İlk Fincan, kazanıldı" ya da "Gezgin, kazanılmadı. 15 farklı kahve yap" biçimindedir.
- Dil ve tema ayarları en altta, değişmeden kalır.

### 8.4 Keşfet kartı (`src/ui/RecipeCard.tsx`)

- Yeni `done: boolean` prop'u eklenir. `true` ise fotoğrafın sağ üst köşesinde küçük ✓ rozeti görünür ve ekran okuyucu etiketine "yapıldı" eklenir.
- Kartı kullanan ekranlar (Keşfet ızgarası ve şeritler) değeri depodaki kayıtlardan hesaplar.

### 8.5 Ortak

- Bütün metinler `t` (`tr.ts`/`en.ts`) ve `loc` üzerinden gelir, iki dilde yazılır. İngilizce tekil/çoğul ayrımı gereken yerlerde ayrı anahtar kullanılır (Aşama 3'teki örnek gibi).
- Butonlar `Button` bileşeniyle yapılır. Görsel dil "Bar tezgâhı"dır: iri rakamlar, kenarlıksız yüzeyler.
- Depodan türetilen değerler, kayıt dizisi değişmedikçe yeniden hesaplanmaz (`useMemo`).

## 9. Doğrulayıcı

`validateCatalog` şu kontrollerle genişler:
- Rozet ve unvan metinleri iki dilde dolu olmalı.
- Rozet id'leri benzersiz olmalı.
- Rozet kurallarında geçen etiketler `TAG_IDS` içinde bulunmalı.

## 10. Test

**Birim testler (saf fonksiyonlar):**
- **userState:** v1→v2 geçişi envanteri ve listeyi korur. Bozuk ya da tekrar eden tamamlanma satırları atılır, sıralama doğru yapılır, serileştirme gidiş-dönüşü kayıpsızdır.
- **progression:**
  - ilk yapış, tekrar ve 5 tekrar sınırı (7. kayıt 0 XP),
  - Yol bonusu: sıradaki kahvede verilir, sıra dışındaki kahvede verilmez, tekrarda verilmez,
  - level eşik sınırları (99/100, 299/300),
  - unvan sınırları,
  - `gains` için level atlama ve yeni rozet.
- **badges:** Her kural için kazanılma ve kazanılmama durumu, kazanılma zamanı ve boş küme sınırı test edilir.
- **path:** `nextOnPath` ve `pathProgress` test edilir.
- **userStore:** `complete` kaydı ekler ve kv-store'a yazar.

**Ekran testleri:**
- **Adım Modu:** "Yaptım!" tek kayıt ekler (çift dokunmada da), kapanış ekranı XP'yi ve yeni rozeti gösterir.
- **Yol:** Sıradaki kahve vurgulanır ve dokunulunca Detay'a gider. Rota bitince "tamam" görünür.
- **Profil:** Boş durum, level ve XP yazısı, kazanılmış ve soluk rozet etiketleri test edilir.
- **Keşfet:** ✓ yalnızca yapılmış kartta görünür.

Bu testlerde depo, render'dan önce `act` olmadan doldurulur (Aşama 3 bulgusu).

## 11. Riskler

- **Geçiş hatası veri kaybettirir.** v1 kayıtlarla gidiş-dönüş testleri bunu korur. Okuma sırasında geri yazılmaması kuralı sürer.
- **Kutlama animasyonu telefonda takılabilir.** Animasyonlar Reanimated paylaşımlı değerleriyle yapılır; sayaç metni JS tarafında en fazla 30 kez güncellenir.
