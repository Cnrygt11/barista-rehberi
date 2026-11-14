# Aşama 4: Level, Kararlar ve Ertelenenler

- **Dal:** `asama-4`.
  - Spec: `specs/2026-11-12-asama-4-level-design.md`
  - Plan: `plans/2026-11-12-asama-4-level.md`
- **Yürütme:** Görev 1–4 (veri ve alan mantığı) ana ajan tarafından doğrudan yazıldı. Görev 5–8 (ekranlar) de ana ajan tarafından yazıldı; 5, 6 ve 7 ayrı ayrı temiz bağlamlı bir değerlendirici tarafından incelendi. Aşama sonunda dalın tamamı bağımsız olarak incelendi.
- **Testler:** 56 test dosyası, 661 test (başlangıçta 43 dosya, 574 test). `tsc` hatasız.
- **Yeni paket:** `expo-crypto` ~58.0.8. Expo Go'da hazır geliyor. Kayıt kimlikleri `Crypto.randomUUID()` ile üretiliyor.

## Yürütme sırasında verilen kararlar

1. **Kayıt `user-state` v2'de tutuluyor.**
   - v1 kayıt okunursa envanter ve liste korunur, `completions` boş başlar.
   - Yalnızca biçimi bozuk satırlar atılır: boş ya da tekrar eden `id`, sayı olmayan `at`.
   - **Katalogda olmayan tarif ya da yöntemin kaydı korunur.** Bu karar aşama sonu incelemesiyle değişti. İlk spec bu kayıtları atıyordu, ama atılan satır ilk yazmada kv-store'dan da kalıcı olarak silinirdi. Örneğin Aşama 6'da bir yöntem id'si değişirse kullanıcı XP'sini kaybederdi. Ana spec §5.2 "silinmez" dediği için o bağlayıcı sayıldı.
   - Hesaplar bu kayıtları yok sayar: 0 XP, rozet ve Yol'a etkisi yok. Profil'deki "Toplam n kahve" sayısına ise dahildir.
2. **Hesaplar girdi sırasından bağımsız.**
   - `replay` ve `earnedBadges` kayıtları kendileri de sıralıyor: önce `at`, eşitse `id`. Eşitlikte `id`'ye bakılması, Aşama 5'te iki cihazın kayıtları birleşince iki cihazın aynı XP'yi göstermesi için.
   - Kapanış ekranındaki "Yol bonusu" bilgisi yeni kayda `id` ile bakıyor, zaman sırasındaki son kayda bakmıyor. Saat geri alınmışsa son kayıt başka bir kayıt olabilir.
3. **Boş küme rozet vermez.** Bugün `soguk` etiketli tarif yok. Bu yüzden "Soğuk Kahve Ustası" ilk kahvede kendiliğinden kazanılmıyor.
4. **Ekran okuyucu ayarları:**
   - `XpBar` ve `BadgeCard`'a `accessible` seçeneği eklendi. Kapanış ekranında ikisi de `false`; kapsayıcının tek cümlelik etiketi okunur, TalkBack aynı bilgiyi ikinci kez okumaz.
   - Yol'daki ilerleme rakamı için `yol.count` anahtarı eklendi. Rozet sayacının anahtarını kullanmak anlamca yanlış olurdu.
   - Sıradaki durağın ekran okuyucu etiketinde "sıradaki" sözcüğü de var.
5. **Kapanış ekranındaki çubuk iki aşamalı.**
   - Level atlanınca çubuk önce eski levelin sonuna dolar, ardından yeni levelde devam eder.
   - Kazanılan XP tam eşiğe denk gelse de bu sıra korunur (değerlendirici bulgusu, düzeltildi).
   - "Animasyonları azalt" açıkken ilk çizimden itibaren yeni level gösterilir (aşama sonu bulgusu, düzeltildi).
6. **Çift dokunma testi ayrı dosyada** (`__tests__/adim-cift-dokunma.test.tsx`).
   - Telefondaki durumu taklit etmek için iki `fireEvent.press` beklenmeden başlatılıyor. Bu, React'te çakışan `act` çağrıları demek ve test ortamını bozuyor. Ayrı dosyada bu bozulma sonraki testlere sızmıyor.
   - Koruma kapatıldığında test kalıyor; bu doğrulandı.
   - İlk yazılan test, ikinci basış hiç işleyiciye ulaşmadığı için korumayı sınamıyordu (değerlendirici bulgusu).
