import { Text, View } from "react-native";

import { getItem } from "@/content/items";
import type { Method } from "@/content/types";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles } from "@/theme/ThemeProvider";
import { FONTS } from "@/theme/typography";
import { spacing } from "@/ui/theme";

interface Props {
  method: Method;
}

export function RequirementList({ method }: Props) {
  const { t, loc } = useLang();
  const styles = useStyles();
  // Sözlükte olmayan id'de ham id gösterilir; doğrulayıcı bunu zaten hata sayar.
  const nameOf = (id: string) => {
    const item = getItem(id);
    return item ? loc(item.name) : id;
  };
  return (
    <View style={styles.wrap}>
      <View style={styles.group}>
        <Text style={styles.heading}>{t.detay.equipment}</Text>
        <View style={styles.surface}>
          {method.equipment.map(({ itemId: id }, i) => (
            <View key={id} style={[styles.row, i > 0 && styles.divided]}>
              <Text style={styles.name}>{nameOf(id)}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.group}>
        <Text style={styles.heading}>{t.detay.ingredients}</Text>
        <View style={styles.surface}>
          {method.ingredients.map(({ itemId, amount, optional }, i) => {
            const name = nameOf(itemId);
            const qty = loc(amount);
            // İsteğe bağlılık görünür etiketle değil, soluk renk ve ekran okuyucu etiketiyle belirtilir.
            const label = optional ? `${name}, ${qty}, ${t.detay.optional}` : `${name}, ${qty}`;
            return (
              <View
                key={itemId}
                accessible
                accessibilityLabel={label}
                style={[styles.row, i > 0 && styles.divided]}
              >
                <Text style={[styles.name, optional && styles.muted]}>{name}</Text>
                <Text style={[styles.amount, optional && styles.muted]}>{qty}</Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ c, type }) => ({
  wrap: { gap: spacing.lg },
  group: { gap: spacing.sm },
  heading: { ...type.cardTitle, color: c.text },
  surface: { borderRadius: 16, paddingHorizontal: spacing.md, backgroundColor: c.surface },
  row: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  divided: { borderTopWidth: 1, borderTopColor: c.divider },
  name: { ...type.body, color: c.text, flexShrink: 1 },
  amount: { ...type.label, fontFamily: FONTS.semibold, color: c.text, textAlign: "right" },
  muted: { color: c.textMuted },
}));
