# Aşama 1b — Çok Dil Altyapısı: Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aşama 1'de yapılan uygulamayı Türkçe ve İngilizce iki dilli hâle getirmek. Dil telefon diline göre seçilecek, Profil'den değiştirilebilecek. Arayüz, sözlük ve 3 tarifin tamamı iki dilli olacak.

**Architecture:** `src/i18n/` küçük ve kütüphanesiz bir katman: dil tipi, ilk dil seçimi, `loc()`, React context (`LanguageProvider` / `useLang()`) ve `expo-sqlite/kv-store` ile kalıcılık. Arayüz metinleri `tr.ts` ve `en.ts` tipli sözlüklerinde duruyor. Tarif ve sözlük verisindeki metin alanları `LocalizedText` oluyor. Doğrulayıcı iki dilin de dolu olduğunu kontrol ediyor.

**Tech Stack:** Aşama 1 ile aynı, ek olarak `expo-localization` ve `expo-sqlite` (ikisi de Expo Go'da çalışır).

**Spec:** `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md` §15 (Çok Dil), §5.1–5.2, §4.4, §2

**Ön koşul:** Aşama 1 tamamlanmış ve `asama-1-iskelet` dalı birleştirilmiş olmalı. Bu planın isimleri Aşama 1'in gerçek kodundan alındı (`src/content/types.ts`, `src/content/items.ts`, `src/strings/tr.ts`). Başlamadan önce Task 6'nın eklediği `tr.detay` anahtarlarının plandaki gibi olduğunu doğrula.

## Global Constraints

- Aşama 1'in tüm kısıtları geçerli (Expo Go, TS strict, palet, id kuralı).
- Diller yalnızca `"tr" | "en"`. Telefon dili `tr` ise Türkçe, **diğer her durumda** (`de`, `ar`, okunamayan dil vb.) İngilizce.
- Kullanıcıya görünen hiçbir metin koda gömülü olmaz. Arayüz metinleri `t` (aktif dilin sözlüğü), veri metinleri `loc()` üzerinden gelir.
- Kalıcılık anahtarı: `"lang"` (`expo-sqlite/kv-store`). Geçersiz veya boş değer okunursa telefon diline göre seçim yapılır.
- Birimler iki dilde de metrik.
- Dil değişimi veriye dokunmaz: id'ler, `path`, katalog yapısı aynı kalır.

## Review Focus

1. **Telefon dili Türkçe veya İngilizce değilse** (örn. Almanca, Arapça) ya da okunamıyorsa uygulama İngilizce açılmalı, çökmemeli. → Task 1
2. **Kalıcılık dosyasında bozuk değer** (`"fr"`, boş metin) varsa yok sayılmalı, telefon diline dönülmeli. → Task 1
3. **Çevirisi unutulmuş bir alan** (`en: ""`) doğrulayıcıda hata vermeli. Aksi halde İngilizce arayüzde boş bir başlık görünür. → Task 2
4. **Dil değişince açık ekranlar anında güncellenmeli.** Profil'de dil değiştirip Keşfet sekmesine dönünce metinler yeni dilde olmalı, uygulamayı yeniden başlatmak gerekmemeli. → Task 3
5. **`en.ts` sözlüğünde eksik anahtar** derlemede yakalanmalı. Testte de `tr` ve `en` sözlüklerinin anahtar kümeleri birebir aynı olmalı, `en` değerlerinin hiçbiri boş olmamalı. → Task 1

---

## Dosya Yapısı

| Dosya | Sorumluluk |
|---|---|
| `src/i18n/lang.ts` | `Lang`, `LocalizedText`, `pickInitialLang`, `parseStoredLang`, `loc` (saf fonksiyonlar) |
| `src/i18n/LanguageProvider.tsx` | Context, `useLang()`, kv-store okuma/yazma |
| `src/strings/en.ts` | İngilizce arayüz sözlüğü |
| `src/strings/index.ts` | `Strings` tipi, `STRINGS: Record<Lang, Strings>` |
| `src/content/types.ts` | Metin alanları `LocalizedText` olur |
| `src/content/items.ts`, `recipes/*.ts` | İki dilli veri |
| `src/content/validate.ts` | İki dil kontrolü |
| `app/_layout.tsx` | `LanguageProvider` sarmalayıcısı |
| `app/(tabs)/profil.tsx` | Dil seçici |

---

### Task 1: Dil çekirdeği ve İngilizce arayüz sözlüğü

**Files:**
- Create: `src/i18n/lang.ts`, `src/i18n/LanguageProvider.tsx`, `src/strings/en.ts`, `src/strings/index.ts`
- Test: `src/i18n/__tests__/lang.test.ts`, `src/strings/__tests__/strings.test.ts`

**Interfaces:**
- Produces:
  - `type Lang = "tr" | "en"`; `type LocalizedText = { tr: string; en: string }` — `src/i18n/lang.ts`
  - `pickInitialLang(deviceLanguageCode: string | null | undefined): Lang`
  - `parseStoredLang(value: string | null | undefined): Lang | null`. Yalnızca `"tr"` ve `"en"` geçerli.
  - `loc(text: LocalizedText, lang: Lang): string`
  - `type Strings`: `typeof tr`'nin derin "genişletilmiş" hâli. Tüm string literal'ler `string` olur, böylece `en` farklı metin taşıyabilir. `STRINGS: Record<Lang, Strings>` — `src/strings/index.ts`
  - `LanguageProvider({ children })` ve `useLang(): { lang: Lang; setLang(l: Lang): void; t: Strings; loc(text: LocalizedText): string }`. Başlangıçta `parseStoredLang(kv "lang") ?? pickInitialLang(getLocales()[0]?.languageCode)` kullanır, `setLang` değeri kv'ye yazar.

- [ ] **Step 1: Bağımlılıkları kur** — `npx expo install expo-localization expo-sqlite`
- [ ] **Step 2: Başarısız testleri yaz**

```ts
// lang.test.ts
expect(pickInitialLang("tr")).toBe("tr");
expect(pickInitialLang("en")).toBe("en");
expect(pickInitialLang("de")).toBe("en");
expect(pickInitialLang(null)).toBe("en");
expect(pickInitialLang(undefined)).toBe("en");
expect(parseStoredLang("en")).toBe("en");
expect(parseStoredLang("fr")).toBeNull();
expect(parseStoredLang("")).toBeNull();
expect(parseStoredLang(null)).toBeNull();
expect(loc({ tr: "Süt", en: "Milk" }, "en")).toBe("Milk");

// strings.test.ts
// derin anahtar yollarını toplayan küçük yardımcıyla:
expect(keyPaths(STRINGS.en)).toEqual(keyPaths(STRINGS.tr));
expect(emptyLeaves(STRINGS.en)).toEqual([]);   // boş metin yok
expect(STRINGS.en.tabs.kesfet).toBe("Discover");
```

- [ ] **Step 3: Çalıştır, başarısız olduğunu gör** — `npx jest src/i18n src/strings` → FAIL
- [ ] **Step 4: Uygula.** `en.ts` metinleri (birebir):

| Anahtar | en |
|---|---|
| tabs | kesfet "Discover", yol "Barista Path", mutfagim "My Kitchen", profil "Profile" |
| common.comingSoon | "Coming soon" |
| tags | sert "Strong & Bold", sutlu "Milky & Smooth", tatli "Sweet", soguk "Iced", demleme "Brewed" |
| profile | strength "Strength", sweetness "Sweetness", milkiness "Milkiness" |
| difficulty | 1 "Easy", 2 "Medium", 3 "Hard" |
| kesfet | title "What shall we drink today?", empty "No coffees match these filters", clearFilters "Clear filters" |
| detay | equipment "Equipment", ingredients "Ingredients", optional "optional", serving "Serving", notFound "Coffee not found", back "Go back" |
| ayarlar (yeni, tr'ye de ekle) | language: tr "Dil" / en "Language", languageNames: { tr: "Türkçe", en: "English" } (iki sözlükte de aynı, her dil kendi adıyla yazılır) |

`LanguageProvider` testlerde kv-store ve `expo-localization` için `jest.mock` ile sahte modül kullanır.

- [ ] **Step 5: Çalıştır, geçtiğini gör** — `npm test` → PASS, `npx tsc --noEmit` → temiz
- [ ] **Step 6: Commit** — `git commit -m "feat(i18n): dil çekirdeği ve İngilizce arayüz sözlüğü"`

---

### Task 2: Veri modelini iki dilli yap

**Files:**
- Modify: `src/content/types.ts`, `src/content/items.ts`, `src/content/recipes/{espresso,latte,french-press}.ts`, `src/content/validate.ts`, ilgili testler
- Test: `src/content/__tests__/validate.test.ts`, `catalog.test.ts`

**Interfaces:**
- Consumes: `LocalizedText` (Task 1)
- Produces: `Recipe.name`, `Recipe.description`, `Method.label`, `ingredients[].amount`, `Step.text`, `Step.tip?`, `Item.name`, `Item.category` alanları `LocalizedText` olur. Diğer alanlar değişmez.

- [ ] **Step 1: Başarısız doğrulayıcı testlerini ekle**

```ts
test("eksik İngilizce metin", ...)  // name: { tr: "Latte", en: "" } → 'recipe latte: missing en text at name'
test("eksik Türkçe metin", ...)     // step text tr "" → 'recipe latte/makine step 1: missing tr text at text'
test("eksik item çevirisi", ...)    // item sut name en "" → 'item sut: missing en text at name'
test("boşluktan ibaret metin", ...) // en: "   " → missing sayılır
```
Mevcut testlerdeki fixture'ları yeni tiplere çevir.

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör** — `npx jest src/content` → FAIL
- [ ] **Step 3: Tipleri, doğrulayıcıyı ve veriyi güncelle**

`items.ts` yardımcıları `ing(id, {tr,en}, {tr,en})` biçimine geçer. Kategoriler: Kahve/Coffee, Süt ürünleri/Dairy, Tatlandırıcılar/Sweeteners, Diğer/Other, Kahve makineleri/Coffee machines, Demleme ekipmanı/Brewing gear, Aksesuarlar/Accessories. Adlar: Coffee beans, Ground coffee, Turkish coffee, Instant coffee, Milk, Cream, Vanilla ice cream, Sugar, Caramel syrup, Vanilla syrup, Chocolate sauce, Water, Ice, Cocoa, Tonic water, Espresso machine, Moka pot, Cezve, V60, Chemex, French press, AeroPress, Milk frother, Coffee grinder, Scale, Kettle, Blender, Hand mixer, Cup, Glass.

Tarifler: Türkçe metinler aynen kalır, İngilizceleri birebir çeviriyle eklenir. Yöntem adları: "With an espresso machine", "With a moka pot", "With a French press". Miktar metinleri: "18 g" gibi sayısal olanlar iki dilde aynı, "isteğe göre" → "to taste".

- [ ] **Step 4: Çalıştır, geçtiğini gör** — `npm test` (katalog testi `[]` döndürmeli), `npx tsc --noEmit`. Bu adımda ekranlar `loc()` kullanmadığı için tsc hata verecek: Task 3'e geçmeden önce ekranlardaki erişimleri geçici olarak `.tr` ile düzelt (Task 3 bunları `loc()` ile değiştirecek).
- [ ] **Step 5: Commit** — `git commit -m "feat(i18n): tarif ve sözlük verisi iki dilli"`

---

### Task 3: Ekranlara dili bağla ve Profil'e dil seçici ekle

**Files:**
- Modify: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app/(tabs)/index.tsx`, `app/(tabs)/profil.tsx`, `app/kahve/[id]/index.tsx`, `src/ui/RecipeCard.tsx`, `src/ui/TagFilterBar.tsx`, `src/ui/RequirementList.tsx`, `src/ui/MethodSelector.tsx`
- Test: `__tests__/i18n-screens.test.tsx` (+ mevcut ekran testleri `LanguageProvider` içinde render edilecek şekilde güncellenir)

**Interfaces:**
- Consumes: `useLang()` (Task 1), `LocalizedText` alanları (Task 2)
- Produces: Profil ekranında `accessibilityRole="radio"` olan iki seçenek: "Türkçe" ve "English". Seçili olan `accessibilityState.checked`.

- [ ] **Step 1: Başarısız testleri yaz** (kv-store ve localization sahte; başlangıç dili test başına ayarlanabilir)

```tsx
test("telefon İngilizceyse sekmeler İngilizce", ...)   // device "en" → "Discover", "My Kitchen"
test("telefon Almancaysa İngilizce", ...)               // device "de" → "Discover"
test("telefon Türkçeyse Türkçe", ...)                  // device "tr" → "Keşfet"
test("Profil'den dil değişimi anında yansır", ...)      // tr başla → Profil → "English" → Keşfet sekmesi → "What shall we drink today?"; kv.setItem("lang","en") çağrıldı
test("kayıtlı dil telefon dilinden önce gelir", ...)    // kv "en", device "tr" → "Discover"
test("Detay İngilizce", ...)                            // en, /kahve/latte → "With a moka pot" seçeneği, "Milk · 200 ml"
```

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör**
- [ ] **Step 3: Uygula.** Tüm `tr.` erişimleri `t.` ile, tüm veri metinleri `loc()` ile değiştirilir. `LanguageProvider` kök `_layout.tsx`'te uygulamayı sarar. Profil ekranı "Yakında" yerine şimdilik sadece dil seçiciyi gösterir (`frontend-design` skill'iyle, temaya uygun).
- [ ] **Step 4: Çalıştır, geçtiğini gör** — `npm test`, `npx tsc --noEmit` temiz. Kodda `tr.` ile doğrudan erişim kalmadığını kontrol et: `grep -rn "from \"@/src/strings/tr\"\|strings/tr\"" app src --include=*.tsx` yalnızca `strings/index.ts` döndürmeli.
- [ ] **Step 5: Commit** — `git commit -m "feat(i18n): ekranlar iki dilli, Profil'de dil seçici"`

---

### Task 4: Telefonda doğrulama

- [ ] **Step 1:** `npm test` ve `npx tsc --noEmit` temiz.
- [ ] **Step 2: Kullanıcı kontrolü (Expo Go):** Kullanıcı Windows'ta `npm install` (yeni paketler için) ve `npx expo start` çalıştırır.
  - Telefon Türkçeyse uygulama Türkçe açılıyor
  - Profil → English → tüm sekmeler, Keşfet, Latte detayı İngilizce
  - Uygulamayı kapatıp açınca İngilizce kalıyor
  - İngilizce metinlerde taşma veya kesilme yok (İngilizce bazen daha uzun)
- [ ] **Step 3:** Geri bildirimi uygula, ardından Aşama 2 planına geç. Aşama 2'den itibaren tüm yeni metinler baştan iki dilli yazılır.
