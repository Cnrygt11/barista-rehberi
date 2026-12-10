import { Pressable, Text, View } from "react-native";

import type { Aroma } from "@/content/types";
import { useLang } from "@/i18n/LanguageProvider";
import { format } from "@/strings/format";
import { makeStyles, useTheme } from "@/theme/ThemeProvider";
import { spacing } from "@/ui/theme";

interface Props {
  aromas: readonly Aroma[];
  selectedId: string;
  /** Mutfaktaki malzemelerle yapılabilen aromalar; diğerleri soluk ve "eksik" diye okunur. */
  makeable: ReadonlySet<string>;
  onSelect(id: string): void;
}

/**
 * Aroma seçimi: etiket filtresiyle aynı hap biçiminde, satıra sığmayan seçenekler alta sarılır
 * (Latte'de altı aroma olur; eşit genişlikli şerit sığmaz).
 */
export function AromaSelector({ aromas, selectedId, makeable, onSelect }: Props) {
  const { t, loc } = useLang();
  const { c } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.group}>
      <Text style={styles.heading}>{t.detay.aroma}</Text>
      <View style={styles.row}>
        {aromas.map((aroma) => {
          const selected = aroma.id === selectedId;
          const name = loc(aroma.label);
          const missing = !makeable.has(aroma.id);
          return (
            <Pressable
              key={aroma.id}
              onPress={() => onSelect(aroma.id)}
              accessibilityRole="button"
              accessibilityLabel={missing ? format(t.detay.aromaMissingA11y, { name }) : name}
              accessibilityState={{ selected }}
              android_ripple={{ color: c.track }}
              style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
            >
              <Text style={[styles.text, missing && styles.muted, selected && styles.textSelected]}>{name}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  group: { gap: spacing.sm },
  heading: { ...type.cardTitle, color: c.text },
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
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
  text: { ...type.label, color: c.text },
  muted: { color: c.textMuted },
  textSelected: { color: c.onSelected },
}));
