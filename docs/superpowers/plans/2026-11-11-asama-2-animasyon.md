# Aşama 2 — Animasyon Sistemi ve Adım Modu — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Her tarif adımını "Ölçü fişi" stilinde kodla çizilen hareketli bir sahneyle anlatmak. Tarifi baştan sona yaptıran Adım Modu'nu zamanlayıcı, uyarı ve ekran açık tutma özellikleriyle birlikte kurmak.

**Architecture:**
- **Saf veri katmanı** (`src/animation/`): Parçalar, `(spec, progress) → SceneState` biçiminde saf zaman çizelgesi fonksiyonlarıdır. Kaplar SVG yol dizeleri ve saf seviye fonksiyonlarıyla tanımlanır. Bu katman Skia'dan bağımsızdır ve Jest'te doğrudan test edilir.
- **Çizici:** Tek bir `SceneCanvas` bileşeni, Reanimated ilerleme değerinden türetilen durumu Skia ile çizer.
- **Zamanlayıcı:** Saf bir durum makinesidir (`src/domain/timer.ts`). Ekran bu makineyi tutar, uyarıyı ince bir yan etki modülü (`src/feedback/alert.ts`) verir.

**Tech Stack:** Expo SDK 58 (Expo Go), TypeScript strict, Expo Router, Jest (`jest-expo`), `@testing-library/react-native`. Yeni paketler (`npx expo install`): `@shopify/react-native-skia`, `react-native-pager-view`, `expo-haptics`, `expo-audio`. Zaten kurulu olanlar: `react-native-reanimated`, `expo-keep-awake`.

**Spec:** `docs/superpowers/specs/2026-11-11-asama-2-animasyon-design.md` (onaylı). Ana spec: `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md`. Görsel dil: `docs/superpowers/specs/2026-11-11-tasarim-gecisi-design.md`.

## Global Constraints

- **Önceki aşamaların kısıtları geçerlidir:**
  - Expo Go'da çalışmalı; özel native modül eklenmez.
  - TS strict.
  - `colors` testle kilitlidir ve değişmez.
- **Metinler:**
  - Kullanıcıya görünen hiçbir metin koda gömülü olmaz. Arayüz metni `useLang().t`, veri metni `useLang().loc()` üzerinden gelir.
  - Her yeni metin `tr.ts` ve `en.ts` dosyalarına birlikte eklenir (anahtar eşitliği testi var).
  - "ml" ve "g" çevrilmez. Saniye birimi `t.units.seconds` ile çevrilir ("sn" / "s").
- **Renkler ve yazı:**
  - Renkler yalnızca `useTheme().c` (`Palette`, sahne renkleri `c.scene`) üzerinden kullanılır. `app/` ve `src/` altındaki `.tsx` dosyalarında hex renk yazılmaz.
  - Yazı ölçeği yalnızca `TYPE` ve `FONTS` üzerinden kullanılır.
  - Kenarlık ve gölge kullanılmaz.
  - Köşe değerleri: kart ve sahne 20, liste ve ipucu bloğu 16, hap 999, daire butonlar 44.
  - Basılabilir öğelerde basılıyken `opacity: 0.85` ve `android_ripple` kullanılır.
  - Büyük harfli etiket ve "·" ile birleştirilmiş görünür metin kullanılmaz. Metinler sola hizalanır; yalnızca kapanış görünümü ortalanabilir.
- **Sahne renkleri** spec §4.5 tablosundan birebir alınır. Kontrast kuralları:
  - `vessel`, `surface` üzerinde en az 1,4:1;
  - her sıvı, `vessel` üzerinde en az 1,5:1;
  - şu çiftler en az 1,5:1: espresso/milk, espresso/crema, chocolate/milk, syrup/milk, espresso/ice, grounds/water, ice/water.
- **Sayaç birimleri:** `pour`, `froth` ve `bloom` için ml; `extract` ve `grind` için g; `timer` için saniye. `amount` yoksa sayaç yoktur.
- **Mevcut ekran testleri** Türkçe metin bekliyorsa `setDeviceLanguage("tr")` çağırır (AGENTS.md).
- **Paket kurulumu** `$HOME/build` içinde `npx expo install` ile yapılır. `package.json` ve `package-lock.json` repoya kopyalanır.

## Review Focus

1. **Zamanlayıcı uyarısı tam olarak bir kez verilir.** Yeniden render, sayfa değişimi ya da arka plandan dönüş uyarıyı ikinci kez tetiklememeli. Arka planda dolan süre ön plana dönüşte uyarı vermeden "Bitti" görünmeli. → Task 6, Task 7
2. **Hap başka adımın zamanlayıcısını gösterir.** Görünen sayfanın kendi zamanlayıcısı hapta gösterilmez. Birden çok zamanlayıcı çalışıyorsa bitişi en yakın olan gösterilir. → Task 6, Task 7
3. **Bilinmeyen `yontem` parametresi** "Kahve bulunamadı" görünümüne düşer. Parametre yoksa ilk yöntem açılır. → Task 7
4. **"Yaptım!" ve "Tarife dön" sonrası geri tuşu** Detay'ın altındaki Keşfet'e gider, Adım Modu'na geri dönülmez. → Task 7
5. **`timer` sahnesinin halkası**, animasyonlar azaltılmış olsa da zamanlayıcıyı izler. Zamanlayıcı başlamadıysa halka 0'dır. → Task 5, Task 7