7. **İngilizcede tekil/çoğul rozet.** "New badge" ve "New badges" ayrı anahtarlarda.
8. **Satır sonları.** Python'un Windows'ta metin modunda yazması 10 dosyayı CRLF'ye çevirdi. Ayrı bir commit'le LF'ye döndürüldü (372d7b1). Repoda `.gitattributes` yok. Kalıcı önlem için `* text=auto eol=lf` eklenebilir; bu kullanıcının kararına bırakıldı.
9. **"Yakında" ekranı ve `ComingSoon` bileşeni kaldırıldı.** Bileşeni yalnızca Yol kullanıyordu.
10. **Rozet doğrulaması ayrı bir fonksiyonda.** Spec §9 kontrolü `validateCatalog`'a eklemeyi söylüyordu, `validateBadges` adıyla ayrı yazıldı. `validateCatalog`'un imzası ve mevcut testleri değişmesin diye. İkisi de katalog testinde çağrılıyor, davranış aynı.

## Birleştirmeden sonraki inceleme (code-review ve security-review)

Aşama 4 sırasında `code-review` skill'inin asıl akışı ve `security-review` çalıştırılmamıştı. Security Guidance kancaları da Python ve `sed` ile yapılan düzenlemeleri görmüyordu. Birleştirmeden sonra `201494c..abc5285` aralığı bu iki araçla incelendi.

- **security-review:** Bulgu yok. Uygulamaya giren tek dış girdi telefondaki JSON kayıt. Alan alan doğrulanarak okunuyor ve hassas bir işleme ulaşmıyor.
- **code-review düzeltmeleri** (`asama-4-inceleme` dalı, test önce):
  1. Kayıt bölüm bölüm okunuyor. Envanter ya da liste bozuksa yalnızca o bölüm boşalıyor; tamamlanma geçmişi artık birlikte silinmiyor.
  2. **Okuma hatasından sonra yazma korumalı.** Açılışta okuma hata verdiyse ilk değişiklikte kayıt yeniden okunmaya çalışılıyor:
     - Okunursa bellekteki durumla birleştirilip yazılıyor.
     - Okunamazsa hiç yazılmıyor.

     Böylece Aşama 3'teki karar 2'de kabul edilen "okuma hatasından sonraki ilk işlem boş durumu kaydeder" sınırı kalktı. Birleştirme için `src/domain/merge.ts` (`mergeUserStates`) yazıldı:
     - kayıtlar `id`'ye göre birleşiyor,
     - envanter ve listede `updatedAt` değeri büyük olan kazanıyor.

     Aşama 5'teki senkron da bu fonksiyonu kullanacak.
  3. Keşfet kartının ekran okuyucu etiketi iki durumda da ad, adım sayısı (zorluk 2026-11-13'te kaldırıldı), ml ve tat profilini okuyor. Yapılmış kartta sona "yapıldı" ekleniyor.
  4. "Toplam n kahve" katalogda olmayan kayıtları saymıyor.
  5. Çubuk süresi tek yerde tanımlı (`XP_BAR_MS`). Yol filtresi tek yerde (`knownPath`).
- **Bilinçli olarak bırakılanlar:**
  - **"+XP" değeri:** Saat geri alınmışsa kapanış ekranındaki "+XP" yeni kaydın kendi XP'sini değil, toplamdaki değişimi gösteriyor. Level çubuğuyla tutarlı olan değer bu.
  - **İlerleme hesabı:** Üç sekmede ayrı ayrı yapılıyor. Katalog küçük olduğu için maliyeti önemsiz.
  - **Yol çubuğunun stili:** Yol'daki ilerleme çubuğu, XP çubuğunun stilini kopyalıyor.

## Ertelenen küçük işler

- **Profil'de ekran okuyucu:**
  - "LV 2" harf harf ("L V") okunabilir.
  - "Rozetler" başlığında `accessibilityRole="header"` yok.
  - "4 / 10" başlıktan ayrı ve bağlamsız okunuyor.

  Aşama 3'teki başlık rolü eksikleriyle aynı kalıp.
- **Kapanış ekranının zamanlaması:**
  - İkinci titreşim (700 ms) level şeridinden (900 ms) biraz önce geliyor.
  - "+90 XP" ile "Yol bonusu" arasında ayraç yok.
- **Rozet ızgarası:** Kartların eşit boyda görünüp görünmediği ve uzun unvanların ("Kahve Meraklısı", "Coffee Enthusiast") satır kırması telefonda kontrol edilecek.
- **İçerik (Aşama 6):** "Gezgin" rozeti (15 farklı kahve) ancak katalog büyüyünce kazanılabilir. "Koleksiyoncu" ve etiket rozetleri bugün 3 tarifle kolay kazanılıyor.

## Aşama 6 inceleme turunda gelen kalıcı kurallar (2026-11-12, `ae04d28..676d41f`)

Katalog ve Yol yayından sonra büyüyecek. Bu yüzden "kullanıcı XP kaybetmez" kuralı şöyle uygulanıyor:

1. **Kazanımlar kayıt anında dondurulur (`user-state` v3).**
   - "Yaptım!" kaydı (`Completion`) o anki katalog ve Yol'la hesaplanan iki isteğe bağlı alan taşır: `bonus: true` (Yol'da sıradaki kahvenin ilk yapışı) ve `badges: string[]` (bu kayıtla ilk kez kazanılan rozetler). Hesap `src/domain/progress.ts` → `stampCompletion`.
   - `replay` Yol bonusunu Yol'dan değil kayıttan okur. Bonus damgalı kayda tarif başına bir kez verilir (ilk yapışın XP'sinin yarısı). Saat geri alınsa da kaybolmaz.
   - Kazanılmış rozetler = bugünkü katalogla canlı hesap ∪ kayıtlarda dondurulmuş olanlar. Kazanılma zamanı en erken olandır.
   - Katalog ya da Yol genişlediğinde hiçbir şey yapmak gerekmez; eski kayıtların kazanımları kendi içlerinde durur.
   - v1/v2 kayıtlar çökmeden ve kayıpsız okunur, ama dondurulmuş alanları yoktur. Geriye dönük hesaplanmaz (Aşama 4 kayıtları test verisiydi; kullanıcı kararı).
   - **Aşama 5:** kayıt değişmez bir nesnedir. `id` tekilliği ve `at` + `id` sırası aynen geçerli. Dondurulmuş alanlar kayıtla birlikte taşınır ve birleştirmede değiştirilmez.
