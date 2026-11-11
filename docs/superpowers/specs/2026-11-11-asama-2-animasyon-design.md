# Aşama 2 — Animasyon Sistemi ve Adım Modu — Tasarım Dokümanı (Spec)

- **Tarih:** 2026-11-11
- **Durum:** Onaylandı (2026-11-11)
- **Ana spec:** `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md` (§4.6 Adım Modu, §6 Animasyon Sistemi, §14 Aşama 2). Görsel dil: `docs/superpowers/specs/2026-11-11-tasarim-gecisi-design.md`.
- **Sıra:** Tasarım geçişinden (1c) sonra, Aşama 3'ten önce

---

## 1. Amaç

Her tarif adımını kodla çizilmiş, hareketli bir sahneyle anlatan animasyon sistemini ve tarifi baştan sona yaptıran Adım Modu'nu kurmak.

**Başarı ölçütü:** Telefonda (Expo Go, development build yok) üç örnek tarifin her yönteminde Adım Modu açılır. Her adımın sahnesi oynar, tekrar oynatılır ve "Animasyonları kaldır" açıkken statik görünür. Zamanlayıcılar doğru sayar ve süre bitince titreşim ve sesle uyarır. Ekran bu modda kapanmaz. Her şey iki dilde ve iki temada okunaklıdır. Mevcut testler geçmeye devam eder.

## 2. Kullanıcının kararları (beyin fırtınası, 2026-11-11)

- Ana spec §6'daki kararlar geçerli:
  - sahne modeli: kap, içerik katmanları ve efekt;
  - 11 tekrar kullanılabilir parça, tarif dosyası yalnızca `{ type, vessel, params }` verir;
  - çizim Skia ve Reanimated ile kodla yapılır, hazır görsel ya da video yok;
  - "Animasyonları azalt" açıkken son kare statik gösterilir.
- **Çizim stili: "C · Ölçü fişi".**
  - Düz renk katmanlı yandan kesit, kontur yok.
  - Kabın solunda ölçek çentikleri.
  - Kabın sağında Big Shoulders ile iri rakamlı canlı sayaç.
  - Katmanların yanında küçük adlar.
- **Sayaç yalnızca ölçülebilen adımlarda görünür:** ml, g ya da saniye. Spec yazılırken espresso demlemesi (`extract`) ml yerine g'ye çevrildi, çünkü tarif metinleri espressoyu gramla veriyor.
- **"Animasyonları azalt" yalnızca telefonun ayarından okunur.** Profil'e ayar eklenmez.
- **Son sayfa:** "Yaptım!" butonu ve "Afiyet olsun" kapanışı. Hiçbir şey kaydedilmez; kayıt ve XP Aşama 4'te eklenir.
- **Mimari:** parçalar saf zaman çizelgesi fonksiyonlarıdır, tek bir `SceneCanvas` bileşeni çizer.
- Adım Modu'ndaki tüm yeni metinler Türkçe ve İngilizce yazılır.
- Expo Go'da çalışmalı. Doğrulandı: `@shopify/react-native-skia`, `react-native-reanimated`, `react-native-pager-view`, `expo-keep-awake`, `expo-haptics` ve `expo-audio` SDK 58'de Expo Go'nun içinde gelir.

## 3. Sahne modeli

### 3.1 Tarif verisi

`AnimationSpec`, `type` alanına göre ayrışan tipli bir birleşim olur. Her tipin kendi `params` alanı vardır:

```ts
type LiquidId = "espresso" | "crema" | "milk" | "foam" | "water" | "ice"
              | "syrup" | "chocolate" | "brewedCoffee" | "grounds";

type AnimationSpec =
  | { type: "pour";    vessel: VesselId; params: { liquid: LiquidId; amount?: number; base?: LiquidId[] } }
  | { type: "extract"; vessel: VesselId; params?: { amount?: number } }
  | { type: "froth";   vessel: VesselId; params?: { amount?: number } }
  | { type: "grind";   vessel: VesselId; params?: { amount?: number } }
  | { type: "bloom";   vessel: VesselId; params?: { amount?: number } }
  | { type: "ice";     vessel: VesselId; params?: { base?: LiquidId[] } }
  | { type: "steam";   vessel: VesselId; params?: { base?: LiquidId[] } }
  | { type: "stir";    vessel: VesselId; params?: { base?: LiquidId[] } }
  | { type: "drizzle"; vessel: VesselId; params: { liquid: "syrup" | "chocolate"; base?: LiquidId[] } }
  | { type: "press";   vessel: VesselId; params?: { base?: LiquidId[] } }
  | { type: "timer";   vessel: VesselId; params?: { base?: LiquidId[] } };
```