---

## Dosya Yapısı

| Dosya | Sorumluluk |
|---|---|
| `src/animation/types.ts` | `LIQUID_IDS`, `LiquidId`, `AnimationSpec` birleşimi, `SceneState`, `COUNTER_UNIT` |
| `src/content/validate.ts`, `src/content/recipes/*.ts` | `params` ve `timerSec` denetimleri; üç tarifin `params` alanları |
| `src/theme/palette.ts`, `src/theme/typography.ts` | `Palette.scene`, `TYPE.bodyLarge` |
| `src/strings/format.ts`, `src/strings/tr.ts`, `src/strings/en.ts` | `format()`; Aşama 2 metinleri |
| `src/animation/timelines/*.ts` | 11 parça; ortak yardımcılar (`helpers.ts`); kayıt (`index.ts`) |
| `src/animation/vessels.ts` | 12 kabın geometrisi (SVG yol dizeleri ve seviye fonksiyonu) |
| `src/animation/reducedMotion.ts` | `useReduceMotion()`: Reanimated `useReducedMotion` sarmalayıcısı (testte taklit edilir) |
| `src/animation/useScenePlayback.ts` | Oynatma, döngü, tekrar oynatma, statik mod, dışarıdan ilerleme |
| `src/animation/SceneCanvas.tsx` | Skia çizici |
| `src/domain/timer.ts` | Zamanlayıcı durum makinesi (saf) |
| `src/feedback/alert.ts` | Titreşim ve ses; hatalar yutulur |
| `scripts/make-timer-sound.mjs`, `assets/sounds/timer-done.wav` | Zil sesi üretimi ve dosyası |
| `src/ui/TimerBlock.tsx`, `src/ui/TimerChip.tsx`, `src/ui/StepProgress.tsx` | Adım Modu parçaları |
| `app/kahve/[id]/adim.tsx` | Adım Modu ekranı ve kapanış |
| `app/kahve/[id]/index.tsx` | "Yapmaya başla" butonu |
| `src/test-utils/motionMocks.ts`, `jest.setup.ts`, `jest.setup.after.ts` | Skia, pager, haptics, audio, keep-awake ve animasyon azaltma taklitleri |

---

### Task 1: Tipli animasyon verisi ve doğrulayıcı

**Files:**
- Modify: `src/animation/types.ts`, `src/content/validate.ts`, `src/content/recipes/latte.ts`, `src/content/recipes/espresso.ts`, `src/content/recipes/french-press.ts`
- Test: `src/content/__tests__/validate.test.ts` (mevcut dosyaya eklenir)

**Interfaces:**
- Produces:
  - `LIQUID_IDS` (sırasıyla `"espresso","crema","milk","foam","water","ice","syrup","chocolate","brewedCoffee","grounds"`), `type LiquidId`.
  - `AnimationSpec`: spec §3.1'deki ayrık birleşim, birebir.
  - `type CounterUnit = "ml" | "g" | "s"`.
  - `COUNTER_UNIT: Partial<Record<AnimationType, CounterUnit>>` = `{ pour: "ml", froth: "ml", bloom: "ml", extract: "g", grind: "g", timer: "s" }`.
  - `SceneState`: spec §3.2, birebir. `counter.unit` tipi `CounterUnit` olur.
  - `ANIMATION_TYPES` ve `VESSEL_IDS` değişmez.

- [ ] **Step 1: Başarısız testleri yaz.** Mevcut sahte katalog yardımcısıyla şu durumları ekle:

```ts
// her biri tek hatayla dönmeli; mesaj alt dizeleri:
pour params yok                         → 'pour needs params.liquid'
pour liquid "cola"                      → 'unknown liquid "cola"'
amount 0 ve amount -5                   → 'amount must be > 0'
amount "200" (string, tip zorlamasıyla) → 'amount must be > 0'
base ["milk","tea"]                     → 'unknown liquid "tea"'
drizzle liquid "milk"                   → 'drizzle liquid must be syrup or chocolate'
timer adımı timerSec olmadan            → 'timer step needs timerSec'
timerSec 0                              → 'timerSec must be > 0'
// gerçek katalog:
expect(validateCatalog(RECIPES, ITEMS, PATH)).toEqual([]);
```
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.** `npx jest src/content` → FAIL.
- [ ] **Step 3: Uygula.**
  - `types.ts` spec §3.1–3.2'ye göre yazılır.
  - Doğrulayıcı, adımın parça tipine göre `params` denetler. `amount` için `typeof === "number" && > 0` şartı aranır. `timer` adımında `timerSec` zorunludur. `timerSec`, hangi parçada olursa olsun `> 0` olmalıdır.
  - Üç tarifin `params` alanları şöyle doldurulur. Tarif metinlerine dokunulmaz.

