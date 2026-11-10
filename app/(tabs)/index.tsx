import { useRouter } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RECIPES } from "@/content/recipes";
import type { Recipe, TagId } from "@/content/types";
import { filterRecipes } from "@/domain/filter";
import { useLang } from "@/i18n/LanguageProvider";
import { RecipeCard } from "@/ui/RecipeCard";
import { TagFilterBar } from "@/ui/TagFilterBar";
import { colors, radius, spacing, typography } from "@/ui/theme";

export default function KesfetScreen() {
  const { t } = useLang();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<ReadonlySet<TagId>>(new Set());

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
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.md }]}
      columnWrapperStyle={styles.column}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.title}>{t.kesfet.title}</Text>
          <TagFilterBar selected={selected} onToggle={toggle} />
        </View>
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyText}>{t.kesfet.empty}</Text>
          <Pressable
            onPress={() => setSelected(new Set())}
            accessibilityRole="button"
            style={styles.clear}
          >
            <Text style={styles.clearText}>{t.kesfet.clearFilters}</Text>
          </Pressable>
        </View>
      }
      renderItem={({ item }) =>
        item ? (
          <RecipeCard
            recipe={item}
            onPress={() => router.push(`/kahve/${item.id}`)}
          />
        ) : (
          <View style={styles.spacer} />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md },
  column: { gap: spacing.md },
  spacer: { flex: 1 },
  header: { gap: spacing.md, marginBottom: spacing.xs },
  title: { ...typography.title, color: colors.espresso },
  empty: { alignItems: "center", gap: spacing.md, paddingVertical: spacing.xl },
  emptyText: { ...typography.body, color: colors.espresso },
  clear: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.espresso,
  },
  clearText: { ...typography.body, fontWeight: "700", color: colors.milk },
});