- `amount`, sayacın hedef değeridir. Birimi tipe göre sabittir: `pour`, `froth` ve `bloom` için ml; `extract` ve `grind` için g. Espresso verimi, tarif metinlerinde olduğu gibi gramla ölçülür. `amount` yoksa sayaç çizilmez.
- `base`, adım başlarken kapta zaten olan katmanlardır (alttan üste). Yüksekliklerini zaman çizelgesi belirler.
- `timer` tipinde sayaç saniye gösterir ve değerini adımın `timerSec` alanından alır. Tarif doğrulayıcı, `timer` tipindeki her adımda `timerSec` alanını zorunlu tutar.
- `ANIMATION_TYPES` ve `VESSEL_IDS` listeleri korunur. `LIQUID_IDS` listesi eklenir.

### 3.2 Sahne durumu

```ts
interface SceneState {
  vessel: VesselId;
  layers: { liquid: LiquidId; from: number; to: number }[]; // 0..1, kabın iç yüksekliğine göre, alttan üste
  stream?: { liquid: LiquidId; width: number; fromY: number; toY: number; x: number };
  steam?: number;          // 0..1 yoğunluk
  spoon?: number;          // açı (radyan)
  cubes?: { x: number; y: number; r: number }[];
  drizzle?: number;        // 0..1 çizilen sos çizgisi oranı
  piston?: number;         // 0..1 (0 üst, 1 alt)
  ring?: number;           // 0..1 zamanlayıcı halkası
  spin?: number;           // değirmen dönüş açısı
  bubbles?: number;        // 0..1
  blend?: number;          // 0..1 katman sınırlarının yumuşaması (stir)
  counter?: { value: number; unit: "ml" | "g" | "s" };
}
```

### 3.3 Zaman çizelgeleri

- Her parçanın bir zaman çizelgesi fonksiyonu vardır: `timeline(spec, progress) => SceneState`. `progress` 0 ile 1 arasındadır.
- Her parçanın ayrıca bir oynatma süresi (2–4 sn) ve bir döngü fonksiyonu vardır: `idle(spec, t) => Partial<SceneState>`. Döngü, oynatma bitince hafif hareket ekler: buhar, köpük yüzeyindeki kıpırtı, sıvı yüzeyindeki dalga.
- Fonksiyonlar saftır ve Reanimated worklet olarak işaretlenir. Telefonda animasyon iş parçacığında, Jest'te düz JavaScript olarak çalışırlar.
- Sayaç değeri tam sayıya yuvarlanır ve `progress = 1`'de tam olarak `amount` olur.
- Katman sınırları hiçbir zaman 0'ın altına ya da 1'in üstüne çıkmaz. Katmanlar sıralıdır ve çakışmaz.

### 3.4 Parçaların görünümü

| Tip | Gösterim |
|---|---|
| `pour` | Üstten hedef kaba akış; `liquid` katmanı yükselir |
| `extract` | Makine başlığından ince koyu akış; üstte crema bandı oluşur |
| `froth` | Sürahide süt kabarır, köpük katmanı büyür, kabarcıklar |
| `steam` | Kabın üstünden yükselen buhar kıvrımları (döngü) |
| `grind` | Değirmen kolu döner, alt hazne kahve tozuyla dolar |
| `bloom` | Kahve tozu üstüne su dökülür, toz kabarır, kabarcıklar çıkar |
| `stir` | Kaşık döner, katmanların sınırı yumuşar |
| `ice` | Buz küpleri düşer, sıvı katmanı yükselir |
| `drizzle` | Şurup ya da sos üst katmanda zikzak çizer |
| `press` | Piston aşağı iner (french press, aeropress, makinede tamp) |
| `timer` | Kabın üstünde halka; zamanlayıcıyla birlikte ilerler |

