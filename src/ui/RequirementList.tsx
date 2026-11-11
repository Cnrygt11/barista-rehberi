import { Text, View } from "react-native";

import { getItem } from "@/content/items";
import type { Method } from "@/content/types";
import { has } from "@/domain/availability";
import type { Inventory } from "@/domain/userState";
import { useLang } from "@/i18n/LanguageProvider";
import { makeStyles } from "@/theme/ThemeProvider";
import { FONTS } from "@/theme/typography";
import { CheckDot } from "@/ui/CheckDot";
import { spacing } from "@/ui/theme";

interface Props {
  method: Method;
  inventory: Inventory;
}

export function RequirementList({ method, inventory }: Props) {
  const { t, loc } = useLang();
  const styles = useStyles();
  // Sözlükte olmayan id'de ham id gösterilir; doğrulayıcı bunu zaten hata sayar.
  const nameOf = (id: string) => {
    const item = getItem(id);
    return item ? loc(item.name) : id;
  };
  // Ekran okuyucu etiketi: ad, varsa miktar, isteğe bağlıysa belirtilir, sonda mutfakta olup olmadığı.
  // İsteğe bağlılık görünür etiketle değil, soluk renkle belirtilir.
  const labelOf = (name: string, owned: boolean, optional?: boolean, qty?: string) =>
    [name, qty, optional ? t.detay.optional : undefined, owned ? t.detay.have : t.detay.missing]
      .filter((part) => part !== undefined)
      .join(", ");

  return (
    <View style={styles.wrap}>
      <View style={styles.group}>
        <Text style={styles.heading}>{t.detay.equipment}</Text>
        <View style={styles.surface}>
          {method.equipment.map(({ itemId, optional }, i) => {
            const name = nameOf(itemId);
            const owned = has(inventory, itemId);
            return (
              <View
                key={itemId}
                accessible
                accessibilityLabel={labelOf(name, owned, optional)}
                style={[styles.row, i > 0 && styles.divided]}
              >
                <CheckDot checked={owned} />
                <Text style={[styles.name, optional && styles.muted]}>{name}</Text>
              </View>
            );
          })}
        </View>
      </View>
      <View style={styles.group}>
        <Text style={styles.heading}>{t.detay.ingredients}</Text>
        <View style={styles.surface}>
          {method.ingredients.map(({ itemId, amount, optional }, i) => {
            const name = nameOf(itemId);
            const qty = loc(amount);
            const owned = has(inventory, itemId);
            return (
              <View
                key={itemId}
                accessible
                accessibilityLabel={labelOf(name, owned, optional, qty)}
                style={[styles.row, i > 0 && styles.divided]}
              >
                <CheckDot checked={owned} />
                <Text style={[styles.name, styles.grow, optional && styles.muted]}>{name}</Text>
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
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  divided: { borderTopWidth: 1, borderTopColor: c.divider },
  name: { ...type.body, color: c.text, flexShrink: 1 },
  grow: { flex: 1 },
  amount: { ...type.label, fontFamily: FONTS.semibold, color: c.text, textAlign: "right" },
  muted: { color: c.textMuted },
}));
