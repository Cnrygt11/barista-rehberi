# Performans ve Düzenleme Turu — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adım Modu'ndaki gereksiz yeniden çizimleri ve kaynak tüketimini azaltmak, Aşama 3'ten önce tekrar eden arayüz parçalarını ortak bileşenlere toplamak. Görünen davranış değişmez.

**Architecture:**
- **Ortak bileşenler:** Hap biçimli butonlar `src/ui/Button.tsx`, "Kahve bulunamadı" görünümü `src/ui/NotFound.tsx` olur.
- **Zamanlayıcı kancası:** `useStepTimers`, ekran dosyasından `src/domain/useStepTimers.ts`'e taşınır.
- **Adım Modu yeniden çizimleri:**
  - `StepPage` ve `SceneCanvas` `memo` ile sarılır;
  - zaman (`now`) yalnızca zamanlayıcısı olan sayfaya gider;
  - sayfa işleyicileri sabittir.
- **Sahne kaynakları:**
  - Fontlar tek bir sağlayıcıdan gelir.
  - Sahne yalnızca görünen sayfa ve komşularında çizilir.
  - `SceneCanvas` alt bileşenleri `src/animation/scene/` altına bölünür.

**Tech Stack:** Expo SDK 58 (Expo Go), TypeScript strict, Expo Router, Reanimated 4, `@shopify/react-native-skia`, `react-native-pager-view`, Jest (`jest-expo`), `@testing-library/react-native`.

**Spec:** Yeni spec yok. Davranış değişmediği için bağlayıcı belgeler şunlar:
- Bulgular: `docs/superpowers/reviews/2026-11-11-kod-inceleme.md`
- Mevcut davranış: `docs/superpowers/specs/2026-11-11-asama-2-animasyon-design.md`, `docs/superpowers/specs/2026-11-11-tasarim-gecisi-design.md`

## Global Constraints

- **Davranış ve görünüm değişmez.**
  - Ekranlar, metinler, renkler, ölçüler ve gezinme aynı kalır.
  - Erişilebilirlik rolleri ve etiketleri aynı kalır.
  - Zamanlayıcının uyarı kuralı aynı kalır. Tek değişiklik: aynı tikte birden fazla zamanlayıcı biterse uyarı bir kez çalar.
- **Mevcut testler her görevde geçer.**
  - Bir test yalnızca taşınan bir modülün içe aktarma yolu ya da taklidi değiştiği için güncellenebilir.
  - Hiçbir mevcut testin beklentisi (assertion) gevşetilmez veya silinmez.
- **Kapsam dışı:**
  - İnceleme raporunun 4. maddesi (sahne başına ~90 `useDerivedValue`) değiştirilmez.
  - Aşama 3 işleri bu turda yapılmaz.
- **Kod kuralları:**
  - TS strict.
  - `.tsx` dosyalarında hex renk yazılmaz.
  - Kullanıcıya görünen metin yalnızca `useLang().t` ile gelir.
  - Expo Go'da çalışmalı; yeni bağımlılık eklenmez.
- **Basılabilir öğeler:** basılıyken `opacity: 0.85` ve `android_ripple` kullanılır (mevcut kural).

## Review Focus

1. **`memo` zamanlayıcı göstergesini dondurmamalı.** Zamanlayıcısı çalışan sayfanın `TimerBlock` süresi ve başka sayfadan bakılınca üst şeritteki hap her tikte güncellenmeye devam eder. → Task 3
2. **Tema değişimi `memo`'lu sayfalara ulaşmalı.** Adım Modu açıkken sistem teması değişirse (Sistem modu) sayfalar ve sahneler yeni paletle çizilir. → Task 3
3. **Uzak sayfaya atlama.** Zamanlayıcı hapıyla görünen sayfadan iki ya da daha fazla uzaktaki bir sayfaya atlanınca o sayfanın sahnesi çizilir ve baştan oynar. → Task 5
4. **Font yüklenemezse** sahneler yine sistem yazı tipiyle çizilir, çökme olmaz (sağlayıcı da aynı yedeği kullanır). → Task 4
5. **İki zamanlayıcı aynı tikte biterse** uyarı bir kez çalar, ama ikisi de "Bitti" olur ve ikisi için de `doneAt` kaydedilir. → Task 2

