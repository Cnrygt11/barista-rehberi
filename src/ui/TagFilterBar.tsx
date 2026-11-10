import { Pressable, ScrollView, StyleSheet, Text } from "react-native";

import { TAG_IDS, type TagId } from "@/content/types";
import { useLang } from "@/i18n/LanguageProvider";
import { colors, radius, spacing, typography } from "@/ui/theme";

interface Props {
  selected: ReadonlySet<TagId>;
  onToggle: (tag: TagId) => void;
}

export function TagFilterBar({ selected, onToggle }: Props) {
  const { t } = useLang();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {TAG_IDS.map((tag) => {
        const isSelected = selected.has(tag);
        return (
          <Pressable
            key={tag}
            onPress={() => onToggle(tag)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={[styles.chip, isSelected && styles.chipSelected]}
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

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.xs },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.caramel,
    backgroundColor: colors.milk,
  },
  chipSelected: { backgroundColor: colors.espresso, borderColor: colors.espresso },
  chipText: { ...typography.body, color: colors.espresso },
  chipTextSelected: { color: colors.milk },
});
