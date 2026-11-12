# Aşama 3 — Mutfağım — Kararlar ve Ertelenenler

- **Dal:** `asama-3`. Spec `specs/2026-11-11-asama-3-mutfagim-design.md`, plan `plans/2026-11-12-asama-3-mutfagim.md`.
- **Yürütme:** Görevleri ana ajan kendisi yazdı (native). Görev 5 ve 6 ayrı ayrı, temiz bağlamlı bir değerlendirici tarafından incelendi. Aşama sonunda dalın tamamı bağımsız olarak incelendi.
- **Testler:** 43 test dosyası, 566 test (başlangıçta 36 dosya, 498 test). `tsc` hatasız.
- **Yeni paket:** `zustand` 5.1.0. Saf JavaScript olduğu için Expo Go'da çalışır.

## Yürütme sırasında verilen kararlar

1. **`package-lock.json`'daki `"dev": true` silinmeleri commit'lendi.** Windows'taki npm her kurulumda bu satırları siliyor. Çalışma artık yalnızca bu makinede yapıldığı için eski "geri al" kuralı kaldırıldı.
2. **Kayıt yüklenirken kv-store'a geri yazılmıyor** (`hydrating` bayrağı). Bu korumanın sebebi şu: okuma hata verirse uygulama boş durumla açılır ve boş durumun kayıtlı verinin üstüne yazılmaması gerekir. **Sınırı:** Koruma yalnızca yükleme anında geçerli. Okuma hatasından sonra kullanıcının ilk işlemi boş durumu kaydeder. Spec §8.4 "boş durumla açılır" diyor; okumanın sürekli hata vermesi de olası değil.
3. **Mutfağım, `?gorunum=alisveris` parametresini ekran açıkken de izliyor.** Parametre uygulandıktan sonra ekranın kendi `navigation.setParams` işleviyle temizleniyor. `router.setParams` kullanılamıyor, çünkü ilk karede kök yönlendirici henüz hazır değil ve çağrı yok sayılıyor.
4. **`RecipeStrip` ayrı bir `count` prop'u almıyor**, sayıyı `entries.length`'ten çıkarıyor. Böylece sayı ile kart listesi birbiriyle çelişemez.
5. **"Alışveriş listesini aç" butonu `router.dismissTo` kullanıyor.** Önceki `router.push` gezinme yığınına ikinci bir sekme yapısı ekliyordu: yeni bir Keşfet açılıyor, geri tuşu Detay'a dönüyor, buton tekrar kullanıldıkça yığın büyüyordu. Yeni davranışta Detay kapanır ve asıl sekmelerde Mutfağım'ın Alışveriş görünümü açılır. Bunun sonucu olarak Mutfağım'dan geri tuşu Detay'a dönmüyor.
6. **İngilizcede yapılabilir kahve sayısı 1 iken metin tekil.** Bunun için `makeableOne` ve `makeableA11yOne` anahtarları eklendi.
7. **Görev 7'ye ayrı değerlendirici gönderilmedi.** Aşama sonu incelemesinden bu göreve ağırlık vermesi istendi. 5 numaralı karardaki yığın hatası tam bu boşluktan sızdı. **Ders:** Gezinme davranışı olan görevlerde ya ayrı bir inceleme yapılmalı ya da gezinme yığınının durumunu doğrulayan bir test yazılmalı.
8. **Detay'da tek tek listeye ekleme (kullanıcı isteği, telefonda doğrulamadan sonra).** Mutfakta olmayan her satırın sağında bir sepet düğmesi var: boş sepet ekler, dolu sepet (listede) çıkarır. Ekran okuyucu listedeki öğeyi "listede" diye okuyor. Bilinçli davranışlar:
   - Mutfağım'da alındı diye işaretlenmiş ama envantere aktarılmamış bir öğe Detay'da da "listede" görünür. Sepete dokunmak öğeyi listeden siler.
   - Hem mutfakta hem listede olan bir öğe (listeye eklendikten sonra Envanter'den işaretlenmiş) Detay'da düğme göstermez. Listeden yalnızca Mutfağım'dan temizlenebilir.

## Ortamla ilgili bulgular

- **Jest ve sürücü harfi:** Çalışma yolu küçük `c:\` ile başlarsa Jest bazı modülleri iki kez yüklüyor ve 12 ekran testi kalıyor. Testler büyük `C:\` yoldan koşulur (bkz. devam notu).
- **Testte `act` kullanımı:** Render'dan önce ya da testin kendisinden yapılan senkron bir `act(...)` çağrısı, React'in test ortamını bozuyor; o test ve sonraki testler çizilmiyor. Bu yüzden:
  - Depo, render'dan önce `act` olmadan doldurulur.
  - Render'dan sonraki depo değişiklikleri ve onay penceresi düğmeleri `await act(async () => …)` içinde çağrılır.

## Ertelenen küçük işler

- **Hızlı çift dokunma:** İşaret, onay penceresi açılmadan kalkabilir; ardından "Hayır" seçilirse öğe işaretsiz kalır. Cihazda görülmedi.
- **Ekran okuyucu başlıkları:** Mutfağım'daki kategori başlıklarında, şerit başlıklarında ve "Mutfağında ne var?" başlığında `accessibilityRole="header"` yok. Şerit başlığındaki sayı ile başlık ekran okuyucuda ayrı ayrı okunuyor.
- **"Alışveriş 2" etiketi:** Ekran okuyucuda sayının ne anlama geldiği söylenmiyor.
- **İşaretsiz onay dairesinin kontrastı:** `track` rengi, açık temada `surface` üzerinde yaklaşık 1,3:1. Bu spec §6.1'in kararı; işaretli durum ✓ ile de belli oluyor.
- **Kullanılmayan prop:** `CheckRow.accessibilityLabel` hiçbir yerde kullanılmıyor, kaldırılmalı.
- **Eşdeğerlik görünümü:** Çekirdek ve değirmen işaretliyken Mutfağım'da "Öğütülmüş kahve" satırı işaretsiz görünüyor, ama Detay'da aynı öğe ✓ ile gösteriliyor. Karıştırıcı olup olmadığı telefonda değerlendirilecek.
- **Test boşlukları:**
  - `Alert` çağrısındaki `{ cancelable: true }` argümanı doğrulanmıyor.
  - Boş listedeki açıklama metni doğrulanmıyor.
  - "Envanter dolu ama iki şerit de boş" durumunun testi yok.
  - Şerit başlıklarındaki sayılar doğrulanmıyor.
  - Filtre seçildikten sonra "Bir eksikle" şeridinin görünmeye devam ettiği doğrulanmıyor.
  - İngilizce "Missing: Milk" metni doğrulanmıyor.
  - Detay'daki satır göstergesi testi yalnızca ekran okuyucu etiketine bakıyor, ✓ simgesine bakmıyor.
- **Tek tek ekleme testleri:** Toplu butonun ara durumu (bazı eksikler eklenmişken) ve bir öğe çıkarılınca geri dönmesi, sepet simgesinin dolu/boş değişimi, İngilizce düğme etiketleri ve "hem mutfakta hem listede" durumu doğrulanmıyor. Sepet düğmesinin dokunma alanı telefonda denenmeli.
- **İçerik (Aşama 6):** Espresso ve French Press çekirdek ile değirmeni zorunlu tutuyor. Elinde yalnızca öğütülmüş kahve olan kullanıcı bu iki tarifi "2 eksik" olarak görür.
