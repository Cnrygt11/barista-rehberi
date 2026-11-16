# Katalog genişlemesi 2. aşama: altyapı — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Yeni içeriklerin oturacağı altyapı: tarif kategorisi ve Keşfet'te Kahveler | Diğerleri, aroma seçenekleri, iki yol (Kahve Yolu | Tezgâh Yolu), kategoriye bağlı rozetler ve Rozetler ekranı, yeni kaplar, sıvılar ve sahneler (blend, shake, whisk, squeeze).

**Architecture:** `Recipe` zorunlu `category` ve isteğe bağlı `aromas` alır. Aroma, yöntem başına malzeme ve adım listesini bütünüyle değiştirir (yama cebiri yok); çözümlenmiş yöntem `resolveMethod` ile tek yerden gelir, yapılabilirlik/XP/alışveriş/Adım Modu hep onu kullanır. Yol içeriği `PATHS` (yol → bölüm → durak) olur; durum, bonus ve rozetler yol kimliğiyle hesaplanır, bir tarif tek yolda durak olduğu için kaydın yolu tarif kimliğinden çıkar. Gerçek katalogda henüz "diğer" tarif ve Tezgâh Yolu durağı yok: boş kategori, boş yol ve boş rozet grubu ekranda gösterilmez (yer tutucu içerik yazılmaz, spec §10).

**Tech Stack:** Expo SDK 58 (Expo Go, Android), TypeScript, Expo Router, Zustand, Skia + Reanimated sahneler, Jest.

**Spec:** `docs/superpowers/specs/2026-11-16-katalog-genisleme-design.md` (onaylı). Aday listesi: `docs/superpowers/katalog-genisleme-adaylar.md` (onaylı).

## Global Constraints

