import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, Keyboard, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getItem } from "@/content/items";
import { getRecipe, RECIPES } from "@/content/recipes";
import type { Category, Recipe, TagId } from "@/content/types";
import { isMakeable, oneMissing } from "@/domain/availability";
import { defaultSteps } from "@/domain/steps";
import { filterRecipes, shownCategories, tagsOf } from "@/domain/filter";
import { searchRecipes } from "@/domain/search";
import { useLang } from "@/i18n/LanguageProvider";
import { useProgress } from "@/store/useProgress";
import { useUserStore } from "@/store/userStore";
import { useVisibleInventoryIds } from "@/store/visible";
import { format } from "@/strings/format";
import { makeStyles } from "@/theme/ThemeProvider";
import { KitchenIntro } from "@/ui/KitchenIntro";
import { RecipeCard } from "@/ui/RecipeCard";
import { RecipeStrip } from "@/ui/RecipeStrip";
import { SearchBox } from "@/ui/SearchBox";
import { Segmented } from "@/ui/Segmented";
import { TagFilterBar } from "@/ui/TagFilterBar";
import { useOpenOnce } from "@/ui/useOpenOnce";
import { spacing } from "@/ui/theme";

// Katalog sabit: sekmeler bir kez hesaplanır.
const SHOWN_CATEGORIES = shownCategories(RECIPES);

