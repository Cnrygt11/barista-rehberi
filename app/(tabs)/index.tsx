import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getItem } from "@/content/items";
import { getRecipe, RECIPES } from "@/content/recipes";
import type { Recipe, TagId } from "@/content/types";
import { isMakeable, oneMissing } from "@/domain/availability";
import { defaultSteps } from "@/domain/steps";
import { filterRecipes } from "@/domain/filter";
import { useLang } from "@/i18n/LanguageProvider";
import { useProgress } from "@/store/useProgress";
import { useUserStore } from "@/store/userStore";
import { useVisibleInventoryIds } from "@/store/visible";
import { format } from "@/strings/format";
import { makeStyles } from "@/theme/ThemeProvider";
import { Button } from "@/ui/Button";
import { KitchenIntro } from "@/ui/KitchenIntro";
import { RecipeCard } from "@/ui/RecipeCard";
import { RecipeStrip } from "@/ui/RecipeStrip";
import { TagFilterBar } from "@/ui/TagFilterBar";
import { useOpenOnce } from "@/ui/useOpenOnce";
import { spacing } from "@/ui/theme";

export default function KesfetScreen() {
  const { t, loc } = useLang();
  const styles = useStyles();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<ReadonlySet<TagId>>(new Set());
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

  // Şeritler filtreden bağımsız, her zaman tüm katalogdan hesaplanır.
  const makeable = useMemo(
    () => RECIPES.filter((r) => isMakeable(r, inventory)).map((recipe) => ({ recipe })),
    [inventory],
  );
  const almost = useMemo(
    () =>
      RECIPES.flatMap((recipe) => {
        const gap = oneMissing(recipe, inventory);
        return gap ? [{ recipe, itemId: gap.itemId }] : [];
      }),
    [inventory],
  );
  const almostEntries = useMemo(
    () =>
      almost.map(({ recipe, itemId }) => {
        const item = getItem(itemId);
        return { recipe, note: format(t.kesfet.missing, { name: item ? loc(item.name) : itemId }) };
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
  const openRecipe = useOpenOnce(useCallback((id: string) => router.push(`/kahve/${id}`), [router]));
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

  const recipes = filterRecipes(RECIPES, selected);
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
          {favorites.length > 0 && (
            <RecipeStrip title={t.kesfet.favoritesTitle} entries={favorites} onOpen={openRecipe} />
          )}
          {mostMadeEntries.length > 0 && (
            <RecipeStrip title={t.kesfet.mostMadeTitle} entries={mostMadeEntries} onOpen={openRecipe} showCount={false} />
          )}
          {visibleInventory.length === 0 ? (
            <KitchenIntro onPress={() => router.push("/mutfagim")} />
          ) : (
            <>
              {makeable.length > 0 && (
                <RecipeStrip title={t.kesfet.makeableTitle} entries={makeable} onOpen={openRecipe} />
              )}
              {almostEntries.length > 0 && (
                <RecipeStrip title={t.kesfet.oneMissingTitle} entries={almostEntries} onOpen={openRecipe} />
              )}
            </>
          )}
          <TagFilterBar selected={selected} onToggle={toggle} />
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{t.kesfet.empty}</Text>
          <Button label={t.kesfet.clearFilters} onPress={() => setSelected(new Set())} />
        </View>
      }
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
  empty: { alignItems: "flex-start", gap: spacing.md, paddingVertical: spacing.lg },
  emptyText: { ...type.displaySmall, color: c.text },
}));