### 3.5 Davranış

- Adım görünür olunca parça bir kez oynar, ardından döngüye geçer. "Tekrar oynat" ilerlemeyi sıfırdan başlatır.
- `timer` tipinde halka kendi kendine oynamaz. Değeri `ring = geçen / timerSec` olur ve zamanlayıcı duraklatılınca durur.
- **Animasyonları azaltma:** Telefonda "Animasyonları kaldır" açıksa (Reanimated `useReducedMotion`) sahne `progress = 1` durumuyla, döngü olmadan, statik çizilir. `timer` halkası yine zamanlayıcıyı izler, ama yumuşak geçiş olmadan.
- Bilinmeyen bir `type` gelirse uygulama çökmez, yalnızca boş kap çizilir. Bu durum tarif doğrulayıcı tarafından derleme öncesinde de engellenir.

## 4. Çizici ve kaplar

### 4.1 `SceneCanvas`

- Tek bir Skia `Canvas`. Mantıksal alanı 320×240'tır ve ekran genişliğine ölçeklenir.
- Sahne kartı `surface` zeminli, köşesi 20'dir.
- Reanimated'in paylaşımlı ilerleme değeri `useDerivedValue` ile sahne durumuna, durum da Skia şekillerine bağlanır. Her karede React yeniden render edilmez. Hedef, orta seviye Android'de 60 fps.
- Ekran okuyucu etiketi `t.adim.scene` olur ("Adım animasyonu" / "Step animation").

### 4.2 Kaplar

Her kap (12 tane, `VESSEL_IDS`) bir şekil tanımıdır:

```ts
interface VesselShape {
  body: SkPath;          // dış silüet
  interior: SkPath;      // sıvıların kırpıldığı iç alan
  levelY(f: number): number; // 0..1 dolumun y karşılığı
  inlet: { x: number; y: number }; // akışın girdiği nokta
  accessory?: "machineHead" | "pitcherSpout" | "plunger" | "grinderCrank" | "filterCone";
}
```

Kontur kullanılmaz. Kap sahne zemininden yalnızca `vessel` tonuyla ayrışır. Akışın kaynağı (makine başlığı, sürahi) sahnenin üstünde aynı tonda çizilir.

### 4.3 "Ölçü fişi" öğeleri

- **Ölçek:** kabın solunda dolum yüksekliği boyunca 9 çentik. Uzun ve kısa çentikler sırayla gelir. Renk `textMuted`.
- **Sayaç:** kabın sağında Big Shoulders Display 900 ile iri rakam ve üstünde birim (Big Shoulders 700). Renk `number`. Rakam sağa hizalıdır.
- **Katman adları:** kalınlığı kap yüksekliğinin %6'sından büyük katmanların solunda `caption` boyutunda yazılır, renk `textMuted`. Metin `t.liquids[liquid]` değerinden gelir.
- **Buhar** `textMuted` renginde. **Akış** sıvının kendi renginde, yuvarlak uçlu.
- **Köpük** düz renk ve üstünde seyrek kabarcık noktaları. Sütten bu dokuyla ayrışır.

### 4.4 Yazı tipi

Skia, Big Shoulders'ı `@expo-google-fonts/big-shoulders-display` paketindeki font dosyasından `useFont` ile yükler. Font yüklenemezse sayaç sistem yazı tipiyle çizilir.

### 4.5 Renkler

`Palette` arayüzüne iki temalı `scene` alanı eklenir:

| Rol | Açık | Koyu |
|---|---|---|
| `vessel` | `#D9C3A8` | `#4A3528` |
| `espresso` | `#3B2418` | `#7A4A30` |
| `crema` | `#C68B59` | `#E0A874` |
| `milk` | `#FBF3E8` | `#E8D6C0` |
| `foam` | `#FFFFFF` | `#FFF8F0` |
| `water` | `#76A0AA` | `#7FA3AA` |
| `ice` | `#EEF5F6` | `#B9D0D4` |
| `syrup` | `#B9832B` | `#C9902F` |
| `chocolate` | `#5A3A2A` | `#A0694A` |
| `brewedCoffee` | `#6B4430` | `#9A6242` |
| `grounds` | `#4A2E20` | `#9A6847` |

