# Favoriler Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Detay'da kalp düğmesiyle favori ekleme/çıkarma; Keşfet'te "Favorilerin" ve "En sık yaptıkların" şeritleri.

**Architecture:** Favoriler `UserState.favorites` (`{ ids, updatedAt }`, `user-state` v5). Saf mantık `src/domain/favorites.ts`; depo yalnızca çağırır. Sık yapılanlar "Yaptım!" kayıtlarından hesaplanır, kayıt dizisi başına bir kez (`progressOf` önbelleği). Şerit kartı `RecipeStrip`'in genel `note` alanını kullanır.

**Tech Stack:** Expo SDK 58, TypeScript, Zustand, Expo Router, Jest.

**Spec:** `docs/superpowers/specs/2026-11-15-favoriler-design.md`

## Global Constraints

- Dal: `favoriler`. Dosyalar adıyla eklenir.
- Metinler `tr.ts` + `en.ts`; ekran okuyucu metinleri de string'lerde (sabit birleştirme yok).
- Testler PowerShell'de `Set-Location 'C:\Users\acer\Desktop\barista-rehberi'` sonra `npx jest`. Bitirmeden `npx tsc --noEmit` ve tam suite.
- Ekran testlerinde depo render'dan önce `act` olmadan doldurulur. Ekran testleri `en` varsayılan; Türkçe beklenen testte `setDeviceLanguage("tr")`.

## Review Focus

1. **Eski kayıt (v4, `favorites` yok):** boş favorilerle okunur, diğer bölümler korunur. → Task 1.
2. **Bozuk favori listesi** (dizi değil, sayı/boş metin içerir, tekrar): yalnızca o bölüm düzelir/boşalır. → Task 1.
3. **Katalogda olmayan favori ya da kayıt:** saklanır, şeritte görünmez; sık yapılanlarda sayılmaz. → Task 1 + 2.
4. **Okuma hatasından sonra favori değişikliği:** kayıttaki favoriler kaybolmaz (`unionUserStates`). → Task 1.
5. **Eşit sayı:** son yapılan önce; 5'ten fazla tarif varsa ilk 5. → Task 1.

---

### Task 1: Veri, birleştirme, depo

**Files:**
- Create: `src/domain/favorites.ts`, `src/domain/__tests__/favorites.test.ts`
- Modify: `src/domain/userState.ts` (`Favorites`, `UserState.favorites`, `EMPTY_USER_STATE`, parse, serialize, `VERSION = 5`), `src/domain/merge.ts` (merge + union), `src/domain/progress.ts` (`Progress.mostMade`), `src/store/userStore.ts` (`toggleFavorite`, abonelikte favoriler)
- Test: `src/domain/__tests__/userState.test.ts`, `merge.test.ts`, `progress.test.ts`, `src/store/__tests__/userStore.test.ts`

**Interfaces (Produces):**
- `type Favorites = { ids: string[]; updatedAt: number }`
- `toggleFavorite(fav: Favorites, recipeId: string, now: number): Favorites` — yoksa sona ekler, varsa çıkarır.
- `mostMade(completions: readonly Completion[], limit = 5): { recipeId: string; count: number }[]` — katalogdaki tarifler; sayı azalan, eşitse son `at` azalan, eşitse `recipeId`.
- `Progress.mostMade` (ilk 5).
- `useUserStore.getState().toggleFavorite(recipeId)`.

- [ ] Dal aç: `git checkout -b favoriler`.
- [ ] Failing testler:
  - `favorites.test.ts`: ekle/çıkar, `updatedAt` güncellenir; `mostMade` sıralama (sayı, eşitlikte son yapılan, ilk 5), katalogda olmayan sayılmaz, boş kayıt → `[]`.
  - `userState.test.ts`: v5 gidiş-dönüş favorilerle; v4 kayıt boş favorilerle (diğer bölümler korunur); bozuk favoriler (`"x"`, `[1, "", "latte", "latte"]`) → yalnızca geçerli tekil metinler; `{ v: 6 }` tanınmaz.
  - `merge.test.ts`: `mergeUserStates` favorilerde `updatedAt` büyük olan; `unionUserStates` kayıttaki favorileri korur, yenileri ekler.
  - `userStore.test.ts`: `toggleFavorite` ekler ve (toplu yazımla) kaydeder.
  - Mevcut `UserState` sabitleri (`VALID` vb.) `favorites` alanıyla güncellenir.
- [ ] RED gör → uygula → GREEN → tam suite → commit `feat: favoriler kaydı ve en sık yapılanlar hesabı (user-state v5)`.

---

### Task 2: Detay kalp düğmesi ve Keşfet şeritleri

**Files:**
- Modify: `src/strings/tr.ts`, `src/strings/en.ts`, `src/ui/RecipeStrip.tsx` (`missing` → `note`, isteğe bağlı `noteA11y`), `app/(tabs)/index.tsx`, `app/kahve/[id]/index.tsx`
- Test: `__tests__/kesfet-favoriler.test.tsx` (yeni), `__tests__/detay.test.tsx`, `__tests__/kesfet-mutfak.test.tsx` (etiket aynı kalır)

**Metinler:**
- `kesfet.favoritesTitle`: "Favorilerin" / "Your favorites"
- `kesfet.mostMadeTitle`: "En sık yaptıkların" / "Your most made"
- `kesfet.madeCount`: "×{n}" (iki dilde)
- `kesfet.madeCountA11y`: `{ one: "{n} kez yapıldı", other: "{n} kez yapıldı" }` / `{ one: "made once", other: "made {n} times" }`
- `detay.favoriteAdd`: "Favorilere ekle" / "Add to favorites"; `detay.favoriteRemove`: "Favorilerden çıkar" / "Remove from favorites"

- [ ] Failing testler:
  - Keşfet: favori yokken ve kayıt yokken iki şerit de yok; favori latte ile "Your favorites" şeridinde Latte; iki favoride son eklenen önce; katalogda olmayan favori görünmez; 3 latte + 1 espresso kaydıyla "Your most made" şeridinde Latte "×3" ve ekran okuyucu "Latte, made 3 times", Espresso "made once"; mutfak boşken de şeritler görünür (tanıtım bloğuyla birlikte).
  - Detay: kalp düğmesi "Add to favorites" → basınca "Remove from favorites", `accessibilityState.selected` true, depoda favori; tekrar basınca çıkar.
- [ ] RED → uygula:
  - `RecipeStrip`: entries `{ recipe; note?: string; noteA11y?: string }`; etiket `name, noteA11y ?? note`.
  - Keşfet: `favorites` ve `useProgress().mostMade` → iki şerit (memo'lu entries), sıra spec'teki gibi; boşsa çizilmez.
  - Detay: geri düğmesiyle aynı biçimde sağ üstte kalp (`heart` / `heart-outline`), `accessibilityRole="button"`, `accessibilityState={{ selected }}`.
- [ ] GREEN → tsc + tam suite → commit `feat: Detay'da favori düğmesi, Keşfet'te favoriler ve en sık yapılanlar`.

## İş sonu

Bağımsız alt ajan dal incelemesi, `code-review`, `security-review`; bulgular test önce. DEVAM-NOTU güncellenir. Kullanıcı telefonda doğrulayınca birleştirme ve gönderim.
