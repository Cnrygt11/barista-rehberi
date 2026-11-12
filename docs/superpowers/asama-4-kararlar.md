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

## Ertelenen küçük işler

- **Profil'de ekran okuyucu:**
  - "LV 2" harf harf ("L V") okunabilir.
  - "Rozetler" başlığında `accessibilityRole="header"` yok.
  - "4 / 10" başlıktan ayrı ve bağlamsız okunuyor.

  Aşama 3'teki başlık rolü eksikleriyle aynı kalıp.
- **Keşfet'te yapılmış kart:** Ekran okuyucu etiketi yalnızca "Latte, yapıldı". Yapılmamış kartta ise zorluk, ml ve tat profili de okunuyor. Aşama sonu incelemesi, etikete zorluk ve ml'nin eklenmesini önerdi. Bu yapılırsa yapılmamış kart da aynı biçime getirilmeli.
- **Kapanış ekranının zamanlaması:**
  - İkinci titreşim (700 ms) level şeridinden (900 ms) biraz önce geliyor.
  - "+90 XP" ile "Yol bonusu" arasında ayraç yok.
- **Rozet ızgarası:** Kartların eşit boyda görünüp görünmediği ve uzun unvanların ("Kahve Meraklısı", "Coffee Enthusiast") satır kırması telefonda kontrol edilecek.
- **İçerik (Aşama 6):** "Gezgin" rozeti (15 farklı kahve) ancak katalog büyüyünce kazanılabilir. "Koleksiyoncu" ve etiket rozetleri bugün 3 tarifle kolay kazanılıyor.