export default function KesfetScreen() {
  const { t, loc } = useLang();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<ReadonlySet<TagId>>(new Set());
  const [query, setQuery] = useState("");
  // Kahveler | Diğerleri: açılışta Kahveler. Kart listesi, çipler ve mutfak şeritleri sekmeye uyar;
  // favoriler ve sık yapılanlar kişisel listelerdir, bütün içecekleri gösterir.
  const [category, setCategory] = useState<Category>(SHOWN_CATEGORIES[0] ?? "kahve");
  const tabRecipes = useMemo(() => RECIPES.filter((r) => r.category === category), [category]);
  const tags = useMemo(() => tagsOf(tabRecipes), [tabRecipes]);
  const inventory = useUserStore((s) => s.inventory);
  const visibleInventory = useVisibleInventoryIds();
  const { doneIds, mostMade } = useProgress();
  const favoriteIds = useUserStore((s) => s.favorites.ids);
  // Favoriler ve sık yapılanlar mutfaktan bağımsız; katalogda olmayanlar gösterilmez.
  const favorites = useMemo(
    () =>
      [...favoriteIds].reverse().flatMap((id) => {
        const recipe = getRecipe(id);
        return recipe ? [{ recipe }] : [];
      }),
    [favoriteIds],
  );
  const mostMadeEntries = useMemo(
    () =>
      mostMade.flatMap(({ recipeId, count }) => {
        const recipe = getRecipe(recipeId);
        if (!recipe) return [];
        const a11y = count === 1 ? t.kesfet.madeCountA11y.one : t.kesfet.madeCountA11y.other;
        return [{ recipe, note: format(t.kesfet.madeCount, { n: count }), noteA11y: format(a11y, { n: count }) }];
      }),
    [mostMade, t],
  );

  // Mutfak şeritleri etiket filtresinden bağımsız, seçili sekmenin bütün tariflerinden hesaplanır.
  const makeable = useMemo(
    () => tabRecipes.filter((r) => isMakeable(r, inventory)).map((recipe) => ({ recipe })),
    [tabRecipes, inventory],
  );
  const almost = useMemo(
    () =>
      tabRecipes.flatMap((recipe) => {
        const gap = oneMissing(recipe, inventory);
        return gap ? [{ recipe, itemId: gap.itemId, aromaId: gap.aromaId }] : [];
      }),
    [tabRecipes, inventory],
  );
  const almostEntries = useMemo(
    () =>
      almost.map(({ recipe, itemId, aromaId }) => {
        const item = getItem(itemId);
        return { recipe, aromaId, note: format(t.kesfet.missing, { name: item ? loc(item.name) : itemId }) };
      }),
    [almost, t, loc],
  );
  // Adım sayıları envanter başına bir kez hesaplanır (Detay'ın açılış yöntemi mutfağa bağlı).
  const stepsById = useMemo(
    () => new Map(RECIPES.map((recipe) => [recipe.id, defaultSteps(recipe, inventory)])),
    [inventory],
  );
  // Sabit geri çağrılar: memo'lu kartlar yalnızca kendi verisi (ör. adım sayısı) değişince yeniden çizilir.
  // Hızlı çift dokunma Detay'ı iki kez açmaz.
  // Arama klavyesi Detay'a taşınmaz.
  const openRecipe = useOpenOnce(
    useCallback(
      (id: string, aroma?: string) => {
        Keyboard.dismiss();
        router.push({ pathname: "/kahve/[id]", params: aroma ? { id, aroma } : { id } });
      },
      [router],
    ),
  );
  const renderItem = useCallback(
    ({ item }: { item: Recipe | null }) =>
      item ? (
        <RecipeCard
          recipe={item}
          onOpen={openRecipe}
          done={doneIds.has(item.id)}
          steps={stepsById.get(item.id) ?? 0}
        />
      ) : (
        <View style={styles.spacer} />
      ),
    [openRecipe, doneIds, stepsById, styles.spacer],
  );

  const toggle = (tag: TagId) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(tag)) next.add(tag);
      return next;
    });

  // Sekme değişince etiket seçimi temizlenir (diğer sekmede olmayan çip gizli kalmasın).
  const selectCategory = (next: Category) => {
    setCategory(next);
    setSelected(new Set());
  };

  // Arama (kullanıcı kararı, 2026-12-10): bütün içeceklerde ad ve aroma adıyla; ararken sekme, şeritler
  // ve etiket çipleri gizlenir.
  const searching = query.trim().length > 0;
  const recipes = searching ? searchRecipes(RECIPES, query) : filterRecipes(tabRecipes, selected);
  // Aranmıyorken başlığın geri kalanı: sekmeler, kişisel ve mutfak şeritleri, etiket çipleri.
  const browseHeader = (
    <>
      {/* Katalogda iki türde de içecek yoksa anahtar gösterilmez. */}
      {SHOWN_CATEGORIES.length > 1 && (
        <Segmented
          label={t.kesfet.categoryLabel}
          options={SHOWN_CATEGORIES.map((value) => ({ value, text: t.kesfet.categories[value] }))}
          value={category}
          onChange={selectCategory}
        />
      )}
      {favorites.length > 0 && <RecipeStrip title={t.kesfet.favoritesTitle} entries={favorites} onOpen={openRecipe} />}
      {mostMadeEntries.length > 0 && (
        <RecipeStrip title={t.kesfet.mostMadeTitle} entries={mostMadeEntries} onOpen={openRecipe} showCount={false} />
      )}
      {visibleInventory.length === 0 ? (
        <KitchenIntro onPress={() => router.push("/mutfagim")} />
      ) : (
        <>
          {makeable.length > 0 && <RecipeStrip title={t.kesfet.makeableTitle} entries={makeable} onOpen={openRecipe} />}
          {almostEntries.length > 0 && (
            <RecipeStrip title={t.kesfet.oneMissingTitle} entries={almostEntries} onOpen={openRecipe} />
          )}
        </>
      )}
      <TagFilterBar tags={tags} selected={selected} onToggle={toggle} />
    </>
  );

  // Tek sayıda kartta son satıra boş hücre ekle: tek kalan kart da yarım genişlikte kalır.
  const cells: (Recipe | null)[] = recipes.length % 2 === 1 ? [...recipes, null] : recipes;

  return (
    <FlatList
      data={cells}
      keyExtractor={(cell) => cell?.id ?? "bos"}
      numColumns={2}
      testID="kesfet-liste"
      style={styles.list}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      columnWrapperStyle={styles.column}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.title}>{t.kesfet.title}</Text>
          <SearchBox value={query} onChange={setQuery} placeholder={t.kesfet.searchPlaceholder} clearLabel={t.kesfet.searchClear} />
          {searching
            ? recipes.length === 0 && (
                <Text accessibilityLiveRegion="polite" style={styles.noResults}>
                  {format(t.kesfet.noResults, { query: query.trim() })}
                </Text>
              )
            : browseHeader}
        </View>
      }
      // Aramadan başka boş liste olmaz: çipler yalnızca sekmedeki tariflerde geçen etiketler, filtre VEYA ile çalışır.
      // Klavye açıkken karta dokunmak ilk dokunuşta kartı açar; kaydırınca klavye kapanır, sonuçlar görünür.
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      renderItem={renderItem}
    />
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  list: { flex: 1, backgroundColor: c.bg },
  content: { padding: spacing.md, gap: spacing.md },
  column: { gap: spacing.md },
  spacer: { flex: 1 },
  header: { gap: spacing.md, marginBottom: spacing.sm },
  title: { ...type.display, color: c.text },
  noResults: { ...type.body, color: c.textMuted },
}));
