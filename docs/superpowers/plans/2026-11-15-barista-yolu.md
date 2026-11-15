# Barista Yolu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Barista Yolu'nu 5 bölümlü, 18 duraklı bir kursa çevirmek: zikzak yol ekranı, ders kartı ekranı, kullanıcının atlayabildiği duraklar ve bölüm rozetleri.

**Architecture:** İçerik `src/content/path.ts`'te bölümler → duraklar → ders metni; `BARISTA_PATH` bundan türetilir, mevcut rozet ve bonus kodu onu kullanmaya devam eder. Atlamalar `UserState.skipped` (`IdSet`, v6). Durak durumları saf `pathOf(completions, skipped)` ile hesaplanır ve önbelleklenir; bonus damgası atlamaları da görür. Rozetler yalnızca kayıtlardan (yeni `chapter` kuralı). Ekranda Skia yol çizgisi + RN düğümler; ders kartı `app/yol/[id].tsx`.

**Tech Stack:** Expo SDK 58, Expo Router, Zustand, @shopify/react-native-skia 2.14, Jest.

**Spec:** `docs/superpowers/specs/2026-11-15-barista-yolu-design.md` (onaylı kart metinleri: `docs/superpowers/yol-ders-kartlari.json`)

## Global Constraints

- Dal `barista-yolu`. Dosyalar adıyla eklenir. Testler PowerShell'de `Set-Location 'C:\Users\acer\Desktop\barista-rehberi'` sonra `npx jest`; bitirmeden `npx tsc --noEmit` + tam suite.
- Arayüz metinleri `src/strings/tr.ts` + `en.ts` (aynı anahtarlar); içerik metinleri `LocalizedText` + `loc()`. Ders metinleri JSON'la **birebir** aynı.
- Yeni native bağımlılık yok. Mutfak (envanter) Yol'un hiçbir kuralını etkilemez.
- Atlanan duraktan XP ve rozet gelmez. İlerleme sayıları geçilen (tamamlandı + atlandı) durakları sayar, toplam 18.
- Ekran testleri 3 tariflik test kataloğuyla; gerçek Yol yalnızca katalog testlerinde. Depo render öncesi `act` olmadan doldurulur; ekran testleri `en` varsayılan.
- Yeni ekran ve bileşenlerde `Button`, `NotFound`, `useOpenOnce`, `makeStyles`, tema belirteçleri kullanılır.

## Review Focus

1. **Atlanmış durak sonradan yapılırsa:** tamamlandı sayılır, bölüm rozeti mümkün olur; "atlandı" görünmez. → Task 3.
2. **Hepsi atlandı:** "Barista Yolu tamam" görünür ama hiçbir Yol/bölüm rozeti kazanılmaz; sıradaki yok, bonus yok. → Task 3 + 5.
3. **Sıradakini atlayınca bonus kayar:** atlanan durağın ardından gelen durağın ilk yapışı ×1,5 alır; atlanan durak sonradan yapılınca bonus almaz (sıradaki değilse). → Task 3.
4. **Eski kayıt (v5, `skipped` yok) ve bozuk `skipped`:** boş atlamayla okunur, diğer bölümler korunur. → Task 2.
5. **Bilinmeyen `/yol/xyz`** ve Yol'da olup katalogda olmayan tarif: çökmez (`NotFound`; durak gösterilmez). → Task 4 + 1.

---

### Task 1: İçerik — bölümler, ders kartları, bölüm rozetleri

