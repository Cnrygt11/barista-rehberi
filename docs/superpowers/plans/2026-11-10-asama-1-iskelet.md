# Aşama 1 — İskelet: Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Telefonda Expo Go ile açılan bir ilk sürüm. 4 sekme, tema, tarif veri modeli, doğrulayıcı, 3 örnek tarif, etiket filtreli Keşfet ekranı ve Kahve Detayı ekranı.

**Architecture:** Expo Router ile dosya tabanlı navigasyon kuruluyor. Tarif kataloğu `src/content/` altında, tip güvenli TypeScript verisi olarak gömülü duruyor. Saf mantık (`filterRecipes`, `validateCatalog`) UI'dan ayrı tutuluyor ve birim testleriyle kapsanıyor. Ekranlar bu fonksiyonları ve `src/strings/tr.ts` metinlerini kullanıyor.

**Tech Stack:** Expo (create-expo-app@latest, default şablon), TypeScript strict, Expo Router, Jest (`jest-expo` preset), `@testing-library/react-native`, `expo-router/testing-library`.

**Spec:** `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md` (§2, §3, §4.1, §4.5, §5.1, §5.2, §6.1–6.2 tip adları, §6.4, §11.1, §14 Aşama 1)

## Global Constraints

- Platform: yalnızca Android. Bu aşama **Expo Go** ile test edilir (native modül eklenmez: Skia, MMKV, Firebase sonraki aşamalarda).
- TypeScript `strict: true`.
- Kullanıcıya görünen tüm Türkçe metinler yalnızca `src/strings/tr.ts` içinde. Kahve adları, açıklamalar ve adım metinleri tarif verisinde kalır.
- Palet (spec §6.4, birebir): krem `#F5EBDD`, karamel `#C68B59`, espresso `#3B2418`, süt beyazı `#FFF8F0`, vurgu yumuşak yeşil `#7FA67A`.
- Tüm id'ler ASCII, küçük harf, kebab-case: `/^[a-z0-9]+(-[a-z0-9]+)*$/` (Türkçe karakter yok: `sut`, `kahve-cekirdegi`).
- Etiketler: `sert | sutlu | tatli | soguk | demleme`, etiketlerin görünen adları: "Sert & Yoğun", "Sütlü & Yumuşak", "Tatlı", "Soğuk", "Demleme".
- Tat profili ve zorluk değer aralıkları: `strength/sweetness/milkiness ∈ 0..3`, `difficulty ∈ 1..3`.
- Spec'teki klasör ağacından tek sapma: Detay ekranı `app/kahve/[id]/index.tsx` olarak açılıyor. Sebebi, Aşama 2'deki `app/kahve/[id]/adim.tsx` ile aynı klasörde yaşayabilmesi.

## Review Focus

1. **Bilinmeyen kahve id'si ile Detay açılırsa** (eski link, yazım hatası) uygulama çökmemeli, "Kahve bulunamadı" mesajı ve geri butonu göstermeli. → Task 6
2. **Seçilen filtrelerle hiç sonuç çıkmazsa** boş liste yerine "Bu filtrelere uyan kahve yok" mesajı ve "Filtreleri temizle" butonu görünmeli. → Task 5
3. **Tek yöntemli kahvede** yöntem seçici gösterilmemeli. Birden fazla yöntemde yöntem değişince malzeme listesi güncellenmeli. → Task 6
4. **Sözlükte tekrarlanan id veya kurala uymayan id** (örn. `süt`, `Sut`) doğrulayıcıda hata vermeli. Aksi halde envanter eşleşmesi sessizce bozulur. → Task 2
5. **Ekipman alanında malzeme (veya tersi)** id'si doğrulayıcıda hata vermeli. Aşama 3'teki yapılabilirlik hesabı bu ayrıma dayanıyor. → Task 2

---

## Dosya Yapısı

