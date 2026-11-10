import { StyleSheet, Text, View } from "react-native";

import { getItem } from "@/content/items";
import type { Method } from "@/content/types";
import { tr } from "@/strings/tr";
import { colors, spacing, typography } from "@/ui/theme";

interface Props {
  method: Method;
}

// Sözlükte olmayan id'de ham id gösterilir; doğrulayıcı bunu zaten hata sayar.
// TODO(Task 3): loc()
const nameOf = (id: string) => getItem(id)?.name.tr ?? id;

export function RequirementList({ method }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.group}>
        <Text style={styles.heading}>{tr.detay.equipment}</Text>
        {method.equipment.map((id) => (
          <Text key={id} style={styles.row}>
            {nameOf(id)}
          </Text>
        ))}
      </View>
      <View style={styles.group}>
        <Text style={styles.heading}>{tr.detay.ingredients}</Text>
        {method.ingredients.map(({ itemId, amount, optional }) => (
          <Text key={itemId} style={styles.row}>
            {`${nameOf(itemId)} · ${amount.tr /* TODO(Task 3): loc() */}`}
            {optional ? ` (${tr.detay.optional})` : ""}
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