**Kontrast kuralları (her iki tema için testle doğrulanır):**
- `vessel`, `surface` üzerinde en az 1,4:1.
- Her sıvı, `vessel` üzerinde en az 1,5:1.
- Üst üste gelen tipik çiftler en az 1,5:1: espresso/milk, espresso/crema, chocolate/milk, syrup/milk, espresso/ice, grounds/water, ice/water.
- Süt ve köpük renkle değil, köpüğün kabarcık dokusuyla ayrışır. Bu çift kuraldan muaftır.
- Sayaç rengi (`number`), `surface` üzerinde en az 3:1 (mevcut kural).

## 5. Adım Modu

### 5.1 Giriş

- Detay ekranının malzeme listesinin altına "Yapmaya başla" butonu eklenir. Buton tam genişlikte, hap biçiminde, `selected` zeminli ve `onSelected` metinlidir. Basma geri bildirimi spec §3.4'teki gibidir.
- Buton, seçili yöntemle `/kahve/[id]/adim?yontem=<methodId>` adresini açar (`app/kahve/[id]/adim.tsx`).
- Ekran sekme çubuğu olmadan, tam ekran açılır. Ekran açık olduğu sürece telefon ekranı kapanmaz (`useKeepAwake`).

### 5.2 Düzen

Yukarıdan aşağıya:

1. **Üst şerit** (güvenli alanın altında):
   - solda 44'lük daire kapatma butonu (×), `surface` zeminli;
   - ortada ilerleme göstergesi: geçilen adımlar `meterFill` renginde, şimdiki adım uzun bir hap, kalanlar `track` renginde;
   - sağda, çalışan bir zamanlayıcı varsa zamanlayıcı hapı (§6.3).
2. **Sahne kartı:** `SceneCanvas`; sağ alt köşesinde 44'lük daire "tekrar oynat" butonu (`refresh` ikonu).
3. **Adım numarası:** `numberSmall` boyutunda iri rakam ("2") ve yanında `label` boyutunda "/ 5". Ekran okuyucu etiketi `t.adim.stepOf` ("Adım 2 / 5").
4. **Talimat:** 17 / 24 boyutunda Instrument Sans 400 (`body` ölçeğinin bir boy büyüğü, `TYPE.bodyLarge` olarak eklenir), renk `text`.
5. **İpucu** (varsa): `surface` blok, köşe 16. Başında `bulb-outline` ikonu, metin `body` boyutunda ve `textMuted` renginde. Ekran okuyucu etiketi `t.adim.tip` ile başlar.
6. **Zamanlayıcı** (varsa): §6.
7. **Alt butonlar:** "Geri" (`surface` zeminli hap) ve "İleri" (`selected` zeminli hap). İlk sayfada "Geri" gizlenir. Son sayfada "İleri"nin yerini "Yaptım!" alır.

Zemin `bg`'dir. Kenarlık ve gölge kullanılmaz. Metinler sola hizalanır.

### 5.3 Gezinme

- Sayfalar yatay kaydırılır (`react-native-pager-view`). Butonlar da aynı sayfa değişimini yapar.
- Yalnızca görünen sayfanın sahnesi oynar. Bir sayfaya her gelişte oynatma baştan başlar.
- Kapatma butonu, Android geri tuşu ve geri hareketi Detay'a döner. Kayıt yapılmadığı için onay sorulmaz.

### 5.4 Kapanış

"Yaptım!"a basınca aynı ekranda, sayfaların yerine kapanış görünümü gelir:
- `cup` kabında, `base: ["espresso","milk","foam"]` ile hafif buhar tüten bir `steam` sahnesi;
- `display` boyutunda "Afiyet olsun" ve altında `cardTitle` boyutunda kahvenin adı (`loc(recipe.name)`);
- "Tarife dön" butonu (`selected` zeminli hap). Detay'a döner.