| Dosya | Sorumluluk |
|---|---|
| `app/_layout.tsx` | Kök Stack, tema arka planı |
| `app/(tabs)/_layout.tsx` | 4 sekmeli alt menü |
| `app/(tabs)/index.tsx` | Keşfet ekranı |
| `app/(tabs)/yol.tsx`, `mutfagim.tsx`, `profil.tsx` | "Yakında" yer tutucuları |
| `app/kahve/[id]/index.tsx` | Kahve Detayı ekranı |
| `src/ui/theme.ts` | Renkler, boşluklar, yazı boyutları |
| `src/strings/tr.ts` | Tüm arayüz metinleri |
| `src/animation/types.ts` | `ANIMATION_TYPES`, `VESSEL_IDS`, `AnimationSpec` (yalnızca tipler + sabitler; çizim Aşama 2'de) |
| `src/content/types.ts` | `Recipe`, `Method`, `Step`, `Item`, `TagId` |
| `src/content/items.ts` | Malzeme/ekipman sözlüğü |
| `src/content/validate.ts` | `validateCatalog` |
| `src/content/recipes/*.ts` + `index.ts` | Tarifler ve katalog |
| `src/content/path.ts` | Barista Yolu sırası |
| `src/domain/filter.ts` | `filterRecipes` |
| `src/ui/ProfileDots.tsx`, `RecipeCard.tsx`, `TagFilterBar.tsx` | Keşfet bileşenleri |
| `assets/photos/*.png` | Yer tutucu thumbnail'ler |

---

### Task 1: Proje iskeleti, test altyapısı, tema, metinler ve sekmeler

**Files:**
- Create: Expo projesi (repo köküne), `src/ui/theme.ts`, `src/strings/tr.ts`, `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`, `app/(tabs)/yol.tsx`, `app/(tabs)/mutfagim.tsx`, `app/(tabs)/profil.tsx`
- Test: `src/ui/__tests__/theme.test.ts`, `__tests__/tabs.test.tsx`

**Interfaces:**
- Produces:
  - `colors: { cream: "#F5EBDD"; caramel: "#C68B59"; espresso: "#3B2418"; milk: "#FFF8F0"; accent: "#7FA67A" }`, `spacing: { xs: 4; sm: 8; md: 16; lg: 24; xl: 32 }`, `radius: { sm: 8; md: 16; lg: 24 }` — `src/ui/theme.ts`
  - `tr` nesnesi — `src/strings/tr.ts`: `tr.tabs.{kesfet,yol,mutfagim,profil}` = "Keşfet", "Barista Yolu", "Mutfağım", "Profil"; `tr.common.comingSoon` = "Yakında"

- [ ] **Step 1: Expo projesini oluştur ve repo köküne taşı**

```bash
cd /path/to/barista-rehberi
npx create-expo-app@latest tmp-app --template default
rsync -a tmp-app/ ./ && rm -rf tmp-app
npm run reset-project   # örnek app/ klasörünü app-example/'a taşır
rm -rf app-example
```
Beklenen: `package.json`, `app/index.tsx` (boş başlangıç ekranı), `tsconfig.json` mevcut. `app/index.tsx`'i sil (yerini `app/(tabs)/index.tsx` alacak).

- [ ] **Step 2: Test bağımlılıklarını kur ve Jest'i yapılandır**

```bash
npx expo install jest-expo jest @types/jest -- --save-dev
npm install --save-dev @testing-library/react-native
```
`package.json`'a: `"scripts": { "test": "jest" }`, `"jest": { "preset": "jest-expo" }`. `tsconfig.json`'da `"strict": true` olduğunu doğrula.

- [ ] **Step 3: Tema için başarısız testi yaz** (`src/ui/__tests__/theme.test.ts`)

```ts
import { colors } from "../theme";
test("palet spec ile birebir aynı", () => {
  expect(colors).toEqual({
    cream: "#F5EBDD", caramel: "#C68B59", espresso: "#3B2418",
    milk: "#FFF8F0", accent: "#7FA67A",
  });
});
```

- [ ] **Step 4: Çalıştır, başarısız olduğunu gör**

Run: `npx jest src/ui` — Expected: FAIL, `Cannot find module '../theme'`

- [ ] **Step 5: `src/ui/theme.ts` ve `src/strings/tr.ts` dosyalarını oluştur** (Interfaces'teki değerlerle, `as const`)

- [ ] **Step 6: Sekme testini yaz** (`__tests__/tabs.test.tsx`)

```tsx
import { renderRouter, screen } from "expo-router/testing-library";
// app/ klasörünü gerçek rotalarla yükler
test("dört sekme Türkçe adlarıyla görünür", () => {
  renderRouter("./app");
  for (const label of ["Keşfet", "Barista Yolu", "Mutfağım", "Profil"]) {
    expect(screen.getAllByText(label).length).toBeGreaterThan(0);
  }
});
```

- [ ] **Step 7: Rotaları oluştur**

`app/_layout.tsx`: `Stack`, `headerShown: false`, `contentStyle.backgroundColor = colors.cream`. `app/(tabs)/_layout.tsx`: `Tabs`. Etiketler `tr.tabs`'tan, ikonlar `Ionicons`'tan (`cafe-outline`, `map-outline`, `basket-outline`, `person-outline`), aktif renk `colors.espresso`, pasif renk `colors.caramel`. `index.tsx` şimdilik başlık gösterir (Task 5'te dolacak). Diğer üç sekme `tr.common.comingSoon` gösterir.

- [ ] **Step 8: Tüm testleri çalıştır**

Run: `npm test` — Expected: 2 test PASS

- [ ] **Step 9: Commit**

```bash
git add -A && git commit -m "feat: Expo iskeleti, tema, metinler, 4 sekme"
```

---

### Task 2: Veri tipleri, sözlük ve katalog doğrulayıcı

**Files:**
- Create: `src/animation/types.ts`, `src/content/types.ts`, `src/content/items.ts`, `src/content/validate.ts`
- Test: `src/content/__tests__/validate.test.ts`

**Interfaces:**
- Produces:
  - `src/animation/types.ts`: `ANIMATION_TYPES = ["pour","extract","froth","steam","grind","bloom","stir","ice","drizzle","press","timer"] as const`; `VESSEL_IDS = ["cup","glass","demitasse","pitcher","v60","chemex","frenchPress","aeropress","moka","cezve","grinder","machine"] as const`; `type AnimationType`, `type VesselId`; `interface AnimationSpec { type: AnimationType; vessel: VesselId; params?: Record<string, number | string> }`
  - `src/content/types.ts`: `TAG_IDS` (spec sırasıyla) ve `TagId`; `type Level = 0|1|2|3`; `Recipe`, `Method`, `Step`, `Item` arayüzleri spec §5.1–5.2'deki gibi. `Recipe.photo: number` (`require` sonucu).
  - `src/content/items.ts`: `ITEMS: readonly Item[]`, `getItem(id: string): Item | undefined`
  - `src/content/validate.ts`: `validateCatalog(input: { recipes: readonly Recipe[]; items: readonly Item[]; path: readonly string[] }): string[]`. Boş dizi = geçerli. Her hata tek satırlık bir İngilizce geliştirici mesajı.

- [ ] **Step 1: Başarısız testleri yaz** (`src/content/__tests__/validate.test.ts`)

Bir `validRecipe()` ve `validItems()` yardımcısıyla geçerli bir minimal katalog kur, sonra her testte tek bir şeyi boz:

```ts
test("geçerli katalog hata vermez", () => expect(validateCatalog(ok())).toEqual([]));
test("tekrarlanan tarif id", ...)            // hata içerir: 'duplicate recipe id "latte"'
test("tekrarlanan item id", ...)             // 'duplicate item id "sut"'
test("kurala uymayan id", ...)               // item "süt" ve "Sut" → 'invalid id "süt"', 'invalid id "Sut"'
test("sözlükte olmayan malzeme", ...)        // 'recipe latte/makine: unknown item "sutt"'
test("ekipman alanında malzeme", ...)        // equipment: ["sut"] → 'recipe latte/makine: "sut" is not equipment'
test("malzeme alanında ekipman", ...)        // ingredients itemId "v60" → '"v60" is not an ingredient'
test("bilinmeyen animasyon tipi", ...)       // 'recipe latte/makine step 1: unknown animation "spin"'
test("bilinmeyen kap", ...)                  // 'unknown vessel "mug"'
test("etiketsiz tarif", ...)                 // 'recipe latte: no tags'
test("yöntemsiz tarif", ...)                 // 'recipe latte: no methods'
test("adımsız yöntem", ...)                  // 'recipe latte/makine: no steps'
test("aralık dışı profil/zorluk", ...)       // strength 4 → 'recipe latte: strength out of range'; difficulty 0 → 'difficulty out of range'
test("yolda olmayan tarif id", ...)          // path ["yok"] → 'path: unknown recipe "yok"'
test("yolda tekrar", ...)                    // path ["latte","latte"] → 'path: duplicate "latte"'
```
Her testte `expect(errors).toContainEqual(expect.stringContaining(<mesaj>))`.

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör**

Run: `npx jest src/content` — Expected: FAIL, modül bulunamadı

- [ ] **Step 3: Tipleri ve `ITEMS`'i yaz**

`ITEMS` başlangıç seti. Kategoriler: "Kahve", "Süt ürünleri", "Tatlandırıcılar", "Diğer", "Kahve makineleri", "Demleme ekipmanı", "Aksesuarlar".
- Malzemeler: `kahve-cekirdegi` (Kahve çekirdeği), `filtre-kahve` (Öğütülmüş kahve), `turk-kahvesi` (Türk kahvesi), `sut` (Süt), `su` (Su), `buz` (Buz), `seker` (Şeker), `karamel-surubu` (Karamel şurubu), `vanilya-surubu` (Vanilya şurubu), `cikolata-sosu` (Çikolata sosu), `kakao` (Kakao), `krema` (Krema), `dondurma` (Vanilyalı dondurma), `tonik` (Tonik), `hazir-kahve` (Hazır kahve).
- Ekipmanlar: `espresso-makinesi`, `moka-pot`, `cezve`, `v60`, `chemex`, `french-press`, `aeropress`, `sut-kopurtucu`, `kahve-degirmeni`, `terazi`, `su-isiticisi`, `blender`, `mikser`, `fincan`, `bardak`.

- [ ] **Step 4: `validateCatalog`'u yaz**

Her kuralı tek tek kontrol eden düz döngüler yaz. İlk hatada durma, tüm hataları biriktir.

- [ ] **Step 5: Çalıştır, geçtiğini gör**

Run: `npx jest src/content` — Expected: tüm testler PASS

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: tarif tipleri, malzeme sözlüğü ve katalog doğrulayıcı"
```

---

### Task 3: Üç örnek tarif, katalog ve Barista Yolu

**Files:**
- Create: `src/content/recipes/espresso.ts`, `latte.ts`, `french-press.ts`, `src/content/recipes/index.ts`, `src/content/path.ts`, `assets/photos/espresso.png`, `latte.png`, `french-press.png`
- Test: `src/content/__tests__/catalog.test.ts`

**Interfaces:**
- Consumes: `Recipe`, `ITEMS`, `validateCatalog` (Task 2)
- Produces: `RECIPES: readonly Recipe[]`, `getRecipe(id: string): Recipe | undefined` — `src/content/recipes/index.ts`; `BARISTA_PATH: readonly string[]` — `src/content/path.ts`

- [ ] **Step 1: Başarısız testi yaz** (`catalog.test.ts`)

```ts
test("gerçek katalog geçerli", () =>
  expect(validateCatalog({ recipes: RECIPES, items: ITEMS, path: BARISTA_PATH })).toEqual([]));
test("getRecipe", () => {
  expect(getRecipe("latte")?.name).toBe("Latte");
  expect(getRecipe("yok")).toBeUndefined();
});
test("latte iki yöntemli", () =>
  expect(getRecipe("latte")!.methods.map(m => m.id)).toEqual(["makine", "moka"]));
```

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör** — `npx jest catalog` → FAIL

- [ ] **Step 3: Yer tutucu fotoğrafları üret**

800×800, düz `#C68B59` arka plan, ortada `#FFF8F0` daire, PNG. Herhangi bir araçla üretilebilir (örn. Python PIL). Aşama 6'da gerçek WebP'lerle değişecek.

- [ ] **Step 4: Tarifleri yaz** (değerler spec §10.2 gereği standart barista oranlarıdır)

| Tarif | tags | profile (s/sw/m) | difficulty | servingMl | Yöntemler |
|---|---|---|---|---|---|
| `espresso` "Espresso" | `sert` | 3/0/0 | 2 | 36 | `makine` |
| `latte` "Latte" | `sutlu` | 1/1/3 | 2 | 250 | `makine`, `moka` |
| `french-press` "French Press" | `demleme` | 2/0/0 | 1 | 450 | `press` |

Adımlar (her adımın `animation` alanı `ANIMATION_TYPES`/`VESSEL_IDS` içinden):
- **Espresso/makine** (ekipman: espresso-makinesi, kahve-degirmeni, terazi, fincan; malzeme: kahve-cekirdegi "18 g"):
  1. 18 g çekirdeği ince öğüt → `grind/grinder`
  2. Portafiltreye koy, düz ve sıkı bastır (tamp) → `press/machine`
  3. 25–30 saniyede yaklaşık 36 g espresso al → `extract/machine`, `timerSec: 30`, tip: "Çok hızlı akıyorsa daha ince, çok yavaşsa daha kalın öğüt"
- **Latte/makine** (espresso-makinesi, sut-kopurtucu, fincan; kahve-cekirdegi "18 g", sut "200 ml", seker "isteğe göre" optional):
  1. Fincana çift shot (~36 g) espresso al → `extract/machine`, `timerSec: 30`
  2. Sütü 60–65°C'ye ısıtıp ince köpük oluştur → `froth/pitcher`, tip: "Termometre yoksa: sürahi elle tutulamayacak kadar ısınınca dur"
  3. Sütü espressonun ortasından yavaşça dök, köpüğü en sona bırak → `pour/cup`
- **Latte/moka** (moka-pot, sut-kopurtucu, fincan; filtre-kahve "15 g", su "150 ml", sut "200 ml", seker optional):
  1. Alt hazneye valf hizasına kadar sıcak su koy → `pour/moka`
  2. Hazneye kahveyi bastırmadan, düz şekilde doldur → `pour/moka`
  3. Orta ateşte, fokurdama sesi gelene kadar demle → `steam/moka`, `timerSec: 300`
  4. Sütü ısıtıp köpürt → `froth/pitcher`
  5. Kahveyi fincana, ardından sütü dök → `pour/cup`
- **French Press/press** (french-press, su-isiticisi, kahve-degirmeni, terazi; kahve-cekirdegi "30 g", su "450 ml"):
  1. 30 g çekirdeği iri öğüt → `grind/grinder`
  2. Kahveyi presse koy, 93–96°C suyu ekle → `pour/frenchPress`
  3. Karıştır ve kapağı kapat → `stir/frenchPress`
  4. 4 dakika beklet → `timer/frenchPress`, `timerSec: 240`
  5. Pistonu yavaşça bastır ve hemen servis et → `press/frenchPress`, tip: "Bekletirsen acılaşır, hepsini başka bir kaba aktar"

Yöntem `label` değerleri: `makine` → "Espresso makinesiyle", `moka` → "Moka pot ile", `press` → "French Press ile". Açıklamalar tek cümle (örn. Latte: "Yumuşak, sütlü ve kadifemsi köpüklü bir klasik.").

`BARISTA_PATH = ["french-press", "espresso", "latte"]` (spec §10.4 sırasıyla. Diğerleri Aşama 6'da eklenecek.)

- [ ] **Step 5: Çalıştır, geçtiğini gör** — `npm test` → PASS

- [ ] **Step 6: Commit** — `git commit -m "feat: üç örnek tarif ve Barista Yolu"`

---

### Task 4: Etiket filtresi

**Files:**
- Create: `src/domain/filter.ts`
- Test: `src/domain/__tests__/filter.test.ts`

**Interfaces:**
- Consumes: `Recipe`, `TagId`
- Produces: `filterRecipes(recipes: readonly Recipe[], selected: ReadonlySet<TagId>): Recipe[]`. Boş küme verilirse tümünü, aksi halde seçili etiketlerden **en az birini** taşıyanları döndürür, girdi sırasını korur.

- [ ] **Step 1: Başarısız testleri yaz** (sahte tariflerle: A `[sert]`, B `[sutlu]`, C `[tatli, soguk]`)

```ts
expect(filterRecipes(all, new Set())).toEqual([A, B, C]);
expect(filterRecipes(all, new Set(["soguk"]))).toEqual([C]);
expect(filterRecipes(all, new Set(["sert", "tatli"]))).toEqual([A, C]);
expect(filterRecipes(all, new Set(["demleme"]))).toEqual([]);
```

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör** — `npx jest filter` → FAIL
- [ ] **Step 3: Uygula**
- [ ] **Step 4: Çalıştır, geçtiğini gör** — PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: etiket filtresi"`

---

### Task 5: Keşfet ekranı

**Files:**
- Create: `src/ui/ProfileDots.tsx`, `src/ui/RecipeCard.tsx`, `src/ui/TagFilterBar.tsx`
- Modify: `app/(tabs)/index.tsx`, `src/strings/tr.ts`
- Test: `__tests__/kesfet.test.tsx`

**Interfaces:**
- Consumes: `RECIPES`, `filterRecipes`, `colors/spacing/radius`, `tr`
- Produces:
  - `ProfileDots({ label: string; value: Level })`: 3 nokta, `value` kadarı dolu (`colors.espresso`), gerisi boş (`colors.caramel` kontur). `accessibilityLabel` = `` `${label}: ${value}/3` ``
  - `RecipeCard({ recipe: Recipe; onPress: () => void })`: fotoğraf, isim, üç `ProfileDots` (Sertlik/Tatlılık/Sütlülük), zorluk ("Kolay"/"Orta"/"Zor")
  - `TagFilterBar({ selected: ReadonlySet<TagId>; onToggle: (t: TagId) => void })`: yatay kaydırılabilir chip'ler, seçili olan `colors.espresso` dolgulu
  - `tr` eklemeleri: `tr.tags` (Global Constraints'teki adlar), `tr.profile.{strength:"Sertlik", sweetness:"Tatlılık", milkiness:"Sütlülük"}`, `tr.difficulty: {1:"Kolay",2:"Orta",3:"Zor"}`, `tr.kesfet.{title:"Bugün ne içelim?", empty:"Bu filtrelere uyan kahve yok", clearFilters:"Filtreleri temizle"}`

- [ ] **Step 1: Başarısız ekran testlerini yaz**

```tsx
test("tüm kahveler listelenir", ...)            // Espresso, Latte, French Press görünür
test("Demleme filtresi", ...)                    // "Demleme"ye bas → French Press var, Latte yok
test("filtre tekrar basılınca kalkar", ...)      // iki kez bas → üçü de görünür
test("sonuçsuz filtre boş durum gösterir", ...)  // "Soğuk" → "Bu filtrelere uyan kahve yok"; "Filtreleri temizle"ye bas → üçü geri gelir
test("kart Detay'a gider", ...)                  // "Latte"ye bas → expect(screen).toHavePathname("/kahve/latte")
test("profil noktaları erişilebilir", ...)       // getByLabelText("Sertlik: 3/3") (Espresso kartı)
```
`renderRouter("./app")` ile.

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör** — `npx jest kesfet` → FAIL
- [ ] **Step 3: Bileşenleri ve ekranı yaz.** Ekran yerel `useState<Set<TagId>>` tutar ve `FlatList` (2 sütun) kullanır, kart basılınca `router.push(\`/kahve/${id}\`)` çağırır.
- [ ] **Step 4: Çalıştır, geçtiğini gör** — `npm test` → PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: Keşfet ekranı ve etiket filtreleri"`

---

### Task 6: Kahve Detayı ekranı

**Files:**
- Create: `app/kahve/[id]/index.tsx`, `src/ui/MethodSelector.tsx`, `src/ui/RequirementList.tsx`
- Modify: `src/strings/tr.ts`
- Test: `__tests__/detay.test.tsx`

**Interfaces:**
- Consumes: `getRecipe`, `getItem`, `ProfileDots`, `tr`
- Produces:
  - `MethodSelector({ methods: readonly Method[]; selectedId: string; onSelect: (id: string) => void })`: `methods.length < 2` ise `null` döndürür
  - `RequirementList({ method: Method })`: "Ekipman" ve "Malzemeler" başlıkları altında sözlükteki adlar, ekipman satırı yalnızca ad, malzeme satırı `` `${ad} · ${amount}` `` biçiminde, `optional` olanlarda sona `` ` (${tr.detay.optional})` `` eklenir. Porsiyon satırı: `` `${tr.detay.serving}: ${servingMl} ml` ``. Aşama 3'te envanter ✓ işaretleri buraya eklenecek.
  - `tr.detay.{equipment:"Ekipman", ingredients:"Malzemeler", optional:"isteğe bağlı", serving:"Porsiyon", notFound:"Kahve bulunamadı", back:"Geri dön"}`

- [ ] **Step 1: Başarısız ekran testlerini yaz** (`renderRouter("./app", { initialUrl: "/kahve/latte" })`)

```tsx
test("latte detayı", ...)                 // "Latte", açıklama, "Porsiyon: 250 ml", "Orta" görünür
test("yöntem değişimi", ...)              // varsayılan "Espresso makinesiyle"; "Moka pot ile"ye bas → "Moka pot" ve "Öğütülmüş kahve · 15 g" görünür, "Espresso makinesi" görünmez
test("isteğe bağlı etiketi", ...)         // "Şeker · isteğe göre (isteğe bağlı)"
test("tek yöntemde seçici yok", ...)      // /kahve/espresso → "Espresso makinesiyle" seçici butonu yok (queryByRole("button", { name: ... }) null)
test("bilinmeyen id", ...)                // /kahve/yok → "Kahve bulunamadı"; "Geri dön"e bas → toHavePathname("/")
```

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör** — `npx jest detay` → FAIL
- [ ] **Step 3: Ekranı ve bileşenleri yaz.** Seçili yöntem `useState(recipe.methods[0].id)` ile başlar (envantere göre varsayılan Aşama 3'te gelecek). "Yapmaya Başla" butonu bu aşamada **eklenmez** (Aşama 2).
- [ ] **Step 4: Çalıştır, geçtiğini gör** — `npm test` → tüm testler PASS
- [ ] **Step 5: Commit** — `git commit -m "feat: Kahve Detayı ekranı"`

---

### Task 7: Telefonda doğrulama

- [ ] **Step 1: Tip kontrolü** — `npx tsc --noEmit` → hata yok
- [ ] **Step 2: Tüm testler** — `npm test` → hepsi PASS
- [ ] **Step 3: Geliştirme sunucusunu başlat** — `npx expo start --tunnel` (telefon ve bilgisayar farklı ağdaysa `--tunnel`)
- [ ] **Step 4: Kullanıcı kontrolü (Android telefonda Expo Go ile QR okut).** Kontrol listesi:
  - 4 sekme görünüyor, Türkçe karakterler doğru
  - Keşfet'te filtreler çalışıyor, boş durum ve "Filtreleri temizle" çalışıyor
  - Latte → yöntem değişince liste değişiyor; Espresso'da seçici yok
  - Renkler sıcak ve tutarlı, yazılar okunaklı
- [ ] **Step 5: Kullanıcı geri bildirimini al.** Düzeltme gerekiyorsa ayrı commit'lerle yap, ardından Aşama 2 planına geç.
