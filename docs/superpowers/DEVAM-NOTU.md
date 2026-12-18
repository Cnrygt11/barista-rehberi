# Devam Notu — Yeni sohbette buradan başla

- **Proje klasörü:** `C:\Users\acer\Desktop\barista-rehberi` (spec ve planlar `docs/superpowers/` altında)
- **Spec:** `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md` (onaylı; §15 çok dil, depolama `expo-sqlite/kv-store`)
- **Tamamlananlar (main'e birleşti):**
  - Aşama 1 — İskelet (65f5f58..04e6f70). Kararlar ve ertelenenler: `docs/superpowers/asama-1-kararlar.md`
  - Aşama 1b — Çok dil (64d1626..f5b3ab5). Kararlar ve ertelenenler: `docs/superpowers/asama-1b-kararlar.md`
  - Kullanıcı ikisini de telefonda (Expo Go) doğruladı.
  - Tasarım geçişi "Bar tezgâhı": main'e birleşti (b865a3b..c0ae968). Kararlar ve ertelenenler: `docs/superpowers/tasarim-gecisi-kararlar.md`. Kullanıcı telefonda doğruladı (2026-11-11): iki dil, iki tema, Türkçe karakterler sorunsuz.
- **Aşama 2 — Animasyon sistemi ve Adım Modu:** main'e birleşti (47c920a..b2bfa3e). Spec `docs/superpowers/specs/2026-11-11-asama-2-animasyon-design.md`, plan `docs/superpowers/plans/2026-11-11-asama-2-animasyon.md`. Kararlar ve ertelenenler: `docs/superpowers/asama-2-kararlar.md`. Kullanıcı telefonda doğruladı (2026-11-11); telefonda bulunan iki hata (Reanimated LayoutMetrics uyarısı, ekran geçişlerinde beyaz parlama) düzeltildi.
- **Performans ve düzenleme turu:** main'e birleşti (31429e3..afa8c57), kullanıcı telefonda doğruladı. Kaynak: `docs/superpowers/reviews/2026-11-11-kod-inceleme.md`, plan `docs/superpowers/plans/2026-11-11-performans-duzenleme.md`. Yapılanlar: ortak `src/ui/Button.tsx` (birincil/ikincil, `on`, `minHeight`, `compact`) ve `src/ui/NotFound.tsx`; `src/domain/useStepTimers.ts` (aynı tikte tek uyarı); `src/ui/StepPage.tsx` ve `SceneCanvas` `memo` (zamanlayıcı tikinde yalnızca ilgili sayfa çizilir); `src/animation/SceneFonts.tsx` (`SceneFontsProvider`); sahne yalnızca görünen sayfa ve komşularında; `SceneCanvas` alt bileşenleri `src/animation/scene/` altında; `PARTS` tipli. Yeni ekranlarda butonlar için `Button`, "bulunamadı" için `NotFound` kullanılır. Ertelenen: sahne başına ~90 `useDerivedValue` (yalnızca telefonda takılma görülürse).
- **Aşama 4: Level.**
  - **Durum:** main'e birleşti (7425dcc..3e83d9b, birleştirme abc5285) ve GitHub'a gönderildi. Kullanıcı telefonda doğruladı (2026-11-12). Aşama sonu incelemesinin bulguları düzeltildi.
  - **Belgeler:**
    - Spec: `docs/superpowers/specs/2026-11-12-asama-4-level-design.md`
    - Plan: `docs/superpowers/plans/2026-11-12-asama-4-level.md`
    - Kararlar ve ertelenenler: `docs/superpowers/asama-4-kararlar.md`
  - **Testler:** 56 suite / 661 test.
  - **Kod yerleri:**
    - Kayıtlar `user-state` v2'de (`completions`).
    - Hesaplar: `src/domain/progression.ts`, `badges.ts`, `gains.ts`, `path.ts`.
    - Ekranlar `src/store/useProgress.ts` kullanır.
    - Kapanış ekranı `src/ui/XpGain.tsx`.
  - **Kural:** Katalogda olmayan tarifin kaydı silinmez, hesaplar onu yok sayar.
- **Aşama sırası değişti (2026-11-12, kullanıcı kararı):** 4 → **6 (İçerik)** → 5 (Hesap) → 7 (Yayın). Gerekçe ana spec §14'te.
- **Aşama 6 (İçerik): tamamlandı (2026-11-13).** Main'e birleşti (birleştirme `a34f5c3`) ve GitHub'a gönderildi.
  - Kararlar ve ertelenenler: `docs/superpowers/asama-6-kararlar.md`.
  - Aşama sonu adımları: iki `code-review` turu, `security-review` (bulgu yok) ve bağımsız inceleme.
  - Tam suite 72 dosya / 873 test.
- **Yayın öncesi üç iş (2026-11-13, kullanıcı kararı).** Aşama 7'den önce, ayrı ayrı ve bu sırayla yapılır; her biri ayrı dal, plan ve inceleme:
  1. **Adım/XP: tamamlandı (2026-11-14).** Main'e birleşti (`3e2b889`), GitHub'a gönderildi, kullanıcı telefonda doğruladı. Zorluk tamamen kalktı; kart ve Yol "N adımlı" (Detay'ın açılış yöntemi `bestMethod`, tek yardımcı `defaultSteps` — `src/domain/steps.ts`), Detay seçili yöntemin sayısı; XP = adım × 10 (tekrar × 3, bonus +adım × 5); adım sayısı kayda dondurulur (`Completion.steps`, `user-state` v4). Spec `docs/superpowers/specs/2026-11-13-adim-xp-design.md`, plan `docs/superpowers/plans/2026-11-13-adim-xp.md`. Bağımsız inceleme, `code-review`, `security-review` (bulgu yok). Tam suite 74 dosya / 892 test.
     - Ertelenen: `steps` alanı olmayan eski (test) kayıtlar sonradan doldurulmaz.
     - Dikkat: projede ESLint yapılandırması yok; `npx expo lint` ESLint'i kendiliğinden kurar (bu turda geri alındı). Lint gerekiyorsa önce kullanıcıya sorulur.
  - **Performans ve temizlik turu: tamamlandı (2026-11-15).** Main'e birleşti (`f9cd12e`), GitHub'a gönderildi, kullanıcı telefonda doğruladı. İki bağımsız denetim (animasyon/Adım Modu; ekranlar/depo/alan) + `code-review`. Yapılanlar: boşta değişmeyen sahnede kare saati çalışmaz (`idleLoops`, `src/animation/timelines/index.ts`; buhar kıvrımı da saatle döner, buharlı sahne döngüde kalır); kart/durak çift dokunmada Detay bir kez açılır (`src/ui/useOpenOnce.ts`); Yol durakları ve Mutfağım envanter satırları `memo`; kapanış sahnesi bir kez kurulur; Detay istatistikleri ekran okuyucuda tek etiket; kullanılmayan `radius` ve `labelLayout` yeniden dışa aktarımı kaldırıldı. `Replay.counts` bilerek korundu ("En sık yaptıkların" kullanacak). Tam suite 77 dosya / 903 test.
  2. **Favoriler: tamamlandı (2026-11-15).** Main'e birleşti (`092d46d`), GitHub'a gönderildi, kullanıcı telefonda doğruladı. Detay'da sağ üstte kalp (etiket yapılacak işi söyler, "seçili" bildirilmez); Keşfet'te başlığın altında "Favorilerin" (son eklenen önce) ve "En sık yaptıkların" (ilk 5, ×N, eşitlikte son yapılan önce; kullanıcı isteğiyle başlıkta sayı yok — `RecipeStrip showCount={false}`), mutfaktan bağımsız. Kayıt `user-state` v5 `favorites` (`IdSet`, ortak yardımcılar `src/domain/idSet.ts`); hesap `src/domain/favorites.ts`, `Progress.mostMade`. Spec `docs/superpowers/specs/2026-11-15-favoriler-design.md`, plan `docs/superpowers/plans/2026-11-15-favoriler.md`. Bağımsız inceleme, `code-review`, `security-review` (bulgu yok). Tam suite 80 dosya / 929 test.
     - Aşama 5 notu: favoriler tek `updatedAt` ile bütün liste olarak birleşir (envanter gibi); ilk girişte misafir favorilerinin birleştirilmesi o aşamada kararlaştırılır.
     - Test notu: `jest.setup.after` depoyu önceden yüklediği için gerçek katalog gereken alan testinde modül `jest.isolateModules` ile yeniden yüklenir (`favorites-katalog.test.ts`).
  3. **Barista Yolu: tamamlandı (2026-11-15).** Main'e birleşti (`a78e3fe`), GitHub'a gönderildi, kullanıcı telefonda doğruladı. Bağımsız inceleme, `code-review`, `security-review` (bulgu yok). Tam suite 86 dosya / 979 test. **Açık konu:** sekmelerin ilk açılışı ve tema değişiminden sonra her sekmenin ilk açılışı ~0,5 sn sürüyor (kullanıcı, 2026-11-15); `lazy: false` çözmedi; geliştirme modu mu gerçek mi henüz ölçülmedi. Detay'daki "Alışveriş listesini aç" boş ekran hatası `lazy: false` ile düzeldi (kullanıcı, eski kodla yaptığı bir denemeden sonra doğruladı); düğme geri geldi. **Alışveriş listesi (main `b96ca46`, 2026-11-15):** işaretlemek pencere açmaz; seçilenler için "Seçilenleri mutfağa gönder" ve "Seçilenleri kaldır" düğmeleri, ikisi de onay ister (kullanıcı isteği). "Neden takip edeyim?" sorusunun cevabı **beceri kazanmak**. Yol bölümlere ayrılmış bir kurs; durak = **ders kartı + kahveyi yaparak uygulama**. Ders kartı yalnızca Yol'da görünür (tarifin Detay/Adım Modu'nda değil). Keşfet'ten yapılan kahve de durağı tamamlar. Tarif kilitlenmez; bölüm sonunda rozet; ×1,5 bonus kalır. Taslak bölümler (doğrulanmadı): Demlemenin temeli → Elle demleme → Espresso → Süt dokusu → Birleştirme. **Her beceri ve ders kartı iddiası önce kaynakla doğrulanıp `tarif-kaynaklari.md`'ye eklenir**; kartlar bölüm bölüm TR/EN yan yana artifact'le kullanıcıya onaylatılır. **Görünüm (kullanıcı fikri, 2026-11-15):** duraklar aşağıdan yukarıya, bir sağa bir sola kıvrılarak ilerler — yolculuk hissi. **Kartlarda kaynak bağlantısı görünmez** (kaynaklar yalnızca `tarif-kaynaklari.md`'de). **Araştırma bitti (2026-11-15)**, beş bölüm raporu oturum karalama alanındaydı; kararlar: makinesi olmayan kullanıcı makine gerektiren durakları atlayabilir (bölüm kalan duraklarla tamamlanır); Cold brew 1. bölüme (French press → Cold brew → Türk kahvesi → Moka pot); Doppio durak değil, Ristretto kartında anılır; Chemex becerisi "kalın filtre, iri öğütme"; Birleştirme sırası Mocha → Caramel macchiato → Iced latte → Espresso tonic. Henüz spec yok. Kaynaklar `tarif-kaynaklari.md` §12'de; kartlar kullanıcı onaylı (`docs/superpowers/yol-ders-kartlari.json`). **Atlama kuralı değişti (kullanıcı, 2026-11-15):** atlama kullanıcının seçimi, mutfaktan tamamen ayrı; her durak atlanabilir (geri alınabilir); atlanan duraktan XP ve rozet gelmez; ilerleme sayıları geçilen (yapılan + atlanan) durakları sayar. Spec `docs/superpowers/specs/2026-11-15-barista-yolu-design.md`, plan `docs/superpowers/plans/2026-11-15-barista-yolu.md`.
     - Kod yerleri: içerik `src/content/path.ts` (`PATH_CHAPTERS`, `scripts/yol-dersleri.mjs` ile JSON'dan üretilir; içerik testi `yol-dersleri.test.ts`), atlamalar `UserState.skipped` (`user-state` v6, depo `setSkipped`), durum `pathOf` / `usePath` (`src/domain/path.ts`, `src/store/useProgress.ts`), bölüm rozetleri `{ kind: "chapter" }` (5 rozet, toplam 15), ders kartı `app/yol/[id].tsx`, zikzak ekran `app/(tabs)/yol.tsx` + `src/ui/pathLayout.ts`, `PathLine.tsx` (Skia), `PathStopNode.tsx`.
     - Test kataloğu bölümleri: `FIXTURE_CHAPTERS` (demleme [french-press], espresso [espresso, latte]).
     - Telefondan gelenler (2026-11-15): Yol'a her dönüşte sıradaki durağa kaydırma, bölüm sonu boşluğu, "1-French Press" biçimi; sekmeler açılışta oluşturulur (`lazy: false`, ilk geçiş gecikmesi giderildi). **Detay'daki "Alışveriş listesini aç" düğmesi kaldırıldı** (kullanıcı kararı): Mutfağım hiç açılmamışken o düğme Android'de boş ekran açıyordu (kayıtlarda ekran odakta ve çiziliyordu ama görünmüyordu; `lazy: false` çözmedi). Mutfağım'ın `gorunum` parametresi de kaldırıldı. Filtre yavaşlığı yalnızca geliştirme modundaydı (`--no-dev` ile normal).
  - **Yol düzeltmeleri (2026-11-16, `yol-pencereleme` dalı main'e birleşti ve GitHub'a gönderildi; kullanıcı incelemeleri yaptı, sorun yok).** Tam suite 87 dosya / 1008 test.
     - **Pencereleme:** bütün yol boyunda tek Skia tuvali `--no-dev` ile telefonda hiç çizilmiyordu (doku sınırı). Çizgi 400 dp'lik parçalar halinde çizilir; yalnızca ekrana yakın parçalar, duraklar ve başlıklar kurulur (`pathWindow`, `pathTiles`, `inPathWindow` — `src/ui/pathLayout.ts`). Sekmelerin ilk açılış gecikmesi yalnızca geliştirme modundaydı (`--no-dev` ile yok); açık konu kapandı.
     - **Yön (kullanıcı kararı):** Yol yukarıdan aşağıya ilerler (1. durak en üstte). Yukarıdaki "aşağıdan yukarıya" ifadeleri eskidi.
     - **Kilitli durak (kullanıcı kararı):** önceki duraklar geçilmeden ders kartı açılır ama uygulanamaz; düğme soluk "Bir önceki durağı tamamla" (`Button` `disabled`). Atlama yine serbest.
     - **Durağı ne tamamlar (kullanıcı kararı):** kahve yalnızca yapıldığı anda sıradaki duraksa durağı tamamlar (Keşfet'ten yapılsa da). İleriki durağın kahvesi önceden yapılırsa durak tamamlanmaz; sırası gelince yeniden yapılır ya da atlanır. Kayda dondurulur: `Completion.stop` (`user-state` v7). Eski kayıtlar geriye dönük damgalanmaz (Yol sıfırdan başlar; XP ve kazanılmış rozetler durur).
     - **Bonus (kullanıcı kararı):** Yol bonusu ilk yapışa değil, durağı tamamlayan yapışa verilir (`bonus` = `stop`; miktar aynı: adım × 5). Yazı "Bu durakta +%50 XP".
     - **Claude'un kararı (kullanıcıya bildirildi):** bölüm rozetleri ile Yol rozetleri yalnızca `stop` damgalı kayıtları sayar; atlanmış durağın kahvesi sonradan Keşfet'ten yapılırsa durak atlanmış kalır.
  - Yeni tarifler yayından sonra güncellemelerle eklenir. Latte art kapsam dışı (kozmetik; uygulama kahve yapmayı öğretir).
- **Yeni tasarım (2026-11-16): beklemede, kullanıcı kararıyla şimdilik mevcut tasarımda kalınıyor.** Üç yön taslağı (Keşfet + Latte Detay, gerçek içerik ve fotoğraflarla) Design tuvalinde: https://claude.ai/artifact/WjVm1M62zTiYvf8nU4SceP — A "Android'e özgü" (Material 3, Roboto, liste satırları, uzatılmış FAB), B "Çini mavisi" (beyaz + lacivert + kobalt, Schibsted Grotesk, menü düzeni, Yol'daki sıradaki durak en üstte, profil çubukları yerine "Hafif/Bol" kelimeleri), C "Gece kafesi" (koyu kahve zemin, Literata başlıklar, krema vurgu, büyük fotoğraflar, profil cümle olarak, "makinen olmadığı için moka pot ile açtık" notu). Kullanıcı henüz yön seçmedi; konu yeniden açılınca buradan devam edilir. İncelenip önerilmeyen dış skill'ler: vercel-react-native-skills (performans), react-native-design (giriş seviyesi), taste-skill (web, kanca ve betik çalıştırıyor), imagegen-frontend-mobile (yalnızca görsel üretir).
  - Denetim notu: Kullanıcı "Bar tezgâhı" görünümünü yapay buluyor. `expo:expo-design-system` denetimi: kod düzeni sağlıklı (gömülü renk/yazı boyu yok); yapay his görsel kararlardan geliyor: her şey yumuşak kutu, iri sahnelenmiş rakamlar ve Big Shoulders + Instrument Sans, elle çizilmiş dev sekme başlıkları, beklenen kahve paleti, kalabalık kartlar, her yerde aynı boşluk. Korunacaklar: fotoğraflar, Adım Modu sahneleri, Yol zikzağı. Kullanılacak skill'ler: `superpowers:brainstorming`, `frontend-design:frontend-design`, `expo:expo-design-system`, `expo:expo-native-ui`.
  - **Geri dönüş noktası:** eski tasarım `tasarim-bar-tezgahi` etiketinde (main `251d744`, GitHub'da). Yeni tasarım beğenilmezse bu etiketten dal açılır; arada eklenen işlevler o dala taşınır.
- **Katalog genişlemesi (2026-11-16, kullanıcı kararı): yayından önce yapılır, "29 tarifle yayın" kararının yerini alır.**
  - Spec (onaylı): `docs/superpowers/specs/2026-11-16-katalog-genisleme-design.md`. Özet: Keşfet'te "Bugün ne içelim?" altında Kahveler | Diğerleri sekmeleri; aynı içeceğin tat çeşitleri ayrı tarif değil **aroma** (kural: yapım şekli farklıysa yeni tarif, yalnızca tat ekleniyorsa aroma; Vanilla Latte → Latte'nin aroması); Yol'da Kahve Yolu | **Tezgâh Yolu**; kahve rozetleri yalnızca kahveleri sayar, diğer içeceklere yeni rozetler; rozetler Profil'de bir "Rozetler" düğmesinin açtığı ayrı ekranda; yeni sahneler mevcut tariflere de uyuyorsa eklenir (Frappé, Dalgona çırpma).
  - Yol: C (aday listesi → altyapı → içerik grupları → Tezgâh Yolu ders kartları).
  - **1. aşama tamamlandı:** aday listesi kullanıcı onaylı, `docs/superpowers/katalog-genisleme-adaylar.md` (onay sayfası https://claude.ai/artifact/D3SQ6LVzU54cHjNrNtEzsS). 19 yeni tarif (7 kahve + 12 diğer), katalog 29 → 47, rozet 15 → 27, Tezgâh Yolu 4 bölüm / 10 durak. Plan `docs/superpowers/plans/2026-11-16-katalog-adaylar.md`.
  - **2. aşama (altyapı): tamamlandı.** Uygulandı (2026-11-17); kullanıcı telefonda doğruladı, main'e birleşti (`27b1542`) ve GitHub'a gönderildi (2026-12-10). Plan `docs/superpowers/plans/2026-11-16-katalog-altyapi.md` (12 görev). Kararlar, kod yerleri ve ertelenenler: `docs/superpowers/asama-katalog-altyapi-kararlar.md`. Tam suite 92 dosya / 1171 test.
     - İncelemeler: ekran ve sahne görevlerinde değerlendirici alt ajanlar, son dal incelemesi ("birleştirilebilir"), `code-review` ve `security-review` (bulgu yok). Önemli bulgular test önce düzeltildi.
  - **3. aşama, 1. grup (kahve aromaları): tamamlandı (2026-12-10).** Kullanıcı telefonda doğruladı, main'e birleşti ve GitHub'a gönderildi. Telefonda bulunan malzeme adı bölünmesi ("Türk kahvesi") düzeltildi: `RequirementList` miktarı en çok %45 genişlik.
     - İçerik: Latte (Sade, Vanilya, Karamel, Fındık, Bal, Tarçın), Iced Latte (Sade, Vanilya, Karamel, Fındık, Spanish Latte), Cappuccino (Sade, Vanilya, Karamel, Fındık), Mocha ve Iced Mocha (Bitter, Beyaz çikolata, Nane), Türk kahvesi (Sade, Damla sakızlı). Değerler ve kararlar `tarif-kaynaklari.md` §13 (onay sayfası https://claude.ai/artifact/SuLwjyNp5xSDrbDTxd3PGr). Vanilla Latte ayrı tarif değil (katalog 28); fotoğrafı silindi. Mutfağım'a 9 öğe (şurup kimliği `karamel-siropu`; `karamel-surubu` kimliği karamel sosa ait, envanter bağlı olduğu için değişmez).
     - Altyapı eki: aroma yöntemin ekipmanını da değiştirebilir (`AromaOverride.equipment`; damla sakızına havan).
     - Ortak parçalar `src/content/recipes/aromas.ts` (`PLAIN`, `SYRUPS`, `putStep` — oda sıcaklığındaki koyma adımı buharsız).
     - İncelemeler: bağımsız alt ajan, `code-review`, `security-review` (bulgu yok). Düzeltilenler: nane adımında sayaç yok, tarçın katmanı moka dökümünde kalır, aromalı Iced Latte'de bardak ilk adımda anılır, damla sakızı adımı "sakızın yarısını (1 fincan için)", Mocha/Iced Mocha tabanında sos buharsız. Tam suite 92 dosya / 1201 test.
     - Ertelenen / not: Caramel Macchiato'nun şurup ve sos koyma adımında hâlâ buhar var (dal dışı). Taban adım metinlerini sabitleyen ayrı test yok (inceleme önerisi; bağımsız ajan elle karşılaştırdı). `resolveMethod` önbelleği taban yöntem nesnesine bağlı: iki tarif aynı yöntem nesnesini paylaşmamalı.
     - **Kullanıcı kararı:** Keşfet'in "Tatlı" filtresi tarif etiketine bakmaya devam eder; Latte "tatlı" değil, vanilyalı latte o filtrede çıkmaz (aramayla bulunur).
  - **Telefon notları: tamamlandı (2026-12-10).** Kullanıcı telefonda doğruladı, main'e birleşti (`94ca19b`) ve GitHub'a gönderildi. Yeni kod: `app/alisveris.tsx`, `src/ui/ShoppingList.tsx`, `src/ui/SearchBox.tsx`, `src/domain/search.ts` (`foldText`, `searchRecipes`), `ConfirmDialog` `alt` düğmesi, `CheckRow` `accessibilityHint`. Mutfağım'ın `gorunum` parametresi kaldırıldı. İncelemeler: bağımsız değerlendirici, `code-review`, `security-review` (bulgu yok). Düzeltilenler: liste düğmesi çift dokunmada bir kez açar (`useOpenOnce`), arama sonucu açılınca ve kaydırınca klavye kapanır, sonuç yok mesajı ekran okuyucuya duyurulur, envanter satırlarında ekran okuyucu ipucu, çıkarma metni "mutfaktan", pencere eylemi durum değiştiyse çalışmaz. **Claude'un kararı:** listedeki öğe Envanter'den mutfağa eklenince listeden düşer. Ertelenen: arama eşanlamlıları ("buzlu latte", "aero press"; gerekirse tarife `aliases`); derin linkle açılan liste ekranında geri Mutfağım > Envanter'e gider. Tam suite 95 dosya / 1241 test.
  - **Telefon notları (2026-12-10, kullanıcı kararları):** (1) Detay'daki "Alışveriş listesini aç" listeyi Detay'ın üstünde ayrı ekranda açar, geri Detay'a döner (sekme çubuğu Detay'da gizli kalır); (2) Envanter'de mutfakta olmayan öğeye dokununca "Mutfağıma ekle / Alışveriş listesine ekle / Vazgeç", mutfakta olana dokununca çıkarma onayı; (3) Keşfet'te arama kutusu (ad ve aroma adıyla, iki dilde, Türkçe karakterleri esnek eşler).
  - **3. aşama, 2. grup (yeni kahveler): tamamlandı (2026-12-18).** Kullanıcı telefonda doğruladı, main'e birleşti ve GitHub'a gönderildi. Beş kahve: Çalkalanmış Buzlu Espresso (`shaken-espresso`), Buzlu Blend Kahve (`blended-iced-coffee`), Filtre Kahve (`drip-coffee`), Buzlu Cappuccino (`iced-cappuccino`), Sütlü Türk Kahvesi (`sutlu-turk-kahvesi`); katalog 33. **Kullanıcı kararları:** K4 Sütlü Filtre ve K5 Japon usulü eklenmedi (Türkiye'de az bilinir); shaker ve Buzlu Cappuccino'da köpürtücü isteğe bağlı (kavanoz); Filtre Kahve "2 kupalık" (makinenin fincan çizgisiyle karışmasın). Değerler ve porsiyon araştırması `tarif-kaynaklari.md` §14. Mutfağım'a `filtre-kahve-makinesi`, `shaker`, `esmer-seker`. İncelemeler: bağımsız alt ajan, `code-review` (iki küçük bulgu düzeltildi), `security-review` (bulgu yok). Tam suite 95 dosya / 1262 test. Ertelenen: Sütlü Türk Kahvesi animasyonunda sütlü kahve rengi yok (koyu `brewedCoffee`); `INTO` sabiti 3 dosyada tekrar.
  - **Sıradaki:** 3. aşama, "diğer" içecekler — 12 tarif, 4 grup (Sütlü sıcaklar, Matcha, Blender, Ferahlatıcılar; `katalog-genisleme-adaylar.md`). Her grup kaynaklı değer, onay artifact'i ve fotoğraf ister. Sonra Tezgâh Yolu ders kartları, sonra Aşama 7.
  - **Sıradaki (eski not):** 3. aşama (aşağıda). Gerçek katalogda Keşfet ve Yol'da sekme anahtarı görünmez (henüz "diğer" tarif ve Tezgâh durağı yok; beklenen). Sonra 3. aşama: içerik dalları (yeni kahveler ve kahve aromaları, Vanilla Latte → Latte aroması ile başlar).
- **Sonra: Aşama 7 (Yayın), girişsiz.** Aşama sırası değişti (2026-11-13, kullanıcı kararı): 4 → 6 → **7 → 5**.
  - İlk sürüm hesapsız yayınlanır. Google girişi (Aşama 5) Play onayından sonra bir güncellemeyle eklenir.
  - Gerekçe: kullanıcıya erken ulaşmak ve mağaza formlarını sade tutmak. Hesap olmadığı için hesap silme sayfası gerekmez; Veri Güvenliği formunda kişisel veri toplanmaz. Birleştirme, misafir verisini ilk girişte buluta katacak şekilde tasarlandı.
  - Crashlytics de Aşama 5'e kaydı; ilk sürümde çökme raporu yok.
- **Aşama 6'nın başlangıç notları (tarihçe):**
  - Spec: `docs/superpowers/specs/2026-11-12-asama-6-icerik-design.md`
  - Plan: `docs/superpowers/plans/2026-11-12-asama-6-icerik.md`. Görev 0'dan (`asama-6` dalı) başlanır.
  - **Bağlayıcı tarif referansı: `docs/superpowers/tarif-kaynaklari.md`.** Her sayısal değer buradan gelir; belgede olmayan değer önce araştırılıp eklenir. Kullanıcı yanlış bilgi istemiyor.
  - **Kullanıcı kararları:**
    - Espresso tek shot, Doppio çift.
    - Moka'ya oda sıcaklığında su.
    - Americano'da önce su.
    - Frappé, Yunan frappé'si.
    - Alternatif yöntem yalnızca Moka pot.
    - İnceleme grup grup, TR/EN yan yana artifact sayfasıyla.
    - Fotoğraflar her grupla birlikte; kullanıcı kendi aracıyla üretir, Claude WebP'ye dönüştürür.
  - Ekran ve alan testleri Görev 1'de dondurulmuş 3 tariflik test kataloğuna bağlanır. Gerçek katalog yalnızca `catalog.test.ts` ve `availability-katalog.test.ts`'te denetlenir.
  - Aşama sonunda `code-review` ve `security-review` skill'leri Skill aracıyla çalıştırılır (kalıcı kural).
- **Aşama 6 inceleme düzeltmeleri (2026-11-12):** `asama-6` dalında, `ae04d28..` (bu notun commit'ine kadar). İki code-review taramasının A–F bulguları ve bağımsız incelemenin üç küçük bulgusu test önce düzeltildi; tam suite 67 suite / 808 test.
  - **A grubu (seçilen çözüm):** Yol bonusu ve kazanılan rozetler "Yaptım!" anında kayda dondurulur (`Completion.bonus` / `badges`, `user-state` v3). Katalog ya da Yol büyüyünce XP ve rozet kaybolmaz. Kalıcı kurallar: `asama-4-kararlar.md` sonundaki bölüm.
  - Diğerleri:
    - **Performans:** Map araması, `progressOf` ortak önbellek, expo-image, memo kartlar/şeritler, zamanlayıcı tiki, `makeStyles` önbelleği, toplanan kv yazımları.
    - **Animasyon–metin uyumu:** sayaç birimi g, soğuk dökümde buhar yok, durağan bekleme `timer` + `params.still`, köpük altına döküm `under`. Gerçek katalog testi: `src/animation/__tests__/katalog-sahne.test.ts`.
    - **Mutfak:** çekirdek var, değirmen yok → eksik "Kahve değirmeni".
    - **Kod:** `steps.ts` ortak adımları.
  - Ayrıntı ve kararlar ledger'da (`.superpowers/sdd/2026-11-12-asama-6-icerik/progress.md`).
  - **Telefonda bulunup düzeltilen (2026-11-13, `8bbfc79..4bb406c`, kullanıcı telefonda doğruladı).** Tam suite 70 suite / 831 test.
    - **Kapanış sahnesi:** yapılan kahveyi gösterir (`src/animation/closing.ts`).
    - **Buz:** sahnede sıvı bandı değil, küp olarak çizilir (`sceneAt` → `iceAsCubes`).
    - **Dil ve tema geçişi:**
      - Yalnızca görünen sekme çizilir. Sekme ekranları `screenLayout`'ta `FreezeWhenBlurred` ile sarılı; dil ve tema bağlamları `createFreezableContext` (`src/ui/freezable.ts`).
      - Kural: yeni bir uygulama geneli bağlam eklenirse aynı yöntemle eklenir. React 19'da iç içe aynı bağlam değişimi durdurmaz.
      - `Segmented` seçimi iyimser olarak hemen gösterir, değişikliği transition içinde bildirir.
- **Aşama 5 (Hesap) Play onayından sonra, bir güncellemeyle yapılacak** (2026-11-13 kararı).
  - EAS ile development build gerekir (Google girişi ve Crashlytics Expo Go'da çalışmaz). AGENTS.md'deki "yalnızca Expo Go" kuralı o aşamada güncellenecek.
  - Giriş kütüphanesi Credential Manager destekli olacak.
  - Birleştirme `completions[].id` tekilliğine ve `at` + `id` sırasına dayanır.
- **Python ile dosya düzenleme:** Python'un `open(..., "w")` çağrısı Windows'ta satır sonlarını CRLF'ye çevirir. Python kullanılacaksa `newline=""` verilir; tercihen Edit/Write araçları kullanılır.
- **Kalıcı kural:** Aşama 1b'den sonra yazılan her kullanıcı metni ve tarif metni baştan iki dilli (`tr` + `en`) yazılır (AGENTS.md kuralları).
- **Yürütme yöntemi (2026-11-12'den itibaren):** Görev başına Claude karar verir (kullanıcının seçimi). Testlerle sıkı kapsanan, iyi belirlenmiş görevler native yapılır (`superpowers:executing-plans`). Ekran/tasarım görevlerinde kodu ana ajan yazar, görev sonunda temiz bağlamlı bir değerlendirici alt ajan inceler. Belirsiz ya da riskli aşamalar (örn. Aşama 5) için tam subagent-driven (`superpowers:subagent-driven-development`) kullanılır. Aşama sonu dal incelemesi her zaman bağımsız bir alt ajanla yapılır. Kullanıcı aşamalar arasında durmadan devam edilmesini istiyor; kontrol listeleri işi durdurmadan iletilir.
- **Aşama 3 — Mutfağım:** main'e birleşti (95aa8d2..48c6ecb, birleştirme d539b2c) ve GitHub'a gönderildi. Kullanıcı telefonda doğruladı (2026-11-12). Kullanıcı isteğiyle eklenen: Detay'da eksik öğeyi tek tek listeye ekleme/çıkarma (sepet düğmesi). 43 suite / 574 test. Spec `docs/superpowers/specs/2026-11-11-asama-3-mutfagim-design.md`, plan `docs/superpowers/plans/2026-11-12-asama-3-mutfagim.md`. Kararlar ve ertelenenler: `docs/superpowers/asama-3-kararlar.md`. Kullanıcı durumu `src/store/userStore.ts` (Zustand, kv-store anahtarı `user-state`); hesaplama `src/domain/availability.ts`, `shopping.ts`, `userState.ts`. Ekran testlerinde depo render öncesi `act` olmadan doldurulur (senkron `act` test ortamını bozuyor).
- **Dil:** Kullanıcıyla Türkçe konuşulur.
- **GitHub:** `https://github.com/Cnrygt11/barista-rehberi`. Commit'ler oraya doğrudan `git push` ile gönderilir.
- **Ortam (2026-11-11'den itibaren):**
  - Çalışma VS Code'da, Claude Code doğrudan kullanıcının Windows bilgisayarında (proje klasöründe) çalışır. Telefon Android, Expo Go (SDK 58) kullanılıyor.
  - Typecheck ve testler doğrudan proje klasöründe koşar: `npx tsc --noEmit` ve `npm test`.
  - **Dikkat:** Jest, çalışma yolu küçük harfli sürücüyle (`c:\…`) başlarsa bazı modülleri iki kez yükler; 12 ekran testi "Cannot read properties of null (reading 'useState')" ile kalır. Testler PowerShell'de önce `Set-Location 'C:\Users\acer\Desktop\barista-rehberi'` (büyük `C:`) yapılarak koşulur. Tam suite ~150 sn.
  - Telefonda test için kullanıcı `npx expo start` çalıştırır.
  - `git commit -a` kullanılmaz; dosyalar adıyla eklenir.

## Alt ajanlar için zorunlu kural

Alt ajanlar skill'leri **kendiliğinden yüklemez** (superpowers'ın başlangıç talimatı alt ajanlarda devre dışıdır). Bu yüzden ana ajan, gönderdiği **her alt ajan isteminin başına** o görev için gereken skill'leri açıkça yazar ve "işe başlamadan önce Skill aracıyla bunları yükle" der:

- **Uygulayıcı (her görev):** `superpowers:test-driven-development`, `andrej-karpathy-skills:karpathy-guidelines`, `superpowers:verification-before-completion`. Test beklenmedik şekilde kalırsa `superpowers:systematic-debugging`.
- **Uygulayıcı (ekran veya animasyon görevi):** yukarıdakilere ek olarak `frontend-design:frontend-design`.
- **Uygulayıcı (Aşama 5):** yukarıdakilere ek olarak tabloda Aşama 5 için listelenen `backend-design` skill'leri.
- **Değerlendirici:** `superpowers:receiving-code-review` kurallarına uygun, kanıta dayalı bir inceleme. Aşama sonundaki tüm dal incelemesinde `code-review:code-review`.
- **Security Guidance uyarıları:** Alt ajan bir uyarı görürse onu atlamaz, raporuna yazar. Ana ajan da her görev sonunda alt ajanın raporunda güvenlik uyarısı olup olmadığını kontrol eder.

Alt ajanın raporunda yüklediği skill'ler listelenmelidir. Listede eksik varsa ana ajan görevi tekrar gönderir.

## Kullanıcının kuralı: yüklediği skill'ler, gerektiği her yerde kullanılır

| Ne zaman | Skill |
|---|---|
| Planı yürütürken | `superpowers:subagent-driven-development` |
| Her görevde kod yazmadan önce | `superpowers:test-driven-development` |
| Kod yazarken ve gözden geçirirken | `andrej-karpathy-skills:karpathy-guidelines` |
| Bir test beklenmedik şekilde kalırsa veya hata çıkarsa | `superpowers:systematic-debugging` |
| "Bitti" demeden önce | `superpowers:verification-before-completion` |
| Görev ve aşama sonu incelemesi | `superpowers:requesting-code-review`, `code-review:code-review` |
| İnceleme geri bildirimi gelince | `superpowers:receiving-code-review` |
| Aşama bitince | `superpowers:finishing-a-development-branch` |
| Ekran ve bileşen tasarımı (Aşama 1 Task 5–6, Aşama 2 animasyonlar, sonraki tüm ekranlar) | `frontend-design:frontend-design` |
| Sonraki aşamanın planı | önce `superpowers:brainstorming` (gerekirse), sonra `superpowers:writing-plans` |
| Aşama 5 (Firebase, Google girişi, senkron) | `backend-design:think-before-coding`, `auth-and-authorization`, `data-modeling-discipline`, `idempotency-and-side-effects` (merge/senkron), `error-handling-as-design`, `security-discipline`, `observability-by-default` (Crashlytics), `testing-with-discernment`. Firestore kuralları için `backend-design:security-reviewer` ajanı. |
| Aşama 7 (yayın öncesi) | `backend-design:security-reviewer`, `code-review:code-review` |
| Aşama 6 (thumbnail fotoğrafları) | `image-generation:image-generation`. 29 kahve için tek bir şablon prompt yazmak (aynı açı, ahşap masa, ışık, krem arka plan, kare kadraj; spec §10.3). Görselleri kullanıcı kendi aracıyla üretir. |
| **Her zaman (otomatik)** | **Security Guidance eklentisi.** Çağrılan bir skill değil, kendi kendine çalışan kancalardan (hook) oluşuyor: dosya düzenlerken kalıp tabanlı uyarılar verir, iş bitince diff'i inceler, commit'leri denetler (injection, XSS, SSRF, gömülü sırlar vb.). Uyarıları **asla atlama veya bastırma**. Her uyarıyı ya düzelt ya da neden yanlış alarm olduğunu kullanıcıya açıkla. Özellikle Aşama 5'te Firebase yapılandırması ve anahtarlar, Aşama 7'de yayın derlemesi için önemli. |
