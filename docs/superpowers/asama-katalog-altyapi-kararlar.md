# Katalog genişlemesi 2. aşama (altyapı): kararlar ve ertelenenler

Dal `katalog-altyapi` (main `c607132`'den). Plan `plans/2026-11-16-katalog-altyapi.md`, spec `specs/2026-11-16-katalog-genisleme-design.md`. Tam suite 92 dosya / 1171 test.

## Kod yerleri

- **Kategori:** `Recipe.category` (`"kahve" | "diger"`, `src/content/types.ts`).
- **Keşfet:** sekmeler `app/(tabs)/index.tsx`; `shownCategories`, `tagsOf`, `filterRecipes` → `src/domain/filter.ts`.
- **Aroma:**
  - Tip: `Recipe.aromas`.
  - Çözümleme: `src/domain/aroma.ts` (`resolveMethod`, `defaultAroma`, `aromaMakeable`, `sweetnessOf`).
  - Seçici: `src/ui/AromaSelector.tsx`.
  - Adım Modu adresi: `?yontem=…&aroma=…`.
  - Kayıt: `Completion.aroma` (`user-state` v8).
- **Yollar:**
  - İçerik: `PATHS` (yol → bölüm → durak). `src/content/path.ts`, `scripts/yol-dersleri.mjs` ile üretilir.
  - Yol kimliği ve kategorisi: `PathId`, `PATH_CATEGORY`.
  - Durum: `pathOf(pathId, …)`, `pathIdOf`, `pathStops` → `src/domain/path.ts`; `usePath(pathId)`.
  - Ekran: `app/(tabs)/yol.tsx` (yol başına `PathBody`, `key={pathId}`).
- **Rozetler:**
  - Kurallar `category` alır; `path` kuralı `pathId` alır.
  - Gruplar: `badgeGroup`, `BADGE_GROUPS` (`src/domain/badges.ts`).
  - Ekran: `app/rozetler.tsx`; Profil'de "Rozetler N / M" düğmesi.
- **Sahneler:**
  - Tipler: `blend`, `shake` (`SceneState.tilt`), `whisk` (`foam`), `squeeze`.
  - Kaplar: `blender` (bıçak kabın parçası), `shaker` (kapak `lid` yalnızca çalkalarken), `pot`, `dripper`.
  - Sıvılar: `matcha`, `tea`, `fruit`, `lemonade`.
- **Test kataloğu:**
  - Tarifler: espresso, latte (aromalar: sade, vanilya), french-press, sicak-cikolata (diğer).
  - Yollar: Kahve Yolu (demleme, espresso) ve Tezgâh Yolu (sutlu-sicaklar).

## Kalıcı kurallar

- **Gerçek katalogda boş olan gösterilmez:** henüz "diğer" tarif ve Tezgâh durağı yok. Keşfet ve Yol'da sekme anahtarı, Rozetler'de boş grup başlığı görünmez; içerik gelince kendiliğinden görünür.
- **Kaydın yolu tarif kimliğinden çıkar:** bir tarif yollar arasında taşınmamalı. Taşınırsa eski yolda tamamlanan durak yeni yolda tamamlanmış görünür.
- **Aroma tanımı:**
  - Aroma, yöntem başına malzeme ve/veya adım listesinin tamamını değiştirir.
  - Override'ı olmayan yöntem tabanı kullanır; içerikte her aroma her yöntem için doğru yazılmalı. Vanilya gibi aroma da Moka için ayrıca yazılır.
- **Açılış aroması:** listedeki ilk yapılabilen, hiçbiri yapılamıyorsa ilk aroma. İçerikte "Sade" listenin başına yazılır. Spec §6'dan farkı yalnızca Sade yapılamazken çıkar.
- **Keşfet filtresi:** listede geçmeyen seçili etiketi yok sayar, liste boş kalamaz. Boş durum ekranı ve metinleri kaldırıldı. Etiket filtresi bir gün VE'ye dönerse boş durum geri gelmeli.
- **Kahve rozetleri** yalnızca kahveleri sayar; kayda dondurulmuş rozet kaybolmaz.
- **Tipli rotalar:** yeni rota eklenince `.expo/types` kısa bir `npx expo start` ile yeniden üretilir (git'te değil).

## Ertelenenler (telefonda ya da içerik dallarında bakılacak)

### Telefonda bakılacak

- Yeni kapların ve sahnelerin görünüşü (Skia testte çizmiyor):
  - Shaker salınırken ölçek çizgilerinin ve etiketlerin üstünden geçiyor.
  - Tencere alçak, ölçek ve etiketler sıkışık.
  - Blender sapı üç haneli ml sayacına yakın.
  - Blender'da sonuç rengine geçiş ani (renk geçişi yok).
- Eksik aroma yalnızca soluk yazıyla belli oluyor. Yöntem şeridi ile aroma çiplerinin görünüşü farklı.
- Yol anahtarı yol değişince yeniden kuruluyor: TalkBack odağı kayboluyor; geri dönünce anahtar ekran dışında kalabiliyor.

### İçerik dalında karar verilecek

- Kartta tatlılık tarifin profilinden, Detay'da açılış aromasından geliyor. İçerikte bir aroma kendi tatlılığını taşırsa kural gerekir.
- Sahne doğrulaması eksik:
  - Sahne tipi başına izinli kap tablosu yok.
  - `shake` ve `whisk` taban verilmezse varsayılana düşüyor.
  - `whisk` hem `foam: true` hem tabanında köpükle verilirse köpük iki kez çizilir.
  - `blend.result` ve `squeeze.liquid` buz ya da toz olabiliyor.

### Metin (kullanıcı kararı)

- "Flavour" İngiliz yazımı; uygulamanın geri kalanı ABD yazımı.
- `rozetler.back`: "Profile dön" → "Profil'e dön" daha doğal okunur.

### Kod temizliği (ölçülebilir etkisi yok)

- Keşfet her envanter değişiminde açılış aromasını tarif başına ~3 kez hesaplıyor.
- Rozet kuralları kategori kümelerini her rozet için yeniden kuruyor.
- `makeableAromas` memo'suz.
- `hasCubes` 5 noktayı yokluyor; spec'ten okunabilir.
- Yol/bölüm araması 4 yerde tekrar ediyor (`chaptersOf` dışa aktarılabilir).
- Ders kartında yerel değişkenin adı `PATH_CHAPTERS`.
- Bilinmeyen yol kimliğinde doğrulama hatası anlaşılmaz.
- `badgeGroup` bilinmeyen bölümde "Kahve Yolu"na düşüyor.
- Kahve dışı tarif için tek kategorili Keşfet/Yol dalının ekran testi yok, yalnızca alan testi var.

### İnceleme dışı, not

- Detay'da `/mutfagim?gorunum=alisveris` bağlantısı taban commit'te hâlâ duruyor. Devam notu "gorunum kaldırıldı" diyor; bu dalın kapsamı dışında.
