# Aşama 6: İçerik, Kararlar ve Ertelenenler

- **Dal:** `asama-6` (`7661b2f..`, 58+ commit).
  - Spec: `specs/2026-11-12-asama-6-icerik-design.md`
  - Plan: `plans/2026-11-12-asama-6-icerik.md`
  - Bağlayıcı tarif referansı: `tarif-kaynaklari.md`
  - Fotoğraf şablonu ve dönüştürme: `fotograf-sablonu.md`
  - Ayrıntılı karar defteri (yerel, git'te yok): `.superpowers/sdd/2026-11-12-asama-6-icerik/progress.md`
- **Sonuç:** 29 tarif, iki dilli ve kaynaklı. 18 kahvelik Barista Yolu. Her tarifin kendi fotoğrafı (800×800 WebP).
- **Testler:** 72 test dosyası, 873 test (başlangıçta 56 dosya, 661 test). `tsc` hatasız.
- **Yürütme:**
  - Görev 1–2 ve 9 native yazıldı.
  - Görev 4–8'de (gruplar) tarifleri ana ajan yazdı; her grubun sonunda temiz bağlamlı bir içerik denetimi alt ajanı çalıştı, ardından kullanıcı TR/EN yan yana inceleme sayfasıyla onayladı.
  - Aşama sonunda iki `code-review` turu, `security-review` ve iki bağımsız inceleme yapıldı.

## İçerik kararları

1. **Ekran testleri dondurulmuş 3 tariflik kataloğa bağlı** (`src/test-utils/catalogFixture.ts`). Gerçek katalog yalnızca şu testlerde denetlenir: `catalog.test.ts`, `availability-katalog.test.ts`, `timelines-volume.test.ts`, `katalog-sahne.test.ts`, `closing.test.ts`.
2. **Kullanıcı kararları** (tarif-kaynaklari.md §0):
   - Espresso tek shot, Doppio çift.
   - Moka'ya oda sıcaklığında su.
   - Americano'da önce su.
   - Frappé, Yunan frappé'si.
   - Alternatif yöntem yalnızca Moka pot.
3. **Kahve malzemesi:** Tarifler `filtre-kahve` (öğütülmüş kahve) ister. Çekirdek + değirmen bunun yerine geçer. Çekirdeği olup değirmeni olmayan kullanıcıda eksik olarak "Kahve değirmeni" gösterilir. İkame kuralı tek tabloda: `src/domain/availability.ts`.
4. **Ortak adım blokları** `src/content/recipes/steps.ts`'te: `weighShot`, `tampShot`, `doubleShot`, `mokaBrew`, `mokaPour`, buzlu süt adımları, ipuçları. Refactor'ün tarif çıktısını değiştirmediği katalog dökümüyle doğrulandı.
5. **Fotoğraflar:** Kullanıcı seti kendi zemininde (lacivert duvar, gri taş masa) üretti. Filigran, solundaki taş dokusuyla kapatıldı. V60, ilk görsel buzlu bir içecek gösterdiği için Chemex fotoğrafı referans zemin olarak eklenip yeniden üretildi. Yer tutucu silindi.

## Animasyon kararları (yeni tür ya da kap eklenmedi)

1. **Sayaç** (`counterUnit`):
   - Öğütülmüş kahve, espresso ve V60/Chemex suyu gram.
   - Kalıcı testler (`katalog-sahne.test.ts`):
     - Sayaç, metinde aynı sayının yanında yazan birimi gösterir.
     - Sayacın değeri kaynaksız olamaz: adımın metninde ya da ipucunda, önceki bir adımda ya da malzeme miktarında geçmelidir.
   - Metin bir aralık veriyorsa ("120–180 ml") sayaç üst sınıra kadar sayar.
2. **Buhar:** tabanında buz olan ya da `cold: true` döküm buhar çizmez.
3. **Köpüğün altına döküm** (`under: true`): Türk kahvesi, Latte Macchiato, Caramel Macchiato, Frappé.
4. **Durağan sahne** (`timer` + `params.still`): V60 ve Chemex süzülme, Cold Brew 12–16 saat, Chemex kuru filtre.
   - Halka, sayaç ve kare saati yok, tekrar oynat düğmesi yok.
   - Doğrulayıcı, `timerSec`'i olmayan bir timer'ı yalnızca `still` işaretiyle kabul eder.
5. **Buz** sahnede sıvı bandı değil, içecekte duran küp olarak çizilir (`sceneAt` → `iceAsCubes`).
6. **Kapanış sahnesi** yapılan kahveyi gösterir (`src/animation/closing.ts`): yöntemin son servis adımının kabı ve katmanları. Sıcak içecek buharlı, buzlu içecek durağan.
7. **Tartma adımları** değirmen yerine kaba dökülen toz olarak çizilir. Bu karar, Görev 2'deki "yaklaşık gösterim" kararının yerini aldı (kullanıcı isteği).

## İnceleme turunda gelen kalıcı kurallar

Kullanıcı verisi ve ilerlemeyle ilgili kurallar `asama-4-kararlar.md` sonunda:
- kazanımların kayda dondurulması (`user-state` v3);
- kayıtta hiçbir şeyin sessizce silinmemesi;
- tanınmayan kaydın `user-state-yedek`'e alınması;
- yazım zamanlaması.

Ek olarak:

- **Dil ve tema geçişinde yalnızca görünen sekme çizilir.**
  - Sekme ekranları `screenLayout`'ta `FreezeWhenBlurred` ile sarılır. Dil ve tema bağlamları `createFreezableContext` ile kurulur (`src/ui/freezable.ts`).
  - Expo Router'ın `freezeOnBlur` seçeneği bu sürümde etkisiz.
  - React 19'da bir bağlam değişimi, araya giren aynı bağlamın sağlayıcısında durmaz.
  - `react-freeze` doğrudan kullanılmadı: transition içinde dondurma geçişi askıda bırakabilir.
  - **Kural:** yeni bir uygulama geneli bağlam `createFreezableContext` ile kurulur. Bunu `src/ui/__tests__/freezable-kural.test.ts` zorlar; düz `createContext` yalnızca gerekçeli istisnalarda kullanılabilir.
- **`Segmented`:** seçim iyimser olarak hemen görünür, değişiklik transition içinde bildirilir.
- **Görünen envanter ve liste** tek yerde: `src/store/visible.ts`.

## Bilinçli olarak bırakılanlar

- **v1 ve v2 kayıtlar** (Aşama 4 test verisi) geriye dönük damgalanmaz. Yol bonusu ve kataloğa bağlı rozetleri yeniden hesaplanmaz (kullanıcı kararı).
- **Moka yöntemlerinde süre:** demleme adımlarına `timerSec` konmadı; kaynak belgede süre yok.

## Ertelenen ve telefonda kontrol edilecek

- **Fotoğraflar:** Keşfet'te kare ve tutarlı görünüyorlar mı (V60 dahil)?
- **Keşfet kaydırma konumu:** sekmeler arasında gidip gelince korunuyor mu?
- **Buzlu kahveler:** buz küpleri ve buhar yokluğu; V60 ve Chemex'te sayacın "g" göstermesi.
- **Dil ve tema geçişinden sonra:** diğer sekmeye ilk geçişte kısa bir çizim süresi olabilir.