Hiçbir şey kaydedilmez. Aşama 4 bu görünüme XP, level ve rozet gösterimini ekleyecek.

## 6. Zamanlayıcı

### 6.1 Görünüm

`timerSec` alanı olan her adımda talimatın altında bir `surface` blok bulunur:
- solda kalan süre `number` boyutunda (32/38), `number` renginde, `m:ss` biçiminde;
- sağda "Başlat / Duraklat / Devam" butonu (`selected` hap) ve "Sıfırla" butonu (`track` zeminli hap). "Sıfırla" yalnızca zamanlayıcı başlamışsa görünür.
- Süre bitince rakamın yerine `t.timer.done` ("Bitti") yazar.

### 6.2 Mantık (`src/domain/timer.ts`, saf)

```ts
type TimerState =
  | { status: "idle"; totalMs: number }
  | { status: "running"; totalMs: number; endsAt: number }
  | { status: "paused"; totalMs: number; remainingMs: number }
  | { status: "done"; totalMs: number };

start(s, now) / pause(s, now) / resume(s, now) / reset(s) / tick(s, now) / remaining(s, now)
```

- Kalan süre `endsAt − now` olarak hesaplanır. Böylece kare düşmesi ya da kısa bir arka plan süresi sayımı bozmaz.
- `tick`, süre dolmuşsa durumu `done` yapar ve bunun yeni olduğunu bildirir. Uyarı bu bilgiyle bir kez verilir.
- Kalan süre ekranda yukarı yuvarlanır: 0,4 sn kalınca "0:01" görünür.

### 6.3 Sayfalar arası

- Zamanlayıcılar Adım Modu ekranının durumunda adım indeksine göre tutulur. Sayfa değişince durmazlar.
- Görünen sayfadan başka bir sayfada çalışan bir zamanlayıcı varsa üst şeritte bir hap görünür: saat ikonu ve kalan süre. Hapa dokununca o adıma dönülür. Ekran okuyucu etiketi `t.timer.chip`.
- Birden çok zamanlayıcı çalışıyorsa hap, bitişi en yakın olanı gösterir.
- Bitmiş bir zamanlayıcının hapı 3 sn "Bitti" yazar, sonra kaybolur.
- Adım Modu'ndan çıkınca bütün zamanlayıcılar kapanır.

### 6.4 Süre bitince

Yalnızca uygulama ön plandayken:
- `expo-haptics` ile `notificationAsync(Success)` çalınır, ardından iki kısa darbe gelir;
- `expo-audio` ile `assets/sounds/timer-done.wav` çalınır.

Ses dosyası, repodaki küçük bir betikle üretilir (`scripts/make-timer-sound.mjs`): yaklaşık 0,6 sn süren, iki tonlu yumuşak bir zil, 22,05 kHz, 16 bit mono. Dışarıdan hazır dosya kullanılmaz.

Uygulama arka plandayken süre dolarsa uyarı verilmez. Ön plana dönülünce zamanlayıcı "Bitti" durumunda görünür.

## 7. Teknik yapı

### 7.1 Yeni bağımlılıklar

Hepsi `npx expo install` ile kurulur ve Expo Go'da hazır gelir:
- `@shopify/react-native-skia`
- `react-native-pager-view`
- `expo-haptics`
- `expo-audio`
- `expo-keep-awake`

`react-native-reanimated` zaten kurulu.

### 7.2 Dosyalar

