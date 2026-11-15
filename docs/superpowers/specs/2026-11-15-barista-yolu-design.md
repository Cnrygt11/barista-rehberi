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
- **Atlama kullanıcının kendi seçimidir, mutfaktan tamamen ayrıdır** (2026-11-15). Barista Yolu'nu kullanmak için mutfağı tanıtmak gerekmez. Ekipmanı olmayan (makine ya da herhangi bir ekipman, French press dahil) her durağı atlayabilir. Atlamayı kötüye kullanıp Yol'u bitiren olursa "bırak bitirsin, kendi kaybeder". **Atlanan duraktan XP ya da rozet gelmez.**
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

\* Yalnızca espresso makinesiyle yapılabilir (bilgi; atlama kuralı buna bağlı değil). Toplam 18 durak (bugünkü 18 kahveyle aynı küme, yeni sıra).

Rozet adları ve ikonları Claude'un önerisidir ("Espresso Ustası" tablodaki ad) (Ionicons), plan aşamasında son hâli verilir; iki dilde, "Kâşif"/"Gezgin" gibi mevcut rozetlerle aynı tonda.

## 4. Kurallar

### 4.1 Durak durumları
Her durak bir anda şu durumlardan birindedir:
- **tamamlandı:** tarif en az bir kez yapılmış (Keşfet'ten de olur; bugünkü `doneIds` kuralı). Atlanmış bir durak sonradan yapılırsa tamamlandı olur.
- **atlandı:** kullanıcı ders kartında "Bu durağı atla"ya basmış ve durak tamamlanmamış. Her durak atlanabilir. Atlama geri alınabilir ("Atlamayı geri al").
- **sıradaki:** tamamlanmamış, atlanmamış ilk durak (Yol sırasıyla). Tek bir sıradaki vardır; hepsi tamamlandı ya da atlandıysa yoktur.
- **açık:** diğerleri. Hiçbir durak kilitli değildir; kullanıcı her durağın ders kartını açıp tarifi yapabilir.

Mutfak hiçbir durumu etkilemez.

### 4.2 İlerleme, bölümler ve rozetler
- **İlerleme sayıları** (genel "7 / 18", bölüm "2 / 4") **geçilen** durakları sayar: tamamlandı + atlandı. Toplam 18 sabit. Her durak tamamlandı ya da atlandı olunca "Barista Yolu tamam" mesajı çıkar (kullanıcı kararı: atlayarak bitiren bitirsin). (Sayıların geçilen durakları sayması Claude'un kararı.)
- **Bölüm geçildi:** bölümün her durağı tamamlandı ya da atlandı.
- **Rozetler yalnızca gerçekten yapılan kahvelerle kazanılır** (kullanıcı kararı: atlanan duraktan rozet gelmez):
  - Her bölümün bir rozeti vardır; bölümün **bütün** durakları tamamlandığında kazanılır.
  - Mevcut "Yolun Yarısı" (%50) ve "Barista Yolu Tamam" (%100) rozetleri tamamlanan (yapılan) durak sayısıyla kazanılır (bugünkü kural).
  - Rozet kuralları yalnızca kayıtlardan hesaplanır, bugünkü gibi "Yaptım!" anında kayda dondurulur (`Completion.badges`). Atlama rozet kurallarına girmez.
- Bölüm başlığında rozet simgesi rozet kazanıldıysa dolu; bölüm geçildi ama rozet yoksa (bir durak atlandı) "geçildi" yazar, simge boş kalır.

### 4.3 XP bonusu
"Yaptım!" anında kaydedilen tarif o anki **sıradaki** durak ise ve ilk yapışıysa ×1,5 (bugünkü kural, `Completion.bonus` dondurulur). Atlanan duraklar sıradaki olamaz. Atlamanın kendisi XP vermez.

### 4.4 Kayıtlar ve uyumluluk
- Atlanan duraklar kullanıcı kaydında saklanır: `UserState.skipped` (`IdSet`: `{ ids, updatedAt }`, favorilerle aynı biçim ve yardımcılar), `user-state` v6. v1–v5 kayıtlar boş atlamalarla okunur; bozuk bölüm yalnızca kendini boşaltır. Aşama 5 birleştirmesi favorilerle aynı kural (`updatedAt` büyük olan kazanır; okuma hatası kurtarmasında birleşim).
- Katalogda ya da Yol'da olmayan id saklanır, gösterilmez (mevcut kural).
- Eski kayıtlardaki dondurulmuş bonus ve rozetler korunur. Yeni sıra yüzünden eski "sıradaki" kararları yeniden hesaplanmaz.

## 5. Ekranlar

### 5.1 Barista Yolu sekmesi (zikzak yol)
- Duraklar **aşağıdan yukarıya** dizilir: 1. durak en altta, 18. en üstte. Her durak bir öncekinin karşı yanında (sol, sağ, sol…); duraklar yumuşak kıvrımlı bir yol çizgisiyle birbirine bağlanır.
- Bölüm amaçları (`purpose`) uygulamada gösterilmez; yalnızca Türkçe yazıldılar ve belge içindir (Claude'un kararı).
- Bölümler yolun üzerinde başlıklarla ayrılır: bölüm numarası, adı, "2 / 4" ilerleme ve bölüm sonunda rozet işareti (kazanıldıysa dolu). Bölüm geçildiyse başlıkta "geçildi", rozet kazanıldıysa dolu rozet simgesi.
- Durak düğümü: tarifin yuvarlak fotoğrafı; altında kahvenin adı ve becerinin adı. Durumlar biçimle de ayrılır (yalnızca renkle değil): tamamlandı = onay işareti; sıradaki = vurgulu, büyük, "SIRADAKİ" ve "+%50 XP" etiketi; atlandı = soluk, "atlandı" etiketi; açık = sade.
- Yol çizgisi geçilen kısımda dolu, ilerisinde soluk.
- Ekran açılınca **sıradaki durak görünür** olacak şekilde konumlanır (yoksa en üste). Üstte genel ilerleme ("7 / 18") kalır.
- Durağa dokunmak ders kartı ekranını açar. Çift dokunma bir kez açar (`useOpenOnce`).

### 5.2 Ders kartı ekranı (yeni, yalnızca Yol'dan açılır)
- Rota: `app/yol/[id].tsx` (sekme yığınının üstünde, Detay gibi). Üstte geri düğmesi.
- İçerik: bölüm adı ve durak numarası; kahvenin adı; **beceri adı** (büyük); "Neden" paragrafı; "Nasıl" maddeleri; "Kaçın" kutusu.
- Alt düğme: **"{Kahve} yaparak uygula"** → tarifin Detay ekranı (`/kahve/{id}`). Detay mutfağa göre yöntemi seçer, eksikleri gösterir; Adım Modu oradan başlar.
- Durak tamamlandıysa kartın üstünde "Bu durağı tamamladın" işareti; düğme yine görünür (tekrar yapılabilir).
- **Atlama:** tamamlanmamış durakta ikincil düğme "Bu durağı atla" ve altında kısa not: "Ekipmanın yoksa atlayabilirsin. Atlanan duraktan XP ve rozet gelmez." Basınca durak atlanır, kullanıcı Yol'a döner (bir sonraki durak sıradaki olur). Atlanmış durakta "Atladın" işareti ve "Atlamayı geri al" düğmesi; uygulama düğmesi yine çalışır (tarif kilitli değil). Tamamlanmış durakta atlama düğmesi yok.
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
- Performans: Yol ekranının durumu kayıtlar ya da atlamalar değişince bir kez hesaplanır (`progressOf` önbellek ilkesi); düğümler `memo`.
- Erişilebilirlik: her düğümün ekran okuyucu etiketi durumunu söyler ("3. Türk Kahvesi, Kısık ateş ve köpük, sıradaki"); bölüm başlıkları `header`.
- Test kataloğu (3 tarif) ile ekran testleri; gerçek Yol yalnızca katalog testlerinde denetlenir (mevcut kural).

## 9. Uygulayıcıya kalanlar
- Yol çizgisinin geometrisi (eğri biçimi, aralıklar), düğüm boyutları, renkler (mevcut tema belirteçlerinden).
- Rozet ikonlarının seçimi, metin anahtar adları, alan fonksiyonlarının adları.
- Atlamaya bağlı Yol durumunun (`next`, geçilen sayısı) önbelleklenme biçimi.
