# Barista Yolu — tasarım

Tarih: 2026-11-15. Yayın öncesi üç işin üçüncüsü (adım/XP ve favoriler tamamlandı). Ders kartı içerikleri kullanıcı tarafından onaylandı (inceleme sayfası, 2026-11-15).

## 1. Niyet

Kullanıcının sorusu: "Bir kahvesever neden Barista Yolu'nu takip etsin?" Cevap: **baristalık becerisi kazanmak**. Yol bugün kolaydan zora sıralı 18 kahvelik düz bir liste; sırayla gitmenin tek getirisi biraz fazla XP. Yeni Yol bölümlere ayrılmış bir kurs olur: her durakta önce o durağın becerisini anlatan bir **ders kartı**, sonra o beceri tarifle **kahve yapılarak uygulanır**. Bitiren, bir baristanın temel becerilerini öğrenmiş olur.

## 2. Kullanıcının kararları

- Yol'un vaadi beceri kazanmak (A seçeneği; damak zevki ve oyunlaştırma reddedildi). Latte art kapsam dışı (kozmetik).
- Durak = ders kartı + kahveyi yaparak uygulama. **Ders kartı yalnızca Yol'da görünür**; tarifin Detay ekranında ve Adım Modu'nda görünmez ("Barista Yolu farklı bir dünya").
- **Keşfet'ten yapılan kahve de durağı tamamlar.**
- Tarif kilitlenmez. Bölüm sonunda rozet. Sıradaki durağın ilk yapışında ×1,5 XP bonusu kalır.
- **Kartlarda kaynak bağlantısı görünmez**; kaynaklar yalnızca `docs/superpowers/tarif-kaynaklari.md` §12'de.
- **Görünüm:** duraklar aşağıdan yukarıya, bir sağa bir sola kıvrılarak ilerler; yolculuk hissi.
- **Makinesi olmayan kullanıcı** makine gerektiren durakları atlayabilir: mutfağında espresso makinesi yoksa o duraklar "atlandı" sayılır, bölüm kalan duraklarla tamamlanır.
- Cold brew 1. bölümde; Doppio durak değil (Ristretto kartında anılır).
- Ders kartlarının metni (TR + EN) inceleme sayfasındaki haliyle onaylı ve repoda: **`docs/superpowers/yol-ders-kartlari.json`** (bölüm adları, amaçları, durak sırası, `machine` işareti ve her kartın `skill`/`why`/`how`/`avoid` alanları). Bu dosya bağlayıcıdır.

## 3. Bölümler ve duraklar (sıra bağlayıcı)

| # | Bölüm (TR / EN) | Duraklar (tarif id'si) | Rozet |
|---|---|---|---|
| 1 | Demlemenin temeli / Brewing basics | french-press, cold-brew, turk-kahvesi, moka-pot | Demleme Temeli / Brewing Basics |
| 2 | Elle demleme / Hand brewing | v60, chemex, aeropress | Elle Demleme / Hand Brewer |
| 3 | Espresso / Espresso | espresso*, ristretto*, americano | Espresso Ustası / Espresso Hand |
| 4 | Süt dokusu / Milk texture | latte, cappuccino, flat-white, cortado | Süt Ustası / Milk Master |
| 5 | Birleştirme / Building drinks | mocha, caramel-macchiato, iced-latte, espresso-tonic | Birleştirme Ustası / Drink Builder |

\* Espresso makinesi gerektirir (`espresso-makinesi`). Toplam 18 durak (bugünkü 18 kahveyle aynı küme, yeni sıra).

Rozet adları ve ikonları Claude'un önerisidir (Ionicons), plan aşamasında son hâli verilir; iki dilde, "Kâşif"/"Gezgin" gibi mevcut rozetlerle aynı tonda.

## 4. Kurallar