---

## Dosya Yapısı

| Dosya | Sorumluluk |
|---|---|
| `src/ui/Button.tsx` | Hap biçimli birincil ve ikincil buton |
| `src/ui/NotFound.tsx` | "Kahve bulunamadı" görünümü ve "Geri dön" butonu |
| `src/domain/useStepTimers.ts` | Adım Modu zamanlayıcı kancası (ekran dosyasından taşınır) |
| `src/ui/StepPage.tsx` | Tek bir adım sayfası (`memo`) |
| `src/animation/SceneFonts.tsx` | `SceneFontsProvider`, `useSceneFonts()` |
| `src/animation/scene/*.tsx` | `SceneCanvas` alt bileşenleri |
| `src/animation/SceneCanvas.tsx` | Yalnızca sahneyi birleştirir (`memo`) |
| `src/animation/timelines/index.ts` | Tipli parça eşlemesi |
| `app/kahve/[id]/adim.tsx`, `app/kahve/[id]/index.tsx`, `app/(tabs)/index.tsx`, `src/ui/TimerBlock.tsx` | Ortak bileşenleri kullanır |

---

### Task 1: Ortak `Button` ve `NotFound`

**Files:**
- Create: `src/ui/Button.tsx`, `src/ui/NotFound.tsx`
- Modify:
  - `app/kahve/[id]/adim.tsx` (`Pill` silinir; kullanımları `Button`'a geçer);
  - `app/kahve/[id]/index.tsx` ("Yapmaya başla" ve "Kahve bulunamadı" görünümü);
  - `app/(tabs)/index.tsx` ("Filtreleri temizle");
  - `src/ui/TimerBlock.tsx` (Başlat/Duraklat/Devam ve Sıfırla).
- Test: `src/ui/__tests__/Button.test.tsx`, `src/ui/__tests__/NotFound.test.tsx`

**Interfaces:**
- Produces:
  - `Button({ label, onPress, variant = "primary", on = "bg", fullWidth = false, accessibilityLabel? }: { label: string; onPress(): void; variant?: "primary" | "secondary"; on?: "bg" | "surface"; fullWidth?: boolean; accessibilityLabel?: string })`.
    - `accessibilityRole="button"`.
    - Zemin: `primary` → `c.selected` ve metin `c.onSelected`. `secondary` → üzerinde durduğu yüzeye göre: `on="bg"` ise `c.surface`, `on="surface"` ise `c.track`; metin `c.text`.
    - Ripple: `primary` → `c.textMuted`. `secondary` → `on="bg"` ise `c.track`, `on="surface"` ise `c.textMuted`.
    - Basılıyken `opacity: 0.85`, köşe 999.
  - `NotFound({ onBack }: { onBack(): void })`: `displaySmall` başlıkla `t.detay.notFound` ve altında `Button` ile `t.detay.back`. Mevcut iki görünümle aynı düzen ve sola hizalama.

- [ ] **Step 1: Mevcut beş hap stilini karşılaştır.** Yazı tipi, dolgu, en az yükseklik ve köşe değerlerini çıkar. Değerler aynı değilse yalnızca farkı taşıyan en küçük prop'u ekle ve raporla. Görünüm birebir korunur.
- [ ] **Step 2: Başarısız testleri yaz.**

```tsx
// Button.test.tsx (ThemeProvider + LanguageProvider sarmalayıcısıyla)
test("primary seçili renkleri kullanır", ...)        // flatten(style).backgroundColor === PALETTES.light.selected; metin rengi onSelected
test("secondary bg üstünde surface, surface üstünde track", ...)
test("basınca onPress çağrılır, rol button", ...)
test("koyu temada primary koyu paleti kullanır", ...) // setSystemScheme("dark") → PALETTES.dark.selected
// NotFound.test.tsx (setDeviceLanguage("tr"))
test("mesaj ve Geri dön gösterir, basınca onBack", ...)
```
- [ ] **Step 3: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 4: Uygula ve beş kullanım yerini ile iki "bulunamadı" görünümünü ortak bileşenlere geçir.** TimerBlock içindeki Sıfırla `variant="secondary" on="surface"` olur.
- [ ] **Step 5: Tam doğrulama.** `npx tsc --noEmit` temiz, bütün jest grupları geçer, `grep -rnE "#[0-9A-Fa-f]{6}" app src --include=*.tsx` boş döner.
- [ ] **Step 6: Commit.** `refactor(ui): ortak Button ve NotFound bileşenleri`

---

### Task 2: `useStepTimers` taşınır, aynı tikte tek uyarı

**Files:**
- Create: `src/domain/useStepTimers.ts`
- Modify: `app/kahve/[id]/adim.tsx` (kanca, `Clock`, `initialTimers`, `TICK_MS` taşınır)
- Test: `src/domain/__tests__/useStepTimers.test.ts`

**Interfaces:**
- Produces: `useStepTimers(steps: readonly Step[], visibleIndex: number): { clock: Clock; chip: ReturnType<typeof earliestOtherTimer>; update(index: number, change: (s: TimerState, now: number) => TimerState): void; stopAll(): void }`. `Clock` ve `TICK_MS = 250` dışa aktarılır. Bugünkü davranış birebir korunur; tek fark uyarı sayısıdır.

- [ ] **Step 1: Başarısız testleri yaz** (`renderHook`, sahte zamanlayıcılar, `alertTimerDone` taklidi, `AppState.currentState = "active"`):

```ts
test("aynı tikte biten iki zamanlayıcı tek uyarı", ...)
// iki adım timerSec 30; ikisini de aynı anda başlat; 31 sn ilerlet → alertTimerDone 1 kez;
// clock.timers[0].status === "done" && clock.timers[1].status === "done"; doneAt[0] ve doneAt[1] tanımlı
test("farklı tiklerde bitenler ayrı uyarı", ...)       // 30 ve 60 sn → 2 kez
test("stopAll saati durdurur", ...)                     // stopAll → timers {} ; ilerletme → uyarı yok
```
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör** (modül bulunamadı).
- [ ] **Step 3: Kancayı taşı. Uyarı, `finished > 0` ise tek `alertTimerDone()` çağrısıyla verilir.** `adim.tsx` kancayı yeni yoldan kullanır.
- [ ] **Step 4: Tam doğrulama.** `tsc` ve bütün jest grupları geçer; `__tests__/adim.test.tsx`'teki uyarı testleri değişmeden geçer.
- [ ] **Step 5: Commit.** `refactor(adim): useStepTimers domain'e taşındı, aynı tikte tek uyarı`

---

### Task 3: Zamanlayıcı tikinde yalnızca ilgili sayfa yeniden çizilir (P1)

**Files:**
- Create: `src/ui/StepPage.tsx` (ekran dosyasından taşınır)
- Modify: `app/kahve/[id]/adim.tsx`, `src/animation/SceneCanvas.tsx` (`export const SceneCanvas = memo(...)`)
- Test: `__tests__/adim-render.test.tsx`

**Interfaces:**
- Consumes: `useStepTimers` (Task 2), `Button` (Task 1).
- Produces:
  - `StepPage = memo(function StepPage(props: StepPageProps))`. Arayüz:
    ```ts
    interface StepPageProps {
      step: Step;
      number: number;
      total: number;
      active: boolean;
      timer?: TimerState;
      now?: number;
      onTimer: (change: (s: TimerState, now: number) => TimerState) => void;
    }
    ```
    `now` yalnızca `timer` tanımlıysa verilir; zamanlayıcısız sayfalarda `undefined`.
  - Ekranda `onTimers = useMemo(() => steps.map((_, i) => (change) => update(i, change)), [steps, update])`. Her sayfa `onTimer={onTimers[i]}` alır.
  - `SceneCanvas` `memo` ile sarılır. Sahneye verilen prop'lar her çizimde aynı referansta kalır: `spec` adımın kendi nesnesi; `externalProgress` yalnızca timer adımında değişir; `onReplayRef` sabit ref.

- [ ] **Step 1: Başarısız testi yaz.** Sahne çizim sayısı, Skia `Canvas` taklidinin her sahne için kaç kez render edildiğiyle sayılır. Örneğin `jest.setup.ts`'teki `Canvas` taklidi bir `jest.fn` bileşeni olur; sayfa kimliği SceneCanvas kök `testID`'si üzerinden ayırt edilir.

```tsx
test("zamanlayıcı tikinde zamanlayıcısız sayfaların sahnesi yeniden çizilmez", ...)
// latte makine (adım 1 timerSec 30, adım 2–3 zamanlayıcısız): adım 1'de Başlat →
// sayaçları sıfırla → 1 sn ilerlet (4 tik) → adım 2 ve 3 sahnelerinin Canvas render sayısı 0;
// adım 1'in TimerBlock süresi "0:29" (Review Focus 1)
test("başka sayfadayken hap her tikte güncellenir", ...)   // Review Focus 1: İleri → hap "0:29", 1 sn sonra "0:28"
test("Adım Modu açıkken sistem teması değişince sayfalar koyu paleti kullanır", ...)
// Review Focus 2: setSystemScheme("dark") → ekran zemini PALETTES.dark.bg; görünen sahne kartı PALETTES.dark.surface
```
- [ ] **Step 2: Çalıştır.** İlk test FAIL olmalı (bugün her tik bütün sayfaları çiziyor).
- [ ] **Step 3: Uygula** (Interfaces bloğundaki gibi).
- [ ] **Step 4: Tam doğrulama.** `tsc` ve bütün jest grupları geçer.
- [ ] **Step 5: Commit.** `perf(adim): zamanlayıcı tikinde yalnızca ilgili sayfa çizilir`

---

### Task 4: Sahne fontları bir kez yüklenir (P2)

**Files:**
- Create: `src/animation/SceneFonts.tsx`
- Modify:
  - `src/animation/SceneCanvas.tsx` (`useSceneFont` kaldırılır, `useSceneFonts()` kullanılır);
  - `app/kahve/[id]/adim.tsx` (ekran ve kapanış `SceneFontsProvider` ile sarılır).
- Test: `src/animation/__tests__/SceneFonts.test.tsx`

**Interfaces:**
- Produces:
  - `SceneFontsProvider({ children })`: üç fontu (sayı, birim, etiket) bugünkü kaynak, boyut ve yedekle **bir kez** yükler.
  - `useSceneFonts(): { number: SkFont; unit: SkFont; label: SkFont }`. Sağlayıcı dışında çağrılırsa kendi içinde bir kez yükleyen yedek davranışa düşer. Bu sayede `SceneCanvas` tek başına (testlerde, ileride başka ekranlarda) çalışmaya devam eder.
  - Bugünkü font kaynakları, boyutları ve `matchFont` yedeği birebir korunur.

- [ ] **Step 1: Başarısız testleri yaz.**

```tsx
test("sağlayıcı içinde üç sahne yalnızca 3 useFont çağrısı yapar", ...) // useFont taklidinin çağrı sayısı 3
test("font yüklenemezse yedek font döner, çökme yok", ...)              // useFont → null; useSceneFonts().number tanımlı (Review Focus 4)
test("sağlayıcı dışında SceneCanvas yine çizilir", ...)
```
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: Uygula.**
- [ ] **Step 4: Tam doğrulama.**
- [ ] **Step 5: Commit.** `perf(animation): sahne fontları tek sağlayıcıdan`

---

### Task 5: Sahne yalnızca görünen sayfa ve komşularında (P2)

**Files:**
- Modify: `src/ui/StepPage.tsx`, `app/kahve/[id]/adim.tsx`
- Test: `__tests__/adim-render.test.tsx` (ekleme)

**Interfaces:**
- Consumes: `StepPage` (Task 3).
- Produces:
  - `StepPage` yeni prop alır: `renderScene: boolean`. Ekran, `Math.abs(i - index) <= 1` için `true` verir.
  - `false` iken sahne kartının yerinde aynı `aspectRatio` (320/240), aynı köşe (20) ve aynı zemin (`c.surface`) ile boş bir yer tutucu `View` durur. `testID="scene-placeholder"`, ekran okuyucudan gizlidir.
  - Sayfa yüksekliği ve düzeni değişmez.

- [ ] **Step 1: Başarısız testleri yaz.**

```tsx
test("yalnızca görünen sayfa ve komşuları sahne çizer", ...)
// french-press 5 adım, görünen 0: sahne sayısı 2 (0,1), yer tutucu 3; İleri iki kez (görünen 2): sahne 3 (1,2,3), yer tutucu 2
test("hapla uzak sayfaya atlayınca sahne çizilir ve baştan oynar", ...)
// Review Focus 3: french-press 4. adım (timer) → Başlat → Geri ×3 → hap → görünen 3: o sayfanın sahnesi var (scene / scene-static testID)
```
Not: PagerView taklidi yalnızca seçili sayfayı çiziyorsa, bu test için taklit bütün sayfaları çizecek biçimde ayarlanır. Mevcut testler bundan etkilenirse yalnızca taklit ayarı bu teste özel yapılır.
- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: Uygula.**
- [ ] **Step 4: Tam doğrulama.**
- [ ] **Step 5: Commit.** `perf(adim): sahne yalnızca görünen sayfa ve komşularında`

---

### Task 6: `SceneCanvas` bölünür, parça eşlemesi tiplenir

**Files:**
- Create: `src/animation/scene/` altında alt bileşen dosyaları. Önerilen gruplama:
  - `layers.tsx` (LayerSlot, BandSlot, LabelSlot, `labelLayout`);
  - `effects.tsx` (Dot, Cube, Wisp, Stream, Drizzle, Source);
  - `tools.tsx` (Spoon, Plunger, Tamp, Crank);
  - `overlay.tsx` (Ring, Counter);
  - `shared.ts` (sabitler, `svgPath`, `liquidColor`, tipler).
- Modify: `src/animation/SceneCanvas.tsx` (yalnızca birleştirir, `memo` korunur), `src/animation/timelines/index.ts`
- Test: mevcut testler; yalnızca `labelLayout` gibi dışa aktarılanların içe aktarma yolu güncellenebilir.

**Interfaces:**
- Produces:
  - `SceneCanvas` dışa aktarımı ve prop'ları değişmez.
  - `labelLayout` `src/animation/scene/layers.tsx`'ten dışa aktarılır. `SceneCanvas.tsx` onu yeniden dışa aktarır, böylece mevcut içe aktarmalar bozulmaz.
  - `timelines/index.ts`: `const PARTS: { [K in AnimationType]: Part<Extract<AnimationSpec, { type: K }>> }`. `getPart(type: string): Part<AnimationSpec> | null` imzası korunur; gereken dar tip dönüşümü yalnızca `getPart` içinde tek bir yerde yapılır.

- [ ] **Step 1: Tip denetimini sıkılaştır.** Bir parçaya yanlış tipte spec eşlendiğinde derlemenin kırıldığını gösteren bir tip testi ekle: `src/animation/__tests__/parts-typing.test.ts` içinde `// @ts-expect-error` satırı. Bugünkü `Part<any>` ile `tsc` bu satırda "kullanılmayan @ts-expect-error" hatası vermeli (RED). Eşleme tiplenince geçer (GREEN).
- [ ] **Step 2: Bölmeyi yap.** Davranış ve çizim sırası aynı kalır.
- [ ] **Step 3: Tam doğrulama.** `tsc` temiz, bütün jest grupları geçer. `wc -l src/animation/SceneCanvas.tsx` 200 satırın altında.
- [ ] **Step 4: Commit.** `refactor(animation): SceneCanvas alt bileşenlere bölündü, parça eşlemesi tiplendi`

---

### Task 7: Doğrulama ve telefon kontrolü

- [ ] **Step 1:** `npx tsc --noEmit` temiz. Bütün jest grupları önbellek silinmiş (`npx jest --clearCache`) ve sıcak hâlde geçer. `$HOME/build` ile repo, izlenen dosyalarda bayt bayt aynı.
- [ ] **Step 2: Kullanıcı kontrolü (Expo Go).**
  - Adım Modu'nda kaydırma akıcı.
  - Zamanlayıcı çalışırken kaydırma ve süre akıcı.
  - Sayfa değişince animasyon baştan oynuyor.
  - İki temada görünüm aynı kalmış.