| Dosya | Sorumluluk |
|---|---|
| `src/animation/types.ts` | `AnimationSpec` birleşimi, `LIQUID_IDS`, `SceneState` |
| `src/animation/timelines/*.ts` | 11 parçanın `timeline`, `idle` ve süre tanımları (saf, worklet) |
| `src/animation/timelines/index.ts` | `type` → parça eşlemesi, bilinmeyen tip için boş sahne |
| `src/animation/vessels.ts` | 12 kap şekli |
| `src/animation/SceneCanvas.tsx` | Skia çizici |
| `src/animation/useScenePlayback.ts` | Oynatma, döngü, tekrar oynatma, animasyonları azaltma |
| `src/domain/timer.ts` | Zamanlayıcı durum makinesi |
| `src/ui/TimerBlock.tsx`, `src/ui/TimerChip.tsx` | Zamanlayıcı görünümleri |
| `src/ui/StepProgress.tsx` | İlerleme göstergesi |
| `src/feedback/alert.ts` | Titreşim ve ses (hatalar yutulur) |
| `app/kahve/[id]/adim.tsx` | Adım Modu ekranı |
| `app/kahve/[id]/index.tsx` | "Yapmaya başla" butonu |
| `src/theme/palette.ts`, `src/theme/typography.ts` | `scene` renkleri, `bodyLarge` |
| `src/content/validate.ts` | `params` ve `timerSec` denetimleri |
| `src/content/recipes/*.ts` | Üç tarifin `params` alanları |
| `scripts/make-timer-sound.mjs`, `assets/sounds/timer-done.wav` | Zil sesi |

### 7.3 Mevcut tariflerin güncellenmesi

Her adımın `params` alanı, adım metniyle uyumlu olarak doldurulur. Miktarlar tarifteki malzeme miktarlarıyla aynıdır. Örnekler:
- Latte, makine, dökme: `{ type: "pour", vessel: "cup", params: { liquid: "milk", amount: 200, base: ["espresso"] } }`
- Espresso, demleme: `{ type: "extract", vessel: "machine", params: { amount: 36 } }`
- French press, bekleme: `{ type: "timer", vessel: "frenchPress", params: { base: ["brewedCoffee"] } }` (`timerSec: 240`)

Tarif metinlerine dokunulmaz.

## 8. Yeni metinler (`tr.ts` ve `en.ts`, ikisine birden)

| Anahtar | tr | en |
|---|---|---|
| `detay.start` | Yapmaya başla | Start making |
| `adim.close` | Kapat | Close |
| `adim.replay` | Tekrar oynat | Replay |
| `adim.prev` | Geri | Back |
| `adim.next` | İleri | Next |
| `adim.done` | Yaptım! | I made it! |
| `adim.stepOf` | Adım {n} / {total} | Step {n} of {total} |
| `adim.tip` | İpucu | Tip |
| `adim.scene` | Adım animasyonu | Step animation |
| `timer.start` | Başlat | Start |
| `timer.pause` | Duraklat | Pause |
| `timer.resume` | Devam | Resume |
| `timer.reset` | Sıfırla | Reset |
| `timer.done` | Bitti | Done |
| `timer.chip` | Zamanlayıcı çalışıyor, adıma dön | Timer running, go to step |
| `units.seconds` | sn | s |
| `liquids.espresso` | espresso | espresso |
| `liquids.crema` | crema | crema |
| `liquids.milk` | süt | milk |
| `liquids.foam` | köpük | foam |
| `liquids.water` | su | water |
| `liquids.ice` | buz | ice |
| `liquids.syrup` | şurup | syrup |
| `liquids.chocolate` | çikolata | chocolate |
| `liquids.brewedCoffee` | kahve | coffee |
| `liquids.grounds` | kahve tozu | grounds |
| `bitis.title` | Afiyet olsun | Enjoy |
| `bitis.back` | Tarife dön | Back to recipe |

- `{n}` ve `{total}` yer tutucuları `src/strings/format.ts` içindeki `format(template, values)` fonksiyonuyla doldurulur.
- "ml" ve "g" çevrilmez ve koda sabit yazılır (AGENTS.md).

## 9. Hata durumları

| Durum | Davranış |
|---|---|
| Kahve ya da yöntem bulunamadı | Detay'daki "Kahve bulunamadı" görünümü, "Geri dön" butonu |
| `yontem` parametresi yok | İlk yöntem kullanılır |
| Bilinmeyen parça tipi | Boş kap çizilir, çökme yok |
| Bilinmeyen kap | `cup` çizilir, çökme yok |
| Font yüklenemedi | Sayaç sistem yazı tipiyle çizilir |
| Ses dosyası yüklenemedi ya da çalınamadı | Sessiz geçer, titreşim yine verilir |
| Titreşim ya da ekranı açık tutma hata verdi | Hata yutulur |
| Telefonun animasyon ayarı okunamadı | Animasyonlar açık kabul edilir |