- Dal: `katalog-altyapi` (main'den). Dosyalar adıyla eklenir (`git commit -a` yok). Düzenleme Edit/Write ile.
- Testler PowerShell'de önce `Set-Location 'C:\Users\acer\Desktop\barista-rehberi'` (büyük `C:`), sonra `npx jest <yol>`; görev sonunda `npx tsc --noEmit` ve tam suite (`npm test`, ~150 sn). Başlangıç: 87 dosya / 1008 test.
- Her kullanıcı metni `src/strings/tr.ts` + `en.ts`; veri metni `LocalizedText`. Ekran okuyucu metinleri de string'lerde.
- Ekran testleri `en` varsayılan; Türkçe bekleyen test `setDeviceLanguage("tr")`. Ekran testlerinde depo render'dan önce `act` olmadan doldurulur.
- Ekran ve alan testleri test kataloğuna (`src/test-utils/catalogFixture.ts`) bağlıdır; gerçek katalog yalnızca `catalog.test.ts`, `availability-katalog.test.ts`, `katalog-sahne.test.ts`, `timelines-volume.test.ts`, `yol-dersleri.test.ts`'te.
- Yeni yerel modül yok. Yeni ekran/bileşenlerde düğme `Button`, "bulunamadı" `NotFound`. Yeni uygulama geneli bağlam eklenmez.
- Bu dalda yeni tarif, yeni malzeme, `meyveli` etiketi, "diğer" rozetleri ve Tezgâh Yolu ders kartları **eklenmez**; içerik dallarında gelir. Vanilla Latte → Latte aroması dönüşümü de içerik dalındadır.
- Sahne çizimleri mevcut sahne dilinde (düz renk kesit, `palette.scene`); `idleLoops` kuralı sürer.
- Alt ajan istemlerine DEVAM-NOTU'ndaki zorunlu skill listesi yazılır (ekran/sahne görevlerinde `frontend-design:frontend-design` dahil).

## Review Focus

1. **v7 kayıtları (aroması yok, `stop: true` olanlar var):** kayıpsız okunur; `stop`lu kayıtlar Kahve Yolu duraklarını tamamlamaya devam eder, Tezgâh Yolu sıfırdan başlar; XP değişmez. → Task 3 ve Task 6 testleri.
2. **Adım Modu'na bilinmeyen ya da eksik `aroma` parametresi:** bilinmeyen aroma "bulunamadı"; aromalı tarifte parametre yoksa ilk aroma açılır (yöntem parametresiyle aynı kural). → Task 4.
3. **Bir aromanın malzemesi yok, diğeri yapılabilir:** tarif yapılabilir sayılır, Detay yapılabilen aromayla açılır, alışveriş listesine seçili aromanın eksikleri gider, aroma çipi "eksik" diye okunur. → Task 2 ve Task 4.
4. **Keşfet'te filtre seçiliyken sekme değişimi:** diğer sekmede olmayan etiket gizlenir; seçim sekme değişince temizlenir, liste yanlışlıkla boş kalmaz. → Task 5.
5. **Gerçek katalogda boş kategori/yol/rozet grubu (altyapı ile içerik arasındaki sürüm):** Keşfet ve Yol'da sekme anahtarı çıkmaz, Rozetler ekranında boş grup başlığı çıkmaz. → Task 5, 7, 8.

---

### Task 1: Tarif kategorisi ve genişleyen test kataloğu

**Files:**
- Modify: `src/content/types.ts`, `src/content/validate.ts`, bütün `src/content/recipes/*.ts` (29 tarif, hepsi `category: "kahve"`), `src/test-utils/catalogFixture.ts`, `src/domain/filter.ts`
- Test: `src/content/__tests__/validate.test.ts`, `src/content/__tests__/catalog.test.ts`, `src/domain/__tests__/filter.test.ts`

**Interfaces (Produces):**
- `export const CATEGORIES = ["kahve", "diger"] as const; export type Category = (typeof CATEGORIES)[number];`
- `Recipe.category: Category` (zorunlu).
- `tagsOf(recipes: readonly Recipe[]): TagId[]` — tariflerde geçen etiketler, `TAG_IDS` sırasıyla.
- Test kataloğuna `sicak-cikolata` (`category: "diger"`, etiketler `["sutlu", "tatli"]`, profil `{ strength: 0, sweetness: 2, milkiness: 3 }`, tek yöntem `tencere`: ekipman `fincan`; malzeme `sut` 250 ml, `kakao` 2 yemek kaşığı, `seker` isteğe göre; adımlar: `pour` süt `cup`a, `stir` `["milk", "chocolate"]`). Mevcut 3 fixture tarif `category: "kahve"`. `FIXTURE_RECIPES` sırası: espresso, latte, french-press, sicak-cikolata.

- [ ] Dal aç: `git checkout -b katalog-altyapi`.
- [ ] Failing testler: `validate.test.ts` — kategorisi `"kahve"`/`"diger"` dışında olan tarif `recipe x: unknown category "çay"` hatası verir; `filter.test.ts` — `tagsOf([espresso, sicakCikolata])` → `["sert", "sutlu", "tatli"]`; `catalog.test.ts` — gerçek katalogda her tarifin kategorisi `"kahve"` (bu dal için; içerik dalı değiştirir).
- [ ] RED gör (`npx jest src/content src/domain/__tests__/filter.test.ts`).
- [ ] Uygula: tip, doğrulama (`checkText` gibi `CATEGORIES.includes`), `tagsOf`, 29 tarif dosyasına `category: "kahve"`, fixture.
- [ ] GREEN; tam suite. Fixture'a dördüncü tarifin eklenmesiyle kırılan sayım testleri (Keşfet kart sayısı, Mutfağım "yapabilirsin" sayısı, Koleksiyoncu vb.) yeni beklenen değerle güncellenir; her güncelleme commit mesajında sayılır.
- [ ] Commit: `feat: tarif kategorisi (kahve/diğer) ve test kataloğunda diğer içecek`.

---

### Task 2: Aroma alanı, çözümleme ve yapılabilirlik

**Files:**
- Create: `src/domain/aroma.ts`, `src/domain/__tests__/aroma.test.ts`
- Modify: `src/content/types.ts`, `src/content/validate.ts`, `src/domain/availability.ts`, `src/domain/steps.ts`, `src/test-utils/catalogFixture.ts`, `src/animation/__tests__/katalog-sahne.test.ts`
- Test: `validate.test.ts`, `availability.test.ts`, `steps.test.ts`

**Interfaces (Produces):**
```ts
// content/types.ts
export interface AromaOverride { ingredients?: Method["ingredients"]; steps?: Step[] }
export interface Aroma {
  id: string;
  label: LocalizedText;
  /** Verilirse tarifin tatlılığının yerine geçer. */
  sweetness?: Level;
  /** Yöntem id'si → o yöntemde malzeme ve/veya adım listesinin tamamı. Olmayan yöntem tabanı kullanır. */
  methods?: Record<string, AromaOverride>;
}
Recipe.aromas?: Aroma[];
```
- `resolveMethod(recipe: Recipe, methodId: string, aromaId?: string): Method | undefined` — yöntem ya da aroma bilinmiyorsa `undefined`; aromalı tarifte `aromaId` verilmezse ilk aroma; aromasız tarifte `aromaId` verilirse `undefined`. Dönen yöntem tabanın `id`, `label`, `equipment`'ını korur. Aynı (yöntem, aroma) için aynı nesne (`WeakMap<Method, Map<string, Method>>`).
- `aromaMakeable(recipe: Recipe, aromaId: string, inv: Inventory): boolean` — herhangi bir yöntemde eksik yok.
- `defaultAroma(recipe: Recipe, inv: Inventory): string | undefined` — listedeki ilk yapılabilen aroma; hiçbiri değilse ilk aroma; aromasızsa `undefined`. (Kural: içerikte "Sade" varsa listenin başına yazılır.)
- `sweetnessOf(recipe: Recipe, aromaId?: string): Level`.
- `availability.ts`: `bestMethod(recipe, inv, aromaId?)` çözümlenmiş yöntemi döner (aroma verilmezse `defaultAroma`); `isMakeable` herhangi bir (yöntem, aroma) ikilisi yapılabiliyorsa true; `oneMissing` varsayılan aromayla hesaplar (dönüş tipi aynı).
- `defaultSteps(recipe, inv)` varsayılan aromanın adım sayısı.
- Doğrulama hataları: `recipe x: empty aromas`, `recipe x: duplicate aroma id "y"`, `recipe x/aroma y: unknown method "z"`, aroma etiketi iki dilde dolu, override malzemeleri ve adımları yöntem kurallarıyla (öğe var/tür doğru/tekrar yok, adım metni, sahne parametreleri) denetlenir — mevcut yöntem denetimi `checkMethodBody(errors, context, equipment, ingredients, steps)` olarak ayrılıp iki yerde çağrılır.
- Fixture `latte`: `aromas: [{ id: "sade", label: Sade/Plain }, { id: "vanilya", label: Vanilya/Vanilla, sweetness: 2, methods: { makine: {...}, moka: {...} } }]`. Vanilya override'ı: malzemelere `vanilya-surubu` 15–20 ml, süt 180 ml; adımların başına (makinede) / dökümden önce (mokada) `pour` `syrup` 20 ml `cup` adımı; son süt dökümü `base: ["syrup", ...]`. Makine vanilya 4 adım (sade 3).

- [ ] Failing testler (`aroma.test.ts`, fixture latte ile):
  - `resolveMethod(latte, "makine")` → sade (3 adım); `"vanilya"` → 4 adım, malzemede `vanilya-surubu`; aynı çağrı `toBe` aynı nesne; `resolveMethod(latte, "makine", "yok")` ve `resolveMethod(espresso, "makine", "vanilya")` → `undefined`.
  - Mutfakta espresso makinesi, süt köpürtücü, çekirdek+değirmen, süt var, vanilya şurubu yok: `aromaMakeable(latte, "vanilya", inv)` false, `isMakeable(latte, inv)` true, `defaultAroma` `"sade"`.
  - Aroma listesinin ilki yapılamıyor, ikincisi yapılıyorsa `defaultAroma` ikinciyi döner (geçici tarif nesnesiyle).
  - `sweetnessOf(latte, "vanilya")` 2, `sweetnessOf(latte)` 1.
  - `bestMethod(latte, inv, "vanilya")` eksik listesi `["vanilya-surubu"]`.
  - Doğrulama: yukarıdaki dört hata metni ve override içindeki bilinmeyen öğe hatası.
- [ ] RED → uygula → GREEN.
- [ ] `katalog-sahne.test.ts` her tarifin her yöntemini her aromasıyla (`resolveMethod`) tarar; `catalog.test.ts` doğrulaması aromaları da kapsar (gerçek katalogda henüz aroma yok, test yine geçer).
- [ ] tsc + tam suite → commit `feat: aroma seçenekleri ve aromaya göre yapılabilirlik`.

---

### Task 3: Kayıtta aroma (`user-state` v8)

**Files:**
- Modify: `src/domain/userState.ts`, `src/store/userStore.ts`
- Test: `src/domain/__tests__/userState.test.ts`, `src/store/__tests__/userStore.test.ts`, `src/domain/__tests__/progress.test.ts`

**Interfaces (Produces):**
- `Completion.aroma?: string` — seçilen aroma; yalnızca aromalı tarifte yazılır. XP, favori, sık yapılanlar, rozet ve Yol tarif başına sayar (aroma etkilemez).
- `VERSION = 8`; v1–v7 kayıtlar kayıpsız okunur (aromasız). Boş ya da metin olmayan `aroma` yalnızca alanı düşürür.
- `UserStore.complete(recipeId: string, methodId: string, aromaId?: string): Completion` — `steps` = `resolveMethod(recipe, methodId, aromaId)` adım sayısı (çözülemezse `methodSteps`).

- [ ] Failing testler: v8 gidiş-dönüş `aroma` ile; v7 kayıt (`stop: true`, `steps`, `badges` dolu) aynen okunur, `aroma` yok; `aroma: ""` ve `aroma: 3` düşer, kayıt kalır; `{ v: 9 }` tanınmaz; `complete("latte", "makine", "vanilya")` kaydı `aroma: "vanilya"`, `steps: 4` ve ilk yapış XP'si 40; `complete("latte", "makine")` ilk aromayı yazar (`aroma: "sade"`, `steps: 3`); `complete("espresso", "makine")` `aroma` alanı yazmaz.
- [ ] RED → uygula → GREEN → tsc + tam suite → commit `feat: tamamlanma kaydında aroma (user-state v8)`.

---

### Task 4: Detay'da aroma satırı, Adım Modu'na taşınması, kahvesiz içecekte sertlik yok

**Files:**
- Create: `src/ui/AromaSelector.tsx`
- Modify: `app/kahve/[id]/index.tsx`, `app/kahve/[id]/adim.tsx`, `src/ui/RecipeCard.tsx`, `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `__tests__/detay.test.tsx`, `__tests__/detay-mutfak.test.tsx`, `__tests__/adim.test.tsx`, `__tests__/adim-bitis.test.tsx`, `__tests__/kesfet.test.tsx`

**Metinler:** `detay.aroma`: "Aroma" / "Flavour"; `detay.aromaMissingA11y`: "{name}, eksik malzeme var" / "{name}, missing ingredients".

**Interfaces:**
- Consumes: Task 2 `resolveMethod`, `defaultAroma`, `aromaMakeable`, `sweetnessOf`, `bestMethod(recipe, inv, aromaId)`; Task 3 `complete(recipeId, methodId, aromaId)`.
- `AromaSelector({ aromas, selectedId, makeable: ReadonlySet<string>, onSelect })` — `MethodSelector` biçiminde, sarılabilen hap satırı; yapılamayan aroma soluk ve etiketi `detay.aromaMissingA11y`. Aromasız tarifte çizilmez.
- Adım Modu adresi: `/kahve/[id]/adim?yontem=<id>&aroma=<id>`.

- [ ] Failing testler:
  - Detay (latte): "Flavour" başlığı ve "Plain", "Vanilla" seçenekleri; açılışta Plain seçili; Vanilla'ya basınca malzemede "Vanilla syrup" ve adım sayısı 4; tatlılık ölçeri 2; "Start making" `router.push`'u `{ id: "latte", yontem: "makine", aroma: "vanilya" }` ile çağrılır.
  - Mutfakta vanilya şurubu yokken Vanilla seçeneğinin etiketi "Vanilla, missing ingredients"; seçilince "Add missing to list" yalnızca vanilya şurubunu ekler.
  - Espresso Detay'ında aroma satırı yok.
  - Sıcak çikolata Detay'ında ve kartında "Strength" ölçeri yok (kart ekran okuyucu etiketinde de yok), Latte'de var.
  - Adım Modu: `aroma=vanilya` ile 4 sayfa; `aroma=yok` → "bulunamadı"; `aroma` yok → ilk aroma (3 sayfa); "Yaptım!" kaydı `aroma: "vanilya"`; kapanış sahnesi çözümlenmiş yöntemden (`closingScene(method)`).
- [ ] RED → uygula: Detay'da `aromaId` durumu (`useState(() => defaultAroma(recipe, inventory))`), yöntem `resolveMethod(recipe, methodId, aromaId)`, açılış yöntemi `bestMethod(recipe, inventory, aromaId).id`; aroma satırı yöntem seçicinin altında, malzemelerin üstünde; Adım Modu parametreyi okur ve `complete`'e geçirir; `RecipeCard` ve Detay sertlik ölçerini `recipe.category === "kahve"` iken çizer.
- [ ] GREEN → tsc + tam suite → commit `feat: Detay'da aroma seçimi, Adım Modu aromayla; kahvesiz içecekte sertlik yok`.
- [ ] Değerlendirici alt ajan ekran görevini inceler (ekran görevi kuralı).

---

### Task 5: Keşfet'te Kahveler | Diğerleri

**Files:**
- Modify: `app/(tabs)/index.tsx`, `src/ui/TagFilterBar.tsx`, `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `__tests__/kesfet.test.tsx`, `__tests__/kesfet-mutfak.test.tsx`, `__tests__/kesfet-favoriler.test.tsx`

**Metinler:** `kesfet.categoryLabel`: "İçecek türü" / "Drink type"; `kesfet.categories`: `{ kahve: "Kahveler", diger: "Diğerleri" }` / `{ kahve: "Coffees", diger: "Other drinks" }`; `kesfet.emptyOther`: "Bu filtrelere uyan içecek yok" / "No drinks match these filters".

**Kararlar (Claude):**
- Anahtar (`Segmented`) başlığın hemen altında, yalnızca iki kategoride de tarif varken; açılışta Kahveler.
- Kart listesi, filtre çipleri, "Şu an yapabileceklerin" ve "Bir eksikle" seçili sekmeye uyar (keşif listeleri); "Favorilerin" ve "En sık yaptıkların" bütün içecekleri gösterir (kişisel listeler, spec §5).
- `TagFilterBar` yeni `tags: readonly TagId[]` prop'u alır (`tagsOf(sekmedeki tarifler)`); sekme değişince etiket seçimi temizlenir.

- [ ] Failing testler (fixture): açılışta "Coffees" seçili ve kartlar Espresso, Latte, French Press; "Other drinks"e basınca yalnızca Sıcak çikolata, çipler yalnızca "Milky & Smooth" ve "Sweet" (sert/soğuk/demleme yok); Kahveler'de "Strong" seçiliyken Diğerleri'ne geçince seçim temizlenmiş ve liste boş değil; Diğerleri'nde sıcak çikolata favoriyse "Your favorites" şeridi Kahveler sekmesinde de görünür; kakao+süt mutfaktayken "You can make now" şeridinde Sıcak çikolata yalnızca Diğerleri'nde; yalnızca kahve kategorisi olan katalogda (test içinde `RECIPES` daraltılarak, `jest.isolateModules`) anahtar yok.
- [ ] RED → uygula → GREEN → tsc + tam suite → commit `feat: Keşfet'te Kahveler | Diğerleri sekmeleri`.
- [ ] Değerlendirici alt ajan.

---

### Task 6: İki yol — içerik yapısı, durum, bonus, yol rozetleri

**Files:**
- Modify: `scripts/yol-dersleri.mjs`, `src/content/path.ts` (betikle yeniden üretilir), `src/content/types.ts`, `src/content/validate.ts`, `src/content/badges.ts`, `src/domain/path.ts`, `src/domain/badges.ts`, `src/domain/progress.ts`, `src/store/useProgress.ts`, `jest.setup.ts`, `src/test-utils/catalogFixture.ts`
- Test: `src/domain/__tests__/path.test.ts`, `badges.test.ts`, `progress.test.ts`, `katalog-degisimi.test.ts`, `src/content/__tests__/yol-dersleri.test.ts`, `catalog.test.ts`, `validate.test.ts`

**Interfaces (Produces):**
```ts
// content/types.ts
export type PathId = "kahve" | "tezgah";
export const PATH_CATEGORY: Record<PathId, Category> = { kahve: "kahve", tezgah: "diger" };
// content/path.ts (üretilir)
export interface Path { id: PathId; title: LocalizedText; chapters: PathChapter[] }
export const PATHS: readonly Path[];   // gerçek: [{ id: "kahve", title: Kahve Yolu / Coffee Path, chapters: (bugünkü 5 bölüm) }]
```
- `PATH_CHAPTERS` ve `BARISTA_PATH` kaldırılır; kullananlar `PATHS`'e geçer. Betik JSON'u değiştirmez, çıktıyı `PATHS` sarmalıyla yazar.
- `domain/path.ts`: `pathIdOf(recipeId: string): PathId | undefined`; `pathStops(pathId: PathId): string[]` (katalogda bulunanlar, sırayla); `pathOf(pathId: PathId, completions, skipped): PathState` — önbellek yol kimliğini de anahtarlar. Durak durumu: o yolun durağını tamamlayan `stop` kayıtları.
- `stampCompletion`: `stop` = tarifin yolu varsa ve o yolun `next`'i bu tarifse.
- `BadgeRule` `path` türü: `{ kind: "path"; pathId: PathId; fraction: number }`. `earnedBadges(completions, badges = BADGES)` (eski `path` parametresi kalkar). `chapter` kuralı bölümü bütün yollarda arar.
- `usePath(pathId: PathId): PathState`.
- `validateCatalog({ recipes, items, paths })`: bölüm id'leri bütün yollarda tekil; bir tarif bütün yollarda en fazla bir kez durak; durağın tarif kategorisi `PATH_CATEGORY[path.id]` değilse `path p/chapter c: "x" is not a <kategori> recipe`. `validateBadges(badges, titles, paths)`: bilinmeyen yol `badge x: unknown path "y"`.
- Rozet metinleri: `yolun-yarisi` açıklaması "Kahve Yolu'nun yarısını tamamla" / "Finish half of the Coffee Path"; `yol-tamam` adı "Kahve Yolu Tamam" / "Coffee Path Complete", açıklaması "Kahve Yolu'nu tamamla" / "Finish the Coffee Path"; ikisinin kuralı `pathId: "kahve"`.
- Fixture: `FIXTURE_PATHS = [{ id: "kahve", chapters: (bugünkü FIXTURE_CHAPTERS) }, { id: "tezgah", title: Tezgâh Yolu / Counter Path, chapters: [{ id: "sutlu-sicaklar", title: Sütlü sıcaklar / Warm & milky, badgeId: "bolum-sutlu-sicaklar", stops: [sicak-cikolata] }] }]`. `jest.setup.ts` path taklidi `{ PATHS: FIXTURE_PATHS }`.

- [ ] Failing testler:
  - `path.test.ts`: `pathOf("kahve", [], [])` bugünkü üç durak; `pathOf("tezgah", [], [])` tek durak `sicak-cikolata` `next`; espresso kaydı `stop`'la Kahve Yolu'nu ilerletir, Tezgâh'ı etkilemez; Kahve Yolu bitmeden sıcak çikolata yapılınca Tezgâh durağı tamamlanır (yollar bağımsız); `pathIdOf("latte")` `"kahve"`, `pathIdOf("mocha")` `undefined`; önbellek yol başına aynı nesne.
  - `progress.test.ts`: Kahve Yolu'nun sıradaki durağı french-press iken `stampCompletion` sıcak çikolatayı `stop` + `bonus` damgalar; v7'den gelen `stop`lu latte kaydı Kahve Yolu'nda "done".
  - `badges.test.ts`: `path` kuralı `pathId: "tezgah"` yalnızca Tezgâh duraklarını sayar.
  - `validate.test.ts`: iki yolda aynı bölüm id'si, iki yolda aynı tarif, Tezgâh'ta kahve tarifi → hata metinleri.
  - `yol-dersleri.test.ts`: `PATHS[0].chapters` onaylı JSON'la aynı, 18 durak.
- [ ] RED → betiği güncelle, `node scripts/yol-dersleri.mjs` ile `path.ts`'i üret → alan kodu → GREEN.
- [ ] tsc + tam suite (ekranlar bu görevde `usePath("kahve")` ve `PATHS[0]` ile derlenir; Yol ekranı davranışı değişmez) → commit `feat: Kahve Yolu ve Tezgâh Yolu için yol kimliği`.

---

### Task 7: Yol ekranında Kahve Yolu | Tezgâh Yolu

**Files:**
- Modify: `app/(tabs)/yol.tsx`, `app/yol/[id].tsx`, `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `__tests__/yol.test.tsx`, `__tests__/yol-ders.test.tsx`

**Metinler:** `yol.pathLabel`: "Yol" / "Path"; `yol.complete` → "{name} tamam" / "{name} complete" (`name` = yolun başlığı). Sekme ve ekran başlığı "Barista Yolu" kalır.

**Kararlar (Claude):** Anahtar başlığın altında, yalnızca iki yolda da katalogda durak varken; açılışta Kahve Yolu. Ekranın gövdesi (`PathBody pathId`) `key={pathId}` ile kurulur: yol değişince pencere, ölçümler ve "sıradakine kaydır" o yol için baştan çalışır. Bölüm ve durak numaraları yol başına 1'den. Ders kartı bölümünü `PATHS`'in bütün yollarında arar; "Durak n", kilit ve atlama kartın kendi yolundan hesaplanır.

- [ ] Failing testler (fixture): açılışta "Coffee Path" seçili ve French Press durağı; "Counter Path"e basınca "Hot chocolate" durağı "1-..." numarasıyla ve "1. chapter"/"Warm & milky" başlığı; Tezgâh'ta tek durak tamamlanınca "Counter Path complete"; sıcak çikolatanın ders kartı açılır, Kahve Yolu bitmemişken kilitli değil (kendi yolunun ilk durağı); yalnızca tek yolu olan katalogda anahtar yok.
- [ ] RED → uygula → GREEN → tsc + tam suite → commit `feat: Yol ekranında Kahve Yolu | Tezgâh Yolu`.
- [ ] Değerlendirici alt ajan.

---

### Task 8: Kategoriye bağlı rozetler, Rozetler ekranı

**Files:**
- Create: `app/rozetler.tsx`, `__tests__/rozetler.test.tsx`
- Modify: `src/content/badges.ts`, `src/content/validate.ts`, `src/domain/badges.ts`, `app/(tabs)/profil.tsx`, `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `badges.test.ts`, `validate.test.ts`, `__tests__/profil.test.tsx`

**Interfaces (Produces):**
- `BadgeRule` `first`, `distinct`, `all`, `tag`, `same` türlerine `category: Category` eklenir; kural yalnızca o kategorideki tariflerin kayıtlarını sayar. Mevcut 8 kahve rozeti `category: "kahve"`.
- `type BadgeGroup = "kahve" | "diger" | "yol-kahve" | "yol-tezgah"`; `badgeGroup(badge: Badge): BadgeGroup` — `path` kuralı yolundan, `chapter` kuralı bölümün yolundan, diğerleri kategorisinden. `BADGE_GROUPS: readonly BadgeGroup[]` bu sırayla.
- Profil'de rozet ızgarası kalkar; yerine `Button` (`variant="secondary"`, `fullWidth`) etiketi `ilerleme.badgesButton`, `/rozetler`'i açar.
- `/rozetler`: geri düğmesi (ders kartıyla aynı biçim), başlık, "{earned} / {total}", gruplar sırayla; boş grup başlığıyla birlikte çizilmez; hücre `BadgeCard`, Profil'deki iki sütunlu ızgara.

**Metinler:** `ilerleme.badgesButton`: "Rozetler {earned} / {total}" / "Badges {earned} / {total}"; `rozetler.title`: "Rozetler" / "Badges"; `rozetler.back`: "Profile dön" / "Back to profile"; `rozetler.groups`: `{ kahve: "Kahve", diger: "Diğer içecekler", "yol-kahve": "Kahve Yolu", "yol-tezgah": "Tezgâh Yolu" }` / `{ kahve: "Coffee", diger: "Other drinks", "yol-kahve": "Coffee Path", "yol-tezgah": "Counter Path" }`.

- [ ] Failing testler:
  - `badges.test.ts`: yalnızca sıcak çikolata yapılmışken "İlk Fincan" kazanılmaz; Koleksiyoncu fixture'ın 3 kahvesiyle kazanılır (sıcak çikolata gerekmez); `same` kuralı kahve dışı tekrarları saymaz; daha önce kayda dondurulmuş "ilk-fincan" sıcak çikolata kaydında olsa da kazanılmış kalır; `badgeGroup` dört örnek (ilk-fincan → kahve, yol-tamam → yol-kahve, bölüm-demleme → yol-kahve, geçici `{ kind: "all", category: "diger" }` → diger).
  - `validate.test.ts`: kategorisi geçersiz kural → `badge x: unknown category "y"`.
  - `profil.test.tsx`: ızgara yok; "Badges 0 / 15" düğmesi `/rozetler`'e gider.
  - `rozetler.test.tsx`: "Coffee", "Coffee Path" başlıkları var, "Other drinks" ve "Counter Path" yok (o gruplarda rozet yok); kazanılan rozet kazanılmış etiketle okunur; geri düğmesi.
- [ ] RED → uygula → GREEN → tsc + tam suite → commit `feat: rozetler kategoriye göre sayar, Rozetler ekranı`.
- [ ] Değerlendirici alt ajan.

---

### Task 9: Yeni kaplar ve sıvılar

**Files:**
- Modify: `src/animation/types.ts`, `src/animation/vessels.ts`, `src/theme/palette.ts`, `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `src/animation/__tests__/vessels.test.ts`, `src/theme/__tests__/palette.test.ts`, `src/strings/__tests__/strings.test.ts`

**Interfaces (Produces):**
- `VESSEL_IDS` + `"blender"` (sürahi gövdeli blender hazne, altında motor gövdesi), `"shaker"` (kapaklı uzun kap; kavanoz da bununla gösterilir), `"pot"` (saplı tencere/sütlük; ocakta ısıtma), `"dripper"` (filtre kahve makinesi: üstte hazne/filtre gövdesi, katmanlar alttaki cam sürahide).
- `LIQUID_IDS` + `"matcha"`, `"tea"`, `"fruit"`, `"lemonade"`; `palette.scene` iki temada bu dört renk; `strings.liquids`: matcha "matcha"/"matcha", tea "çay"/"tea", fruit "meyve"/"fruit", lemonade "limonata"/"lemonade".

- [ ] Failing testler: mevcut kap ve palet testleri yeni kimlikleri tarar (iç kutu gövdenin içinde, akış kaynağı ağzın üstünde; sıvı rengi kap renginden ayrışır) — testler `VESSEL_IDS`/`LIQUID_IDS` üzerinden dönmüyorsa önce öyle yazılır.
- [ ] RED → çizim (`frontend-design`, mevcut `fromTub`/`poly` yardımcıları) → GREEN → tsc + tam suite → commit `feat: blender, shaker, tencere ve filtre makinesi kapları; matcha, çay, meyve, limonata`.

---

### Task 10: `blend` ve `shake` sahneleri

**Files:**
- Create: `src/animation/timelines/blend.ts`, `src/animation/timelines/shake.ts`
- Modify: `src/animation/types.ts`, `src/animation/timelines/index.ts`, `src/animation/SceneCanvas.tsx`, `src/animation/scene/tools.tsx`, `src/content/validate.ts`
- Test: `src/animation/__tests__/timelines-motion.test.ts`, `timeline-invariants.ts` kullanan testler, `SceneCanvas.test.tsx`, `validate.test.ts`

**Interfaces (Produces):**
```ts
| { type: "blend"; vessel: VesselId; params: { base: LiquidId[]; result: LiquidId; amount?: number } }
| { type: "shake"; vessel: VesselId; params?: { base?: LiquidId[] } }
SceneState.tilt?: number; // radyan, kabın tamamı döner (shake)
```
- `blend`: başta `base` yığını (buz küp olarak), ortada bıçak döner (`spin`) ve katmanlar karışır (`blend`), sonda tek `result` katmanı; sayaç ml (`COUNTER_UNIT.blend = "ml"`). Boşta durağan (`idleLoops` false).
- `shake`: kap iki yana salınır (`tilt`), katmanlar karışır, sonda üstte ince `foam`; boşta durağan.
- Doğrulama: `blend` `params.base` boş olmayan dizi ve `params.result` geçerli sıvı ister (`blend needs params.base` / `blend needs params.result`).

- [ ] Failing testler: iki tip için hareket testi (ortada `spin`/`tilt` sıfırdan farklı, sonda sıfır), değişmez testleri (katman sınırları 0..1, sıralı), `blend` sonunda tek katman `result`, `idleLoops` ikisi için false, doğrulama hataları; `SceneCanvas` iki tipte çöküp kalmadan çizer.
- [ ] RED → uygula (`frontend-design`) → GREEN → tsc + tam suite → commit `feat: blender ve çalkalama sahneleri`.
- [ ] Değerlendirici alt ajan (sahne görevi).

---

### Task 11: `whisk` ve `squeeze` sahneleri; Frappé ve Dalgona çırpması

**Files:**
- Create: `src/animation/timelines/whisk.ts`, `src/animation/timelines/squeeze.ts`
- Modify: `src/animation/types.ts`, `src/animation/timelines/index.ts`, `src/animation/SceneCanvas.tsx`, `src/animation/scene/tools.tsx`, `src/content/validate.ts`, `src/content/recipes/frappe.ts:31`, `src/content/recipes/dalgona.ts:35`
- Test: `timelines-motion.test.ts`, `SceneCanvas.test.tsx`, `validate.test.ts`, `src/animation/__tests__/katalog-sahne.test.ts`

**Interfaces (Produces):**
```ts
| { type: "whisk"; vessel: VesselId; params?: { base?: LiquidId[]; foam?: true } }
| { type: "squeeze"; vessel: VesselId; params: { liquid: LiquidId; amount?: number; base?: LiquidId[] } }
```
- `whisk`: çırpma teli/mikser ucu kabın içinde döner (`spin`), katmanlar karışır; `foam` verilirse üstte köpük kabarır. Boşta durağan.
- `squeeze`: kabın üstünde sıkacak/ezici iner-kalkar (`piston`), her inişte `liquid` damlası akar, katman yükselir; sayaç ml. Limon sıkma ve nane ezme bununla gösterilir. Doğrulama: `squeeze needs params.liquid`.
- Katalog taraması (spec §8): Frappé'nin "Mikserle 20–30 saniye…" ve Dalgona'nın "Mikserle 2–3 dakika…" adımları `type: "whisk"` olur, `vessel` ve `params.base` aynı kalır. Taramada başka "çırp/çalkala/sık/ez/blender" anlatan adım bulunursa (`rg -n "çırp|çalkala|sık|ez|blender" src/content/recipes`) o da yeni sahneye geçer ve commit mesajında listelenir; Frappé'nin kavanoz ipucu değişmez.

- [ ] Failing testler: iki tip için hareket ve değişmez testleri; `squeeze` doğrulama hatası; `katalog-sahne.test.ts`'te Frappé ve Dalgona'nın çırpma adımı `whisk` (adım metni "Mikserle" ile başlayan adımın tipi).
- [ ] RED → uygula (`frontend-design`) → GREEN → tsc + tam suite → commit `feat: çırpma ve sıkma sahneleri; Frappé ve Dalgona çırpması`.
- [ ] Değerlendirici alt ajan (sahne görevi).

---

### Task 12: Sayım metinleri "kahve" → "içecek"

**Files:** `src/strings/tr.ts`, `src/strings/en.ts`; Test: `__tests__/mutfagim.test.tsx`, `__tests__/profil.test.tsx`

Bütün tarifleri sayan metinler içeceğe döner (rozet metinleri kahveyi saydığı için aynen kalır):
- `mutfagim.makeable` "içecek yapabilirsin" / "drinks you can make"; `makeableA11y` "{count} içecek yapabilirsin" / "You can make {count} drinks"; `makeableOne` "içecek yapabilirsin" / "drink you can make"; `makeableA11yOne` "{count} içecek yapabilirsin" / "You can make {count} drink".
- `ilerleme.total` "Toplam {count} içecek" / "{count} drinks in total"; `totalOne` "Toplam {count} içecek" / "{count} drink in total".

- [ ] Testlerdeki beklenen metinleri güncelle → RED → string'ler → GREEN → tsc + tam suite → commit `fix: sayım metinleri bütün içecekleri anlatır`.

## İş sonu

- [ ] Bağımsız alt ajan dal incelemesi (`code-review:code-review`), sonra `code-review` ve `security-review` skill'leri; bulgular test önce düzeltilir.
- [ ] `docs/superpowers/asama-katalog-altyapi-kararlar.md`: bu plandaki "Kararlar (Claude)" maddeleri ve ertelenenler.
- [ ] DEVAM-NOTU güncellenir. Kullanıcı telefonda dener (Keşfet sekmesi gerçek katalogda görünmez — beklenen; aroma ve sahneler içerik dalıyla görünür hâle gelir), sonra `superpowers:finishing-a-development-branch`.