| Tarif / yöntem / adım | `animation` |
|---|---|
| latte / makine / 1 | `extract`, `machine`, `{ amount: 36 }` |
| latte / makine / 2 | `froth`, `pitcher`, `{ amount: 200 }` |
| latte / makine / 3 | `pour`, `cup`, `{ liquid: "milk", amount: 200, base: ["espresso"] }` |
| latte / moka / 1 | `pour`, `moka`, `{ liquid: "water", amount: 150 }` |
| latte / moka / 2 | `pour`, `moka`, `{ liquid: "grounds", base: ["water"] }` (sayaç yok: pour'un birimi ml, kahve gramla ölçülür) |
| latte / moka / 3 | `steam`, `moka`, `{ base: ["brewedCoffee"] }` |
| latte / moka / 4 | `froth`, `pitcher`, `{ amount: 200 }` |
| latte / moka / 5 | `pour`, `cup`, `{ liquid: "milk", amount: 200, base: ["brewedCoffee"] }` |
| espresso / makine / 1 | `grind`, `grinder`, `{ amount: 18 }` |
| espresso / makine / 2 | `press`, `machine`, `{ base: ["grounds"] }` |
| espresso / makine / 3 | `extract`, `machine`, `{ amount: 36 }` |
| french-press / press / 1 | `grind`, `grinder`, `{ amount: 30 }` |
| french-press / press / 2 | `pour`, `frenchPress`, `{ liquid: "water", amount: 450, base: ["grounds"] }` |
| french-press / press / 3 | `stir`, `frenchPress`, `{ base: ["brewedCoffee"] }` |
| french-press / press / 4 | `timer`, `frenchPress`, `{ base: ["brewedCoffee"] }` |
| french-press / press / 5 | `press`, `frenchPress`, `{ base: ["brewedCoffee"] }` |

- [ ] **Step 4: Çalıştır, geçtiğini gör.** `npx tsc --noEmit` temiz, `npx jest` hepsi PASS.
- [ ] **Step 5: Commit.** `git commit -m "feat(animation): tipli animasyon verisi ve params doğrulaması"`

---

### Task 2: Sahne renkleri, yazı ölçüsü ve Aşama 2 metinleri

**Files:**
- Create: `src/strings/format.ts`
- Modify: `src/theme/palette.ts`, `src/theme/typography.ts`, `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `src/theme/__tests__/palette.test.ts`, `src/strings/__tests__/format.test.ts`

**Interfaces:**
- Consumes: `LiquidId` (Task 1).
- Produces:
  - `Palette.scene: { vessel: string } & Record<LiquidId, string>`. Değerler spec §4.5 tablosundan birebir alınır.
  - `TYPE.bodyLarge = { fontFamily: FONTS.regular, fontSize: 17, lineHeight: 24 }`.
  - `format(template: string, values: Record<string, string | number>): string`. Tanımsız yer tutucu olduğu gibi kalır.
  - Spec §8'deki metinler iki dilde. `liquids` nesnesinin anahtarları `LiquidId` ile aynıdır.

- [ ] **Step 1: Başarısız testleri yaz.**

```ts
// palette.test.ts — test.each(["light","dark"])
expect(contrast(p.scene.vessel, p.surface)).toBeGreaterThanOrEqual(1.4);
for (const l of LIQUID_IDS) expect(contrast(p.scene[l], p.scene.vessel)).toBeGreaterThanOrEqual(1.5);
for (const [a,b] of [["espresso","milk"],["espresso","crema"],["chocolate","milk"],["syrup","milk"],["espresso","ice"],["grounds","water"],["ice","water"]])
  expect(contrast(p.scene[a], p.scene[b])).toBeGreaterThanOrEqual(1.5);
expect(PALETTES.light.scene).toEqual({ vessel: "#D9C3A8", espresso: "#3B2418", /* … spec §4.5 açık sütunu */ });
expect(PALETTES.dark.scene).toEqual({ vessel: "#4A3528", espresso: "#7A4A30", /* … spec §4.5 koyu sütunu */ });
expect(TYPE.bodyLarge).toEqual({ fontFamily: FONTS.regular, fontSize: 17, lineHeight: 24 });
// format.test.ts
expect(format("Adım {n} / {total}", { n: 2, total: 5 })).toBe("Adım 2 / 5");
expect(format("{a}{a}", { a: "x" })).toBe("xx");
expect(format("Step {n}", {})).toBe("Step {n}");
// strings: mevcut anahtar eşitliği testi; ek olarak
expect(Object.keys(tr.liquids).sort()).toEqual([...LIQUID_IDS].sort());
```
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: Uygula.** Metinler spec §8 tablosundan birebir alınır, anahtar adları da aynen korunur (`detay.start`, `adim.*`, `timer.*`, `units.seconds`, `liquids.*`, `bitis.*`).
- [ ] **Step 4: Çalıştır, geçtiğini gör.** `tsc` ve `npx jest` temiz.
- [ ] **Step 5: Commit.** `git commit -m "feat(animation): sahne renkleri, bodyLarge ve Aşama 2 metinleri"`

---

### Task 3: Zaman çizelgesi çatısı ve hacim parçaları

**Files:**
- Create: `src/animation/timelines/helpers.ts`, `src/animation/timelines/index.ts`, `src/animation/timelines/pour.ts`, `extract.ts`, `froth.ts`, `bloom.ts`, `ice.ts`
- Test: `src/animation/__tests__/timelines-volume.test.ts`, `src/animation/__tests__/timeline-invariants.ts` (paylaşılan yardımcı)

**Interfaces:**
- Consumes: `AnimationSpec`, `SceneState`, `COUNTER_UNIT` (Task 1).
- Produces:
  - `interface SceneContext { timerSec?: number }` (adımın `timerSec` alanı).
  - `interface Part<S extends AnimationSpec> { durationMs: number; timeline(spec: S, progress: number, ctx: SceneContext): SceneState; idle(spec: S, t: number): Partial<SceneState> }`.
  - `getPart(type: string): Part<AnimationSpec> | null`. Kayıt, 11 tipin hepsini içerir; Task 4'teki parçalar o göreve kadar `null` döner.
  - `sceneAt(spec: AnimationSpec, progress: number, ctx: SceneContext = {}): SceneState`. Bilinmeyen tipte `{ vessel: spec.vessel, layers: [] }` döner. Bilinmeyen kapta `vessel` `"cup"` olur.
  - Yardımcılar:
    - `clamp01(x)`, `easeInOut(x)`, `segment(progress, start, end)` (0..1'e eşler);
    - `stack(base: LiquidId[], baseHeights: number[], top?: { liquid; height })` → sıralı katmanlar;
    - `counterAt(spec, progress)` → `COUNTER_UNIT` ve `amount` varsa `{ value: Math.round(amount * easeInOut(progress)), unit }`.
  - Paylaşılan test yardımcısı `expectValidScene(s: SceneState)`: katmanlar 0..1 aralığında, `from < to`, sıralı ve çakışmasız.
  - Bütün parça fonksiyonları `"worklet"` yönergesiyle başlar ve yalnızca saf matematik kullanır.

- [ ] **Step 1: Başarısız testleri yaz.**

```ts
describe.each(["pour","extract","froth","bloom","ice"])("%s", (type) => {
  // her tip için Task 1 tablosundan ya da elle kurulan bir spec
  test("0 ve 1 ile birkaç ara değerde geçerli sahne", () => [0, .25, .5, .75, 1].forEach(p => expectValidScene(sceneAt(spec, p))));
  test("idle hiçbir zaman katman sırasını bozmaz", ...);
});
test("pour sayacı 1'de tam amount, 0'da 0", () => { /* latte pour: value 200, unit "ml"; 0'da value 0 */ });
test("extract sayacı g", ...);                 // { value: 36, unit: "g" }
test("amount yoksa sayaç yok", ...);           // moka grounds pour → counter undefined
test("pour base katmanları korunur", ...);     // base ["espresso"] → layers[0].liquid "espresso", 1'de üstte "milk"
test("pour 1'de akış yok, 0.5'te var", ...);   // stream undefined / tanımlı
test("extract 1'de üstte crema bandı", ...);   // son katman "crema"
test("froth köpük katmanı büyür", ...);        // foam yüksekliği 1'de > 0.25'teki
test("ice küpleri 1'de kabın içinde", ...);    // cubes.length >= 3, her y <= 1
test("bilinmeyen tip boş sahne", () => expect(sceneAt({ type: "dance", vessel: "cup" } as any, 1)).toEqual({ vessel: "cup", layers: [] }));
test("bilinmeyen kap cup'a düşer", ...);
```
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: Uygula.**
  - Görünümler spec §3.4'teki gibidir. Her parçanın `durationMs` değeri 2000–4000 aralığındadır.
  - Hacim parçalarında akış `segment(p, 0, 0.85)` içinde vardır.
  - Hedef katmanın son yüksekliği: `pour` için 0.55 ve `base` toplamı 0.25; `extract` için 0.3 ve üstünde 0.05 crema; `froth` için 0.4 süt ve 0.25 köpük; `ice` için 0.5 sıvı ve küpler.
  - `idle`, `steam` ve `bubbles` gibi hafif değerler döndürür; katman sınırlarını değiştirmez.
- [ ] **Step 4: Çalıştır, geçtiğini gör.**
- [ ] **Step 5: Commit.** `git commit -m "feat(animation): zaman çizelgesi çatısı ve hacim parçaları"`

---

### Task 4: Hareket parçaları

**Files:**
- Create: `src/animation/timelines/steam.ts`, `stir.ts`, `drizzle.ts`, `press.ts`, `grind.ts`, `timer.ts`
- Modify: `src/animation/timelines/index.ts`
- Test: `src/animation/__tests__/timelines-motion.test.ts`

**Interfaces:**
- Consumes: `Part`, yardımcılar ve `expectValidScene` (Task 3).
- Produces: `getPart` 11 tipin hepsi için `null` olmayan bir değer döndürür. `timer` parçasında `progress`, zamanlayıcının geçen oranıdır; `ring = progress` ve `counter = { value: Math.ceil(ctx.timerSec * (1 − progress)), unit: "s" }` olur (spec §3.1). `ctx.timerSec` yoksa sayaç yoktur.

- [ ] **Step 1: Başarısız testleri yaz.**

```ts
describe.each(["steam","stir","drizzle","press","grind","timer"])("%s geçerli sahne", ...);
test("11 tipin hepsi kayıtlı", () => ANIMATION_TYPES.forEach(t => expect(getPart(t)).not.toBeNull()));
test("grind 1'de alt hazne kahve tozuyla dolu, sayaç 18 g", ...);  // layers son liquid "grounds", counter { 18, "g" }
test("press piston 0'da 0, 1'de 1", ...);
test("drizzle 1'de tam çizgi", ...);                               // drizzle === 1
test("stir kaşık açısı 0.5'te 0'dan farklı", ...);
test("steam 1'de buhar > 0", ...);
test("timer halkası progress'i izler, sayaç kalan saniye", ...);    // sceneAt(timerSpec, 0.25, { timerSec: 240 }) → ring 0.25, counter { value: 180, unit: "s" }
test("timerSec yoksa timer sayacı yok", ...);
```
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: Uygula.** Görünümler spec §3.4'teki gibidir.
- [ ] **Step 4: Çalıştır, geçtiğini gör.**
- [ ] **Step 5: Commit.** `git commit -m "feat(animation): hareket parçaları"`

---

### Task 5: Kaplar ve Skia çizici

**Files:**
- Create: `src/animation/vessels.ts`, `src/animation/reducedMotion.ts`, `src/animation/useScenePlayback.ts`, `src/animation/SceneCanvas.tsx`, `src/test-utils/motionMocks.ts`
- Modify: `jest.setup.ts`, `jest.setup.after.ts`, `package.json` (Skia)
- Test: `src/animation/__tests__/vessels.test.ts`, `src/animation/__tests__/SceneCanvas.test.tsx`

**Interfaces:**
- Consumes: `sceneAt`, `getPart` (Task 3 ve 4), `c.scene`, `TYPE`, `FONTS`, `t.liquids`, `t.adim.scene` (Task 2).
- Produces:
  - `VESSELS: Record<VesselId, VesselGeometry>`. Arayüz: `interface VesselGeometry { body: string; interior: string; levelY(f: number): number; inlet: { x: number; y: number }; accessory?: "machineHead" | "pitcherSpout" | "plunger" | "grinderCrank" | "filterCone" }`. `body` ve `interior` 320×240 alanında SVG yol dizeleridir ve çizimde `Skia.Path.MakeFromSVGString` ile yola dönüşür.
  - `useReduceMotion(): boolean`. Reanimated `useReducedMotion` sarmalayıcısıdır; hata verirse `false` döner.
  - `useScenePlayback(spec, opts: { active: boolean; externalProgress?: number }): { progress: SharedValue<number>; replay(): void; isStatic: boolean }`.
    - `active` false iken ilerleme 0'da bekler. True olunca 0'dan oynar.
    - `externalProgress` verilirse (timer) ilerleme o değeri izler.
    - Animasyonlar azaltılmışsa ilerleme 1'dir ve döngü olmaz. `externalProgress` varsa onu geçişsiz izler.
  - `SceneCanvas({ spec, timerSec?, active, externalProgress?, onReplayRef? })`. `timerSec`, `sceneAt` bağlamına geçer. Sayaç birimi `"s"` ise çizimde `t.units.seconds` yazılır; "ml" ve "g" olduğu gibi yazılır. Kök `View`:
    - `accessibilityLabel = t.adim.scene`;
    - `testID`, statik modda `"scene-static"`, aksi hâlde `"scene"`.
  - Test yardımcısı `motionMocks`: `setReducedMotion(on: boolean)` ve `resetMotionMocks()`.

- [ ] **Step 1: Skia'yı kur.** `$HOME/build` içinde `npx expo install @shopify/react-native-skia` çalıştır. `jest.setup.ts` dosyasına şu taklitleri ekle:
  - `@shopify/react-native-skia`: `Canvas` → `View`; `Path`, `Group`, `Text`, `Circle`, `RoundedRect`, `Line` → `null`; `Skia.Path.MakeFromSVGString` → `{}`; `useFont` → `null`.
  - `src/animation/reducedMotion`: `motionMocks` deposu.
- [ ] **Step 2: Başarısız testleri yaz.**

```ts
// vessels.test.ts
test.each(VESSEL_IDS)("%s tanımlı", (id) => { const v = VESSELS[id]; expect(v.body).toMatch(/^M/); expect(v.interior).toMatch(/^M/); });
test.each(VESSEL_IDS)("%s levelY dipte büyük, ağızda küçük", (id) => { expect(VESSELS[id].levelY(0)).toBeGreaterThan(VESSELS[id].levelY(1)); });
test.each(VESSEL_IDS)("%s levelY 0..240 içinde", ...);
// SceneCanvas.test.tsx (ThemeProvider + LanguageProvider sarmalayıcısıyla)
test("ekran okuyucu etiketi", ...);        // getByLabelText("Step animation") (varsayılan dil en)
test("animasyonlar azaltılınca statik", () => { setReducedMotion(true); render(...); getByTestId("scene-static"); });
test("normalde animasyonlu", ...);          // getByTestId("scene")
test("bilinmeyen tip çökmez", ...);
```
- [ ] **Step 3: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 4: Uygula.** Spec §4.1–4.4'teki görünüm uygulanır:
  - kontursuz kap, `c.scene.vessel` tonu;
  - aksesuarlar aynı tonda;
  - solda 9 çentik (`textMuted`);
  - sağda sayaç: `useFont` ile Big Shoulders. Font `null` ise Skia `matchFont` ile sistem yazı tipine düşülür. Rakam `c.number` renginde, birim üstte;
  - katman adları (`caption`, `textMuted`, kalınlığı 0,06'dan büyük katmanlarda);
  - buhar `textMuted`, köpükte kabarcık noktaları.

  Sahne durumu, `useDerivedValue(() => { "worklet"; ... })` ile ilerlemeden türetilir. Skia bileşenleri paylaşımlı değerleri doğrudan alır.
- [ ] **Step 5: Çalıştır, geçtiğini gör.** `tsc` ve `npx jest` temiz.
- [ ] **Step 6: Commit.** `git commit -m "feat(animation): kaplar ve Skia sahne çizicisi"`

---

### Task 6: Zamanlayıcı, uyarı ve zamanlayıcı görünümleri

**Files:**
- Create: `src/domain/timer.ts`, `src/feedback/alert.ts`, `scripts/make-timer-sound.mjs`, `assets/sounds/timer-done.wav`, `src/ui/TimerBlock.tsx`, `src/ui/TimerChip.tsx`
- Modify: `package.json` (`expo-haptics`, `expo-audio`; jest `moduleNameMapper` içine `\.wav$` → `fileStub`), `jest.setup.ts`
- Test: `src/domain/__tests__/timer.test.ts`, `src/ui/__tests__/TimerBlock.test.tsx`

**Interfaces:**
- Consumes: `TYPE`, `useTheme`, `t.timer.*`, `t.units.seconds` (Task 2).
- Produces:
  - `TimerState`: spec §6.2'deki birleşim, birebir.
  - Fonksiyonlar:
    - `createTimer(totalSec: number): TimerState`;
    - `start(s, now)`, `pause(s, now)`, `resume(s, now)`, `reset(s)` → `TimerState`;
    - `tick(s, now): { state: TimerState; justFinished: boolean }`;
    - `remainingMs(s, now): number`;
    - `formatClock(ms: number): string` (`m:ss`, yukarı yuvarlar);
    - `earliestOtherTimer(timers: Record<number, TimerState>, visibleIndex: number, now: number, doneAt: Record<number, number>): { index: number; remainingMs: number; done: boolean } | null`. Görünen sayfanın zamanlayıcısını atlar. Çalışanlardan bitişi en yakın olanı seçer. Bitmiş bir zamanlayıcıyı, `doneAt[index]` anından sonraki 3 sn boyunca `done: true` ile döndürür.
  - `alertTimerDone(): Promise<void>`. Önce haptics `notificationAsync(Success)`, ardından iki `impactAsync`, sonra `assets/sounds/timer-done.wav` çalınır. Her adım kendi `try/catch` bloğunda; hata yutulur.
  - `TimerBlock({ state, now, onStart, onPause, onResume, onReset })`:
    - saf görünümdür, durumu tutmaz;
    - süre `TYPE.number` boyutunda ve `c.number` renginde;
    - butonlar `t.timer.*`;
    - `done` iken `t.timer.done` yazar;
    - "Sıfırla" yalnızca `idle` dışında görünür.
  - `TimerChip({ remainingMs, done, onPress })`: saat ikonu ve `formatClock` ya da `t.timer.done`; `accessibilityLabel = t.timer.chip`.

- [ ] **Step 1: Paketleri kur.** `npx expo install expo-haptics expo-audio`. `jest.setup.ts` dosyasına `expo-haptics` (`notificationAsync`, `impactAsync` → `jest.fn` ve `Promise.resolve`) ve `expo-audio` (`createAudioPlayer` → `{ play: jest.fn(), remove: jest.fn() }`) taklitlerini ekle.
- [ ] **Step 2: Sesi üret.**
  - `scripts/make-timer-sound.mjs` Node'un yerleşik modülleriyle WAV yazar: 22050 Hz, 16 bit mono, toplam 0,6 sn.
  - İki ton art arda çalar: 880 Hz (0–0,25 sn) ve 1320 Hz (0,3–0,6 sn).
  - Her tonda 10 ms açılış ve üstel sönüm uygulanır; tepe genliği 0,5'tir.
  - `node scripts/make-timer-sound.mjs` → `assets/sounds/timer-done.wav`. Dosya commit'lenir.
- [ ] **Step 3: Başarısız testleri yaz.**

```ts
// timer.test.ts (now değerleri açıkça verilir)
const t0 = createTimer(240);                         // { status: "idle", totalMs: 240000 }
let s = start(t0, 1000);                             // running, endsAt 241000
expect(remainingMs(s, 61000)).toBe(180000);
s = pause(s, 61000); expect(s).toEqual({ status: "paused", totalMs: 240000, remainingMs: 180000 });
expect(remainingMs(s, 999999)).toBe(180000);        // duraklamışken azalmaz
s = resume(s, 70000); expect(remainingMs(s, 70000)).toBe(180000);
let r = tick(s, 250000); expect(r.justFinished).toBe(true); expect(r.state.status).toBe("done");
r = tick(r.state, 260000); expect(r.justFinished).toBe(false);   // bitiş bir kez bildirilir
expect(reset(r.state)).toEqual(createTimer(240));
expect(formatClock(400)).toBe("0:01"); expect(formatClock(240000)).toBe("4:00"); expect(formatClock(0)).toBe("0:00");
expect(tick(start(t0, 0), 10_000_000).justFinished).toBe(true);  // arka planda uzun süre geçmiş
// earliestOtherTimer: { 0: running endsAt 90_000, 2: running endsAt 50_000 }, visible 2, now 0 → index 0;
// visible 1 → index 2; yalnızca görünenin zamanlayıcısı varsa null;
// { 1: done }, doneAt { 1: 10_000 }, now 12_000 → { index: 1, done: true }; now 13_001 → null
// alertTimerDone: audio fırlatsa da haptics çağrılır ve reject olmaz
// TimerBlock.test.tsx (setDeviceLanguage("tr")): idle → "4:00" ve "Başlat", "Sıfırla" yok; running → "Duraklat"; paused → "Devam"; done → "Bitti"
```
- [ ] **Step 4: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 5: Uygula.**
- [ ] **Step 6: Çalıştır, geçtiğini gör.** `tsc` ve `npx jest` temiz.
- [ ] **Step 7: Commit.** `git commit -m "feat(timer): zamanlayıcı mantığı, uyarı ve zamanlayıcı görünümleri"`

---

### Task 7: Adım Modu ekranı ve "Yapmaya başla"

**Files:**
- Create: `app/kahve/[id]/adim.tsx`, `src/ui/StepProgress.tsx`
- Modify: `app/kahve/[id]/index.tsx`, `package.json` (`react-native-pager-view`), `jest.setup.ts`
- Test: `__tests__/adim.test.tsx`, `__tests__/detay.test.tsx` (ekleme)

**Interfaces:**
- Consumes:
  - `SceneCanvas` ve `useReduceMotion` (Task 5);
  - zamanlayıcı fonksiyonları, `alertTimerDone`, `TimerBlock`, `TimerChip` (Task 6);
  - `format` ve metinler (Task 2);
  - `useKeepAwake` (`expo-keep-awake`).
- Produces:
  - Rota `/kahve/[id]/adim?yontem=<methodId>`.
  - `StepProgress({ count, index })`: geçilen adımlar `meterFill`, şimdiki adım uzun hap, kalanlar `track`. Yalnızca görseldir; ekran okuyucu bilgisi adım numarasında.

- [ ] **Step 1: Paketi kur ve taklit et.**
  - `npx expo install react-native-pager-view`.
  - `jest.setup.ts` taklidi: `PagerView`, yalnızca `initialPage`/`setPage` ile seçili çocuğu render eden bir `View` olur. `ref.setPage(i)` çağrısı `onPageSelected({ nativeEvent: { position: i } })` tetikler.
  - `expo-keep-awake` taklidi: `useKeepAwake: jest.fn()`.
- [ ] **Step 2: Başarısız testleri yaz** (`setDeviceLanguage("tr")`, `renderRouter`, sahte zamanlayıcılar). Spec §5 ve §6'daki her davranış için:

```tsx
test("Detay'daki Yapmaya başla seçili yöntemle Adım Modu'nu açar", ...) // latte → "Moka pot ile" seç → "Yapmaya başla" → pathname "/kahve/latte/adim", params.yontem "moka"
test("ilk sayfada Geri yok, İleri ile ilerlenir", ...)                  // "Adım 1 / 3" etiketi; "Geri" yok; "İleri" → "Adım 2 / 3"
test("son sayfada İleri yerine Yaptım!", ...)
test("Yaptım! kapanışı gösterir, Tarife dön Detay'a döner", ...)         // "Afiyet olsun", "Latte"; "Tarife dön" → pathname "/kahve/latte"
test("Tarife dön sonrası geri Keşfet'e gider", ...)                      // Review Focus 4: router.back() → "/" 
test("ipucu yalnızca ipucu olan adımda", ...)                            // latte makine 2. adımda "Termometren yoksa…"; 1. adımda yok
test("zamanlayıcı yalnızca timerSec olan adımda", ...)                   // latte makine 1. adım "0:30"; 2. adımda yok
test("başka adımda çalışan zamanlayıcı hapta görünür, dokununca o adıma döner", ...)
  // 1. adımda Başlat → İleri → getByLabelText("Zamanlayıcı çalışıyor, adıma dön") → bas → "Adım 1 / 3"
test("görünen sayfanın zamanlayıcısı hapta gösterilmez", ...)            // Review Focus 2
test("süre bitince uyarı tam bir kez", ...)                              // jest.advanceTimersByTime + Date.now; alertTimerDone 1 kez; yeniden render ve sayfa değişimi sonrası yine 1
test("arka planda dolan süre uyarısız Bitti", ...)                       // AppState "background" iken süre dolar → "active": alert 0, "Bitti" görünür
test("yontem yoksa ilk yöntem", ...)                                      // /kahve/latte/adim → latte makine 1. adım metni
test("bilinmeyen yontem ve kahve Bulunamadı", ...)                        // yontem=xyz ve /kahve/yok/adim → "Kahve bulunamadı"
test("Kapat Detay'a döner", ...)
test("ekran açık tutulur", ...)                                           // useKeepAwake çağrıldı
test("animasyonlar azaltılınca sahne statik", ...)                        // setReducedMotion(true) → getByTestId("scene-static")
test("İngilizce metinler", ...)                                           // setDeviceLanguage("en"): "Next", "I made it!", "Enjoy", "Back to recipe"
```
- [ ] **Step 3: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 4: Uygula.**
  - Ekran düzeni spec §5.2, gezinme §5.3, kapanış §5.4, zamanlayıcı davranışı §6.3–6.4'teki gibidir.
  - Zamanlayıcılar ekran durumunda `Record<number, TimerState>` olarak tutulur.
  - Çalışan bir zamanlayıcı varken 250 ms'lik bir `setInterval`, `now` değerini günceller ve `tick` çağırır. `justFinished` geldiğinde, uygulama `AppState === "active"` ise `alertTimerDone()` çağrılır.
  - Hap, Task 6'daki `earliestOtherTimer` ile seçilir. Ekran, her zamanlayıcının bitiş anını `doneAt` içinde tutar. `app/` altındaki dosyalardan rota dışında bir şey dışa aktarılmaz.
  - `timer` adımında `SceneCanvas`'a `externalProgress = 1 − remaining / total` verilir. Zamanlayıcı başlamadıysa bu değer 0'dır.
  - "Tarife dön" `router.back()` çağırır. Böylece yığın Keşfet → Detay olarak kalır.
  - Detay'a malzeme listesinin altına "Yapmaya başla" eklenir: `selected` zeminli, tam genişlikte hap. `router.push({ pathname: "/kahve/[id]/adim", params: { id, yontem: method.id } })` çağırır.
  - Kök Stack'te Adım Modu ekranı başlıksız açılır (`headerShown: false`).
- [ ] **Step 5: Çalıştır, geçtiğini gör.**
  - `tsc` ve `npx jest` temiz (141 eski test ve yenileri).
  - `grep -rnE "#[0-9A-Fa-f]{6}" app src --include=*.tsx` boş döner.
- [ ] **Step 6: Commit.** `git commit -m "feat(adim): Adım Modu, zamanlayıcı hapı, kapanış ve Yapmaya başla"`

---

### Task 8: Telefonda doğrulama

- [ ] **Step 1:** `npx tsc --noEmit` temiz. Soğuk (`npx jest --no-cache`, gerekirse parçalı) ve sıcak `npm test` çalıştırmalarında hepsi PASS. `$HOME/build` ile repo, izlenen dosyalarda bayt bayt aynı. `package-lock.json` commit'li.
- [ ] **Step 2: Kullanıcı kontrolü (Expo Go).** Kullanıcı Windows'ta `npm install` ve `npx expo start` çalıştırır, spec §11'deki listeyi kontrol eder.
- [ ] **Step 3:** Geri bildirim ayrı commit'lerle uygulanır.
