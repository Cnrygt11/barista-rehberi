import { Pressable, ScrollView, Text } from "react-native";

import type { TagId } from "@/content/types";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  /** Gösterilecek etiketler (seçili sekmedeki tariflerde geçenler). */
  tags: readonly TagId[];
  selected: ReadonlySet<TagId>;
  onToggle: (tag: TagId) => void;
}

export function TagFilterBar({ tags, selected, onToggle }: Props) {
  const { t } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroller}
      contentContainerStyle={styles.row}
    >
      {tags.map((tag) => {
        const isSelected = selected.has(tag);
        return (
          <Pressable
            key={tag}
            onPress={() => onToggle(tag)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            android_ripple={{ color: c.track }}
            style={({ pressed }) => [
              styles.chip,
              isSelected && styles.chipSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
              {t.tags[tag]}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// Çip şeridi liste kenar boşluğunu taşar: kayarken çipler ekran kenarında kesilir,
// iç boşlukta değil. (Değer, Keşfet listesinin yatay boşluğuyla eşleşir.)
const useStyles = makeStyles(({ c, type }) => ({
  scroller: { marginHorizontal: -spacing.md },
  row: { gap: spacing.sm, paddingHorizontal: spacing.md },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: c.surface,
  },
  chipSelected: { backgroundColor: c.selected },
  pressed: { opacity: 0.85 },
  chipText: { ...type.label, color: c.text },
  chipTextSelected: { color: c.onSelected },
}));
