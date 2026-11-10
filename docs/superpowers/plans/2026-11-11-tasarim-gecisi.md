# Tasarım Geçişi "Bar Tezgâhı" — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Arayüze "bar tezgâhı" görsel kimliğini vermek: açık ve koyu palet, Sistem / Açık / Koyu görünüm seçimi, Big Shoulders Display + Instrument Sans yazı tipleri. Kapsam Keşfet, Detay, Profil, sekme çubuğu ve "Yakında" ekranlarının yeniden tasarımı. Ekran davranışı değişmez.

**Architecture:** `src/theme/` katmanı, `src/i18n/` kalıbını izler. Saf mod mantığı, palet ve yazı ölçeği bu katmanda durur. `ThemeProvider` kv-store'dan senkron okur, sistem temasını izler ve `useTheme()` kancasını sunar. Bileşenler stillerini `makeStyles` ile temadan üretir. Kök düzen sırasıyla yazı tiplerini yükler, açılış ekranını tutar ve sağlayıcıları sarar.

**Tech Stack:** Expo SDK 58 (Expo Go), TypeScript strict, Expo Router, Jest (`jest-expo`), `@testing-library/react-native`. Yeni paketler: `@expo-google-fonts/big-shoulders-display` ve `@expo-google-fonts/instrument-sans`. `expo-font`, `expo-splash-screen`, `expo-status-bar` ve `react-native-safe-area-context` zaten kurulu.

**Spec:** `docs/superpowers/specs/2026-11-11-tasarim-gecisi-design.md` (onaylı). Ana spec: `docs/superpowers/specs/2026-11-10-barista-rehberi-design.md`.

## Global Constraints

- Aşama 1 ve 1b'nin bütün kısıtları geçerlidir: Expo Go (native modül yok), TS strict, `colors` testle kilitli ve değişmez, id kuralı.
- Kullanıcıya görünen hiçbir metin koda gömülü olmaz. Arayüz metni `useLang().t` ile, veri metni `useLang().loc()` ile gelir. Her yeni metin `tr.ts` ve `en.ts` dosyalarına birlikte eklenir (anahtar eşitliği testi var). Birim sembolleri (g, ml, °C) çevrilmez.
- Renkler yalnızca `useTheme().c` (`Palette`) üzerinden kullanılır. `app/` ve `src/` altındaki `.tsx` dosyalarında hex renk yazılmaz.
- Palet değerleri spec §3.2'deki tablodan birebir alınır. Kontrast kuralları spec §3.2'deki gibidir:
  - `text` ve `textMuted`, `bg` ve `surface` üzerinde en az 4,5:1;
  - `number`, `bg` ve `surface` üzerinde en az 3:1;
  - `onSelected`, `selected` üzerinde en az 4,5:1;
  - `meterFill`, `track` üzerinde en az 3:1.
- Yazı ölçeği spec §3.3'teki tablodan birebir alınır. Büyük harfli etiket kullanılmaz. Orta nokta (·) ile birleştirilmiş görünür metin kullanılmaz.
- Kenarlık ve gölge kullanılmaz. Tek istisna, Detay geri butonundaki `elevation: 2`. Köşe değerleri: kart 20, fotoğraf 14, liste 16, çip ve anahtar 999.
- Basılabilir öğelerde basılıyken `opacity: 0.85` ve `android_ripple` kullanılır.
- Kv anahtarı `"theme"` olur. Geçerli değerler `"system" | "light" | "dark"`, varsayılan `"system"`.
- Mevcut ekran testleri Türkçe metin bekliyorsa `setDeviceLanguage("tr")` çağırır (AGENTS.md).

## Review Focus

