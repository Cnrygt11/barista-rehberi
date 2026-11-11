# Aşama 2 — Animasyon Sistemi ve Adım Modu — Kararlar ve Ertelenenler

- **Dal:** `asama-2` (47c920a..b2bfa3e), main'e birleşti ve GitHub'a gönderildi. Kullanıcı telefonda doğruladı (2026-11-11).
- **Testler:** 30 suite, 478 test (141 eski + 337 yeni). `tsc` temiz. Soğuk (önbellek silinip gruplar hâlinde) ve sıcak çalıştırma geçti.
- **Yeni paketler** (hepsi Expo Go SDK 58'de hazır): `@shopify/react-native-skia` 2.14.0, `react-native-pager-view` 9.0.7, `expo-haptics`, `expo-audio`, `expo-keep-awake`. `app.json` değişmedi.

## Yürütme sırasında verilen kararlar

1. Çalışma `main` yerine `asama-2` dalında yapıldı.
2. **Karıştırma (stir) sahnesine `blend` alanı eklendi.** Spec §3.4 "katmanların sınırı yumuşar" diyor ama sahne modelinde bunun için alan yoktu. `SceneState.blend` (0..1) eklendi ve spec §3.2'ye yazıldı. Çizici katman sınırlarını bu değere göre yumuşatıyor.
3. **Zamanlayıcıdaki "Sıfırla" hapı `track` zeminli oldu.** `surface` blok içinde `surface` renkli hap görünmüyordu. Spec §6.1 güncellendi.
4. **"Yaptım!" bütün zamanlayıcıları kapatıyor.** Kapanış görünümü Adım Modu'ndan çıkış sayıldı (spec §6.3). Aksi hâlde başka adımda çalışan bir zamanlayıcı "Afiyet olsun" ekranında çalabilirdi.
5. **Dökme ve demlenme adımlarında akışın kaynağı çiziliyor:** dökmede eğik bir süt sürahisi, demlenmede ince ağızlı bir su ısıtıcı. Spec §4.2 bunu istiyordu; ayrıca açık temada süt akışı krem zeminde görünmüyordu.
6. **Espresso bastırma (tamp) adımı:** makinede bastırma aleti `textMuted` renginde çizildi, çünkü kap tonunda olsaydı makine başlığının üstünde kaybolurdu. Kahve tozu portafiltrede gösteriliyor, fincan boş kalıyor.
7. **Zamanlayıcı halkası** chemex, moka, aeropress ve makinede sağ üste taşındı, kaplarla çakışmasın diye.
8. **Doğrulayıcı** `base` dizisinin en fazla 4 katman olmasını şart koşuyor (çizici 5 katmanı destekliyor).
9. **Uygulama ön plana döndükten sonraki ilk zamanlayıcı kontrolü uyarı vermiyor.** Telefon arka planda zamanlayıcıyı durdurabildiği için, uygulama dışındayken dolan süre geri dönüşte yanlışlıkla zil çaldırmasın diye.

## Telefonda bulunan ve düzeltilen hatalar

1. **Reanimated `LayoutMetrics` uyarısı (944e3f9):** Skia `Canvas`'ın `onSize` seçeneği her karede `measure()` çağırıyordu; Adım Modu'nun ekranda olmayan sayfalarında ölçüm başarısız olup uyarı basıyordu. Sahne boyutu artık kartın `onLayout` olayından bir kez alınıyor.
2. **Ekran geçişlerinde beyaz parlama (b2bfa3e):** Uygulamanın kök zemini hiç ayarlanmamıştı (Expo Go'da beyaz), ekranlar arası kayma animasyonunda açıkta kalıyordu. Kök zemin `expo-system-ui` ile temanın `bg` rengine bağlandı; `app.json`'a açılış için krem zemin eklendi. Hata ekran geçişleri ilk eklendiğinden beri vardı.

## Ertelenen küçük işler

- Doğrulayıcıda `params: null` tip hatası verir; `timerSec: Infinity` geçer; `base must be an array` dalı testsiz. Tarifler TS içinde yazıldığı için bugün tetiklenmez.
- Sahne başına ~90 türetilmiş değer var. Telefonda 60 fps tutmazsa her çizim parçası tek bir türetilmiş nesneye toplanır.
- Aeropress'te piston inince fincan boş kalıyor (şu an aeropress kullanan tarif yok).
- v60'ta katman adı ve ölçek çentikleri birbirine yakın; fincan ve sürahide buhar sayaca yakın. Telefonda kontrol edilecek.
- Makine dışındaki `extract` adımlarında kaynak şekli yok (şu an böyle bir adım yok).
- Moka'da kahve tozu dökme adımında kaynak olarak süt sürahisi çiziliyor; görsel olarak tuhaf durabilir.
- Zamanlayıcı hapının ekran okuyucu etiketi süre bitince de "çalışıyor" diyor ve kalan süreyi söylemiyor.
- Ses oynatıcısı sabit 2 sn sonra bırakılıyor; `didJustFinish` dinleyicisi daha sağlam olur.
- Aynı anda biten iki zamanlayıcıda hap en erken biteni değil, ilk anahtarı gösteriyor; iki uyarı art arda çalıyor.
- Zamanlayıcı çalışırken ekran saniyede 4 kez yeniden çiziliyor; telefonda akıcılığa bakılacak.
- Akış genişliğinin rampası köşeli; karıştırma kodunda bir yorum kafa karıştırıcı; `base` yığın kodu beş parçada tekrar ediyor.
- `npm audit` 21 orta/düşük bulgu gösteriyor. Hepsi derleme ve test araçlarından (jest, babel, Expo CLI) geliyor, uygulamanın içine girmiyor. Bu daldaki yeni paketlerden gelen bulgu yok.
