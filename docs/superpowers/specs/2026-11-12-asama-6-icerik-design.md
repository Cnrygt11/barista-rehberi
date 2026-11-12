# Aşama 6: İçerik, Tasarım

- **Tarih:** 2026-11-12
- **Ana spec:** `2026-11-10-barista-rehberi-design.md` (§10, §11.1, §15). Aşama sırası 4 → 6 → 5 → 7 (ana spec §14).
- **Kapsam:**
  - 26 yeni tarif, mevcut 3 tarifin gözden geçirilmesi,
  - 18 kahvelik Barista Yolu,
  - fotoğraf şablon promptu ve 29 fotoğraf,
  - doğrulayıcı ve katalog testlerinin genişletilmesi.
- **Kapsam dışı:**
  - yeni animasyon türü ya da yeni kap,
  - AeroPress alternatif yöntemleri (yalnızca AeroPress kahvesinin kendisi yazılır),
  - hesap ve senkron (Aşama 5),
  - mağaza görselleri (Aşama 7).
- **Çalışma ortamı:** Expo Go yeterli. Yeni yerel modül eklenmez.

## 1. Amaç ve başarı ölçütü

Kahveden anlamayan biri uygulamayı açıp elindekiyle yapabileceği bir kahveyi bulmalı ve baştan sona yapabilmeli (ana spec §1.2).

Başarı şu durumlarla ölçülür:
- Doğrulayıcı 29 tarifin hepsinde hatasız geçer.
- Her grubun içeriği bağımsız denetimden ve kullanıcının incelemesinden geçer.
- Her tarifin kendi fotoğrafı vardır.
- Kullanıcı yayından önce 5 farklı gruptan birer tarifi bizzat dener (ana spec §10.2).

## 2. Verilen kararlar

| Konu | Karar |
|---|---|
| İnceleme | Grup grup. Her grup sonunda TR/EN yan yana okunabilir bir sayfa (artifact). Kullanıcı düzeltir, sonra sonraki gruba geçilir. |
| Fotoğraflar | Bu aşamada, her grubun tarifleriyle birlikte. Şablon ilk grupta 1–2 deneme görseliyle onaylanır. |
| Alternatif yöntem | Espresso bazlı kahvelerde makine + Moka pot. Saf espresso çeşitlerinde (Espresso, Ristretto, Doppio, Lungo) yalnızca makine. |
| Kahve | Kahve içeren yöntemler `filtre-kahve` (öğütülmüş kahve) ister. Çekirdek ve değirmen eşdeğerliği zaten var (ana spec §7.3). Öğütme inceliği ipucunda yazılır. |
| Süt köpürtücü | Makine yöntemlerinde zorunlu. Moka yöntemlerinde isteğe bağlı, ipucunda kavanozda çalkalama anlatılır. |
| Animasyon | Yeni tür yok. Mevcut 11 parça ve 12 kapla yaklaşık gösterim. |

## 3. Kahve listesi ve yöntemler

Grup, kahvenin birincil etiketidir. Ek etiketler tarif yazılırken belirlenir ve inceleme sayfasında görünür (örn. Iced Mocha: `soguk` + `tatli` + `sutlu`).

| Grup | Kahve | id | Yöntemler |
|---|---|---|---|
| Sert & Yoğun | Espresso (mevcut) | `espresso` | makine |
| | Ristretto | `ristretto` | makine |
| | Doppio | `doppio` | makine |
| | Lungo | `lungo` | makine |
| | Americano | `americano` | makine, moka |
| | Türk Kahvesi | `turk-kahvesi` | cezve |
| Sütlü & Yumuşak | Latte (mevcut) | `latte` | makine, moka |
| | Cappuccino | `cappuccino` | makine, moka |
| | Flat White | `flat-white` | makine, moka |
| | Cortado | `cortado` | makine, moka |
| | Espresso Macchiato | `espresso-macchiato` | makine, moka |
| | Latte Macchiato | `latte-macchiato` | makine, moka |
| Tatlı | Mocha | `mocha` | makine, moka |
| | Caramel Macchiato | `caramel-macchiato` | makine, moka |
| | Vanilla Latte | `vanilla-latte` | makine, moka |
| | Affogato | `affogato` | makine, moka |
| | Espresso Con Panna | `espresso-con-panna` | makine, moka |
| | Dalgona | `dalgona` | mikser (hazır kahve) |
| Soğuk | Iced Americano | `iced-americano` | makine, moka |
| | Iced Latte | `iced-latte` | makine, moka |
| | Iced Mocha | `iced-mocha` | makine, moka |
| | Cold Brew | `cold-brew` | soğuk demleme (French press ya da kavanoz) |
| | Frappé (Yunan) | `frappe` | mikser ya da kavanoz (hazır kahve) |
| | Espresso Tonic | `espresso-tonic` | makine, moka |
| Demleme | V60 | `v60` | v60 |
| | Chemex | `chemex` | chemex |
| | French Press (mevcut) | `french-press` | press |
| | AeroPress | `aeropress` | aeropress |
| | Moka Pot | `moka-pot` | moka |