1. **Bozuk ya da okunamayan tema kaydı.** `"fr"`, `""` gibi bir değer ya da kv okuma hatası olursa uygulama çökmez ve `system` moduna düşer. → Task 1
2. **Sistem teması uygulama açıkken değişirse** ve mod `system` ise uygulama hemen güncellenir. Mod `light` ya da `dark` ise değişmez. → Task 1
3. **Yazı tipi yüklenemezse** uygulama açılır (sistem yazı tipiyle), boş ekranda takılmaz. → Task 2
4. **Koyu temada okunaksız metin.** Kodda hex renk kalırsa, o renk temaya uymayan sabit bir renk demektir. Testle ve grep ile doğrulanır. → Task 1, Task 5
5. **Dil ve tema birbirini sıfırlamamalı.** Profil'de dil değişince tema seçimi, tema değişince dil seçimi korunur. → Task 5

---

## Dosya Yapısı

| Dosya | Sorumluluk |
|---|---|
| `src/theme/themeMode.ts` | `ThemeMode`, `Scheme`, `parseStoredThemeMode`, `resolveScheme` (saf) |
| `src/theme/palette.ts` | `Palette`, `PALETTES` |
| `src/theme/typography.ts` | `FONTS`, `Typography`, `TYPE` |
| `src/theme/systemScheme.ts` | `useSystemScheme()`: RN `useColorScheme` sarmalayıcısı (testte taklit edilir) |
| `src/theme/ThemeProvider.tsx` | Context, `useTheme()`, `makeStyles()`, kv okuma ve yazma |
| `src/test-utils/themeMocks.ts` | Sistem teması taklidi (`setSystemScheme`), sıfırlama |
| `src/test-utils/i18nMocks.ts` | kv durumu paylaşılır: `setStoredTheme`, `getStoredTheme` eklenir |
| `app/_layout.tsx` | Yazı tipleri, açılış ekranı, RTL kapatma, `ThemeProvider`, StatusBar |
| `app/(tabs)/_layout.tsx` | Sekme çubuğu |
| `src/ui/ProfileMeter.tsx` | `ProfileDots`'un yerine gelen etiketli 3 bölmeli gösterge |
| `src/ui/RecipeCard.tsx`, `TagFilterBar.tsx`, `app/(tabs)/index.tsx` | Keşfet |
| `app/kahve/[id]/index.tsx`, `src/ui/MethodSelector.tsx`, `src/ui/RequirementList.tsx` | Detay |
| `src/ui/Segmented.tsx` | Profil'deki radio anahtarı (dil ve görünüm) |
| `src/ui/ComingSoon.tsx` | "Yakında" boş durumu |
| `app/(tabs)/profil.tsx`, `yol.tsx`, `mutfagim.tsx` | Profil ve "Yakında" ekranları |
| `src/ui/theme.ts` | Yalnızca `colors`, `spacing`, `radius` kalır (Task 5'te `mutedText` ve `typography` silinir) |

---

### Task 1: Tema çekirdeği

**Files:**
- Create: `src/theme/themeMode.ts`, `src/theme/palette.ts`, `src/theme/typography.ts`, `src/theme/systemScheme.ts`, `src/theme/ThemeProvider.tsx`, `src/test-utils/themeMocks.ts`
- Modify: `src/test-utils/i18nMocks.ts`, `jest.setup.ts`, `jest.setup.after.ts`, `package.json` (bağımlılıklar + jest `moduleNameMapper` `\.ttf$`)
- Test: `src/theme/__tests__/themeMode.test.ts`, `src/theme/__tests__/palette.test.ts`, `src/theme/__tests__/ThemeProvider.test.tsx`

**Interfaces:**
- Produces:
  - `type ThemeMode = "system" | "light" | "dark"`, `type Scheme = "light" | "dark"`
  - `parseStoredThemeMode(value: string | null | undefined): ThemeMode | null`
  - `resolveScheme(mode: ThemeMode, system: "light" | "dark" | null | undefined): Scheme`
  - `interface Palette { bg; surface; text; textMuted; number; track; divider; selected; onSelected; meterFill; accent: string }`, `PALETTES: Record<Scheme, Palette>`. Değerler spec §3.2'deki gibidir. `meterFill` açıkta `#3B2418`, koyuda `#FFF8F0` olur.
  - `FONTS = { display: "BigShouldersDisplay_900Black", unit: "BigShouldersDisplay_700Bold", regular: "InstrumentSans_400Regular", medium: "InstrumentSans_500Medium", semibold: "InstrumentSans_600SemiBold" }`
  - `TYPE: Typography`. Anahtarlar `display` (44/40), `displaySmall` (28/26), `hero` (52/46), `number` (32/30), `numberSmall` (28/26), `unit` (16/16), `cardTitle` (16/20), `body` (15/22), `label` (13/18), `caption` (12/16). Her biri `{ fontFamily, fontSize, lineHeight }` taşır. Aile eşleşmesi spec §3.3'teki gibidir. `fontWeight` kullanılmaz: ağırlık aile adında.
  - `useSystemScheme(): "light" | "dark" | null`
  - `ThemeProvider({ children })`, `useTheme(): { mode: ThemeMode; setMode(m: ThemeMode): void; scheme: Scheme; c: Palette; type: Typography }`. Sağlayıcı dışında çağrılırsa `"useTheme must be used inside <ThemeProvider>"` hatasını fırlatır.
  - `makeStyles<T extends StyleSheet.NamedStyles<T>>(factory: (t: { c: Palette; type: Typography }) => T): () => T`. Dönen kanca `scheme` değişince yeniden hesaplar (`useMemo`).
  - Test yardımcıları:
    - `i18nMocks`: `setStoredTheme(v: string | null)`, `getStoredTheme(): string | null`. Aynı kv durumunu kullanır.
    - `themeMocks`: `setSystemScheme(s: "light" | "dark" | null)` (varsayılan `"light"`), `resetThemeMocks()`.
    - `src/theme/systemScheme` taklidi abone olunabilir bir depo olur: `act(() => setSystemScheme("dark"))` yeniden render tetikler.

- [ ] **Step 1: Bağımlılıkları kur.** `$HOME/build` içinde `npx expo install @expo-google-fonts/big-shoulders-display @expo-google-fonts/instrument-sans` çalıştır. `package.json` ve `package-lock.json` dosyalarını repoya kopyala.
- [ ] **Step 2: Başarısız testleri yaz**

```ts
// themeMode.test.ts
expect(parseStoredThemeMode("dark")).toBe("dark");
expect(parseStoredThemeMode("system")).toBe("system");
expect(parseStoredThemeMode("fr")).toBeNull();
expect(parseStoredThemeMode("")).toBeNull();
expect(parseStoredThemeMode(null)).toBeNull();
expect(resolveScheme("system", "dark")).toBe("dark");
expect(resolveScheme("system", null)).toBe("light");
expect(resolveScheme("light", "dark")).toBe("light");
expect(resolveScheme("dark", "light")).toBe("dark");

// palette.test.ts — her iki şema için (test.each(["light","dark"]))
expect(contrast(p.text, p.bg)).toBeGreaterThanOrEqual(4.5);      // + surface
expect(contrast(p.textMuted, p.bg)).toBeGreaterThanOrEqual(4.5); // + surface
expect(contrast(p.number, p.bg)).toBeGreaterThanOrEqual(3);      // + surface
expect(contrast(p.onSelected, p.selected)).toBeGreaterThanOrEqual(4.5);
expect(contrast(p.meterFill, p.track)).toBeGreaterThanOrEqual(3);
expect(PALETTES.light.bg).toBe(colors.cream);  // açık palet kilitli renklerden kurulur
expect(PALETTES.light.text).toBe(colors.espresso);

// ThemeProvider.test.tsx (renderHook + wrapper)
// "kayıt yoksa sistem temasını izler": setSystemScheme("dark") → scheme "dark", mode "system"
// "kayıtlı mod sistemin önüne geçer": setStoredTheme("light"), setSystemScheme("dark") → scheme "light"
// "geçersiz kayıt sistem'e düşer": setStoredTheme("fr") → mode "system"
// "kv okuma hatası çökmez": setKvReadThrows(true) → mode "system"
// "setMode kv'ye yazar": setMode("dark") → getStoredTheme() === "dark", c === PALETTES.dark
// "kv yazma hatası çökmez": setKvWriteThrows(true); setMode("dark") → scheme "dark"
// "sistem değişince güncellenir": mode system; act(() => setSystemScheme("dark")) → scheme "dark"
// "sabit modda sistem değişimi yok sayılır": setStoredTheme("light"); act(() => setSystemScheme("dark")) → scheme "light"
// "sağlayıcı dışında hata": expect(() => renderHook(() => useTheme())).toThrow("useTheme must be used inside <ThemeProvider>")
```
`contrast(a, b)` test içinde WCAG göreli parlaklık formülüyle yazılır. Mevcut `src/ui/__tests__/contrast.test.ts` dosyasındaki yardımcı taşınabilir.

- [ ] **Step 3: Çalıştır, başarısız olduğunu gör.** `npx jest src/theme` → FAIL (modül bulunamadı)
- [ ] **Step 4: Uygula.**
  - `ThemeProvider`, `LanguageProvider`'ın okuma, yazma ve hata kalıbını birebir izler: kv okuma ve yazma ayrı `try/catch` içinde, `useMemo` değer.
  - `jest.setup.ts` dosyasına şu taklitler eklenir:
    - `src/theme/systemScheme` (themeMocks deposu)
    - `expo-font` (`useFonts: () => [true, null]`, `isLoaded: () => true`)
    - `expo-splash-screen` (`preventAutoHideAsync`, `hideAsync` → `Promise.resolve()`)
  - `jest.setup.after.ts` her testten önce `resetThemeMocks` çağırır.
  - `.ttf` için `moduleNameMapper` mevcut `fileStub` dosyasına yönlenir.
- [ ] **Step 5: Çalıştır, geçtiğini gör.** `npm test` → hepsi PASS (83 eski + yeni), `npx tsc --noEmit` temiz.
- [ ] **Step 6: Commit.** `git commit -m "feat(theme): tema çekirdeği, paletler ve yazı ölçeği"`

---

### Task 2: Kök düzen ve sekme çubuğu

**Files:**
- Modify: `app/_layout.tsx`, `app/(tabs)/_layout.tsx`, `app.json`
- Test: `__tests__/root-layout.test.tsx`, `__tests__/tabs.test.tsx` (mevcut, korunur)

**Interfaces:**
- Consumes: `ThemeProvider`, `useTheme`, `FONTS`, `TYPE` (Task 1). Yazı tipi nesneleri paketlerden gelir: `BigShouldersDisplay_900Black`, `BigShouldersDisplay_700Bold`, `InstrumentSans_400Regular`, `InstrumentSans_500Medium`, `InstrumentSans_600SemiBold`.
- Produces: Uygulamanın tamamı `LanguageProvider > ThemeProvider` içinde render edilir. Sonraki görevler `useTheme()`'i her ekranda çağırabilir.

- [ ] **Step 1: Başarısız testleri yaz** (`root-layout.test.tsx`)

```tsx
test("koyu sistem temasında sekme çubuğu koyu yüzey rengini kullanır", ...)
// setSystemScheme("dark"); renderRouter("./app") → sekme çubuğu (testID "tab-bar" ya da tabBarStyle) backgroundColor === PALETTES.dark.surface
test("yazı tipi yüklenemezse uygulama yine açılır", ...)
// jest.mocked(useFonts).mockReturnValueOnce([false, new Error("x")]) → "Keşfet" sekmesi görünür (setDeviceLanguage("tr"))
test("aktif sekme etiketi yazı tipi semibold", ...)
// "Keşfet" etiketinin style fontFamily === FONTS.semibold
```

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.** `npx jest root-layout` → FAIL
- [ ] **Step 3: Uygula.**
  - `app/_layout.tsx`:
    - Modül düzeyinde `SplashScreen.preventAutoHideAsync()`, `I18nManager.allowRTL(false)` ve `I18nManager.forceRTL(false)` çağrılır.
    - `useFonts` beş yazı tipiyle çağrılır. `loaded || error` olunca `SplashScreen.hideAsync()` çağrılır. İkisi de yoksa `null` döner.
    - Sarma sırası: `LanguageProvider > ThemeProvider > ThemedStack`. `ThemedStack`, `useTheme` ile `contentStyle.backgroundColor = c.bg` ayarlar ve `<StatusBar style={scheme === "dark" ? "light" : "dark"} />` render eder.
  - `app.json` plugins içinde `"expo-localization"` girdisi `["expo-localization", { "supportsRTL": false }]` olur.
  - Sekme çubuğu spec §4.4'e uyar:
    - `tabBarStyle`: `c.surface`, `borderTopWidth: 0`, `elevation: 0`.
    - Aktif `c.text`, pasif `c.textMuted`. İkon `focused ? dolu : outline`, renk parametresiyle.
    - `tabBarLabelStyle`: `TYPE.caption`. Aktif etiket `FONTS.semibold`.
- [ ] **Step 4: Çalıştır, geçtiğini gör.** `npm test` → PASS, `tsc` temiz.
- [ ] **Step 5: Commit.** `git commit -m "feat(theme): kök düzen, yazı tipleri, RTL kapalı, sekme çubuğu"`

---

### Task 3: Keşfet

**Files:**
- Create: `src/ui/ProfileMeter.tsx`
- Delete: `src/ui/ProfileDots.tsx`
- Modify: `src/ui/RecipeCard.tsx`, `src/ui/TagFilterBar.tsx`, `app/(tabs)/index.tsx`
- Test: `__tests__/kesfet.test.tsx` (mevcut 6 test korunur), `__tests__/kesfet-tema.test.tsx`

**Interfaces:**
- Consumes: `useTheme`, `makeStyles`, `TYPE` (Task 1).
- Produces: `ProfileMeter({ label: string; value: Level })`. Etiket ve 3 bölme gösterir. Dolu bölme `c.meterFill`, boş bölme `c.track` olur. `accessible`, `accessibilityLabel` = `` `${label}: ${value}/3` `` (değişmez). Task 4 bunu Detay'da kullanır.

- [ ] **Step 1: Başarısız testleri yaz** (`kesfet-tema.test.tsx`, `setDeviceLanguage("tr")`)

```tsx
test("kart porsiyonu iri rakamla gösterir", ...)   // getByText("250") ve aynı kartta "ml"
test("koyu temada liste zemini koyu", ...)         // setSystemScheme("dark") → testID "kesfet-liste" düzleştirilmiş style backgroundColor === PALETTES.dark.bg
test("seçili çip seçili renkleri kullanır", ...)   // "Demleme"ye bas → çipin backgroundColor === PALETTES.light.selected
```

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: Uygula.** Spec §4.1 ve §3.4'teki her ayrıntı uygulanır:
  - başlık `TYPE.display`;
  - çipler `surface` / `selected`;
  - kartta dikdörtgen fotoğraf (köşe 14, yükseklik 110), `cardTitle` ad, `caption` zorluk (`textMuted`), `number` + `unit` porsiyon (`c.number`), 3 `ProfileMeter`;
  - boş durum `displaySmall` ve `selected` buton.

  Tek kalan kartın yarım genişliği korunur. `FlatList` `style.backgroundColor = c.bg` olur.
- [ ] **Step 4: Çalıştır, geçtiğini gör.** `npm test`, `tsc`.
- [ ] **Step 5: Commit.** `git commit -m "feat(design): Keşfet bar tezgâhı"`

---

### Task 4: Kahve Detayı

**Files:**
- Modify: `app/kahve/[id]/index.tsx`, `src/ui/MethodSelector.tsx`, `src/ui/RequirementList.tsx`, `src/strings/tr.ts`, `src/strings/en.ts`
- Test: `__tests__/detay.test.tsx` ("isteğe bağlı etiketi" testi değişir), `__tests__/safe-area.test.tsx` (Detay testi değişir), `__tests__/i18n-screens.test.tsx` ("Detay İngilizce" testi değişir)

**Interfaces:**
- Consumes: `ProfileMeter` (Task 3), `useTheme`, `makeStyles`, `TYPE`.
- Produces: `t.detay.servingUnit` ("ml porsiyon" / "ml serving") ve `t.detay.difficulty` ("zorluk" / "difficulty").

- [ ] **Step 1: Testleri güncelle ve yenilerini yaz** (`setDeviceLanguage("tr")`)

```tsx
// detay.test.tsx — "isteğe bağlı etiketi" yerine:
test("isteğe bağlı malzeme yalnızca ad ve miktar gösterir", ...)
// getByText("Şeker"), getByText("isteğe göre"), queryByText(/isteğe bağlı/) === null,
// getByLabelText("Şeker, isteğe göre, isteğe bağlı")
test("zorunlu malzemenin ekran okuyucu etiketi ad ve miktar", ...)  // getByLabelText("Süt, 200 ml")
test("porsiyon ve zorluk iri rakamla", ...)  // getByText("250"), getByText("ml porsiyon"), getByText("Orta"), getByText("zorluk")
// safe-area.test.tsx — Detay testi yerine:
test("Detay fotoğrafı ekranın üstünden başlar, geri butonu durum çubuğunun altında", ...)
// insets.top 40: testID "detay-kaydirma" contentContainerStyle paddingTop 0; geri butonu style top >= 40
// i18n-screens.test.tsx "Detay İngilizce": "Milk · 200 ml" yerine getByText("Milk") ve getByText("200 ml")
```

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: Uygula.** Spec §4.2'ye göre:
  - fotoğraf kenardan kenara (yükseklik 280, köşe yok);
  - ekran odaklıyken `<StatusBar style="light" />`;
  - geri butonu fotoğrafın üstünde mutlak konumda, `top: insets.top + spacing.sm`, 44'lük daire, `c.surface`, `elevation: 2`, basma geri bildirimi;
  - `hero` ad, `body` açıklama (`textMuted`), iki istatistik (`numberSmall` + `label`), 3 `ProfileMeter`;
  - yöntem anahtarı (`button` + `selected` rolleri korunur);
  - `surface` liste blokları ve `divider` satırlar.

  Malzeme satırının ekran okuyucu etiketleri spec §4.2'deki gibidir. "Kahve bulunamadı" durumunda `displaySmall` ve `selected` buton kullanılır.
- [ ] **Step 4: Çalıştır, geçtiğini gör.** `npm test`, `tsc`.
- [ ] **Step 5: Commit.** `git commit -m "feat(design): Kahve Detayı bar tezgâhı"`

---

### Task 5: Profil, "Yakında" ekranları ve temizlik

**Files:**
- Create: `src/ui/Segmented.tsx`, `src/ui/ComingSoon.tsx`
- Modify: `app/(tabs)/profil.tsx`, `app/(tabs)/yol.tsx`, `app/(tabs)/mutfagim.tsx`, `src/strings/tr.ts`, `src/strings/en.ts`, `src/ui/theme.ts`
- Delete: `src/ui/__tests__/contrast.test.ts` (kapsamı `palette.test.ts`'e geçti)
- Test: `__tests__/profil-tema.test.tsx`, `__tests__/yakinda.test.tsx`, `__tests__/i18n-screens.test.tsx` (mevcut, korunur)

**Interfaces:**
- Consumes: `useTheme` (`mode`, `setMode`), `useLang`.
- Produces:
  - `Segmented<T extends string>({ label: string; options: readonly { value: T; text: string }[]; value: T; onChange(v: T): void })`. Kapsayıcının rolü `radiogroup`, `accessibilityLabel={label}` taşır. Seçenekler `radio`, `accessibilityState.checked` ve `accessibilityLabel={text}` taşır.
  - `ComingSoon({ title: string; heading: string; body: string; icon: "map-outline" | "basket-outline" })`.
  - Yeni metinler spec §5.4'teki tablodan birebir alınır: `ayarlar.theme`, `ayarlar.themeNames.{system,light,dark}`, `yol.{title,comingTitle,comingBody}`, `mutfagim.{title,comingTitle,comingBody}`. `common.comingSoon` silinir.

- [ ] **Step 1: Başarısız testleri yaz**

```tsx
// profil-tema.test.tsx (setDeviceLanguage("tr"))
test("Koyu seçilince uygulama koyuya geçer ve kaydedilir", ...)
// Profil sekmesi → radio "Koyu" bas → checked true; getStoredTheme() === "dark"; Keşfet sekmesi → "kesfet-liste" backgroundColor === PALETTES.dark.bg
test("görünüm seçenekleri radio rolünde", ...)  // getAllByRole("radio") içinde "Sistem","Açık","Koyu"; başlangıçta "Sistem" checked
test("dil değişimi temayı, tema değişimi dili sıfırlamaz", ...)
// "Koyu" bas → "English" bas → "Dark" checked kalır ve "Profile" sekme etiketi görünür
// yakinda.test.tsx
test.each([["tr","Barista Yolu yakında","Mutfağım yakında"],["en","Barista Path is coming soon","My Kitchen is coming soon"]])(
  "Yakında ekranları %s", ...)  // ilgili sekmeye git → heading ve body metni görünür
```

- [ ] **Step 2: Çalıştır, başarısız olduğunu gör.**
- [ ] **Step 3: Uygula.** Profil ve "Yakında" ekranlarını spec §4.3 ve §4.5'e göre yap. Dil anahtarı `Segmented` ile yapılır ve davranışı değişmez. Ardından:
  - `src/ui/theme.ts` dosyasından `mutedText` ve `typography` silinir. Bu dosyaya başka bir dosyanın bağımlılığı kalmamalı.
  - `contrast.test.ts` silinir.
- [ ] **Step 4: Çalıştır, geçtiğini gör.**
  - `npm test` ve `tsc` temiz.
  - `grep -rnE "#[0-9A-Fa-f]{6}" app src --include=*.tsx` boş döner.
  - `grep -rn "mutedText\|ProfileDots\|comingSoon" app src` boş döner.
- [ ] **Step 5: Commit.** `git commit -m "feat(design): Profil görünüm ayarı ve Yakında ekranları"`

---

### Task 6: Telefonda doğrulama

- [ ] **Step 1:** `npx tsc --noEmit` temiz. `npx jest --no-cache` (soğuk) ve `npm test` (sıcak) hepsi PASS. `$HOME/build` ile repo izlenen dosyalarda bayt bayt aynı. `package-lock.json` commit'li.
- [ ] **Step 2: Kullanıcı kontrolü (Expo Go).** Kullanıcı Windows'ta `npm install` (yeni yazı tipi paketleri) ve `npx expo start` çalıştırır, ardından spec §8'deki listeyi kontrol eder:
  - iki tema × iki dil, bütün ekranlar okunaklı;
  - "Sistem" modu telefonun temasını anında izliyor, "Açık" ve "Koyu" modları sabit kalıyor, seçim yeniden açılışta korunuyor;
  - Big Shoulders'ta Türkçe karakterler (ç, ğ, ı, İ, ö, ş, ü) doğru;
  - Detay fotoğrafı durum çubuğunun altına uzanıyor, geri butonu basılınca tepki veriyor;
  - uzun İngilizce etiketlerde taşma yok.
- [ ] **Step 3:** Geri bildirim ayrı commit'lerle uygulanır. Ardından Aşama 2 planına geçilir.
