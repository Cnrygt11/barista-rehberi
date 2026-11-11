# Aşama 3 — Mutfağım Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Envanter, yapılabilirlik ("Şu an yapabileceklerin", "Bir eksikle") ve alışveriş listesini kalıcı kullanıcı durumuyla uygulamak.

**Architecture:** Hesaplama `src/domain/` altında saf fonksiyonlardadır (`availability.ts`, `shopping.ts`, `userState.ts`). Kullanıcı durumu tek bir Zustand deposunda tutulur (`src/store/userStore.ts`). Bu depo kv-store'a senkron okur ve yazar, kendi içinde mantık taşımaz. Ekranlar depodan yalnızca ihtiyaç duydukları parçayı seçer, türetilmiş değerleri `useMemo` ile hesaplar.

**Tech Stack:** Expo SDK 58, Expo Router, TypeScript strict, Zustand, `expo-sqlite/kv-store`, Jest + `expo-router/testing-library`.

**Spec:** `docs/superpowers/specs/2026-11-11-asama-3-mutfagim-design.md` (ana spec: `2026-11-10-barista-rehberi-design.md`, görsel dil: `2026-11-11-tasarim-gecisi-design.md`)

## Global Constraints

- Çalışma `asama-3` dalında yapılır. Her görev kendi commit'iyle biter. `git commit -a` kullanılmaz, dosyalar adıyla eklenir.
- Doğrulama komutları: `npx tsc --noEmit` ve `npm test` (Windows'ta doğrudan proje klasöründe).
- Paket yalnızca `npx expo install zustand` ile eklenir. Başka yeni bağımlılık eklenmez.
- Kullanıcıya görünen hiçbir metin koda doğrudan yazılmaz. Metinler `useLang().t` ile gelir: kaynak `src/strings/tr.ts`, `en.ts` aynı anahtarlara sahip olmalı. Veri metni `loc()` ile gelir.
- Türkçe metin bekleyen ekran testleri `setDeviceLanguage("tr")` çağırır.
- Temel öğeler: `su`, `fincan`, `bardak`.
- Eşdeğerlik: `kahve-cekirdegi` + `kahve-degirmeni` → `filtre-kahve`.
- Kayıt anahtarı `"user-state"`, biçim `{ v: 1, inventory, shoppingList }`.
- Tasarım dili "Bar tezgâhı":
  - kenarlık ve gölge yok
  - büyük harfli etiket yok
  - orta noktayla (·) birleştirilmiş meta metni yok
  - metinler sola hizalı
  - basılıyken %85 opaklık ve `android_ripple`
  - dokunma hedefleri en az 44 dp (Mutfağım satırları 48 dp)
- Onay dairesi: 24 dp. İşaretsiz hâli `c.track` renginde dolu bir daire. İşaretli hâli `colors.accent` (`#7FA67A`) zemin üzerinde `colors.espresso` (`#3B2418`) renginde `checkmark` ikonu. Bu renkler iki temada da aynıdır.
- Ekran ve bileşen görevlerinde (Görev 5–7) `frontend-design:frontend-design` skill'i yüklenir.

## Review Focus

1. **Dil değişince Mutfağım:** Kategoriler yerelleştirilmiş metne göre değil, dilden bağımsız bir anahtara göre gruplanmalı. Dil değişince başlıklar çevrilir ama gruplar ve işaretler aynı kalır (Görev 5 testi).
2. **Kayıtta tekrar eden ya da hatalı satırlar:** Aynı id iki kez geçebilir, `checked` değeri boolean olmayabilir. Ayrıştırıcı tekrarları teke indirir, hatalı satırı atar, gerisini korur (Görev 4 testi).
3. **"Ekle" geç basıldı:** Onay penceresi açıkken öğe listeden çıkmış olabilir. Bu durumda öğe yine envantere eklenir, liste bozulmaz (Görev 3 testi).
4. **Detay'da yöntem değiştirme:** Satır göstergeleri ve alışveriş butonu yeni yöntemin eksiklerine göre hemen güncellenmeli (Görev 7 testi).
5. **Keşfet'e geri dönüş:** Keşfet ekranı Mutfağım'dan dönüldüğünde yeniden oluşturulmaz. Şeritler depo aboneliğiyle güncellenmeli (Görev 6 testi: ekran açıkken depo işlemi çağrılır).

---

### Task 1: İçerik modeli, doğrulayıcı ve spec güncellemesi

**Files:**
- Modify: `src/content/types.ts`, `src/content/items.ts`, `src/content/validate.ts`, `src/content/recipes/espresso.ts`, `src/content/recipes/french-press.ts`, `src/content/recipes/latte.ts`, `src/ui/RequirementList.tsx`
- Modify: `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md` (§4.3, §5.1, §5.2, §7.3, §7.4)
- Test: `src/content/__tests__/validate.test.ts`, `src/content/__tests__/catalog.test.ts`

**Interfaces:**
- Produces:
  - `Item.basic?: true`
  - `Method.equipment: { itemId: string; optional?: boolean }[]`
  - `isBasic(id: string): boolean` (`items.ts`)

- [ ] **Step 1: Write the failing tests**

`validate.test.ts`:
- Fixture'daki `equipment` alanı `[{ itemId: "espresso-makinesi" }]` biçimine çevrilir.
- Mevcut "is not equipment" testi `equipment = [{ itemId: "sut" }]` kullanır.
- Eklenen testler:
  - `"aynı yöntem id'si iki kez"`: Yöntem kopyalanır, `expectError(input, 'recipe latte: duplicate method id "makine"')`.
  - `"yöntemde aynı öğe iki kez"`: `ingredients`'a ikinci bir `kahve-cekirdegi` eklenir, `expectError(input, 'recipe latte/makine: duplicate item "kahve-cekirdegi"')`.
  - `"ekipman ve malzemede aynı öğe"`: `equipment`'a `{ itemId: "sut" }` eklenir. Beklenen hata listesi hem `'"sut" is not equipment'` hem `'duplicate item "sut"'` içerir.

`catalog.test.ts`:
```ts
test("temel öğeler", () =>
  expect(ITEMS.filter((i) => i.basic).map((i) => i.id).sort()).toEqual(["bardak", "fincan", "su"]));
test("isBasic", () => { expect(isBasic("su")).toBe(true); expect(isBasic("sut")).toBe(false); });
test.each(["espresso", "french-press"])("%s: terazi isteğe bağlı ve ipucu var", (id) => {
  const method = getRecipe(id)!.methods[0];
  expect(method.equipment.find((e) => e.itemId === "terazi")).toEqual({ itemId: "terazi", optional: true });
  expect(method.steps[0].tip).toEqual({
    tr: "Terazin yoksa: 1 ölçü kaşığı yaklaşık 7 g.",
    en: "No scale? One coffee scoop is about 7 g.",
  });
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npx jest src/content`
Expected: FAIL (tip hatası: `equipment` string dizisi; `isBasic` tanımsız).

- [ ] **Step 3: Implement**

- `types.ts`: Tip değişiklikleri.
- `items.ts`: `su`, `fincan` ve `bardak` için `basic: true` (gerekirse `ing`/`eq` yardımcılarına isteğe bağlı bir parametre eklenir). Ayrıca `export function isBasic(id: string): boolean`.
- Üç tarif dosyası: `equipment` yeni biçime geçer. Espresso ve French Press'te `{ itemId: "terazi", optional: true }`.
- Espresso ve French Press'te ilk adıma (öğütme adımı, şu an ipucu yok) Step 1'deki ipucu eklenir.
- `validate.ts`:
  - Ekipman döngüsü `{ itemId }` okur.
  - Tarif başına yöntem id'leri için bir `Set` tutulur. Hata metni: `${r}: duplicate method id "${id}"`.
  - Yöntem başına ekipman ve malzeme id'leri birlikte tek bir `Set`'e girer. Hata metni: `${m}: duplicate item "${id}"`.
- `RequirementList.tsx`: Yalnızca yeni biçime uyum sağlanır (`method.equipment.map(({ itemId }) => …)`). Görsel değişiklik Task 7'de yapılır.

- [ ] **Step 4: Update main spec**

Spec §8'de listelenen güncellemeler yapılır:
- §5.1: `equipment` tipi.
- §5.2: `basic?: true`.
- §7.3: Temel öğe kuralı ve eşdeğerlik.
- §7.4: `updatedAt` yalnızca içerik değişince güncellenir.
- §4.1 ve §4.3: Aşama 3 spec'ine atıf. Şeritler çiplerin üstünde ve filtreden bağımsız.

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit && npm test`
Expected: tsc temiz, tüm testler PASS.

- [ ] **Step 6: Commit**

```bash
git add src/content src/ui/RequirementList.tsx docs/superpowers/specs/2026-11-10-barista-rehberi-design.md
git commit -m "feat(content): temel öğeler, isteğe bağlı ekipman, yöntem/öğe tekrar kontrolü"
```

---

### Task 2: Kullanıcı durumu tipleri ve yapılabilirlik

**Files:**
- Create: `src/domain/userState.ts`, `src/domain/availability.ts`
- Test: `src/domain/__tests__/availability.test.ts`

**Interfaces:**
- Consumes:
  - `Method`, `Recipe` (`content/types`)
  - `isBasic` (Task 1)
- Produces:
  - `userState.ts`:
    ```ts
    export type Inventory = { ids: string[]; updatedAt: number };
    export type ShoppingItem = { itemId: string; checked: boolean };
    export type ShoppingList = { items: ShoppingItem[]; updatedAt: number };
    export type UserState = { inventory: Inventory; shoppingList: ShoppingList };
    export const EMPTY_USER_STATE: UserState; // ids [], items [], updatedAt 0
    ```
  - `availability.ts`:
    ```ts
    has(inv: Inventory, itemId: string): boolean
    missingFor(method: Method, inv: Inventory): string[]
    bestMethod(recipe: Recipe, inv: Inventory): Method
    isMakeable(recipe: Recipe, inv: Inventory): boolean
    oneMissing(recipe: Recipe, inv: Inventory): { methodId: string; itemId: string } | null
    ```

- [ ] **Step 1: Write the failing tests**

Testler, gerçek katalogdan bağımsız kalmak için yerel bir `Recipe` fixture'ı ile yazılır. Fixture iki yöntem içerir:
- `makine`: espresso makinesi, terazi (isteğe bağlı), fincan; çekirdek, şeker (isteğe bağlı).
- `moka`: moka pot; filtre kahve, su.

`inv(...ids)` yardımcısı `{ ids, updatedAt: 0 }` döner. Beklenenler:
- `has(inv(), "su") === true`, `has(inv(), "fincan") === true`, `has(inv(), "sut") === false`
- `has(inv("kahve-cekirdegi", "kahve-degirmeni"), "filtre-kahve") === true`; yalnızca biri varken `false`
- `missingFor(makine, inv())` → `["espresso-makinesi", "kahve-cekirdegi"]` (isteğe bağlılar ve temel öğeler yok, ekipman önce)
- `bestMethod(recipe, inv())` → `makine` (2 eksik vs 2 eksik eşitlik → ilk yöntem); `bestMethod(recipe, inv("moka-pot"))` → `moka`
- `isMakeable(recipe, inv("moka-pot", "kahve-cekirdegi", "kahve-degirmeni")) === true` (eşdeğerlik üzerinden)
- `oneMissing(recipe, inv("moka-pot"))` → `{ methodId: "moka", itemId: "filtre-kahve" }`
- `oneMissing` yapılabilir tarifte `null` döner, en az eksik 2 olduğunda da `null` döner

- [ ] **Step 2: Run to verify fail**

Run: `npx jest src/domain/__tests__/availability.test.ts`
Expected: FAIL (modül yok).

- [ ] **Step 3: Implement** `userState.ts` (yalnızca tipler ve `EMPTY_USER_STATE`) ile `availability.ts`.

- [ ] **Step 4: Run to verify pass**

Run: `npx jest src/domain`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/domain/userState.ts src/domain/availability.ts src/domain/__tests__/availability.test.ts
git commit -m "feat(domain): yapılabilirlik ve bir eksik hesabı"
```

---

### Task 3: Alışveriş ve envanter işlemleri

**Files:**
- Create: `src/domain/shopping.ts`
- Test: `src/domain/__tests__/shopping.test.ts`

**Interfaces:**
- Consumes: `Inventory`, `ShoppingList` (Task 2)
- Produces:
  ```ts
  toggleInventory(inv: Inventory, itemId: string, now: number): Inventory
  addMissing(list: ShoppingList, itemIds: readonly string[], now: number): ShoppingList
  toggleChecked(list: ShoppingList, itemId: string, now: number): ShoppingList
  clearChecked(list: ShoppingList, now: number): ShoppingList
  moveToInventory(inv: Inventory, list: ShoppingList, itemId: string, now: number):
    { inventory: Inventory; shoppingList: ShoppingList }
  ```

- [ ] **Step 1: Write the failing tests**

- `toggleInventory`: Öğe yoksa eklenir, varsa çıkar. Her iki durumda `updatedAt === now` olur.
- `addMissing`:
  - Listede `sut` varken `["sut", "buz"]` eklenince yalnızca `buz` işaretsiz olarak sona eklenir.
  - Eklenecek bir şey kalmazsa sonuç `toBe(list)` (aynı nesne) olur, `updatedAt` değişmez.
- `toggleChecked`:
  - `checked` değeri tersine döner.
  - Listede olmayan id için sonuç `toBe(list)` olur.
- `clearChecked`:
  - İşaretlileri çıkarır.
  - İşaretli öğe yoksa sonuç `toBe(list)` olur.
- `moveToInventory`:
  - Öğe envantere eklenir, listeden çıkar, iki tarafın da `updatedAt` değeri `now` olur.
- `moveToInventory` (Review Focus 3): Öğe listede yokken çağrılırsa öğe yine envantere eklenir ve `shoppingList` `toBe` ile aynı nesne kalır.
- `moveToInventory`: Öğe zaten envanterdeyse `inventory` `toBe` ile aynı nesne kalır.
- Hiçbir fonksiyon girdisini değiştirmez. Bunu sınamak için `Object.freeze` ile dondurulmuş girdiler kullanılır.

- [ ] **Step 2: Run to verify fail**

Run: `npx jest src/domain/__tests__/shopping.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement** `shopping.ts`. İçerik değişmediğinde girdi nesnesi aynen döner.

- [ ] **Step 4: Run to verify pass**

Run: `npx jest src/domain`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/domain/shopping.ts src/domain/__tests__/shopping.test.ts
git commit -m "feat(domain): alışveriş listesi ve envanter işlemleri"
```

---

### Task 4: Kayıt ayrıştırıcı, Zustand deposu ve test taklitleri

**Files:**
- Modify: `src/domain/userState.ts` (+ `parseStoredUserState`)
- Create: `src/store/userStore.ts`
- Modify: `src/test-utils/i18nMocks.ts`, `jest.setup.after.ts`, `package.json`, `package-lock.json` (yalnızca `npx expo install zustand` değişiklikleri)
- Test: `src/domain/__tests__/userState.test.ts`, `src/store/__tests__/userStore.test.ts`

**Interfaces:**
- Consumes:
  - Task 2 tipleri
  - Task 3 fonksiyonları
  - `ITEMS`, `isBasic` (Task 1)
- Produces:
  ```ts
  // userState.ts
  parseStoredUserState(raw: string | null): UserState
  serializeUserState(state: UserState): string   // '{"v":1,"inventory":…,"shoppingList":…}'
  // userStore.ts
  type UserStore = UserState & {
    toggleInventory(itemId: string): void;
    addMissing(itemIds: readonly string[]): void;
    toggleChecked(itemId: string): void;
    moveToInventory(itemId: string): void;
    clearChecked(): void;
  };
  export const useUserStore: UseBoundStore<StoreApi<UserStore>>;
  export function hydrateUserStore(): void; // kv'den okur, durumu değiştirir (testlerde ve modül yüklenirken)
  // i18nMocks.ts
  setStoredValue(key: string, value: string | null): void
  getStoredValue(key: string): string | null
  ```

- [ ] **Step 1: Install**

Run: `npx expo install zustand`
Expected: `package.json` dosyasında `zustand` bağımlılığı görünür.

- [ ] **Step 2: Write the failing tests**

`userState.test.ts`. Şu girdilerde `EMPTY_USER_STATE` beklenir:
- `null`
- `"{"` (bozuk JSON)
- `"[]"`
- `'{"v":2,...}'`
- `inventory.ids` dizi değil

Şu girdilerde ayrıştırılmış durum beklenir:
- **Geçerli kayıt:** Gidiş-dönüş testi, yani `parseStoredUserState(serializeUserState(s))` sonucu `s` olur.
- **Sözlükte olmayan id (`"yok"`) ve temel id (`"su"`):** Envanterden ve listeden atılır.
- **Review Focus 2:** `ids` içinde tekrar eden id teke indirilir. `checked: "evet"` olan satır atılır. Geçerli satırlar korunur.
- **`updatedAt` sayı değil:** `0` olur.

`userStore.test.ts`:
- **Açılışta okuma:** `setStoredValue("user-state", serializeUserState({...sut var...}))` ardından `hydrateUserStore()`. Sonuçta `useUserStore.getState().inventory.ids` dizisi `["sut"]` olur.
- **İşlemin kaydedilmesi:** `toggleInventory("sut")` çağrılır, ardından `parseStoredUserState(getStoredValue("user-state"))` ile okunan değerin `inventory.ids` dizisi `["sut"]` olur.
- **Yazma hatası:** `setKvWriteThrows(true)` ile işlem fırlatmaz, durum yine güncellenir.
- **Okuma hatası:** `setKvReadThrows(true)` ile `hydrateUserStore()` boş durum verir.

- [ ] **Step 3: Run to verify fail**

Run: `npx jest src/domain/__tests__/userState.test.ts src/store`
Expected: FAIL

- [ ] **Step 4: Implement**

- **`i18nMocks.ts`:** Genel `setStoredValue` ve `getStoredValue` eklenir. Mevcut `setStoredLang`/`setStoredTheme` yardımcıları bunlara devredilir.
- **`userState.ts`:** `parseStoredUserState` ve `serializeUserState` eklenir. Geçerlilik ölçütleri:
  - Bir id `ITEMS` içinde yer almalı ve `!isBasic(id)` olmalı.
  - Bir satır `{ itemId: geçerli id, checked: boolean }` biçiminde olmalı.
- **`userStore.ts`:**
  - Depo `create<UserStore>()` ile kurulur.
  - Her işlem Task 3'teki fonksiyonu `Date.now()` ile çağırır ve `set` ile yazar.
  - Modül yüklenirken `hydrateUserStore()` çağrılır.
  - `useUserStore.subscribe` ile durum değiştiğinde `kv.setItemSync("user-state", serializeUserState(...))` çağrılır, `try/catch` içinde.
  - `persist` ara katmanı kullanılmaz.
- **`jest.setup.after.ts`:** `beforeEach` içinde `resetI18nMocks()` sonrasında `hydrateUserStore()` çağrılır. Böylece her test boş depoyla başlar.

- [ ] **Step 5: Verify**

Run: `npx tsc --noEmit && npm test`
Expected: Tümü PASS.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json src/domain/userState.ts src/domain/__tests__/userState.test.ts src/store src/test-utils/i18nMocks.ts jest.setup.after.ts
git commit -m "feat(store): kalıcı kullanıcı durumu (Zustand + kv-store)"
```

---

### Task 5: Mutfağım ekranı

`frontend-design:frontend-design` yüklenir.

**Files:**
- Create: `src/ui/CheckDot.tsx`, `src/ui/CheckRow.tsx`
- Modify: `src/content/items.ts` (+ `inventorySections`), `app/(tabs)/mutfagim.tsx`, `src/strings/tr.ts`, `src/strings/en.ts`
- Modify: `__tests__/yakinda.test.tsx` (Mutfağım satırları çıkar; yalnızca Barista Yolu kalır)
- Test: `__tests__/mutfagim.test.tsx`, `src/content/__tests__/catalog.test.ts`

**Interfaces:**
- Consumes:
  - `useUserStore` (Task 4)
  - `isMakeable` (Task 2)
  - `RECIPES`
  - `Segmented`, `Button`
- Produces:
  - `inventorySections(): { key: string; category: LocalizedText; items: Item[] }[]`. Önce ekipman kategorileri, sonra malzeme kategorileri gelir. Kategoriler sözlükteki ilk görünüş sırasıyla dizilir. Temel öğeler dışarıda bırakılır. `key` değeri `category.en` olur, böylece dilden bağımsızdır.
  - `<CheckDot checked: boolean />`: §Global'deki onay dairesi. Erişilebilirlik özelliği yoktur, satır taşır.
  - `<CheckRow label: string; checked: boolean; onPress(): void; accessibilityLabel?: string />`: 48 dp yükseklikte satır. Solda ad, sağda `CheckDot`. `accessibilityRole="checkbox"` ve `accessibilityState={{ checked }}` taşır.
  - `/mutfagim?gorunum=alisveris` parametresi Alışveriş görünümüyle açar.

**Metinler.** `tabs.mutfagim` mevcut. `mutfagim.comingTitle` ve `comingBody` silinir.

| Anahtar | tr | en |
|---|---|---|
| `mutfagim.inventory` | Envanter | Inventory |
| `mutfagim.shopping` | Alışveriş | Shopping |
| `mutfagim.shoppingCount` | Alışveriş {count} | Shopping {count} |
| `mutfagim.viewLabel` | Mutfağım bölümü | Kitchen section |
| `mutfagim.makeable` | kahve yapabilirsin | coffees you can make |
| `mutfagim.makeableA11y` | {count} kahve yapabilirsin | You can make {count} coffees |
| `mutfagim.emptyTitle` | Listen boş | Your list is empty |
| `mutfagim.emptyBody` | Bir kahvenin sayfasından eksikleri listeye ekleyebilirsin. | Add missing items from a coffee's page. |
| `mutfagim.clearChecked` | İşaretlileri temizle | Clear checked |
| `mutfagim.askTitle` | {name} envantere eklensin mi? | Add {name} to your inventory? |
| `mutfagim.askNo` | Hayır | No |
| `mutfagim.askYes` | Ekle | Add |

**Ekran düzeni (spec §6.2):**
1. `display` başlık.
2. `Segmented`: `inventory` | `shopping`. Sayı 0'dan büyükse etiket `shoppingCount` olur.
3. Envanter görünümünde:
   - `number` renkli iri rakam ve yanında `body` metin `makeable`. Kapsayıcının erişilebilirlik etiketi `makeableA11y`.
   - Her bölüm için `cardTitle` başlık ve `surface` liste (köşe 16, satırlar arasında `divider`).
4. Alışveriş görünümünde:
   - liste
   - işaretli öğe varsa ikincil `Button` (`clearChecked`)
   - boşken `emptyTitle` (`displaySmall`) ve `emptyBody`
- Ekran `ScrollView` ile kurulur; üstte güvenli alan boşluğu bırakılır.

**Alert çağrısı:**
```ts
Alert.alert(format(t.mutfagim.askTitle, { name }), undefined,
  [{ text: t.mutfagim.askNo, style: "cancel" }, { text: t.mutfagim.askYes, onPress: () => moveToInventory(id) }],
  { cancelable: true });
```

- [ ] **Step 1: Write the failing tests**

`catalog.test.ts`:
- `inventorySections()` sonucundaki ilk bölüm `"Coffee machines"`, son bölüm `"Other"`.
- Hiçbir bölümde `su`, `fincan` ya da `bardak` yok.

`mutfagim.test.tsx` (`renderRouter("./app", { initialUrl: "/mutfagim" })`, `setDeviceLanguage("tr")`):
- **`"işaretleme yapılabilir sayısını değiştirir"`:**
  - Başta `getByLabelText("0 kahve yapabilirsin")` bulunur.
  - Şu kutular işaretlenir: French press, Kahve değirmeni, Kahve çekirdeği, Su ısıtıcısı.
  - Ardından `getByLabelText("1 kahve yapabilirsin")` bulunur, `getByRole("checkbox", { name: "French press" })` `checked` durumundadır.
- **`"temel öğeler listede yok"`:** `queryByRole("checkbox", { name: "Su" })` `null` döner.
- **`"gorunum parametresi"`:**
  - `initialUrl: "/mutfagim?gorunum=alisveris"` ile "Listen boş" görünür.
  - `"/mutfagim?gorunum=x"` ile Envanter görünür.
- **`"alışveriş: Ekle envantere taşır"`:**
  - `useUserStore.getState().addMissing(["sut"])` çağrılır, Alışveriş görünümü açılır.
  - `jest.spyOn(Alert, "alert")` kurulur, "Süt" satırına basılır.
  - `Alert.alert` ilk argümanı `"Süt envantere eklensin mi?"` olur.
  - Üçüncü argümandaki "Ekle" düğmesinin `onPress` işleyicisi çağrılır.
  - "Listen boş" görünür ve `inventory.ids` dizisi `"sut"` içerir.
- **`"alışveriş: Hayır işaretli bırakır"`:**
  - Pencere iptal edilir (`onPress` çağrılmaz).
  - Satır `checked` durumunda kalır.
  - "İşaretlileri temizle" görünür, ona basılınca "Listen boş" görünür.
- **`"işaretli satıra basmak pencere açmaz"`:** Pencere ikinci kez açılmaz, satırın işareti kalkar.
- **Review Focus 1, `"dil değişince gruplar ve işaretler korunur"`:**
  - French press işaretlenir.
  - "Profil" sekmesine geçilir, "English" seçeneğine basılır, ardından "My Kitchen" sekmesine dönülür.
  - `getByRole("checkbox", { name: "French press" })` hâlâ `checked` durumundadır, `"Brewing gear"` başlığı görünür.

`yakinda.test.tsx`: Mutfağım beklentileri çıkarılır.

- [ ] **Step 2: Run to verify fail**

Run: `npx jest __tests__/mutfagim.test.tsx src/content`
Expected: FAIL

- [ ] **Step 3: Implement** Önce metinler, sonra `inventorySections`, `CheckDot`, `CheckRow` ve ekran.

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm test`
Expected: Tümü PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui/CheckDot.tsx src/ui/CheckRow.tsx src/content/items.ts src/content/__tests__/catalog.test.ts "app/(tabs)/mutfagim.tsx" src/strings/tr.ts src/strings/en.ts __tests__/mutfagim.test.tsx __tests__/yakinda.test.tsx
git commit -m "feat(mutfagim): envanter ve alışveriş listesi ekranı"
```

---

### Task 6: Keşfet şeritleri ve "Mutfağını tanıt"

`frontend-design:frontend-design` yüklenir.

**Files:**
- Create: `src/ui/RecipeStrip.tsx`, `src/ui/KitchenIntro.tsx`
- Modify: `app/(tabs)/index.tsx`, `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `__tests__/kesfet-mutfak.test.tsx`

**Interfaces:**
- Consumes:
  - `useUserStore` (yalnızca `s => s.inventory`)
  - `isMakeable`, `oneMissing` (Task 2)
  - `getItem`
- Produces:
  - `<RecipeStrip count: number; title: string; entries: { recipe: Recipe; missing?: string }[]; onOpen(id: string): void />`:
    - Başlık satırı: iri rakam ve `cardTitle` başlık.
    - Yatay `ScrollView` içinde mini kartlar. Mini kart 140 dp geniş, fotoğrafı 80 dp yüksek ve 14 köşeli.
    - Kartta `cardTitle` ad. `missing` verilmişse altında `caption` boyutunda, `textMuted` renginde `kesfet.missing` metni.
    - Erişilebilirlik etiketi: `missing` yoksa tarif adı, varsa `` `${ad}, ${eksik metni}` ``.
  - `<KitchenIntro onPress(): void />`:
    - `surface` zemin, köşe 20.
    - `displaySmall` başlık, `body` açıklama, birincil `Button`.

**Metinler:**

| Anahtar | tr | en |
|---|---|---|
| `kesfet.makeableTitle` | Şu an yapabileceklerin | You can make now |
| `kesfet.oneMissingTitle` | Bir eksikle | One item away |
| `kesfet.missing` | Eksik: {name} | Missing: {name} |
| `kesfet.introTitle` | Mutfağında ne var? | What's in your kitchen? |
| `kesfet.introBody` | Elindekileri işaretle, yapabileceğin kahveleri gösterelim. | Mark what you have and we'll show the coffees you can make. |
| `kesfet.introCta` | Mutfağını tanıt | Set up your kitchen |

**Ekran:** `ListHeaderComponent` içindeki sıra:
1. başlık
2. envanter boşsa `KitchenIntro`, değilse dolu olan şeritler
3. `TagFilterBar`

Şeritler `RECIPES` üzerinden `useMemo` ile hesaplanır, filtre seçiminden bağımsızdır. `KitchenIntro` basılınca `router.push("/mutfagim")` çağrılır.

- [ ] **Step 1: Write the failing tests**

`kesfet-mutfak.test.tsx` (`setDeviceLanguage("tr")`):
- **`"envanter boşken tanıtım bloğu"`:**
  - "Mutfağında ne var?" görünür.
  - "Mutfağını tanıt" basılınca yol `/mutfagim` olur.
- **`"şeritler"`:**
  - Render öncesinde envantere şunlar eklenir: `french-press`, `kahve-degirmeni`, `kahve-cekirdegi`, `su-isiticisi`, `espresso-makinesi`, `sut-kopurtucu`. Bu envanterle Espresso ve French Press yapılabilir; Latte'nin makine yönteminde yalnızca süt eksik kalır.
  - "Şu an yapabileceklerin" görünür. "French Press" ve "Espresso" için `getAllByText(...).length` 2 olur (şerit ve ızgara).
  - "Bir eksikle" görünür ve `getByLabelText("Latte, Eksik: Süt")` bulunur.
  - Tanıtım bloğu görünmez.
- **`"filtre şeritleri değiştirmez"`:** "Soğuk" filtresi seçilir. "Şu an yapabileceklerin" ve "French Press" görünmeye devam eder; boş durum metni de görünür.
- **Review Focus 5, `"ekran açıkken envanter değişince şeritler güncellenir"`:**
  - Boş envanterle render edilir.
  - `act(() => useUserStore.getState().toggleInventory(...))` ile French Press'in tüm zorunlu öğeleri eklenir.
  - "Şu an yapabileceklerin" görünür.

Mevcut `kesfet.test.tsx` boş envanterle çalışır ve değişmeden geçmelidir.

- [ ] **Step 2: Run to verify fail**

Run: `npx jest __tests__/kesfet-mutfak.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implement** Önce metinler, sonra `RecipeStrip`, `KitchenIntro` ve ekran değişikliği.

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm test`
Expected: Tümü PASS.

- [ ] **Step 5: Commit**

```bash
git add src/ui/RecipeStrip.tsx src/ui/KitchenIntro.tsx "app/(tabs)/index.tsx" src/strings/tr.ts src/strings/en.ts __tests__/kesfet-mutfak.test.tsx
git commit -m "feat(kesfet): yapılabilir ve bir eksik şeritleri, mutfak tanıtımı"
```

---

### Task 7: Kahve Detayı — varsayılan yöntem, göstergeler, alışveriş butonu

`frontend-design:frontend-design` yüklenir.

**Files:**
- Modify: `app/kahve/[id]/index.tsx`, `src/ui/RequirementList.tsx`, `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `__tests__/detay-mutfak.test.tsx`

**Interfaces:**
- Consumes:
  - `useUserStore` (`inventory`, `shoppingList`, `addMissing`)
  - `bestMethod`, `missingFor`, `has` (Task 2)
  - `CheckDot` (Task 5)
- Produces: `RequirementList` artık `{ method: Method; inventory: Inventory }` alır.

**Metinler:**

| Anahtar | tr | en |
|---|---|---|
| `detay.have` | mutfağında var | in your kitchen |
| `detay.missing` | eksik | missing |
| `detay.addMissing` | Eksikleri listeye ekle | Add missing to list |
| `detay.openList` | Alışveriş listesini aç | Open shopping list |

**Davranış (spec §6.4):**
- **Varsayılan yöntem:** `useState(() => recipe ? bestMethod(recipe, inventory).id : "")`. Kancanın erken `return`'den önce çağrılması korunur.
- **Satırlar:** Her satırın solunda `CheckDot checked={has(inventory, id)}` bulunur. İsteğe bağlı ekipman satırları da `textMuted` olur.
- **Ekran okuyucu etiketleri:**
  - ekipman: `` `${ad}, ${durum}` ``
  - zorunlu malzeme: `` `${ad}, ${miktar}, ${durum}` ``
  - isteğe bağlı malzeme: `` `${ad}, ${miktar}, ${t.detay.optional}, ${durum}` ``
  - isteğe bağlı ekipman: `` `${ad}, ${t.detay.optional}, ${durum}` ``
  - `durum` değeri `have` ya da `missing` olur.
- **Alışveriş butonu:** "Yapmaya başla" butonunun üstünde, ikincil `Button`, `fullWidth`. `missing = missingFor(method, inventory)` hesaplanır:
  - Liste boşsa buton gösterilmez.
  - Herhangi bir eksik listede değilse `addMissing` metni gösterilir ve basılınca `addMissing(missing)` çağrılır.
  - Eksiklerin hepsi listedeyse `openList` metni gösterilir ve basılınca `router.push("/mutfagim?gorunum=alisveris")` çağrılır.

- [ ] **Step 1: Write the failing tests**

`detay-mutfak.test.tsx` (`setDeviceLanguage("tr")`):
- **`"varsayılan yöntem envantere en uygun olan"`:**
  - Envantere `moka-pot`, `filtre-kahve`, `sut`, `sut-kopurtucu` eklenir, `/kahve/latte` açılır.
  - `getByRole("button", { name: "Moka pot ile" })` `selected: true` durumundadır.
- **`"boş envanterde ilk yöntem"`:** Makine yöntemi seçilidir (mevcut davranış).
- **`"satır göstergeleri"`:**
  - Envantere `sut` eklenir.
  - `getByLabelText("Süt, 200 ml, mutfağında var")` bulunur.
  - `getByLabelText("Espresso makinesi, eksik")` bulunur.
  - `getByLabelText("Fincan, mutfağında var")` bulunur (temel öğe).
  - `getByLabelText("Şeker, isteğe göre, isteğe bağlı, eksik")` bulunur.
- **`"alışveriş butonu üç durum"`:**
  - Boş envanterle "Eksikleri listeye ekle" görünür. Basılınca `shoppingList.items` dizisinde makine yönteminin dört eksiği yer alır.
  - Buton "Alışveriş listesini aç" olur. Basılınca yol `/mutfagim` olur ve "Süt" satırı görünür.
  - French Press'in tüm zorunlu öğeleri (`french-press`, `su-isiticisi`, `kahve-degirmeni`, `kahve-cekirdegi`) envanterdeyken `/kahve/french-press` açılır; iki buton metni de görünmez.
- **Review Focus 4, `"yöntem değişince göstergeler ve buton güncellenir"`:**
  - Makine yönteminin eksikleri listeye eklenir. Buton "Alışveriş listesini aç" olur.
  - Moka yöntemine geçilir. Moka pot ve filtre kahve listede olmadığı için buton yeniden "Eksikleri listeye ekle" olur. `getByLabelText("Moka pot, eksik")` bulunur.

Mevcut `detay.test.tsx` ekipman ya da malzeme etiketlerini eski biçimle arıyorsa beklentileri yeni etiket biçimine güncellenir. Davranış beklentileri değişmez.

- [ ] **Step 2: Run to verify fail**

Run: `npx jest __tests__/detay-mutfak.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implement**

- [ ] **Step 4: Verify**

Run: `npx tsc --noEmit && npm test`
Expected: Tümü PASS.

- [ ] **Step 5: Commit**

```bash
git add "app/kahve/[id]/index.tsx" src/ui/RequirementList.tsx src/strings/tr.ts src/strings/en.ts __tests__/detay-mutfak.test.tsx __tests__/detay.test.tsx
git commit -m "feat(detay): envantere göre yöntem, satır göstergeleri, eksikleri listeye ekleme"
```

---

## Aşama sonu

1. Tüm dal incelemesi `code-review:code-review` ve `superpowers:requesting-code-review` ile yapılır.
2. Bulgular `superpowers:receiving-code-review` kurallarıyla değerlendirilir.
3. `docs/superpowers/asama-3-kararlar.md` yazılır: verilen kararlar ve ertelenen işler.
4. `DEVAM-NOTU.md` güncellenir.
5. `superpowers:finishing-a-development-branch` uygulanır. Dal main'e birleştirilir ve `git push` ile gönderilir.
6. Kullanıcı telefonda Expo Go ile doğrular: iki dil, iki tema, spec §1'deki akış.