**Kimlikler değişmez.** Mevcut tarif ve yöntem id'leri korunur: `espresso/makine`, `french-press/press`, `latte/makine`, `latte/moka`. Kullanıcının tamamlanma kayıtları bu id'lere bağlı (Aşama 4).

**Yeni yöntem id'leri:**
- espresso bazlılarda `makine` ve `moka`,
- Türk Kahvesi `cezve`,
- Dalgona `mikser`,
- Frappé `mikser`. Mikser isteğe bağlıdır; yoksa kapaklı kavanozda çalkalanır, bu ipucunda anlatılır.
- Cold Brew `soguk-demleme`. French press isteğe bağlıdır; yoksa kavanoz ve süzgeç kullanılır, bu ipucunda anlatılır.
- V60 `v60`, Chemex `chemex`, AeroPress `aeropress`, Moka Pot `moka`.

## 4. İçerik kuralları

**Bağlayıcı referans:** `docs/superpowers/tarif-kaynaklari.md`. Her sayısal değer (gramaj, ml, °C, süre, oran) bu belgedeki "seçilen değer"den gelir. Belgede olmayan bir değer önce araştırılıp belgeye eklenir, sonra tarife girer. Bağımsız içerik denetimi de bu belgeye karşı yapılır.

**Kullanıcı kararları (tarif-kaynaklari.md §0):**
- Espresso tek shottur (9 g → ~18 g), Doppio çift shottur. Sütlü ve tatlı içecekler çift shot kullanır.
- Moka pot'a oda sıcaklığında su konur (Bialetti). Sıcak su seçeneği ipucunda verilir.
- Americano'da önce su, sonra espresso.
- Frappé, Yunan frappé'sidir.

- **Her tarifte:**
  - iki dilli ad ve kısa açıklama,
  - etiketler, zorluk (1–3), porsiyon (ml), tat profili (sertlik, tatlılık, sütlülük: 0–3),
  - en az bir yöntem, her yöntemde en az bir adım.
- **Ölçüler:**
  - Gram, ml ve °C ile yazılır. Bu birim sembolleri çevrilmez.
  - Oranlar `tarif-kaynaklari.md`'den gelir: çift shot 18 g → ~36 g (1:2), filtre demlemelerinde ~1:15–1:17, demleme suyu 92–96 °C (AeroPress 85 °C), süt 60–65 °C.
- **Adımlar:**
  - Kısa ve emir kipinde yazılır, adım başına tek iş.
  - Süreli adımlarda `timerSec` kullanılır.
  - Kullanıcının elinde araç yoksa ne yapacağı ipucunda (`tip`) anlatılır.
- **İki dil:** Türkçe kaynaktır. İngilizce aynı anlamı taşır, doğal İngilizce barista diliyle yazılır.
- **Mevcut 3 tarif:**
  - kahve kuralına uyarlanır (`kahve-cekirdegi` → `filtre-kahve`),
  - Espresso tek shota çevrilir, Latte'nin Moka adımı oda sıcaklığında suya geçer,
  - "1 ölçü kaşığı ≈ 7 g" ipucu "1 düz yemek kaşığı ≈ 5 g" olur,
  - Latte moka adımındaki İngilizce cilalanır ("level and untamped"),
  - sözlükte "Aeropress" yazımı iki dilde "AeroPress" olur.
- **Barista Yolu** (`content/path.ts`), ana spec §10.4'teki 18 kahve: French Press → Americano → Espresso → Latte → Cappuccino → Moka Pot → Mocha → Flat White → Cortado → Iced Latte → V60 → Türk Kahvesi → Cold Brew → AeroPress → Chemex → Ristretto → Caramel Macchiato → Espresso Tonic.
- **Animasyon:**
  - Her adımın sahnesi mevcut tür, kap ve sıvılarla kurulur. Örnekler: dondurma ya da krema için `foam`, tonik için `water`, karamel için `syrup`, buz için `ice`.
  - Uygun gösterim yoksa adımın kabı statik çizilir (Aşama 2 davranışı).
  - Doğrulayıcının mevcut kuralları geçerlidir: `base` en fazla 4 katman, `drizzle` yalnızca şurup ya da çikolata.