### 4.1 Durak durumları
Her durak bir anda şu durumlardan birindedir:
- **tamamlandı:** tarif en az bir kez yapılmış (Keşfet'ten de olur; bugünkü `doneIds` kuralı).
- **atlandı:** tamamlanmamış, durak bir öğe gerektiriyor ve kullanıcı **mutfağını tanıtmış** ama o öğe mutfakta yok. Durum mutfakla canlı değişir: makine eklenince durak yeniden açık olur.
  - Gereken öğe durak üzerinde açıkça yazılır: `requires: ["espresso-makinesi"]`, yalnızca Espresso ve Ristretto duraklarında (JSON'daki `machine: true`). Tarif yöntemlerinden türetilmez; French press'i olmayan biri için French press atlanmaz (Claude'un kararı; kullanıcı yalnızca makineden söz etti).
  - "Mutfağını tanıtmış" = envanter en az bir kez değişmiş (`inventory.updatedAt > 0`; yeni alan yok). Mutfağına hiç dokunmamış yeni kullanıcıda makine durakları atlanmaz, normal açık duraklardır (Claude'un kararı: kullanıcı "makinem yok" dememiş; Espresso bonusu kaybolmasın).
- **sıradaki:** tamamlanmamış, atlanmamış ilk durak (Yol sırasıyla). Tek bir sıradaki vardır; hepsi tamam/atlandıysa yoktur.
- **açık:** diğerleri. Hiçbir durak kilitli değildir; kullanıcı her durağın ders kartını açıp tarifi yapabilir.

Tamamlanmış durak, gerektirdiği öğe artık mutfakta olmasa da tamamlanmış kalır.

### 4.2 Bölüm tamamlanması ve rozetler
- Bölüm, her durağı **tamamlandı ya da atlandı** olduğunda tamamlanır. Bütün durakları atlanan bölüm tamamlanmış sayılmaz (en az bir durak yapılmış olmalı).
- Her bölümün bir rozeti vardır. Rozetler bugünkü kuralla **kayıt anında dondurulur** (`Completion.badges`, `asama-4-kararlar.md`): rozet, onu kazandıran "Yaptım!" kaydına yazılır ve sonra mutfak değişse de kaybolmaz.
- Mutfak değişikliğiyle (kayıt olmadan) bir bölüm tamamlanmış hâle gelirse (örn. son eksik durak makine durağıydı ve makine mutfaktan çıkarıldı), rozet **bir sonraki "Yaptım!" kaydında** dondurulur; o ana kadar Yol ekranında bölüm "tamamlandı" görünür ama rozet Profil'de kazanılmış görünmez. (Claude'un kararı: rozetin bir kayda bağlı olması Aşama 5 birleştirmesini sade tutar.)
- Mevcut Yol rozetleri ("Yolun Yarısı" %50, "Barista Yolu Tamam" %100) kalır; sayım tamamlandı + atlandı durakları kullanır, aynı dondurma kuralıyla.
- **Rozetin canlı ve dondurulmuş hesabı (Claude'un kararı):**
  - *Canlı kural* (bugünkü `earnedBadges` gibi yalnızca kayıtlardan): bölüm rozeti, bölümün **bütün** durakları gerçekten yapıldığında; Yol rozetleri yapılan durak sayısıyla. Mutfağa bakmaz.
  - *Damga* (`stampCompletion`, "Yaptım!" anında): kurallar o anki mutfakla, atlanan duraklar sayılarak değerlendirilir; yeni kazanılan rozet kayda yazılır.
  - Kazanılmış rozet = canlı kural ya da damga. Böylece Profil, kapanış ekranı ve Yol aynı sonucu gösterir; makine sonradan eklense de damga rozeti korur.
- **İlerleme sayıları (Claude'un kararı):** genel "7 / 18" ve bölüm "2 / 4" sayıları **tamamlandı + atlandı** durakları sayar; toplam 18 sabit. "Barista Yolu tamam" mesajı her durak tamamlandı ya da atlandı olunca çıkar. Bölüm başlığının "tamamlandı" işareti canlı durumdan (mutfakla) gelir; başlıktaki rozet simgesi rozet kazanılmışsa (yukarıdaki tanım) dolu olur — bu yüzden mutfak değişikliğiyle biten bölümde bir sonraki "Yaptım!"a kadar "tamamlandı" yazar ama simge boş kalır.

### 4.3 XP bonusu
"Yaptım!" anında kaydedilen tarif o anki **sıradaki** durak ise ve ilk yapışıysa ×1,5 (bugünkü kural, `Completion.bonus` dondurulur). Sıradaki durak artık mutfağa da bağlıdır (atlanan duraklar sıradaki olamaz).

### 4.4 Kayıtlar ve uyumluluk
- Yeni kayıt alanı yok; `user-state` sürümü değişmez. Durum ve rozetler mevcut kayıtlardan + mutfaktan hesaplanır, kazanımlar mevcut dondurma alanlarına yazılır.
- Eski kayıtlardaki dondurulmuş bonus ve rozetler korunur. Yeni sıra yüzünden eski "sıradaki" kararları yeniden hesaplanmaz.

## 5. Ekranlar

### 5.1 Barista Yolu sekmesi (zikzak yol)
- Duraklar **aşağıdan yukarıya** dizilir: 1. durak en altta, 18. en üstte. Her durak bir öncekinin karşı yanında (sol, sağ, sol…); duraklar yumuşak kıvrımlı bir yol çizgisiyle birbirine bağlanır.
- Bölüm amaçları (`purpose`) uygulamada gösterilmez; yalnızca Türkçe yazıldılar ve belge içindir (Claude'un kararı).
- Bölümler yolun üzerinde başlıklarla ayrılır: bölüm numarası, adı, "2 / 4" ilerleme ve bölüm sonunda rozet işareti (kazanıldıysa dolu). Espresso bölüm başlığının yanında "Espresso makinesi gerekir; yoksa bu duraklar atlanır" notu.
- Durak düğümü: tarifin yuvarlak fotoğrafı; altında kahvenin adı ve becerinin adı. Durumlar biçimle de ayrılır (yalnızca renkle değil): tamamlandı = onay işareti; sıradaki = vurgulu, büyük, "SIRADAKİ" ve "+%50 XP" etiketi; atlandı = soluk, "atlandı · makine gerekir"; açık = sade.
- Yol çizgisi tamamlanan kısımda dolu, ilerisinde soluk.
- Ekran açılınca **sıradaki durak görünür** olacak şekilde konumlanır (yoksa en üste). Üstte genel ilerleme ("7 / 18") kalır.
- Durağa dokunmak ders kartı ekranını açar. Çift dokunma bir kez açar (`useOpenOnce`).

### 5.2 Ders kartı ekranı (yeni, yalnızca Yol'dan açılır)
- Rota: `app/yol/[id].tsx` (sekme yığınının üstünde, Detay gibi). Üstte geri düğmesi.
- İçerik: bölüm adı ve durak numarası; kahvenin adı; **beceri adı** (büyük); "Neden" paragrafı; "Nasıl" maddeleri; "Kaçın" kutusu.
- Alt düğme: **"{Kahve} yaparak uygula"** → tarifin Detay ekranı (`/kahve/{id}`). Detay mutfağa göre yöntemi seçer, eksikleri gösterir; Adım Modu oradan başlar.
- Durak tamamlandıysa kartın üstünde "Bu durağı tamamladın" işareti; düğme yine görünür (tekrar yapılabilir).
- Atlanan durakta not: "Bu durak espresso makinesi ister. Mutfağına makine eklersen açılır." Düğme yine çalışır (tarif kilitli değil).
- Bilinmeyen id → mevcut `NotFound`.

### 5.3 Diğer ekranlar
- Detay, Adım Modu, kapanış ekranı değişmez (ders kartı orada görünmez). Kapanış ekranı yeni kazanılan bölüm rozetini mevcut "Yeni rozet" alanında gösterir; Yol bonusu da mevcut haliyle.
- Profil'deki rozet ızgarasına beş bölüm rozeti eklenir (mevcut `BadgeCard`).
- Keşfet değişmez.

## 6. Hedef dışı
- Yeni tarif eklemek (yayından sonra güncellemelerle).
- Bölüm ya da durak kilitlemek.
- Ders kartını Detay/Adım Modu'nda göstermek.
- Ders kartında kaynak bağlantısı.
- Latte art.

## 7. Yaklaşımlar

**Zikzak yolun çizimi**
1. **Skia ile yol çizgisi + React Native düğümleri (seçilen, Claude'un kararı).** Kıvrımlı çizgi tek bir Skia `Path` (proje zaten Skia kullanıyor, Expo Go'da var); düğümler üstünde konumlanmış dokunulabilir RN bileşenleri (erişilebilirlik ve testler RN'de kalır). Yalnızca durum değişince yeniden çizilir; animasyon yok (performans turu kuralları).
2. Yalnızca RN View'larla düz eğik çizgiler — kıvrım yok, "yolculuk" hissi zayıf.
3. `react-native-svg` eklemek — yeni bağımlılık; Skia zaten var.

**Ders kartı nerede açılır**
1. **Ayrı rota ekranı (seçilen).** Detay ile aynı yığın davranışı, geri tuşu doğal, testlerde `renderRouter` ile sınanır, uzun metin rahat kayar.
2. Alt sayfa (bottom sheet) — yeni bileşen/bağımlılık; uzun içerikte kaydırma zor.

**İçeriğin yeri**
1. **`src/content/path.ts` bölümler + duraklar + ders metinleri (seçilen).** `BARISTA_PATH` (düz id listesi) bölümlerden türetilir; mevcut rozet ve bonus kodu onu kullanmaya devam eder. `validateCatalog` yeni yapıyı da denetler (her durağın tarifi var, ders metinleri iki dilde boş değil, tekrar yok).
2. Ders metinlerini tarif dosyalarına koymak — kullanıcı kararıyla çelişir (ders tarifin parçası değil).

## 8. Kısıtlar
- Expo SDK 58, Expo Go, Android. Yeni native bağımlılık yok.
- Tüm metinler `tr` + `en`; arayüz metinleri `useLang().t` (strings), ders içerikleri `LocalizedText` ve `useLang().loc()`.
- Ders kartı metinleri `docs/superpowers/yol-ders-kartlari.json` ile **birebir** aynı olmalı; bir içerik testi `src/content/path.ts`'i bu dosyayla karşılaştırır.
- Performans: Yol ekranı kayıt ve mutfak değişince bir kez hesaplanır (`progressOf` önbellek ilkesi); düğümler `memo`.
- Erişilebilirlik: her düğümün ekran okuyucu etiketi durumunu söyler ("3. Türk Kahvesi, Kısık ateş ve köpük, sıradaki"); bölüm başlıkları `header`.
- Test kataloğu (3 tarif) ile ekran testleri; gerçek Yol yalnızca katalog testlerinde denetlenir (mevcut kural).

## 9. Uygulayıcıya kalanlar
- Yol çizgisinin geometrisi (eğri biçimi, aralıklar), düğüm boyutları, renkler (mevcut tema belirteçlerinden).
- Rozet ikonlarının seçimi, metin anahtar adları, alan fonksiyonlarının adları.
- `progressOf`'un mutfağa bağlı kısmının önbelleklenme biçimi.