## 10. Testler

- **Zaman çizelgeleri** (11 parça):
  - `progress` 0 ve 1'deki durum;
  - sayaç `progress = 1`'de tam olarak `amount`, `amount` yoksa sayaç yok;
  - katmanlar sıralı, 0..1 aralığında ve çakışmıyor (birkaç ara değerde);
  - `base` katmanları korunuyor;
  - bilinmeyen tip boş sahne döndürüyor.
- **Kaplar:** 12 kabın her biri tanımlı; `levelY(0)` kap dibinde, `levelY(1)` ağız hizasında.
- **Doğrulayıcı:**
  - `params` alanı tipine uygun (`liquid` geçerli, `amount` pozitif, `base` geçerli sıvılardan oluşuyor);
  - `timer` adımlarında `timerSec` var;
  - üç tarif geçiyor.
- **Zamanlayıcı mantığı:** sahte saatle başlat, duraklat, devam ve sıfırla; bitiş bir kez bildiriliyor; arka plandan dönüşte doğru kalan süre; yukarı yuvarlama.
- **Palet:** §4.5'teki her kural, iki tema için ayrı ayrı.
- **Ekranlar:**
  - Detay: "Yapmaya başla" seçili yöntemle doğru adrese gidiyor.
  - Adım Modu:
    - ileri ve geri, ilk sayfada "Geri" yok;
    - son sayfada "Yaptım!", kapanış ve "Tarife dön";
    - ipucu ve zamanlayıcı yalnızca ilgili adımlarda;
    - zamanlayıcı başlatılıp başka sayfaya geçince hap görünüyor, hapa dokununca o adıma dönülüyor;
    - süre bitince uyarı fonksiyonu bir kez çağrılıyor;
    - `useReducedMotion` true iken sahne `progress = 1` ile çiziliyor;
    - iki dilde metinler;
    - bilinmeyen kahve için "Kahve bulunamadı".
- **Taklitler:** Skia, pager, haptics, audio ve keep-awake paylaşılan Jest kurulumunda taklit edilir. Sahne doğruluğu sahne durumunun testiyle sağlanır; pikselleri kullanıcı telefonda kontrol eder.
- Mevcut testler (141) geçmeye devam eder.

## 11. Telefonda doğrulama (kullanıcı)

- Üç tarifin her yönteminde Adım Modu açılıyor, her sahne oynuyor ve "Tekrar oynat" çalışıyor.
- Sahneler iki temada okunaklı. Sayaç rakamları ve katman adları kesilmiyor.
- Telefonda Erişilebilirlik → "Animasyonları kaldır" açıkken sahneler statik.
- Zamanlayıcı başlıyor, duruyor ve sıfırlanıyor. Başka adıma geçince hap görünüyor. Süre bitince titreşim ve zil geliyor.
- Adım Modu'ndayken ekran kararmıyor.
- Akıcılık: sahneler takılmadan oynuyor.
- Uzun İngilizce metinlerde ("I made it!", "Timer running, go to step") taşma yok.

## 12. Ana spec'e etkiler

Bu doküman onaylanınca ana spec şöyle güncellenir:
- §4.6 Adım Modu: Aşama 2'de "Yaptım!" yalnızca kapanış gösterir; kayıt Aşama 4'te eklenir. Çalışan zamanlayıcı hapı eklenir.
- §6.1: `params` tipli birleşim olur, `LiquidId` listesi eklenir. Ayrıntılar için bu dokümana atıf yapılır.
- §6.3: "Animasyonları azalt" yalnızca telefon ayarından okunur.
- §6.4: Animasyon stili "Ölçü fişi" (bu doküman §4.3).

## 13. Kapsam dışı

- Tamamlanma kaydı, XP, level, rozetler (Aşama 4)
- "Eksikleri listeye ekle" ve envanter işaretleri (Aşama 3)
- Arka planda zamanlayıcı bildirimi
- Profil'de animasyon ayarı
- Yeni tarifler (Aşama 6). Yalnızca mevcut üç tarifin `params` alanları doldurulur.
