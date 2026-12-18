import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import type { Recipe } from "@/content/types";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  title: string;
  /** `note` kartın altında görünür (ör. "Eksik: Süt", "×3"); `noteA11y` ekran okuyucu için (yoksa `note`). */
  entries: readonly { recipe: Recipe; aromaId?: string; note?: string; noteA11y?: string }[];
  onOpen(id: string, aromaId?: string): void;
  /** Başlığın önünde iri rakamla tarif sayısı (varsayılan açık). */
  showCount?: boolean;
}

/**
 * Başlıkta iri rakamla tarif sayısı (`showCount`), altında yatay kayan mini kartlar.
 * memo: Keşfet'te etiket filtresi değişince veri değişmeyen şerit yeniden çizilmez.
 */
export const RecipeStrip = memo(function RecipeStrip({ title, entries, onOpen, showCount = true }: Props) {
  const { loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        {showCount && (
          <Text testID="serit-sayi" style={styles.count}>
            {entries.length}
          </Text>
        )}
        <Text style={styles.title}>{title}</Text>
      </View>
      {/* Şerit ekran kenarına kadar uzanır; ilk kart sayfa kenar boşluğuyla hizalı. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.row}
      >
        {entries.map(({ recipe, aromaId, note, noteA11y }) => {
          const name = loc(recipe.name);
          return (
            <Pressable
              key={recipe.id}
              onPress={() => onOpen(recipe.id, aromaId)}
              accessibilityRole="button"
              accessibilityLabel={note ? `${name}, ${noteA11y ?? note}` : name}
              android_ripple={{ color: c.track }}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <Image
                source={recipe.photo}
                style={styles.photo}
                contentFit="cover"
                cachePolicy="memory-disk"
                recyclingKey={recipe.id}
              />
              <Text style={styles.name} numberOfLines={2}>
                {name}
              </Text>
              {note && <Text style={styles.note}>{note}</Text>}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
});

const useStyles = makeStyles(({ c, type }) => ({
  wrap: { gap: spacing.sm },
  header: { flexDirection: "row", alignItems: "baseline", gap: spacing.sm },
  count: { ...type.number, color: c.number },
  title: { ...type.cardTitle, color: c.text, flexShrink: 1 },
  bleed: { marginHorizontal: -spacing.md },
  row: { gap: spacing.sm, paddingHorizontal: spacing.md },
  card: {
    width: 140,
    padding: spacing.sm,
    gap: spacing.xs,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: c.surface,
  },
  pressed: { opacity: 0.85 },
  photo: { width: "100%", height: 80, borderRadius: 14, backgroundColor: c.track },
  name: { ...type.cardTitle, color: c.text, paddingHorizontal: spacing.xs, paddingTop: spacing.xs },
  note: { ...type.caption, color: c.textMuted, paddingHorizontal: spacing.xs },
}));
