# Aşama 4: Level, Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** "Yaptım!" kalıcı bir tamamlanma kaydı ekler. XP, level, unvan ve rozetler bu kayıtlardan hesaplanır ve kapanış ekranında, Barista Yolu'nda, Profil'de ve Keşfet kartlarında gösterilir.

**Architecture:**
- Kayıtlar mevcut `user-state` kv kaydına eklenir (v1→v2). Zustand deposuna `complete` işlemi gelir.
- Bütün hesaplar `src/domain/` altındaki saf fonksiyonlardadır: `path`, `progression`, `badges`, `gains`.
- Ekranlar bu fonksiyonları tek bir `useProgress` kancası üzerinden kullanır.

**Tech Stack:** Expo SDK 58 (Expo Go, Android), Expo Router, Zustand 5, Reanimated 4, `expo-haptics`, `expo-crypto` (yeni), Jest + `expo-router/testing-library`.

**Spec:** `docs/superpowers/specs/2026-11-12-asama-4-level-design.md`

## Global Constraints

- **Kullanıcı metinleri:** Hiçbiri sabit yazılmaz. Her metin `useLang().t` (`src/strings/tr.ts` kaynak, `en.ts` aynı anahtarlar) ya da `loc()` üzerinden gelir.
- **Yeni veri metinleri:** Rozet ve unvan metinleri `LocalizedText`'tir, iki dili de doludur.
- **Türetilmiş veri saklanmaz:** XP, level, unvan ve rozetler saklanmaz.
- **Kayıt kimliği:** `import * as Crypto from "expo-crypto"; Crypto.randomUUID()` (senkron, `string` döner, Expo Go'da var). Paket `npx expo install expo-crypto` ile kurulur.
- **XP kuralları:**
  - ilk yapış `difficulty × 30`,
  - 2.–6. tamamlanma `difficulty × 10`, 7. ve sonrası 0,
  - Yol'da sıradaki kahvenin ilk yapışı × 1,5.
- **Level eşiği:** `50 × n × (n − 1)`.
- **Testlerde dil:** Türkçe metin bekleyen ekran testleri `setDeviceLanguage("tr")` çağırır.
- **Testlerde depo:** Depo render'dan önce `act` olmadan doldurulur. Render sonrası değişiklikler `await act(async () => …)` ile yapılır.
- **Testlerin koşulduğu yer:** PowerShell'de önce `Set-Location 'C:\Users\acer\Desktop\barista-rehberi'` (büyük `C:`), ardından `npx jest <yol>` ya da `npm test`. Typecheck `npx tsc --noEmit` ile yapılır.
- **Ortak bileşenler:** Butonlar `src/ui/Button`, stiller `makeStyles`/`useTheme` ile yapılır. Bar tezgâhı dili için `type.display`, `type.number`, `type.cardTitle` ve renk tokenları (`c.surface`, `c.number`, `c.track`, `c.accent`, `c.textMuted`) kullanılır.
- **Git:**
  - Dal `asama-4`.
  - `git commit -a` kullanılmaz, dosyalar adıyla eklenir.
  - Commit mesajı `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` ile biter.

## Yürütme yöntemi (devam notu: görev başına Claude karar verir)

| Görev | Yöntem |
|---|---|
| 1–4 (veri, alan mantığı) | Native (`superpowers:executing-plans`); testlerle sıkı kapsanıyor |
| 5–8 (ekranlar) | Kodu ana ajan yazar (`frontend-design:frontend-design` yüklenir). Her görevin sonunda temiz bağlamlı bir değerlendirici alt ajan inceler. |
| 9 | Aşama sonu dal incelemesi: bağımsız alt ajan, `code-review:code-review` |

## Review Focus

1. **Okuma sırasında v1 kayıt:** Aşama 3'te envanteri dolu bir kullanıcı güncellediğinde envanter ve liste aynen kalır, `completions` boş başlar. Test: Görev 1.
2. **"Yaptım!"a hızlı çift dokunma** tek kayıt üretir. Test: Görev 5.
3. **Saat geri alınmış ya da sırasız `at` değerleri:** `replay` ve `earnedBadges` kayıtları `at`'e göre kararlı biçimde sıralayıp işler. Sonuç girdi sırasından bağımsızdır. Test: Görev 2 ve 3.
4. **Etiketi hiçbir tarifte olmayan rozet** (bugün `soguk`) ilk kahvede kazanılmaz. Test: Görev 3.
5. **Profil'de level sınırı:** Tam 100 XP'de "LV 2" görünür, çubuk 0'dan başlar. Görev 2'nin `levelFor(100)` testi ve Görev 7'nin ekran testi bunu kapsar.

---

### Görev 0: Dal

- [ ] `git checkout -b asama-4` (main temiz olmalı, spec 220cd18 dahil).

### Görev 1: Kayıt modeli v2 ve `complete` işlemi

**Files:**
- Modify: `src/domain/userState.ts`, `src/store/userStore.ts`, `package.json`, `package-lock.json`, `jest.setup.ts`
- Test: `src/domain/__tests__/userState.test.ts`, `src/store/__tests__/userStore.test.ts`

**Interfaces:**
- Produces:
  - `type Completion = { id: string; recipeId: string; methodId: string; at: number }`
  - `UserState.completions: Completion[]`
  - `EMPTY_USER_STATE.completions = []`
  - `useUserStore.getState().complete(recipeId: string, methodId: string): Completion`

- [ ] **Step 1:** `npx expo install expo-crypto`. Kurulan sürüm `~58.0.x` olmalı.
- [ ] **Step 2:** `jest.setup.ts`'e sıralı sahte kimlik ekle: `jest.mock("expo-crypto", () => { let n = 0; return { randomUUID: jest.fn(() => \`uuid-${++n}\`) }; });`
- [ ] **Step 3: Failing tests (`userState.test.ts`)**
  - `v1 kayıt: envanter ve liste korunur, completions boş`: Girdi `{ v: 1, inventory: { ids: ["sut"], updatedAt: 3 }, shoppingList: { items: [{ itemId: "buz", checked: false }], updatedAt: 4 } }`. Beklenen sonuç bu iki alan ve `completions: []`.
  - `v2 gidiş-dönüş`: `serializeUserState` ardından `parseStoredUserState`, iki kayıtlı durumu aynen geri verir.
  - `v2 completions dizi değilse boş, envanter korunur`.
  - `geçersiz tamamlanma satırları atılır`: Girdide şu satırlar bulunur: nesne olmayan, `id: ""`, bilinmeyen `recipeId: "yok"`, `latte` için `methodId: "yok"`, `at: "x"`, tekrar eden `id`. Yalnızca geçerli satırlar kalır.
  - `completions at'e göre kararlı sıralanır`: Girdi `at` 5, 2, 2 (id b, c, d). Çıktı c, d, b.
  - `başka sürüm boş durum`: `v: 3` girdisi `EMPTY_USER_STATE` döner.
  - Mevcut testlerde `UserState` nesnelerine `completions: []` eklenir.
- [ ] **Step 4:** Koş: `npx jest src/domain/__tests__/userState.test.ts`. Beklenen: FAIL.
- [ ] **Step 5:** `userState.ts`'i spec §3'e göre uygula: `VERSION = 2`, v1 dalı, tamamlanma satırı kontrolü. Yöntem kontrolü `getRecipe(recipeId)?.methods.some(m => m.id === methodId)` ile yapılır.
- [ ] **Step 6: Failing tests (`userStore.test.ts`)**
  - `complete kaydı ekler, döner ve kaydeder`: `complete("latte", "makine")` sonucu `{ id: "uuid-…", recipeId: "latte", methodId: "makine", at: <number> }` olur. `stored().completions` bu kaydı içerir.
  - `açılışta completions okunur`: hydrate ile gelen iki kayıt depoda bulunur.
  - Mevcut "açılışta kayıt okunur" testinin serileştirdiği nesneye `completions: []` eklenir.
- [ ] **Step 7:** `userStore.ts`'i uygula. `complete` işlemi `set`/`get` ile yazılır. Abonelik koşuluna `state.completions === prev.completions` eklenir.
- [ ] **Step 8:** Koş: `npx jest src/domain src/store` ve `npx tsc --noEmit`. Beklenen: PASS, 0 hata.
- [ ] **Step 9:** Commit: `feat(kayit): tamamlanma kaydı ve user-state v2`.

### Görev 2: Yol, XP ve level

**Files:**
- Create: `src/domain/path.ts`, `src/domain/progression.ts`, `src/content/titles.ts`
- Test: `src/domain/__tests__/path.test.ts`, `src/domain/__tests__/progression.test.ts`

**Interfaces:**
- Consumes: `Completion`, `RECIPES`, `getRecipe`, `BARISTA_PATH`
- Produces:
  - `nextOnPath(completions: readonly Completion[], path?: readonly string[]): string | null`
  - `pathProgress(completions, path?): { done: number; total: number }`

    Varsayılan `path = BARISTA_PATH`. Katalogda olmayan Yol id'leri yok sayılır.
  - `type XpEntry = { id: string; xp: number; bonus: boolean }`
  - `type Replay = { totalXp: number; entries: XpEntry[]; counts: Record<string, number> }`
  - `replay(completions, path?: readonly string[]): Replay`

    Girdi önce `at`'e göre kararlı sıralanır. Bonus kararı, o kayda kadar yapılmış kayıtlara göre `nextOnPath` ile verilir.
  - `type LevelInfo = { level: number; floor: number; ceil: number; title: LocalizedText }`
  - `levelFor(xp: number): LevelInfo`
  - `TITLES: readonly { minLevel: number; name: LocalizedText }[]` (spec §5.2'deki 6 satır, `minLevel` 1, 3, 5, 7, 9, 11)

- [ ] **Step 1: Failing tests (`path.test.ts`)**
  - Boş kayıtta sıradaki `"french-press"`, ilerleme `{done: 0, total: 3}`.
  - Sıra dışı yapılan `latte` sıradakini değiştirmez; ilerleme `done: 1`.
  - Hepsi yapılınca `null` ve `{done: 3, total: 3}`.
  - `path` parametresine `["yok", "latte"]` verilince total 1.
- [ ] **Step 2: Failing tests (`progression.test.ts`)**
  - `ilk French Press sıradaki: 45, bonus`
  - `ilk latte sıradaki değil: 60, bonus yok`
  - `tekrar: latte 2. kez 20`
  - `7. latte 0 XP`: 7 latte toplamı 60 + 5×20 = 160.
  - `bonus yalnızca sıradakine`: french-press, espresso, latte sırasıyla 45 + 90 + 90 = 225.
  - `sırasız girdi aynı sonucu verir`: Aynı kayıtlar ters sırada verilir.
  - `counts`: `{ latte: 2 }`.
  - `levelFor` sınırları:
    - 0 → `{level 1, floor 0, ceil 100}`
    - 99 → level 1
    - 100 → `{level 2, floor 100, ceil 300}`
    - 299 → 2, 300 → 3, 1000 → 5
  - Unvan sınırları:
    - level 2 → "Çırak", 3 → "Kahve Meraklısı"
    - 11. levelin eşiği 5500 XP → "Kahve Gurusu"
    - 50000 XP → "Kahve Gurusu"
- [ ] **Step 3:** Koş. Beklenen: FAIL (modül yok).
- [ ] **Step 4:** Üç dosyayı uygula.
- [ ] **Step 5:** Koş: `npx jest src/domain` ve `npx tsc --noEmit`. Beklenen: PASS.
- [ ] **Step 6:** Commit: `feat(ilerleme): Barista Yolu, XP ve level hesabı`.

### Görev 3: Rozetler, kazanım farkı ve doğrulayıcı

**Files:**
- Create: `src/content/badges.ts`, `src/domain/badges.ts`, `src/domain/gains.ts`
- Modify: `src/content/validate.ts`
- Test: `src/domain/__tests__/badges.test.ts`, `src/domain/__tests__/gains.test.ts`, `src/content/__tests__/validate.test.ts`, `src/content/__tests__/catalog.test.ts`

**Interfaces:**
- Consumes: Görev 2'deki `replay`, `levelFor` ve `pathProgress` mantığı.
- Produces:
  - Rozet kuralı tipi:
    ```ts
    type BadgeRule =
      | { kind: "first" } | { kind: "distinct"; count: number } | { kind: "all" }
      | { kind: "tag"; tag: TagId } | { kind: "same"; count: number } | { kind: "path"; fraction: number };
    ```
  - `interface Badge { id: string; name: LocalizedText; description: LocalizedText; icon: ComponentProps<typeof Ionicons>["name"]; rule: BadgeRule }`
  - `BADGES: readonly Badge[]`: spec §6'daki 10 rozet, aynı sırada. Açıklamalar:

    | id | tr | en |
    |---|---|---|
    | ilk-fincan | İlk kahveni yap | Make your first coffee |
    | kasif | 5 farklı kahve yap | Make 5 different coffees |
    | gezgin | 15 farklı kahve yap | Make 15 different coffees |
    | koleksiyoncu | Tüm kahveleri yap | Make every coffee |
    | soguk-ustasi | Tüm soğuk kahveleri yap | Make every cold coffee |
    | demleme-kasifi | Tüm demleme kahveleri yap | Make every brewed coffee |
    | sutlu-severler | Tüm sütlü kahveleri yap | Make every milky coffee |
    | sabah-rutini | Aynı kahveyi 5 kez yap | Make the same coffee 5 times |
    | yolun-yarisi | Barista Yolu'nun yarısını tamamla | Finish half of the Barista Path |
    | yol-tamam | Barista Yolu'nu tamamla | Finish the Barista Path |
  - `type BadgeStatus = { badge: Badge; earnedAt: number | null }`
  - `earnedBadges(completions, path?, badges = BADGES): BadgeStatus[]`
  - `type Gains = { xp: number; bonus: boolean; fromXp: number; toXp: number; levelUp: LevelInfo | null; newBadges: Badge[] }`
  - `gains(before: readonly Completion[], after: readonly Completion[], path?): Gains`

    `bonus`, `after`'daki son kaydın (`replay` sırasına göre) bonus bilgisidir. `levelUp`, level arttıysa yeni `LevelInfo`, yoksa `null` olur.
  - `validateBadges(badges: readonly Badge[], titles: readonly { name: LocalizedText }[]): string[]`

- [ ] **Step 1: Failing tests (`badges.test.ts`).** Kayıtlar `c(recipeId, at)` yardımcısıyla kurulur.
  - **first:** Tek kayıt 7 ise `earnedAt` 7, boşta `null`.
  - **distinct:** Kuralda 2'lik bir test rozeti kullanılır (`badges` parametresiyle). Latte 1, latte 2, espresso 3 için `earnedAt` 3.
  - **all:** french-press 1, espresso 2, latte 3 ise 3. Biri eksikse `null`.
  - **tag:** `sutlu` için latte 4 ise 4. `soguk` (tarifsiz) için latte, espresso ve french-press yapılmış olsa da `null`.
  - **same 5:** 5. latte'nin `at` değeri. 4 latte ve 1 espresso ise `null`.
  - **path 0.5:** Yol 3 kahve, gereken 2. Latte 1, french-press 2 ise 2.
  - **path 1:** Üçü de yapılınca son `at`.
  - **sırasız girdi:** Latte 9, latte 2 verilir; first için `earnedAt` 2.
- [ ] **Step 2: Failing tests (`gains.test.ts`)**
  - `ilk latte`: `{ xp: 60, bonus: false, fromXp: 0, toXp: 60, levelUp: null }`, `newBadges` id'leri `["ilk-fincan", "sutlu-severler"]`.
  - `french-press sonrası latte`:
    - `fromXp` 45, `toXp` 105
    - `levelUp.level` 2, `levelUp.title.tr` "Çırak"
    - `newBadges` id'leri `["sutlu-severler", "yolun-yarisi"]`
  - `bonuslu`: Önce french-press, espresso, ardından latte. Sonuç `xp` 90, `bonus` true, `newBadges` içinde `koleksiyoncu` ve `yol-tamam`.
- [ ] **Step 3: Failing tests (`validate.test.ts`)**
  - Gerçek `BADGES` ve `TITLES` için `validateBadges` sonucu `[]` olur. Bu test `catalog.test.ts`'e de eklenir.
  - Boş `en` adı `"badge x: missing en text at name"` hatası verir.
  - Tekrar eden id `"duplicate badge id \"x\""` hatası verir.
  - Bilinmeyen etiket `"badge x: unknown tag \"y\""` hatası verir.
  - Boş unvan `"title 0: missing tr text at name"` hatası verir.
- [ ] **Step 4:** Koş. Beklenen: FAIL.
- [ ] **Step 5:** Uygula. `validateBadges`, mevcut `checkText` ve `TAG_IDS`'i kullanır.
- [ ] **Step 6:** Koş: `npx jest src/domain src/content` ve `npx tsc --noEmit`. Beklenen: PASS.
- [ ] **Step 7:** Commit: `feat(rozet): rozet kuralları, kazanım farkı, doğrulayıcı`.

### Görev 4: `useProgress`, metinler ve ortak bileşenler

**Files:**
- Create: `src/store/useProgress.ts`, `src/ui/XpBar.tsx`, `src/ui/BadgeCard.tsx`, `src/feedback/celebrate.ts`
- Modify: `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `src/store/__tests__/useProgress.test.ts`, `src/ui/__tests__/BadgeCard.test.tsx`, `src/ui/__tests__/XpBar.test.tsx`, `src/feedback/__tests__/celebrate.test.ts`

**Interfaces:**
- Produces:
  - `useProgress()` şunu döner:
    ```ts
    { totalXp: number; level: LevelInfo; count: number; badges: BadgeStatus[];
      path: { done: number; total: number }; next: string | null; doneIds: ReadonlySet<string> }
    ```
    `completions` dizisi değişmedikçe aynı nesneyi döner (`useMemo`).
  - `<XpBar xp={number} level={LevelInfo} />`: Doluluk `(xp − floor) / (ceil − floor)`, `accessibilityRole="progressbar"`, `accessibilityValue={{ min: floor, max: ceil, now: xp }}`. Prop'lar değişince `withTiming` (600 ms) ile animasyonlu dolar. Animasyonları azalt açıksa doğrudan son değeri gösterir.
  - `<BadgeCard badge={Badge} earned={boolean} />`: Madalyon içinde Ionicons simgesi, ad ve açıklama. Kazanılmamışsa `opacity: 0.4`. Erişilebilirlik etiketi:
    - kazanılmışsa `format(t.ilerleme.badgeEarned, { name })`,
    - kazanılmamışsa `format(t.ilerleme.badgeLocked, { name, description })`.
  - `celebrate(g: Gains): Promise<void>`: `Haptics.notificationAsync(Success)` çağırır. `g.levelUp` veya yeni rozet varsa 700 ms sonra bir kez daha çağırır. Hatalar yutulur (`alert.ts` kalıbı).
- Metinler. `tr.ts`'e eklenir, `en.ts` aynı anahtarlarla:

  **`ilerleme`:**

  | Anahtar | tr | en |
  |---|---|---|
  | `level` | "LV {level}" | "LV {level}" |
  | `xpOf` | "{xp} / {ceil} XP" | "{xp} / {ceil} XP" |
  | `total` | "Toplam {count} kahve" | "{count} coffees in total" |
  | `totalOne` | "Toplam {count} kahve" | "{count} coffee in total" |
  | `emptyBody` | "İlk kahveni yap, XP kazanmaya başla." | "Make your first coffee to start earning XP." |
  | `emptyCta` | "Barista Yolu'na git" | "Go to the Barista Path" |
  | `badges` | "Rozetler" | "Badges" |
  | `badgesCount` | "{earned} / {total}" | "{earned} / {total}" |
  | `badgeEarned` | "{name}, kazanıldı" | "{name}, earned" |
  | `badgeLocked` | "{name}, kazanılmadı. {description}" | "{name}, not earned. {description}" |

  **`bitis`:** `title` ve `back` aynı kalır, şunlar eklenir:

  | Anahtar | tr | en |
  |---|---|---|
  | `xp` | "+{xp} XP" | "+{xp} XP" |
  | `bonus` | "Yol bonusu" | "Path bonus" |
  | `levelUp` | "LEVEL {level} · {title}" | "LEVEL {level} · {title}" |
  | `newBadge` | "Yeni rozet" | "New badge" |
  | `a11yXp` | "{xp} XP kazandın." | "You earned {xp} XP." |
  | `a11yLevel` | "Yeni level: {level}, {title}." | "New level: {level}, {title}." |
  | `a11yBadges` | "Yeni rozet: {names}." | "New badge: {names}." |

  **`yol`:** Şunlar eklenir. `comingTitle` ve `comingBody` bu görevde kalır, Görev 6'da silinir:

  | Anahtar | tr | en |
  |---|---|---|
  | `next` | "SIRADAKİ" | "UP NEXT" |
  | `bonus` | "İlk yapışta +%50 XP" | "+50% XP on first make" |
  | `complete` | "Barista Yolu tamam" | "Barista Path complete" |
  | `progressA11y` | "{done} / {total} kahve yapıldı" | "{done} of {total} coffees made" |
  | `stepDone` | "yapıldı" | "made" |

  **`kesfet`:**

  | Anahtar | tr | en |
  |---|---|---|
  | `done` | "yapıldı" | "made" |

- [ ] **Step 1: Failing tests**
  - `useProgress.test.ts` (`renderHook`): Depoya french-press 1 ve latte 2 kaydı konur. Beklenen değerler:
    - `totalXp` 105, `level.level` 2, `count` 2
    - `path` `{done: 2, total: 3}`, `next` "espresso"
    - `doneIds` içinde latte
    - `badges` içinde kazanılmış 4 rozet
  - `BadgeCard.test.tsx`: Kazanılmış rozetin etiketi "İlk Fincan, kazanıldı". Kazanılmamış Gezgin rozetinin etiketi "Gezgin, kazanılmadı. 15 farklı kahve yap" (tr).
  - `XpBar.test.tsx`: 105 XP ve level 2 için `accessibilityValue` `{min: 100, max: 300, now: 105}`.
  - `celebrate.test.ts`:
    - levelUp ve rozet yoksa 1 çağrı.
    - levelUp varsa `jest.advanceTimersByTime(700)` sonrası 2 çağrı.
    - Haptics hata verirse reddetmez.
- [ ] **Step 2:** Koş. Beklenen: FAIL.
- [ ] **Step 3:** Uygula. Strings tipi `en.ts`'in `tr` anahtarlarıyla eşleşmesini zorladığı için iki dosya birlikte güncellenir. Mevcut strings anahtar eşleşme testi geçmelidir.
- [ ] **Step 4:** Koş: `npx jest src` ve `npx tsc --noEmit`. Beklenen: PASS.
- [ ] **Step 5:** Commit: `feat(ilerleme): useProgress, XpBar, BadgeCard, kutlama titreşimi ve metinler`.

### Görev 5: Kapanış ekranında kayıt ve kazanımlar

**Files:**
- Create: `src/ui/XpGain.tsx`
- Modify: `app/kahve/[id]/adim.tsx`
- Test: `__tests__/adim-bitis.test.tsx` (yeni). Mevcut `__tests__/adim.test.tsx` geçmeye devam etmeli.

**Interfaces:**
- Consumes: `complete`, `gains`, `celebrate`, `XpBar`, `BadgeCard`, `useReduceMotion`
- Produces: `<XpGain gains={Gains} reduceMotion={boolean} />`
  - Sayaç "+{xp} XP" ~800 ms'de en fazla 30 adımda artar (`setInterval`, JS). Bonus varsa yanında "Yol bonusu" yazar.
  - `XpBar` önce `fromXp` ile çizilir, ardından `toXp`'ye geçer. Level atlandıysa çubuk önce eski levelin sonuna dolar, sonra yeni levelde 0'dan `toXp`'ye ilerler.
  - Level şeridi ve rozet kartları Reanimated `entering={FadeInDown.delay(…)}` ile belirir. Rozetler 150 ms arayla gelir, `reduceMotion` iken `entering` verilmez.
  - Kapsayıcının `accessibilityLabel`'ı `a11yXp`, `a11yLevel` ve `a11yBadges` cümlelerinin birleşimidir.

- [ ] **Step 1: Failing tests (`adim-bitis.test.tsx`)**, `setDeviceLanguage("tr")`, `setReducedMotion(true)`. `@/feedback/celebrate` taklit edilir.
  - `Yaptım kayıt ekler ve kazanımı gösterir`:
    - Akış: `/kahve/latte/adim?yontem=makine` açılır, son adıma gidilir, "Yaptım!"a basılır.
    - Depoda 1 kayıt olur: `recipeId` "latte", `methodId` "makine".
    - Ekranda "+60 XP" ve "İlk Fincan" görünür, `celebrate` 1 kez çağrılır.
  - `çift dokunma tek kayıt`: Aynı "Yaptım!" düğme öğesine iki kez `fireEvent.press`. Depoda 1 kayıt kalır.
  - `level atlama`:
    - Render öncesi depoya french-press kaydı konur.
    - Latte bitince ekranda "+60 XP", "LEVEL 2 · Çırak", "Yolun Yarısı" ve "Sütlü Severler" görünür.
    - Erişilebilirlik etiketinde "Yeni level: 2, Çırak." bulunur.
  - `Yol bonusu`: Depoda french-press ve espresso kayıtları varken latte bitince "+90 XP" ve "Yol bonusu" görünür.
  - `animasyonlu sayaç`: `setReducedMotion(false)`, sahte zamanlayıcılar, `advance(1000)` sonrası "+60 XP" görünür.
  - `kapatınca kayıt yok`: Adım Modu "Kapat" ile kapanırsa depoda 0 kayıt olur.
- [ ] **Step 2:** Koş. Beklenen: FAIL.
- [ ] **Step 3:** Uygula. `adim.tsx`'te `finished: boolean` durumu `result: Gains | null` olur. "Yaptım!"ın `onPress`'i şunları yapar:
  1. `if (doneRef.current) return; doneRef.current = true;`
  2. `before = useUserStore.getState().completions`
  3. `complete(recipe.id, method.id)`
  4. `after = …getState().completions`
  5. `g = gains(before, after)`
  6. `stopAll()`, `setResult(g)`, `void celebrate(g)`

  Kapanış görünümünde ad ile buton arasına `<XpGain>` gelir. Kapanış görünümü uzun olabileceği için `ScrollView` içine alınır, fincan sahnesi küçültülmez.
- [ ] **Step 4:** Koş: `npx jest __tests__/adim` ve `npx tsc --noEmit`. Beklenen: PASS.
- [ ] **Step 5:** Commit: `feat(adim): Yaptım kaydı, XP ve rozet kutlaması`.
- [ ] **Step 6:** Değerlendirici alt ajan. İsteminin başında `superpowers:receiving-code-review` ile `andrej-karpathy-skills:karpathy-guidelines`'ı yüklemesi istenir. Görev diff'i ve spec §8.1 verilir. Bulgular işlenir.

### Görev 6: Barista Yolu ekranı

**Files:**
- Modify: `app/(tabs)/yol.tsx`, `src/strings/tr.ts`, `src/strings/en.ts` (`comingTitle`/`comingBody` silinir)
- Delete: `src/ui/ComingSoon.tsx` (yalnızca Yol kullanıyordu), `__tests__/yakinda.test.tsx`
- Test: `__tests__/yol.test.tsx` (yeni)

**Interfaces:**
- Consumes: `useProgress`, `BARISTA_PATH`, `getRecipe`, `t.yol.*`, `t.difficulty`

- [ ] **Step 1: Failing tests (`yol.test.tsx`, tr)**
  - **Boş durum:** Başlık "Barista Yolu" ve "0 / 3" görünür. "SIRADAKİ" French Press kartında, "İlk yapışta +%50 XP" görünür. Kart sırası French Press, Espresso, Latte.
  - **French-press yapılmış:** Sıradaki Espresso olur. French Press satırının etiketinde "yapıldı" bulunur.
  - **Hepsi yapılmış:** "Barista Yolu tamam" görünür, "SIRADAKİ" görünmez.
  - **Dokunma:** Latte durağına basılınca Detay açılır (Latte başlığı ve "Yapmaya Başla" butonu).
  - **en:** "Barista Path", "UP NEXT".
- [ ] **Step 2:** Koş. Beklenen: FAIL.
- [ ] **Step 3:** Ekranı spec §8.2'ye göre uygula: `ScrollView`, dikey rota çizgisi (2 px, `c.track`), duraklar. Durak `Pressable`'larının `accessibilityLabel`'ı `"{n}. {ad}, {zorluk}[, yapıldı]"` biçimindedir. İlerleme rakamı `type.number` ile yazılır, çubuk `progressbar` rolündedir ve etiketi `progressA11y` olur. Sıradaki kart `c.surface` zemin üzerinde `c.accent` vurgulu, daha büyük bir karttır.
- [ ] **Step 4:** Koş: `npx jest __tests__/yol.test.tsx __tests__/tabs.test.tsx` ve `npx tsc --noEmit`. Beklenen: PASS.
- [ ] **Step 5:** Commit: `feat(yol): Barista Yolu ekranı`.
- [ ] **Step 6:** Değerlendirici alt ajan (Görev 5'teki gibi), spec §8.2. Bu görevde gezinme davranışı var (Aşama 3 kararı 7). Bu yüzden değerlendiriciden Detay'a gidip geri dönüldüğünde yığının doğru olduğunu da doğrulaması istenir.

### Görev 7: Profil'de ilerleme

**Files:**
- Modify: `app/(tabs)/profil.tsx`
- Test: `__tests__/profil.test.tsx` (yeni). Mevcut `__tests__/profil-tema.test.tsx` geçmeye devam etmeli.

**Interfaces:**
- Consumes: `useProgress`, `XpBar`, `BadgeCard`, `BADGES`, `t.ilerleme.*`

- [ ] **Step 1: Failing tests (`profil.test.tsx`, tr)**
  - **Boş durum:** "LV 1", "Çırak", "0 / 100 XP", "İlk kahveni yap, XP kazanmaya başla." görünür. "Barista Yolu'na git" basılınca Yol ekranı açılır ("SIRADAKİ" görünür). "Rozetler" ve "0 / 10" görünür.
  - **french-press ve latte yapılmış:**
    - "LV 2", "105 / 300 XP" ve "Toplam 2 kahve" görünür.
    - Rozet etiketleri: "İlk Fincan, kazanıldı" ve "Gezgin, kazanılmadı. 15 farklı kahve yap".
    - Rozet sayısı "4 / 10".
  - **Tam 100 XP sınırı:** Depoda 3 latte kaydı var (60 + 20 + 20 = 100). Beklenen: "LV 2" ve "100 / 300 XP", ilerleme çubuğunun `accessibilityValue` değeri `{min: 100, max: 300, now: 100}`.
  - **en:** "2 coffees in total" ve tekil "1 coffee in total".
  - Dil ve tema ayarları hâlâ görünür (mevcut test zaten kapsıyor).
- [ ] **Step 2:** Koş. Beklenen: FAIL.
- [ ] **Step 3:** Uygula (spec §8.3). Ana kartta `LV n` yazısı `type.hero` ile, `c.number` renginde yazılır. Unvan `type.displaySmall` ile yazılır. Rozet ızgarası 2 sütunludur; satırlar `flexDirection: "row", flexWrap: "wrap"` ile ve kartlar `width: "48%"` ile düzenlenir. Boş durumdaki buton `router.push("/yol")` yapar.
- [ ] **Step 4:** Koş: `npx jest __tests__/profil` ve `npx tsc --noEmit`. Beklenen: PASS.
- [ ] **Step 5:** Commit: `feat(profil): level, XP ve rozet ızgarası`.
- [ ] **Step 6:** Değerlendirici alt ajan, spec §8.3.

### Görev 8: Keşfet kartında ✓

**Files:**
- Modify: `src/ui/RecipeCard.tsx`, `app/(tabs)/index.tsx`
- Test: `__tests__/kesfet-yapildi.test.tsx` (yeni)

**Interfaces:**
- Consumes: `useProgress().doneIds`
- Produces: `RecipeCard` için yeni prop `done: boolean`. `true` ise fotoğrafın sağ üst köşesinde 24 px'lik bir `c.accent` daire ve içinde `checkmark` simgesi görünür. Kartın `accessibilityLabel`'ı `"{ad}, yapıldı"` olur. `false` ise etiket verilmez ve mevcut davranış korunur. Şeritler (`RecipeStrip`) `RecipeCard` kullanmadığı için değişmez.

- [ ] **Step 1: Failing test:** Depoya latte kaydı konur. Keşfet'te "Latte, yapıldı" etiketli bir buton bulunur, "Espresso, yapıldı" bulunmaz. en'de "Latte, made" olur.
- [ ] **Step 2:** Koş. Beklenen: FAIL.
- [ ] **Step 3:** Uygula.
- [ ] **Step 4:** Koş: `npx jest __tests__/kesfet` ve `npx tsc --noEmit`. Beklenen: PASS.
- [ ] **Step 5:** Commit: `feat(kesfet): yapılmış kahvede ✓`.

### Görev 9: Aşama sonu

- [ ] **Step 1:** Tam suite koşulur (`npm test`, büyük `C:` yoldan, ~150 sn) ve `npx tsc --noEmit` çalıştırılır. Bütün testler geçmeli, test sayısı not edilir.
- [ ] **Step 2:** Bağımsız alt ajanla dal incelemesi yapılır. Alt ajan `code-review:code-review` ve `superpowers:requesting-code-review` skill'lerini yükler, `main..asama-4` diff'ini spec'e karşı inceler. Bulgular `superpowers:receiving-code-review` ile işlenir.
- [ ] **Step 3:** `docs/superpowers/asama-4-kararlar.md` yazılır (Aşama 3'teki kalıpta: kararlar, bulgular, ertelenenler). `DEVAM-NOTU.md` güncellenir.
- [ ] **Step 4:** `superpowers:finishing-a-development-branch` uygulanır. Kullanıcıya telefonda denemesi için bir kontrol listesi verilir:
  1. Aşama 3 envanteri korunuyor mu?
  2. Latte bitince "+60 XP" ve rozet görünüyor mu?
  3. Titreşim var mı?
  4. Yol ve Profil iki dilde ve iki temada doğru mu?
  5. Uygulama yeniden açılınca level aynı mı?