## 5. Fotoğraflar

- **Şablon prompt:** `image-generation` skill'iyle yazılır ve `docs/superpowers/fotograf-sablonu.md` dosyasında tutulur.
  - **Sabit kısım:** 45° açı, sıcak ahşap masa, yumuşak gün ışığı, sade krem arka plan, kare kadraj, aynı lens ve ışık dili.
  - **Değişken kısım:** kahvenin adı ve sunumu (bardak türü, görünen katmanlar, süsleme). Bu kısım her kahve için tabloda hazır verilir.
- **Akış:**
  1. İlk grupta kullanıcı 1–2 deneme görseli üretir ve şablon onaylanır.
  2. Sonra her grubun görselleri o grubun tarifleriyle birlikte üretilir.
- **Dosyalar:**
  - `assets/photos/<id>.webp`, 800×800, her biri ~60 KB (ana spec §10.3).
  - Kullanıcı PNG ya da JPG teslim ederse dönüştürmeyi Claude yapar. Araç planda, bilgisayardaki ortama göre seçilir; önce yeni proje bağımlılığı gerektirmeyen yollar denenir.
- **Yer tutucu:** Görseli henüz gelmemiş tarif ortak bir yer tutucu kullanır. "Her tarifin kendi fotoğrafı" kontrolü aşama sonunda zorunludur.
- **Jest:** Görsel taklidi `.webp`'yi de kapsar (`moduleNameMapper`).

## 6. Doğrulayıcı ve testler

- **`validateCatalog`'a eklenen kontroller:**
  - Her `TAG_IDS` etiketinde en az bir tarif var.
  - Her tarifin `photo` alanı tanımlı.
- **Katalog testi (`catalog.test.ts`):**
  - 29 tarif, §3'teki id'ler.
  - Her grupta beklenen kahveler.
  - Mevcut id'ler korunuyor (kimlik regresyonu).
  - Yol 18 kahve, hepsi katalogda.
  - Her tarif ayrı bir fotoğraf dosyası kullanıyor (aşama sonunda).
- **Aşama 4 testleri:** Rozet ve Yol testleri katalog büyüyünce yeniden doğrulanır. Örnek: Yol bonusu, 18 kahvelik sırada sıradaki kahveye göre test edilir; 3 kahveye bağlı test verileri güncellenir.

## 7. Grup döngüsü

Grup sırası: Sert & Yoğun → Sütlü & Yumuşak → Tatlı → Soğuk → Demleme.

1. Grubun tarifleri yazılır. Doğrulayıcı, testler ve `tsc` geçer.
2. **Bağımsız içerik denetimi:** Temiz bağlamlı bir alt ajan grubu `tarif-kaynaklari.md`'ye karşı denetler. Her sayısal değerin belgedeki seçilen değere uyduğuna, adım sırasına ve TR/EN anlam eşliğine bakar. Bulgular düzeltilir.
3. **İnceleme sayfası:** Grubun her tarifi için yöntemler, malzemeler ve miktarlar, adımlar, ipuçları, süreler ve tat profili TR/EN yan yana bir artifact'ta yayınlanır. Kullanıcı düzeltir, düzeltmeler uygulanır.
4. Kullanıcı grubun fotoğraflarını üretir. Claude dönüştürüp ekler.
5. Grup commit'lenir.

## 8. Aşama sonu

- tam suite ve `tsc`,
- `code-review` ve `security-review` skill'leri, birleştirmeden önce (kalıcı kural),
- bağımsız dal incelemesi,
- `docs/superpowers/asama-6-kararlar.md`,
- telefonda deneme listesi: 5 farklı gruptan birer tarifi bizzat deneme (ana spec §10.2).

## 9. Riskler

- **Tarif doğruluğu:** Bağımsız denetim ve kullanıcı incelemesi bunu karşılar. Kullanıcının 5 tarif denemesi son güvencedir.
- **Paket boyutu:** 29 × ~60 KB ≈ 1,7 MB, kabul edilebilir.
- **Animasyon yaklaşıklığı:** Bazı adımlarda gösterim yaklaşık kalabilir. Telefonda bakılır, gerekirse kararlar dosyasına not edilir.
- **Kimlik değişikliği:** Mevcut id'lerin değişmesi kullanıcının kayıtlarını katalog dışına düşürür. Katalog testindeki kimlik regresyonu bunu engeller.