**Files:**
- Modify: `src/content/path.ts`, `src/content/badges.ts`, `src/content/validate.ts`, `src/test-utils/catalogFixture.ts`, `jest.setup.ts` (path taklidi)
- Create: `scripts/yol-dersleri.mjs` (JSON → `path.ts` içeriğini bir kez üretir; sonra elle yönetilir — üretilen dosya commit'lenir, betik de)
- Test: `src/content/__tests__/catalog.test.ts`, `src/content/__tests__/validate.test.ts`, `src/content/__tests__/yol-dersleri.test.ts` (yeni)

**Interfaces (Produces):**
```ts
export interface Lesson { skill: LocalizedText; why: LocalizedText; how: LocalizedText[]; avoid: LocalizedText }
export interface PathStop { recipeId: string; lesson: Lesson }
export interface PathChapter { id: string; title: LocalizedText; badgeId: string; stops: PathStop[] }
export const PATH_CHAPTERS: readonly PathChapter[];
export const BARISTA_PATH: readonly string[]; // PATH_CHAPTERS'tan, sırayla
// badges.ts
type BadgeRule = ... | { kind: "chapter"; chapterId: string };
```
- Bölüm id'leri: `demleme`, `elle`, `espresso`, `sut`, `birlestirme`. Rozet id'leri `bolum-<id>`; adlar (TR/EN): Demleme Temeli / Brewing Basics, Elle Demleme / Hand Brewer, Espresso Ustası / Espresso Hand, Süt Ustası / Milk Master, Birleştirme Ustası / Drink Builder; açıklama "{bölüm adı} bölümünün bütün kahvelerini yap" / "Make every coffee in {chapter}"; ikonlar Ionicons: `flame-outline`, `water-outline`, `cafe-outline`, `color-fill-outline`, `layers-outline`. Rozetler BADGES'in sonuna, "Yolun Yarısı"ndan önce.
- Test kataloğu: `FIXTURE_CHAPTERS` = `demleme` [french-press], `espresso` [espresso, latte] (gerçek id'ler: rozet testleri çalışsın), kısa iki dilli ders metinleri; `FIXTURE_PATH` bundan türetilir. `jest.setup.ts` path taklidi `PATH_CHAPTERS` ve `BARISTA_PATH`'i birlikte verir.

- [ ] Dal: `git checkout -b barista-yolu`.
- [ ] Failing testler:
  - `yol-dersleri.test.ts` (gerçek path, `jest.unmock("../path")`): JSON'daki her bölüm için `title` = `{tr, en}`, durak sırası `recipeId`'lerle aynı, her `lesson.skill/why/avoid` ve `how[i]` JSON'daki `tr`/`en` ile birebir eşit; toplam 18 durak; `BARISTA_PATH` = durakların düz sırası.
  - `catalog.test.ts`: `validateCatalog({ ..., chapters: PATH_CHAPTERS })` hatasız; `validateBadges` her `chapter` rozetinin bölümü var.
  - `validate.test.ts`: yeni hatalar — `chapter X: unknown recipe "y"`, `chapter X: duplicate stop "y"` (bölümler arası da), boş ders metni (`checkText`), `how` boş dizi → `chapter X/y: no how`, rozet için `badge b: unknown chapter "z"`.
- [ ] RED → uygula:
  - `validateCatalog` girdisi `path` yerine `chapters: readonly PathChapter[]`; `path` kontrolleri bölümlere taşınır. `validateBadges(badges, titles, chapterIds)`.
  - `scripts/yol-dersleri.mjs` JSON'u okuyup `path.ts`'in `PATH_CHAPTERS` dizisini yazar (machine bilgisi alınmaz; bölüm `purpose` alınmaz).
- [ ] GREEN, tam suite (rozet sayısını sabitleyen testler — ör. Profil "4 / 10" — yeni sayıya güncellenir), commit `feat: Barista Yolu bölümleri, ders kartları ve bölüm rozetleri (içerik)`.

---

### Task 2: Atlama kaydı (`user-state` v6)

**Files:**
- Modify: `src/domain/userState.ts` (`UserState.skipped: IdSet`, parse, serialize, `VERSION = 6`), `src/domain/merge.ts` (merge + union), `src/store/userStore.ts`
- Test: `userState.test.ts`, `merge.test.ts`, `userStore.test.ts` (+ `UserState` sabitleri)

**Interfaces (Produces):**
- `UserState.skipped: IdSet` (ids = tarif id'leri).
- Depo: `setSkipped(recipeId: string, skipped: boolean): void` — ekler/çıkarır; değişiklik yoksa durum aynen kalır; favoriler gibi toplu yazım.

- [ ] Failing testler: v6 gidiş-dönüş; v5 kayıt boş `skipped`; bozuk `skipped` yalnızca kendini düzeltir; `{ v: 7 }` tanınmaz; merge `updatedAt` büyük; union kayıttakileri korur; `setSkipped("latte", true)` → `["latte"]`, tekrar `true` → değişiklik yok (aynı nesne), `false` → `[]`; okuma hatası sonrası kurtarma kayıttaki atlamaları korur.
- [ ] RED → uygula (parse `parseIdSet` ile, katalog filtresi yok) → GREEN → tam suite → commit `feat: atlanan Yol durakları kaydı (user-state v6)`.

---

### Task 3: Yol durumu, bonus ve bölüm rozeti kuralı

**Files:**
- Modify: `src/domain/path.ts`, `src/domain/progress.ts`, `src/domain/badges.ts`, `src/store/userStore.ts` (`complete` atlamaları damgaya verir), `src/store/useProgress.ts`
- Test: `src/domain/__tests__/path.test.ts`, `progress.test.ts`, `badges.test.ts`, `userStore.test.ts`, `src/store/__tests__/useProgress.test.ts`

**Interfaces:**
- Consumes: `PATH_CHAPTERS` (Task 1), `UserState.skipped` (Task 2).
- Produces:
```ts
export type StopStatus = "done" | "skipped" | "next" | "open";
export type PathState = {
  stops: { recipeId: string; chapterId: string; number: number; status: StopStatus }[]; // Yol sırası, number 1..
  chapters: { id: string; passed: number; total: number; isPassed: boolean }[];
  passed: number; total: number; next: string | null;
};
export function pathOf(completions: readonly Completion[], skipped: readonly string[]): PathState; // src/domain/path.ts, (completions, skipped) dizi çifti başına önbellekli
export function usePath(): PathState; // src/store/useProgress.ts
export function stampCompletion(before: readonly Completion[], draft: Completion, skipped: readonly string[]): Completion;
```
- Katalogda olmayan durak `stops`'ta yer almaz, toplama girmez (`knownPath` kuralı). `done` atlamadan önce gelir. `next` = Yol sırasıyla ilk tamamlanmamış ve atlanmamış durak; o durağın status'ü `"next"`, sonrakiler `"open"`.
- `Progress.path` ve `Progress.next` kaldırılır (kullananlar `usePath`/`pathOf`'a geçer); `nextOnPath`/`pathProgress` kaldırılır. Rozetin `path` kuralı değişmez (yapılan durak sayısı).
- Bölüm rozeti: `ruleAt` → `{ kind: "chapter" }` için `allDoneAt(sorted, bölümün katalogdaki duraklarının id'leri)`; bölüm bulunamazsa null.

- [ ] Failing testler (test kataloğu: demleme [french-press], espresso [espresso, latte]):
  - `path.test.ts`: boş → french-press next, diğerleri open, passed 0/3; espresso atlandı + french-press yapıldı → latte next, passed 2, espresso bölümü 1/2; hepsi atlandı → next null, passed 3, her bölüm isPassed; atlanmış sonra yapılmış → "done"; katalogda olmayan atlama id'si sayılmaz; aynı diziler için aynı nesne (önbellek).
  - `progress.test.ts`: `stampCompletion([], c("espresso"), ["french-press"])` → bonus (atlanınca espresso sıradaki); `stampCompletion([], c("french-press"), ["french-press"])` → bonus yok (atlanmış durak sıradaki değil).
  - `badges.test.ts`: espresso + latte yapıldı → `bolum-espresso` kazanıldı; latte atlandı, espresso yapıldı → kazanılmadı; hepsi atlandı → hiçbir Yol/bölüm rozeti yok.
  - `userStore.test.ts`: `setSkipped("french-press", true)` sonrası `complete("espresso","makine")` kaydı `bonus: true`.
- [ ] RED → uygula → GREEN → tam suite (Yol bonusunu sabitleyen mevcut testler test kataloğunun yeni sırasına göre — sıra değişmedi: french-press, espresso, latte — korunur) → commit `feat: Yol durumu atlamaları görür; bölüm rozeti kuralı`.

---

### Task 4: Ders kartı ekranı (`app/yol/[id].tsx`)

**Files:**
- Create: `app/yol/[id].tsx`, `__tests__/yol-ders.test.tsx`
- Modify: `src/strings/tr.ts`, `src/strings/en.ts`

**Interfaces:**
- Consumes: `PATH_CHAPTERS`, `usePath()`, `setSkipped`.
- Metinler (`yol.lesson`): `chapter: "{no}. bölüm · {name}"` / `"Chapter {no} · {name}"`, `stop: "Durak {n}"` / `"Stop {n}"`, `why: "Neden"/"Why"`, `how: "Nasıl"/"How"`, `avoid: "Kaçın"/"Avoid"`, `practice: "{name} yaparak uygula"` / `"Practise by making {name}"`, `skip: "Bu durağı atla"` / `"Skip this stop"`, `skipNote: "Ekipmanın yoksa atlayabilirsin. Atlanan duraktan XP ve rozet gelmez."` / `"No equipment? You can skip it. Skipped stops earn no XP or badges."`, `unskip: "Atlamayı geri al"` / `"Undo skip"`, `skipped: "Atladın"` / `"Skipped"`, `done: "Bu durağı tamamladın"` / `"You've completed this stop"`, `back: "Yol'a dön"` / `"Back to the path"`.

- [ ] Failing testler (`tr`): `/yol/latte` beceri adı, "Neden"/"Nasıl"/"Kaçın" başlıkları ve test kataloğu ders metni görünür; "Latte yaparak uygula" → `/kahve/latte`; "Bu durağı atla" → depoda `skipped` ["latte"] ve Yol'a dönüş (`router.back`); atlanmışta "Atladın" + "Atlamayı geri al" → `[]`; tamamlanmışta "Bu durağı tamamladın", atla düğmesi yok; `/yol/yok` → `NotFound`; çift dokunma uygula düğmesinde Detay'ı bir kez açar (ayrı dosya, mevcut kalıp).
- [ ] RED → uygula (`frontend-design` skill; mevcut Detay düzeni: geri düğmesi, `type.hero` başlık, `Button` birincil/ikincil) → GREEN → commit `feat: Barista Yolu ders kartı ekranı`.

---

### Task 5: Zikzak Yol ekranı

**Files:**
- Modify: `app/(tabs)/yol.tsx` (yeniden yazılır), `src/strings/tr.ts`, `en.ts`
- Create: `src/ui/PathLine.tsx` (Skia çizgi), `src/ui/PathStopNode.tsx` (memo düğüm)
- Test: `__tests__/yol.test.tsx` (güncellenir), `__tests__/yol-cift-dokunma.test.tsx` (hedef `/yol/[id]`)

**Interfaces:**
- Consumes: `usePath()`, `PATH_CHAPTERS`, `getRecipe`, `useOpenOnce`.
- Metinler (`yol`): mevcut `title`, `count`, `next`, `nextA11y`, `bonus`, `complete`, `progressA11y` korunur; `stepDone` → durum etiketleri `done: "yapıldı"`, `skippedLabel: "atlandı"`, `chapterPassed: "geçildi"`, `chapterA11y: "{no}. bölüm, {name}, {passed} / {total}"` / `"Chapter {no}, {name}, {passed} of {total}"`, `badgeEarned: "rozet kazanıldı"` / `"badge earned"`.
- Düğüm etiketi: `"{n}. {kahve}, {beceri}, {durum}"` (+ sıradakiyse bonus metni).

- [ ] Failing testler (`tr`, test kataloğu):
  - Düğümler aşağıdan yukarıya: DOM sırası `yol-durak-latte`, `yol-durak-espresso`, `yol-durak-french-press` (en üstteki önce); bölüm başlıkları `header` rolüyle, üstten alta "2. bölüm" sonra "1. bölüm".
  - Etiketler: `"1. French Press, <beceri>, sıradaki, İlk yapışta +%50 XP"`; yapıldıysa `"…, yapıldı"`; atlandıysa `"…, atlandı"`.
  - İlerleme "0 / 3"; espresso atlanıp french-press yapılınca "2 / 3"; hepsi atlanınca "Barista Yolu tamam" ve bölüm başlıklarında "geçildi", rozet simgesi boş (`badgeEarned` etiketi yok); espresso+latte yapılınca 2. bölüm başlığında "rozet kazanıldı".
  - Durağa dokunma `/yol/latte` açar; geri dönüşte yığın büyümez; çift dokunma bir kez açar.
- [ ] RED → uygula (`frontend-design` skill):
  - Düzen: içerik genişliği `onLayout`'tan; satır yüksekliği sabit (düğüm 72 dp + etiket), düğüm x'i sırayla %28 / %72; bölüm başlığı satırı bölümün en üstünde (son durağının üstünde). Konumlar saf bir fonksiyonla (`pathLayout(width, stops, chapters)` → düğüm merkezleri ve başlık y'leri, `src/ui/pathLayout.ts`, birim testli: x'ler sırayla değişir, y'ler 1. duraktan yukarı azalır).
  - `PathLine`: komşu merkezler arası kübik eğri; geçilen kısım `c.number`, kalan `c.track`; Skia `Canvas` mutlak konumlu, `pointerEvents="none"`.
  - Açılışta `ScrollView` sıradaki düğümü ortalar (yoksa en üst): `onContentSizeChange` sonrası bir kez `scrollTo`.
- [ ] GREEN → tsc + tam suite → commit `feat: zikzak Barista Yolu ekranı`.

---

### Task 6: Belgeler

- [ ] `docs/superpowers/DEVAM-NOTU.md` iş 3'ü güncelle (durum, kod yerleri, kurallar), ana spec §4.2 Barista Yolu bölümünü yeni tasarıma bağla. Commit `docs: Barista Yolu tamamlandı`.

## İş sonu

Bağımsız alt ajan dal incelemesi (`code-review:code-review`), `code-review` skill'i, `security-review` skill'i; bulgular test önce düzeltilir. Kullanıcı telefonda doğrular (zikzak görünüm iki temada, ders kartı, atlama/geri alma, bonus, rozet), sonra birleştirme ve gönderim.
