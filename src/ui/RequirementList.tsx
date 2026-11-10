import { StyleSheet, Text, View } from "react-native";

import { getItem } from "@/content/items";
import type { Method } from "@/content/types";
import { useLang } from "@/i18n/LanguageProvider";
import { colors, spacing, typography } from "@/ui/theme";

interface Props {
  method: Method;
}

export function RequirementList({ method }: Props) {
  const { t, loc } = useLang();
  // Sözlükte olmayan id'de ham id gösterilir; doğrulayıcı bunu zaten hata sayar.
  const nameOf = (id: string) => {
    const item = getItem(id);
    return item ? loc(item.name) : id;
  };
  return (
    <View style={styles.wrap}>
      <View style={styles.group}>
        <Text style={styles.heading}>{t.detay.equipment}</Text>
        {method.equipment.map((id) => (
          <Text key={id} style={styles.row}>
            {nameOf(id)}
          </Text>
        ))}
      </View>
      <View style={styles.group}>
        <Text style={styles.heading}>{t.detay.ingredients}</Text>
        {method.ingredients.map(({ itemId, amount, optional }) => (
          <Text key={itemId} style={styles.row}>
            {`${nameOf(itemId)} · ${loc(amount)}`}
            {optional ? ` (${t.detay.optional})` : ""}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg },
  group: { gap: spacing.sm },
  heading: { ...typography.cardTitle, color: colors.espresso },
  row: {
    ...typography.body,
    color: colors.espresso,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.caramel,
  },
});