2. **İlerleme tek yerde hesaplanır.** `progressOf(completions)` aynı dizi için bir kez çalışır. Keşfet, Yol, Profil ve kapanış ekranı paylaşır. Depodaki diziler değiştirilmez (her değişiklik yeni dizi); bu önbelleğin şartıdır.
3. **Kayıtta hiçbir şey sessizce silinmez.**
   - Sözlükte olmayan öğe id'leri (sonradan kaldırılan ya da adı değişen malzeme) envanter ve listede korunur. Ekranlar ve sayaçlar onları göstermez, "İşaretlileri temizle" onları silmez. Aşama 3'teki "bilinmeyen id atılır" kuralı bununla değişti.
   - Tanınmayan kayıt (bozuk JSON ya da bilinmeyen sürüm) ilk yazımda ezilmeden önce `user-state-yedek` anahtarına kopyalanır. O anahtar doluysa ve metin farklıysa kopya `user-state-yedek-<zaman>` anahtarına yazılır.
   - Açılışta okuma hata verirse, sonradan okunan kayıtla bellekteki değişiklikler birleştirilir. Kayıttaki öğeler korunur, yeni eklenenler ve kayıtlar eklenir. "Yaptım!" damgalamadan önce kaydı okur.
4. **Yazım zamanlaması.**
   - "Yaptım!" kaydı hemen yazılır.
   - Envanter ve liste değişiklikleri 500 ms içinde tek senkron yazıma toplanır.
   - Arka plana geçişte bekleyen yazım hemen yapılır.
   - Anahtar (`user-state`) ve şema dışında başka bir şey değişmedi.
